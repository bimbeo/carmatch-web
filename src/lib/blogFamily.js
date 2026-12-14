import { updateElectricExample } from './blogElectric.js';
import { mountSeasonOptions, seasonQuote } from './blogSeason.js';
import { vietnamTime } from './blogDuration.js';
import { setHandoverParams } from './rentalHandover.ts';
import { planCost } from './rentalPlanner.ts';
import { fmtVND, holidayPolicy, loadHolidayRules } from './rentalPricing.ts';
import { formatRentalBillingDays } from './rentalDuration.ts';

function shift(date, days) {
  const value = new Date(date + 'T00:00:00Z');
  value.setUTCDate(value.getUTCDate() + days);
  return value.toISOString().slice(0, 10);
}

export function baySpace(size, length, width) {
  if (![length, width].every(n => Number.isInteger(n) && n > 0 && n < 10000)) return 'Nhập chiều dài và chiều rộng theo cm.';
  const [l, w, h] = size.split(',').map(Number);
  const cm = n => (Math.abs(n) / 10).toLocaleString('vi-VN') + ' cm';
  const gap = n => n > 0 ? 'dư ' + cm(n) : n < 0 ? 'thiếu ' + cm(n) : 'không còn khoảng trống';
  return 'Chiều dài ' + gap(length * 10 - l) + '. Chiều rộng ' + gap(width * 10 - w) +
    ' (tổng hai bên). Xe cao ' + cm(h) + ' theo thông số hãng.';
}

function updateExample(panel, row, cost, params) {
  if (panel.dataset.ev) return updateElectricExample(panel, params);
  const fields = [...panel.querySelectorAll('input')];
  const result = panel.querySelector('[data-result]');
  const layout = panel.querySelector('.bag-layout');
  if (layout) layout.hidden = true;
  if (fields.some(field => !field.validity.valid)) {
    result.textContent = 'Kiểm tra các ô đã nhập. Dùng số dương, không phân cách hàng nghìn.';
    return;
  }
  const values = fields.map(field => field.valueAsNumber);
  if (panel.dataset.example === 'bags') {
    const [length, width, height] = values;
    const arrangements = [[width * 2, length], [length * 2, width]];
    arrangements.forEach(([w, d], index) => {
      const option = layout.children[index];
      option.querySelector('i').style.setProperty('--ratio', w + ' / ' + d);
      option.querySelector('i').style.setProperty('--size', (65 * w / Math.max(width, length)) + 'px');
      option.querySelector('b').textContent = w + ' × ' + d + ' cm';
    });
    layout.hidden = false;
    result.textContent = `Rộng × sâu khi đặt hai vali cạnh nhau, cao ${height} cm. Cần đo cốp để biết có vừa hay không.`;
    return;
  }
  const [km, unit, rate, target] = values;
  const includeEstimate = panel.open || panel.hasAttribute('data-edited');
  if (includeEstimate) params.set('km', String(km));
  if (panel.dataset.example === 'battery') {
    const needed = Math.ceil(km * Math.round(rate * 10) / 100);
    const gap = needed + target - unit;
    result.textContent = `Ước tính hao ${needed} điểm phần trăm. ` + (gap > 0
      ? `Cần nạp thêm khoảng ${gap} điểm phần trăm trên hành trình để về với ${target}% pin. Hãy tính từng chặng và điểm sạc.`
      : `Khi về còn khoảng ${unit - needed}% pin theo số đã nhập.`);
    return;
  }
  const perKm = Math.round(unit * rate / 100);
  const liters = km * unit / 100;
  let text = `Khoảng ${liters.toLocaleString('vi-VN')} lít xăng · ${fmtVND(km * perKm)}.`;
  if (includeEstimate) {
    params.set('rate', String(perKm));
    if (panel.hasAttribute('data-shared-fuel')) params.set('otherRate', String(perKm));
  }
  if (cost && cost.allowance !== null && Number.isFinite(row.km_surcharge)) {
    const excess = Math.max(0, km - cost.allowance);
    const extra = excess * row.km_surcharge;
    text += excess ? ` Vượt ${excess} km (+${fmtVND(extra)}).` : ' Trong hạn mức km.';
    text += ` Tổng dự kiến ${fmtVND(cost.total + km * perKm + extra)}` +
      (cost.billingDays > 1 ? ' nếu cộng dồn hạn mức.' : '.');
  } else if (cost) text += ' Hỏi hạn mức km của ca thuê trước khi tính phí vượt.';
  result.textContent = text;
}

