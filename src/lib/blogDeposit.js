import { initialSchedule } from './rentalPlanner.ts';
import { monthlyToday } from './monthlyGuide.ts';
import { scheduledOffer } from './rentalDiscovery.ts';
import { readHandover } from './rentalHandover.ts';
import { fmtVND, loadHolidayRules } from './rentalPricing.ts';

export async function mountDepositGuide(root, form) {
  const params = new URLSearchParams(root.ownerDocument.location.search);
  const start = initialSchedule(params, 1);
  const handover = readHandover(params);
  const field = (key) => form.elements.namedItem(key);
  const from = field('from'),
    to = field('to'),
    vehicle = field('vehicle');
  const book = form.querySelector('[data-book]');
  const output = form.querySelector('output');
  const security = form.querySelector('[data-security]');
  const fallback = root.querySelector('[data-fallback]');
  let rows, rules;
  let snapshot = false;
  async function catalog(path) {
    const response = await fetch(path);
    if (!response.ok) throw new Error('Không tải được danh mục');
    const vehicles = await response.json();
    if (!Array.isArray(vehicles)) throw new Error('Danh mục xe chưa sẵn sàng');
    return vehicles;
  }
  try {
    const [data, pricing] = await Promise.all([
      catalog('/api/vehicles').catch(() => {
        snapshot = true;
        return catalog('/data/vehicles.json');
      }),
      loadHolidayRules().catch(() => null),
    ]);
    rows = data.filter(
      (row) =>
        row.published !== false && row.status === 'available' && row.daily_base_price > 0 && row.slug,
    );
    if (!rows.length) return;
    rules = pricing;
  } catch {
    return; // Keep the static example and fleet link accessible.
  }
  if (!root.isConnected) return;
  vehicle.replaceChildren(
    ...rows.map((row) => {
      const option = root.ownerDocument.createElement('option');
      option.value = row.slug;
      option.textContent = (row.display_name || row.slug).replace(/Vinfast/i, 'VinFast');
      return option;
    }),
  );
  vehicle.value =
    rows.find((row) => row.slug === params.get('vehicle'))?.slug ??
    rows.find((row) => row.slug === 'vinfast-vf3-2025')?.slug ??
    rows[0].slug;
  from.min = monthlyToday();
  from.value = start.pickupDate;
  to.value = start.returnDate;
  field('pickupHour').value = start.pickupHour;
  field('returnHour').value = start.returnHour;
  let previous = from.value;
  function update(event) {
    if (event?.target === from && from.value) {
      if (to.value === previous || to.value < from.value) to.value = from.value;
      previous = from.value;
    }
    to.min = from.value || from.min;
    const row = rows.find((item) => item.slug === vehicle.value);
    const offer = scheduledOffer(
      {
        slug: row.slug,
        available: true,
        price: Number(row.daily_base_price),
        kmPerDay: row.km_per_day,
        kmSurcharge: row.km_surcharge,
      },
      {
        pickupDate: from.value,
        returnDate: to.value,
        pickupHour: +field('pickupHour').value,
        returnHour: +field('returnHour').value,
      },
      handover,
      rules,
      params,
    );
    book.hidden = !offer || offer.restricted;
    if (book.hidden) book.removeAttribute('href');
    else book.href = offer.href;
    security.textContent = '';
    if (!offer) output.textContent = 'Chọn giờ nhận trong tương lai và trả xe sau ít nhất 4 giờ.';
    else if (offer.restricted)
      output.textContent = 'Dịp lễ cần chọn đúng gói ngày thuê. Vui lòng đổi lịch.';
    else if (!offer.cost) output.textContent = 'Chưa tải được giá theo lịch. Mở trang xe để kiểm tra lại.';
    else {
      const { total, deposit, remaining, delivery } = offer.cost;
      const note = delivery ? 'Đã gồm phí giao nhận ' + fmtVND(delivery) : 'Tự nhận và trả xe miễn phí';
      output.replaceChildren();
      for (const [label, amount] of [
        ['Tổng dự kiến', total],
        ['Cọc giữ lịch dự kiến', deposit],
        ['Còn trả khi nhận xe', remaining],
      ]) {
        const line = root.ownerDocument.createElement('span');
        const money = root.ownerDocument.createElement('strong');
        money.textContent = fmtVND(amount);
        line.append(label + ' ', money);
        output.append(line);
      }
      output.append(note + (snapshot ? '. Giá lưu sẵn, cần xác nhận lại.' : '.'));
      const condition =
        Array.isArray(row.rental_conditions) &&
        row.rental_conditions.find((line) => /^Đặt cọc tiền .*triệu/i.test(line));
      security.textContent = condition
        ? 'Khi nhận xe, chuẩn bị riêng ' + condition.replace(/^Đặt cọc tiền /i, '')
        : 'Hỏi Car Match về tài sản bảo đảm riêng cho xe này.';
    }
  }
  form.oninput = update;
  form.onsubmit = (event) => event.preventDefault();
  update();
  form.hidden = false;
  fallback.hidden = true;
}
