import { reviewPageSlugs } from './_review-vehicles.js';

export function localDay(time = Date.now()) {
  return new Date(time + 7 * 3600000).toISOString().slice(0, 10);
}
function plain(value) {
  return String(value ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .trim();
}

// The free-text CRM review note can contain private staff information.
export function documentHint(note) {
  const s = plain(note);
  if (/sai mat|nham mat|thieu mat/.test(s))
    return 'Ảnh chưa đúng mặt cần xác minh. Hãy chụp lại đúng mặt ghi ở trên.';
  if (/mat goc|thieu goc|cat goc|mat canh|bi cat/.test(s))
    return 'Ảnh bị cắt. Chụp lại để thấy đủ bốn góc giấy tờ.';
  if (/bi loa|choi sang|phan chieu|bi bong/.test(s))
    return 'Ảnh bị lóa. Tắt đèn flash và chụp lại ở nơi đủ sáng.';
  if (/\bmo\b|nhoe|khong ro|kho doc|khong doc/.test(s))
    return 'Thông tin trên ảnh chưa rõ. Chụp lại gần hơn và lấy nét vào phần chữ.';
  if (/het han/.test(s)) return 'Giấy tờ đã hết hạn. Hãy thay bằng giấy tờ còn hiệu lực.';
  if (/sai giay to|nham giay to/.test(s)) return 'Ảnh chưa đúng loại giấy tờ. Vui lòng kiểm tra và tải lại.';
  return 'Car Match chưa xác minh được ảnh này. Liên hệ hỗ trợ để biết mục cần sửa.';
}

export function validFilters({ q, from, to }) {
  if (q !== undefined && (typeof q !== 'string' || q.length > 100)) return false;
  for (const day of [from, to]) {
    if (day === undefined) continue;
    if (
      typeof day !== 'string' ||
      !/^\d{4}-\d\d-\d\d$/.test(day) ||
      !Number.isFinite(Date.parse(day)) ||
      new Date(day).toISOString().slice(0, 10) !== day
    )
      return false;
  }
  return !from || !to || from <= to;
}

export function matchesTrip(t, { q, from, to }) {
  const day = t.start && (t.start.length === 10 ? t.start : localDay(Date.parse(t.start)));
  if ((from && (!day || day < from)) || (to && (!day || day > to))) return false;
  return !q || plain([t.code, t.webCode, t.vehicle, t.pickup, t.dropoff].join(' ')).includes(plain(q));
}

// Only link to a live listing whose public review feed includes this review.
export async function visibleReviews(db, rows) {
  const result = new Map();
  const candidates = rows.filter((r) => r.status === 'approved' && r.id && r.car_slug);
  if (!candidates.length) return result;
  const { data: fleet, error } = await db
    .from('vehicles')
    .select('seo_slug,seo_slug_aliases')
    .eq('published', true);
  if (error || !fleet) return result;
  const pages = new Map();
  for (const slug of new Set(fleet.map((v) => v.seo_slug))) {
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug || '')) continue;
    const slugs = reviewPageSlugs(slug, fleet);
    if (candidates.some((c) => slugs.includes(c.car_slug))) pages.set(slug, slugs);
  }
  await Promise.all(
    [...pages].map(async ([slug, slugs]) => {
      const { data, error } = await db
        .from('vehicle_reviews')
        .select('id')
        .in('car_slug', slugs)
        .eq('status', 'approved')
        .order('created_at', { ascending: false })
        .limit(10);
      if (!error)
        for (const row of candidates) {
          if (slugs.includes(row.car_slug) && data?.some((r) => r.id === row.id)) result.set(row.id, slug);
        }
    }),
  );
  return result;
}
