import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { JSDOM } from 'jsdom';
import { refreshPriorityGuide, withGuideAction } from '../server/blog/priority-guides.js';
import { rentalArticleAction, visibleArticleExcerpt } from '../server/blog/article-presentation.js';
import { renderBlogPage } from '../server/blog/renderer.js';
import { getAttributionSnapshot } from '../src/lib/attribution.ts';

const article = '/blog/limo-green-cho-duoc-bao-nhieu-vali';
const slug = article.split('/').at(-1);
const origin = 'https://www.carmatch.vn';

test('priority article links readers to the relevant vehicle before the first section', () => {
  const post = refreshPriorityGuide({ slug: { current: slug }, publishedAt: '2026-11-09' });
  const html = withGuideAction(post, post.bodyHtml);
  assert.match(html, /<\/p>\s*<p class="article-guide-action"><a [^>]*href="\/xe\/vinfast-limo-green-2025"[^>]*data-blog-action="inline_vehicle_schedule"/);
  assert.equal(new Date(post.updatedAt).toISOString(), '2026-12-02T15:15:00.000Z');

  const laterCmsEdit = { ...post, updatedAt: '2026-12-03', bodyHtml: '<p>CMS update</p>' };
  assert.equal(refreshPriorityGuide(laterCmsEdit), laterCmsEdit);
  assert.equal(withGuideAction({ ...post, ctaEnabled: false }, post.bodyHtml), post.bodyHtml);
});

test('article keeps its meta description, shows the intro once, and links after the first section', () => {
  const excerpt = 'Xem giá thuê theo ngày & điểm nhận xe.';
  const post = {
    slug: { current: 'khi-nao-nen-thue-xe-7-cho' },
    title: 'Khi nào nên thuê xe 7 chỗ?',
    excerpt,
    bodyHtml: '<p><strong>Xem giá thuê</strong> theo ngày &amp; điểm nhận xe.</p><h2>Chọn xe</h2><p>Nên tính cả hành lý.</p><h2>Ngày thuê</h2><p>Chọn giờ.</p>',
  };
  const { window } = new JSDOM(renderBlogPage(post));
  try {
    const document = window.document;
    assert.equal(document.querySelector('meta[name="description"]').content, excerpt);
    assert.equal(Array.from(document.querySelectorAll('article p')).filter((p) => p.textContent === excerpt).length, 1);
    const button = document.querySelector('article [data-blog-action="inline_vehicle_schedule"]');
    assert.equal(button.getAttribute('href'), '/xe?seatFilter=7');
    assert.equal(button.parentElement.previousElementSibling.textContent, 'Nên tính cả hành lý.');
    assert.equal(button.parentElement.nextElementSibling.textContent, 'Ngày thuê');
  } finally {
    window.close();
  }
});

test('keeps distinct excerpts and respects article CTA settings', () => {
  assert.equal(visibleArticleExcerpt('Tóm tắt', '<p>Một đoạn khác.</p>'), 'Tóm tắt');
  assert.equal(visibleArticleExcerpt('Tóm tắt', '<h2>Chọn xe</h2><p>Tóm tắt</p>'), 'Tóm tắt');
  assert.equal(rentalArticleAction({ slug: { current: 'khi-nao-nen-thue-xe-7-cho' }, ctaEnabled: false }), null);
  assert.equal(rentalArticleAction({ slug: { current: 'bai-viet-khac' }, ctaPrimaryUrl: '/xe' }), null);
  assert.equal(rentalArticleAction({ slug: { current: 'thue-xe-tu-lai-di-san-bay-noi-bai' } }).href, '/xe-san-bay-noi-bai');
  assert.equal(rentalArticleAction({ slug: { current: 'cat-ba-tu-lai-co-can-di-pha-khong' }, ctaPrimaryUrl: '/di-dau/cat-ba' }).href, '/xe');
});

test('an organic article remains the booking landing page across a full page navigation', (t) => {
  const blog = new JSDOM('<a data-blog-action="inline_vehicle_schedule" href="/xe/vinfast-limo-green-2025">Xem xe</a>', {
    url: origin + article + '?ignore=remove-this-value',
    referrer: 'https://www.google.com/',
    runScripts: 'outside-only',
  });
  const vehicle = new JSDOM('', { url: origin + '/xe/vinfast-limo-green-2025', referrer: origin + article });
  t.after(() => { blog.window.close(); vehicle.window.close(); });
  blog.window.eval(readFileSync(new URL('../public/analytics-static.js', import.meta.url), 'utf8'));
  blog.window.document.querySelector('a').dispatchEvent(new blog.window.Event('click', { bubbles: true }));
  const key = 'carmatch_blog_landing_v1';
  const handoff = blog.window.sessionStorage.getItem(key);
  assert.doesNotMatch(handoff, /remove-this-value/);
  assert.ok(Array.from(blog.window.dataLayer).some((row) => row[1] === 'blog_conversion_click' && row[2].article_slug === slug));

  vehicle.window.sessionStorage.setItem(key, handoff);
  vehicle.window.matchMedia = () => ({ matches: false });
  for (const name of ['window', 'document', 'localStorage', 'sessionStorage']) {
    const previous = Object.getOwnPropertyDescriptor(globalThis, name);
    Object.defineProperty(globalThis, name, { configurable: true, value: name === 'window' ? vehicle.window : vehicle.window[name] });
    t.after(() => {
      if (previous) Object.defineProperty(globalThis, name, previous);
      else Reflect.deleteProperty(globalThis, name);
    });
  }
  const attribution = getAttributionSnapshot();
  assert.equal(attribution.landing_page, article);
  assert.equal(attribution.blog_article, slug);
  assert.equal(attribution.traffic_source, 'google');
  assert.equal(attribution.traffic_medium, 'organic');
  assert.equal(getAttributionSnapshot().session_id, attribution.session_id);
});

test('the price guide records schedule searches from the submitted form', (t) => {
  const priceSlug = 'thue-xe-tu-lai-ha-noi-gia-bao-nhieu';
  const post = { slug: { current: priceSlug }, title: 'Bảng giá thuê xe', bodyHtml: '<p>Giá cơ sở.</p>' };
  const { window } = new JSDOM(renderBlogPage(post), {
    url: origin + '/blog/' + priceSlug,
    referrer: 'https://www.google.com/',
    runScripts: 'outside-only',
  });
  t.after(() => window.close());
  window.eval(readFileSync(new URL('../public/analytics-static.js', import.meta.url), 'utf8'));

  const form = window.document.querySelector('form[action="/xe"]');
  form.elements.from.value = '2026-12-17';
  form.elements.to.value = '2026-12-18';
  form.dispatchEvent(new window.Event('submit', { bubbles: true, cancelable: true }));
  const searches = Array.from(window.dataLayer).filter((row) => row[1] === 'cm_cta_click');
  assert.equal(searches.length, 1);
  const payload = searches[0][2];
  assert.equal(payload.cta, 'price-guide-schedule-search');
  assert.equal(payload.page_path, '/blog/' + priceSlug);
  assert.equal(payload.target_path, '/xe');
  assert.doesNotMatch(JSON.stringify(payload), /2026-12-1[78]/);
});
