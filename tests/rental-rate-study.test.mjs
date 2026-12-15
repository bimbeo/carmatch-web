import { test } from 'node:test';
import assert from 'node:assert/strict';
import rates from '../src/data/rentalRateStudy.json' with { type: 'json' };
import resources from '../src/data/rentalResources.json' with { type: 'json' };
import planners from '../src/data/rentalPages.json' with { type: 'json' };
import artwork from '../server/blog/cover-catalog.json' with { type: 'json' };
import { garagePost } from '../scripts/garage-post.mjs';
import { renderPriceGuideSchedule } from '../server/blog/article-presentation.js';
import { priceGuideSlug } from '../src/data/choiceOptions.mjs';

test('Rental rate report reconciles totals and omits small-sample prices', () => {
  assert.equal(rates.months.reduce((total, row) => total + row.count, 0), rates.count);
  assert.equal(rates.count, 248);
  for (const row of rates.months) {
    assert.equal(row.median == null, row.count < 20);
  }
  for (const row of [...rates.models, rates]) {
    assert.equal(row.weekday.count + row.weekend.count, row.count);
    assert.ok(row.weekday.count >= 10 && row.weekend.count >= 10);
    assert.ok(row.weekday.median > 0 && row.weekend.median > 0);
  }
});

test('Report is linked from the live price guide and cost comparison', () => {
  const path = resources.find(r => r.key === 'rates').path;
  assert.ok(renderPriceGuideSchedule({ slug: { current: priceGuideSlug } }).includes(path));
  assert.ok(planners.some(p => p.links.some(([href]) => href === path)));
});

test('Garage guide and replacement planner link to one another', () => {
  const post = garagePost('https://www.carmatch.vn');
  const target = planners.find(p => p.path === post.ctaPrimaryUrl.split('#')[0]);
  assert.ok(target.links.some(([href]) => href === '/blog/' + post.slug.current));
  assert.ok(post.bodyHtml.includes(target.path + '#lich-thue'));
  assert.equal(artwork[post.slug.current].file, 'gara-xe-thay-the');
});
