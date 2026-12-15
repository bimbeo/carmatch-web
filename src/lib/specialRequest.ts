import { airportLocalTime, normalizeAirportPhone } from '../data/airportTransfer.mjs';
import type { LeadPayload } from '../hooks/useLeads';

export const requestKinds = {
  largeGroup: 'Xe 8–9 chỗ tự lái',
  monthlyDriver: 'Xe kèm tài xế theo tháng',
  ownCar: 'Tài xế lái xe của khách',
};
export type RequestKind = keyof typeof requestKinds;

export function monthlyDistance(days: string, km: string) {
  const d = Number(days),
    distance = Number(km);
  if (
    !Number.isInteger(d) ||
    d < 1 ||
    d > 31 ||
    !Number.isInteger(distance) ||
    distance < 1 ||
    distance > 999
  )
    return null;
  return d * distance;
}

export function cargoEstimate(count: string, length: string, width: string, height: string, weight: string) {
  const n = Number(count);
  const [l, w, h, kg] = [length, width, height, weight].map(Number);
  if (
    !Number.isInteger(n) ||
    n < 1 ||
    n > 999 ||
    ![l, w, h, kg].every((v) => Number.isFinite(v) && v >= 0.1 && v <= 9999)
  )
    return null;
  const volume = (n * l * w * h) / 1_000_000;
  return { volume, kg: n * kg, floor: (n * l * w) / 10_000 };
}

export function requestLead(
  kind: RequestKind,
  data: FormData,
  now = new Date(),
): { error: string } | { payload: LeadPayload } {
  const get = (key: string) => String(data.get(key) ?? '').trim();
  const name = get('name'),
    phone = normalizeAirportPhone(get('phone'));
  const pickup = get('pickup'),
    destination = get('destination');
  const local = (date: string) => date.split('-').reverse().join('/');
  const at = airportLocalTime(get('date'), get('time'));
  if (!at || Date.parse(at) <= +now) return { error: 'Chọn ngày giờ bắt đầu trong tương lai.' };
  if (!pickup || !destination) return { error: 'Điền điểm nhận và nơi đến dự kiến.' };
  const service = requestKinds[kind];
  let duration = local(get('date')) + ' lúc ' + get('time');
  const info = [service, pickup + ' → ' + destination];
  if (kind === 'monthlyDriver') {
    const km = monthlyDistance(get('days'), get('km'));
    const term = Number(get('months'));
    if (!Number.isInteger(term) || term < 1 || term > 60) return { error: 'Nhập số tháng từ 1 đến 60.' };
    if (km === null) return { error: 'Kiểm tra số ngày dùng xe mỗi tháng và quãng đường mỗi ngày.' };
    if (!airportLocalTime(get('date'), get('end')) || get('end') <= get('time'))
      return { error: 'Chọn giờ kết thúc sau giờ đón trong ngày.' };
    duration = term + ' tháng từ ' + duration + ' đến ' + get('end') + ' mỗi ngày đi xe';
    info.push(get('days') + ' ngày/tháng × ' + get('km') + ' km/ngày, dự kiến ' + km + ' km/tháng.');
    if (get('invoice')) info.push('Cần hóa đơn công ty và báo giá tách VAT.');
  } else if (kind === 'largeGroup') {
    const end = airportLocalTime(get('returnDate'), get('end'));
    if (!end || Date.parse(end) <= Date.parse(at)) return { error: 'Giờ trả xe phải sau giờ nhận.' };
    duration += ' đến ' + local(get('returnDate')) + ' lúc ' + get('end');
    if (!/^\d{1,2}$/.test(get('bags'))) return { error: 'Nhập số vali lớn từ 0 đến 99.' };
    info.push(get('bags') + ' vali lớn. Kiểm tra số ghế khi dựng hàng cuối và giấy phép lái xe.');
  } else {
    if (!get('model') || !['Số tự động', 'Số sàn'].includes(get('gear')))
      return { error: 'Cho biết mẫu xe và hộp số của xe bạn.' };
    info.push('Xe của khách · ' + get('model') + ' · ' + get('gear'));
  }
  const people = Number(get('people'));
  if (
    kind !== 'ownCar' &&
    (!Number.isInteger(people) || people < 1 || people > (kind === 'largeGroup' ? 9 : 999))
  ) {
    return { error: 'Kiểm tra số người đi xe.' };
  }
  if (!phone || !name) return { error: 'Nhập tên và số điện thoại hợp lệ để Car Match liên hệ.' };
  const quantity =
    kind === 'ownCar' ? '1 tài xế' : people + (kind === 'largeGroup' ? ' người gồm lái xe' : ' hành khách');
  return {
    payload: {
      source: 'b2b',
      customer_type: 'travel_lead',
      form_type: 'driver_' + kind,
      name,
      phone,
      building: pickup,
      car_model: service,
      quantity,
      duration,
      note: [...info, duration, quantity, get('details')].filter(Boolean).join('\n'),
    },
  };
}
