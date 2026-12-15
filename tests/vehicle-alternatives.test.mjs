import test from 'node:test';
import assert from 'node:assert/strict';
import { alternativesFor, modelGuides } from '../src/lib/vehicleAlternatives.ts';
import { scheduledOffer } from '../src/lib/rentalDiscovery.ts';
import { readHandover } from '../src/lib/rentalHandover.ts';
import { renderPriceGuideSchedule } from '../server/blog/article-presentation.js';
import resources from '../src/data/rentalResources.json' with { type: 'json' };

const car = (slug, seats = 5, fuel = 'Xăng') => ({
  slug,
  seats,
  fuel,
  price: 800000,
  kmPerDay: 300,
  kmSurcharge: 3000,
  hasVerifiedSeats: true,
  hasVerifiedFuel: true,
  hasVehiclePhoto: true,
  available: true,
});
const fleet = [
  car('mazda-3-2018'),
  car('vinfast-vf5-2025', 5, 'Điện'),
  car('vinfast-fadil-2021', 4),
  car('mitsubishi-xpander-2023', 7),
  car('vinfast-limo-green-2025', 7, 'Điện'),
  car('kia-carnival', 7, 'Dầu'),
];
const guide = (id) => modelGuides.find((item) => item.id === id);

test('Eight reference models share one comparison resource, with a link from the unavailable-model guide', () => {
  assert.deepEqual(
    modelGuides.map((g) => g.id),
    ['vios', 'accent', 'veloz', 'innova', 'everest', 'cx5', 'vf9', 'i10'],
  );
  const page = resources.find((r) => r.key === 'alternatives');
  assert.equal(page.path, '/cong-cu/tim-xe-tu-lai-tuong-tu');
  assert.ok(
    renderPriceGuideSchedule({ slug: { current: 'dat-xe-ma-mau-da-chon-khong-con' } }).includes(page.path),
  );
  for (const item of modelGuides) {
    assert.equal(new Set(item.candidates).size, item.candidates.length);
    assert.deepEqual(alternativesFor(item, [], 4, ''), []);
    assert.ok(alternativesFor(item, fleet, 7, '').every((c) => c.seats >= 7));
  }
});

test('Only eligible, illustrated vehicles with confirmed data can enter the comparison', () => {
  const sedan = fleet[0];
  for (const patch of [
    { available: false },
    { price: 0 },
    { hasVehiclePhoto: false },
    { hasVerifiedSeats: false },
    { hasVerifiedFuel: false },
  ]) {
    assert.deepEqual(alternativesFor(guide('vios'), [{ ...sedan, ...patch }], 3, ''), []);
  }
  assert.deepEqual(alternativesFor(guide('vios'), [sedan, car('toyota-vios')], 3, ''), [sedan]);
});

test('Seats include the driver, and a fuel filter never falls back to a different engine', () => {
  assert.deepEqual(alternativesFor(guide('i10'), fleet, 4, 'Xăng'), [fleet[2]]);
  assert.deepEqual(alternativesFor(guide('i10'), fleet, 5, ''), [fleet[1]]);
  assert.deepEqual(alternativesFor(guide('vios'), fleet, 6, 'Xăng'), [fleet[3]]);
  assert.deepEqual(alternativesFor(guide('vf9'), fleet, 7, 'Điện'), [fleet[4]]);
  assert.deepEqual(alternativesFor(guide('vf9'), fleet, 7, 'Xăng'), []);
  assert.deepEqual(alternativesFor(guide('innova'), fleet, 8, ''), []);
});

test('A one-way airport comparison books the real alternative and carries only supported parameters', () => {
  const params = new URLSearchParams(
    'hub=noi-bai&direction=return&point=manor&promo=TEST&utm_source=blog&model=vf9',
  );
  const range = { pickupDate: '2027-03-15', returnDate: '2027-03-15', pickupHour: 8, returnHour: 20 };
  const [vehicle] = alternativesFor(guide('vf9'), fleet, 7, 'Điện');
  const quote = (rules) =>
    scheduledOffer(vehicle, range, readHandover(params), rules, params, new Date('2027-03-01'));
  assert.equal(quote(null).cost, null);
  const offer = quote([]);
  assert.equal(offer.cost.total, vehicle.price + 250000);
  assert.equal(
    offer.href,
    '/xe/vinfast-limo-green-2025?from=2027-03-15&to=2027-03-15&pickupHour=8&returnHour=20&hub=noi-bai&direction=return&point=manor&promo=TEST&utm_source=blog#booking',
  );
  assert.equal(
    scheduledOffer(
      vehicle,
      { ...range, returnHour: 9 },
      readHandover(params),
      [],
      params,
      new Date('2027-03-01'),
    ),
    null,
  );
});
