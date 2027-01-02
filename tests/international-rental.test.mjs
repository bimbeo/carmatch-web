import { test } from 'node:test';
import assert from 'node:assert/strict';
import pages from '../src/data/internationalPages.json' with { type: 'json' };
import vercel from '../vercel.json' with { type: 'json' };
import {
  airportScheduleFromQuery,
  airportLoadFromQuery,
  AIRPORT_EN_PATH,
  NINH_BINH_EN_PATH,
  airportLanguages,
} from '../src/data/airportTransfer.mjs';
import {
  airportQuoteUrl,
  monthlyEstimate,
  monthlyEnquiry,
  dailyEstimate,
} from '../src/lib/internationalRental.ts';
import { compareTrips, driverWindow, englishDriverRequest } from '../src/lib/dayTripComparison.ts';
import { geoPriorityPages } from '../src/data/geoKnowledge.ts';
import { buildMonthlyLeadInsert, validateMonthlyLead } from '../api/_monthly-lead.js';

const now = new Date('2026-12-13T16:00:00Z'); // 23:00 in Hanoi
const monthPath = '/en/monthly-car-rental-hanoi';
const arrival = {
  date: '2026-12-14',
  time: '00:30',
  terminal: 'T2',
  passengers: 2,
  large_bags: 3,
  cabin_bags: 1,
  strollers: 0,
};
const monthly = { id: 'vf3', name: 'VinFast VF3 2025', available: true, priceMonth: 10000000 };
const car = { slug: 'toyota-raize-2022', price: 900000, kmPerDay: 250, kmSurcharge: 3000, available: true };
const dates = { pickupDate: '2027-01-01', returnDate: '2027-01-02', pickupHour: 8, returnHour: 20 };

test('Each English intent has a dedicated route, title, lead answer and FAQs', () => {
  assert.deepEqual(
    pages.map((p) => p.path),
    [
      '/en/guides/noi-bai-airport-to-old-quarter',
      monthPath,
      '/en/guides/self-drive-car-rental-hanoi-requirements',
      '/en/noi-bai-airport-to-ninh-binh-private-transfer',
      '/en/guides/hanoi-car-rental-with-or-without-driver',
    ],
  );
  for (const key of ['title', 'heading', 'intro', 'description', 'image'])
    assert.equal(new Set(pages.map((p) => p[key])).size, pages.length);
  for (const { path, faq } of pages) {
    const routes = vercel.routes.filter((route) => route.src === path + '/?');
    assert.deepEqual(
      routes.map((route) => route.dest),
      [path + '/index.html'],
    );
    assert.equal(new Set(faq.map(([q]) => q)).size, faq.length);
    assert.ok(faq.length >= 3 && faq.every(([q, a]) => q.endsWith('?') && a.length > 40));
  }
});
test('airport transfer translations pair only equivalent pages and comparison has its own intent', () => {
  const path = '/xe-noi-bai-ninh-binh';
  const guide = '/en/guides/hanoi-car-rental-with-or-without-driver';
  assert.deepEqual(airportLanguages(path), { vi: path, en: NINH_BINH_EN_PATH });
  assert.deepEqual(airportLanguages(NINH_BINH_EN_PATH), airportLanguages(path));
  assert.equal(airportLanguages(guide), undefined);
  for (const [url, related] of [
    [NINH_BINH_EN_PATH, guide],
    [guide, NINH_BINH_EN_PATH],
  ]) {
    assert.ok(pages.some((page) => page.path === url && page.description.length <= 160));
    const entries = geoPriorityPages.filter((page) => page.path === url);
    assert.equal(entries.length, 1);
    assert.ok(entries[0].internalLinks.includes(related));
  }
});

test('the same two-day rent supports mileage and driver comparisons without inventing a driver fare', () => {
  const rent = dailyEstimate(car, dates, [], now).cost;
  assert.equal(rent.allowance, 500);
  assert.deepEqual(compareTrips(rent, 3000, '300', '650000', ''), {
    extra: 0,
    total: 2450000,
    difference: null,
  });
  assert.deepEqual(compareTrips(rent, 3000, '520', '650000', '2500000'), {
    extra: 60000,
    total: 2510000,
    difference: -10000,
  });
  assert.equal(compareTrips(rent, 3000, '500', '650000', '2500000').difference, 50000);
  assert.equal(compareTrips(rent, 3000, '500', '650000', '2450000').difference, 0);
  assert.equal(
    compareTrips({ ...rent, allowance: null }, 3000, '500', '650000', '2450000').difference,
    null,
  );
  assert.equal(compareTrips(rent, 0, '510', '650000', '2450000').difference, null);
  for (const args of [
    ['0', '650000', ''],
    ['300', '-1', ''],
    ['300', '', '2500000'],
    ['300', '0', '0'],
  ]) {
    assert.equal(compareTrips(rent, 3000, ...args), null);
  }
});

