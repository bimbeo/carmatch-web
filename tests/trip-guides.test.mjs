import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { JSDOM } from 'jsdom';
import { tripGuides } from '../scripts/trip-guides.mjs';
import { renderPriceGuideSchedule } from '../server/blog/article-presentation.js';
import { applyBlogCover } from '../server/blog/cover-art.js';
import { renderBlogHub } from '../server/blog/hub.js';
import { airportLoadFromQuery, airportVehicleFit } from '../src/data/airportTransfer.mjs';
import checklist from '../src/data/handoverChecklist.json' with { type: 'json' };
import routing from '../vercel.json' with { type: 'json' };

const site = 'https://www.carmatch.vn';
const guides = tripGuides(site);
const bySlug = slug => guides.find(post => post.slug.current === slug);
const formFor = slug => new JSDOM(renderPriceGuideSchedule(bySlug(slug)), { url: site }).window;

test('all four pages have distinct clean routes, linked images and downloadable document', () => {
  const paths = [...guides.map(post => new URL(post.canonicalUrl).pathname), checklist.path];
  assert.equal(new Set(paths).size, 4);
  const rules = routing.routes.slice(0, routing.routes.findIndex(rule => rule.handle === 'filesystem'));
  for (const path of paths) {
    for (const request of [path, path + '/']) {
      const rule = rules.find(route => !route.continue && !route.has && new RegExp('^' + route.src + '$').test(request));
      assert.ok(rule?.dest, request);
      assert.equal(request.replace(new RegExp('^' + rule.src + '$'), rule.dest), path + '/index.html');
    }
  }
  const images = guides.map(post => {
    const cover = applyBlogCover(post, site);
    assert.ok(cover.editorialCover.alt);
    const path = new URL(cover.mainImageUrl).pathname;
    assert.ok(existsSync('public' + path), path);
    return path;
  });
  assert.equal(new Set(images).size, 3);
  assert.equal(readFileSync('public' + checklist.pdf).subarray(0, 5).toString(), '%PDF-');
  assert.equal(checklist.angles.length, 8);
  const header = routing.routes.find(rule => rule.continue && new RegExp('^' + rule.src + '$').test(checklist.pdf)
    && rule.headers?.Link?.includes('canonical'));
  assert.equal(header?.headers.Link, '<' + site + checklist.path + '>; rel="canonical"');
  assert.equal(checklist.groups.flatMap(group => group.items).length, 14);
});

test('topic filters include the new posts for choosing and using a rental', () => {
  const { window } = new JSDOM(renderBlogHub(guides, { formatDate: d => d }));
  for (const [slug, topic] of [
    ['carnival-di-6-nguoi-va-vali', 'chon-xe'],
    ['xe-san-bay-noi-bai-4-7-cho-vali', 'chon-xe'],
    ['xe-san-bay-noi-bai-4-7-cho-vali', 'di-tinh'],
    ['huong-dan-sac-xe-dien-thue-lan-dau', 'nhan-tra'],
  ]) assert.ok(window.document.querySelector(`[data-topics~="${topic}"] a[href="/blog/${slug}"]`), slug);
  window.close();
});

test('the airport guide transfers only passenger and luggage counts and uses the quote form recommendations', () => {
  const win = formFor('xe-san-bay-noi-bai-4-7-cho-vali');
  const form = win.document.querySelector('form');
  assert.equal(form.action, site + '/xe-san-bay-noi-bai#dat-xe');
  for (const [passengers, large_bags, cabin_bags, strollers, expected] of [
    [2, 2, 0, 0, 'five'], [4, 2, 0, 0, 'seven'], [3, 2, 0, 1, 'mpv'],
    [4, 4, 0, 0, undefined], [2, 2, 1, 0, 'seven'], [7, 0, 0, 0, undefined],
  ]) {
    const fields = { passengers, large_bags, cabin_bags, strollers };
    for (const [name, count] of Object.entries(fields)) form.elements.namedItem(name).value = count;
    const params = new URLSearchParams(new win.FormData(form));
    const load = airportLoadFromQuery(params);
    assert.deepEqual(load, fields);
    assert.equal(airportVehicleFit(load)[0], expected);
  }
  win.close();
});

test('ordinary links, duplicate parameters and invalid counts cannot replace quote defaults', () => {
  const valid = 'load=luggage&passengers=4&large_bags=2&cabin_bags=0&strollers=0';
  for (const query of ['', valid.slice(13), valid + '&passengers=1', valid.replace('=4', '=0'), valid.replace('=4', '=13'),
    valid.replace('=2', '=1.2'), valid.replace('=2', '=-1'), valid.replace('strollers=0', 'strollers=4'), valid.replace('strollers=0', '')]) {
    assert.equal(airportLoadFromQuery(new URLSearchParams(query)), null, query);
  }
});

test('Carnival takes both dates to booking, EV comparison selects the two cars in the article', () => {
  const win = formFor('carnival-di-6-nguoi-va-vali');
  const form = win.document.querySelector('form');
  assert.equal(form.action, site + '/xe/kia-carnival#booking');
  assert.equal(form.method, 'get');
  assert.ok(form.elements.from.required && form.elements.to.required);
  assert.equal(form.elements.pickupHour.value, '8');
  assert.equal(form.elements.returnHour.value, '20');
  win.close();
  const ev = new URL(bySlug('huong-dan-sac-xe-dien-thue-lan-dau').ctaPrimaryUrl, site);
  assert.equal(ev.pathname, '/cong-cu/tinh-chi-phi-thue-xe-tu-lai');
  assert.equal(ev.searchParams.get('car'), 'vinfast-vf3-2025');
  assert.equal(ev.searchParams.get('other'), 'vinfast-vf5-2025');
});

test('each new guide or checklist has at least one contextual inbound link', () => {
  for (const [source, target] of [
    ['carnival-xpander-hay-limo-green', '/blog/carnival-di-6-nguoi-va-vali'],
    ['thue-xe-dien-ai-tra-phi-sac', '/blog/huong-dan-sac-xe-dien-thue-lan-dau'],
    ['can-chup-nhung-gi-khi-nhan-xe-tu-lai', checklist.path],
    ['bien-ban-ban-giao-xe-thue-can-co-gi', checklist.path],
  ]) assert.ok(renderPriceGuideSchedule({ slug: { current: source } }).includes(target));
  assert.match(bySlug('carnival-di-6-nguoi-va-vali').bodyHtml, /href="\/blog\/xe-san-bay-noi-bai-4-7-cho-vali#chon-xe"/);
});
