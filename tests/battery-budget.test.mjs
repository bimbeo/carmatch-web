import test from 'node:test';
import assert from 'node:assert/strict';
import { batteryBudget, batteryExample } from '../src/lib/batteryBudget.ts';
import { meetingProfiles, initialHandover } from '../src/data/localMeeting.ts';
import { localRentalAreas } from '../src/data/localRentalAreas.ts';
import { geoPriorityPages } from '../src/data/geoKnowledge.ts';
import { scheduledOffer } from '../src/lib/rentalDiscovery.ts';
import { renderPriceGuideSchedule } from '../server/blog/article-presentation.js';
import resources from '../src/data/rentalResources.json' with { type: 'json' };

const calculate = (overrides) => batteryBudget({ ...batteryExample, ...overrides });

test('battery range uses usable energy above reserve, not nominal full battery', () => {
  const example = calculate({ rate: 4000 });
  assert.equal(example.available, 24);
  assert.equal(example.perStop, 24);
  assert.deepEqual(example.low, { initialKm: 160, stops: 1, used: 45, needed: 21, fee: 84000 });
  assert.deepEqual(example.high, { initialKm: 120, stops: 2, used: 60, needed: 36, fee: 144000 });
});
test('the minimum stop count includes charging before departure and a partial last stop', () => {
  assert.equal(calculate({ distance: 120 }).high.stops, 0);
  assert.equal(calculate({ distance: 240 }).high.stops, 1);
  assert.equal(calculate({ distance: 241 }).high.stops, 2);
  assert.equal(calculate({ distance: 120, start: 20 }).high.stops, 1);
  assert.equal(calculate({ distance: 300, target: 50 }).high.stops, 3);
  assert.equal(calculate({ distance: 1, rate: 4000 }).low.fee, 0);
  assert.equal(calculate({ capacity: 37.2, distance: 372, low: 12, high: 12 }).high.stops, 1);
});
test('invalid state of charge, unusable consumption bands and blank numbers produce no quote', () => {
  for (const data of [
    { capacity: 0 },
    { capacity: NaN },
    { high: 14 },
    { low: 0 },
    { rate: -1 },
    { start: 19 },
    { target: 20 },
    { start: 101 },
    { distance: Infinity },
    { reserve: 100 },
  ]) {
    const result = calculate(data);
    assert.ok(result.error);
    assert.equal(result.high, undefined);
  }
});
test('EV planning guides link to the same calculator with a canonical entry in the knowledge map', () => {
  const resource = resources.find((item) => item.key === 'battery');
  assert.equal(resource.path, '/cong-cu/du-toan-pin-xe-dien-di-tinh');
  assert.ok(geoPriorityPages.some((page) => page.path === resource.path));
  assert.ok(resource.description.length <= 160);
  for (const current of ['lap-ke-hoach-sac-xe-dien-khi-di-tinh', 'chi-phi-sac-vf5-cho-chuyen-di-300-km']) {
    const html = renderPriceGuideSchedule({ slug: { current } });
    assert.ok(html.includes(resource.path));
    if (current.startsWith('lap-')) assert.ok(html.includes('/blog/huong-dan-sac-xe-dien-thue-lan-dau'));
  }
});
test('Minh Khai keeps Times City distinct from a delivery address and preserves the return leg through booking', () => {
  const area = localRentalAreas.find((a) => a.slug === 'hai-ba-trung');
  assert.equal(area.path, '/thue-xe-tu-lai-hai-ba-trung');
  assert.ok(area.relatedLinks.some((link) => link.href === '/thue-xe-tu-lai-times-city'));
  const profile = meetingProfiles[area.slug];
  assert.equal(profile.point, 'times-city');
  for (const name of ['Imperia Sky Garden', 'Hinode City', 'Sun Grand City Ancora'])
    assert.ok(profile.zones.some((z) => z.name === name));
  const car = {
    available: true,
    slug: 'vinfast-vf5-2025',
    price: 800000,
    kmPerDay: 250,
    kmSurcharge: 3000,
  };
  const range = { pickupDate: '2031-03-18', returnDate: '2031-03-18', pickupHour: 8, returnHour: 20 };
  const quote = (params) =>
    scheduledOffer(
      car,
      range,
      initialHandover(profile, new URLSearchParams(params)),
      [],
      new URLSearchParams(),
    );
  assert.equal(quote('hub=times-city').cost.total, 800000);
  const one = quote('hub=delivery&direction=return&point=times-city');
  assert.equal(one.cost.total, 900000);
  assert.ok(one.href.endsWith('#booking'));
  assert.equal(one.query.get('direction'), 'return');
  assert.equal(one.query.get('point'), 'times-city');
  assert.equal(quote('hub=delivery&direction=roundtrip').cost.total, 1000000);
});
