import test from 'node:test';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';
import { familyPosts } from '../scripts/family-posts.mjs';
import { renderBlogHub } from '../server/blog/hub.js';
import { applyBlogCover } from '../server/blog/cover-art.js';
import { renderPriceGuideSchedule } from '../server/blog/article-presentation.js';
import { familyGuides } from '../server/blog/family-form.js';
import { baySpace, mountFamilyGuide } from '../src/lib/blogFamily.js';
import { calculateRentalAmount } from '../api/bookings.js';
import { estimateDeposit, fmtVND } from '../src/lib/rentalPricing.ts';
import pages from '../src/data/rentalPages.json' with { type: 'json' };

const domain = 'https://www.carmatch.vn';
const articles = familyPosts(domain);
const landing = pages.find(p => p.key === 'four');
const parking = articles.find(post => familyGuides[post.slug.current].parking);
const fleet = [
  ['vinfast-vf3-2025', 600000], ['vinfast-fadil-2021', 600000], ['toyota-raize-2022', 900000],
  ['vinfast-vf6', 1000000], ['vinfast-vf7s-2025', 1200000], ['kia-carnival', 2000000], ['mitsubishi-xpander-2023', 1000000],
].map(([slug, daily_base_price]) => ({ slug, daily_base_price, published: true }));

test('family pages are discoverable, use different art and include static advice without JS', () => {
  const hub = JSDOM.fragment(renderBlogHub(articles, { formatDate: value => value }));
  assert.equal(articles.length, 3);
  assert.equal(new Set(articles.map(p => applyBlogCover(p, domain).editorialCover.file)).size, 3);
  for (const post of articles) {
    const path = '/blog/' + post.slug.current;
    assert.ok(hub.querySelector('[data-topics~="chon-xe"] a[href="' + path + '"]'));
    assert.equal(post.canonicalUrl, domain + path);
    assert.ok(post.seoDescription.length <= 160);
    assert.ok(JSDOM.fragment(post.bodyHtml).querySelectorAll('h2').length >= 3);
    assert.doesNotMatch(post.bodyHtml, /{{|Câu trả lời ngắn|CarMatch/);
    assert.equal(renderPriceGuideSchedule({ ...post, ctaEnabled: false }), '');
    assert.match(renderPriceGuideSchedule(post), /data-fallback href="\/xe"/);
  }
  assert.ok(landing.links.some(([path]) => path === '/blog/' + parking.slug.current));
  assert.ok(parking.bodyHtml.includes(landing.path));
});

test('only opted-in gallery photos can appear with captions on the family guide', () => {
  const fileUrl = '/generated/vehicle-gallery/5e55fb77-5c0c-4111-a80f-85fd62a6c15b-8040e7983688a73f.webp';
  const gallery = new Map([['car', [{fileUrl:'/generated/vehicle-gallery/random.webp'}, {fileUrl}]]]);
  const post = familyPosts(domain, gallery).find(p => p.slug.current.includes('cao-tuoi'));
  const images = JSDOM.fragment(post.bodyHtml).querySelectorAll('figure img');
  assert.equal(images.length, 1);
  assert.equal(images[0].src, fileUrl);
  assert.match(images[0].alt, /Carnival/);
});

test('garage differences are total clearances, including negative and zero gaps', () => {
  const size = '3190,1679,1652';
  assert.match(baySpace(size, 450, 230), /131 cm.*62,1 cm.*tổng hai bên.*165,2 cm/);
  assert.match(baySpace(size, 319, 150), /không còn khoảng trống.*thiếu 17,9 cm/);
  assert.match(baySpace(size, 450, NaN), /Nhập/);
});

async function open(t, post, rows = fleet, rules = []) {
  t.mock.method(globalThis, 'fetch', async url => ({
    ok: url.startsWith('/data/') || rules !== null,
    json: async () => url.startsWith('/data/') ? rows : { rules },
  }));
  const { window } = new JSDOM(renderPriceGuideSchedule(post), {url: domain});
  t.after(() => window.close());
  const el = window.document.querySelector('#lich-thue');
  const form = el.querySelector('form');
  mountFamilyGuide(el, form);
  await new Promise(resolve => setImmediate(resolve));
  const input = (key, value) => {
    const control = form.elements.namedItem(key);
    control.value = value;
    form.dispatchEvent(new window.Event('input'));
  };
  input('from', '2030-03-04'); input('to', '2030-03-05');
  input('pickupHour', '19'); input('returnHour', '10');
  return {form, input, output: form.querySelector('output'), book: form.querySelector('.family-book')};
}

for (const post of articles) {
  test(post.slug.current + ' keeps every choice and both hours through price, comparison and booking', async t => {
    const {form, input, output, book} = await open(t, post);
    for (const [slug] of familyGuides[post.slug.current].cars) {
      input('car', slug);
      const car = fleet.find(row => row.slug === slug);
      const amount = calculateRentalAmount('2030-03-04', 19, '2030-03-05', 10, car.daily_base_price);
      assert.equal(form.querySelector(':checked[type=radio]').closest('label').querySelector('strong').textContent, fmtVND(amount));
      assert.ok(output.value.includes(fmtVND(estimateDeposit(amount))));
      assert.equal(book.hidden, false);
      const url = new URL(book.href);
      assert.equal(url.pathname, '/xe/' + slug);
      assert.equal(url.hash, '#booking');
      assert.equal(url.search, '?from=2030-03-04&to=2030-03-05&pickupHour=19&returnHour=10');
      for (const link of form.querySelectorAll('[data-other]')) {
        assert.equal(link.hidden, slug === link.dataset.other);
        const params = new URL(link.href).searchParams;
        assert.equal(params.get('car'), slug);
        assert.equal(params.get('other'), link.dataset.other);
        for (const [key,value] of url.searchParams) assert.equal(params.get(key), value);
      }
    }
    input('to', '2030-03-04'); input('returnHour', '22');
    assert.equal(book.hidden, true);
    input('returnHour', '23');
    assert.equal(book.hidden, false);
  });
}

test('no invented holiday totals when the rules could not be loaded', async t => {
  const {book,output} = await open(t, parking, fleet, null);
  assert.equal(book.hidden, false);
  assert.doesNotMatch(output.value, /đ$/);
});

test('closed holiday slots hide direct booking and comparison', async t => {
  const {form,book,output} = await open(t, parking, fleet, [{
    start_date:'2030-03-04',end_date:'2030-03-06',adjustment_type:'fixed',adjustment_value:100000,
    booking_windows:[{pickup_date:'2030-03-04',return_date:'2030-03-06'}],
  }]);
  assert.match(output.value, /gói lễ/);
  assert.equal(book.hidden, true);
  assert.equal(form.querySelector('[data-compare]').hidden, true);
});

test('a missing model is never silently replaced by another car', async t => {
  const {form,input,book} = await open(t, parking, fleet.slice(1));
  assert.equal(book.hidden, true);
  input('car', 'toyota-raize-2022');
  assert.equal(book.hidden, false);
  assert.ok(form.querySelector('[data-other="vinfast-vf3-2025"]').hidden);
  assert.match(form.querySelector('[data-space]').textContent, /Raize.*59 cm/);
});
