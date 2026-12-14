import test from 'node:test';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';
import { familyChoicePost, refreshChoiceGuide, choiceSummary } from '../server/blog/choice-guides.js';
import { scheduleAfterArticle } from '../src/data/rentalSupport.mjs';
import { renderArticleBody, renderPriceGuideSchedule } from '../server/blog/article-presentation.js';
import { applyBlogCover } from '../server/blog/cover-art.js';
import { renderBlogHub } from '../server/blog/hub.js';
import { comparisons, priceGuideSlug } from '../src/data/choiceOptions.mjs';
import { mountChoiceGuide, compareChoice } from '../src/lib/blogChoice.js';

const origin = 'https://www.carmatch.vn';
const query =
  '?from=2031-03-18&to=2031-03-18&pickupHour=8&returnHour=20&hub=noi-bai&direction=pickup&point=trung-lan';
const family = familyChoicePost(origin);
const photo = '<figure><img src="/original.webp" alt="Hành lý"></figure>';
const [seats, mpv, ev] = Object.keys(comparisons);
const rows = Object.values(comparisons)
  .flatMap((pair) => pair.cars)
  .map(([slug], i) => ({
    slug,
    daily_base_price: [600000, 800000, 1000000, 1300000, 1000000, 1200000][i],
    km_per_day: [2, 3].includes(i) ? 300 : 250,
    km_surcharge: i === 5 ? 4000 : 3000,
    status: 'available',
    published: true,
  }));

test('family guides keep CMS images, skip later edits and have distinct topics, schedules and cover', () => {
  const posts = [family];
  for (const current of [priceGuideSlug, mpv, ev]) {
    const original = { slug: { current }, bodyHtml: photo, updatedAt: '2026-12-01', categories: [] };
    const post = refreshChoiceGuide(original);
    assert.equal(post.title, choiceSummary({ slug: current, updated_at: original.updatedAt }).title);
    assert.equal(post.bodyHtml.split(photo).length, 2);
    assert.equal(refreshChoiceGuide(post), post);
    const newer = { ...original, updatedAt: '2027-01-02' };
    assert.equal(refreshChoiceGuide(newer), newer);
    assert.deepEqual(choiceSummary({ slug: current, updated_at: newer.updatedAt }), {});
    assert.equal(renderPriceGuideSchedule({ ...post, ctaEnabled: false }), '');
    posts.push(post);
  }
  assert.equal(family.canonicalUrl, origin + '/blog/' + seats);
  assert.equal(applyBlogCover(family, origin).editorialCover.file, 'bon-hay-nam-cho');
  const hub = JSDOM.fragment(renderBlogHub(posts, { formatDate: () => '' }));
  for (const post of posts) {
    const slug = post.slug.current;
    assert.ok(
      hub.querySelector(
        `[data-topics~="${slug === priceGuideSlug ? 'chi-phi' : 'chon-xe'}"] a[href="/blog/${slug}"]`,
      ),
    );
    assert.ok(JSDOM.fragment(post.bodyHtml).querySelector('table'));
    assert.equal(scheduleAfterArticle(post), true);
    assert.match(renderArticleBody(post, post.bodyHtml), /href="#lich-thue"/);
    assert.doesNotMatch(post.seoTitle, /\| Car Match/);
    assert.equal(
      JSDOM.fragment(renderPriceGuideSchedule(post)).querySelectorAll('#lich-thue form[action="/xe"]')
        .length,
      1,
    );
  }
});

async function openForm(t, slug) {
  t.mock.method(globalThis, 'fetch', async (url) => ({
    ok: true,
    json: async () => (url === '/api/vehicles' ? rows : { rules: [] }),
  }));
  const { window } = new JSDOM(renderPriceGuideSchedule({ slug: { current: slug } }), {
    url: origin + '/blog/' + slug + query,
  });
  t.after(() => window.close());
  const guide = window.document.querySelector('cm-trip-guide');
  const form = guide.querySelector('form');
  await mountChoiceGuide(guide, form);
  const edit = (name, value) => {
    const input = form.elements.namedItem(name);
    input.value = value;
    input.dispatchEvent(new window.Event('input', { bubbles: true }));
  };
  const links = () => Array.from(form.querySelectorAll('[data-results] a')).map((a) => new URL(a.href));
  const params = () => new URLSearchParams(new window.FormData(form));
  return { guide, form, edit, links, params };
}

