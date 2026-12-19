import { localDay } from './_account07-status.js';
import { bookingReviewSlug, reviewPageSlugs } from './_review-vehicles.js';
import { createClient } from '@supabase/supabase-js';
import { applyCors, isPreflightAllowed, rateLimit } from './_security.js';

const SUPABASE_URL = process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL || '';
const SUPABASE_ANON_KEY = process.env.VITE_SUPABASE_ANON_KEY || '';
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || SUPABASE_ANON_KEY;

export default async function handler(req, res) {
  applyCors(req, res, { methods: 'GET,POST,OPTIONS' });
  if (req.method === 'OPTIONS') return isPreflightAllowed(req) ? res.status(204).end() : res.status(403).end();

  if (req.method === 'GET' && !rateLimit(req, res, { id: 'reviews:get', windowMs: 60_000, max: 120 })) return;
  if (req.method === 'POST' && !rateLimit(req, res, { id: 'reviews:post', windowMs: 30 * 60_000, max: 6 })) return;
  if (req.method === 'GET') return handleGet(req, res);
  if (req.method === 'POST') return handlePost(req, res);
  return res.status(405).json({ error: 'Method not allowed' });
}

async function handleGet(req, res) {
  const { slug, booking_ref, scope } = req.query;

  // Check if a specific booking already has a review
  if (booking_ref && typeof booking_ref === 'string') {
    if (!SUPABASE_URL || !SUPABASE_SERVICE_KEY) return res.status(200).json({ reviewed: false });
    try {
      const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY, {
        auth: { persistSession: false, autoRefreshToken: false },
      });
      const { data } = await supabase
        .from('vehicle_reviews')
        .select('id, status, rating, comment, reviewer_name')
        .eq('booking_ref', booking_ref.trim().toUpperCase())
        .maybeSingle();
      return res.status(200).json({
        reviewed: !!data,
        status: data?.status ?? null,
        rating: data?.rating ?? null,
        comment: data?.comment ?? null,
        reviewer_name: data?.reviewer_name ?? null,
      });
    } catch {
      return res.status(200).json({ reviewed: false });
    }
  }

  if (!SUPABASE_URL || !SUPABASE_SERVICE_KEY) {
    res.setHeader('Cache-Control', 's-maxage=60');
    return res.status(200).json([]);
  }

  try {
    const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    if (scope === 'homepage') {
      const { data, error } = await supabase
        .from('vehicle_reviews')
        .select('reviewer_name, rating, comment, trip_date, created_at')
        .eq('status', 'approved')
        .not('comment', 'is', null)
        .order('created_at', { ascending: false })
        .limit(6);

      if (error) {
        console.error('[reviews:GET:homepage] Supabase error:', error.message);
        return res.status(500).json({ error: 'Không tải được đánh giá' });
      }

      res.setHeader('Cache-Control', 's-maxage=300, stale-while-revalidate=600');
      return res.status(200).json(data || []);
    }

    if (typeof slug !== 'string' || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
      return res.status(400).json({ error: 'Invalid slug' });
    }

    const { data: fleet, error: fleetError } = await supabase
      .from('vehicles')
      .select('seo_slug,seo_slug_aliases')
      .eq('published', true);
    if (fleetError) console.error('[reviews:GET] Alias lookup failed', fleetError.code);
    const slugs = reviewPageSlugs(slug, fleet || []);

    const { data, error } = await supabase
      .from('vehicle_reviews')
      .select('reviewer_name, rating, comment, trip_date, created_at')
      .in('car_slug', slugs)
      .eq('status', 'approved')
      .order('created_at', { ascending: false })
      .limit(10);

    if (error) {
      console.error('[reviews:GET] Supabase error:', error.message);
      return res.status(500).json({ error: 'Không tải được đánh giá' });
    }

    res.setHeader('Cache-Control', 's-maxage=60');
    return res.status(200).json(data || []);
  } catch (err) {
    console.error('[reviews:GET] Error:', err?.message);
    return res.status(500).json({ error: 'Không tải được đánh giá' });
  }
}

