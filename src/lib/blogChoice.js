import { comparisons, priceGuideSlug } from '../data/choiceOptions.mjs';
import { scheduledOffer } from './rentalDiscovery.ts';
import { fmtVND, loadHolidayRules } from './rentalPricing.ts';
import { initialSchedule, isValidRange, selectionQuery } from './rentalPlanner.ts';
import { readHandover } from './rentalHandover.ts';
import { monthlyToday } from './monthlyGuide.ts';

export function compareChoice(row, spec, range, handover, rules, params, people, km) {
  const [slug, name, seats] = spec;
  if (people > seats) return { name, reason: `Xe ${seats} chỗ, thiếu ${people - seats} chỗ.` };
  if (!row || row.published === false || row.status !== 'available' || !(row.daily_base_price > 0))
    return { name, reason: 'Chưa có giá xe này. Hỏi lại Car Match.' };
  const car = {
    available: true,
    slug,
    price: Number(row.daily_base_price),
    kmPerDay: Number(row.km_per_day),
    kmSurcharge: Number(row.km_surcharge),
  };
  const offer = scheduledOffer(car, range, handover, rules, params);
  if (!offer) return { name, reason: 'Kiểm tra lại giờ nhận và trả xe.' };
  if (offer.restricted) return { name, reason: 'Lịch này cần chọn đúng gói ngày lễ.' };
  if (!offer.cost) return { name, reason: 'Chưa tải được giá theo lịch.', href: offer.href };
  const { total, allowance, delivery } = offer.cost;
  const extra =
    km === 0 ? 0 : allowance && car.kmSurcharge > 0 ? Math.max(km - allowance, 0) * car.kmSurcharge : null;
  return {
    name,
    href: offer.href,
    total,
    allowance,
    delivery,
    extra,
    estimate: extra === null ? null : total + extra,
  };
}

