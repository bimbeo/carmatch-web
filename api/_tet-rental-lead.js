import { createHash } from 'node:crypto';
import { TET_RENTAL_SOURCE, validateTetDates } from '../src/data/tetRentalDates.mjs';

const PICKUP_AREAS = {
  'trung-lan': 'Cầu Giấy',
  'times-city': 'Times City',
  'ocean-park': 'Ocean Park',
  manor: 'The Manor Central Park',
  delivery: 'Giao tận nơi',
  'noi-bai': 'Sân bay Nội Bài',
};
const HUBS = new Set(['trung-lan', 'times-city', 'ocean-park', 'manor']);
const TET_RENTAL_PATH = '/thue-xe-tu-lai-tet-ha-noi';
const DELIVERY_MODES = new Set(['self', 'delivery', 'airport']);
const FLEXIBILITY = { exact: 'Đúng lịch', one: '±1 ngày', two: '±2 ngày', consult: 'Linh hoạt, cần tư vấn' };
const UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'];
const text = (value, max = 180) => typeof value === 'string' ? value.trim().slice(0, max) : '';

export function buildTetRentalLead(payload, key, now = new Date()) {
  const request = payload.tet_rental;
  if (!request || typeof request !== 'object' || !key) return { error: 'Yêu cầu chưa đầy đủ.' };
  const { kind, pickup, pickupTime, returnDate, returnTime, area, passengers, mode, flex } = request;
  const dates = { pickup, pickupTime, returnDate, returnTime };
  const dateError = validateTetDates(dates, now);
  if (dateError) return { error: dateError };
  const name = text(payload.name, 120);
  const phone = text(payload.phone, 32).replace(/[\s().-]/g, '').replace(/^\+84/, '0');
  if (!name || !/^0\d{9}$/.test(phone)) return { error: 'Nhập họ tên và số điện thoại Việt Nam hợp lệ.' };
  if (!['quote', 'waitlist'].includes(kind) || !Number.isInteger(passengers) || passengers < 1 || passengers > 8
    || !DELIVERY_MODES.has(mode) || (mode === 'self' && !HUBS.has(area))
    || (mode === 'airport' && area !== 'noi-bai') || (mode === 'delivery' && area !== 'delivery')
    || !Object.hasOwn(FLEXIBILITY, flex)) return { error: 'Kiểm tra lại nhu cầu và phương án giao nhận.' };

  const slug = text(request.slug, 160);
  if ((slug && !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) || (kind === 'quote' && slug && passengers > 7)) {
    return { error: 'Chọn mẫu xe phù hợp hoặc nhờ Car Match tìm xe.' };
  }
  const pickupAddress = text(request.pickupAddress);
  const returnAddress = text(request.returnAddress);
  const flight = text(request.flight, 80);

  const utm = Object.fromEntries(UTM_KEYS.map((field) => [field, text(request.utm?.[field])]).filter(([, value]) => value));
  const details = {
    ...dates, area, passengers, mode, slug, flex, pickupAddress, returnAddress, flight,
    destination: text(request.destination),
    luggage: text(request.luggage),
    budget: kind === 'waitlist' ? text(request.budget, 80) : '',
    preference: text(request.preference),
    note: kind === 'waitlist' ? text(request.note, 600) : '',
  };
  const requestRef = 'TET-' + createHash('sha256')
    .update(JSON.stringify([key, phone, name, kind, details]))
    .digest('hex').slice(0, 16).toUpperCase();
  const kindLabel = kind === 'quote' ? 'Yêu cầu báo giá Tết' : 'Nhờ tìm xe Tết';
  const duration = `${pickup} ${pickupTime} → ${returnDate} ${returnTime}`;

  return {
    dates, kind, slug, passengers, requestRef,
    insert: {
      source: 'b2b',
      form_type: kind === 'quote' ? 'tet_rental_quote' : 'tet_rental_waitlist',
      customer_type: 'personal',
      booking_ref: requestRef,
      status: 'new',
      name, phone, duration,
      quantity: passengers === 8 ? '8+ người' : `${passengers} người`,
      car_slug: slug || null,
      car_model: details.preference || slug || null,
      building: pickupAddress || PICKUP_AREAS[area],
      attribution: { source: TET_RENTAL_SOURCE, landing_page: TET_RENTAL_PATH, traffic_campaign: utm.utm_campaign || TET_RENTAL_SOURCE, utm },
      note: [
        `[Tết 2027 · ${TET_RENTAL_SOURCE}] ${kindLabel}`,
        `Lịch (giờ Việt Nam): ${duration}`,
        `Phương án nhận xe: ${mode === "self" ? "Tự nhận tại " : ""}${PICKUP_AREAS[area]}`,
        pickupAddress && `Điểm nhận: ${pickupAddress}`,
        returnAddress && `Điểm trả: ${returnAddress}`,
        flight && `Chuyến bay: ${flight}`,
        details.destination && `Điểm đến: ${details.destination}`,
        details.luggage && `Hành lý: ${details.luggage}`,
        kind === 'waitlist' && `Lịch linh hoạt: ${FLEXIBILITY[flex]}`,
        details.budget && `Ngân sách: ${details.budget}`,
        details.note && `Nhu cầu thêm: ${details.note}`,
        Object.keys(utm).length && `UTM: ${new URLSearchParams(utm)}`,
      ].filter(Boolean).join('\n'),
    },
  };
}
