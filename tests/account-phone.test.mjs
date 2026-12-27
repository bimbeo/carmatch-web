import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';

process.env.VITE_SUPABASE_URL = 'https://mock.invalid';
process.env.SUPABASE_SERVICE_ROLE_KEY = 'test-only';
delete process.env.VERCEL_ENV;
delete process.env.CM_ACCOUNT_PHONE_OTP_USERS;
const { default: discount } = await import('../api/customer-discount.js');
const { default: bookings } = await import('../api/bookings.js');
const { customerAccess } = await import('../api/_customer-identity.js');
const id = '10000000-0000-4000-8000-000000000001';
const cid = '20000000-0000-4000-8000-000000000002';
process.env.CM_ACCOUNT_07_PILOT = id;
const email = 'member@example.test';
const phone = '0900000001';
const user = {
  id, email, email_confirmed_at: '2026-01-01',
  identities: [{ provider: 'google', identity_data: { email_verified: true, email } }],
  app_metadata: { customer_phone: phone, customer_id: cid },
};
const customer = {
  id: cid, company_id: 'org', phone, normalized_phone: '84900000001', email, status: 'active',
  full_name: 'Test', referral_code: 'TEST', loyalty_tier: 'vip', source_channel: 'crm',
};
function optIn(t, ids = id) {
  process.env.CM_ACCOUNT_PHONE_OTP_USERS = ids;
  t.after(() => { delete process.env.CM_ACCOUNT_PHONE_OTP_USERS; });
}
function fixture(t, { linkError, auth = user, rows = [customer], links = [], settings = { external: { phone: true }, phone_autoconfirm: false } } = {}) {
  const writes = [];
  const reads = [];
  t.mock.method(globalThis, 'fetch', async (url, init) => {
    const { hostname, pathname, searchParams: params } = new URL(url);
    assert.equal(hostname, 'mock.invalid');
    const table = pathname.split('/').at(-1);
    if (init.method !== 'GET') {
      writes.push([table, JSON.parse(init.body)]);
      if (table === 'customer_accounts') {
        if (init.method === 'POST') {
          if (linkError) return Response.json({ code: linkError }, { status: 409 });
          links.push(JSON.parse(init.body));
          return new Response(null, { status: 201 });
        }
        assert.equal(init.method, 'PATCH');
        for (const [key, value] of Object.entries({ auth_user_id: id, company_id: 'org', customer_id: cid }))
          assert.equal(params.get(key), 'eq.' + value);
        return Response.json(links[0] || null);
      }
      if (table === 'customers') {
        const added = { id: cid, ...JSON.parse(init.body) };
        rows.push(added);
        return Response.json(added);
      }
      return Response.json(auth);
    }
    reads.push(table);
    if (table === 'settings') return Response.json(settings);
    if (table === 'user') return Response.json(auth);
    if (table === 'companies') return Response.json({ id: 'org' });
    if (table === 'customers') return Response.json(params.get('limit') === '2' ? rows : rows[0] || null);
    if (table === 'customer_accounts') return Response.json(links);
    if (table === 'promo_codes' && params.has('code')) return Response.json(null);
    return Response.json([]);
  });
  return { reads, writes };
}
let sequence = 0;
async function send(action, { signedIn = true, number = phone } = {}) {
  const link = action === 'link-phone';
  const req = {
    method: 'POST',
    query: link ? { action } : {},
    headers: { 'x-forwarded-for': '192.0.2.' + ++sequence, ...(signedIn && { authorization: 'Bearer example' }) },
    body: { phone: number, action },
  };
  const res = { setHeader() {}, status(code) { this.statusCode = code; return this; }, json(body) { this.body = body; } };
  await (link ? bookings : discount)(req, res);
  return res;
}

