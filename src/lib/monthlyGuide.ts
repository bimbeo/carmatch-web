import { RENTAL_MONTH_OPTIONS } from '../data/monthlyTerms.mjs';

const questions = {
  term: 'Xin ghi rõ lịch thanh toán, đơn giá khi gia hạn và điều kiện đổi xe.',
  project: 'Xin kiểm tra tuyến đi, từng người lái và phương án trả xe theo giai đoạn.',
  rfq: 'Xin báo giá tách tiền thuê, VAT, cọc, phí vượt km và phương án xe thay thế. Vui lòng ghi hạn hiệu lực.',
  change: 'Xin xác nhận thời hạn báo trước, chi phí đổi hoặc trả sớm và cách đối soát cọc.',
  invoice: 'Cần hóa đơn công ty. Xin tách tiền thuê, thuế từng kỳ, cọc và chứng từ của các khoản thu hộ.',
};

export function monthlyToday(now = new Date()) {
  return new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Ho_Chi_Minh' }).format(now);
}

export function shiftDay(day: string, days: number) {
  const dt = new Date(day + 'T00:00:00Z');
  if (!/^20\d\d-\d\d-\d\d$/.test(day) || !Number.isFinite(+dt) || dt.toISOString().slice(0,10) !== day) return '';
  dt.setUTCDate(dt.getUTCDate() + days);
  return dt.toISOString().slice(0,10);
}

export function dateLabel(day: string) {
  return day.split('-').reverse().join('/');
}

// Read a fixed set of choices. Do not pass free text, contract amounts or customer details in URLs.
export function monthlyRequest(params: URLSearchParams, now = new Date()) {
  const keys = ['intent', 'start', 'vehicle', 'months', 'units', 'audience', 'km', 'drivers'];
  if (params.get('guide') !== 'monthly' || params.getAll('guide').length !== 1 ||
    keys.some(key => params.getAll(key).length !== 1)) return null;
  const { intent, start, vehicle, audience } = Object.fromEntries(params);
  const number = (key: string) => {
    const value = params.get(key) || '';
    return /^[1-9]\d{0,4}$/.test(value) ? Number(value) : NaN;
  };
  const units = number('units'), months = number('months'), km = number('km'), drivers = number('drivers');
  if (!Object.prototype.hasOwnProperty.call(questions, intent) || !/^[a-z0-9-]{1,90}$/.test(vehicle) ||
    !shiftDay(start, 0) || start < monthlyToday(now) || !RENTAL_MONTH_OPTIONS.includes(months) ||
    !(units <= 50 && drivers <= 99 && km <= 50000) ||
    (audience !== 'personal' && audience !== 'business') || (audience === 'personal' && units !== 1)) return null;
  const notes = [
    `Nhận xe dự kiến ngày ${dateLabel(start)}.`,
    ...(intent === 'project' || intent === 'rfq'
      ? [`Dự kiến ${km.toLocaleString('vi-VN')} km/xe mỗi 30 ngày, ${drivers} người lái/xe.`]
      : []),
    questions[intent as keyof typeof questions],
  ].join(' ');
  return { vehicle, intent, start, units, months, km, drivers, business: audience === 'business', notes };
}

export function monthlyBudget(price: number, units: number, months: number) {
  if (!Number.isSafeInteger(price) || price <= 0 || !Number.isInteger(units) || units < 1 || units > 50 ||
    !RENTAL_MONTH_OPTIONS.includes(months) || !Number.isSafeInteger(price * units * months)) return null;
  return { perPeriod: units * price, total: units * price * months };
}
