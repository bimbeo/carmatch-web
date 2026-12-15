import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { requestLead, monthlyDistance, cargoEstimate } from '../src/lib/specialRequest.ts';
import { isMonthlyLead } from '../api/_monthly-lead.js';

function request(kind, fields = {}) {
  const data = new FormData();
  const trip = {
    date: '2027-02-01', time: '08:00', returnDate: '2027-02-02', end: '17:30',
    pickup: 'Hà Nội', destination: 'Hạ Long', name: 'Kiểm thử', phone: '0912345678',
    people: 9, bags: 0, days: 22, km: 60, months: 3, ...fields,
  };
  for (const [key, value] of Object.entries(trip)) data.set(key, String(value));
  return requestLead(kind, data, new Date('2027-01-31T17:00:00Z'));
}

test('8–9 seats include driver, luggage count is explicit and return follows pickup', () => {
  const { payload } = request('largeGroup');
  assert.match(payload.note, /9 người gồm lái xe/);
  assert.match(payload.note, /0 vali lớn/);
  assert.match(payload.duration, /02\/02\/2027/);
  assert.equal(payload.form_type, 'driver_largeGroup');
  for (const fields of [{ people: 10 }, { bags: '' }, { date: '2027-01-31' },
    { returnDate: '2027-02-01', end: '07:59' }, { returnDate: '2027-02-30' }, { phone: '123' }]) {
    assert.ok(request('largeGroup', fields).error, JSON.stringify(fields));
  }
});

test('monthly chauffeur quote includes service hours and monthly km, separate from self-drive rates', () => {
  assert.equal(monthlyDistance('22', '60'), 1320);
  assert.equal(monthlyDistance('32', '60'), null);
  const { payload } = request('monthlyDriver', { invoice: 'on' });
  assert.equal(isMonthlyLead(payload), false);
  assert.equal(payload.customer_type, 'travel_lead');
  assert.match(payload.note, /1320 km\/tháng/);
  assert.match(payload.note, /VAT/);
  assert.match(payload.duration, /3 tháng.*08:00.*17:30/);
  for (const fields of [{ months: 0 }, { people: 0 }, { days: 0 }, { end: '08:00' }]) {
    assert.ok(request('monthlyDriver', fields).error);
  }
});

test('driver for a personal car requires model and transmission', () => {
  assert.ok(request('ownCar', { model: 'Mazda 3' }).error);
  assert.ok(request('ownCar', { gear: 'Số sàn' }).error);
  const { payload } = request('ownCar', { model: 'Mazda 3', gear: 'Số tự động', people: '' });
  assert.match(payload.note, /Mazda 3 · Số tự động/);
  assert.equal(payload.quantity, '1 tài xế');
});

test('cargo calculator converts cm to cubic metres and unstacked area, rejects invalid inputs', () => {
  assert.deepEqual(cargoEstimate('8', '60', '40', '35', '12'), { volume: 0.672, kg: 96, floor: 1.92 });
  for (const n of ['0', '', '1.2', '-1', 'NaN']) assert.equal(cargoEstimate(n, '60', '40', '35', '12'), null);
  assert.equal(cargoEstimate('8', '60', '0', '35', '12'), null);
});

test('new landing pages have unique routes and FAQs, cargo is informational only', () => {
  const entries = ['rentalPages', 'rentalResources'].flatMap(name =>
    JSON.parse(readFileSync(new URL('../src/data/' + name + '.json', import.meta.url), 'utf8')));
  for (const path of ["/thue-xe-tu-lai-linh-dam-hoang-mai","/thue-xe-9-cho-tu-lai-ha-noi","/thue-xe-co-lai-theo-thang-ha-noi","/thue-xe-van-cho-hang-tu-lai-ha-noi"]) {
    const matches = entries.filter(e => e.path === path);
    assert.equal(matches.length, 1, path);
    assert.ok(matches[0].faq.length >= 2, path);
    if (path.includes('van-cho-hang')) assert.match(matches[0].lead, /chưa cho thuê xe van/i);
  }
});
