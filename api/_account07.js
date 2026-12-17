import { createHash } from 'node:crypto';
import { rewards, wallet } from './_account07-benefits.js';
import { isAllowedPublicVehicleImageUrl, resolveVehicleImageSource } from './vehicles.js';
const groups = {
  upcoming: ['needs_review', 'pending_deposit', 'confirmed', 'assigned', 'pickup_due'],
  active: ['running', 'return_due'],
  completed: ['completed'],
  cancelled: ['cancelled'],
};
const fields = [
  'id,booking_code,status,pickup_at,return_at,pickup_date,return_date,requested_vehicle_text',
  'pickup_location_text,return_location_text,daily_rate',
  'booking_vehicles(company_id,assignment_status,created_at,vehicles(company_id,display_name,published,external_refs))',
  'quote:booking_quotes!bookings_quote_id_fkey(customer_id,company_id,total_amount,delivery_fee_amount,insurance_fee_amount,deposit_amount)',
  'payment_requests(company_id,customer_id,request_type,created_at,status,amount)',
  'booking_financial_settlements(company_id,customer_id,status,rental_total,adjustment_total,balance_due)',
].join(',');
const pageSize = 8;
const normalize = (phone) => String(phone || '').replace(/^\+?84/, '0');
async function read(query) {
  const { data, error } = await query;
  if (error) throw error;
  return data;
}

function toTrip(row, account) {
  const { customer_id, company_id } = account;
  const newest = (a, b) => b.created_at.localeCompare(a.created_at);
  const cars = row.booking_vehicles
    .filter(
      (v) =>
        v.company_id === company_id &&
        v.vehicles?.company_id === company_id &&
        !['cancelled', 'rejected', 'declined'].includes(v.assignment_status),
    )
    .sort(newest);
  const car = (cars.find((v) => v.assignment_status === 'assigned') || cars[0])?.vehicles;
  const image = car?.published && resolveVehicleImageSource(car.external_refs);
  const quote =
    row.quote?.company_id === company_id && (!row.quote.customer_id || row.quote.customer_id === customer_id)
      ? row.quote
      : null;
  const deposit = row.payment_requests
    .filter(
      (p) =>
        p.company_id === company_id && p.customer_id === customer_id && p.request_type === 'booking_deposit',
    )
    .sort(newest)[0];
  const raw = row.booking_financial_settlements;
  const settlement = (Array.isArray(raw) ? raw : [raw]).find(
    (s) =>
      s?.company_id === company_id && s.customer_id === customer_id && !['draft', 'void'].includes(s.status),
  );
  return {
    id: row.id,
    code: row.booking_code,
    status: row.status,
    vehicle: car?.display_name || row.requested_vehicle_text,
    image: image && isAllowedPublicVehicleImageUrl(image) ? image : null,
    start: row.pickup_at || row.pickup_date,
    end: row.return_at || row.return_date,
    pickup: row.pickup_location_text,
    dropoff: row.return_location_text,
    daily: row.daily_rate,
    estimate: quote?.total_amount,
    delivery: quote?.delivery_fee_amount,
    insurance: quote?.insurance_fee_amount,
    deposit: deposit?.amount ?? quote?.deposit_amount,
    payment: deposit?.status,
    rental: settlement?.rental_total,
    adjustment: settlement?.adjustment_total,
    settlement: settlement?.status,
    balance: settlement?.balance_due,
  };
}

async function trips(db, account, group, page = 0, size = pageSize) {
  let query = db
    .from('bookings')
    .select(fields, { count: 'exact' })
    .eq('company_id', account.company_id)
    .eq('customer_id', account.customer_id)
    .neq('status', 'draft');
  if (group !== 'all') query = query.in('status', groups[group]);
  const ordered = group === 'upcoming' || group === 'active';
  const { data, error, count } = await query
    .order(ordered ? 'pickup_date' : 'created_at', { ascending: ordered, nullsFirst: false })
    .order('pickup_at', { ascending: ordered, nullsFirst: false })
    .order('id')
    .range(page * pageSize, page * pageSize + size - 1);
  if (error) throw error;
  return { trips: data.map((row) => toTrip(row, account)), total: count, pageSize };
}

// Private, server-only allowlist. An empty list performs no Auth or database calls.
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
// A bare UUID requires the CRM email. A UUID:SHA256 pair also pins the
// approved customer, Google email and phone when the CRM email is blank.
function pilotMembers(raw) {
  const members = new Map();
  for (const entry of raw.split(',')) {
    if (!entry.trim()) continue;
    const [actor, binding, ...extra] = entry.trim().split(':');
    if (
      !uuid.test(actor) ||
      members.has(actor) ||
      extra.length ||
      (binding !== undefined && !/^[0-9a-f]{64}$/.test(binding))
    )
      return new Map();
    members.set(actor, binding ?? null);
  }
  return members;
}

