import { dailyEstimate, toolSchedule } from './scheduledQuote.ts';
import { readHandover } from './rentalHandover.ts';
import { BOOKING_PICKUP_LOCATIONS } from '../data/bookingPickupLocations.ts';
import { monthlyToday } from './monthlyGuide.ts';
import { fmtVND, loadHolidayRules } from './rentalPricing.ts';

export function parseDong(text) {
  const s = text.trim();
  if (!s) return null;
  if (!/^(?:0|[1-9]\d{0,9}|[1-9]\d{0,2}(?:\.\d{3}){1,3})$/.test(s)) return NaN;
  return Number(s.replaceAll('.', ''));
}

export function compareTotals([rent, delivery, fees, hold]) {
  // A deposit is a cash requirement, not part of the rental total.
  if ([rent, delivery, fees, hold].some(Number.isNaN))
    return { error: 'Nhập số tiền bằng đồng, ví dụ 750000 hoặc 750.000.' };
  if ([rent, delivery, fees].includes(null))
    return { error: 'Điền tiền thuê, phí giao nhận và phí khác để so tổng.' };
  if (!rent) return { error: 'Nhập giá thuê lớn hơn 0.' };
  return { total: rent + delivery + fees };
}

export function mountProviderGuide(root, form) {
  const field = (n) => form.elements.namedItem(n);
  const el = (selector) => root.querySelector(selector);
  const fallback = el('[data-fallback]'),
    book = el('[data-book]'),
    output = form.querySelector('output');
  const params = new URLSearchParams(location.search);
  const start = toolSchedule(params);
  const initial = readHandover(params);
  const point = BOOKING_PICKUP_LOCATIONS.find(p => p.id === initial.point);
  const handoverField = field('handover');
  for (const option of handoverField.options) {
    option.text = option.text.replace('Times City', point.name);
  }
  handoverField.value = initial.mode === 'self' ? 'self'
    : (initial.mode === 'airport' ? 'airport-' : '') + initial.direction;
  const from = field('from'),
    to = field('to'),
    vehicle = field('vehicle');
  from.min = monthlyToday();
  from.value = start.pickupDate;
  to.value = start.returnDate;
  field('pickupHour').value = start.pickupHour;
  field('returnHour').value = start.returnHour;
  const inputs = ['rent', 'delivery', 'fees', 'hold'].map(field);
  let rows = [],
    rules = null,
    failed = false;
  let previous = from.value;
  const confirm = el('[data-recheck]');
  let stale = false;
  confirm.onclick = () => {
    stale = false;
    refresh();
  };
  const write = (key, values) =>
    values.forEach((v, i) => {
      el('[data-' + key + '="' + i + '"]').textContent = Number.isFinite(v) ? fmtVND(v) : '—';
    });
  function refresh(event) {
    if (event?.target === from) {
      if (to.value === previous || to.value < from.value) to.value = from.value;
      previous = from.value;
    }
    to.min = from.value;
    if (event && !inputs.includes(event.target) && inputs.some((input) => input.value.trim())) stale = true;
    if (inputs.every((input) => !input.value.trim())) stale = false;
    const amounts = inputs.map((input) => parseDong(input.value));
    const other = compareTotals(amounts);
    const row = rows.find((r) => r.slug === vehicle.value);
    const selected = handoverField.value;
    const direction = selected.replace(/^airport-/, '');
    const handover = {
      mode: direction === 'self' ? 'self' : selected.startsWith('airport-') ? 'airport' : 'delivery',
      point: initial.point,
      direction: direction === 'self' ? 'roundtrip' : direction,
    };
    const range = {
      pickupDate: from.value,
      returnDate: to.value,
      pickupHour: Number(field('pickupHour').value),
      returnHour: Number(field('returnHour').value),
    };
    const quote =
      row &&
      dailyEstimate(
        {
          available: true,
          slug: row.slug,
          price: row.daily_base_price,
          kmPerDay: row.km_per_day,
          kmSurcharge: row.km_surcharge,
        },
        range,
        rules,
        new Date(),
        handover,
        params,
      );
    const cost = quote?.cost;
    write('other', [...amounts.slice(0, 3), other.total, amounts[3]]);
    write(
      'cm',
      cost
        ? [
            cost.total - cost.delivery,
            cost.delivery,
            0,
            cost.total,
            row.requires_confirmation === false && direction === 'self' ? cost.deposit : null,
          ]
        : [null, null, null, null, null],
    );
    confirm.hidden = !stale || !cost || !!other.error;
    const delta = cost && other.total - cost.total;
    output.value = !quote
      ? 'Chọn lịch hợp lệ trong tương lai. Nếu nhận trả cùng ngày, cần ít nhất 4 giờ.'
      : quote.policy?.allowed === false
        ? 'Lịch này cần gói lễ. Đổi lịch hoặc xem gói ở trang xe.'
        : !cost
          ? failed
            ? 'Chưa tải được giá theo lịch. Kiểm tra lại trên trang xe.'
            : 'Đang tính giá…'
          : other.error ||
            (stale
              ? 'Bạn đã đổi xe, lịch hoặc điểm nhận. Kiểm tra lại báo giá bên kia trước khi so.'
              : delta === 0
                ? 'Hai tổng bằng nhau.'
                : 'Tổng Car Match ' + (delta > 0 ? 'thấp' : 'cao') + ' hơn ' + fmtVND(Math.abs(delta)) + '.');
    el('[data-km]').textContent = cost
      ? 'Giá Car Match tạm tính theo lịch, chưa gồm chi phí sử dụng và khoản phát sinh. ' +
        (cost.allowance && row.km_surcharge != null
          ? 'Hạn mức dự kiến ' + cost.allowance + ' km, vượt ' + fmtVND(row.km_surcharge) + '/km. '
          : 'Hỏi hạn mức km theo ca. ') +
        'Cọc giữ lịch tính riêng. Dấu — là khoản cần xác nhận.'
      : '';
    book.hidden = !quote;
    fallback.hidden = !!quote;
    if (quote) {
      book.href = quote.href;
      book.textContent = (cost ? 'Xem lịch và đặt ' : 'Kiểm tra lịch ') + vehicle.selectedOptions[0].text;
    } else book.removeAttribute('href');
  }
  form.onsubmit = (e) => e.preventDefault();
  form.oninput = refresh;
  fetch('/data/vehicles.json')
    .then((r) => (r.ok ? r.json() : []))
    .then((data) => {
      if (form.oninput !== refresh) return;
      rows = data.filter(
        (v) => v.published && v.daily_base_price > 0 && !['inactive', 'retired'].includes(v.status),
      );
      if (!rows.length) return;
      vehicle.replaceChildren(
        ...rows.map((v) => new Option((v.display_name || v.slug).replace(/Vinfast/i, 'VinFast'), v.slug)),
      );
      vehicle.value =
        rows.find((r) => r.slug === params.get('car'))?.slug ||
        rows.find((r) => r.slug === 'vinfast-vf3-2025')?.slug ||
        rows[0].slug;
      refresh();
      form.hidden = false;
    })
    .catch(() => {
      fallback.hidden = false;
    });
  loadHolidayRules()
    .then((data) => {
      rules = data;
    })
    .catch(() => {
      failed = true;
    })
    .finally(() => {
      if (rows.length && form.oninput === refresh) refresh();
    });
}
