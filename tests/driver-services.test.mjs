import assert from 'node:assert/strict';
import test from 'node:test';
import { JSDOM } from 'jsdom';
import { driverComparisonGuide, driverFeePost } from '../server/blog/driver-guides.js';
import { refreshPriorityGuide, airportGuideSummary } from '../server/blog/priority-guides.js';
import { renderPriceGuideSchedule } from '../server/blog/article-presentation.js';
import { applyBlogCover } from '../server/blog/cover-art.js';
import { sanitizeBlogHtml } from '../server/blog/sanitize.js';
import { mountDriverGuide } from '../src/lib/blogDriver.js';
import { airportLoadFromQuery, airportScheduleFromQuery, AIRPORT_INTERCITY_AREAS } from '../src/data/airportTransfer.mjs';
import { dayDriverSchedule, intercityQuoteLink, shipWindow } from '../src/lib/driverQuote.ts';
import { geoPriorityPages } from '../src/data/geoKnowledge.ts';
import services from '../src/data/driverServices.json' with { type: 'json' };

const site = 'https://www.carmatch.vn';
const fee = driverFeePost(site);
const comparison = { slug: { current: 'nen-thue-xe-tu-lai-hay-xe-co-tai-xe-taxi-xe-cong-nghe' }, publishedAt: '2026-06-21' };
const now = new Date('2026-12-13T15:00:00+07:00');

test('two guides and eight distinct services have an answer and contextual links', () => {
  const paths = [fee, comparison].map(post => '/blog/' + post.slug.current).concat(services.map(s => s.path));
  assert.equal(new Set(paths).size, 10);
  for (const path of paths) {
    const matches = geoPriorityPages.filter(item => item.path === path);
    assert.equal(matches.length, 1);
    assert.ok(matches[0].internalLinks.length >= 2 && matches[0].directAnswer);
  }
  assert.equal(new Set(services.map(s => s.image)).size, 8);
  for (const page of services) {
    assert.ok(page.title && page.description.length <= 160 && page.faq.length >= 2);
    assert.match(sanitizeBlogHtml(fee.bodyHtml), new RegExp(page.path));
  }
  for (const post of [fee, refreshPriorityGuide(comparison)]) {
    assert.ok(post.seoTitle && post.seoDescription.length <= 160);
    assert.ok(applyBlogCover(post, site).editorialCover.alt);
    assert.match(sanitizeBlogHtml(post.bodyHtml), /<table/);
    assert.equal(renderPriceGuideSchedule({ ...post, ctaEnabled: false }), '');
  }
});

test('preserve comparison URL, date and newer CMS content, attach the right booking tool', () => {
  const updated = refreshPriorityGuide(comparison);
  assert.equal(updated.publishedAt, comparison.publishedAt);
  assert.equal(updated.title, driverComparisonGuide.title);
  assert.equal(updated.slug.current, comparison.slug.current);
  assert.match(renderPriceGuideSchedule(updated), /data-tool="family"/);
  for (const slug of ['kia-carnival', 'vinfast-limo-green-2025', 'mitsubishi-xpander-2023']) {
    assert.ok(renderPriceGuideSchedule(updated).includes(slug));
  }
  const next = { ...comparison, title: 'New', updatedAt: '2027-01-01' };
  assert.equal(refreshPriorityGuide(next), next);
  assert.deepEqual(airportGuideSummary({ slug: next.slug.current, updated_at: next.updatedAt }), {});
  assert.equal(airportGuideSummary({ slug: next.slug.current, published_at: comparison.publishedAt }).title, updated.title);
});

test('two examples reconcile and reject missing costs', () => {
  const { document } = new JSDOM(renderPriceGuideSchedule(fee)).window;
  const form = document.querySelector('[data-tool="driver"] form');
  mountDriverGuide(form);
  const value = () => form.querySelector('output').value;
  assert.match(value(), /1.240.000đ.*1.200.000đ.*Gói giờ rẻ hơn 40.000đ/);
  form.elements.wait.value = '1';
  form.oninput();
  assert.match(value(), /Theo chuyến rẻ hơn 80.000đ/);
  form.elements.extra.value = '180';
  form.oninput();
  assert.match(value(), /bằng nhau/);
  form.elements.over.value = '';
  form.oninput();
  assert.match(value(), /Nhập đủ/);
});

test('driver day schedule compares Vietnam local dates, including invalid dates and overnight', () => {
  assert.equal(dayDriverSchedule('2026-12-13', '15:01', '18:16', now), '13/12/2026 · 15:01 – 18:16 · 3 giờ 15 phút');
  for (const [day, from, to] of [['2026-12-13','15:00','16:00'], ['2027-02-29','09:00','10:00'],
    ['2027-01-01','22:00','06:00'], ['2027-01-01','08:00','08:00'], ['2027-01-01','08:00','24:00']]) {
    assert.equal(dayDriverSchedule(day, from, to, now), null);
  }
});

test('one-way handoff admits only named places in the selected area, no private data', () => {
  for (const [route, areas] of Object.entries(AIRPORT_INTERCITY_AREAS)) {
    for (const area of areas) for (const direction of ['to_airport', 'from_airport']) {
      const info = { date: '2027-01-02', time: '01:05', terminal: 'T2', direction, area };
      const data = new FormData();
      for (const [key, value] of Object.entries({ ...info, passengers: 4, large_bags: 3, cabin_bags: 1, strollers: 0, phone: 'private' })) data.set(key, value);
      const url = new URL(intercityQuoteLink(route, data, now), site);
      assert.equal(url.pathname, '/xe-san-bay-noi-bai');
      assert.equal(url.hash, '#dat-xe');
      assert.ok(!url.href.includes('private'));
      assert.deepEqual(airportScheduleFromQuery(url.searchParams, now), info);
      assert.equal(airportLoadFromQuery(url.searchParams).passengers, 4);
      assert.equal(intercityQuoteLink(route === 'halong' ? 'ninhbinh' : 'halong', data, now), null);
      data.set('area', 'Địa chỉ riêng');
      assert.equal(intercityQuoteLink(route, data, now), null);
      data.set('area', area);
      data.set('passengers', '0');
      assert.equal(intercityQuoteLink(route, data, now), null);
    }
  }
});

test('ship deadline is same day and subtracts both transfers', () => {
  assert.match(shipWindow('08:00', '11:30', 50, 20), /2 giờ 20 phút/);
  assert.match(shipWindow('08:00', '09:10', 50, 20), /Không còn/);
  assert.match(shipWindow('23:30', '01:30', 30, 20), /cùng ngày/);
  assert.match(shipWindow('08:00', '11:30', -1, 20), /Kiểm tra/);
});
