import { test } from 'node:test';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';
import { durationPosts } from '../scripts/duration-posts.mjs';
import { refreshPriorityGuide } from '../server/blog/priority-guides.js';
import { renderPriceGuideSchedule } from '../server/blog/article-presentation.js';
import { applyBlogCover } from '../server/blog/cover-art.js';
import { renderBlogHub } from '../server/blog/hub.js';
import { planCost } from '../src/lib/rentalPlanner.ts';
import { firstGuideDate, guidePrice, guideRange, mountDurationGuide, vietnamTime } from '../src/lib/blogDuration.js';
import { calculateRentalAmount } from '../api/bookings.js';
import { estimateDeposit } from '../src/lib/rentalPricing.ts';

const site = 'https://www.carmatch.vn';
const articles = durationPosts(site);
const weekend = { slug: { current: 'thue-xe-tu-lai-cuoi-tuan-ha-noi' } };
const trip = { slug: { current: 'chi-phi-thue-xe-tu-lai-3-ngay-2-dem' } };
const fadil = { published: true, daily_base_price: 600000, monthly_sale_price: 11000000, km_per_day: 300, km_surcharge: 3000 };
const slot = (start, end, nights) => ({ start, end, nights });

test('three price guides have distinct covers, title metadata and crawlable links', () => {
  assert.equal(articles.length, 3);
  const hub = JSDOM.fragment(renderBlogHub(articles, { formatDate: value => value }));
  const images = new Set();
  for (const post of articles) {
    const path = '/blog/' + post.slug.current;
    assert.equal(post.canonicalUrl, site + path);
    assert.ok(post.seoDescription.length <= 165);
    assert.ok(hub.querySelector('[data-topics~="chi-phi"] a[href="' + path + '"]'));
    assert.equal(post.ctaPrimaryUrl, '#lich-thue');
    const cover = applyBlogCover(post, site);
    assert.ok(cover.editorialCover.alt);
    images.add(cover.mainImageUrl);
  }
  assert.equal(images.size, 3);
});

test('existing weekend and three-day guides preserve later CMS changes', () => {
  const old = { ...weekend, publishedAt: '2026-12-01', bodyHtml: '<p>Giữ nguyên</p><h2>Giá thuê xe tự lái cuối tuần ở Hà Nội tính thế nào?</h2>' };
  const updated = refreshPriorityGuide(old);
  assert.match(updated.bodyHtml, /Giữ nguyên.*Nhận tối thứ Sáu/);
  assert.equal(refreshPriorityGuide(updated), updated);
  assert.match(refreshPriorityGuide(trip).bodyHtml, /693.750đ.*685.000đ/);
  for (const post of [trip, old]) {
    const next = { ...post, updatedAt: '2026-12-14' };
    assert.equal(refreshPriorityGuide(next), next);
  }
});

test('local date, Sunday and inclusive periods are correct across month and year boundaries', () => {
  const clock = vietnamTime(new Date('2026-12-31T17:15:00Z'));
  assert.deepEqual(clock, { today: '2027-01-01', hour: 0 });
  assert.equal(firstGuideDate(clock, [slot(8, 12, 0)], false), '2027-01-01');
  assert.equal(firstGuideDate({ ...clock, hour: 8 }, [slot(8, 12, 0)], false), '2027-01-02');
  assert.equal(firstGuideDate(clock, [slot(19, 20, 2)], true), '2027-01-03');
  assert.equal(firstGuideDate({ ...clock, hour: 19 }, [slot(19, 20, 2)], true), '2027-01-10');
  assert.equal(guideRange('2027-01-03', slot(19, 20, 2), true).pickupDate, '2027-01-01');
  assert.equal(guideRange('2026-12-31', slot(19, 10, 1), false).returnDate, '2027-01-01');
  assert.equal(guideRange('2028-02-17', slot(8, 20, 13), false).returnDate, '2028-03-01');
});

test('every rental length from 10 to 14 days keeps the requested number of dates', () => {
  const html = renderPriceGuideSchedule(articles.find(p => p.slug.current === 'thue-xe-10-14-ngay-hay-theo-thang'));
  const select = JSDOM.fragment(html).querySelector('[data-slot]');
  assert.equal(select.value, '14 ngày');
  for (let days = 10; days <= 14; days++) {
    select.value = days + ' ngày';
    const range = guideRange('2027-03-01', select.selectedOptions[0].dataset, false);
    assert.equal(range.returnDate, '2027-03-' + days);
    const preview = guidePrice(range, fadil, [], true);
    const price = calculateRentalAmount('2027-03-01', 8, range.returnDate, 20, 600000);
    assert.equal(price, 600000 * days);
    assert.ok(preview.includes(price.toLocaleString('vi-VN') + 'đ'));
    assert.ok(preview.includes(estimateDeposit(price).toLocaleString('vi-VN') + 'đ'));
  }
});

