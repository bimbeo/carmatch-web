import { fmtVND } from './rentalPricing.ts';

function offset(iso, days) {
  const d = new Date(iso + 'T00:00:00Z');
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

const short = iso => iso.slice(8) + '/' + iso.slice(5, 7);
const future = ({ from, start }, { today, hour }) => from > today || (from === today && start > hour);

// These are editable examples. Restrictions and surcharges always come from the pricing service.
export function seasonOptions(season, now) {
  for (let year = Number(now.today.slice(0, 4)); year <= Number(now.today.slice(0, 4)) + 1; year++) {
    const option = (label, from, nights, start = 8) => ({ label, from, to: offset(from, nights), start, end: 20 });
    let options;
    if (season === 'september') {
      const date = year + '-09-02';
      options = [option('2 ngày', date, 1), option('3 ngày', date, 2)];
    } else if (season === 'january') {
      const date = year + '-01-01';
      options = [option('Trong ngày', date, 0), option('2 ngày', date, 1), option('3 ngày', date, 2)];
    } else {
      // Use a weekend in the season, without assuming any lunar dates or festival openings.
      const summer = season === 'summer';
      const anchor = year + (summer ? '-06-01' : '-02-15');
      const lower = anchor > now.today ? anchor : now.today;
      const saturday = offset(lower, (6 - new Date(lower + 'T00:00:00Z').getUTCDay()) % 7);
      const weekend = saturday === now.today && now.hour >= (summer ? 8 : 7) ? offset(saturday, 7) : saturday;
      if (weekend > year + (summer ? '-08-31' : '-03-31')) continue;
      options = summer
        ? [option('Thứ 7 – CN', weekend, 1), option('Thứ 6 – CN', offset(weekend, -1), 2)]
        : [option('Nhận sáng', weekend, 0, 7), option('Nhận tối trước', offset(weekend, -1), 1, 20)];
    }
    const usable = options.filter(o => future(o, now));
    if (usable.length) return usable;
  }
  return [];
}

export function mountSeasonOptions(element, form, now, refresh) {
  const season = element.dataset.season;
  if (!season) return;
  const group = form.querySelector('[data-presets]');
  const windows = form.querySelector('[data-windows]');
  const fields = ['from', 'to', 'pickupHour', 'returnHour'].map(key => form.elements.namedItem(key));
  const fill = values => fields.forEach((field, i) => { field.value = values[i]; });
  const button = (container, text, values) => {
    const b = form.ownerDocument.createElement('button');
    b.type = 'button';
    b.textContent = text;
    b.onclick = () => { fill(values); refresh(); };
    container.appendChild(b);
    return b;
  };

  group.replaceChildren();
  const options = seasonOptions(season, now);
  const presets = options.map((o, i) => {
    const values = [o.from, o.to, String(o.start), String(o.end)];
    if (i === 0 && !fields[0].value) fill(values);
    return { b: button(group, o.label, values), values };
  });
  let lastWindows = '';
  return (policy, current) => {
    for (const {b, values} of presets) {
      b.setAttribute('aria-pressed', String(fields.every((field, i) => field.value === values[i])));
    }
    const choices = policy && !policy.allowed ? policy.windows.filter(w =>
      future({ from: w.pickup_date, start: 8 }, current)) : [];
    const key = JSON.stringify(choices);
    if (lastWindows === key) return;
    lastWindows = key;
    windows.replaceChildren();
    windows.hidden = !choices.length;
    for (const w of choices) {
      button(windows, short(w.pickup_date) + ' – ' + short(w.return_date), [w.pickup_date, w.return_date, '8', '20']);
    }
  };
}

export function seasonQuote(cost, policy, car) {
  const lines = [];
  if (cost.holiday || policy.matchedWindow) {
    lines.push((policy.matchedWindow ? 'Điều chỉnh gói lễ ' : 'Phụ thu lễ ') + fmtVND(cost.holiday) + ' đã cộng vào tổng');
  }
  if (cost.allowance !== null && !policy.matchedWindow) {
    lines.push('Hạn mức ' + cost.allowance + ' km' + (cost.billingDays > 1 ? ' nếu cộng dồn' : '') +
      (Number.isFinite(car.km_surcharge) ? ' · Vượt ' + fmtVND(car.km_surcharge) + '/km' : ''));
  } else {
    lines.push('Hỏi hạn mức km theo gói hoặc ca thuê');
  }
  return lines.join('\n');
}
