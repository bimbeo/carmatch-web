import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import test from 'node:test';
import { airportStagingOrigin, storeAirportLead } from '../api/_airport-lead.js';
import { airportLocalTime, normalizeAirportPhone, validateAirportContact, validateAirportTrip } from '../src/data/airportTransfer.mjs';

const departure = { direction: 'to_airport', address: '100 Đường kiểm thử, Hà Nội', terminal: 'unknown', flight_code: '', date: '2027-01-15', time: '08:30' };
const arrival = { direction: 'from_airport', address: '200 Đường kiểm thử, Hà Nội', terminal: 'T2', flight_code: 'vn123', date: '2027-01-18', time: '12:30' };
const quote = {
  direction: 'round_trip', legs: [departure, arrival], passengers: 8, large_bags: 5,
  cabin_bags: 2, vehicle_preference: 'five', name: '', phone: '+12025550123', email: '',
  channel: 'zalo', notes: '', consent: true,
};
const now = new Date('2027-01-15T01:29:00Z');

test('previews accept a separate Supabase project and reject production and unsafe staging origins', () => {
  const production = 'https://ohuibfpxlxqvqistycrc.supabase.co';
  const staging = 'https://abcdefghijklmnopqrst.supabase.co';
  const local = 'http://127.0.0.1:56044';
  assert.equal(airportStagingOrigin(staging + '/', production, { hosted: true }), staging);
  assert.equal(airportStagingOrigin(local, 'http://127.0.0.1:4173'), local);
  for (const url of [undefined, 'invalid', staging, staging.toUpperCase() + ':443/', production, production + '/',
    staging + '/rest/v1', staging + '?query=1', staging.replace('://', '://user@'), 'https://example.com']) {
    assert.equal(airportStagingOrigin(url, staging), null);
  }
  assert.equal(airportStagingOrigin(local, production, { hosted: true }), null);
});

function crmFixture() {
  const rows = new Map();
  const switches = { write: true, returnRow: true };
  return {
    rows, switches,
    from(table) {
      assert.equal(table, 'website_leads');
      return {
        select: () => ({ eq: (column, ref) => {
          assert.equal(column, 'airport_request_ref');
          return { maybeSingle: async () => ({ data: rows.get(ref) || null }) };
        } }),
        insert: (record) => ({ select: () => ({ single: async () => {
          if (!switches.write) return { error: new Error('CRM unavailable') };
          if (rows.has(record.airport_request_ref)) return { error: { code: '23505' } };
          if (!switches.returnRow) return { data: null };
          rows.set(record.airport_request_ref, record);
          return { data: record };
        } }) }),
      };
    },
  };
}

test('validates HAN local times, each direction and integer party/luggage counts', () => {
  assert.deepEqual(validateAirportTrip(quote, now), {});
  assert.deepEqual(validateAirportTrip({ ...quote, direction: 'to_airport', legs: [departure] }, now), {});
  assert.deepEqual(validateAirportTrip({ ...quote, direction: 'from_airport', legs: [arrival] }, now), {});
  assert.equal(airportLocalTime('2027-02-29', '08:00'), null);
  assert.equal(airportLocalTime('2028-02-29', '08:00'), '2028-02-29T08:00:00+07:00');
  assert.equal(airportLocalTime('2027-01-15', '24:00'), null);
  assert.match(validateAirportTrip(quote, new Date('2027-01-15T01:30:00Z'))['date-0'], /đã qua/);
  assert.match(validateAirportTrip({ ...quote, legs: [departure, { ...arrival, date: departure.date, time: departure.time }] }, now)['date-1'], /sau chiều đi/);
  assert.ok(validateAirportTrip({ ...quote, passengers: 0 }, now).passengers);
  assert.ok(validateAirportTrip({ ...quote, legs: [{ ...departure, address: '' }, arrival] }, now)['address-0']);
  assert.ok(validateAirportTrip({ ...quote, direction: 'to_airport' }, now).direction);
});

test('normalizes Vietnamese and international numbers and requires consent', () => {
  assert.equal(normalizeAirportPhone('+84 901 234 567'), '0901234567');
  assert.equal(normalizeAirportPhone('00 1 (202) 555-0123'), '+12025550123');
  assert.equal(normalizeAirportPhone('++++123'), null);
  assert.equal(normalizeAirportPhone('5550123'), null);
  assert.ok(validateAirportContact({ ...quote, consent: false }).consent);
  assert.ok(validateAirportContact({ ...quote, channel: 'email' }).email);
  assert.deepEqual(validateAirportContact({ ...quote, channel: 'email', email: 'quote@example.test' }), {});
});

test('persists one received lead through races, replays after departure and rejects changed content on the same key', async () => {
  const crm = crmFixture();
  const key = randomUUID();
  const results = await Promise.all([storeAirportLead(crm, quote, key, { now, staging: true }), storeAirportLead(crm, quote, key, { now, staging: true })]);
  assert.deepEqual(results.map((result) => result.status).sort(), [200, 201]);
  assert.equal(crm.rows.size, 1);
  const [stored] = crm.rows.values();
  assert.equal(stored.status, 'new');
  assert.equal(stored.booking_ref, undefined);
  assert.equal(stored.total_amount, undefined);
  assert.equal(stored.airport_transfer.test, true);
  assert.equal(stored.airport_transfer.owner_queue, 'web-leads/airport');
  assert.equal(stored.airport_transfer.legs[0].pickup_at, '2027-01-15T08:30:00+07:00');
  assert.equal(stored.airport_transfer.legs[1].arrival_at, '2027-01-18T12:30:00+07:00');
  assert.equal(stored.airport_transfer.legs[1].flight_code, 'VN123');
  assert.deepEqual((await storeAirportLead(crm, quote, key, { now: new Date('2027-02-01'), staging: true })).body,
    { ok: true, request_id: stored.airport_request_ref, duplicate: true });
  assert.equal((await storeAirportLead(crm, { ...quote, passengers: 9 }, key, { now, staging: true })).status, 409);
});

test('does not report success from CRM errors, empty insert responses or invalid input', async () => {
  const crm = crmFixture();
  const key = randomUUID();
  crm.switches.write = false;
  await assert.rejects(storeAirportLead(crm, quote, key, { now }), /CRM unavailable/);
  crm.switches.write = true;
  crm.switches.returnRow = false;
  await assert.rejects(storeAirportLead(crm, quote, key, { now }), /Unconfirmed airport lead insert/);
  assert.equal(crm.rows.size, 0);
  const invalid = await storeAirportLead(crm, { ...quote, website: 'filled' }, key, { now });
  assert.equal(invalid.status, 400);
  assert.equal(crm.rows.size, 0);
  crm.switches.returnRow = true;
  assert.equal((await storeAirportLead(crm, quote, key, { now })).status, 201);
});
