import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { isMonthlyLead } from '../api/_monthly-lead.js';
import {
  driverPlanLead,
  previewDriverPlan,
  plans,
  tripModes,
  afterHours,
  isPlan,
} from '../src/lib/driverPlan.ts';
import services from '../src/data/driverServices.json' with { type: 'json' };
import { geoPriorityPages } from '../src/data/geoKnowledge.ts';
import config from '../vercel.json' with { type: 'json' };

const now = new Date('2026-12-14T08:30:00+07:00');
function form(fields) {
  const data = new FormData();
  for (const [k, v] of Object.entries({
    date: '2026-12-15',
    start: '08:30',
    pickup: 'Cầu Giấy',
    destination: 'Hội trường',
    passengers: '5',
    bags: '3',
    phone: '(+84) 912 345 678',
    name: 'Khách thử',
    ...fields,
  }))
    data.set(k, v);
  return data;
}

test('each chauffeur plan has one quote page, corresponding GEO answer, file and rewrites', () => {
  const paths = new Set([...services.map((p) => p.path), '/xe-san-bay-noi-bai']);
  const seen = new Set();
  const pages = services.filter((p) => p.plan);
  assert.deepEqual(pages.map((p) => p.key).sort(), Object.keys(plans).sort());
  for (const page of pages) {
    assert.ok(isPlan(page.key));
    assert.ok(page.stops.length >= 3 && page.faq.length >= 3);
    for (const link of page.plan.related) assert.ok(paths.has(link) && link !== page.path);
    const geo = geoPriorityPages.find((g) => g.path === page.path);
    assert.equal(geo.directAnswer, page.intro);
    assert.ok(page.plan.related.every((p) => geo.internalLinks.includes(p)));
    const route = config.routes.find((r) => r.src === page.path + '/?');
    assert.equal(route?.dest, page.path + '/index.html');
    const image = readFileSync(new URL('../public/driver/' + page.image + '.webp', import.meta.url));
    assert.equal(image.toString('ascii', 8, 12), 'WEBP');
    assert.ok(image.length < 90000);
    seen.add(createHash('sha256').update(image).digest('hex'));
  }
  assert.equal(seen.size, pages.length);
  assert.ok(!isPlan('day') && !isPlan('constructor'));
});

test('group arrival is not pickup time, both terminals require split, no contact info in overview', () => {
  const data = form({ terminal: 'Cả T1 và T2', flight: 'VN123', vehicle: 'Xe 16 chỗ' });
  assert.match(previewDriverPlan('group', data, now).error, /từng nhà ga/);
  data.set('firstTerminal', 'T1');
  data.set('nextDate', '2026-12-15');
  data.set('nextPassengers', '2');
  data.set('nextBags', '1');
  data.set('nextTime', '08:00');
  assert.match(previewDriverPlan('group', data, now).error, /sớm hơn/);
  data.set('nextTime', '09:00');
  const preview = previewDriverPlan('group', data, now);
  assert.match(preview.duration, /Hạ cánh đầu tiên/);
  assert.doesNotMatch(JSON.stringify(preview), /Khách thử|912/);
  const { payload } = driverPlanLead('group', data, now);
  assert.equal(payload.phone, '0912345678');
  assert.equal(payload.building, 'Nội Bài · Cả T1 và T2');
  assert.match(payload.note, /VN123/);
  assert.match(payload.note, /Xe 16 chỗ/);
  assert.match(payload.note, /09:00 đón 2 khách/);
  assert.match(payload.note, /30 phút/);
  assert.match(payload.note, /7 khách · 4 vali lớn/);
  assert.equal(payload.quantity, '7 khách');
  data.set('firstTerminal', 'T2');
  data.set('start', '23:45');
  data.set('nextTime', '00:15');
  data.set('nextDate', '2026-12-16');
  assert.match(
    driverPlanLead('group', data, now).payload.note,
    /T2 · 23:45[\s\S]+T1 · 16\/12\/2026[\s\S]+30 phút/,
  );
  data.set('terminal', 'T2');
  assert.equal(driverPlanLead('group', data, now).payload.quantity, '5 khách');
  assert.doesNotMatch(payload.note, /Cầu Giấy/);
  assert.equal(isMonthlyLead(payload), false);
});

test('hour presets preserve minutes and cannot silently cross midnight', () => {
  assert.equal(afterHours('08:30', 4), '12:30');
  assert.equal(afterHours('08:30', 8), '16:30');
  assert.equal(afterHours('16:00', 8), '');
  assert.equal(afterHours('', 4), '');
  const { payload } = driverPlanLead('hourly', form({ end: '13:00' }), now);
  assert.match(payload.duration, /4 giờ 30 phút/);
  assert.match(payload.note, /phí vượt/);
  assert.ok(driverPlanLead('hourly', form({ end: '08:29' }), now).error);
});

test('return may be on a later date, stale return details do not leak into a one-way quote', () => {
  const data = form({
    destination: 'Sa Pa',
    mode: tripModes[2],
    backDate: '2026-12-15',
    backTime: '08:30',
  });
  assert.ok(previewDriverPlan('province', data, now).error);
  data.set('backDate', '2026-12-16');
  const roundtrip = driverPlanLead('province', data, now).payload;
  assert.match(roundtrip.note, /xe chờ tại điểm/);
  assert.match(roundtrip.note, /16\/12\/2026/);
  data.set('mode', tripModes[0]);
  const oneway = driverPlanLead('province', data, now).payload;
  assert.match(oneway.note, /Một chiều/);
  assert.doesNotMatch(oneway.note, /16\/12\/2026/);
});

test('industrial visit keeps gate and invoice instructions, event keeps second pickup and deadline', () => {
  const factory = driverPlanLead(
    'factory',
    form({ mode: tripModes[0], gate: 'Cổng B', invoice: 'on' }),
    now,
  ).payload;
  assert.match(factory.note, /Cổng B/);
  assert.match(factory.note, /hóa đơn/);
  assert.equal(factory.form_type, 'driver_factory');
  assert.ok(previewDriverPlan('event', form({ deadline: '08:10' }), now).error);
  const event = driverPlanLead(
    'event',
    form({ deadline: '09:30', second: 'Ba Đình 08:45', vehicle: 'Chia nhiều xe' }),
    now,
  ).payload;
  assert.match(event.note, /Ba Đình 08:45/);
  assert.match(event.note, /09:30/);
  assert.match(event.note, /Chia nhiều xe/);
  assert.doesNotMatch(event.note, /hóa đơn/);
});

test('each request rechecks the Vietnam clock and ignores empty or invalid values', () => {
  for (const invalid of [
    { date: '2026-12-14' },
    { date: '2027-02-29' },
    { pickup: ' ' },
    { destination: '' },
    { passengers: '0' },
    { bags: '-1' },
    { passengers: '1.5' },
    { phone: '123' },
    { name: ' ' },
  ]) {
    assert.ok(driverPlanLead('event', form({ deadline: '11:00', ...invalid }), now).error);
  }
});