for (const [label, options] of [
  ['CRM email absent', { rows: [{ ...customer, email: null }] }],
  ['conflicting CRM email', { rows: [{ ...customer, email: 'other@example.test' }] }],
  ['ambiguous phone', { rows: [customer, { ...customer, id: 'duplicate' }] }],
  ['different company', { rows: [{ ...customer, company_id: 'other' }] }],
  ['inactive profile', { rows: [{ ...customer, status: 'inactive' }] }],
  ['conflicting formal link', { links: [{ auth_user_id: 'other', company_id: 'org', customer_id: cid }] }],
  ['Google address unverified', { auth: { ...user, email_confirmed_at: null } }],
  ['self-reported email alone', { rows: [{ ...customer, source_channel: 'website_account' }] }],
]) {
  test(label + ' does not permit automatic linking or account reads', async t => {
    const { writes } = fixture(t, options);
    assert.equal((await send('link-phone')).statusCode, 403);
    assert.equal((await send('customer')).statusCode, 403);
    assert.deepEqual(writes, []);
  });
}

test('a verified Google match can link the unique CRM profile', async t => {
  const { writes } = fixture(t, { auth: { ...user, app_metadata: {} } });
  assert.equal((await send('link-phone')).statusCode, 200);
  assert.equal(writes.length, 1);
  assert.equal(writes[0][1].app_metadata.customer_id, cid);
});

test('a new phone without proof never creates a CRM row', async t => {
  const { writes } = fixture(t, { rows: [], auth: { ...user, app_metadata: {} } });
  assert.equal((await send('link-phone')).statusCode, 403);
  assert.deepEqual(writes, []);
});

test('a confirmed phone cannot read an email-less history before recording the link', async t => {
  optIn(t);
  fixture(t, { rows: [{ ...customer, email: null }], auth: { ...user, phone: '+84900000001', phone_confirmed_at: '2026-01-01' } });
  assert.equal((await send('customer')).statusCode, 403);
});

test('a server-pinned pilot with no CRM email retains account access', async t => {
  t.after(() => { process.env.CM_ACCOUNT_07_PILOT = id; });
  process.env.CM_ACCOUNT_07_PILOT = id + ':' + createHash('sha256').update(['cm07-v1', id, cid, email, phone].join('|')).digest('hex');
  fixture(t, { rows: [{ ...customer, email: null }] });
  assert.equal((await send('customer')).statusCode, 200);
});

test('untrusted user metadata cannot substitute for a missing account binding', async () => {
  assert.equal(await customerAccess(null, { ...user, app_metadata: {}, user_metadata: user.app_metadata }, phone), null);
});

test('a denied account cannot read trips, rewards, or register a document on the old UI', async t => {
  const { writes } = fixture(t, { rows: [{ ...customer, email: null }] });
  for (const action of ['bookings', 'customer', 'rewards', 'docs', 'submit-document']) {
    assert.equal((await send(action)).statusCode, 403);
  }
  assert.deepEqual(writes, []);
});

test('an existing profile cannot be silently rebound to a second customer', async t => {
  const { writes } = fixture(t, { auth: { ...user, app_metadata: { customer_id: 'previous' } } });
  assert.equal((await send('link-phone')).statusCode, 403);
  assert.deepEqual(writes, []);
});

test('a verified phone cannot override a conflicting formal account', async t => {
  const { writes } = fixture(t, {
    auth: { ...user, phone, phone_confirmed_at: '2026-01-01' },
    links: [{ auth_user_id: 'another-user', company_id: 'org', customer_id: cid }],
  });
  assert.equal((await send('link-phone')).statusCode, 403);
  assert.deepEqual(writes, []);
});

const noEmail = [{ ...customer, email: null }];
const confirmed = { ...user, phone: '+84900000001', phone_confirmed_at: '2026-01-01' };
for (const [name, rows, auth] of [
  ['legacy account', noEmail, user],
  ['first link', noEmail, { ...user, app_metadata: {} }],
  ['new customer', [], { ...user, app_metadata: {} }],
]) {
  test(name + ' receives a challenge only, with no CRM write before SMS confirmation', async t => {
    optIn(t);
    const { writes } = fixture(t, { rows, auth });
    const reply = await send('link-phone');
    assert.equal(reply.statusCode, 428);
    assert.deepEqual(reply.body, { verification: 'phone_change' });
    assert.deepEqual(writes, []);
  });
}

