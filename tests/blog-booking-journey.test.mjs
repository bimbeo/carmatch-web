import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { JSDOM } from 'jsdom';
import { refreshPriorityGuide, withGuideAction } from '../server/blog/priority-guides.js';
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
