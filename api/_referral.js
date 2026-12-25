function phoneVariants(phone) {
  const international = '84' + phone.slice(1);
  return [phone, international, '+' + international];
}

// Only trust the company and identity resolved on the server, never the submitted name or ID.
export async function resolveReferral(db, companyId, rawCode, rawPhone) {
  const code = String(rawCode || '').trim().toUpperCase();
  if (!companyId || !/^[A-Z0-9_-]{3,32}$/.test(code)) return null;
  const { data: inviter, error } = await db.from('customers')
    .select('id,full_name,referral_code,phone,normalized_phone')
    .eq('company_id', companyId).eq('status', 'active').eq('referral_code', code).maybeSingle();
  if (error) throw error;
  if (!inviter) return null;

  const local = value => String(value || '').replace(/\D/g, '').replace(/^84(?=\d{9}$)/, '0');
  const phone = local(rawPhone);
  if (!/^0[3-9]\d{8}$/.test(phone)) return { code, eligible: false, needsPhone: true };
  if ([inviter.phone, inviter.normalized_phone].some(value => local(value) === phone)) {
    return { code, eligible: false };
  }
  const variants = phoneVariants(phone);
  const { data: existing, error: lookupError } = await db.from('customers').select('id')
    .eq('company_id', companyId)
    .or(variants.flatMap(value => ['phone.eq.' + value, 'normalized_phone.eq.' + value]).join(','))
    .limit(1);
  if (lookupError) throw lookupError;
  // Existing guests can be attributed to an invitation, but never discounted or rewarded.
  return { code, eligible: existing.length === 0, id: inviter.id, name: inviter.full_name };
}

export function referralDiscount(total) {
  return Math.min(Math.max(0, Number(process.env.REFERRAL_DISCOUNT_AMOUNT || 50000)), total);
}

// A renter can send several requests before staff create their customer profile.
// Keep attribution on each lead but reserve a pending reward only for the first one.
export async function recordPendingReferral(db, companyId, referral, leadId, bookingRef, phone) {
  if (!referral?.eligible || !referral.id) return;
  const { data: first, error } = await db.from('website_leads').select('id')
    .eq('form_type', 'booking').in('phone', phoneVariants(phone))
    .not('pricing_snapshot->>referrer_customer_id', 'is', null)
    .order('created_at').order('id').limit(1).maybeSingle();
  if (error || !first) {
    console.error('[bookings] Referral history unavailable', bookingRef, error?.code);
    return;
  }
  if (first.id !== leadId) return;
  const { error: rewardError } = await db.from('referral_rewards').insert({
    company_id: companyId,
    referrer_customer_id: referral.id,
    referred_customer_id: null,
    status: 'pending',
    reward_type: 'discount',
    reward_value: Number(process.env.REFERRAL_REWARD_AMOUNT || process.env.REFERRAL_DISCOUNT_AMOUNT || 100000),
    reward_note: 'Website booking ' + bookingRef,
  });
  if (rewardError) console.error('[bookings] Pending referral failed', bookingRef, rewardError.code);
}
