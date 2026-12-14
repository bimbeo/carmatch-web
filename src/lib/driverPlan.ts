import { airportLocalTime, normalizeAirportPhone } from '../data/airportTransfer.mjs';
import type { LeadPayload } from '../hooks/useLeads';
import { dayDriverSchedule } from './driverQuote.ts';

export const tripModes = ['Một chiều', 'Khứ hồi, đón lại theo hẹn', 'Khứ hồi, xe chờ tại điểm'] as const;
export const vehicleOptions = [
  'Nhờ tư vấn theo số khách và hành lý',
  'Xe 16 chỗ',
  'Chia nhiều xe',
  'Xe riêng cho từng nhóm',
];
export const terminals = ['T1', 'T2', 'Cả T1 và T2', 'Chưa rõ nhà ga'] as const;
export const plans = {
  group: 'Đón đoàn tại Nội Bài',
  hourly: 'Xe có tài xế theo giờ',
  province: 'Xe có lái đi tỉnh',
  factory: 'Xe công tác nhà máy',
  event: 'Xe sự kiện',
};
export type Plan = keyof typeof plans;
export function isPlan(key: string): key is Plan {
  return Object.prototype.hasOwnProperty.call(plans, key);
}

const displayDate = (date: string) => date.split('-').reverse().join('/');

export function afterHours(start: string, hours: number) {
  if (!airportLocalTime('2026-01-01', start)) return '';
  const [hour, min] = start.split(':');
  return +hour + hours < 24 ? String(+hour + hours).padStart(2, '0') + ':' + min : '';
}

type Preview = { error: string } | { duration: string; lines: string[]; pickup: string; quantity: string };

export function previewDriverPlan(key: Plan, data: FormData, now = new Date()): Preview {
  const read = (name: string) => String(data.get(name) ?? '').trim();
  const date = read('date'),
    time = read('start');
  const at = airportLocalTime(date, time);
  if (!at || Date.parse(at) <= +now) return { error: 'Chọn ngày và giờ sắp tới theo giờ Việt Nam.' };
  let duration = displayDate(date) + ' · ' + time;
  let pickup = read('pickup');
  const destination = read('destination');
  const lines: string[] = [];
  const extras = read('notes');
  const validCount = (n: string, min: number) => /^\d{1,3}$/.test(n) && Number(n) >= min;
  if (!validCount(read('passengers'), 1) || !validCount(read('bags'), 0))
    return { error: 'Kiểm tra số khách và số vali lớn.' };
  let passengers = Number(read('passengers'));
  let bags = Number(read('bags'));

  switch (key) {
    case 'group': {
      const terminal = terminals.find((t) => t === read('terminal'));
      if (!terminal) return { error: 'Chọn nhà ga hoặc mục chưa rõ nhà ga.' };
      if (terminal === 'Cả T1 và T2') {
        const first = read('firstTerminal');
        const next = airportLocalTime(read('nextDate'), read('nextTime'));
        if (
          !['T1', 'T2'].includes(first) ||
          !next ||
          !validCount(read('nextPassengers'), 1) ||
          !validCount(read('nextBags'), 0)
        )
          return { error: 'Thêm giờ, số khách và hành lý từng nhà ga.' };
        const gap = (Date.parse(next) - Date.parse(at)) / 60000;
        if (gap < 0)
          return {
            error: 'Chọn chuyến hạ cánh sớm hơn làm đợt đầu. Nếu sang ngày, hãy đổi ngày của đợt sau.',
          };
        const second = first === 'T1' ? 'T2' : 'T1';
        lines.push(
          `${first} · ${time} đón ${passengers} khách, ${bags} vali lớn`,
          `${second} · ${displayDate(read('nextDate'))} · ${read('nextTime')} đón ${read('nextPassengers')} khách, ${read('nextBags')} vali lớn`,
          gap ? `Hai chuyến cách nhau ${gap} phút theo lịch bay.` : 'Hai chuyến cùng giờ hạ cánh dự kiến.',
        );
        passengers += Number(read('nextPassengers'));
        bags += Number(read('nextBags'));
      }
      pickup = 'Nội Bài · ' + terminal;
      duration = 'Hạ cánh đầu tiên ' + duration;
      if (read('flight')) lines.push('Chuyến bay · ' + read('flight'));
      break;
    }
    case 'hourly': {
      const schedule = dayDriverSchedule(date, time, read('end'), now);
      if (!schedule) return { error: 'Chọn giờ kết thúc sau giờ đón trong cùng ngày.' };
      duration = schedule;
      lines.push('Cần xác nhận số km, thời gian chờ và phí vượt giờ hoặc km.');
      break;
    }
    case 'factory':
    case 'province': {
      const mode = tripModes.find((m) => m === read('mode'));
      if (!mode) return { error: 'Chọn chiều đi và cách đón về.' };
      lines.push(mode);
      if (mode !== tripModes[0]) {
        const back = airportLocalTime(read('backDate'), read('backTime'));
        if (!back || Date.parse(back) <= Date.parse(at))
          return { error: 'Giờ đón về phải sau giờ xuất phát.' };
        lines.push('Đón về ' + displayDate(read('backDate')) + ' · ' + read('backTime'));
      }
      if (key === 'factory') lines.push('Cổng đón trả · ' + (read('gate') || 'Cần xác nhận với nhà máy'));
      break;
    }
    case 'event': {
      const deadline = airportLocalTime(date, read('deadline'));
      if (!deadline || Date.parse(deadline) <= Date.parse(at))
        return { error: 'Chọn giờ có mặt sau giờ đón đầu tiên trong cùng ngày.' };
      lines.push('Cần có mặt lúc ' + read('deadline'));
      if (read('second')) lines.push('Điểm đón tiếp theo · ' + read('second'));
      break;
    }
  }
  if (!pickup || !destination) return { error: 'Điền đủ nơi đón và nơi đến.' };
  const quantity = passengers + ' khách';
  lines.unshift(pickup + ' → ' + destination, quantity + ' · ' + bags + ' vali lớn');
  if ((key === 'group' || key === 'event') && vehicleOptions.includes(read('vehicle')))
    lines.push('Đề nghị · ' + read('vehicle'));
  if (extras) lines.push('Chi tiết · ' + extras);
  if (read('invoice')) lines.push('Cần hóa đơn công ty và báo giá ghi rõ VAT.');
  return { duration, lines, pickup, quantity };
}

export function driverPlanLead(
  key: Plan,
  data: FormData,
  now = new Date(),
): { error: string } | { payload: LeadPayload } {
  const preview = previewDriverPlan(key, data, now);
  if ('error' in preview) return preview;
  const phone = normalizeAirportPhone(String(data.get('phone') || '').trim());
  const name = String(data.get('name') || '').trim();
  if (!name || !phone) return { error: 'Kiểm tra tên và điện thoại. Với số quốc tế, thêm mã quốc gia.' };
  const { duration, lines, pickup, quantity } = preview;
  return {
    payload: {
      source: 'b2b',
      customer_type: 'travel_lead',
      form_type: 'driver_' + key,
      name,
      phone,
      quantity,
      duration,
      building: pickup,
      car_model: plans[key],
      note: [plans[key], duration, ...lines].join('\n'),
    },
  };
}
