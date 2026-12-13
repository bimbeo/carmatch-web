import assert from 'node:assert/strict';
import test from 'node:test';
import { JSDOM } from 'jsdom';
import { calculateRentalAmount, calculateHolidaySurcharge, deliveryFeeForMode } from '../api/bookings.js';
import { initialSchedule, planCost, selectionQuery, springSchedules } from '../src/lib/rentalPlanner.ts';
import { handoverCost, readHandover, setHandoverParams } from '../src/lib/rentalHandover.ts';
import { estimateDeposit, holidayPolicy } from '../src/lib/rentalPricing.ts';
import { airportHandoverPost } from '../scripts/airport-handover-post.mjs';
import { renderArticleBody, rentalArticleAction } from '../server/blog/article-presentation.js';
import pages from '../src/data/rentalPages.json' with { type: 'json' };
import routing from '../vercel.json' with { type: 'json' };

test('clean rental and airport guide URLs resolve directly to their own SEO HTML', () => {
  const paths = [...pages.map(page => page.path), '/blog/' + airportHandoverPost('https://www.carmatch.vn').slug.current];
  assert.ok(paths.includes('/thue-xe-4-cho-tu-lai-ha-noi'));
  assert.equal(new Set(paths).size, paths.length);
  const rules = routing.routes.slice(0, routing.routes.findIndex(rule => rule.handle === 'filesystem'));
  for (const path of paths) {
    for (const request of [path, path + '/']) {
      const rule = rules.find(route => !route.continue && !route.has && new RegExp('^' + route.src + '$').test(request));
      assert.ok(rule?.dest, request);
      assert.equal(request.replace(new RegExp('^' + rule.src + '$'), rule.dest), path + '/index.html');
    }
  }
});

const day = { pickupDate: '2026-12-14', returnDate: '2026-12-14', pickupHour: 8, returnHour: 20 };
const car = { price: 800_000, kmPerDay: 250, kmSurcharge: 3000 };
const airport = { mode: 'airport', direction: 'pickup', point: 'trung-lan' };
const self = { mode: 'self', direction: 'roundtrip', point: 'times-city' };

test('spring suggestions use Vietnam time and omit pickup times already passed', () => {
  const examples = springSchedules(new Date('2026-12-13T17:00:00Z'));
  assert.equal(examples.length, 3);
  assert.deepEqual(examples[0], { ...day, pickupDate: '2027-04-30', returnDate: '2027-05-02' });
  assert.equal(examples[1].returnDate, '2027-05-01');
  assert.equal(examples[2].pickupHour, 20);
  for (const schedule of examples) {
    const params = selectionQuery(schedule, airport, new URLSearchParams());
    assert.deepEqual(initialSchedule(params, 1, new Date(2026, 11, 13)), schedule);
    assert.deepEqual(readHandover(params), airport);
    assert.ok(planCost(car, schedule, airport, []).total > 0);
  }
  const last = springSchedules(new Date('2027-04-30T01:00:00Z'));
  assert.deepEqual(last.map(option => option.pickupDate), ['2027-05-01']);
  assert.equal(springSchedules(new Date('2027-05-01T01:00:00Z'))[0].pickupDate, '2028-04-30');
});

test('a week spans seven inclusive dates and adapts to an earlier return', () => {
  const week = initialSchedule(new URLSearchParams(), 7, new Date(2026, 11, 13));
  assert.deepEqual(week, { ...day, returnDate: '2026-12-20' });
  assert.equal(planCost(car, week, self, []).allowance, 1750);
  assert.equal(planCost(car, week, self, []).total, 5_600_000);
  assert.equal(planCost(car, { ...week, returnHour: 11 }, self, []).billingDays, 6.5);
  assert.deepEqual(initialSchedule(new URLSearchParams('from=2026-11-31&to=2028-11-01&returnHour=30'), 7, new Date(2026,11,13)), week);
});

