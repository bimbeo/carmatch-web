import assert from 'node:assert/strict';
import test from 'node:test';
import { JSDOM } from 'jsdom';
import { airportCityPosts } from '../scripts/airport-city-posts.mjs';
import { airportPickupGuide } from '../server/blog/airport-pickup-guide.js';
import { airportPriceGuide } from '../server/blog/airport-price-guide.js';
import { airportGuideSummary, refreshPriorityGuide } from '../server/blog/priority-guides.js';
import { renderPriceGuideSchedule } from '../server/blog/article-presentation.js';
import { applyBlogCover } from '../server/blog/cover-art.js';
import { sanitizeBlogHtml } from '../server/blog/sanitize.js';
import { geoPriorityPages } from '../src/data/geoKnowledge.ts';
import { airportPickupTimes, compareAirportQuotes, mountAirportGuide } from '../src/lib/blogAirport.js';
import { airportLoadFromQuery, airportScheduleFromQuery, validateAirportSchedule } from '../src/data/airportTransfer.mjs';

const site = 'https://www.carmatch.vn';
const posts = [...airportCityPosts(site), ...[
  'kinh-nghiem-don-khach-san-bay-noi-bai-t1-t2', 'taxi-san-bay-noi-bai-gia-bao-nhieu',
].map(current => refreshPriorityGuide({ slug: { current }, publishedAt: '2026-06-20' }))];

test('airport cluster has four distinct guides and no rental fallback', () => {
  const covers = new Set();
  for (const post of posts) {
    const path = '/blog/' + post.slug.current;
    assert.deepEqual(post.categories, ['Xe sân bay Nội Bài']);
    if (post.canonicalUrl) assert.equal(post.canonicalUrl, site + path);
    assert.ok(geoPriorityPages.find(page => page.path === path)?.internalLinks.includes('/xe-san-bay-noi-bai'));
    assert.ok(post.seoDescription.length <= 160);
    const clean = sanitizeBlogHtml(post.bodyHtml);
    assert.match(clean, /href="https:\/\//);
    assert.match(clean, /href="\/xe-san-bay-noi-bai#dat-xe"/);
    if (post.title === airportPickupGuide.title) assert.match(clean, /airport-arrivals/);
    const { editorialCover } = applyBlogCover(post, site);
    assert.ok(editorialCover?.alt);
    covers.add(editorialCover.alt);
    const markup = renderPriceGuideSchedule(post);
    assert.match(markup, /data-tool="airport"/);
    assert.match(markup, /href="\/xe-san-bay-noi-bai#dat-xe"/);
    assert.equal(renderPriceGuideSchedule({ ...post, ctaEnabled: false }), '');
  }
  assert.equal(covers.size, 4);
});

test('the two existing article paths keep publication dates and newer CMS edits', () => {
  [airportPickupGuide, airportPriceGuide].forEach((guide, i) => {
    const post = posts[i + 2];
    assert.equal(post.publishedAt, '2026-06-20');
    assert.equal(post.title, guide.title);
    const newer = { ...post, title: 'Edited', updatedAt: '2027-01-01' };
    assert.equal(refreshPriorityGuide(newer), newer);
    assert.deepEqual(airportGuideSummary({ slug: post.slug.current, updated_at: newer.updatedAt }), {});
    assert.equal(airportGuideSummary({ slug: post.slug.current, updated_at: post.publishedAt }).title, guide.title);
  });
});

test('flight day and pickup day use Vietnam time, including midnight rollover', () => {
  assert.deepEqual(airportPickupTimes('2028-01-01', '02:00', 120, 45, 15), {
    atGate: { date: '2028-01-01', time: '00:00' }, pickup: { date: '2027-12-31', time: '23:00' },
  });
  assert.equal(airportPickupTimes('2028-02-29', '07:00', 120, 45, 15).pickup.time, '04:00');
  assert.equal(airportPickupTimes('2027-02-29', '07:00', 120, 45, 15), null);
  for (const value of [NaN, -1, 0.1, 721]) assert.equal(airportPickupTimes('2028-01-01', '07:00', 120, 45, value), null);
});

test('compare only confirmed quotes with all fees, allowing explicit zero', () => {
  assert.match(compareAirportQuotes('200.000', '0', '150000', '60.000'), /A thấp hơn 10.000đ/);
  assert.match(compareAirportQuotes('100000', '50000', '150000', '0'), /bằng nhau/);
  assert.match(compareAirportQuotes('100000', '', '150000', '0'), /Cần đủ/);
  for (const price of ['-1', '1.22', '1e4']) assert.match(compareAirportQuotes(price, '0', '150000', '0'), /nguyên/);
});

test('articles hand off a validated schedule and baggage only, no quote or address data', () => {
  for (const [i, post] of posts.entries()) {
    const dom = new JSDOM(renderPriceGuideSchedule(post), { url: site });
    const root = dom.window.document.querySelector('cm-trip-guide');
    const form = root.querySelector('form');
    const field = key => form.elements.namedItem(key);
    const next = root.querySelector('[data-next]');
    assert.equal(root.querySelector('[data-schedule]').hidden, true);
    assert.equal(root.querySelector('[data-fallback]').hidden, false);
    mountAirportGuide(root, form);
    assert.equal(root.querySelector('[data-schedule]').hidden, false);
    assert.equal(root.querySelector('[data-fallback]').hidden, true);
    assert.equal(Boolean(root.querySelector('details.airport-schedule:not([open])')), i !== 1);
    if (i === 0) assert.equal(field('area').value, 'Phố cổ');
    field('date').value = '2090-01-01';
    field('time').value = '02:00';
    field('terminal').value = 'T2';
    field('area').value = 'Mỹ Đình';
    field('passengers').value = '4';
    field('large_bags').value = '3';
    field('strollers').value = '1';
    if (i === 3) {
      field('baseA').value = '975555';
      field('direction').value = 'to_airport';
    }
    form.oninput();
    const url = new URL(next.href);
    assert.equal(url.pathname, '/xe-san-bay-noi-bai');
    assert.equal(url.hash, '#dat-xe');
    assert.doesNotMatch(url.href, /975555|baseA/);
    const schedule = airportScheduleFromQuery(url.searchParams);
    const direction = i % 2 ? 'to_airport' : 'from_airport';
    assert.deepEqual(schedule, { direction, terminal: 'T2', area: 'Mỹ Đình',
      date: i === 1 ? '2089-12-31' : '2090-01-01', time: i === 1 ? '23:00' : '02:00' });
    assert.deepEqual(validateAirportSchedule({ direction, legs: [{ ...schedule, address: schedule.area }] }), {});
    assert.deepEqual(airportLoadFromQuery(url.searchParams), { passengers: 4, large_bags: 3, cabin_bags: 0, strollers: 1 });
    for (const [key, value] of [['area', 'arbitrary address'], ['terminal', 'T3'], ['direction', 'round_trip'], ['time', '24:00'], ['date', '2000-01-01']]) {
      const invalid = new URLSearchParams(url.search);
      invalid.set(key, value);
      assert.equal(airportScheduleFromQuery(invalid), null);
    }
    url.searchParams.append('time', '10:00');
    assert.equal(airportScheduleFromQuery(url.searchParams), null);
    field('date').value = '2001-01-01';
    form.oninput();
    assert.equal(next.hidden, true);
    assert.equal(next.hasAttribute('href'), false);
    dom.window.close();
  }
});
