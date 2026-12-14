import { airportLocalTime, normalizeAirportPhone } from '../data/airportTransfer.mjs';
import type { LeadPayload } from '../hooks/useLeads';
import type { RentalSchedule } from './rentalDuration.ts';

type BaseRent = { total: number; allowance: number | null };

export function compareTrips(
  rent: BaseRent,
  kmSurcharge: number,
  distance: string,
  expenses: string,
  driverTotal: string,
) {
  if (!/^\d{1,5}$/.test(distance) || !Number(distance) || !/^\d{1,9}$/.test(expenses)) return null;
  if (driverTotal !== '' && (!/^\d{1,9}$/.test(driverTotal) || !Number(driverTotal))) return null;
  const over = rent.allowance === null ? null : Math.max(0, Number(distance) - rent.allowance);
  const extra = over === null || (over > 0 && !(kmSurcharge > 0)) ? null : over * (kmSurcharge || 0);
  const total = rent.total + Number(expenses) + (extra ?? 0);
  return { extra, total, difference: driverTotal && extra !== null ? Number(driverTotal) - total : null };
}

function localHour(day: string, hour: number) {
  return airportLocalTime(day, String(hour).padStart(2, '0') + ':00');
}

export function driverWindow(range: RentalSchedule, now = new Date()) {
  const start = localHour(range.pickupDate, range.pickupHour);
  const end = localHour(range.returnDate, range.returnHour);
  if (!start || !end || Date.parse(start) <= +now || Date.parse(end) <= Date.parse(start)) return null;
  return start.slice(0, 16).replace('T', ' ') + ' – ' + end.slice(0, 16).replace('T', ' ') + ' (UTC+7)';
}

export function englishDriverRequest(
  range: RentalSchedule,
  data: FormData,
  now = new Date(),
): LeadPayload | null {
  const read = (key: string) => String(data.get(key) || '').trim();
  const duration = driverWindow(range, now);
  const phone = normalizeAirportPhone(read('phone'));
  const name = read('name'),
    pickup = read('pickup'),
    stops = read('stops');
  const count = read('passengers'),
    bags = read('bags');
  if (
    !duration ||
    !phone ||
    !name ||
    !pickup ||
    !stops ||
    !/^[1-9]\d?$/.test(count) ||
    !/^\d{1,2}$/.test(bags)
  )
    return null;
  return {
    source: 'b2b',
    customer_type: 'travel_lead',
    form_type: 'driver_day',
    name,
    phone,
    quantity: count + ' khách',
    duration,
    building: pickup,
    car_model: 'Xe có lái theo ngày',
    note: [
      '[English] Khách cần báo giá xe có lái cho lịch đi từ Hà Nội',
      'Khung thời gian dự kiến · ' + duration,
      'Điểm đón · ' + pickup,
      'Các ngày đi và điểm dừng · ' + stops,
      count + ' khách · ' + bags + ' vali lớn',
      'Xác nhận riêng từng ngày, giờ chờ, phí cầu đường, đỗ xe và phần vượt.',
    ].join('\n'),
  };
}
