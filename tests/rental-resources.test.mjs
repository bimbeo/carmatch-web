import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { exampleBags, luggagePlans } from '../src/lib/luggage.ts';
import { parseDong, compareTotals } from '../src/lib/blogProvider.js';
import { toolSchedule, dailyEstimate } from '../src/lib/scheduledQuote.ts';
import { providerSlug, providerGuide } from '../server/blog/provider-guide.js';
import { refreshPriorityGuide, airportGuideSummary } from '../server/blog/priority-guides.js';
import { renderPriceGuideSchedule } from '../server/blog/article-presentation.js';
import resources from '../src/data/rentalResources.json' with { type: 'json' };
import vercel from '../vercel.json' with { type: 'json' };

test('Each footprint fits exactly one layer, handles rotation, and never overlaps or drops an item', () => {
  for (const bags of [
    exampleBags,
    [{ ...exampleBags[1], count: 4 }],
    exampleBags.map((b, i) => ({ ...b, count: 3 - i })),
  ]) {
    const layouts = luggagePlans(bags);
    assert.ok(layouts.length);
    for (const { width, depth, height, tiles } of layouts) {
      assert.equal(
        tiles.length,
        bags.reduce((n, b) => n + b.count, 0),
      );
      for (const [i, t] of tiles.entries()) {
        assert.ok(t.x >= 0 && t.y >= 0 && t.x + t.w <= width && t.y + t.d <= depth);
        const b = bags[t.i];
        assert.ok(height >= b.height);
        assert.deepEqual([t.w, t.d].sort(), [b.width, b.depth].sort());
        for (const u of tiles.slice(i + 1))
          assert.ok(u.x >= t.x + t.w || t.x >= u.x + u.w || u.y >= t.y + t.d || t.y >= u.y + u.d);
      }
    }
  }
});
test('Two mixed rows fit two large bags and two cabin bags in 86 by 150 cm', () => {
  const pair = exampleBags.slice(0, 2).map((b) => ({ ...b, count: 2 }));
  const layout = luggagePlans(pair).find((p) => p.width <= 86 && p.depth <= 150);
  assert.ok(layout);
  assert.equal(layout.height, 30);
  for (const y of [0, 75])
    assert.deepEqual(
      layout.tiles
        .filter((t) => t.y === y)
        .map((t) => t.i)
        .sort(),
      [0, 1],
    );
});
test('Bag dimensions must be usable before drawing a layout', () => {
  for (const n of [NaN, 0, -1, 1.3, 251]) assert.equal(luggagePlans([{ ...exampleBags[0], width: n }]), null);
  assert.equal(luggagePlans([{ ...exampleBags[0], count: 7 }]), null);
  assert.equal(luggagePlans([]), null);
  assert.equal(luggagePlans([{ ...exampleBags[0], count: 1 }]).length, 2);
});
test('Empty fees are unknown, explicit zero is valid and refundable amounts stay separate', () => {
  assert.equal(parseDong('750.000'), 750000);
  assert.equal(parseDong(''), null);
  for (const s of ['-3', '1,2', '100.50', '750k', '1e3']) assert.ok(Number.isNaN(parseDong(s)));
  assert.ok(compareTotals([750000, null, 0, null]).error);
  assert.equal(compareTotals([750000, 0, 0, 500000]).total, 750000);
  assert.equal(compareTotals([750000, 100000, 50000, null]).total, 900000);
});
test('Schedule uses Hanoi time and survives one-way and round-trip quote to booking', () => {
  const now = new Date('2026-12-13T17:30:00Z');
  assert.equal(toolSchedule(new URLSearchParams(), now).pickupDate, '2026-12-15');
  const range = toolSchedule(
    new URLSearchParams('from=2027-01-12&to=2027-01-12&pickupHour=8&returnHour=20'),
    now,
  );
  const car = { slug: 'vinfast-vf3-2025', price: 600000, available: true, kmPerDay: 250, kmSurcharge: 3000 };
  for (const direction of ['pickup', 'return', 'roundtrip']) {
    const quote = dailyEstimate(car, range, [], now, { mode: 'delivery', direction, point: 'times-city' });
    assert.equal(quote.cost.total, direction === 'roundtrip' ? 800000 : 700000);
    const url = new URL(quote.href, 'https://www.carmatch.vn');
    assert.equal(url.searchParams.get('hub'), 'delivery');
    assert.equal(url.searchParams.get('direction'), direction);
    assert.equal(url.searchParams.get('pickupHour'), '8');
    assert.equal(url.searchParams.get('to'), '2027-01-12');
    assert.equal(url.hash, '#booking');
  }
  assert.equal(dailyEstimate(car, range, null, now).cost, null);
});
test('Same provider slug and card, protected newer CMS copy, and existing article links', () => {
  const post = { slug: { current: providerSlug }, updatedAt: '2026-12-11' };
  assert.equal(refreshPriorityGuide(post).title, providerGuide.title);
  assert.equal(
    airportGuideSummary({ slug: providerSlug, updated_at: post.updatedAt }).title,
    providerGuide.title,
  );
  const edited = { ...post, title: 'Bản biên tập 2027', updatedAt: '2027-02-01' };
  assert.equal(refreshPriorityGuide(edited), edited);
  assert.match(renderPriceGuideSchedule(post), /data-tool="provider"/);
  assert.equal(renderPriceGuideSchedule({ ...post, ctaEnabled: false }), '');
  const links = renderPriceGuideSchedule({ slug: { current: 'bien-ban-ban-giao-xe-thue-can-co-gi' } });
  assert.ok(links.includes(resources[1].path) && links.includes('/tai-lieu/checklist-nhan-tra-xe-tu-lai'));
  assert.ok(
    renderPriceGuideSchedule({ slug: { current: 'xpander-cho-duoc-bao-nhieu-vali' } }).includes(
      resources[0].path,
    ),
  );
});
test('Resources are directly served, with both downloadable formats', () => {
  for (const r of resources)
    assert.ok(vercel.routes.some((rule) => rule.src === r.path + '/?' && rule.dest === r.path + '/index.html'));
  for (const [ext, sig] of [
    ['docx', 'PK'],
    ['pdf', '%PDF'],
  ]) {
    const path = resources[1].path + '.' + ext;
    assert.equal(
      readFileSync('public' + path)
        .subarray(0, sig.length)
        .toString(),
      sig,
    );
    assert.ok(
      vercel.routes.some(
        (r) => r.headers?.Link?.includes(resources[1].path + '>') && new RegExp('^' + r.src + '$').test(path),
      ),
    );
  }
});
