const uuid = /^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/;
const formats = new Map([
  ['image/jpeg', 'jpg'],
  ['image/png', 'png'],
  ['image/webp', 'webp'],
  ['image/heic', 'heic'],
  ['application/pdf', 'pdf'],
]);
const photos = ['vehicle_photo', 'odometer_photo', 'fuel_photo', 'damage_photo'];

// The checklist is frozen by the CRM when staff complete this specific handover.
// A signature check alone never grants access to an attachment.
export function sharedFile(h, row, company, booking) {
  if (
    !h ||
    h.status !== 'done' ||
    !['pickup', 'return'].includes(h.handover_type) ||
    h.id !== row.booking_handover_id ||
    row.source !== 'ops' ||
    !uuid.test(row.id) ||
    !(row.file_size > 0 && row.file_size <= 12 * 1024 * 1024)
  )
    return null;
  const ext = formats.get(row.mime_type);
  if (!ext) return null;
  const kind = ext === 'pdf' ? 'contract' : 'photo';
  if (h.checklist?.['customer_' + kind + '_' + row.id] !== true) return null;
  if (
    kind === 'contract'
      ? row.evidence_type !== 'document' ||
        h.handover_type !== 'pickup' ||
        h.checklist.contract_signed !== true
      : !photos.includes(row.evidence_type)
  )
    return null;
  const path = row.storage_path?.split('/') || [];
  if (
    path.length !== 5 ||
    path[0] !== company ||
    path[1] !== booking ||
    !uuid.test(h.id) ||
    path[2] !== h.id ||
    !(uuid.test(path[3]) || path[3] === 'system') ||
    !path[4].endsWith('.' + ext) ||
    !uuid.test(path[4].slice(0, -ext.length - 1))
  )
    return null;
  return { id: row.id, kind, ext };
}
// CRM sheet instalments have no paid_at. Never substitute the import date.
function customerPayment(p) {
  const instalment = /^customer_payment_([123])$/.exec(p.payment_type);
  if (instalment) {
    return (
      p.direction === 'in' &&
      p.source_column === 'KH_TT_L' + instalment[1] &&
      (p.paid_at === null || Number.isFinite(Date.parse(p.paid_at)))
    );
  }
  return (
    Number.isFinite(Date.parse(p.paid_at)) &&
    ((p.direction === 'in' &&
      ['booking_deposit', 'rental_balance', 'adjustment', 'security_deposit'].includes(p.payment_type)) ||
      (p.direction === 'out' && ['customer_refund', 'security_deposit'].includes(p.payment_type)))
  );
}
export function paymentHistory(rows, requests) {
  const confirmed = (rows || []).filter(
    (p) =>
      p.status === 'paid' && Number.isSafeInteger(Number(p.amount)) && p.amount > 0 && customerPayment(p),
  );
  const ids = new Set(confirmed.map((p) => p.id).filter(Boolean));
  return {
    payments: requests
      .filter((p) => !ids.has(p.payment_id) || !['paid', 'refunded'].includes(p.status))
      .map(({ payment_id, ...request }) => request),
    ledger:
      rows === null
        ? null
        : confirmed.map((p) => ({
            type: p.payment_type,
            out: p.direction === 'out',
            amount: Number(p.amount),
            at: p.paid_at,
          })),
  };
}
