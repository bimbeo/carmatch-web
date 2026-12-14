import assert from 'node:assert/strict';
import test from 'node:test';
import { JSDOM } from 'jsdom';
import { itineraryPosts, refreshItinerary, itinerarySummary } from '../server/blog/itinerary-guides.js';
import { applyBlogCover } from '../server/blog/cover-art.js';
import { renderBlogHub } from '../server/blog/hub.js';
import { renderPriceGuideSchedule } from '../server/blog/article-presentation.js';
import { mountProvincialGuide } from '../src/lib/blogProvincial.js';
import { geoPriorityPages } from '../src/data/geoKnowledge.ts';
import { scheduleAfterArticle } from '../src/data/rentalSupport.mjs';
import { ferryCosts, reconciliation } from '../src/data/itineraryCosts.mjs';

const site = 'https://www.carmatch.vn';
const fresh = itineraryPosts(site);
const photos = ['<figure><img src="/a.webp"></figure>', '<figure><img src="/b.webp"></figure>'];
const slugs = [
  'chi-phi-thue-xe-tu-lai-di-cat-ba',
  'thue-xe-tu-lai-khong-can-the-chap',
  'bao-lau-sau-khi-tra-xe-duoc-hoan-coc',
];
const edited = (slug, updatedAt = '2026-11-02') => ({
  slug: { current: slug },
  updatedAt,
  title: 'CMS',
  bodyHtml: photos.join(''),
  publishedAt: '2026-10-02',
  categories: [],
  ctaEnabled: true,
});
const revisions = slugs.map((slug) => refreshItinerary(edited(slug)));

test('new itinerary pages have distinct artwork, discovery links, topics and working tools', () => {
  const posts = [...fresh, ...revisions];
  const topics = ['thue-thang', 'di-tinh', 'di-tinh', 'di-tinh', 'thu-tuc', 'thu-tuc'];
  const hub = JSDOM.fragment(renderBlogHub(posts, { formatDate: (date) => date }));
  assert.equal(new Set(fresh.map((post) => applyBlogCover(post, site).editorialCover.file)).size, 3);
  assert.equal(new Set(posts.map((post) => post.seoTitle)).size, 6);
  for (const [i, post] of posts.entries()) {
    const path = '/blog/' + post.slug.current;
    assert.ok(post.seoDescription.length <= 160);
    assert.doesNotMatch(post.seoTitle, /\| Car Match/);
    assert.equal(geoPriorityPages.filter((page) => page.path === path).length, 1);
    assert.ok(hub.querySelector('[data-topics~="' + topics[i] + '"] a[href="' + path + '"]'), path);
    assert.equal(scheduleAfterArticle(post), true);
    const form = JSDOM.fragment(renderPriceGuideSchedule(post));
    assert.ok(form.querySelector(i === 5 ? '#doi-soat-coc' : post.ctaPrimaryUrl), path);
    assert.equal(renderPriceGuideSchedule({ ...post, ctaEnabled: false }), '');
    if (i < 3) assert.equal(post.canonicalUrl, site + path);
  }
  const monthly = JSDOM.fragment(renderPriceGuideSchedule(fresh[0])).querySelector('form');
  for (const [field, value] of Object.entries({ units: '1', drivers: '2', months: '3', km: '3020' }))
    assert.equal(monthly.elements[field].value, value);
});

test('edits preserve existing figures and URL, and never overwrite later CMS edits', () => {
  for (const slug of slugs) {
    const revised = refreshItinerary(edited(slug));
    assert.equal(revised.slug.current, slug);
    assert.equal(revised.title, itinerarySummary({ slug, updated_at: '2026-11-02' }).title);
    for (const photo of photos) assert.equal(revised.bodyHtml.split(photo).length, 2);
    assert.equal(refreshItinerary(revised), revised);
    for (const time of ['2030-01-01', 'unknown']) {
      const newer = edited(slug, time);
      assert.equal(refreshItinerary(newer), newer);
      assert.deepEqual(itinerarySummary({ slug, updated_at: time }), {});
    }
  }
});

