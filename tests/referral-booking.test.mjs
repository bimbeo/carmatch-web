import assert from 'node:assert/strict';
import test from 'node:test';

process.env.VITE_SUPABASE_URL = 'https://mock.invalid';
process.env.SUPABASE_SERVICE_ROLE_KEY = 'test-only';
process.env.REFERRAL_DISCOUNT_AMOUNT = '50000';
const { default: book, calculateRentalAmount } = await import('../api/bookings.js');
const { default: validate } = await import('../api/promos.js');
const date = '2030-08-16';
const base = calculateRentalAmount(date, 8, date, 20, 500000);

function database(t) {
  const writes = {};
  t.mock.method(globalThis, 'fetch', async (url, init) => {
    const { hostname, pathname, searchParams: q } = new URL(url);
    assert.equal(hostname, 'mock.invalid');
    const table = pathname.split('/').at(-1);
    if (init.method === 'POST') {
      writes[table] = JSON.parse(init.body);
      return Response.json({ id: 'record' });
    }
    if (init.method !== 'GET') return new Response(null, { status: 204 });
    let rows = [];
    if (table === 'website_leads') {
      assert.equal(q.get('pricing_snapshot->>referrer_customer_id'), 'not.is.null');
      assert.equal(q.get('order'), 'created_at.asc,id.asc');
      rows = [{ id: q.get('phone').includes('0900000003') ? 'earlier-lead' : 'record' }];
    }
    if (table === 'companies') rows = [{ id: 'org' }];
    if (table === 'vehicles') rows = [{ id: 'car', company_id: 'org', daily_base_price: 500000,
      published: true, status: 'available', display_name: 'Car' }];
    if (table === 'customers' && q.get('referral_code') === 'eq.INVITE') {
      assert.equal(q.get('company_id'), 'eq.org');
      assert.equal(q.get('status'), 'eq.active');
      rows = [{ id: 'inviter', full_name: 'A', referral_code: 'INVITE', normalized_phone: '84900000001' }];
    } else if (table === 'customers' && q.get('or')?.includes('84900000002')) {
      rows = [{ id: 'existing' }];
    }
    if (table === 'promo_codes' && q.get('code') === 'eq.WELCOME50') {
      rows = [{ id: 'welcome', code: 'WELCOME50', discount_type: 'fixed', discount_value: 50000, active: true }];
    }
    if (table === 'promo_codes' && q.get('code') === 'eq.SAVE') {
      rows = [{ id: 'voucher', code: 'SAVE', discount_type: 'fixed', discount_value: 80000, active: true }];
    }
    const single = new Headers(init.headers).get('accept')?.includes('object');
    return Response.json(single ? rows[0] || null : rows);
  });
  return writes;
}

function response() {
  return { setHeader() {}, status(code) { this.code = code; return this; }, json(value) { this.data = value; } };
}

async function submit(t, promo, amount, phone = '0900000000', referral = 'INVITE') {
  const writes = database(t);
  const res = response();
  const body = { idempotency_key: 'booking-test-00001', customer_phone: phone, customer_name: 'New',
    pickup_date: date, pickup_hour: 8, return_date: date, return_hour: 20, delivery_mode: 'self',
    car_name: 'Car', vehicle_id: 'car', base_amount: base, delivery_fee: 0, holiday_surcharge: 0,
    loyalty_discount: 0, promo_discount: amount, total_amount: base - amount, promo_code: promo,
    referral_code: referral, referrer_customer_id: 'spoof', referrer_name: 'spoof' };
  await book({ method: 'POST', headers: { 'x-real-ip': '192.0.2.' + phone.slice(-1) }, query: {}, body }, res);
  return { res, writes };
}

for (const [promo, amount] of [['INVITE', 50000], ['SAVE', 80000], [null, 0]]) {
  test('referral survives the choice of discount ' + promo, async t => {
    const { res, writes } = await submit(t, promo, amount);
    assert.equal(res.code, 200, JSON.stringify(res.data));
    const lead = writes.website_leads;
    assert.equal(res.data.recordedReferralCode, 'INVITE');
    assert.equal(lead.pricing_snapshot.referral_status, 'new');
    assert.equal(lead.pricing_snapshot.referrer_customer_id, 'inviter');
    assert.equal(lead.pricing_snapshot.referrer_name, 'A');
    assert.equal(lead.pricing_snapshot.referral_code, 'INVITE');
    assert.equal(lead.pricing_snapshot.promo_code, promo);
    assert.equal(lead.total_amount, base - amount);
    assert.equal(writes.referral_rewards.status, 'pending');
    assert.equal(writes.referral_rewards.referrer_customer_id, 'inviter');
    assert.ok(writes.referral_rewards.reward_note.includes(lead.booking_ref));
    assert.equal(writes.promo_code_uses?.code_type, !promo ? undefined : promo === 'SAVE' ? 'promo' : 'referral');
    assert(!JSON.stringify(res.data).includes('inviter'));
  });
}

