import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { JSDOM } from 'jsdom';
import { rentalDecisions } from '../scripts/rental-decisions.mjs';
import { withTetExample } from '../server/blog/tet-examples.js';
import { createTet2027Posts } from '../scripts/tet-2027-posts.mjs';
import { renderPriceGuideSchedule } from '../server/blog/article-presentation.js';
import { applyBlogCover } from '../server/blog/cover-art.js';
import { renderBlogHub } from '../server/blog/hub.js';
import { initialSchedule, planCost } from '../src/lib/rentalPlanner.ts';
import { tetRentalPresets } from '../src/data/tetRentalCampaign.ts';

const site = 'https://www.carmatch.vn';
const posts = rentalDecisions(site);
const find = slug => posts.find(p => p.slug.current === slug);
const route = find('chi-phi-thue-xe-tu-lai-di-ha-giang');
const group = find('thue-xe-7-cho-di-du-7-nguoi-va-hanh-ly');

test('rental decisions have seven distinct canonicals, unique artwork and discoverable topics', () => {
  assert.equal(posts.length, 7);
  const hub = JSDOM.fragment(renderBlogHub(posts, { formatDate: d => d }));
  const images = new Set();
  const topics = ['chon-xe', 'chon-xe', 'nhan-tra', 'chon-xe', 'di-tinh', 'nhan-tra', 'di-tinh'];
  posts.forEach((post, i) => {
    const path = '/blog/' + post.slug.current;
    assert.equal(post.canonicalUrl, site + path);
    assert.ok(hub.querySelector('[data-topics~="' + topics[i] + '"] a[href="' + path + '"]'), path);
    const cover = applyBlogCover(post, site);
    const photo = readFileSync('public' + new URL(cover.mainImageUrl).pathname);
    images.add(createHash('sha256').update(photo).digest('hex'));
    assert.ok(cover.editorialCover.alt);
    assert.ok(post.seoDescription.length <= 165);
    assert.doesNotMatch(post.bodyHtml, /CarMatch|Câu trả lời ngắn:/);
  });
  assert.equal(images.size, 7);
  assert.equal(new Set(posts.map(p => p.canonicalUrl)).size, 7);
});

test('article forms preserve date, vehicle pair, seats and route expenses', () => {
  for (const post of [group, route, find('thue-xe-tu-lai-cho-gia-dinh-co-tre-nho'), find('thue-xe-dien-khong-co-cho-sac-tai-nha')]) {
    const { window } = new JSDOM(renderPriceGuideSchedule(post), { url: site });
    const form = window.document.querySelector('form');
    assert.equal(form.method, 'get');
    assert.equal(form.checkValidity(), false);
    form.elements.from.value = '2027-03-01';
    form.elements.to.value = '2027-03-04';
    assert.equal(form.checkValidity(), true);
    const params = new URLSearchParams(new window.FormData(form));
    const schedule = initialSchedule(params, 1, new Date(2027, 1, 1));
    assert.equal(schedule.returnDate, '2027-03-04');
    assert.equal(schedule.pickupHour, 8);
    assert.equal(schedule.returnHour, 20);
    const target = new URL(post.ctaPrimaryUrl, site);
    assert.equal(form.action, site + target.pathname);
    target.searchParams.forEach((value, key) => {
      if (key !== 'days') assert.equal(params.get(key), value);
    });
    window.close();
  }
});

test('worked trip examples match the rental calculator and overage break point', () => {
  function budget(price, kmPerDay, kmSurcharge, km, days, fuel = 0, road = 0) {
    return planCost({ price, kmPerDay, kmSurcharge }, {
      pickupDate: '2027-03-01', pickupHour: 8, returnDate: '2027-03-0' + days, returnHour: 20,
    }, { mode: 'self' }, [], km, fuel, road).budget;
  }
  for (const [km, raize, xpander] of [[1000, 5500000, 5900000], [1150, 6190000, 6140000]]) {
    assert.equal(budget(900000, 250, 3000, km, 4, 1600, 300000), raize);
    assert.equal(budget(1000000, 300, 3000, km, 4, 1600, 300000), xpander);
    for (const sum of [raize, xpander]) assert.ok(route.bodyHtml.includes(sum.toLocaleString('vi-VN') + 'đ'));
  }
  assert.equal(budget(2000000, 250, 5000, 840, 3), 6450000);
  assert.ok(group.bodyHtml.includes('6.450.000đ'));
});

