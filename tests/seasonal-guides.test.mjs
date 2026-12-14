import test from 'node:test';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';
import { seasonalPosts } from '../scripts/seasonal-posts.mjs';
import { renderPriceGuideSchedule } from '../server/blog/article-presentation.js';
import { applyBlogCover } from '../server/blog/cover-art.js';
import { renderBlogHub } from '../server/blog/hub.js';
import { scheduleAfterArticle } from '../src/data/rentalSupport.mjs';
import { mountFamilyGuide } from '../src/lib/blogFamily.js';
import { seasonOptions } from '../src/lib/blogSeason.js';
import { vietnamTime } from '../src/lib/blogDuration.js';

const site = 'https://www.carmatch.vn';
const articles = seasonalPosts(site);
const seasons = ['september', 'january', 'pilgrimage', 'summer'];

test('seasonal articles have distinct covers, canonical URLs and booking tools outside the lunar Tet cluster', () => {
  const hub = JSDOM.fragment(renderBlogHub(articles, { formatDate: x => x }));
  assert.equal(articles.length, 4);
  assert.equal(new Set(articles.map(p => applyBlogCover(p, site).editorialCover.file)).size, 4);
  for (const [i, post] of articles.entries()) {
    const path = '/blog/' + post.slug.current;
    const card = hub.querySelector('[data-topics~="theo-mua"] a[href="' + path + '"]');
    assert.ok(card, path);
    assert.equal(card.closest('[data-topics~="tet"]'), null);
    assert.equal(post.canonicalUrl, site + path);
    assert.ok(post.seoDescription.length <= 160);
    assert.doesNotMatch(post.bodyHtml, /{{|Câu trả lời ngắn|CarMatch/);
    assert.ok(JSDOM.fragment(post.bodyHtml).querySelector('a[href="#lich-thue"]'));
    assert.equal(scheduleAfterArticle(post), true);
    assert.equal(JSDOM.fragment(renderPriceGuideSchedule(post)).querySelector('#lich-thue').dataset.season, seasons[i]);
    assert.equal(renderPriceGuideSchedule({...post, ctaEnabled: false}), '');
  }
});

test('presets use local pickup cutoffs, skip expired weekends and roll forward into the next season', () => {
  const now = {today: '2026-12-13', hour: 18};
  const dates = (name, clock = now) => seasonOptions(name, clock).map(o => [o.from, o.to, o.start, o.end]);
  assert.deepEqual(dates('september'), [['2027-09-02', '2027-09-03', 8, 20], ['2027-09-02', '2027-09-04', 8, 20]]);
  assert.deepEqual(dates('january').map(d => d[1]), ['2027-01-01', '2027-01-02', '2027-01-03']);
  assert.deepEqual(dates('pilgrimage'), [['2027-02-20', '2027-02-20', 7, 20], ['2027-02-19', '2027-02-20', 20, 20]]);
  assert.deepEqual(dates('summer'), [['2027-06-05', '2027-06-06', 8, 20], ['2027-06-04', '2027-06-06', 8, 20]]);
  assert.equal(dates('january', {today:'2027-01-01', hour:8})[0][0], '2028-01-01');
  assert.equal(dates('summer', {today:'2027-06-04', hour:8}).length, 1);
  assert.equal(dates('summer', {today:'2027-06-05', hour:8})[0][0], '2027-06-12');
});

async function setup(t, index, rules = []) {
  const post = articles[index];
  const {window} = new JSDOM(renderPriceGuideSchedule(post), {url:post.canonicalUrl});
  t.after(() => window.close());
  const root = window.document.querySelector('#lich-thue');
  const form = root.querySelector('form');
  const cars = [...form.querySelectorAll('[name=car]')];
  const fleet = cars.map(car => ({
    slug:car.value, published:true, daily_base_price:1000000, km_per_day:300, km_surcharge:3000,
    requires_confirmation: car.value === 'kia-carnival',
  }));
  t.mock.method(globalThis, 'fetch', async url => ({
    ok:true, json:async () => url.startsWith('/data/') ? fleet : {rules},
  }));
  mountFamilyGuide(root, form);
  await new Promise(resolve => setImmediate(resolve));
  const change = (name, value) => {
    const input = form.elements.namedItem(name);
    input.value = value;
    input.dispatchEvent(new window.Event('input', {bubbles:true}));
  };
  return {form, cars, change, book:form.querySelector('.family-book'), output:form.querySelector('output')};
}

for (const [i, season] of seasons.entries()) {
  test(season + ' retains schedule and car through comparison and booking', async t => {
    const {form, cars, change, book, output} = await setup(t, i);
    cars.at(-1).click();
    const options = seasonOptions(season, vietnamTime());
    form.querySelector('[data-presets] button:last-child').click();
    const {from, to, start, end} = options.at(-1);
    const expected = {from, to, pickupHour:String(start), returnHour:String(end)};
    if (!i) {
      assert.match(output.value, /Cọc giữ lịch dự kiến 900\.000đ/);
      change('handover', 'pickup');
      change('point', 'ocean-park');
      Object.assign(expected, {hub:'delivery', direction:'pickup', point:'ocean-park'});
      assert.match(output.value, /Giao nhận 100\.000đ · Báo cọc sau khi xác nhận\nHạn mức 900 km/);
      assert.equal(form.querySelector('input:checked').closest('label').querySelector('strong').textContent, '3.100.000đ');
    }
    if (cars.at(-1).value === 'kia-carnival') assert.match(output.value, /Báo cọc sau khi xác nhận/);
    assert.equal(book.hidden, false);
    const url = new URL(book.href);
    assert.equal(url.pathname, '/xe/' + cars.at(-1).value);
    assert.equal(url.hash, '#booking');
    assert.deepEqual(Object.fromEntries(url.searchParams), expected);
    const compare = new URL(form.querySelector('a[data-other]:not([hidden])').href).searchParams;
    assert.equal(compare.get('car'), cars.at(-1).value);
    assert.equal(compare.get('other'), cars[0].value);
    for (const [key, value] of Object.entries(expected)) assert.equal(compare.get(key), value);
    if (i === 3) assert.match(form.querySelector('.bag-layout').textContent, /84 × 65/);
    const nights = (Date.parse(to) - Date.parse(from)) / 86400000;
    change('from', '2035-05-10');
    assert.equal(form.elements.namedItem('to').value, '2035-05-' + (10 + nights));
    assert.equal(form.querySelector('[data-presets] [aria-pressed=true]'), null);
  });
}

test('a restricted period requires a valid booking window before displaying a holiday total', async t => {
  const [first, second] = seasonOptions('january', vietnamTime());
  const {form, book, output} = await setup(t, 1, [{
    id:'new-year', name:'Tết Dương lịch', start_date:first.from, end_date:second.to,
    adjustment_type:'fixed', adjustment_value:100000,
    booking_windows:[{pickup_date:first.from, return_date:second.to, adjustment_value:120000}],
  }]);
  assert.equal(book.hidden, true);
  assert.match(output.value, /chỉ nhận theo gói/);
  form.querySelector('[data-windows] button').click();
  assert.equal(form.querySelector('[data-windows]').hidden, true);
  assert.equal(book.hidden, false);
  assert.equal(new URL(book.href).searchParams.get('to'), second.to);
  assert.match(output.value, /Điều chỉnh gói lễ 240\.000đ/);
  assert.equal(form.querySelector('.family-car strong').textContent, '2.240.000đ');
});

test('a daily holiday surcharge is included once', async t => {
  const [first] = seasonOptions('january', vietnamTime());
  const {form, output} = await setup(t, 1, [{
    id:'new-year', name:'Tết Dương lịch', start_date:first.from, end_date:first.to,
    adjustment_type:'fixed', adjustment_value:100000,
  }]);
  assert.match(output.value, /Phụ thu lễ 100\.000đ/);
  assert.equal(form.querySelector('.family-car strong').textContent, '1.100.000đ');
});

test('no misleading total if holiday rules are missing', async t => {
  const {form, book, output} = await setup(t, 1, null);
  assert.equal(form.querySelector('.family-car strong').textContent, '—');
  assert.match(output.value, /trên trang xe/);
  assert.equal(book.hidden, false);
});
