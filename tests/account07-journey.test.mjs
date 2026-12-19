import test from 'node:test';
import assert from 'node:assert/strict';
import { journey, submitChange, changeKind, membership } from '../api/_account07-journey.js';
import { account07 } from '../api/_account07.js';
const id = '10000000-0000-4000-8000-000000000001';
const owner = { account: { company_id: 'org', customer_id: 'buyer' }, linked: true, actor: 'actor' };
const trip = {
  id,
  status: 'running',
  source_channel: 'customer_app',
  pickup_at: '2099-01-01T12:00:00+07:00',
  return_at: '2099-01-03T12:00:00+07:00',
};
const input = { kind: 'extend', end: '2099-01-03T15:00', reason: 'Thêm ba giờ' };
function fixture(booking = trip, extra = {}) {
  const calls = [];
  const values = {
    bookings: booking,
    booking_handovers: [{ handover_type: 'pickup', signed: 'true', note: 'private' }],
    payment_requests: [],
    booking_change_requests: [],
    booking_financial_settlements: [],
    booking_vehicles: [{ vehicles: { company_id: 'else', plate_number: 'private' } }],
    loyalty_discount_settings: { discount_amount: 40000 },
    ...extra,
  };
  return {
    calls,
    from(table) {
      const filters = {};
      return new Proxy(
        {},
        {
          get(_, k) {
            if (k === 'then')
              return (resolve) => {
                if (table !== 'loyalty_discount_settings') {
                  assert.equal(filters.company_id, 'org');
                  assert.equal(filters[table === 'bookings' ? 'id' : 'booking_id'], id);
                  if (table !== 'booking_vehicles') assert.equal(filters.customer_id, 'buyer');
                } else assert.equal(filters.enabled, true);
                resolve({ data: values[table] });
              };
            return function (a, b) {
              if (k === 'eq') filters[a] = b;
              return this;
            };
          },
        },
      );
    },
    rpc(name, args) {
      calls.push({ name, args });
      return { data: { success: true, status: 'pending' } };
    },
  };
}
test('journey requires private scope, a UUID and never mutates on GET', async () => {
  const none = () => assert.fail();
  for (const query of [
    { account07: 'journey', id: 'unsafe' },
    { account07: 'change', id },
    { account07: 'journey', id, phone: 'inject' },
  ])
    assert.equal((await account07(none, 'token', query)).status, 400);
  assert.equal((await account07(none, '', { account07: 'journey', id })).status, 403);
  assert.equal((await journey(fixture(null), owner, id)).status, 404);
  const { body } = await journey(fixture(), owner, id);
  assert.equal(body.handovers[0].signed, true);
  assert.doesNotMatch(JSON.stringify(body), /private/);
});
test('only the verified owner of an app booking may send an extension, in VN time', async () => {
  const db = fixture();
  const result = await submitChange(db, owner, id, { ...input, actor: 'injected', customer_id: 'bad' });
  assert.equal(result.body.pending, true);
  assert.deepEqual(db.calls, [
    {
      name: 'cm_customer_request_booking_change',
      args: {
        p_auth_user_id: 'actor',
        p_booking_id: id,
        p_request_type: 'extend',
        p_reason: input.reason,
        p_requested_pickup_at: null,
        p_requested_return_at: input.end + ':00+07:00',
      },
    },
  ]);
  for (const [row, who] of [
    [trip, { ...owner, linked: false }],
    [{ ...trip, source_channel: 'crm' }, owner],
    [null, owner],
  ]) {
    const denied = fixture(row);
    assert.equal((await submitChange(denied, who, id, input)).status, 403);
    assert.equal(denied.calls.length, 0);
  }
});
test('reject invalid action, time, duplicates and short reasons', async () => {
  const db = fixture();
  for (const bad of [
    { kind: 'cancel' },
    { reason: 'a' },
    { end: '2099-01-03T11:00' },
    { end: 'now' },
    { end: '2099-02-31T15:00' },
    { end: '2099-01-10T24:00' },
    { kind: 'reschedule' },
  ])
    assert.ok((await submitChange(db, owner, id, { ...input, ...bad })).status >= 400);
  assert.equal(db.calls.length, 0);
  db.rpc = () => ({ error: { code: 'P0001' } });
  assert.equal((await submitChange(db, owner, id, input)).status, 409);
});
test('only future scheduled trips allow a new schedule, membership uses enabled rules', async () => {
  assert.equal(changeKind({ ...trip, status: 'confirmed', pickup_at: '2020-01-01' }), null);
  assert.equal(changeKind({ ...trip, status: 'completed' }), null);
  const db = fixture({ ...trip, status: 'confirmed' });
  const request = { ...input, kind: 'reschedule', pickup: '2099-01-03T16:00' };
  assert.equal((await submitChange(db, owner, id, request)).status, 400);
  assert.equal((await submitChange(db, owner, id, { ...request, pickup: '2099-01-02T12:00' })).status, 200);
  assert.deepEqual(await membership(db, 'vip'), { tier: 'vip', discount: 40000 });
  assert.equal(await membership(db, 'invalid'), null);
});

test('only show a fee breakdown matching the finalized total', async () => {
  const fees = [
    { adjustment_type: 'extension_fee', amount: 100000 },
    { adjustment_type: 'goodwill_refund', amount: -20000 },
  ];
  for (const total of [80000, 100000]) {
    const db = fixture(
      { ...trip, status: 'completed' },
      {
        booking_adjustments: fees,
        booking_financial_settlements: [{ status: 'settled', adjustment_total: total }],
      },
    );
    assert.deepEqual((await journey(db, owner, id)).body.settlement.fees, total === 80000 ? fees : []);
  }
});
