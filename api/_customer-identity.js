import { createHash } from 'node:crypto';

// Private, server-only allowlist. An empty list performs no Auth or database calls.
export const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
// A bare UUID needs a CRM email match or a completed OTP link. An explicit
// pilot binding always constrains the customer, Google email and phone.
export function pilotMembers(raw) {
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

export function identityBinding(actor, customer, email, phone) {
  return createHash('sha256').update(['cm07-v1', actor, customer, email, phone].join('|')).digest('hex');
}

export function matchesBinding(binding, actor, customer, email, phone) {
  return binding === identityBinding(actor, customer, email, phone);
}

// Use only a server-authenticated Auth user. These checks never enroll anyone in the pilot.
const local = value => String(value || '').replace(/^\+?84/, '0');
export function verifiedPhone(user, phone) {
  return Boolean(user?.phone_confirmed_at && user.phone && local(user.phone) === phone);
}

export function googleEmail(user) {
  const email = user?.email?.trim().toLowerCase();
  return email && user.email_confirmed_at && user.identities?.some(identity =>
    identity.provider === 'google' && identity.identity_data?.email_verified === true &&
    identity.identity_data.email?.trim().toLowerCase() === email,
  ) ? email : null;
}

async function read(query) {
  const { data, error } = await query;
  if (error) throw error;
  return data;
}

// Independent of the account UI pilot. Never trust an auto-confirmed number as SMS proof.
function otpMember(actor) {
  // Vercel production must never initiate a trial SMS, even with a copied allowlist.
  if (process.env.VERCEL_ENV === 'production') return false;
  const actors = (process.env.CM_ACCOUNT_PHONE_OTP_USERS || '').split(',').map(v => v.trim());
  return actors.every(v => uuid.test(v)) && actors.includes(actor);
}

// Select the rollout only from the authenticated server record. Continue validating
// earlier OTP links even after enrollment closes or the pilot membership changes.
export function usesPhoneVerification(user) {
  return Boolean(user?.app_metadata?.customer_phone_verified_at || user?.app_metadata?.customer_identity_binding) ||
    pilotMembers(process.env.CM_ACCOUNT_07_PILOT || '').has(user?.id) || otpMember(user?.id);
}

async function smsAvailable(actor) {
  if (!otpMember(actor)) return false;
  const url = process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL;
  const apikey = process.env.VITE_SUPABASE_ANON_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !apikey) return false;
  const response = await fetch(new URL('/auth/v1/settings', url), {
    method: 'GET', headers: { apikey }, redirect: 'error', signal: AbortSignal.timeout(4000),
  });
  if (!response.ok) throw new Error('Auth settings unavailable');
  const settings = await response.json();
  return settings?.external?.phone === true && settings.phone_autoconfirm === false;
}

// New OTP links require both the Auth proof and the original CRM record on every read.
export function currentPhoneLink(user, phone, link) {
  const proof = user.app_metadata?.customer_phone_verified_at;
  if (!proof) return true;
  const timestamp = Date.parse(proof);
  return verifiedPhone(user, phone) && Number.isFinite(timestamp) &&
    timestamp === Date.parse(user.phone_confirmed_at) && timestamp === Date.parse(link?.phone_verified_at);
}

export async function recordPhoneLink(db, user, customer) {
  const owner = { auth_user_id: user.id, customer_id: customer.id, company_id: customer.company_id };
  const proof = { phone_verified_at: user.phone_confirmed_at, email_verified_at: user.email_confirmed_at };
  // Unique keys guard both directions. A retry may refresh proof but must never move either owner.
  const { error } = await db.from('customer_accounts').insert({ ...owner, ...proof });
  if (!error) return true;
  if (error.code !== '23505') throw error;
  const existing = await read(db.from('customer_accounts').update(proof)
    .match(owner).select('auth_user_id').maybeSingle());
  return existing?.auth_user_id === user.id;
}

// Legacy RPCs look up a customer by phone, so reject ambiguous rows even across companies.
export async function customerAccess(db, user, phone, linking = false) {
  if (!user?.id || !/^0[35789]\d{8}$/.test(phone)) return null;
  const meta = user.app_metadata;
  if (!linking && (local(meta?.customer_phone) !== phone || !meta?.customer_id)) return null;
  const intl = '84' + phone.slice(1);
  const phones = '(' + [phone, intl, '+' + intl].join(',') + ')';
  const matches = await read(db.from('customers')
    .select('id,company_id,status,phone,normalized_phone,email,source_channel,full_name,loyalty_tier,referral_code,first_seen_at,last_rental_at')
    .or('phone.in.' + phones + ',normalized_phone.in.' + phones).limit(2));
  if (matches.length > 1) return null;
  const customer = matches[0];
  if (!customer && (!linking || meta?.customer_id)) return null;
  if (customer && (customer.status !== 'active' || local(customer.phone) !== phone ||
      local(customer.normalized_phone) !== phone || (meta?.customer_id && meta.customer_id !== customer.id))) return null;

  const company = await read(db.from('companies').select('id').eq('code', 'carmatch').single());
  if (customer && customer.company_id !== company.id) return null;
  const links = await read(db.from('customer_accounts').select('auth_user_id,customer_id,company_id,phone_verified_at,email_verified_at')
    .or('auth_user_id.eq.' + user.id + (customer ? ',customer_id.eq.' + customer.id : '')).limit(2));
  if (links.length > 1 || links.some(link => link.auth_user_id !== user.id ||
      link.company_id !== company.id || link.customer_id !== customer?.id)) return null;

  const email = googleEmail(user);
  if (!email || (meta?.customer_phone && local(meta.customer_phone) !== phone)) return null;
  const crmEmail = customer?.email?.trim().toLowerCase();
  if (crmEmail && crmEmail !== email) return null;
  const binding = pilotMembers(process.env.CM_ACCOUNT_07_PILOT || '').get(user.id);
  if (binding && (!customer || !matchesBinding(binding, user.id, customer.id, email, phone))) return null;
  if (meta?.customer_phone_verified_at || meta?.customer_identity_binding) {
    if (!customer || !meta.customer_phone_verified_at || meta.customer_id !== customer.id ||
        local(meta.customer_phone) !== phone || !currentPhoneLink(user, phone, links[0])) return null;
    // Don't write a Google address into an old CRM record. Pin the verified
    // account instead and reject stale proof even when SMS enrollment is closed.
    if (meta.customer_identity_binding &&
        !matchesBinding(meta.customer_identity_binding, user.id, customer.id, email, phone)) return null;
    if (!crmEmail && (!meta.customer_identity_binding ||
        Date.parse(links[0]?.email_verified_at) !== Date.parse(user.email_confirmed_at))) return null;
    return { customer };
  }
  const firstOtpLink = linking && !meta?.customer_id && otpMember(user.id);
  // Self-entered contact details alone cannot establish ownership of a rental history.
  if (!firstOtpLink && customer && crmEmail && (customer.source_channel !== 'website_account' || links.length === 1))
    return { customer };
  if (customer && !crmEmail && meta?.customer_id === customer.id && local(meta.customer_phone) === phone &&
      binding) return { customer };

  // Never turn first-time enrollment into a phone replacement or a profile transfer.
  if (user.phone && local(user.phone) !== phone) return null;
  const confirmed = verifiedPhone(user, phone);
  if (!linking || !await smsAvailable(user.id)) return null;
  if (!confirmed) return { needsOtp: true };
  return customer ? { customer, recordProof: linking } : { create: true, recordProof: true };
}