export function mountFamilyGuide(element, form) {
  const input = key => form.elements.namedItem(key);
  const from = input('from'), to = input('to'), start = input('pickupHour'), end = input('returnHour');
  const cars = [...form.querySelectorAll('[name="car"]')];
  const output = form.querySelector('output');
  const booking = form.querySelector('.family-book');
  const comparisons = form.querySelector('[data-compare]');
  const fallback = element.querySelector('[data-fallback]');
  const example = form.querySelector('[data-example]');
  const dimensions = [...form.querySelectorAll('[data-size-input]')];
  const { today, hour } = vietnamTime();
  const nights = Number(element.dataset.days) - 1;
  const seasonal = mountSeasonOptions(element, form, {today, hour}, refresh);
  from.min = today;
  if (!from.value) from.value = shift(today, Number(hour >= 8));
  if (!to.value) to.value = shift(from.value, nights);
  let catalog, rules;
  let selectedNights = nights;

  function refresh(event) {
    if (example && event?.type === 'input' && example.contains(event.target)) example.setAttribute('data-edited', '');
    const now = vietnamTime();
    if (seasonal) {
      // When moving an example to another weekend, keep the length of the selected trip.
      if (event?.target === from && from.value && from.validity.valid) to.value = shift(from.value, selectedNights);
      if (from.value && to.value >= from.value) selectedNights = (to.valueAsNumber - from.valueAsNumber) / 86400000;
    } else if (event?.target === from && from.value && to.value < from.value) to.value = shift(from.value, nights);
    to.min = from.value || now.today;
    for (const option of start.options) {
      option.disabled = from.value === now.today && Number(option.value) <= now.hour;
    }
    if (!start.selectedOptions[0] || start.selectedOptions[0].disabled) {
      start.selectedIndex = [...start.options].findIndex(o => !o.disabled);
    }
    const range = { pickupDate: from.value, returnDate: to.value, pickupHour: Number(start.value), returnHour: Number(end.value) };
    const params = new URLSearchParams({ from: from.value, to: to.value, pickupHour: start.value, returnHour: end.value });
    const direction = input('handover')?.value;
    const handover = { mode: 'self', direction: 'roundtrip', point: input('point')?.value };
    if (direction) {
      if (direction !== 'self') {
        handover.mode = 'delivery';
        handover.direction = direction;
      }
      input('point').closest('label').hidden = direction === 'roundtrip';
      form.querySelector('[data-point-label]').textContent = direction === 'self' ? 'Điểm tự nhận và trả'
        : direction === 'return' ? 'Điểm bạn tự nhận xe' : 'Điểm bạn tự trả xe';
      setHandoverParams(params, handover);
    }
    const policy = rules && holidayPolicy(rules, from.value, to.value);
    seasonal?.(policy, now);
    let error = '';
    if (!from.value || !to.value || from.value < now.today || to.value < from.value || !start.value) {
      error = 'Chọn ngày nhận và trả còn hợp lệ.';
    } else if (from.value === to.value && range.returnHour - range.pickupHour < 4) {
      error = 'Cùng ngày, giờ trả phải sau giờ nhận ít nhất 4 tiếng.';
    } else if (policy && !policy.allowed) {
      error = seasonal && !form.querySelector('[data-windows]').hidden
        ? 'Lịch này chỉ nhận theo gói. Chọn ngày nhận và trả bên dưới.'
        : 'Lịch thuộc gói lễ. Đổi ngày hoặc xem khung nhận trả trên trang xe.';
    }
    let selectedCost;
    for (const car of cars) {
      const row = catalog?.find(v => v.slug === car.value);
      car.disabled = Boolean(catalog && !row);
      const cost = row && rules && !error ? planCost({
        price: Number(row.daily_base_price), kmPerDay: row.km_per_day, kmSurcharge: row.km_surcharge,
      }, range, handover, rules) : null;
      car.closest('label').querySelector('strong').textContent = car.disabled ? 'Tạm dừng' : cost ? fmtVND(cost.total) : '—';
      if (car.checked) selectedCost = cost;
    }
    const chosen = cars.find(c => c.checked);
    if (dimensions.length) {
      const space = baySpace(chosen.dataset.size, ...dimensions.map(el => el.valueAsNumber));
      form.querySelector('[data-space]').textContent = chosen.dataset.name + ' · ' + space;
    }
    if (!catalog && example && !seasonal && !error) error = 'Xem danh sách xe để kiểm tra giá và lịch hiện tại.';
    if (chosen.disabled && !error) error = chosen.dataset.name + ' chưa có giá đặt trực tuyến. Hãy chọn xe khác hoặc hỏi Car Match.';
    const selectedRow = catalog?.find(v => v.slug === chosen.value);
    const confirmFirst = seasonal && (selectedRow?.requires_confirmation !== false || handover.mode === 'delivery');
    output.value = error || (selectedCost
      ? formatRentalBillingDays(selectedCost.billingDays)
        + (direction ? ' · Giao nhận ' + fmtVND(selectedCost.delivery) : '')
        + (confirmFirst ? ' · Báo cọc sau khi xác nhận' : ' · Cọc giữ lịch dự kiến ' + fmtVND(selectedCost.deposit))
      : 'Xem giá hiện tại và tiền cọc trên trang xe.');
    if (seasonal && selectedCost && !error) {
      output.value += '\n' + seasonQuote(selectedCost, policy, selectedRow);
    }
    booking.hidden = Boolean(error);
    comparisons.hidden = Boolean(error) || !cars.some(car => !car.checked && !car.disabled);
    fallback.hidden = !error;
    const estimate = new URLSearchParams();
    if (example) updateExample(example, catalog?.find(v => v.slug === chosen.value), selectedCost, estimate);
    if (error) {
      fallback.href = '/xe' + ((chosen.disabled || !catalog) && from.value && to.value >= from.value && from.value >= now.today ? '?' + params : '');
      return;
    }
    booking.textContent = 'Xem lịch và đặt ' + chosen.dataset.name;
    booking.href = '/xe/' + chosen.value + '?' + params + '#booking';
    for (const [key, value] of estimate) params.set(key, value);
    params.set('car', chosen.value);
    for (const link of comparisons.querySelectorAll('a')) {
      const other = link.dataset.other;
      link.hidden = other === chosen.value || cars.some(c => c.value === other && c.disabled);
      params.set('other', other);
      link.href = '/cong-cu/tinh-chi-phi-thue-xe-tu-lai?' + params;
    }
  }

  if (example) example.ontoggle = refresh;
  form.oninput = refresh;
  form.onsubmit = event => event.preventDefault();
  refresh();
  form.hidden = false;
  fetch('/data/vehicles.json').then(response => response.ok ? response.json() : null).then(rows => {
    if (form.oninput !== refresh || !Array.isArray(rows)) return;
    catalog = rows.filter(v => v.published && v.daily_base_price > 0 && !['inactive', 'retired'].includes(v.status));
    refresh();
  }).catch(() => { /* Booking links stay usable when the catalog cannot be reached. */ });
  loadHolidayRules().then(data => {
    if (form.oninput !== refresh) return;
    rules = data;
    refresh();
  }).catch(() => { /* Do not show a base price as the final estimate. */ });
}
