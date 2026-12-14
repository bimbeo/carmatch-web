import assert from 'node:assert/strict';
import test from 'node:test';
import { JSDOM } from 'jsdom';
import { provincialCostPosts } from '../scripts/provincial-cost-posts.mjs';
import { applyBlogCover } from '../server/blog/cover-art.js';
import { renderBlogHub } from '../server/blog/hub.js';
import { renderPriceGuideSchedule } from '../server/blog/article-presentation.js';
import { mountProvincialGuide, tripPreview } from '../src/lib/blogProvincial.js';
import { initialSchedule } from '../src/lib/rentalPlanner.ts';

const site = 'https://www.carmatch.vn';
const posts = provincialCostPosts(site);
const cases = [
  ['pu-luong', 2, 380, 150000, '2.535.200', '2.818.800'],
  ['ba-be', 2, 490, 170000, '2.524.600', '3.032.400'],
  ['thac-ban-gioc', 3, 780, 300000, '4.672.800', '4.291.200'],
  ['yen-tu', 1, 280, 360000, '1.591.200', '1.852.800'],
  ['do-son', 1, 280, 480000, '1.972.800', '1.711.200'],
  ['sam-son', 3, 380, 400000, '3.385.200', '4.068.800'],
];
const fleet = [
  ['toyota-raize-2022', 900000, 250], ['mazda-3-2018', 800000, 300], ['mitsubishi-xpander-2023', 1000000, 300],
].map(([slug, daily_base_price, km_per_day]) => ({ slug, daily_base_price, km_per_day, km_surcharge: 3000, published: true }));

test('six routes are visible in both travel and cost filters, with independent canonicals, covers and estimates', () => {
  const hub = JSDOM.fragment(renderBlogHub(posts, { formatDate: date => date }));
  assert.equal(posts.length, 6);
  assert.equal(new Set(posts.map(p => p.seoTitle)).size, 6);
  assert.equal(new Set(posts.map(p => applyBlogCover(p, site).editorialCover.file)).size, 6);
  for (const [i, post] of posts.entries()) {
    const path = '/blog/chi-phi-thue-xe-tu-lai-di-' + cases[i][0];
    assert.equal(post.canonicalUrl, site + path);
    assert.ok(hub.querySelector('[data-topics~="di-tinh"][data-topics~="chi-phi"] a[href="' + path + '"]'));
    assert.ok(post.seoDescription.length <= 160);
    const body = JSDOM.fragment(post.bodyHtml);
    assert.deepEqual([...body.querySelectorAll('tbody tr:last-child td')].map(e => e.textContent), cases[i].slice(4).map(total => total + 'đ'));
    assert.equal(renderPriceGuideSchedule({ ...post, ctaEnabled: false }), '');
    const fallback = JSDOM.fragment(renderPriceGuideSchedule(post)).querySelector('[data-fallback]');
    assert.equal(new URL(fallback.href, site).searchParams.get('km'), String(cases[i][2]));
  }
});

async function mount(t, index, fail = false) {
  t.mock.method(globalThis, 'fetch', async url => ({
    ok: !fail, json: async () => url.startsWith('/data/') ? fleet : { rules: [] },
  }));
  const { window } = new JSDOM(renderPriceGuideSchedule(posts[index]), { url: site });
  t.after(() => window.close());
  const element = window.document.querySelector(posts[index].ctaPrimaryUrl);
  const form = element.querySelector('form');
  mountProvincialGuide(element, form);
  await new Promise(resolve => setImmediate(resolve));
  const edit = (field, value) => {
    form.elements[field].value = String(value);
    form.elements[field].dispatchEvent(new window.Event('input', { bubbles: true }));
  };
  edit('from', '2031-03-08');
  return { form, edit, output: form.querySelector('output'), params: () => new URLSearchParams(new window.FormData(form)) };
}

for (const [i, [route, days, km, road, a, b]] of cases.entries()) {
  test(route + ' transfers the date, car pair and expenses to comparison, and just the schedule to bookings', async t => {
    const { form, params, output } = await mount(t, i);
    const query = params();
    assert.ok(form.checkValidity());
    assert.equal(form.action, site + '/cong-cu/tinh-chi-phi-thue-xe-tu-lai');
    assert.equal(Number(query.get('km')), km);
    assert.equal(Number(query.get('road')), road);
    assert.equal(initialSchedule(query, 1, new Date(2030, 0, 1)).returnDate, days === 3 ? '2031-03-10' : '2031-03-0' + (7 + days));
    assert.ok(output.value.includes(a) && output.value.includes(b), output.value);
    if (route === 'thac-ban-gioc') assert.match(output.value, /90.000đ vượt km/);
    if (route === 'yen-tu') assert.equal(form.querySelector('[data-parking-note]').hidden, false);
    for (const [i, key] of ['car', 'other'].entries()) {
      const url = new URL(form.querySelectorAll('[data-car]')[i].href);
      assert.equal(url.pathname, '/xe/' + query.get(key));
      assert.equal(url.hash, '#booking');
      assert.equal(url.searchParams.size, 4);
      for (const field of ['from', 'to', 'pickupHour', 'returnHour']) assert.equal(url.searchParams.get(field), query.get(field));
    }
  });
}

test('Đồ Sơn detour, invalid inputs and changed duration recalculate before the next step', async t => {
  const { form, edit, params, output } = await mount(t, 4);
  edit('km', 315);
  edit('road', 510000);
  assert.match(output.value, /2.109.400đ/);
  edit('to', '2031-03-07');
  assert.ok(form.querySelector('button').disabled);
  assert.ok(form.querySelector('[data-links]').hidden);
  edit('to', '2031-03-09');
  assert.equal(params().get('days'), '2');
  assert.doesNotMatch(output.value, /vượt km/);
  edit('km', -1);
  assert.ok(form.querySelector('button').disabled);
  edit('km', 300);
  edit('road', 0);
  assert.ok(!form.querySelector('button').disabled);
});

test('pricing failures keep navigation available without displaying a misleading total', async t => {
  const { form, output } = await mount(t, 0, true);
  assert.match(output.value, /trang so sánh/);
  assert.equal(form.querySelector('button').disabled, false);
  const range = { pickupDate: '2031-03-08', returnDate: '2031-03-09', pickupHour: 8, returnHour: 20 };
  const rule = { start_date: '2031-03-08', end_date: '2031-03-11', booking_windows: [{pickup_date: '2031-03-08', return_date: '2031-03-10'}] };
  assert.match(tripPreview([], [rule], range, 380, 150000), /gói lễ/);
});