test('budget link passes total, seats and one-way airport, clears stale point and blocks short trips', async (t) => {
  const { form, edit, params } = await openForm(t, priceGuideSlug);
  edit('seatFilter', '4');
  assert.equal(params().get('maxTotal'), '999999');
  assert.equal(params().get('point'), 'trung-lan');
  assert.equal(params().get('seatFilter'), '4');
  edit('direction', 'roundtrip');
  assert.equal(params().has('point'), false);
  edit('hub', 'times-city');
  assert.equal(params().has('direction'), false);
  edit('returnHour', 11);
  assert.ok(form.querySelector('button').disabled);
  edit('returnHour', 12);
  assert.ok(!form.querySelector('button').disabled);
});
test('VF3 and VF5 account for the driver, no booking offer for too few seats', async (t) => {
  const { edit, links, form, params } = await openForm(t, seats);
  assert.equal(links().length, 2);
  assert.match(form.textContent, /850.000/);
  edit('people', '5');
  assert.deepEqual(
    links().map((u) => u.pathname),
    ['/xe/vinfast-vf5-2025'],
  );
  edit('people', '6');
  assert.equal(links().length, 0);
  assert.equal(params().get('seatFilter'), '7');
  edit('people', '4');
  assert.equal(params().has('seatFilter'), false);
  edit('returnHour', '10');
  assert.equal(links().length, 0);
});
test('two days in MPVs preserve dates, one-way fee and the other handover point', async (t) => {
  const { edit, links, form } = await openForm(t, mpv);
  edit('to', '2031-03-19');
  assert.match(form.textContent, /2.250.000/);
  assert.match(form.textContent, /2.850.000/);
  assert.match(form.querySelector('output').textContent, /100.000/);
  for (const url of links()) {
    assert.equal(url.hash, '#booking');
    for (const [key, value] of new URLSearchParams(query))
      assert.equal(url.searchParams.get(key), key === 'to' ? '2031-03-19' : value);
  }
  edit('direction', 'roundtrip');
  assert.match(form.textContent, /2.500.000/);
  assert.equal(links()[0].searchParams.has('point'), false);
});
test('EV overage is an estimate separate from rent, and never inferred on a half day', async (t) => {
  const { edit, form } = await openForm(t, ev);
  assert.match(form.textContent, /1.250.000/);
  assert.match(form.textContent, /1.370.000/);
  assert.match(form.textContent, /1.610.000/);
  assert.match(form.querySelector('output').textContent, /240.000/);
  edit('returnHour', 12);
  assert.match(form.querySelector('output').textContent, /Chưa tính phí vượt km/);
  assert.doesNotMatch(form.textContent, /Dự trù/);
});
test('do not quote inactive vehicles or invent holiday rates', () => {
  const row = rows[0],
    args = [
      comparisons[seats].cars[0],
      { pickupDate: '2031-03-18', pickupHour: 8, returnDate: '2031-03-18', returnHour: 20 },
      { mode: 'self', point: 'times-city', direction: 'roundtrip' },
      null,
      new URLSearchParams(),
      4,
      0,
    ];
  assert.equal(compareChoice({ ...row, published: false }, ...args).href, undefined);
  const result = compareChoice(row, ...args);
  assert.ok(result.href);
  assert.equal(result.total, undefined);
});

test('only the eligible holiday package can display the booking button', () => {
  const rule = {
    id: 'holiday',
    name: 'Gói lễ',
    start_date: '2031-03-18',
    end_date: '2031-03-20',
    adjustment_type: 'fixed',
    adjustment_value: 150000,
    booking_windows: [{ pickup_date: '2031-03-18', return_date: '2031-03-20', adjustment_value: 150000 }],
  };
  const quote = (returnDate) =>
    compareChoice(
      rows[0],
      comparisons[seats].cars[0],
      { pickupDate: '2031-03-18', pickupHour: 8, returnDate, returnHour: 20 },
      { mode: 'delivery', direction: 'return', point: 'times-city' },
      [rule],
      new URLSearchParams(),
      4,
      0,
    );
  assert.equal(quote('2031-03-19').href, undefined);
  assert.equal(quote('2031-03-19').total, undefined);
  const available = quote('2031-03-20');
  assert.ok(available.total > 3 * 600000 + 100000);
  assert.equal(available.delivery, 100000);
  assert.match(available.href, /direction=return/);
});

test('VF3 half-day budget includes selected delivery and excludes a separate deposit', () => {
  const cost = (mode, returnHour) =>
    compareChoice(
      rows[0],
      comparisons[seats].cars[0],
      { pickupDate: '2031-03-18', pickupHour: 8, returnDate: '2031-03-18', returnHour },
      { mode, direction: 'pickup', point: 'times-city' },
      [],
      new URLSearchParams(),
      4,
      0,
    ).total;
  assert.equal(cost('self', 12), 420000);
  assert.equal(cost('delivery', 12), 520000);
  assert.equal(cost('self', 13), 600000);
});