async function resolveOwner(db, token, ids) {
  const { data, error } = await db.auth.getUser(token);
  const user = data?.user;
  if (
    error ||
    !user ||
    !ids.has(user.id) ||
    !user.email_confirmed_at ||
    !user.email ||
    !user.identities?.some(
      (i) =>
        i.provider === 'google' &&
        i.identity_data?.email_verified === true &&
        i.identity_data?.email?.trim().toLowerCase() === user.email.trim().toLowerCase(),
    )
  )
    return;
  const id = user.app_metadata?.customer_id;
  const phone = normalize(user.app_metadata?.customer_phone);
  if (!uuid.test(id) || !/^0[35789]\d{8}$/.test(phone)) return;
  const email = user.email.trim().toLowerCase();
  if (!email) return;
  const binding = ids.get(user.id);
  if (binding) {
    const actual = createHash('sha256').update(['cm07-v1', user.id, id, email, phone].join('|')).digest('hex');
    if (actual !== binding) return;
  }
  const org = await read(db.from('companies').select('id').eq('code', 'carmatch').single());
  const customer = await read(
    db
      .from('customers')
      .select('id,full_name,email,normalized_phone,phone,referral_code')
      .eq('company_id', org.id)
      .eq('id', id)
      .eq('status', 'active')
      .maybeSingle(),
  );
  const crmEmail = customer?.email?.trim().toLowerCase();
  if (
    !customer ||
    (crmEmail ? crmEmail !== email : !binding) ||
    normalize(customer.normalized_phone) !== phone ||
    normalize(customer.phone) !== phone
  )
    return;
  // Reject conflicting formal links, including links to a different Auth account.
  const links = await read(
    db
      .from('customer_accounts')
      .select('auth_user_id,customer_id,company_id')
      .or('auth_user_id.eq.' + user.id + ',customer_id.eq.' + id)
      .limit(2),
  );
  if (
    links.length > 1 ||
    links.some((l) => l.auth_user_id !== user.id || l.customer_id !== id || l.company_id !== org.id)
  )
    return;
  return { account: { company_id: org.id, customer_id: id }, phone, customer };
}

export async function account07(createClient, token, query) {
  const action = query.account07;
  const ok = (body) => ({ status: 200, body });
  const disabled = action === 'pilot' ? ok({ enabled: false }) : { status: 403, body: { enabled: false } };
  const invalid = { status: 400, body: { enabled: false } };
  const ids = pilotMembers(process.env.CM_ACCOUNT_07_PILOT || '');
  const allowed = {
    pilot: [],
    dashboard: [],
    list: ['page', 'group'],
    documents: [],
    rewards: ['page'],
    wallet: [],
    referrals: [],
  };
  if (
    typeof action !== 'string' ||
    !Object.hasOwn(allowed, action) ||
    Object.keys(query).some((k) => k !== 'account07' && !allowed[action].includes(k))
  )
    return invalid;
  const { group = 'all', page = '0' } = query;
  if (
    typeof group !== 'string' ||
    (group !== 'all' && !Object.hasOwn(groups, group)) ||
    typeof page !== 'string' ||
    !/^\d{1,4}$/.test(page)
  )
    return invalid;
  if (!ids.size || !token) return disabled;
  const db = createClient();
  if (!db) return disabled;
  const owner = await resolveOwner(db, token, ids);
  if (!owner) return disabled;
  const { account, customer, phone } = owner;
  if (action === 'pilot') return ok({ enabled: true });
  if (action === 'list') return ok(await trips(db, account, group, Number(page)));
  if (action === 'wallet') return ok(await wallet(db, account, phone));
  if (action === 'rewards') return ok(await rewards(db, account, Number(page)));
  if (action === 'documents') {
    const docs = await read(
      db
        .from('customer_documents')
        .select('document_type,review_status,created_at,expires_on')
        .eq('company_id', account.company_id)
        .eq('customer_id', account.customer_id)
        .is('deleted_at', null)
        .order('created_at', { ascending: false })
        .limit(100),
    );
    return ok({
      documents: docs.map((d) => ({
        type: d.document_type,
        created: d.created_at,
        expires: d.expires_on,
        state:
          d.expires_on && d.expires_on < new Date(Date.now() + 7 * 3600000).toISOString().slice(0, 10)
            ? 'expired'
            : d.review_status || 'uploaded',
      })),
    });
  }
  if (action === 'referrals') {
    const history = await read(
      db
        .from('referral_rewards')
        .select('id,status,reward_value,created_at')
        .eq('company_id', account.company_id)
        .eq('referrer_customer_id', account.customer_id)
        .order('created_at', { ascending: false })
        .limit(20),
    );
    return ok({ code: customer.referral_code, history });
  }
  const [recent, active, points, vouchers] = await Promise.all([
    trips(db, account, 'all', 0, 3),
    trips(db, account, 'active', 0, 1),
    rewards(db, account).catch(() => ({ balance: null, failed: true })),
    wallet(db, account, phone)
      .then((v) => v.items.filter((i) => i.status === 'available').length)
      .catch(() => null),
  ]);
  const current =
    active.trips[0] || (recent.total ? (await trips(db, account, 'upcoming', 0, 1)).trips[0] : null);
  return ok({
    ...recent,
    current,
    points: points.balance,
    pointsError: points.failed,
    vouchers,
    phone,
    name: customer.full_name || 'Khách Car Match',
    verified: false,
  });
}