test('illustrated totals use the booking engine including timing fees, half days and deposits', () => {
  const tue = '2027-03-02', fri = '2027-03-05';
  for (const [day, start, end, nights, total] of [
    [tue, 13, 20, 0, 420000], [tue, 13, 21, 0, 600000], [tue, 10, 14, 0, 600000],
    [tue, 18, 10, 1, 700000], [fri, 18, 10, 1, 1300000], [fri, 19, 10, 1, 420000],
    [tue, 19, 12, 1, 420000], [fri, 19, 13, 1, 600000], [fri, 19, 20, 2, 1200000],
    [fri, 18, 20, 2, 1900000], ['2027-03-06', 8, 20, 1, 1200000],
    [tue, 8, 20, 9, 6000000], [tue, 8, 20, 13, 8400000], [tue, 8, 20, 29, 18000000],
  ]) {
    const range = guideRange(day, slot(start, end, nights), false);
    assert.equal(calculateRentalAmount(day, start, range.returnDate, end, 600000), total);
    const text = guidePrice(range, fadil, [], nights > 7);
    assert.ok(text.includes(total.toLocaleString('vi-VN') + 'đ'));
    assert.ok(text.includes(estimateDeposit(total).toLocaleString('vi-VN') + 'đ'));
  }
  assert.match(guidePrice(guideRange(tue, slot(8,20,13), false), fadil, [], true), /cao hơn 2.600.000đ/);
  assert.match(guidePrice(guideRange(tue, slot(8,20,18), false), fadil, [], true), /thấp hơn 400.000đ/);
});

test('no estimate is shown without prices or for a restricted holiday window', () => {
  const range = guideRange('2027-04-30', slot(8,20,0), false);
  const rule = { start_date:'2027-04-30', end_date:'2027-05-02', adjustment_type:'fixed', adjustment_value:100000 };
  assert.match(guidePrice(range, fadil, [rule]), /700.000đ/);
  const blocked = { ...rule, booking_windows:[{ pickup_date:'2027-04-30', return_date:'2027-05-02' }] };
  assert.match(guidePrice(range, fadil, [blocked]), /gói lễ/);
  assert.doesNotMatch(guidePrice(range, fadil, null), /600.000/);
});

test('each guide keeps the same schedule for fleet, cost calculator and booking', async t => {
  t.mock.method(globalThis, 'fetch', async path => ({ok:true, json:async () => path.startsWith('/data/') ? [{...fadil,slug:'vinfast-fadil-2021'}] : {rules:[]} }));
  for (const post of [...articles, weekend, trip]) {
    assert.equal(renderPriceGuideSchedule({...post, ctaEnabled:false}), '');
    const { window } = new JSDOM(renderPriceGuideSchedule(post), { url: site });
    const el = window.document.querySelector('#lich-thue');
    const form = el.querySelector('form');
    const date = form.querySelector('[type=date]');
    mountDurationGuide(el, form);
    await new Promise(resolve => setImmediate(resolve));
    assert.equal(form.hidden, false);
    assert.match(form.querySelector('output').value, /Fadil/);
    const data = new URLSearchParams(new window.FormData(form));
    if (post === trip) assert.equal(data.get('pickupHour'), '8');
    for (const a of form.querySelectorAll('[data-target]')) {
      const url = new URL(a.href);
      if (post === trip && a.dataset.target === 'compare') {
        const q = url.searchParams;
        const schedule = { pickupDate: q.get('from'), returnDate: q.get('to'), pickupHour: 8, returnHour: 20 };
        for (const [rate, price, count, total] of [['rate', 600000, 4, 693750], ['otherRate', 1000000, 6, 685000]]) {
          const cost = planCost({ price, kmPerDay: 300, kmSurcharge: 3000 }, schedule, { mode: 'self' }, [],
            Number(q.get('km')), Number(q.get(rate)), Number(q.get('road')));
          assert.equal(cost.budget / count, total);
        }
      }
      for (const key of ['from','to','pickupHour','returnHour']) assert.equal(url.searchParams.get(key),data.get(key));
    }
    date.value = '';
    form.oninput();
    assert.ok(form.querySelector('button').disabled);
    assert.ok(form.querySelector('[data-links]').hidden);
    window.close();
  }
});