for (const [name, options, ids = id] of [
  ['SMS disabled', { settings: { external: { phone: false }, phone_autoconfirm: false } }],
  ['auto-confirm enabled', { settings: { external: { phone: true }, phone_autoconfirm: true } }],
  ['unknown provider settings', { settings: {} }],
  ['other Auth user', {}, cid],
  ['malformed list', {}, id + ',*'],
  ['conflicting Google email', { rows: [{ ...customer, email: 'different@example.test' }], auth: confirmed }],
  ['different phone on the Auth account', { auth: { ...confirmed, phone: '+84900000002' } }],
  ['conflicting legacy phone', { auth: { ...confirmed, app_metadata: { customer_id: cid, customer_phone: '0900000002' } } }],
  ['ambiguous CRM rows', { rows: [customer, customer] }],
  ['another account already linked', { links: [{ auth_user_id: 'other', company_id: 'org', customer_id: cid }] }],
]) {
  test('OTP enrollment stops for ' + name, async t => {
    optIn(t, ids);
    const { writes } = fixture(t, { rows: noEmail, ...options });
    assert.equal((await send('link-phone')).statusCode, 403);
    assert.deepEqual(writes, []);
  });
}

test('only server-confirmed Auth phone can finish the link, without changing the UI pilot', async t => {
  optIn(t);
  const { writes } = fixture(t, { rows: noEmail, auth: { ...confirmed, app_metadata: {} } });
  const response = await send('link-phone', { number: '+84 900 000 001' });
  assert.equal(response.statusCode, 200);
  assert.equal(response.body.phone, phone);
  assert.equal(writes.length, 2);
  assert.deepEqual(writes[0], ['customer_accounts', proof]);
  assert.deepEqual(writes[1][1].app_metadata, legacyMeta);
  assert.equal(process.env.CM_ACCOUNT_07_PILOT, id);
});


test('new account with a verified number creates one customer and rechecks the match before linking', async t => {
  optIn(t);
  const { writes, reads } = fixture(t, { rows: [], auth: { ...confirmed, app_metadata: {} } });
  const result = await send('link-phone');
  assert.equal(result.statusCode, 200);
  assert.equal(result.body.created, true);
  assert.equal(writes.length, 3);
  assert.equal(writes[0][0], 'customers');
  assert.equal(writes[0][1].source_channel, 'website_account');
  assert.equal(writes[0][1].normalized_phone, phone);
  assert.equal(reads.filter(table => table === 'customer_accounts').length, 2);
  assert.deepEqual(writes[1], ['customer_accounts', proof]);
  assert.deepEqual(writes[2][1].app_metadata, verifiedMeta);
});

test('a confirmed phone alone cannot enroll someone outside the selected SMS group', async t => {
  const { writes, reads } = fixture(t, { rows: noEmail, auth: confirmed });
  assert.equal((await send('link-phone')).statusCode, 403);
  assert.ok(!reads.includes('settings'));
  assert.deepEqual(writes, []);
});

const proof = { auth_user_id: id, company_id: 'org', customer_id: cid,
  phone_verified_at: confirmed.phone_confirmed_at, email_verified_at: confirmed.email_confirmed_at };
const verifiedMeta = { ...user.app_metadata, customer_phone_verified_at: confirmed.phone_confirmed_at };
const legacyMeta = { ...verifiedMeta, customer_identity_binding: createHash('sha256')
  .update(['cm07-v1', id, cid, email, phone].join('|')).digest('hex') };