test('late-flight guide separates changes to an existing ride from new inbound or round-trip quotes', () => {
  const post = find('dat-xe-noi-bai-khi-chuyen-bay-den-muon');
  assert.equal(post.ctaPrimaryUrl, '/xe-san-bay-noi-bai?direction=from_airport#dat-xe');
  const body = JSDOM.fragment(post.bodyHtml);
  assert.ok(body.querySelector('a[href="/xe-san-bay-noi-bai?direction=round_trip#dat-xe"]'));
  assert.match(body.querySelector('blockquote').textContent, /23h35 ngày 30\/4 sang 0h45 ngày 1\/5/);
  assert.match(post.ctaZaloLabel, /đổi giờ/);
});

test('ODO tool recalculates fees, accepts the exact allowance and rejects invalid readings', async () => {
  const markup = renderPriceGuideSchedule({ slug: { current: 'thue-xe-tu-lai-duoc-di-bao-nhieu-km-moi-ngay' } });
  const { window } = new JSDOM(markup);
  const { document } = window;
  try {
    globalThis.customElements = window.customElements;
    globalThis.HTMLElement = window.HTMLElement;
    await import('../src/tripGuideEntry.js');
    const form = document.querySelector('#tinh-phi-vuot-km form');
    const result = value => {
      form.elements.odoEnd.value = value;
      form.dispatchEvent(new window.Event('input'));
      return form.querySelector('output').value;
    };
    assert.match(result('41320'), /Vượt 120 km.*360\.000đ/);
    assert.match(result('41200'), /Trong hạn mức.* 0đ/);
    assert.match(result('41050'), /Trong hạn mức.* 0đ/);
    assert.match(result('39999'), /lớn hơn/);
    for (const invalid of ['', '-1', '41200.2']) assert.match(result(invalid), /Điền đủ/);
  } finally {
    delete globalThis.customElements;
    delete globalThis.HTMLElement;
    window.close();
  }
});

test('battery check and rescheduling keep the user out of a new reservation', () => {
  const battery = JSDOM.fragment(renderPriceGuideSchedule(find('thue-xe-dien-tra-xe-can-bao-nhieu-pin')));
  assert.equal(battery.querySelectorAll('[type=number][min="0"][max="100"]').length, 2);
  assert.ok(battery.querySelector('output[aria-live]'));
  const reschedule = JSDOM.fragment(renderPriceGuideSchedule(find('thue-xe-tu-lai-doi-gio-doi-ngay')));
  assert.ok(reschedule.querySelector('a[href^="https://zalo.me/"]'));
  assert.equal(reschedule.querySelector('form'), null);
});

test('Tết examples preserve CMS edits, avoid duplicate inserts and respect later changes', () => {
  const post = {
    slug: { current: 'thue-xe-tu-lai-tet-2027-nen-dat-truoc-bao-lau' },
    updatedAt: '2026-12-12T00:00:00Z',
    bodyHtml: '<p>Mở đầu trong CMS</p><h2>Đối chiếu trước khi chuyển cọc</h2><p>Kết bài</p>',
  };
  const next = withTetExample(post);
  assert.match(next.bodyHtml, /Mở đầu trong CMS[\s\S]*Nếu chỉ có ngày đi là chắc chắn[\s\S]*Kết bài/);
  assert.equal(withTetExample(next), next);
  const newer = { ...post, updatedAt: '2026-12-15T02:00:00Z' };
  assert.equal(withTetExample(newer), newer);
  const edited = { ...post, bodyHtml: '<p>Thay đổi bố cục</p>' };
  assert.equal(withTetExample(edited), edited);
});

test('Tết presets match the article, customer links and owner actions keep separate destinations', () => {
  for (const [index, end] of [[0, '2027-02-10'], [1, '2027-02-13']]) {
    assert.equal(tetRentalPresets[index].pickup, '2027-02-04');
    assert.equal(tetRentalPresets[index].returnDate, end);
  }
  const tet = createTet2027Posts({ siteUrl: site });
  assert.equal(tet.length, 18);
  for (const post of tet) {
    assert.ok(post.bodyHtml.split('<h2>').length >= 4, post.slug.current);
    const owner = post.categories[0] === 'Hợp tác chủ xe';
    assert.equal(post.ctaPrimaryUrl, owner ? '/hop-tac-chu-xe-cho-thue-tet' : '/thue-xe-tu-lai-tet-ha-noi');
  }
});
