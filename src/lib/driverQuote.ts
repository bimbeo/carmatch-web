import { AIRPORT_INTERCITY_AREAS, AIRPORT_PATH, airportLoadFromQuery, airportLocalTime, airportScheduleFromQuery } from '../data/airportTransfer.mjs';

export function intercityQuoteLink(route: keyof typeof AIRPORT_INTERCITY_AREAS, data: FormData, now = new Date()) {
  const params = new URLSearchParams({ guide: 'airport', load: 'luggage' });
  for (const key of ['direction', 'area', 'date', 'time', 'terminal', 'passengers', 'large_bags', 'cabin_bags', 'strollers']) {
    params.set(key, String(data.get(key) ?? ''));
  }
  const schedule = airportScheduleFromQuery(params, now);
  if (!schedule || !AIRPORT_INTERCITY_AREAS[route].includes(schedule.area) || !airportLoadFromQuery(params)) return null;
  return AIRPORT_PATH + '?' + params + '#dat-xe';
}

export function shipWindow(arrival: string, deadline: string, exit: number, pier: number) {
  const minutes = (time: string) => {
    const at = airportLocalTime('2027-01-01', time);
    return at ? Date.parse(at) / 60000 : NaN;
  };
  const window = minutes(deadline) - minutes(arrival);
  if (!Number.isFinite(window) || window <= 0) return 'Nhập giờ có mặt tại quầy sau giờ hạ cánh trong cùng ngày.';
  if (![exit, pier].every(n => Number.isInteger(n) && n >= 0 && n <= 1440)) return 'Kiểm tra số phút ở sân bay và cảng.';
  const left = window - exit - pier;
  if (left <= 0) return 'Không còn thời gian đi đường. Hỏi hãng tàu về chuyến khác.';
  return `Còn ${Math.floor(left / 60)} giờ ${left % 60} phút để đi đường và dự phòng. Hãy kiểm tra thời gian chạy xe trước khi chốt.`;
}

export function dayDriverSchedule(date: string, start: string, end: string, now = new Date()) {
  const pickup = airportLocalTime(date, start);
  const drop = airportLocalTime(date, end);
  if (!pickup || !drop || Date.parse(pickup) <= +now || Date.parse(pickup) >= Date.parse(drop)) return null;
  const minutes = (Date.parse(drop) - Date.parse(pickup)) / 60000;
  return `${date.split('-').reverse().join('/')} · ${start} – ${end} · ${Math.floor(minutes / 60)} giờ${minutes % 60 ? ' ' + minutes % 60 + ' phút' : ''}`;
}
