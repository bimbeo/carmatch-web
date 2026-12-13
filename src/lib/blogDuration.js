import { planCost } from './rentalPlanner.ts';
import { formatRentalBillingDays } from './rentalDuration.ts';
import { fmtVND, holidayPolicy, loadHolidayRules } from './rentalPricing.ts';

const vehicle = 'vinfast-fadil-2021';
const zoned = new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'Asia/Ho_Chi_Minh', year: 'numeric', month: '2-digit', day: '2-digit',
  hourCycle: 'h23', hour: '2-digit',
});
const shift = (iso, days) => {
  const d = new Date(iso + 'T00:00:00Z');
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
};
const sunday = iso => new Date(iso + 'T00:00:00Z').getUTCDay() === 0;
const short = iso => iso.slice(8) + '/' + iso.slice(5, 7);

export function vietnamTime(now) {
  const parts = Object.fromEntries(zoned.formatToParts(now).map(p => [p.type, p.value]));
  return { today: [parts.year, parts.month, parts.day].join('-'), hour: Number(parts.hour) };
}

// Weekend options share the same return Sunday. Other guides share the pickup date.
export function guideRange(date, slot, weekend) {
  const nights = Number(slot.nights);
  return {
    pickupDate: weekend ? shift(date, -nights) : date,
    returnDate: weekend ? date : shift(date, nights),
    pickupHour: Number(slot.start), returnHour: Number(slot.end),
  };
}

const upcoming = (range, clock) => range.pickupDate > clock.today ||
  (range.pickupDate === clock.today && range.pickupHour > clock.hour);

export function firstGuideDate(clock, slots, weekend) {
  let date = clock.today;
  if (weekend) while (!sunday(date)) date = shift(date, 1);
  return slots.some(slot => upcoming(guideRange(date, slot, weekend), clock))
    ? date : shift(date, weekend ? 7 : 1);
}

export function guidePrice(range, model, rules, monthly) {
  const { pickupDate, returnDate, pickupHour, returnHour } = range;
  const when = pickupHour + 'h ' + short(pickupDate) + ' → ' + returnHour + 'h ' + short(returnDate);
  if (rules && !holidayPolicy(rules, pickupDate, returnDate).allowed) {
    return when + '\nLịch thuộc gói lễ. Xem khung nhận trả trên trang xe.';
  }
  if (!model?.published || !model.daily_base_price || !rules) {
    return when + '\nXem giá theo lịch trên trang xe.';
  }
  const car = { price: Number(model.daily_base_price), kmPerDay: model.km_per_day, kmSurcharge: model.km_surcharge };
  const cost = planCost(car, range, { mode: 'self' }, rules);
  if (!cost) return when;
  const lines = [when, 'Fadil · ' + formatRentalBillingDays(cost.billingDays) + ' · ' + fmtVND(cost.total),
    'Cọc giữ lịch dự kiến ' + fmtVND(cost.deposit)];
  if (monthly && model.monthly_sale_price > 0) {
    const diff = model.monthly_sale_price - cost.total;
    lines.push('Gói tháng ' + fmtVND(Number(model.monthly_sale_price)) + (diff
      ? ' · ' + (diff < 0 ? 'thấp hơn ' : 'cao hơn ') + fmtVND(Math.abs(diff)) : ' · bằng giá thuê theo ngày'));
  }
  return lines.join('\n');
}

export function mountDurationGuide(element, form) {
  const date = form.querySelector('[data-date]');
  const slot = form.querySelector('[data-slot]');
  const choices = Array.from(slot.options);
  const weekend = element.dataset.period === 'weekend';
  const monthly = element.dataset.period === 'long';
  const trip = element.dataset.period === 'trip';
  const output = form.querySelector('output');
  const button = form.querySelector('button');
  const links = form.querySelector('[data-links]');
  const now = vietnamTime();
  const slots = choices.map(option => option.dataset);
  const first = firstGuideDate(now, slots, weekend);
  if (weekend) date.step = '7';
  date.min = first;
  // Open on the full three-day example, but still allow a pickup this evening.
  if (!date.value) date.value = trip ? firstGuideDate(now, slots.slice(0, 1), false) : first;
  let model, rules;
  function refresh() {
    const clock = vietnamTime();
    const value = date.value;
    const valid = value && date.validity.valid && (!weekend || sunday(value));
    for (const option of choices) {
      option.disabled = Boolean(valid && !upcoming(guideRange(value, option.dataset, weekend), clock));
    }
    if (!slot.selectedOptions[0] || slot.selectedOptions[0].disabled) slot.selectedIndex = choices.findIndex(o => !o.disabled);
    const chosen = slot.selectedOptions[0];
    const blocked = !valid || !chosen;
    button.disabled = blocked;
    links.hidden = blocked;
    if (blocked) {
      output.value = weekend ? 'Chọn một Chủ nhật còn lịch nhận phù hợp.' : 'Chọn ngày có giờ nhận chưa qua.';
      return false;
    }
    const range = guideRange(value, chosen.dataset, weekend);
    const params = new URLSearchParams({
      from: range.pickupDate, to: range.returnDate,
      pickupHour: String(range.pickupHour), returnHour: String(range.returnHour),
    });
    for (const [key, val] of params) form.elements.namedItem(key).value = val;
    const comparison = new URLSearchParams(params);
    comparison.set('car', vehicle);
    comparison.set('other', trip ? 'mitsubishi-xpander-2023' : 'vinfast-vf3-2025');
    if (trip) {
      comparison.set('km', '450');
      comparison.set('road', '300000');
      comparison.set('rate', '1500');
      comparison.set('otherRate', '1800');
    }
    links.querySelector('[data-target=compare]').href = '/cong-cu/tinh-chi-phi-thue-xe-tu-lai?' + comparison;
    if (monthly) {
      links.querySelector('[data-target=month]').href = '/thue-xe-thang?vehicle=' + vehicle + '&' + params + '#monthly-builder';
    } else {
      links.querySelector('[data-target=book]').href = '/xe/' + vehicle + '?' + params + '#booking';
    }
    output.value = guidePrice(range, model, rules, monthly);
    return true;
  }
  form.oninput = refresh;
  form.onsubmit = event => {
    const selected = slot.selectedIndex;
    if (!refresh() || selected !== slot.selectedIndex) {
      event.preventDefault();
      output.value = 'Giờ nhận đã qua. Vui lòng kiểm tra lại lịch mới.';
    }
  };
  refresh();
  form.hidden = false;
  element.querySelector('[data-fallback]').hidden = true;
  Promise.all([
    fetch('/data/vehicles.json').then(r => r.ok ? r.json() : []).then(rows => rows.find(row => row.slug === vehicle)),
    loadHolidayRules(),
  ]).then(([current, prices]) => {
    if (form.oninput !== refresh || !element.isConnected) return;
    model = current;
    rules = prices;
    refresh();
  }).catch(() => { /* The schedule links still work without a price preview. */ });
}