for (const phone of ['0900000001', '0900000002']) {
  test('reject self or existing customer discount ' + phone.at(-1), async t => {
    const { res, writes } = await submit(t, 'INVITE', 50000, phone);
    assert.equal(res.code, 400);
    assert.match(res.data.error, /khách mới/);
    assert.deepEqual(writes, {});
  });
}

for (const [promo, amount] of [[null, 0], ['WELCOME50', 50000]]) {
  test('returning guest retains attribution only with ' + promo, async t => {
    const { res, writes } = await submit(t, promo, amount, '0900000002');
    assert.equal(res.code, 200);
    assert.equal(res.data.recordedReferralCode, 'INVITE');
    assert(!JSON.stringify(res.data).includes('inviter'));
    const lead = writes.website_leads;
    assert.equal(lead.total_amount, base - amount);
    assert.equal(lead.pricing_snapshot.referral_status, 'returning');
    assert.equal(lead.pricing_snapshot.referrer_company_id, 'org');
    assert.equal(lead.pricing_snapshot.referrer_customer_id, 'inviter');
    assert.equal(lead.pricing_snapshot.referrer_name, 'A');
    assert.equal(lead.pricing_snapshot.referral_code, 'INVITE');
    assert.equal(lead.pricing_snapshot.promo_code, promo);
    assert.equal(writes.promo_code_uses?.code_type, promo ? 'promo' : undefined);
    assert.equal(writes.referral_rewards, undefined);
  });
}

test('self-referral with another voucher gets no credit or attribution', async t => {
  const { res, writes } = await submit(t, 'WELCOME50', 50000, '0900000001');
  assert.equal(res.code, 200);
  assert(!res.data.recordedReferralCode);
  assert.equal(writes.website_leads.pricing_snapshot.referrer_customer_id, undefined);
  assert.equal(writes.referral_rewards, undefined);
});

test('a fake invite cannot inject an inviter or create a reward', async t => {
  const { res, writes } = await submit(t, null, 0, '0900000000', 'UNKNOWN');
  assert.equal(res.code, 200);
  assert.equal(writes.website_leads.pricing_snapshot.referral_code, undefined);
  assert.equal(writes.referral_rewards, undefined);
});

test('price preview only discounts an eligible phone and keeps inviter details private', async t => {
  database(t);
  for (const [phone, status, amount] of [['', 200, 0], ['0900000000', 200, 50000],
    ['+84900000001', 400], ['0900000002', 400]]) {
    const res = response();
    await validate({ method: 'GET', headers: {}, query: { action: 'validate', referral_only: '1',
      code: 'INVITE', phone, total: '500000' } }, res);
    assert.equal(res.code, status);
    assert.equal(res.data.discount_amount, amount);
    assert(!('referrer_name' in res.data || 'referrer_id' in res.data));
  }
});

test('a later request keeps attribution without recording a second pending reward', async t => {
  const { res, writes } = await submit(t, 'INVITE', 50000, '0900000003');
  assert.equal(res.code, 200);
  assert.equal(writes.website_leads.pricing_snapshot.referral_code, 'INVITE');
  assert.equal(writes.referral_rewards, undefined);
});

test('links persist for 30 days, never reinterpret a booking reference, and can be cleared', async t => {
  const { captureInvitation, currentInvitation, forgetInvitation } = await import('../src/lib/referral.ts');
  const saved = new Map();
  let now = Date.now();
  t.mock.method(Date, 'now', () => now);
  const previous = ['window', 'localStorage'].map(k => [k, Object.getOwnPropertyDescriptor(globalThis, k)]);
  t.after(() => {
    for (const [key, original] of previous) {
      if (original) Object.defineProperty(globalThis, key, original);
      else delete globalThis[key];
    }
  });
  const location = new URL('https://example.test/?ref=invite');
  Object.defineProperty(globalThis, 'window', { configurable: true, value: { location } });
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: {
    getItem: k => saved.get(k), setItem: (k, value) => saved.set(k, value), removeItem: k => saved.delete(k),
  } });
  captureInvitation();
  const day = 86400000;
  now += 29 * day;
  for (const href of ['/xe', '/xe/car', '/dat-xe?ref=CM-EXAMPLE', '/?ref=%3Cbad%3E']) {
    location.href = new URL(href, location).href;
    captureInvitation();
    assert.equal(currentInvitation(), 'INVITE');
  }
  now += day;
  assert.equal(currentInvitation(), '');
  location.href = 'https://example.test/xe/car?ref=SECOND';
  captureInvitation();
  assert.equal(currentInvitation(), 'SECOND');
  forgetInvitation();
  assert.equal(currentInvitation(), '');
});
