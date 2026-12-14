import test from 'node:test';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';
import { supportPosts } from '../scripts/rental-support-posts.mjs';
import { createSupportAeoPosts } from '../scripts/support-aeo-posts.mjs';
import { insuranceSummary, refreshInsurancePost } from '../server/blog/insurance-revision.js';
import { renderPriceGuideSchedule } from '../server/blog/article-presentation.js';
import { applyBlogCover } from '../server/blog/cover-art.js';
import { renderBlogHub } from '../server/blog/hub.js';
import { mountFamilyGuide } from '../src/lib/blogFamily.js';
import { cleaningPolicy, insurancePolicy, lostItemPolicy, supportGuides, scheduleAfterArticle } from '../src/data/rentalSupport.mjs';

const siteUrl = 'https://www.carmatch.vn';
const fallback = createSupportAeoPosts({ siteUrl }).find(p => p._id === 'static-aeo-rental-insurance-coverage');
const articles = [...supportPosts(siteUrl), refreshInsurancePost(fallback)];

test('rental support has four new URLs and reuses the existing insurance guide', () => {
  assert.deepEqual(articles.map(p => p.slug.current), supportGuides.map(g => g.slug));
  assert.equal(new Set(articles.map(p => applyBlogCover(p, siteUrl).editorialCover.file)).size, 5);
  const hub = JSDOM.fragment(renderBlogHub(articles, { formatDate: x => x }));
  for (const p of articles) {
    const path = '/blog/' + p.slug.current;
    assert.equal(p.canonicalUrl, siteUrl + path);
    assert.ok(hub.querySelector('[data-topics~="nhan-tra"] a[href="' + path + '"]'), path);
    assert.ok(p.seoDescription.length <= 160);
    assert.doesNotMatch(p.bodyHtml, /{{|Câu trả lời ngắn|CarMatch/);
    assert.ok(JSDOM.fragment(p.bodyHtml).querySelector('a[href="/chinh-sach"]'));
    assert.equal(scheduleAfterArticle(p), true);
    assert.equal(renderPriceGuideSchedule({...p, ctaEnabled: false}), '');
  }
  assert.equal(scheduleAfterArticle({ slug: {current:'other'}}), false);
  assert.equal(articles[2].excerpt, cleaningPolicy);
  assert.equal(articles[3].excerpt, lostItemPolicy);
  assert.equal(articles[4].excerpt, insurancePolicy);
  assert.doesNotMatch(articles[2].bodyHtml + cleaningPolicy, /[0-9]\.000đ/);
  const body = JSDOM.fragment(articles[3].bodyHtml);
  assert.ok(body.querySelector('p:first-child a[href="tel:0971163290"]'));
  assert.ok(body.querySelector('p:first-child a[href="https://zalo.me/0971163290"]'));
  assert.equal(articles[3].ctaPrimaryUrl, 'tel:0971163290');
  assert.equal(JSDOM.fragment(articles[4].bodyHtml).querySelectorAll('a[href^="https:"]').length, 3);
});

test('insurance summary and content follow only the reviewed CMS revision', () => {
  const original = {...fallback, _id: 'cms', ctaEnabled: false, updatedAt: '2026-12-11T02:22:36.622401+00:00'};
  const updated = refreshInsurancePost(original);
  assert.equal(updated.publishedAt, original.publishedAt);
  assert.equal(updated.canonicalUrl, original.canonicalUrl);
  assert.equal(updated.ctaEnabled, false);
  assert.match(updated.bodyHtml, /4\.000\.000đ/);
  assert.equal(insuranceSummary({slug:original.slug.current, updated_at:original.updatedAt}).title, updated.title);
  const newer = {...original, updatedAt:'2026-12-14', bodyHtml:'CMS updated'};
  assert.equal(refreshInsurancePost(newer), newer);
  assert.deepEqual(insuranceSummary({slug:newer.slug.current, updated_at:newer.updatedAt}), {});
});

for (const [i, post] of articles.entries()) {
  test(post.slug.current + ' passes the chosen car and full schedule to booking and comparison', async t => {
    const {window} = new JSDOM(renderPriceGuideSchedule(post), {url:post.canonicalUrl});
    t.after(() => window.close());
    const root = window.document.querySelector('#lich-thue');
    const form = root.querySelector('form');
    const cars = [...form.querySelectorAll('[name=car]')].map(({value}) => ({
      slug: value, published: true, daily_base_price: value.startsWith('toyota') ? 900000 : 800000,
      km_per_day: value.startsWith('toyota') ? 250 : 300, km_surcharge: 3000,
    }));
    assert.equal(cars.length, 2);
    t.mock.method(globalThis, 'fetch', async url => ({ok:true, json:async () => url.startsWith('/data/') ? cars : {rules: []}}));
    mountFamilyGuide(root,form);
    await new Promise(resolve => setImmediate(resolve));
    const panel = form.querySelector('[data-example]');
    if (panel) panel.open = true;
    for (const [name,value] of Object.entries({
      from:'2030-03-04', to:'2030-03-05', pickupHour:'8', returnHour:'20', car:cars[1].slug,
    })) {
      form.elements.namedItem(name).value = value;
      form.dispatchEvent(new window.Event('input', { bubbles:true }));
    }
    const book = new URL(form.querySelector('.family-book').href);
    assert.equal(book.pathname, '/xe/' + cars[1].slug);
    assert.equal(book.hash, '#booking');
    assert.equal(book.search,'?from=2030-03-04&to=2030-03-05&pickupHour=8&returnHour=20');
    const q = new URL(form.querySelector('[data-other]:not([hidden])').href).searchParams;
    for (const [key, value] of book.searchParams) assert.equal(q.get(key), value);
    assert.equal(q.get('car'), cars[1].slug);
    assert.equal(q.get('other'), cars[0].slug);
    if (i < 2) {
      assert.equal(q.get('otherRate'), q.get('rate'));
      assert.equal(book.searchParams.has('otherRate'), false);
    }
    if (i === 0) {
      assert.equal(q.get('km'), '540');
      assert.match(panel.textContent, /Vượt 40 km .*120\.000đ/);
    }
    if (i === 1) {
      assert.equal(q.get('km'), '180');
      assert.equal(q.get('rate'), '1540');
      assert.match(panel.textContent, /277\.200đ/);
    }
  });
}
