import test from 'node:test';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';
import {
  modelFamily,
  modelMeta,
  modelOptions,
  scheduledOffer,
  vehicleFocus,
} from '../src/lib/rentalDiscovery.ts';
import { readHandover } from '../src/lib/rentalHandover.ts';
import {
  renderPriceGuideSchedule,
  rentalArticleAction,
  depositSlug,
} from '../server/blog/article-presentation.js';
import { mountDepositGuide } from '../src/lib/blogDeposit.js';

const vf3 = {
  slug: 'vinfast-vf3-2025',
  name: 'VinFast VF3 2025',
  available: true,
  price: 600000,
  kmPerDay: 250,
  kmSurcharge: 3000,
};
const day = { pickupDate: '2031-03-18', returnDate: '2031-03-18', pickupHour: 8, returnHour: 20 };
const now = new Date('2031-03-17T18:00:00+07:00');
const params = new URLSearchParams('hub=noi-bai&direction=pickup&point=trung-lan&promo=ABC&phone=private');
const quote = (range = day, rules = [], search = params, car = vf3) =>
  scheduledOffer(car, range, readHandover(search), rules, search, now);

test('VF3 and VF5 are model pages. Never advertise the retired or unpriced placeholder', () => {
  const vf5 = { ...vf3, name: 'Vinfast VF 5 Plus', slug: 'vinfast-vf5-plus', price: 800000 };
  const cars = [
    vf3,
    vf5,
    { ...vf3, slug: 'vf3', price: 500000 },
    { ...vf5, slug: 'vinfast-vf5', price: 0 },
    { ...vf3, available: false },
    { ...vf3, price: 0 },
    { ...vf3, name: 'VF30' },
  ];
  assert.equal(modelFamily(vf5.slug), null);
  for (const [slug, car] of [
    ['vf3', vf3],
    ['vinfast-vf5', vf5],
  ]) {
    const family = modelFamily(slug);
    assert.deepEqual(modelOptions(family, cars), [car]);
    assert.ok(modelMeta(family, car.price).title.includes(car.price.toLocaleString('vi-VN')));
    assert.ok(!modelMeta(family).title.includes('/ngày'));
  }
  assert.doesNotMatch(vehicleFocus('vinfast-vf6', 1000000).description, /Plus/);
  assert.match(vehicleFocus('vinfast-limo-green-2025', 1300000).description, /7 ghế/);
});

test('Schedule, one-way handover, deposit and half-day price stay together from discovery to checkout', () => {
  const result = quote();
  assert.equal(result.cost.total, 850000);
  assert.equal(result.cost.deposit, 260000);
  assert.equal(result.cost.remaining, 590000);
  const url = new URL(result.href, 'https://www.carmatch.vn');
  assert.equal(url.pathname, '/xe/' + vf3.slug);
  assert.equal(url.hash, '#booking');
  assert.deepEqual(Object.fromEntries(url.searchParams), {
    from: day.pickupDate,
    to: day.returnDate,
    pickupHour: '8',
    returnHour: '20',
    hub: 'noi-bai',
    direction: 'pickup',
    point: 'trung-lan',
    promo: 'ABC',
  });
  const half = quote({ ...day, returnHour: 12 }, [], new URLSearchParams());
  assert.equal(half.cost.billingDays, 0.5);
  assert.equal(half.cost.total, 420000);
  assert.equal(half.cost.deposit, 200000);
  for (const [price, deposit] of [
    [600000, 200000],
    [1000000, 300000],
    [2000000, 600000],
  ]) {
    const { cost } = quote(day, [], new URLSearchParams(), { ...vf3, price });
    assert.equal(cost.deposit, deposit);
    assert.equal(cost.remaining, price - deposit);
  }
});

test('Do not quote bad dates, missing rules or a holiday outside allowed windows', () => {
  for (const bad of [
    { returnDate: '' },
    { pickupDate: '2031-02-29' },
    { returnHour: 11 },
    { pickupHour: 7.5 },
    { pickupDate: '2031-03-17' },
    { returnDate: '2031-03-17' },
    { pickupHour: 6 },
    { returnHour: 24 },
  ])
    assert.equal(quote({ ...day, ...bad }), null);
  assert.equal(quote(day, null).cost, null);
  const rules = [
    {
      id: 'special',
      name: 'special',
      start_date: day.pickupDate,
      end_date: '2031-03-19',
      adjustment_type: 'fixed',
      adjustment_value: 100000,
      booking_windows: [
        { pickup_date: day.pickupDate, return_date: '2031-03-19', adjustment_value: 120000 },
      ],
    },
  ];
  assert.equal(quote(day, rules).restricted, true);
  assert.equal(quote(day, rules).cost, null);
  assert.equal(quote({ ...day, returnDate: '2031-03-19' }, rules).cost.total, 1690000);
});

test('Paperwork guide preserves the static table, computes the deposit and clears a stale booking after an invalid edit', async (t) => {
  const post = { slug: { current: depositSlug } };
  assert.equal(rentalArticleAction(post).href, '#tinh-coc');
  assert.equal(renderPriceGuideSchedule({ ...post, ctaEnabled: false }), '');
  const { window } = new JSDOM(renderPriceGuideSchedule(post), {
    url: 'https://www.carmatch.vn/blog/' + depositSlug + '?from=2031-03-18&to=2031-03-18',
  });
  t.after(() => window.close());
  const root = window.document.querySelector('#tinh-coc');
  const form = root.querySelector('form');
  const link = form.querySelector('[data-book]');
  assert.equal(root.querySelectorAll('tbody tr').length, 3);
  const row = {
    display_name: vf3.name,
    slug: vf3.slug,
    daily_base_price: 600000,
    status: 'available',
    rental_conditions: ['Đặt cọc tiền từ 15 triệu'],
  };
  t.mock.method(globalThis, 'fetch', async (url) =>
    Response.json(
      url.includes('vehicles')
        ? [
            row,
            { ...row, slug: 'vf3', status: 'retired' },
            { ...row, slug: 'kia-carnival', daily_base_price: 2000000, rental_conditions: [] },
          ]
        : { rules: [] },
    ),
  );
  await mountDepositGuide(root, form);
  assert.equal(form.hidden, false);
  assert.match(form.textContent, /400\.000đ/);
  assert.match(form.textContent, /15 triệu/);
  const vehicle = form.elements.namedItem('vehicle');
  assert.equal(vehicle.options.length, 2);
  vehicle.value = 'kia-carnival';
  vehicle.dispatchEvent(new window.Event('input', { bubbles: true }));
  assert.match(link.href, /kia-carnival\?from=2031-03-18.*#booking/);
  assert.match(form.textContent, /1\.400\.000đ/);
  assert.doesNotMatch(form.textContent, /15 triệu/);
  const hour = form.elements.namedItem('returnHour');
  hour.value = '10';
  hour.dispatchEvent(new window.Event('input', { bubbles: true }));
  assert.equal(link.hidden, true);
  assert.equal(link.hasAttribute('href'), false);
  assert.doesNotMatch(form.textContent, /1\.400\.000đ/);
});