export async function mountChoiceGuide(root, form) {
  const doc = root.ownerDocument;
  const slug = root.dataset.article;
  const pair = comparisons[slug];
  const budget = slug === priceGuideSlug;
  const params = new URLSearchParams(doc.location.search);
  const field = (name) => form.elements.namedItem(name);
  const from = field('from'),
    to = field('to'),
    hub = field('hub'),
    direction = field('direction'),
    point = field('point');
  const output = form.querySelector('output'),
    submit = form.querySelector('button'),
    results = form.querySelector('[data-results]');
  const start = initialSchedule(params, pair?.key === 'mpv' ? 2 : 1);
  from.min = monthlyToday();
  from.value = start.pickupDate;
  to.value = start.returnDate;
  field('pickupHour').value = start.pickupHour;
  field('returnHour').value = start.returnHour;
  for (const name of ['hub', 'direction', 'point', 'seatFilter', 'maxTotal', 'people']) {
    const input = field(name),
      requested = params.get(name);
    if (input && requested && [...input.options].some((o) => o.value === requested))
      input.value = requested;
  }
  if (field('km') && /^\d{1,4}$/.test(params.get('km') || '')) field('km').value = params.get('km');
  // Native GET submission preserves the same campaign as direct booking links.
  for (const key of ['promo', 'utm_source', 'utm_medium', 'utm_campaign']) {
    if (!params.get(key)) continue;
    const field = doc.createElement('input');
    field.type = 'hidden';
    field.name = key;
    field.value = params.get(key);
    form.append(field);
  }
  const article = root.closest('article');
  const linkedSchedules = Array.from(
    article?.querySelectorAll(
      '.choice-table a[href^="/xe/"], a[href^="/thue-xe-7-cho-tu-lai-ha-noi"], .choice-links a, a[href^="/tai-lieu/so-sanh-cop-xe-thue-theo-vali"]',
    ) ?? root.querySelectorAll('.choice-links a, [data-cargo]'),
  );
  let previous = from.value,
    vehicles = null,
    rules = null;
  const message = (text) => {
    output.textContent = text;
    output.hidden = !text;
  };
  function render(event) {
    if (event?.target === from && from.value) {
      if (to.value === previous || to.value < from.value) to.value = from.value;
      previous = from.value;
    }
    to.min = from.value || from.min;
    const paid = ['noi-bai', 'delivery'].includes(hub.value);
    direction.disabled = direction.parentElement.hidden = !paid;
    point.disabled = point.parentElement.hidden = !paid || direction.value === 'roundtrip';
    const range = {
      pickupDate: from.value,
      returnDate: to.value,
      pickupHour: +field('pickupHour').value,
      returnHour: +field('returnHour').value,
    };
    const handover = readHandover(
      new URLSearchParams({ hub: hub.value, direction: direction.value, point: point.value }),
    );
    const valid =
      isValidRange(range) &&
      Date.parse(from.value + 'T' + String(range.pickupHour).padStart(2, '0') + ':00:00+07:00') >
        Date.now();
    submit.disabled = !valid;
    if (results) {
      results.replaceChildren();
      results.hidden = true;
    }
    const query = valid ? selectionQuery(range, handover, params).toString() : '';
    for (const link of linkedSchedules) link.search = query;
    if (!valid) return message('Chọn giờ nhận trong tương lai và trả xe sau ít nhất 4 giờ.');
    if (budget) return message('');
    const people = +field('people').value;
    const largeGroup = people > 5;
    field('seatFilter').disabled = !largeGroup;
    submit.textContent = largeGroup ? 'Xem xe 7 chỗ cùng lịch' : 'Xem tất cả xe cùng lịch';
    if (field('km') && !field('km').validity.valid)
      return message('Nhập tổng km cả chuyến, từ 0 đến 50.000 km.');
    const km = Number(field('km')?.value || 0);
    if (!vehicles) return message('Đang kiểm tra giá…');
    if (!vehicles.length)
      return message('Chưa tải được danh mục. Mở danh sách xe để kiểm tra giá theo lịch.');
    const cards = pair.cars.map((spec) =>
      compareChoice(
        vehicles.find((v) => v.slug === spec[0]),
        spec,
        range,
        handover,
        rules,
        params,
        people,
        km,
      ),
    );
    const [a, b] = cards;
    const note = [];
    if (a.estimate != null && b.estimate != null) {
      const gap = Math.abs(a.estimate - b.estimate);
      note.push(
        gap
          ? `${a.estimate < b.estimate ? a.name : b.name} thấp hơn ${fmtVND(gap)}${km ? ' sau khi tính km vượt dự kiến' : ''}.`
          : 'Hai xe có cùng chi phí dự kiến.',
      );
      if (gap && people > 1)
        note.push(`Chia ${people} người, chênh khoảng ${fmtVND(Math.round(gap / people))}/người.`);
    }
    if (km && cards.some((c) => c.extra === null))
      note.push('Chưa tính phí vượt km. Hãy hỏi hạn mức của ca thuê này.');
    if (km && cards.some((c) => c.allowance && c.total) && from.value !== to.value)
      note.push('Giả định hợp đồng cho cộng dồn hạn mức km theo ngày.');
    if (cards.some((c) => c.delivery))
      note.push('Đã gồm giao nhận ' + fmtVND(cards.find((c) => c.delivery).delivery) + '.');
    if (cards.every((c) => !c.href))
      note.push(
        people > Math.max(...pair.cars.map((spec) => spec[2]))
          ? 'Thử xe 7 chỗ cho cả nhóm.'
          : 'Thử đổi lịch hoặc xem danh sách xe.',
      );
    message(note.join(' '));
    for (const card of cards) {
      const box = doc.createElement('div');
      const add = (tag, text) => {
        const el = doc.createElement(tag);
        el.textContent = text;
        box.append(el);
        return el;
      };
      add('strong', card.name);
      if (card.reason) add('span', card.reason);
      else {
        add('b', fmtVND(card.total));
        if (km && card.allowance && card.extra !== null) {
          add(
            'span',
            `Gồm ${card.allowance} km. Vượt ${Math.max(0, km - card.allowance)} km, cộng ${fmtVND(card.extra)}.`,
          );
          if (card.extra) add('strong', 'Dự trù ' + fmtVND(card.estimate));
        }
      }
      if (card.href) {
        const link = add('a', 'Xem lịch và đặt');
        link.href = card.href;
        link.setAttribute('aria-label', 'Xem lịch và đặt ' + card.name);
        link.dataset.blogAction = 'compare_to_booking';
      }
      results.append(box);
    }
    results.hidden = false;
  }
  form.oninput = render;
  render();
  if (budget) return;
  const [data, pricing] = await Promise.all([
    fetch('/api/vehicles')
      .then((response) => (response.ok ? response.json() : []))
      .catch(() => []),
    loadHolidayRules().catch(() => null),
  ]);
  if (!root.isConnected || form.oninput !== render) return;
  vehicles = Array.isArray(data) ? data : [];
  rules = pricing;
  render();
}
