import { ferryCosts } from '../data/itineraryCosts.mjs';
import { firstGuideDate, guideRange, vietnamTime } from './blogDuration.js';
import { planCost } from './rentalPlanner.ts';
import { fmtVND, holidayPolicy, loadHolidayRules } from './rentalPricing.ts';

export function tripPreview(models, rules, range, km, fees) {
  if (!rules) return 'Xem giá theo ngày trên trang so sánh.';
  if (!holidayPolicy(rules, range.pickupDate, range.returnDate).allowed) {
    return 'Lịch thuộc gói lễ. Chọn lại ngày hoặc xem khung nhận trả trên trang xe.';
  }
  const lines = models.map(({ name, row, rate }) => {
    if (!row?.published || ['inactive', 'retired'].includes(row.status) || !(Number(row.daily_base_price) > 0)) return name + ' · Kiểm tra lại trên trang xe';
    const car = { price: Number(row.daily_base_price), kmPerDay: Number(row.km_per_day), kmSurcharge: Number(row.km_surcharge) };
    const cost = planCost(car, range, { mode: 'self' }, rules, km, rate, fees);
    if (!cost) return name + ' · Kiểm tra lại lịch';
    const note = cost.extra ? ' (gồm ' + fmtVND(cost.extra) + ' vượt km)' : '';
    return name + ' · ' + fmtVND(cost.budget) + note;
  });
  return 'Cả chuyến, gồm thuê xe và đi lại\n' + lines.join('\n');
}

export function mountProvincialGuide(element, form) {
  const { from, to, km, road, days, pickupHour, returnHour } = form.elements;
  const links = form.querySelector('[data-links]');
  const button = form.querySelector('button');
  const output = form.querySelector('output');
  const slot = { start: pickupHour.value, end: returnHour.value, nights: Number(days.value) - 1 };
  const defaultReturn = () => guideRange(from.value, slot, false).returnDate;
  const parkingNote = form.querySelector('[data-parking-note]');
  from.min = firstGuideDate(vietnamTime(), [slot], false);
  if (!from.value) from.value = from.min;
  if (!to.value) to.value = defaultReturn();
  const ferry = form.querySelector('[data-ferry]');
  const difference = form.querySelector('[data-difference]');
  const fees = Array.from(form.querySelectorAll('[data-fee]'));
  const earlyBoat = pickupHour.tagName === 'SELECT';
  const originalChoice = ferry && { ...links.lastElementChild.dataset, rate: form.elements.otherRate.value };
  let fleet, rules;

  function refresh(event) {
    if (earlyBoat) {
      slot.start = pickupHour.value;
      slot.nights = slot.start === '20' ? 1 : 0;
      form.querySelector('[data-start-label]').textContent = 'Nhận xe lúc ' + slot.start + 'h';
      if (event?.target === pickupHour && from.value) {
        // Keep the boat day when switching between same-day and evening collection.
        const shift = slot.nights ? -1 : 1;
        from.value = guideRange(from.value, { ...slot, nights: shift }, false).returnDate;
      }
    }
    from.min = firstGuideDate(vietnamTime(), [slot], false);
    if (earlyBoat && event?.target === pickupHour && from.value && from.value < from.min) {
      from.value = from.min;
      to.value = defaultReturn();
    }
    if (event?.target === from && from.validity.valid && from.value.length === 10) {
      to.value = defaultReturn();
    }
    to.min = earlyBoat && slot.nights && from.value ? defaultReturn() : from.value || from.min;
    let valid = form.checkValidity();
    if (ferry) {
      const inputs = Object.fromEntries(fees.map(field => [field.dataset.fee, field.valueAsNumber]));
      const cost = ferryCosts(inputs, ferry.value === 'car');
      const alternative = inputs.people > 5 ? { car:'kia-carnival', name:'Carnival', rate:'2000' } : originalChoice;
      const otherLink = links.lastElementChild;
      if (otherLink.dataset.car !== alternative.car) {
        otherLink.dataset.car = form.elements.other.value = alternative.car;
        otherLink.dataset.name = alternative.name;
        otherLink.textContent = 'Chọn ' + alternative.name + ' →';
        form.elements.otherRate.value = alternative.rate;
      }
      valid = valid && cost.road <= 99999999;
      road.value = valid ? String(cost.road) : '';
      const delta = cost.aboard - cost.ashore;
      const best = delta === 0 ? 'Hai phương án bằng nhau.' :
        (delta < 0 ? 'Mang xe qua' : 'Gửi trên bờ') + ' tiết kiệm ' + fmtVND(Math.abs(delta)) + '.';
      difference.textContent = valid
        ? 'Chi phí riêng khi mang xe qua ' + fmtVND(cost.aboard) + ', gửi trên bờ ' + fmtVND(cost.ashore) + '. ' + best +
          (inputs.people > 5 ? ' Với 6–7 người, so hai xe 7 chỗ. Tạm tính dầu Carnival 2.000đ/km.' : '')
        : 'Nhập 1–7 người và kiểm tra các khoản phí. Tổng phí ngoài tiền thuê và xăng phải dưới 100 triệu đồng.';
    }
    button.disabled = !valid;
    links.hidden = !valid;
    if (!valid) {
      output.value = !from.validity.valid || !to.validity.valid
        ? earlyBoat && slot.nights ? 'Chọn ngày nhận còn giờ lúc 20h và trả từ hôm sau.' : 'Chọn ngày nhận còn giờ và ngày trả từ ngày nhận trở đi.'
        : 'Nhập số km lớn hơn 0 và chi phí từ 0đ bằng số nguyên.';
      return false;
    }
    if (parkingNote) parkingNote.hidden = to.value <= '2026-12-31';
    days.value = String(1 + (to.valueAsNumber - from.valueAsNumber) / 86400000);
    const range = { pickupDate: from.value, returnDate: to.value, pickupHour: Number(slot.start), returnHour: Number(slot.end) };
    const schedule = new URLSearchParams({ from: from.value, to: to.value, pickupHour: slot.start, returnHour: slot.end });
    for (const link of links.children) link.href = '/xe/' + link.dataset.car + '?' + schedule + '#booking';
    if (fleet) {
      const models = Array.from(links.children, (link, i) => ({
        name: link.dataset.name,
        row: fleet.find(row => row.slug === link.dataset.car),
        rate: Number(form.elements[i ? 'otherRate' : 'rate'].value),
      }));
      output.value = tripPreview(models, rules, range, km.valueAsNumber, Number(road.value));
    }
    return true;
  }
  form.oninput = refresh;
  form.onsubmit = event => { if (!refresh()) event.preventDefault(); };
  refresh();
  form.hidden = false;
  element.querySelector('[data-fallback]').hidden = true;
  Promise.all([
    fetch('/data/vehicles.json').then(response => response.ok ? response.json() : []),
    loadHolidayRules(),
  ]).then(([rows, prices]) => {
    fleet = Array.isArray(rows) ? rows : [];
    rules = prices;
  }).catch(() => {
    fleet = [];
  }).finally(() => {
    if (form.oninput === refresh && element.isConnected) refresh();
  });
}
