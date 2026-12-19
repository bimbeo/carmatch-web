import test from 'node:test';
import assert from 'node:assert/strict';
import { account07 } from '../api/_account07.js';
import { sharedFile, paymentHistory } from '../api/_account07-files.js';
import { evidence, submitChange, journey } from '../api/_account07-journey.js';

const uid = (n) => '70000000-0000-4000-8000-00000000000' + n;
const id = uid(1),
  company = uid(2),
  customer = uid(3),
  hand = uid(4),
  file = uid(5);
const owner = { actor: uid(6), account: { company_id: company, customer_id: customer }, linked: true };
const trip = {
  id,
  status: 'confirmed',
  source_channel: 'customer_app',
  pickup_at: '2099-04-16T10:00:00+07:00',
};
const h = {
  id: hand,
  status: 'done',
  handover_type: 'pickup',
  checklist: { contract_signed: true, ['customer_contract_' + file]: true, private: true },
};
const pdf = {
  id: file,
  booking_handover_id: hand,
  source: 'ops',
  file_size: 1234,
  evidence_type: 'document',
  mime_type: 'application/pdf',
  storage_path: [company, id, hand, uid(7), uid(8) + '.pdf'].join('/'),
};
function fixture(values = {}) {
  const rows = { bookings: [trip], booking_handovers: [h], handover_evidence: [pdf], ...values };
  const calls = [];
  return {
    calls,
    from(table) {
      const filters = {};
      return {
        select() {
          return this;
        },
        eq(k, v) {
          filters[k] = v;
          return this;
        },
        neq() {
          return this;
        },
        order() {
          return this;
        },
        limit() {
          return this;
        },
        in() {
          return this;
        },
        maybeSingle() {
          this.single = true;
          return this;
        },
        then(resolve, reject) {
          try {
            assert.equal(filters.company_id, company);
            if (table !== 'booking_vehicles') assert.equal(filters.customer_id, customer);
            assert.equal(filters[table === 'bookings' ? 'id' : 'booking_id'], id);
            if (table === 'booking_handovers') assert.equal(filters.status, 'done');
            if (table === 'crm_booking_files') assert.equal(filters.state, 'shared');
            if (table === 'handover_evidence') assert.equal(filters.source, 'ops');
            const data = (rows[table] || []).filter((r) => !filters.id || filters.id === r.id);
            resolve({ data: this.single ? data[0] : data });
          } catch (error) {
            reject(error);
          }
        },
      };
    },
    storage: {
      from(bucket) {
        return {
          createSignedUrl(path, ttl) {
            calls.push({ bucket, path, ttl });
            return { data: { signedUrl: 'temporary' } };
          },
        };
      },
    },
    rpc(name, args) {
      calls.push({ name, args });
      return { data: { success: true, status: 'pending' } };
    },
  };
}
test('attachment route rejects extra parameters, invalid ids and missing sessions', async () => {
  const deny = () => assert.fail();
  const q = { account07: 'evidence', id, file };
  for (const query of [
    { ...q, id: 'fake' },
    { ...q, file: [file] },
    { ...q, file: undefined },
    { ...q, path: 'private' },
  ])
    assert.equal((await account07(deny, 'token', query)).status, 400);
  assert.equal((await account07(deny, '', q)).status, 403);
});
test('only staff-approved vehicle photos and a signed pickup PDF are eligible', () => {
  const photo = {
    ...pdf,
    evidence_type: 'vehicle_photo',
    mime_type: 'image/jpeg',
    storage_path: pdf.storage_path.replace('.pdf', '.jpg'),
  };
  const returned = { ...h, handover_type: 'return', checklist: { ['customer_photo_' + file]: true } };
  assert.deepEqual(sharedFile(returned, photo, company, id), { id: file, kind: 'photo', ext: 'jpg' });
  for (const change of [
    { source: 'customer_app' },
    { file_size: 0 },
    { file_size: 12582913 },
    { evidence_type: 'signature' },
    { mime_type: 'text/html' },
    { booking_handover_id: uid(8) },
    { storage_path: photo.storage_path.replace(hand, uid(8)) },
    { storage_path: photo.storage_path.replace('.jpg', '.pdf') },
    { storage_path: photo.storage_path.replace(uid(7), '..') },
  ])
    assert.equal(sharedFile(returned, { ...photo, ...change }, company, id), null);
  assert.equal(sharedFile(returned, photo, company, uid(9)), null);
  assert.equal(sharedFile(returned, photo, uid(9), id), null);
});
test('journey lists metadata only and file access rechecks completed handover, owner and approval', async () => {
  const db = fixture();
  const { body } = await journey(db, owner, id);
  assert.deepEqual(body.handovers[0].files, [{ id: file, kind: 'contract', ext: 'pdf' }]);
  assert.doesNotMatch(JSON.stringify(body), /private|customer_contract|storage_path|temporary|checklist/);
  assert.deepEqual(db.calls, []);
  assert.equal((await evidence(db, owner, id, file)).body.url, 'temporary');
  assert.deepEqual(db.calls, [{ bucket: 'customer-handover-evidence', path: pdf.storage_path, ttl: 60 }]);
  for (const values of [
    { bookings: [] },
    { handover_evidence: [] },
    { bookings: [{ ...trip, source_channel: 'crm' }] },
    ...[
      { status: 'in_progress' },
      { handover_type: 'return' },
      { checklist: { contract_signed: true } },
      { checklist: { ...h.checklist, contract_signed: false } },
      { checklist: { ...h.checklist, ['customer_contract_' + file]: 'true' } },
    ].map((v) => ({ booking_handovers: [{ ...h, ...v }] })),
  ]) {
    const blocked = fixture(values);
    assert.equal((await evidence(blocked, owner, id, file)).status, 404);
    assert.deepEqual(blocked.calls, []);
  }
  assert.equal((await evidence(db, owner, id, uid(9))).status, 404);
});
test('a cancellation requires explicit confirmation, a reason, future pickup and linked customer app trip', async () => {
  const input = { kind: 'cancel', reason: 'Thay đổi lịch trình', confirmCancel: true };
  const db = fixture();
  for (const bad of [{ confirmCancel: 1 }, { reason: 'abc' }, { confirmCancel: false }])
    assert.ok((await submitChange(db, owner, id, { ...input, ...bad })).status >= 400);
  for (const change of [
    { status: 'running' },
    { status: 'cancelled' },
    { status: 'completed' },
    { source_channel: 'crm' },
    { pickup_at: '2020-01-01' },
    { pickup_at: null, pickup_date: '2020-01-01' },
  ]) {
    const invalid = fixture({ bookings: [{ ...trip, ...change }] });
    assert.ok((await submitChange(invalid, owner, id, input)).status >= 400);
    assert.deepEqual(invalid.calls, []);
  }
  assert.equal((await submitChange(db, { ...owner, linked: false }, id, input)).status, 403);
  assert.deepEqual(db.calls, []);
  assert.equal((await submitChange(db, owner, id, { ...input, end: '2099-04-18T10:00' })).body.pending, true);
  assert.deepEqual(db.calls, [
    {
      name: 'cm_customer_request_booking_change',
      args: {
        p_auth_user_id: owner.actor,
        p_booking_id: id,
        p_request_type: 'cancel',
        p_reason: input.reason,
        p_requested_pickup_at: null,
        p_requested_return_at: null,
      },
    },
  ]);
});
test('payments exclude internal, unsettled and invalid items, and deduplicate only linked paid requests', () => {
  const paid = {
    id: file,
    direction: 'in',
    payment_type: 'security_deposit',
    status: 'paid',
    amount: 200000,
    paid_at: '2026-12-01T12:00:00Z',
    note: 'private',
  };
  const rows = [
    paid,
    { ...paid, direction: 'out', id: hand, payment_type: 'customer_refund' },
    ...[
      { payment_type: 'owner_payout' },
      { status: 'expected' },
      { paid_at: null },
      { amount: -1 },
      { payment_type: 'customer_refund' },
    ].map((v) => ({ ...paid, id: id, ...v })),
  ];
  const requests = [
    { payment_id: file, status: 'paid' },
    { payment_id: id, status: 'paid' },
    { payment_id: hand, status: 'pending' },
  ];
  const result = paymentHistory(rows, requests);
  assert.deepEqual(result.payments, [{ status: 'paid' }, { status: 'pending' }]);
  assert.deepEqual(
    result.ledger.map((p) => p.out),
    [false, true],
  );
  assert.doesNotMatch(JSON.stringify(result), /payment_id|private/);
  assert.equal(paymentHistory(null, requests).payments.length, 3);
});