test('first enrollment in OTP group requires proof even if the CRM email matches', async t => {
  optIn(t);
  const { writes } = fixture(t, { auth: { ...user, app_metadata: {} } });
  assert.equal((await send('link-phone')).statusCode, 428);
  assert.deepEqual(writes, []);
});
test('duplicate link cannot transfer either owner or grant Auth metadata', async t => {
  optIn(t);
  const { writes } = fixture(t, { rows: noEmail, auth: { ...confirmed, app_metadata: {} }, linkError: '23505' });
  assert.equal((await send('link-phone')).statusCode, 403);
  assert.deepEqual(writes.map(([table]) => table), ['customer_accounts','customer_accounts']);
  assert.deepEqual(writes[1][1], { phone_verified_at: proof.phone_verified_at, email_verified_at: proof.email_verified_at });
});
test('retry after interrupted metadata sync updates verification only on the identical binding', async t => {
  optIn(t);
  const { writes } = fixture(t, { rows: noEmail, auth: { ...confirmed, app_metadata: {} }, links:[proof], linkError:'23505' });
  assert.equal((await send('link-phone')).statusCode, 200);
  assert.deepEqual(writes.at(-1)[1].app_metadata, legacyMeta);
});
test('CRM failure prevents attaching private data to the Google account', async t => {
  optIn(t);
  const { writes } = fixture(t, { rows: noEmail, auth: { ...confirmed, app_metadata: {} }, linkError: '42501' });
  assert.equal((await send('link-phone')).statusCode, 503);
  assert.deepEqual(writes.map(([table]) => table), ['customer_accounts']);
});
for (const [name, links, auth, expected] of [
  ['intact', [proof], confirmed, 200],
  ['link removed', [], confirmed, 403],
  ['phone changed', [proof], {...confirmed,phone:'84900000002'}, 403],
  ['CRM proof removed', [{...proof,phone_verified_at:null}],confirmed,403],
]) test('Google and verified CRM after closing OTP enrollment: '+name, async t => {
  const { reads } = fixture(t, { rows: noEmail, auth:{...auth,app_metadata:legacyMeta}, links });
  assert.equal((await send('link-phone')).statusCode, expected);
  assert.equal((await send('customer')).statusCode, expected);
  assert(!reads.includes('settings'));
});

test('production cannot initiate SMS even if a staging list is copied', async t => {
  process.env.VERCEL_ENV = 'production';
  t.after(() => { delete process.env.VERCEL_ENV; });
  optIn(t);
  const { reads, writes } = fixture(t, { rows: noEmail });
  assert.equal((await send('link-phone')).statusCode, 403);
  assert.ok(!reads.includes('settings'));
  assert.deepEqual(writes, []);
});

for (const [name, rows] of [['returning', noEmail], ['new', []]]) {
  test('production keeps the existing flow outside the pilot for ' + name + ' customers', async t => {
    process.env.VERCEL_ENV = 'production';
    process.env.CM_ACCOUNT_07_PILOT = cid;
    t.after(() => { delete process.env.VERCEL_ENV; process.env.CM_ACCOUNT_07_PILOT = id; });
    optIn(t);
    const { reads, writes } = fixture(t, { rows });
    assert.equal((await send('link-phone')).statusCode, 200);
    assert.equal((await send('bookings')).statusCode, 200);
    assert.ok(!reads.includes('settings'));
    assert.ok(!writes.some(([table]) => table === 'customer_accounts'));
    assert.equal(writes.find(([table]) => table === id)[1].app_metadata.customer_phone_verified_at, undefined);
  });
}

test('a different pilot binding cannot claim an email-matched customer', async t => {
  process.env.CM_ACCOUNT_07_PILOT = id + ':' + '0'.repeat(64);
  t.after(() => { process.env.CM_ACCOUNT_07_PILOT = id; });
  const { writes } = fixture(t);
  assert.equal((await send('link-phone')).statusCode, 403);
  assert.deepEqual(writes, []);
});
