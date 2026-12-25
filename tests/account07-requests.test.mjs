import test from 'node:test';
import assert from 'node:assert/strict';
import { webRequests } from '../api/_account07-requests.js';
import { account07 } from '../api/_account07.js';

const ref = 'CMOTTL261218-BW89C91F';
const phone = '0900000101';
const account = { company_id: 'company', customer_id: 'customer' };
const lead = {
  booking_ref: ref,
  status: 'new',
  vehicle_id: 'vehicle',
  car_model: 'VF3',
  deposit_amount: 200000,
  total_amount: 550000,
  phone,
  note: 'private',
  pricing_snapshot: { referrer_name: 'private' },
  duration: '2027-02-02 8:00 → 2027-02-02 20:00',
};
const future = new Date(Date.now() + 600000).toISOString();
const hold = { ref, vehicle_id: 'vehicle', status: 'held', active_until: future, starts_at: future };
function run(row = {}, reservation = hold, bookings = []) {
  const db = {
    from(table) {
      const data = {
        website_leads: [{ ...lead, ...row }],
        vehicle_reservations: reservation ? [reservation] : [],
        bookings,
      }[table];
      const filters = {};
      return new Proxy(
        {},
        {
          get(_, key) {
            if (key === 'then')
              return (resolve) => {
                if (table === 'website_leads') {
                  assert.deepEqual(filters.phone, [phone, '84900000101', '+84900000101']);
                  assert.equal(filters.form_type, 'booking');
                } else assert.equal(filters.company_id, account.company_id);
                if (table === 'bookings') assert.equal(filters.customer_id, account.customer_id);
                resolve({ data });
              };
            return function (k, v) {
              if (['eq', 'in'].includes(key)) filters[k] = v;
              return this;
            };
          },
        },
      );
    },
  };
  return webRequests(db, account, phone);
}
test('requests require an authenticated pilot and never accept a phone override', async () => {
  const none = () => assert.fail();
  assert.equal((await account07(none, '', { account07: 'requests' })).status, 403);
  for (const params of [{ phone }, { ref: 'bad,customer_id.eq.x' }, { ref: ['a'] }])
    assert.equal((await account07(none, 'token', { account07: 'requests', ...params })).status, 400);
});
test('web deposits require a current matching hold and a valid amount', async () => {
  const {
    items: [item],
  } = await run();
  assert.equal(item.state, 'deposit');
  assert.equal(item.total, 550000);
  assert.equal(item.deposit, 200000);
  assert.doesNotMatch(JSON.stringify(item), /private|0900000101/);
  for (const r of [
    null,
    { ...hold, status: 'released' },
    { ...hold, vehicle_id: 'other' },
    { ...hold, active_until: '2000-01-01' },
    { ...hold, starts_at: '2000-01-01' },
    { ...hold, booking_id: 'other' },
  ]) {
    assert.notEqual((await run({}, r)).items[0].state, 'deposit');
  }
  for (const row of [
    { status: 'partner_pending' },
    { status: 'converted' },
    { status: 'lost' },
    { status: 'contacted' },
    { deposit_amount: 0 },
    { total_amount: 100 },
  ]) {
    assert.notEqual((await run(row)).items[0].state, 'deposit');
  }
});
test('proof is pending review even after the hold ends and never returned to the client', async () => {
  const output = await run({ payment_proof_url: 'private' }, null);
  assert.equal(output.items[0].state, 'proof');
  assert.doesNotMatch(JSON.stringify(output), /private/);
  assert.equal((await run({ status: 'lost', payment_proof_url: 'private' })).items[0].state, 'closed');
});
test('merge only with exact CRM identifiers, including reservations on other pages', async () => {
  for (const [r, crm] of [
    [hold, { booking_code: ref }],
    [hold, { ref }],
    [{ ...hold, booking_id: 'crm' }, {}],
  ]) {
    const data = await run({}, r, [{ id: 'crm', ...crm }]);
    assert.deepEqual(data.items, []);
    assert.equal(data.links.crm, ref);
  }
  assert.equal((await run({}, hold, [{ id: 'crm', booking_code: 'different' }])).items.length, 1);
});