test('calendar estimate matches server for half days, minimum hours, weekends and timing fees', () => {
  for (const returnDate of ['2026-12-14', '2026-12-15', '2026-12-20']) {
    for (const pickupHour of [7, 8, 12, 13, 16, 17, 19, 20]) {
      for (const returnHour of [8, 11, 12, 17, 20, 21, 22, 23]) {
        const value = planCost(car, { ...day, pickupHour, returnDate, returnHour }, self, []);
        assert.equal(value?.total ?? null, calculateRentalAmount(day.pickupDate, pickupHour, returnDate, returnHour, car.price));
      }
    }
  }
  assert.equal(planCost(car, { ...day, returnHour: 12 }, self, [], 600).allowance, null);
  assert.equal(planCost(car, { ...day, returnDate: '' }, self, []), null);
});

test('one-way booking keeps the other point and separates road budget from actual rent and deposit', () => {
  const q = selectionQuery(day, airport, new URLSearchParams('utm_source=guide&phone=private'));
  assert.equal(q.get('utm_source'), 'guide');
  assert.equal(q.has('phone'), false);
  assert.deepEqual(readHandover(q), airport);
  assert.deepEqual(initialSchedule(q, 7, new Date(2026,11,13)), day);
  const result = planCost(car, day, airport, [], 320, 600, 150000);
  assert.equal(result.total, 1_050_000);
  assert.equal(result.extra, 210_000);
  assert.equal(result.energy, 192_000);
  assert.equal(result.budget, 1_602_000);
  assert.equal(result.deposit, 320_000);
  assert.equal(result.deposit + result.remaining, result.total);
  assert.equal(estimateDeposit(420_000), 200_000);
  setHandoverParams(q, self);
  assert.equal(q.has('direction') || q.has('point'), false);
});

test('handover combinations match checkout including old links and unknown points', () => {
  for (const mode of ['airport', 'delivery', 'self']) {
    for (const direction of ['pickup', 'return', 'roundtrip']) {
      const state = { mode, direction, point: 'manor' };
      const roundtrip = readHandover(selectionQuery(day, state, new URLSearchParams()));
      assert.equal(handoverCost(roundtrip), deliveryFeeForMode(mode, direction));
      if (mode !== 'self' && direction !== 'roundtrip') assert.deepEqual(roundtrip, state);
    }
  }
  assert.equal(handoverCost(readHandover(new URLSearchParams('hub=noi-bai'))), 500_000);
  assert.deepEqual(readHandover(new URLSearchParams('hub=xxx&point=bad&direction=return')), self);
});

test('holiday windows and surcharges are applied on top of the shared pricing engine', () => {
  const rules = [{ id: 'peak', name: 'Peak', start_date: day.pickupDate, end_date: '2026-12-16',
    adjustment_type: 'fixed', adjustment_value: 100_000,
    booking_windows: [{ pickup_date: day.pickupDate, return_date: '2026-12-16' }] }];
  assert.equal(holidayPolicy(rules, day.pickupDate, day.returnDate).allowed, false);
  const range = { ...day, returnDate: '2026-12-16', pickupHour: 17, returnHour: 21 };
  assert.equal(holidayPolicy(rules, range.pickupDate, range.returnDate).allowed, true);
  const cost = planCost(car, range, self, rules);
  assert.equal(cost.holiday, calculateHolidaySurcharge(rules, [], car.price, { ...range, baseAmount: cost.base + cost.timing }));
  assert.equal(cost.total, 2_900_000);
});

test('the airport guide passes the same one-way quote in HTML and React and links to a defined route', () => {
  const post = airportHandoverPost('https://www.carmatch.vn');
  const { window } = new JSDOM(renderArticleBody(post, post.bodyHtml));
  const href = window.document.querySelector('[data-blog-action="inline_vehicle_schedule"]').getAttribute('href');
  assert.equal(href, rentalArticleAction(post).href);
  assert.equal(href, post.ctaPrimaryUrl);
  const url = new URL(href, 'https://www.carmatch.vn');
  assert.ok(pages.some(page => page.path === url.pathname));
  assert.deepEqual(readHandover(url.searchParams), airport);
  assert.equal(window.document.querySelectorAll('tbody tr').length, 3);
  window.close();
});