test('ferry comparison passes just the selected scenario to trip cost and only dates to the car', async (t) => {
  t.mock.method(globalThis, 'fetch', async (url) => ({
    ok: true,
    json: async () =>
      url.startsWith('/data/')
        ? [
            {
              slug: 'mitsubishi-xpander-2023',
              daily_base_price: 1000000,
              km_per_day: 300,
              km_surcharge: 3000,
              published: true,
            },
          ]
        : { rules: [] },
  }));
  const { window } = new JSDOM(renderPriceGuideSchedule(revisions[0]), { url: site });
  t.after(() => window.close());
  const el = window.document.querySelector('#du-toan-tuyen');
  const form = el.querySelector('form');
  mountProvincialGuide(el, form);
  const edit = (sel, value) => {
    const input = form.querySelector(sel);
    input.value = value;
    input.dispatchEvent(new window.Event('input', { bubbles: true }));
  };
  edit('[name=from]', '2031-03-08');
  await new Promise((resolve) => setImmediate(resolve));
  const params = () => new URLSearchParams(new window.FormData(form));
  assert.equal(params().get('to'), '2031-03-09');
  assert.equal(params().get('road'), '900000');
  assert.match(form.querySelector('output').value, /3\.463\.200/);
  edit('[data-fee=riders]', '50000');
  assert.match(form.querySelector('[data-difference]').textContent, /Gửi trên bờ tiết kiệm 20\.000/);
  edit('[data-ferry]', 'shore');
  assert.equal(params().get('road'), '930000');
  assert.match(form.querySelector('output').value, /3\.493\.200/);
  edit('[data-fee=people]', '6');
  assert.equal(params().get('other'), 'kia-carnival');
  assert.equal(params().get('otherRate'), '2000');
  assert.ok(form.querySelector('a[href^="/xe/kia-carnival?"]'));
  edit('[data-fee=people]', '3');
  assert.equal(params().get('other'), 'toyota-raize-2022');
  assert.equal(params().get('otherRate'), '1540');
  assert.equal(params().get('road'), '910000');
  const href = new URL(form.querySelector('[data-car]').href);
  assert.equal(href.searchParams.get('to'), '2031-03-09');
  assert.equal(href.searchParams.has('road'), false);
  assert.equal(href.hash, '#booking');
  edit('[data-fee=parking]', '-1');
  assert.ok(form.querySelector('button').disabled);
  assert.ok(form.querySelector('[data-links]').hidden);
});

test('a morning boat trip can start the night before without losing the return day', async (t) => {
  t.mock.method(globalThis, 'fetch', async () => ({ ok: false }));
  const { window } = new JSDOM(renderPriceGuideSchedule(fresh[1]), { url: site });
  t.after(() => window.close());
  const el = window.document.querySelector('#du-toan-tuyen');
  const form = el.querySelector('form');
  mountProvincialGuide(el, form);
  const edit = (name, value) => {
    const input = form.elements[name];
    input.value = value;
    input.dispatchEvent(new window.Event('input', { bubbles: true }));
  };
  edit('from', '2031-03-01');
  edit('pickupHour', '20');
  assert.equal(form.elements.from.value, '2031-02-28');
  assert.equal(form.elements.to.value, '2031-03-01');
  assert.deepEqual(new window.FormData(form).getAll('pickupHour'), ['20']);
  assert.match(form.querySelector('a[data-car]').href, /pickupHour=20/);
  edit('pickupHour', '8');
  assert.equal(form.elements.from.value, '2031-03-01');
  assert.equal(form.elements.to.value, '2031-03-01');
});

test('cash reconciliation excludes reservation fees and handles excess payouts', () => {
  const data = { security: 15000000, deductions: 150000, returned: 14500000 };
  assert.equal(reconciliation(data), 350000);
  assert.equal(reconciliation({ ...data, returned: 14850000 }), 0);
  assert.equal(reconciliation({ ...data, returned: 15000000 }), -150000);
  const example = {
    people: 4,
    car: 380000,
    riders: 30000,
    island: 120000,
    foot: 20000,
    parking: 150000,
    transfers: 300000,
    tolls: 400000,
  };
  assert.equal(ferryCosts(example, true).road, ferryCosts(example, false).road);
});
