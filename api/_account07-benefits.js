// Read only. Neither opening a wallet nor selecting a code consumes it.
const normalize = (phone) => String(phone || '').replace(/^\+?84/, '0');
const variants = (phone) => [phone, '84' + phone.slice(1), '+84' + phone.slice(1)];
const booked = [
  'pending_deposit',
  'confirmed',
  'assigned',
  'pickup_due',
  'running',
  'return_due',
  'completed',
];
const pageSize = 6;
const owned = (query, account) =>
  query.eq('company_id', account.company_id).eq('customer_id', account.customer_id);
async function read(query) {
  const { data, error } = await query;
  if (error) throw error;
  return data;
}
// PostgREST may cap a response. Never silently return a partial balance or use history.
async function pages(query, consume) {
  let offset = 0,
    total;
  do {
    const { data, count, error } = await query().range(offset, offset + 499);
    if (error) throw error;
    if (!Number.isSafeInteger(count) || (offset && count !== total) || (!data.length && count > offset))
      throw Error('Incomplete rewards data');
    total = count;
    data.forEach((row, i) => consume(row, offset + i));
    offset += data.length;
  } while (offset < total);
  return total;
}

export async function rewards(db, account, page) {
  const settings = await read(
    db
      .from('points_settings')
      .select('enabled,redeem_points,redeem_value,points_per_10k')
      .eq('company_id', account.company_id)
      .maybeSingle(),
  );
  if (!settings?.enabled) return { balance: null };
  let balance = 0;
  await pages(
    () => owned(db.from('customer_points_ledger').select('points', { count: 'exact' }), account).order('id'),
    (row) => {
      balance += Number(row.points);
    },
  );
  if (!Number.isSafeInteger(balance)) throw Error('Invalid balance');
  if (page === undefined) return { balance };
  const {
    data: history,
    error,
    count: total,
  } = await owned(
    db
      .from('customer_points_ledger')
      .select('id,points,type,description,created_at,booking_notion_id', { count: 'exact' }),
    account,
  )
    .order('created_at', { ascending: false, nullsFirst: false })
    .order('id')
    .range(page * pageSize, (page + 1) * pageSize - 1);
  if (error || !Number.isSafeInteger(total)) throw Error('Unavailable history');
  const refs = [
    ...new Set(history.map((row) => row.booking_notion_id).filter((v) => /^[\w-]{1,80}$/.test(v || ''))),
  ];
  const codes = new Map();
  if (refs.length) {
    const trips = await read(
      owned(
        db
          .from('bookings')
          .select('booking_code,ref:external_refs->>notion_page_id,main:external_refs->>notion_main_page_id'),
        account,
      ).or(
        'booking_code.in.(' +
          refs +
          '),external_refs->>notion_main_page_id.in.(' +
          refs +
          '),external_refs->>notion_page_id.in.(' +
          refs +
          ')',
      ),
    );
    for (const trip of trips)
      if (trip.booking_code) {
        codes.set(trip.booking_code, trip.booking_code);
        if (trip.main) codes.set(trip.main, trip.booking_code);
        if (trip.ref) codes.set(trip.ref, trip.booking_code);
      }
  }
  const block = Number(settings.redeem_points);
  const value = Number(settings.redeem_value);
  const rate = Number(settings.points_per_10k);
  const exchange = Number.isSafeInteger(block) && block > 0 && value > 0 ? { block, value } : null;
  return {
    balance,
    available: exchange ? Math.floor(Math.max(0, balance) / block) * block : null,
    exchange,
    rate: rate > 0 ? rate : null,
    total,
    pageSize,
    history: history.map(({ id, points, type, description, created_at, booking_notion_id }) => ({
      id,
      points,
      type,
      description,
      at: created_at,
      booking: codes.get(booking_notion_id) || null,
    })),
  };
}

async function uses(db, account, phone) {
  const used = new Map();
  const load = (byPhone) =>
    pages(
      () => {
        let q = db
          .from('promo_code_uses')
          .select('promo_code_id,used_at', { count: 'exact' })
          .eq('company_id', account.company_id)
          .eq('code_type', 'promo');
        q = byPhone
          ? q.is('customer_id', null).in('customer_phone', variants(phone))
          : q.eq('customer_id', account.customer_id);
        return q.order('used_at', { ascending: false }).order('id');
      },
      (row) => {
        const last = used.get(row.promo_code_id);
        if (!last || Date.parse(last) < Date.parse(row.used_at)) used.set(row.promo_code_id, row.used_at);
      },
    );
  await Promise.all([load(false), phone && load(true)]);
  return used;
}

export async function wallet(db, account, phone) {
  // promo_codes has no tenant column. Only the Car Match site owns this catalogue.
  const company = await read(db.from('companies').select('id').eq('code', 'carmatch').single());
  if (company.id !== account.company_id) throw Error('ownership');
  const fields =
    'id,code,description,discount_type,discount_value,max_discount,min_order,uses_limit,uses_count,expires_at,active,secret_only,phone_restriction,first_time_only,weekends_only';
  const promos = [];
  const load = (personal) =>
    pages(
      () => {
        const q = db
          .from('promo_codes')
          .select(fields, { count: 'exact' })
          .order('expires_at', { nullsFirst: false })
          .order('id');
        return personal
          ? q.in('phone_restriction', variants(phone))
          : q.is('phone_restriction', null).eq('secret_only', false);
      },
      (row) => promos.push(row),
    );
  const [used] = await Promise.all([uses(db, account, phone), load(false), phone && load(true)]);
  const returning =
    promos.some((p) => p.first_time_only) &&
    (await read(owned(db.from('bookings').select('id'), account).in('status', booked).limit(1))).length > 0;
  const items = [];
  const now = Date.now();
  for (const p of promos) {
    const personal = !!p.phone_restriction;
    if (personal ? !phone || normalize(p.phone_restriction) !== phone : p.secret_only) continue;
    const redeemed = used.get(p.id);
    const expired = p.expires_at && Date.parse(p.expires_at) <= now;
    if (
      !redeemed &&
      (!p.active ||
        p.discount_value <= 0 ||
        (p.first_time_only && returning) ||
        (!expired &&
          ((p.uses_limit != null && p.uses_count >= p.uses_limit) || (personal && p.uses_count > 0))))
    )
      continue;
    items.push({
      code: p.code,
      title: personal && /^(PTS|REF)-/i.test(p.code) ? 'Ưu đãi thành viên' : p.description,
      status: redeemed ? 'used' : expired ? 'expired' : 'available',
      usedAt: redeemed,
      personal,
      type: p.discount_type,
      value: p.discount_value,
      cap: p.max_discount,
      minimum: p.min_order,
      end: p.expires_at,
      first: p.first_time_only,
      weekend: p.weekends_only,
    });
  }
  return {
    items: items.sort(
      (a, b) =>
        Number(b.personal) - Number(a.personal) || (Date.parse(b.usedAt) || 0) - (Date.parse(a.usedAt) || 0),
    ),
  };
}
