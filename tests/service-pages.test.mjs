import { test } from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import pages from '../src/data/servicePages.json' with { type: 'json' };
import vercel from '../vercel.json' with { type: 'json' };
import { fleetBudget, monthlyOptions } from '../src/lib/businessQuote.ts';
import { AIRPORT_PATH, AIRPORT_EN_PATH, NINH_BINH_EN_PATH, airportVehicleFit } from '../src/data/airportTransfer.mjs';
import { storeAirportLead } from '../api/_airport-lead.js';
import { buildConversionEventInsert } from '../api/_conversion.js';
import { buildMonthlyLeadInsert, validateMonthlyLead } from '../api/_monthly-lead.js';

test('new services have direct static destinations and distinct questions', () => {
  assert.equal(pages.english.path, AIRPORT_EN_PATH);
  for (const { path, faq } of Object.values(pages)) {
    assert.equal(vercel.routes.find(rule => rule.src === path + '/?')?.dest, path + '/index.html');
    assert.equal(new Set(faq.map(([question]) => question)).size, faq.length);
    assert.ok(faq.every(([q, a]) => q && a));
  }
});

const cars = [
  { id: 'a', name: 'A', available: true, priceMonth: 12000000 },
  { id: 'b', name: 'B', available: true, priceMonth: 10000000 },
  { id: 'c', name: 'C', available: true, priceMonth: 0 },
  { id: 'd', name: 'D', available: false, priceMonth: 11000000 },
];
const lines = [{ id: 'b', quantity: 2 }, { id: 'a', quantity: 1 }];

test('business budget multiplies monthly prices by quantities and term only', () => {
  assert.deepEqual(monthlyOptions(cars).map(car => car.id), ['b', 'a']);
  const result = fleetBudget(cars, lines, 3);
  assert.equal(result.count, 3);
  assert.equal(result.monthly, 32000000);
  assert.equal(result.total, 96000000);
  assert.deepEqual(result.lines.map(line => line.cost), [20000000, 12000000]);
});

test('business quote avoids partial prices and blocks invalid or stale selections', () => {
  for (const items of [[], [...lines, lines[0]], [{ id: 'a', quantity: 51 }], [{ id: 'b', quantity: 0 }], [...lines, { id: 'c', quantity: 1 }]]) {
    assert.equal(fleetBudget(cars, items, 3).valid, false);
    assert.equal(fleetBudget(cars, items, 3).total, null);
  }
  assert.equal(fleetBudget(cars, lines, 2).valid, true);
  assert.equal(fleetBudget(cars, lines, 4).valid, false);
  const advisory = fleetBudget([], [{ id: '', quantity: 1 }], 12);
  assert.equal(advisory.valid, true);
  assert.equal(advisory.monthly, null);
});

test('corporate request preserves invoice and contract preferences without presuming a tax rate', () => {
  const payload = { customer_type: 'business', name: 'Test', company_name: 'Example', phone: '0900000000',
    source_page: pages.business.path, scenario: 'fleet', vehicle_group: 'flex', operation_mode: 'self',
    quantity: '3', duration: '3', expected_km_per_vehicle_month: 4000, days_plan: '30', preferred_contact_channel: 'email',
    email: 'sample@example.com', invoice_required: true, contract_sample_requested: true, formal_quote_required: true };
  assert.equal(validateMonthlyLead(payload, randomUUID()), null);
  const { note } = buildMonthlyLeadInsert(payload, 'CMTH-123456789ABC');
  assert.ok(note.includes(pages.business.path));
  assert.match(note, /hóa đơn công ty: Có/);
  assert.match(note, /mẫu hợp đồng: Có/);
  assert.doesNotMatch(note, /8%/);
});

test('international airport requests persist the correct page and Hanoi time, with a safe fallback', async () => {
  for (const [source_page, expected] of [[AIRPORT_EN_PATH, AIRPORT_EN_PATH], [NINH_BINH_EN_PATH, NINH_BINH_EN_PATH], [undefined, AIRPORT_PATH], ['/other', AIRPORT_PATH]]) {
    let row;
    const db = {
      from() { return this; }, select() { return this; }, eq() { return this; }, maybeSingle() { return { data: null }; },
      insert(data) { row = data; return this; }, single() { return { data: row }; },
    };
    const request = { source_page, direction: 'from_airport', passengers: 2, large_bags: 3, cabin_bags: 0,
      legs: [{ direction: 'from_airport', terminal: 'T2', date: '2027-01-10', time: '20:01', address: 'Hotel', flight_code: 'VN123' }],
      channel: 'email', email: 'sample@example.com', phone: '+65 8888 8888' };
    assert.equal(airportVehicleFit(request)[0], 'seven');
    const response = await storeAirportLead(db, request, randomUUID(), { now: new Date('2026-12-13T00:00Z') });
    assert.equal(response.status, 201);
    assert.equal(row.airport_transfer.source_page, expected);
    assert.equal(row.attribution.booking_page, expected);
    assert.equal(row.airport_transfer.legs[0].arrival_at, '2027-01-10T20:01:00+07:00');
    assert.equal(row.airport_transfer.contact.phone, '+6588888888');
  }
});

test('airport analytics allow only registered quote paths, never submitted contact details', () => {
  const insert = page_path => buildConversionEventInsert({ companyId: 'test', body: { event_id: randomUUID(),
    event_name: 'airport_quote_submit_attempt', page_path, attribution: { session_id: randomUUID() },
    metadata: { phone: '+6588888888', email: 'sample@example.com', direction: 'to_airport' } } });
  for (const path of [AIRPORT_PATH, AIRPORT_EN_PATH, NINH_BINH_EN_PATH]) {
    assert.equal(insert(path).page_path, path);
    assert.deepEqual(insert(path).metadata, { direction: 'to_airport' });
  }
  assert.throws(() => insert('/other'), /Invalid airport event page/);
});