test('account proof rechecks identity, amount and hold, then conditionally stores the first receipt', async (t) => {
  const actor = '10000000-0000-4000-8000-000000000001',
    customer = '20000000-0000-4000-8000-000000000002';
  const email = 'test@example.test';
  for (const [k, v] of Object.entries({
    CM_ACCOUNT_07_PILOT: actor,
    VITE_SUPABASE_URL: 'https://test.invalid',
    SUPABASE_SERVICE_ROLE_KEY: 'test-only',
  })) {
    const prev = process.env[k];
    process.env[k] = v;
    t.after(() => {
      if (prev == null) delete process.env[k];
      else process.env[k] = prev;
    });
  }
  let active = true,
    competing = false,
    saved = false;
  t.mock.method(globalThis, 'fetch', async (input, init) => {
    const url = new URL(input);
    assert.equal(url.origin, 'https://test.invalid');
    const path = url.pathname;
    const q = url.searchParams;
    if (path === '/auth/v1/user')
      return Response.json({
        id: actor,
        email,
        email_confirmed_at: future,
        app_metadata: { customer_id: customer, customer_phone: phone },
        identities: [{ provider: 'google', identity_data: { email_verified: true, email } }],
      });
    if (path === '/rest/v1/companies') return Response.json({ id: 'company' });
    if (path === '/rest/v1/customer_accounts' || path === '/rest/v1/bookings') return Response.json([]);
    if (path === '/rest/v1/customers')
      return Response.json([{ email, phone, normalized_phone: phone, id: customer }]);
    if (path === '/rest/v1/vehicle_reservations') return Response.json(active ? [hold] : []);
    if (path === '/rest/v1/website_leads') {
      if (init.method === 'PATCH') {
        assert.equal(q.get('booking_ref'), 'eq.' + ref);
        assert.equal(q.get('phone'), 'eq.' + phone);
        assert.equal(q.get('payment_proof_url'), 'is.null');
        assert.equal(q.get('deposit_amount'), 'eq.200000');
        assert.equal(q.get('status'), 'eq.new');
        if (competing) return Response.json([]);
        saved = true;
        return Response.json([{ booking_ref: ref }]);
      }
      return Response.json([lead]);
    }
    if (path.includes('/upload/sign/'))
      return Response.json({ url: path.slice('/storage/v1'.length) + '?token=local' });
    if (path.includes('/object/info/')) return Response.json({ size: 128, contentType: 'image/png' });
    if (path.includes('/object/sign/')) return Response.json({ signedURL: '/preview' });
    assert.fail('unexpected endpoint');
  });
  const { default: handler } = await import('../api/bookings.js?account-upload');
  const send = async (action, params = {}, token = true) => {
    const result = {
      setHeader() {},
      status(n) {
        this.code = n;
        return this;
      },
      json(obj) {
        this.body = obj;
        return this;
      },
    };
    await handler(
      {
        method: 'POST',
        headers: token ? { authorization: 'Bearer test' } : {},
        query: { action },
        body: {
          account07: true,
          booking_ref: ref,
          phone,
          amount: 200000,
          file_name: 'photo.png',
          file_size: 128,
          ...params,
        },
      },
      result,
    );
    return result;
  };
  const create = 'create-proof-upload',
    finish = 'complete-proof-upload';
  assert.equal((await send(create, {}, false)).code, 403);
  assert.equal((await send(create, { amount: 1 })).code, 409);
  const ticket = await send(create);
  assert.equal(ticket.code, 200);
  const params = { path: ticket.body.path };
  active = false;
  assert.equal((await send(finish, params)).code, 409);
  active = true;
  competing = true;
  assert.equal((await send(finish, params)).code, 409);
  assert.equal(saved, false);
  competing = false;
  assert.equal((await send(finish, params)).code, 200);
  assert.equal(saved, true);
});
