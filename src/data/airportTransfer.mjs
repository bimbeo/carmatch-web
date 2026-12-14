export const AIRPORT_PATH = '/xe-san-bay-noi-bai';
export const AIRPORT_EN_PATH = '/en/hanoi-airport-transfer';
export const NINH_BINH_EN_PATH = '/en/noi-bai-airport-to-ninh-binh-private-transfer';
export const AIRPORT_QUOTE_PATHS = [AIRPORT_PATH, AIRPORT_EN_PATH, NINH_BINH_EN_PATH];

const languagePairs = [
  { vi: AIRPORT_PATH, en: AIRPORT_EN_PATH },
  { vi: '/xe-noi-bai-ninh-binh', en: NINH_BINH_EN_PATH },
];

export function airportLanguages(path) {
  return languagePairs.find(pair => path === pair.vi || path === pair.en);
}

export const AIRPORT_SERVICE = 'airport_transfer';
export const AIRPORT_TIME_ZONE = 'Asia/Ho_Chi_Minh';
export const AIRPORT_WEB_EVENTS = [
  'airport_landing_view', 'airport_form_start', 'airport_direction_select', 'airport_quote_step_view',
  'airport_vehicle_preference', 'airport_quote_submit_attempt', 'airport_quote_error', 'airport_call_click', 'airport_zalo_click',
];
export const AIRPORT_DIRECTIONS = {
  to_airport: 'Đi sân bay',
  from_airport: 'Đón sân bay',
  round_trip: 'Khứ hồi',
};
export const AIRPORT_TERMINALS = { unknown: 'Chưa rõ nhà ga', T1: 'T1 · Nội địa', T2: 'T2 · Quốc tế' };
export const AIRPORT_VEHICLES = { five: 'Xe 5 chỗ', seven: 'Xe 7 chỗ', mpv: 'MPV' };
export const AIRPORT_AREAS = ['Phố cổ', 'Mỹ Đình', 'Times City', 'Vinhomes Ocean Park', 'The Manor Central Park', 'Ecopark'];
export const AIRPORT_INTERCITY_AREAS = {
  ninhbinh: ['Ninh Bình', 'Tràng An, Ninh Bình', 'Tam Cốc, Ninh Bình'],
  halong: ['Hạ Long', 'Bãi Cháy, Hạ Long', 'Cảng tàu khách quốc tế Hạ Long', 'Tuần Châu, Hạ Long'],
};
export const AIRPORT_VEHICLE_GUIDES = {
  five: { fit: 'Gợi ý 1–3 khách, tối đa 2 vali lớn', detail: 'Phù hợp nhóm nhỏ đi gọn. Khoang hành lý tùy mẫu xe.' },
  seven: { fit: 'Gợi ý 1–5 khách, tối đa 3 vali lớn', detail: 'Cần kiểm tra chỗ để đồ khi dùng nhiều hàng ghế.' },
  mpv: { fit: 'Gợi ý nhóm tối đa 6 khách có nhiều hành lý', detail: 'Số ghế và khoang hành lý thay đổi theo mẫu xe.' },
};

export const AIRPORT_LOAD_FIELDS = [
  ['passengers', 'Khách, cả trẻ em', 1, 12, 4],
  ['large_bags', 'Vali lớn', 0, 10, 2],
  ['cabin_bags', 'Vali cabin', 0, 10, 0],
  ['strollers', 'Xe đẩy', 0, 3, 0],
];

export function airportLoadFromQuery(params) {
  if (params.get('load') !== 'luggage') return null;
  const load = {};
  for (const [name, , min, max] of AIRPORT_LOAD_FIELDS) {
    const values = params.getAll(name);
    if (values.length !== 1 || !/^(0|[1-9]\d?)$/.test(values[0])) return null;
    const count = Number(values[0]);
    if (count < min || count > max) return null;
    load[name] = count;
  }
  return load;
}

// Only hand off a complete, future one-way trip. Never accept contact or address fields here.
export function airportScheduleFromQuery(params, now = new Date()) {
  const keys = ['guide', 'direction', 'date', 'time', 'terminal', 'area'];
  if (keys.some(key => params.getAll(key).length !== 1) || params.get('guide') !== 'airport') return null;
  const { direction, date, time, terminal, area } = Object.fromEntries(keys.map(key => [key, params.get(key)]));
  const at = airportLocalTime(date, time);
  if (!['to_airport', 'from_airport'].includes(direction) || !Object.hasOwn(AIRPORT_TERMINALS, terminal)
    || (area && !AIRPORT_AREAS.includes(area) && !Object.values(AIRPORT_INTERCITY_AREAS).flat().includes(area))
    || !at || Date.parse(at) <= +now) return null;
  return { direction, date, time, terminal, area };
}

export function airportVehicleFit(trip) {
  const { passengers, large_bags: large, cabin_bags: cabin = 0, strollers = 0, child_seats: childSeats = 0 } = trip;
  if (!Number.isSafeInteger(passengers) || passengers < 1 || (childSeats ?? 0) > passengers
    || [large, cabin ?? 0, strollers ?? 0, childSeats ?? 0].some((count) => !Number.isSafeInteger(count) || count < 0)) return [];
  // These are conservative suggestions for combined passenger and luggage loads.
  // Each class still needs a vehicle-specific check by dispatch.
  const bulk = large + ((cabin ?? 0) / 2);
  if (passengers >= 7 || bulk >= 4) return [];
  if (strollers > 0 || childSeats > 0 || passengers > 5 || bulk > 3) return ['mpv'];
  if (passengers > 3 || bulk > 2) return ['seven', 'mpv'];
  return ['five', 'seven', 'mpv'];
}

export function airportLegDirections(direction) {
  return direction === 'round_trip' ? ['to_airport', 'from_airport'] : [direction];
}

