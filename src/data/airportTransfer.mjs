export const AIRPORT_PATH = '/xe-san-bay-noi-bai';
export const AIRPORT_SERVICE = 'airport_transfer';
export const AIRPORT_TIME_ZONE = 'Asia/Ho_Chi_Minh';
export const AIRPORT_DIRECTIONS = {
  to_airport: 'Đi sân bay',
  from_airport: 'Đón sân bay',
  round_trip: 'Khứ hồi',
};
export const AIRPORT_TERMINALS = { unknown: 'Chưa rõ nhà ga', T1: 'T1 · Nội địa', T2: 'T2 · Quốc tế' };
export const AIRPORT_VEHICLES = { five: 'Xe 5 chỗ', seven: 'Xe 7 chỗ', mpv: 'MPV' };

export function airportLegDirections(direction) {
  return direction === 'round_trip' ? ['to_airport', 'from_airport'] : [direction];
}

export function airportLocalTime(date, time) {
  if (!/^20\d{2}-\d{2}-\d{2}$/.test(date) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) return null;
  const calendarDate = new Date(date + 'T00:00:00Z');
  if (!Number.isFinite(+calendarDate) || calendarDate.toISOString().slice(0, 10) !== date) return null;
  return date + 'T' + time + ':00+07:00';
}

export function validateAirportTrip(trip, now = new Date()) {
  if (!trip || !Object.hasOwn(AIRPORT_DIRECTIONS, trip.direction)) return { direction: 'Chọn chiều chuyến đi.' };
  const errors = {};
  const directions = airportLegDirections(trip.direction);
  if (!Array.isArray(trip.legs) || trip.legs.length !== directions.length) return { direction: 'Kiểm tra các chặng của chuyến đi.' };
  const times = [];
  for (const [index, direction] of directions.entries()) {
    const leg = trip.legs[index];
    if (!leg || leg.direction !== direction || !Object.hasOwn(AIRPORT_TERMINALS, leg.terminal)) {
      errors['terminal-' + index] = 'Kiểm tra chiều đi và nhà ga.';
      continue;
    }
    if (typeof leg.address !== 'string' || leg.address.trim().length < 5 || leg.address.length > 300) {
      errors['address-' + index] = 'Nhập địa chỉ cụ thể, gồm tên tòa nhà, khách sạn hoặc số nhà và đường.';
    }
    if (leg.flight_code != null && leg.flight_code !== '' && (typeof leg.flight_code !== 'string' || !/^[A-Za-z0-9 -]{2,16}$/.test(leg.flight_code))) {
      errors['flight-' + index] = 'Kiểm tra mã chuyến bay, ví dụ VN123.';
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
  if (!Number.isSafeInteger(trip.passengers) || trip.passengers < 1) errors.passengers = 'Nhập đúng tổng số hành khách.';
  if (!Number.isSafeInteger(trip.large_bags) || trip.large_bags < 0) errors.large_bags = 'Nhập đúng số vali lớn.';
  if (trip.cabin_bags != null && (!Number.isSafeInteger(trip.cabin_bags) || trip.cabin_bags < 0)) errors.cabin_bags = 'Nhập đúng số vali cabin.';
  if (trip.vehicle_preference != null && !Object.hasOwn(AIRPORT_VEHICLES, trip.vehicle_preference)) errors.vehicle = 'Chọn loại xe trong danh sách.';
  return errors;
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
  if (contact.consent !== true) errors.consent = 'Xác nhận đồng ý để Car Match liên hệ về chuyến đi.';
  for (const [field, limit] of [['name', 120], ['notes', 1000]]) {
    if (contact[field] != null && (typeof contact[field] !== 'string' || contact[field].length > limit)) {
      errors[field] = 'Thông tin này quá dài.';
    }
  }
  return errors;
}