test('English driver requests preserve stops and local times, excluding optional comparison inputs', () => {
  const fields = {
    name: 'Sample',
    phone: '+65 8888 8888',
    passengers: '4',
    bags: '3',
    pickup: 'Hotel A',
    stops: 'Day 1 Trang An, day 2 Bat Trang',
    driverTotal: '2350000',
  };
  const data = new FormData();
  for (const [key, value] of Object.entries(fields)) data.set(key, value);
  const request = englishDriverRequest(dates, data, now);
  assert.equal(request.form_type, 'driver_day');
  assert.equal(request.phone, '+6588888888');
  assert.equal(request.duration, '2027-01-01 08:00 – 2027-01-02 20:00 (UTC+7)');
  assert.ok(request.note.includes(fields.stops));
  assert.doesNotMatch(JSON.stringify(request), /2350000/);
  for (const patch of [
    { returnDate: '2026-12-30' },
    { pickupDate: '2026-12-01' },
    { returnHour: 24 },
    { pickupDate: '2027-02-30' },
  ])
    assert.equal(driverWindow({ ...dates, ...patch }, now), null);
  for (const [name, value] of [
    ['phone', '123'],
    ['passengers', '0'],
    ['stops', ' '],
    ['bags', '-1'],
  ]) {
    data.set(name, value);
    assert.equal(englishDriverRequest(dates, data, now), null);
    data.set(name, fields[name]);
  }
});

test('Old Quarter after midnight keeps the local arrival and bag counts, never contact data', () => {
  const url = new URL(
    airportQuoteUrl(
      { ...arrival, email: 'test@example.com', address: 'private', phone: '+6590000000' },
      now,
    ),
    'https://www.carmatch.vn',
  );
  assert.equal(url.pathname, AIRPORT_EN_PATH);
  assert.equal(url.hash, '#transfer-title');
  assert.deepEqual(airportScheduleFromQuery(url.searchParams, now), {
    direction: 'from_airport',
    date: '2026-12-14',
    time: '00:30',
    terminal: 'T2',
    area: 'Phố cổ',
  });
  assert.deepEqual(airportLoadFromQuery(url.searchParams), {
    passengers: 2,
    large_bags: 3,
    cabin_bags: 1,
    strollers: 0,
  });
  assert.doesNotMatch(url.search, /email|phone|private|address/);
  for (const override of [
    { date: '2026-12-13' },
    { date: '2027-02-29' },
    { terminal: 'T9' },
    { passengers: 0 },
    { large_bags: -1 },
  ])
    assert.equal(airportQuoteUrl({ ...arrival, ...override }, now), null);
});
test('Monthly price uses full 30-day terms, with the security deposit outside instalments', () => {
  assert.deepEqual(monthlyEstimate(monthly, 3), {
    perPeriod: 10000000,
    total: 30000000,
    vat: 1000000,
    termWithVat: 33000000,
    deposit: 15000000,
  });
  assert.equal(monthlyEstimate({ ...monthly, name: 'Other car' }, 1).deposit, null);
  assert.equal(monthlyEstimate(monthly, 5), null);
  assert.equal(monthlyEstimate({ ...monthly, priceMonth: 0 }, 1), null);
  assert.equal(monthlyEstimate({ ...monthly, available: false }, 1), null);
});
test('English document review fits the existing monthly lead contract without collecting scans', () => {
  const contact = {
    name: 'Alex Example',
    phone: '+6590000000',
    email: 'test@example.com',
    area: 'Tay Ho',
    passport: 'unused',
  };
  const request = (start) => monthlyEnquiry(monthly, 3, start, monthPath, contact, now);
  assert.equal(request('2026-12-12'), null);
  assert.equal(request('2027-02-29'), null);
  const payload = request('2027-02-01');
  assert.equal(validateMonthlyLead(payload, 'carmatch-test-123456'), null);
  const row = buildMonthlyLeadInsert(payload, 'CMTH-123456ABCDEF');
  assert.equal(row.form_type, 'monthly_personal_lead');
  assert.equal(row.phone, contact.phone);
  assert.equal(row.duration, '3 tháng');
  for (const expected of ['2027-02-01', '[English]', contact.email, monthPath])
    assert.ok(row.note.includes(expected));
  assert.doesNotMatch(JSON.stringify(payload), /unused/);
});
test('Self-drive checkout carries both times, dates, model and collection point', () => {
  const result = dailyEstimate(car, dates, [], now);
  assert.equal(result.cost.total, 1800000);
  const url = new URL(result.href, 'https://www.carmatch.vn');
  assert.equal(url.pathname, '/xe/toyota-raize-2022');
  assert.equal(url.hash, '#booking');
  assert.deepEqual(Object.fromEntries(url.searchParams), {
    from: '2027-01-01',
    to: '2027-01-02',
    pickupHour: '8',
    returnHour: '20',
    hub: 'times-city',
  });
  for (const bad of [
    { returnDate: dates.pickupDate, returnHour: 11 },
    { pickupDate: '2026-12-13' },
    { pickupHour: 6 },
    { returnDate: '2026-12-31' },
    { returnDate: '' },
  ])
    assert.equal(dailyEstimate(car, { ...dates, ...bad }, [], now), null);
  assert.equal(dailyEstimate({ ...car, available: false }, dates, [], now), null);
});
test('Hide unreliable estimates while pricing is unavailable or a holiday window is required', () => {
  const rules = [
    {
      id: 'one',
      name: 'one',
      start_date: dates.pickupDate,
      end_date: dates.returnDate,
      adjustment_type: 'fixed',
      adjustment_value: 100000,
      booking_windows: [
        { pickup_date: dates.pickupDate, return_date: dates.returnDate, adjustment_value: 120000 },
      ],
    },
  ];
  assert.equal(dailyEstimate(car, dates, null, now).cost, null);
  const invalid = dailyEstimate(car, { ...dates, returnDate: dates.pickupDate }, rules, now);
  assert.equal(invalid.policy.allowed, false);
  assert.equal(invalid.cost, null);
  assert.equal(dailyEstimate(car, dates, rules, now).cost.total, 2040000);
});
