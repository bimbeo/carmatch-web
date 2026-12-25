// Website requests are keyed by customer phone, not by the owner of an invitation.
// Never return free-form staff notes, attribution, raw payment proof paths or metadata.
export const webRef = /^[A-Z0-9][A-Z0-9-]{4,49}$/;
const fields =
  'booking_ref,status,car_model,vehicle_id,building,duration,total_amount,deposit_amount,payment_proof_url,created_at';
async function rows(query) {
  const { data, error } = await query;
  if (error) throw error;
  return data;
}

function requestState(lead, hold, now) {
  if (['lost', 'cancelled', 'rejected'].includes(lead.status)) return 'closed';
  if (lead.status === 'partner_pending') return 'checking';
  if (['converted', 'confirmed', 'completed'].includes(lead.status)) return 'confirmed';
  if (lead.payment_proof_url) return 'proof';
  if (lead.status !== 'new' || !hold || hold.booking_id || hold.vehicle_id !== lead.vehicle_id)
    return 'review';
  if (hold.status !== 'held' || !(Date.parse(hold.active_until) > now && Date.parse(hold.starts_at) > now))
    return 'expired';
  const amount = Number(lead.deposit_amount);
  if (!Number.isSafeInteger(amount) || amount <= 0 || !(amount <= Number(lead.total_amount))) return 'review';
  return 'deposit';
}

export async function webRequests(db, account, phone, ref) {
  const international = '84' + phone.slice(1);
  let query = db
    .from('website_leads')
    .select(fields)
    .eq('form_type', 'booking')
    .in('phone', [phone, international, '+' + international])
    .not('booking_ref', 'is', null);
  if (ref) query = query.eq('booking_ref', ref);
  const leads = (await rows(query.order('created_at', { ascending: false }).limit(20))).filter((l) =>
    webRef.test(l.booking_ref),
  );
  const links = {};
  const items = [];
  if (!leads.length) return { items, links, serverTime: Date.now() };
  const refs = leads.map((l) => l.booking_ref);
  const holds = await rows(
    db
      .from('vehicle_reservations')
      .select('vehicle_id,booking_id,status,active_until,starts_at,ref:metadata->>booking_ref')
      .eq('company_id', account.company_id)
      .eq('source', 'website')
      .in('metadata->>booking_ref', refs),
  );
  // A booking can be outside the current twelve-trip page. Never guess by vehicle or day.
  const ids = holds.map((h) => h.booking_id).filter(Boolean);
  const matches = ['booking_code', 'external_refs->>booking_ref'].map(
    (k) => k + '.in.(' + refs.join(',') + ')',
  );
  if (ids.length) matches.push('id.in.(' + ids.join(',') + ')');
  const bookings = await rows(
    db
      .from('bookings')
      .select('id,booking_code,ref:external_refs->>booking_ref')
      .eq('company_id', account.company_id)
      .eq('customer_id', account.customer_id)
      .neq('status', 'draft')
      .or(matches.join(',')),
  );
  const serverTime = Date.now();
  for (const lead of leads) {
    const code = lead.booking_ref;
    const reservations = holds.filter((h) => h.ref === code);
    const existing = bookings.find(
      (b) => b.booking_code === code || b.ref === code || reservations.some((h) => h.booking_id === b.id),
    );
    if (existing) {
      links[existing.id] = code;
      continue;
    }
    const hold = reservations.length === 1 ? reservations[0] : null;
    const state = requestState(lead, hold, serverTime);
    items.push({
      code,
      state,
      vehicle: lead.car_model,
      pickup: lead.building,
      schedule: lead.duration,
      created: lead.created_at,
      total: lead.total_amount,
      deposit: lead.deposit_amount,
      expires:
        state === 'deposit' ? Math.min(Date.parse(hold.active_until), Date.parse(hold.starts_at)) : null,
    });
  }
  return { items, links, serverTime };
}
