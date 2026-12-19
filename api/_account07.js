import { createHash } from 'node:crypto';
import { rewards, wallet } from './_account07-benefits.js';
import { isAllowedPublicVehicleImageUrl, resolveVehicleImageSource } from './vehicles.js';
const scheduled = ['needs_review', 'pending_deposit', 'confirmed', 'assigned', 'pickup_due'];
// Imported CRM rentals may remain confirmed. Match the UTC return-date cutoff
// in api/reviews.js without changing the status filters used by rental history.
const reviewStatuses = ['completed', 'confirmed'];
const groups = {
  upcoming: scheduled,
  past: scheduled,
  active: ['running', 'return_due'],
  completed: ['completed'],
  cancelled: ['cancelled'],
};
const fields = [
  'id,booking_code,status,pickup_at,return_at,pickup_date,return_date,requested_vehicle_text',
  'pickup_location_text,return_location_text,daily_rate',
  'booking_vehicles(company_id,assignment_status,created_at,vehicles(id,company_id,display_name,published,external_refs))',
  'quote:booking_quotes!bookings_quote_id_fkey(customer_id,company_id,total_amount,delivery_fee_amount,insurance_fee_amount,deposit_amount)',
  'payment_requests(company_id,customer_id,request_type,created_at,status,amount)',
  'booking_financial_settlements(company_id,customer_id,status,rental_total,adjustment_total,balance_due)',
].join(',');
const pageSize = 12;
const normalize = (phone) => String(phone || '').replace(/^\+?84/, '0');
async function read(query) {
  const { data, error } = await query;
  if (error) throw error;
  return data;
}

function localDay(time) {
  return new Date(time + 7 * 3600000).toISOString().slice(0, 10);
}

