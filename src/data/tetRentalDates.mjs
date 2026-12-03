export const TET_RENTAL_SOURCE = 'tet_rental_2027';

export function isCivilDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value + 'T00:00:00Z');
  return Number.isFinite(+date) && date.toISOString().slice(0, 10) === value;
}

export function vietnamDateTime(date, time) {
  if (!isCivilDate(date) || typeof time !== 'string' || !/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(time)) return null;
  return new Date(`${date}T${time}:00+07:00`);
}

export function vietnamToday(now = new Date()) {
  return new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Ho_Chi_Minh' }).format(now);
}

export function validateTetDates({ pickup, pickupTime, returnDate, returnTime }, now = new Date()) {
  const start = vietnamDateTime(pickup, pickupTime);
  const end = vietnamDateTime(returnDate, returnTime);
  if (!start || !end) return 'Chọn đủ ngày và giờ nhận, trả xe.';
  if (start <= now) return 'Chọn giờ nhận xe trong tương lai.';
  if (end <= start) return 'Chọn ngày và giờ trả sau thời điểm nhận xe.';
  return '';
}