async function handlePost(req, res) {
  const { booking_ref, phone, rating, comment, reviewer_name } = req.body || {};

  if (!booking_ref || !phone || !rating || !reviewer_name) {
    return res.status(400).json({ error: 'Thiếu thông tin bắt buộc' });
  }
  const ratingNum = Number(rating);
  if (!Number.isInteger(ratingNum) || ratingNum < 1 || ratingNum > 5) {
    return res.status(400).json({ error: 'Rating phải từ 1-5 sao' });
  }
  if (reviewer_name.trim().length < 2) {
    return res.status(400).json({ error: 'Tên không hợp lệ' });
  }
  if (comment && comment.length > 1000) {
    return res.status(400).json({ error: 'Nhận xét tối đa 1000 ký tự' });
  }

  if (!SUPABASE_URL || !SUPABASE_SERVICE_KEY) {
    return res.status(500).json({ error: 'Service unavailable' });
  }

  const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const refClean = String(booking_ref).trim().toUpperCase();
  const phoneClean = String(phone).trim().replace(/\s/g, '');
  const normalized = phoneClean.startsWith('0') ? '84' + phoneClean.slice(1) : phoneClean;
  const today = localDay();

  let carSlug = null;
  let tripDate = null;
  let rewardCustomerId = null;
  let rewardCompanyId = null;

  if (refClean.startsWith('CRM-')) {
    // CRM booking — verify in bookings table
    const { data: crm } = await supabase
      .from('bookings')
      .select('id, return_date, status, customer_id, company_id, requested_vehicle_text')
      .eq('booking_code', refClean)
      .maybeSingle();

    if (!crm || ['cancelled', 'rejected', 'draft'].includes(crm.status)) {
      return res.status(404).json({ error: 'Không tìm thấy chuyến đi với mã này' });
    }

    // Verify phone belongs to the customer
    const { data: cust } = await supabase
      .from('customers')
      .select('id, company_id')
      .eq('id', crm.customer_id)
      .or(`phone.eq.${phoneClean},phone.eq.${normalized},normalized_phone.eq.${normalized}`)
      .maybeSingle();

    if (!cust) {
      return res.status(403).json({ error: 'Số điện thoại không khớp với chuyến đi' });
    }

    if (!crm.return_date || crm.return_date >= today) {
      return res.status(400).json({ error: 'Chuyến đi chưa kết thúc — hãy quay lại sau khi trả xe' });
    }

    if (crm.company_id && crm.company_id === cust.company_id) {
      carSlug = await bookingReviewSlug(supabase, crm);
    }
    tripDate = crm.return_date;
    rewardCustomerId = cust.id;
    rewardCompanyId = cust.company_id ?? null;
  } else {
    // Website lead — verify in website_leads table
    const { data: lead } = await supabase
      .from('website_leads')
      .select('booking_ref, phone, car_slug, duration')
      .eq('booking_ref', refClean)
      .maybeSingle();

    if (!lead) {
      return res.status(404).json({ error: 'Không tìm thấy đơn đặt xe với mã này' });
    }

    const leadPhone = String(lead.phone || '').trim().replace(/\s/g, '');
    if (leadPhone !== phoneClean) {
      return res.status(403).json({ error: 'Số điện thoại không khớp với đơn đặt xe' });
    }

    if (lead.duration) {
      const returnPart = lead.duration.split(' → ')[1]?.trim().split(' ')[0];
      if (returnPart && returnPart > today) {
        return res.status(400).json({ error: 'Chuyến đi chưa kết thúc — hãy quay lại sau khi trả xe' });
      }
      tripDate = returnPart || null;
    }

    carSlug = lead.car_slug || null;
  }

  // Check duplicate
  const { data: existing } = await supabase
    .from('vehicle_reviews')
    .select('id')
    .eq('booking_ref', refClean)
    .maybeSingle();

  if (existing) {
    return res.status(409).json({ error: 'Bạn đã đánh giá chuyến đi này rồi' });
  }

  const { error: insertErr } = await supabase.from('vehicle_reviews').insert({
    car_slug: carSlug,
    booking_ref: refClean,
    phone: phoneClean,
    reviewer_name: reviewer_name.trim(),
    rating: ratingNum,
    comment: comment?.trim() || null,
    trip_date: tripDate,
    status: 'pending',
  });

  if (insertErr) {
    if (insertErr.code === '23505') {
      return res.status(409).json({ error: 'Bạn đã đánh giá chuyến đi này rồi' });
    }
    console.error('[reviews:POST] insert error:', insertErr.message);
    return res.status(500).json({ error: 'Lỗi gửi đánh giá, thử lại sau' });
  }

  // Award loyalty points for CRM customers
  let pointsEarned = 0;
  if (rewardCustomerId) {
    try {
      const { data: ps } = await supabase
        .from('points_settings')
        .select('enabled, review_points')
        .limit(1)
        .maybeSingle();

      if (ps?.enabled && ps.review_points > 0) {
        const { error: ledgerErr } = await supabase.from('customer_points_ledger').insert({
          customer_id: rewardCustomerId,
          company_id: rewardCompanyId,
          points: ps.review_points,
          type: 'review',
          description: `Điểm thưởng đánh giá chuyến đi ${refClean}`,
        });
        if (!ledgerErr) pointsEarned = ps.review_points;
      }
    } catch {
      // Points awarding is non-critical — review still succeeds
    }
  }

  return res.status(201).json({ success: true, message: 'Cảm ơn! Đánh giá của bạn đang chờ kiểm duyệt.', points_earned: pointsEarned });
}