function toTrip(row, account, today, reviewBefore) {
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
    feedbackKey:
      reviewStatuses.includes(row.status) &&
      row.booking_code?.startsWith('CRM-') &&
      row.return_date && row.return_date < reviewBefore
        ? row.id
        : undefined,
    status: row.status,
    past:
      scheduled.includes(row.status) &&
      Boolean(
        row.pickup_at
          ? localDay(Date.parse(row.pickup_at)) < today
          : row.pickup_date && row.pickup_date < today,
      ),
    vehicle: car?.display_name || row.requested_vehicle_text,
    vehicleId: car?.published === true ? car.id : null,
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

async function trips(db, account, group, page = 0, size = pageSize, tripId) {
  let query = db
    .from('bookings')
    .select(fields, { count: 'exact' })
    .eq('company_id', account.company_id)
    .eq('customer_id', account.customer_id)
    .neq('status', 'draft');
  if (tripId) query = query.eq('id', tripId);
  const now = new Date();
  const reviewBefore = now.toISOString().slice(0, 10);
  if (group === 'reviewable') {
    query = query.in('status', reviewStatuses).lt('return_date', reviewBefore).like('booking_code', 'CRM-%');
  } else if (group !== 'all') query = query.in('status', groups[group]);
  const today = localDay(now.getTime());
  if (group === 'upcoming' || group === 'past') {
    const op = group === 'upcoming' ? 'gte' : 'lt';
    query = query.or(
      `pickup_at.${op}.${today}T00:00:00+07:00,and(pickup_at.is.null,pickup_date.${op}.${today})`,
    );
  }
  const ordered = group === 'upcoming' || group === 'active';
  const { data, error, count } = await query
    .order('pickup_date', { ascending: ordered, nullsFirst: false })
    .order('pickup_at', { ascending: ordered, nullsFirst: false })
    .order('created_at', { ascending: false })
    .order('id')
    .range(page * pageSize, page * pageSize + size - 1);
  if (error) throw error;
  return { trips: data.map((row) => toTrip(row, account, today, reviewBefore)), total: count, pageSize };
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
    const actual = createHash('sha256')
      .update(['cm07-v1', user.id, id, email, phone].join('|'))
      .digest('hex');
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
  return { actor: user.id, account: { company_id: org.id, customer_id: id }, phone, customer };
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
    document: ['id'],
    rewards: ['page'],
    wallet: [],
    referrals: [],
    feedback: ['page', 'trip'],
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
  if (
    action === 'feedback' &&
    query.trip !== undefined &&
    (typeof query.trip !== 'string' || !uuid.test(query.trip) || page !== '0')
  )
    return invalid;
  if (action === 'document' && (typeof query.id !== 'string' || !uuid.test(query.id))) return invalid;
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
  if (action === 'document') {
    // Only the basename is returned. Storage still authenticates the download
    // with the customer's own session and applies its per-user folder policy.
    const doc = await read(
      db
        .from('customer_documents')
        .select('file_url,uploaded_by_auth_user_id')
        .eq('company_id', account.company_id)
        .eq('customer_id', account.customer_id)
        .eq('id', query.id)
        .is('deleted_at', null)
        .maybeSingle(),
    );
    if (!doc || (doc.uploaded_by_auth_user_id && doc.uploaded_by_auth_user_id !== owner.actor))
      return disabled;
    const [folder, file, ...rest] = String(doc.file_url).split('/');
    if (
      folder !== owner.actor ||
      rest.length ||
      !file ||
      !/^[a-z0-9_-]+\.(jpe?g|png|webp|heic|pdf)$/i.test(file)
    )
      return disabled;
    return ok({ file });
  }
  if (action === 'documents') {
    const docs = await read(
      db
        .from('customer_documents')
        .select('id,document_type,review_status,created_at,expires_on')
        .eq('company_id', account.company_id)
        .eq('customer_id', account.customer_id)
        .is('deleted_at', null)
        .order('created_at', { ascending: false })
        .limit(100),
    );
    return ok({
      documents: docs.map((d) => ({
        id: d.id,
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
  if (action === 'feedback') {
    const eligible = await trips(db, account, 'reviewable', Number(page), pageSize, query.trip);
    const refs = eligible.trips.map((t) => t.code?.toUpperCase()).filter(Boolean);
    // Limit reviews to verified contact details and bookings owned by this account.
    const rows =
      refs.length && phone
        ? await read(
            db
              .from('vehicle_reviews')
              .select('booking_ref,rating,comment,created_at')
              .in('booking_ref', refs)
              .in('phone', [phone, phone.replace(/^0/, '84'), phone.replace(/^0/, '+84')]),
          )
        : [];
    const items = eligible.trips.map((t) => {
      const review = rows.find((row) => row.booking_ref === t.code?.toUpperCase());
      return {
        ...t,
        key: t.id,
        locked: !t.code || !phone,
        feedback: review
          ? {
              rating: review.rating,
              criteria: [],
              comment: review.comment || '',
              at: review.created_at,
              version: 1,
            }
          : null,
      };
    });
    return ok({ items, total: eligible.total, pageSize, privateReviews: false });
  }
  if (action === 'referrals') {
    const referrals = (fields) =>
      db
        .from('referral_rewards')
        .select(fields)
        .eq('company_id', account.company_id)
        .eq('referrer_customer_id', account.customer_id);
    // Redemption covers all unused rewards, including those outside the recent activity list.
    // Returning guests create a lead only. Never include their contact or booking details.
    const [rewardsHistory, unused, returning] = await Promise.all([
      read(referrals('status,created_at').order('created_at', { ascending: false }).limit(20)),
      read(referrals('reward_value').eq('status', 'paid').is('used_at', null)),
      read(db.from('website_leads')
        .select('created_at')
        .eq('form_type', 'booking')
        .eq('pricing_snapshot->>referrer_company_id', account.company_id)
        .eq('pricing_snapshot->>referrer_customer_id', account.customer_id)
        .eq('pricing_snapshot->>referral_status', 'returning')
        .order('created_at', { ascending: false }).limit(20)),
    ]);
    const history = rewardsHistory
      .concat(returning.map(({ created_at }) => ({ status: 'returning', created_at })))
      .sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at))
      .slice(0, 20);
    const credit = unused.reduce((total, row) => total + Number(row.reward_value || 0), 0);
    return ok({ code: customer.referral_code, history, credit });
  }
  const [first, active, next, points, offers] = await Promise.all([
    trips(db, account, 'all'),
    trips(db, account, 'active', 0, 1),
    trips(db, account, 'upcoming', 0, 1),
    rewards(db, account, 0).catch(() => null),
    wallet(db, account, phone).catch(() => null),
  ]);
  const current = active.trips[0] || next.trips[0] || null;
  return ok({
    ...first,
    current,
    rewardPage: points,
    walletPage: offers,
    points: points?.balance ?? null,
    pointsError: !points,
    vouchers: offers ? offers.items.filter((i) => i.status === 'available').length : null,
    phone,
    name: customer.full_name || 'Khách Car Match',
    verified: false,
  });
}
