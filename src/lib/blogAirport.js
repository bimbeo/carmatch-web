import {
  AIRPORT_LOAD_FIELDS, AIRPORT_PATH, AIRPORT_VEHICLES, airportLoadFromQuery,
  airportLocalTime, airportScheduleFromQuery, airportVehicleFit,
} from '../data/airportTransfer.mjs';

// Convert an instant to local calendar fields in Vietnam (UTC+7), regardless of browser zone.
function hanoiClock(ms) {
  const iso = new Date(ms + 7 * 3600000).toISOString();
  return { date: iso.slice(0, 10), time: iso.slice(11, 16) };
}

export function airportPickupTimes(date, time, lead, drive, buffer) {
  const at = airportLocalTime(date, time);
  if (!at || ![lead, drive, buffer].every(n => Number.isInteger(n) && n >= 0 && n <= 720)
      || !lead || !drive) return null;
  const arrival = Date.parse(at) - lead * 60000;
  return { atGate: hanoiClock(arrival), pickup: hanoiClock(arrival - (drive + buffer) * 60000) };
}

const money = amount => amount.toLocaleString('vi-VN') + 'đ';
export function compareAirportQuotes(a, extraA, b, extraB) {
  const amounts = [a, extraA, b, extraB].map(value => String(value).trim());
  if (amounts.some(s => s && !/^(?:[0-9]{1,12}|[0-9]{1,3}(?:\.[0-9]{3}){1,3})$/.test(s))) {
    return 'Nhập số tiền nguyên bằng đồng, ví dụ 10000 hoặc 10.000.';
  }
  if (amounts.includes('')) return 'Cần đủ giá xe và phí của cả hai bên để so tổng.';
  const [priceA, feesA, priceB, feesB] = amounts.map(s => Number(s.replaceAll('.', '')));
  const totalA = priceA + feesA;
  const totalB = priceB + feesB;
  const diff = totalA - totalB;
  return `A ${money(totalA)} · B ${money(totalB)}. `
    + (diff ? `${diff < 0 ? 'A' : 'B'} thấp hơn ${money(Math.abs(diff))}.` : 'Hai tổng bằng nhau.');
}

const stamp = ({ date, time }) => time + ' ngày ' + date.split('-').reverse().join('/');

export function mountAirportGuide(root, form) {
  const early = root.dataset.guide === 'early';
  const price = root.dataset.guide === 'price';
  const field = key => form.elements.namedItem(key);
  const output = form.querySelector('[data-trip]');
  const next = form.querySelector('[data-next]');
  field('date').min = hanoiClock(Date.now()).date;
  if (!field('date').value) field('date').value = hanoiClock(Date.now() + 86400000).date;
  function update() {
    const direction = early ? 'to_airport' : price ? field('direction').value : 'from_airport';
    if (price) {
      const outbound = direction === 'to_airport';
      form.querySelector('[data-area-label]').textContent = outbound ? 'Khu vực đón' : 'Khu vực trả';
      form.querySelector('[data-date-label]').textContent = outbound ? 'Ngày đón' : 'Ngày hạ cánh';
      form.querySelector('[data-time-label]').textContent = outbound ? 'Giờ xe đón' : 'Giờ hạ cánh';
      form.querySelector('[data-compare]').value = compareAirportQuotes(
        field('baseA').value, field('extraA').value, field('baseB').value, field('extraB').value,
      );
    }
    next.hidden = true;
    next.removeAttribute('href');
    const date = field('date').value;
    const time = field('time').value;
    const times = early && airportPickupTimes(date, time, field('lead').valueAsNumber,
      field('drive').valueAsNumber, field('buffer').valueAsNumber);
    if (!airportLocalTime(date, time) || (early && !times)) {
      output.value = early ? 'Kiểm tra ngày, giờ và số phút. Mỗi khoảng tối đa 720 phút, chỉ dự phòng có thể bằng 0.'
        : 'Chọn đủ ngày và giờ của chuyến đi.';
      return;
    }
    const params = new URLSearchParams({
      guide: 'airport', direction, ...(early ? times.pickup : { date, time }),
      area: field('area').value, terminal: field('terminal').value, load: 'luggage',
    });
    for (const [key] of AIRPORT_LOAD_FIELDS) params.set(key, field(key).value);
    const schedule = airportScheduleFromQuery(params);
    const load = airportLoadFromQuery(params);
    if (!schedule || !load) {
      output.value = early ? 'Giờ đón đã qua. Chọn lại lịch bay.' : 'Chọn ngày và giờ sắp tới.';
      return;
    }
    const vehicle = airportVehicleFit(load)[0];
    const plan = early ? `Đón lúc ${stamp(times.pickup)}. Cần tới ga lúc ${times.atGate.date === times.pickup.date ? times.atGate.time : stamp(times.atGate)}.`
      : (direction === 'to_airport' ? 'Đón lúc ' : 'Hạ cánh lúc ') + stamp(schedule) + '.';
    output.value = plan + (vehicle ? ` Gợi ý xe ${AIRPORT_VEHICLES[vehicle].replace(/^Xe /, '')}. Cần xác nhận chỗ để đồ.` : ' Nhờ Car Match kiểm tra sức chứa hoặc chia xe.');
    next.href = AIRPORT_PATH + '?' + params + '#dat-xe';
    next.hidden = false;
  }
  form.onsubmit = event => event.preventDefault();
  form.oninput = form.onchange = update;
  update();
  root.querySelector('[data-fallback]').hidden = true;
  form.querySelector('[data-schedule]').hidden = false;
  if (price) form.querySelector('[data-compare-fields]').hidden = false;
}