export function airportLocalTime(date, time) {
  if (!/^20\d{2}-\d{2}-\d{2}$/.test(date) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) return null;
  const calendarDate = new Date(date + 'T00:00:00Z');
  if (!Number.isFinite(+calendarDate) || calendarDate.toISOString().slice(0, 10) !== date) return null;
  return date + 'T' + time + ':00+07:00';
}

export function validateAirportSchedule(trip, now = new Date()) {
  if (!trip || !Object.hasOwn(AIRPORT_DIRECTIONS, trip.direction)) return { direction: 'Chọn chiều chuyến đi.' };
  const errors = {};
  const directions = airportLegDirections(trip.direction);
  if (!Array.isArray(trip.legs) || trip.legs.length !== directions.length) return { direction: 'Kiểm tra các chặng của chuyến đi.' };
  const times = [];
  for (const [index, direction] of directions.entries()) {
    const leg = trip.legs[index];
    if (!leg || leg.direction !== direction) return { direction: 'Kiểm tra chiều đi của từng chặng.' };
    if (typeof leg.address !== 'string' || !/[\p{L}\p{N}]/u.test(leg.address) || leg.address.length > 300) {
      errors['address-' + index] = 'Nhập tên khu vực hoặc điểm hẹn.';
    }
    const date = typeof leg.date === 'string' ? leg.date : '';
    const time = typeof leg.time === 'string' ? leg.time : '';
    const at = airportLocalTime(date, time);
    if (!date) errors['date-' + index] = 'Chọn ngày của chặng này.';
    if (!time) errors['time-' + index] = 'Chọn giờ theo giờ Việt Nam.';
    if (date && time && !at) errors['date-' + index] = 'Kiểm tra lại ngày và giờ.';
    if (at && now && Date.parse(at) <= +now) errors['date-' + index] = 'Thời điểm này đã qua. Chọn ngày giờ khác.';
    times[index] = at;
  }
  if (times[0] && times[1] && Date.parse(times[1]) <= Date.parse(times[0])) {
    errors['date-1'] ||= 'Chiều về phải sau chiều đi.';
  }
  return errors;
}

export function validateAirportOptions(trip) {
  const errors = {};
  if (!Number.isSafeInteger(trip.passengers) || trip.passengers < 1) errors.passengers = 'Nhập đúng tổng số hành khách.';
  if (!Number.isSafeInteger(trip.large_bags) || trip.large_bags < 0) errors.large_bags = 'Nhập đúng số vali lớn.';
  if (trip.cabin_bags != null && (!Number.isSafeInteger(trip.cabin_bags) || trip.cabin_bags < 0)) errors.cabin_bags = 'Nhập đúng số vali cabin.';
  if (trip.strollers != null && (!Number.isSafeInteger(trip.strollers) || trip.strollers < 0)) errors.strollers = 'Nhập đúng số xe đẩy.';
  if (trip.child_seats != null && (!Number.isSafeInteger(trip.child_seats) || trip.child_seats < 0 || trip.child_seats > trip.passengers)) {
    errors.child_seats = 'Số ghế trẻ em phải từ 0 đến tổng số hành khách.';
  }
  if (trip.vehicle_preference != null && !Object.hasOwn(AIRPORT_VEHICLES, trip.vehicle_preference)) errors.vehicle = 'Chọn loại xe trong danh sách.';
  if (Array.isArray(trip.legs)) trip.legs.forEach((leg, index) => {
    if (!leg || !Object.hasOwn(AIRPORT_TERMINALS, leg.terminal)) errors['terminal-' + index] = 'Kiểm tra nhà ga.';
    if (leg?.flight_code != null && leg.flight_code !== '' && (typeof leg.flight_code !== 'string' || !/^[A-Za-z0-9 -]{2,16}$/.test(leg.flight_code))) {
      errors['flight-' + index] = 'Kiểm tra mã chuyến bay, ví dụ VN123.';
    }
  });
  return errors;
}

export function validateAirportTrip(trip, now = new Date()) {
  const scheduleErrors = validateAirportSchedule(trip, now);
  if (scheduleErrors.direction) return scheduleErrors;
  return { ...scheduleErrors, ...validateAirportOptions(trip) };
}

export function normalizeAirportPhone(value) {
  if (typeof value !== 'string' || value.length > 32 || !/^[+0-9 ().-]+$/.test(value)) return null;
  const phone = value.replace(/[\s().-]/g, '').replace(/^00/, '+').replace(/^\+84/, '0');
  return /^(0[1-9]\d{8}|\+[1-9]\d{7,14})$/.test(phone) ? phone : null;
}

export function validateAirportContact(contact) {
  const errors = {};
  if (!normalizeAirportPhone(contact.phone)) errors.phone = 'Nhập số điện thoại Việt Nam hoặc số quốc tế có mã quốc gia, ví dụ +65.';
  if (contact.email && (typeof contact.email !== 'string' || contact.email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact.email))) {
    errors.email = 'Kiểm tra địa chỉ email.';
  }
  if (!['phone', 'zalo', 'email'].includes(contact.channel)) errors.channel = 'Chọn cách nhận báo giá.';
  if (contact.channel === 'email' && !contact.email) errors.email = 'Nhập email để nhận báo giá.';
  if (contact.consent !== undefined && contact.consent !== true) {
    errors.consent = 'Yêu cầu từ biểu mẫu cũ thiếu xác nhận. Vui lòng tải lại trang để gửi.';
  }
  for (const [field, limit] of [['name', 120], ['notes', 1000]]) {
    if (contact[field] != null && (typeof contact[field] !== 'string' || contact[field].length > limit)) {
      errors[field] = 'Thông tin này quá dài.';
    }
  }
  return errors;
}
