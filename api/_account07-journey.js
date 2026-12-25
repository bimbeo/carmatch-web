import { sharedFile, paymentHistory } from './_account07-files.js';
const active = ['running', 'return_due'];
const planned = ['needs_review', 'pending_deposit', 'confirmed', 'assigned', 'pickup_due'];
const conflict = {
  status: 409,
  body: { error: 'Chuyến đã thay đổi hoặc đang chờ duyệt. Vui lòng tải lại.' },
};
const invalid = { status: 400, body: { error: 'Kiểm tra lại thời gian và lý do yêu cầu.' } };
async function read(query) {
  const { data, error } = await query;
  if (error) throw error;
  return data;
}
function owned(db, account, table, fields) {
  return db
    .from(table)
    .select(fields)
    .eq('company_id', account.company_id)
    .eq('customer_id', account.customer_id);
}
function booking(db, account, id) {
  return read(
    owned(db, account, 'bookings', 'id,status,source_system,source_channel,pickup_at,return_at,pickup_date')
      .eq('id', id)
      .neq('status', 'draft')
      .maybeSingle(),
  );
}
export function changeKind(row, now = Date.now()) {
  if (active.includes(row.status) && row.return_at && row.pickup_at) return 'extend';
  const start = row.pickup_at || (row.pickup_date && row.pickup_date + 'T23:59:59+07:00');
  if (planned.includes(row.status) && Date.parse(start) > now) return 'reschedule';
  return null;
}
function canCancel(row) {
  return (
    changeKind(row) === 'reschedule' &&
    (Boolean(row.pickup_at) || Date.parse(row.pickup_date + 'T00:00:00+07:00') > Date.now())
  );
}
export async function submitChange(db, owner, id, input) {
  const row = await booking(db, owner.account, id);
  if (!row || row.source_channel !== 'customer_app' || !owner.linked)
    return { status: 403, body: { error: 'Chuyến này cần được hỗ trợ trực tiếp.' } };
  const kind = input?.kind;
  if (kind === 'cancel') {
    if (!canCancel(row)) return conflict;
    if (input.confirmCancel !== true)
      return { status: 400, body: { error: 'Vui lòng xác nhận yêu cầu hủy chuyến.' } };
  } else if (!kind || kind !== changeKind(row)) return conflict;
  const reason = typeof input.reason === 'string' ? input.reason.trim() : '';
  if (reason.length < 5 || reason.length > 500) return invalid;
  const iso = (value) => {
    if (typeof value !== 'string' || !/^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(value)) return null;
    // Reject dates such as 31 February that Date.parse silently rolls forward.
    const wall = new Date(value + ':00Z');
    return Number.isFinite(wall.getTime()) && wall.toISOString().slice(0, 16) === value
      ? value + ':00+07:00'
      : null;
  };
  const pickup = kind === 'reschedule' ? iso(input.pickup) : null;
  const end = kind === 'cancel' ? null : iso(input.end);
  if (
    kind !== 'cancel' &&
    (!(Date.parse(end) > Date.now()) ||
      (kind === 'extend'
        ? !(Date.parse(end) > Date.parse(row.return_at))
        : !(Date.parse(pickup) > Date.now() && Date.parse(end) > Date.parse(pickup))))
  )
    return invalid;
  const { data, error } = await db.rpc('cm_customer_request_booking_change', {
    p_auth_user_id: owner.actor,
    p_booking_id: row.id,
    p_request_type: kind,
    p_reason: reason,
    p_requested_pickup_at: pickup,
    p_requested_return_at: end,
  });
  if (error?.code === 'P0001') return conflict;
  if (error || data?.success !== true || data.status !== 'pending') throw Error('Unconfirmed change request');
  return { status: 200, body: { pending: true } };
}
function attachments(db, account, id) {
  return owned(
    db,
    account,
    'handover_evidence',
    'id,booking_handover_id,source,storage_path,mime_type,file_size,evidence_type',
  )
    .eq('booking_id', id)
    .eq('source', 'ops');
}
function archived(trip) {
  return trip?.source_system === 'crm_sheet' && trip.status !== 'cancelled';
}
function archiveQuery(db, account, id) {
  return owned(db, account, 'crm_booking_files', 'id,kind,extension')
    .eq('booking_id', id)
    .eq('state', 'shared');
}
function archivedFile(f) {
  if (!f) return null;
  const contract = f.kind === 'contract';
  if (
    contract
      ? f.extension !== 'pdf'
      : !['pickup', 'return'].includes(f.kind) || !['jpg', 'png', 'webp'].includes(f.extension)
  )
    return null;
  return { id: f.id, stage: f.kind, kind: contract ? 'contract' : 'photo', ext: f.extension };
}
export async function evidence(db, { account }, id, file) {
  const missing = { status: 404, body: {} };
  const trip = await booking(db, account, id);
  if (trip?.source_system === 'crm_sheet') {
    if (!archived(trip)) return missing;
    const item = archivedFile(await read(archiveQuery(db, account, id).eq('id', file).maybeSingle()));
    if (!item) return missing;
    const path = ['crm-v1', account.company_id, account.customer_id, id, item.id + '.' + item.ext].join('/');
    const { data, error } = await db.storage.from('customer-handover-evidence').createSignedUrl(path, 60);
    return error || !data?.signedUrl ? missing : { status: 200, body: { url: data.signedUrl } };
  }
  if (trip?.source_channel !== 'customer_app') return missing;
  const row = await read(attachments(db, account, id).eq('id', file).maybeSingle());
  if (!row) return missing;
  const h = await read(
    owned(db, account, 'booking_handovers', 'id,status,handover_type,checklist')
      .eq('booking_id', id)
      .eq('status', 'done')
      .eq('id', row.booking_handover_id)
      .maybeSingle(),
  );
  if (!sharedFile(h, row, account.company_id, id)) return missing;
  const { data, error } = await db.storage
    .from('customer-handover-evidence')
    .createSignedUrl(row.storage_path, 60);
  if (error || !data?.signedUrl) return missing;
  return { status: 200, body: { url: data.signedUrl } };
}
export async function journey(db, owner, id) {
  const { account } = owner;
  const row = await booking(db, account, id);
  if (!row) return { status: 404, body: {} };
  const list = (table, fields) => owned(db, account, table, fields).eq('booking_id', id);
  const [handovers, changes, payments, settlement, assigned, ledger] = await Promise.all([
    read(
      list(
        'booking_handovers',
        'id,status,handover_type,completed_at,odometer_km,fuel_level_percent,checklist',
      )
        .eq('status', 'done')
        .order('completed_at'),
    ),
    read(
      list(
        'booking_change_requests',
        'request_type,status,requested_pickup_at,requested_return_at,estimated_adjustment_amount,approved_adjustment_amount,created_at',
      )
        .order('created_at', { ascending: false })
        .limit(5),
    ),
    read(
      list('payment_requests', 'payment_id,request_type,amount,status,created_at,verified_at,expires_at')
        .order('created_at', { ascending: false })
        .limit(20),
    ),
    read(
      list(
        'booking_financial_settlements',
        'status,rental_total,adjustment_total,paid_in_total,paid_out_total,balance_due,finalized_at,settled_at',
      )
        .in('status', ['settled', 'pending_collection', 'refund_due'])
        .order('finalized_at', { ascending: false })
        .limit(1),
    ),
    [...active, 'confirmed', 'assigned', 'pickup_due'].includes(row.status)
      ? read(
          db
            .from('booking_vehicles')
            .select('vehicles(company_id,plate_number)')
            .eq('company_id', account.company_id)
            .eq('booking_id', id)
            .eq('assignment_status', 'assigned')
            .order('created_at', { ascending: false })
            .limit(1),
        )
      : [],
    read(
      list('payments', 'id,payment_type,direction,status,amount,paid_at,source_column')
        .eq('status', 'paid')
        .order('paid_at')
        .order('payment_type'),
    ).catch(() => null),
  ]);
  const share =
    row.source_channel === 'customer_app' &&
    handovers.some((h) =>
      Object.keys(h.checklist || {}).some((key) => key.startsWith('customer_') && h.checklist[key] === true),
    );
  const files = share ? await read(attachments(db, account, id).order('created_at')).catch(() => null) : [];
  const archive = archived(row)
    ? await read(archiveQuery(db, account, id).order('created_at')).catch(() => null)
    : [];
  // Match the CRM settlement calculation. Never show draft fees or staff notes.
  const bill = settlement[0];
  const fees =
    bill && Number(bill.adjustment_total) !== 0
      ? await read(
          list('booking_adjustments', 'adjustment_type,amount')
            .in('status', ['approved', 'settled'])
            .order('created_at'),
        ).catch(() => [])
      : [];
  const verifiedFees =
    fees.reduce((sum, fee) => sum + Number(fee.amount), 0) === Number(bill?.adjustment_total) ? fees : [];
  const vehicle = assigned[0]?.vehicles;
  const kind = changeKind(row);
  return {
    status: 200,
    body: {
      status: row.status,
      kind,
      canCancel: canCancel(row),
      ...paymentHistory(ledger, payments),
      filesUnavailable: files === null || archive === null,
      archive: (archive || []).map(archivedFile).filter(Boolean),
      online: !!(kind && owner.linked && row.source_channel === 'customer_app'),
      plate: vehicle?.company_id === account.company_id ? vehicle.plate_number : null,
      handovers: handovers.map((h) => ({
        type: h.handover_type,
        at: h.completed_at,
        km: h.odometer_km,
        fuel: h.fuel_level_percent,
        signed:
          h.handover_type === 'pickup' && (h.checklist?.contract_signed === true || h.signed === 'true'),
        files: (files || []).map((f) => sharedFile(h, f, account.company_id, id)).filter(Boolean),
      })),
      changes,
      settlement: bill ? { ...bill, fees: verifiedFees } : null,
    },
  };
}
export async function membership(db, tier) {
  if (!['vip', 'returning', 'new', 'lead'].includes(tier)) return null;
  const rule = await read(
    db
      .from('loyalty_discount_settings')
      .select('discount_amount')
      .eq('tier', tier)
      .eq('enabled', true)
      .maybeSingle(),
  );
  return { tier, discount: Math.max(0, Number(rule?.discount_amount) || 0) };
}