test('CRM imports show only recorded customer instalments, including those with no payment date', () => {
  const instalment = {
    status: 'paid',
    direction: 'in',
    amount: '400000.00',
    payment_type: 'customer_payment_1',
    paid_at: null,
    source_column: 'KH_TT_L1',
  };
  const rows = [
    instalment,
    {
      ...instalment,
      payment_type: 'customer_payment_2',
      source_column: 'KH_TT_L2',
      paid_at: '2026-12-18T08:00:00Z',
    },
    { ...instalment, payment_type: 'customer_payment_3', source_column: 'KH_TT_L3' },
    ...[
      { source_column: 'KH_COC' },
      { payment_type: 'partner_payment_1' },
      { payment_type: 'customer_deposit_expected' },
      { status: 'expected' },
      { direction: 'out' },
      { amount: 0 },
      { amount: -1 },
      { paid_at: 'bad-date' },
    ].map((p) => ({ ...instalment, ...p })),
  ];
  const { ledger } = paymentHistory(rows, []);
  assert.deepEqual(
    ledger.map((p) => p.type),
    ['customer_payment_1', 'customer_payment_2', 'customer_payment_3'],
  );
  assert.equal(ledger[0].at, null);
  assert.equal(ledger[1].at, rows[1].paid_at);
  assert.doesNotMatch(JSON.stringify(ledger), /source_column|KH_TT/);
});

test('CRM archives are scoped and never synthesize a handover or expose internal names', async () => {
  const crm = { ...trip, source_system: 'crm_sheet', source_channel: 'CarMatch' };
  const rows = {
    bookings: [crm],
    booking_handovers: [],
    crm_booking_files: [{ id: file, kind: 'contract', extension: 'pdf', file_name: 'secret' }],
  };
  const db = fixture(rows);
  const { body } = await journey(db, owner, id);
  assert.deepEqual(body.archive, [{ id: file, stage: 'contract', kind: 'contract', ext: 'pdf' }]);
  assert.deepEqual(body.handovers, []);
  assert.equal((await evidence(db, owner, id, file)).status, 200);
  assert.equal(db.calls[0].path, ['crm-v1', company, customer, id, file + '.pdf'].join('/'));
  assert.equal(db.calls[0].ttl, 60);
  for (const changes of [
    { bookings: [{ ...crm, status: 'cancelled' }] },
    { crm_booking_files: [] },
    { crm_booking_files: [{ id: file, kind: 'pickup', extension: 'pdf' }] },
  ]) {
    const blocked = fixture({ ...rows, ...changes });
    assert.deepEqual((await journey(blocked, owner, id)).body.archive, []);
    assert.equal((await evidence(blocked, owner, id, file)).status, 404);
    assert.equal(blocked.calls.length, 0);
  }
});
