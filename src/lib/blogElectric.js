import { fmtVND } from './rentalPricing.ts';

const number = value => value.toLocaleString('vi-VN', { maximumFractionDigits: 1 });

export function updateElectricExample(panel, params) {
  const fields = [...panel.querySelectorAll('input')];
  const result = panel.querySelector('[data-result]');
  if (panel.dataset.ev === 'trial') {
    result.textContent = `Đã thử ${fields.filter(f => f.checked).length}/${fields.length} mục`;
    return;
  }
  if (fields.some(field => !field.validity.valid)) {
    result.textContent = 'Kiểm tra số đã nhập. Nhập tiền bằng đồng, không dùng dấu phân cách hàng nghìn.';
    return;
  }
  const values = Object.fromEntries(fields.map(field => [field.name, field.valueAsNumber]));
  if (panel.dataset.ev === 'invoice') {
    const { electricity, parking, idle, paid } = values;
    const included = panel.querySelector('select').value === 'included';
    const total = (included ? 0 : electricity) + parking + idle;
    result.textContent = `Khách chịu ${fmtVND(total)}. ` + (paid > total
      ? `Đã trả dư ${fmtVND(paid - total)}. Gửi biên nhận để đối chiếu.`
      : paid === total ? 'Đã trả đủ.' : `Còn lại ${fmtVND(total - paid)}.`);
    return;
  }
  const { initial, target } = values;
  if (panel.dataset.ev === 'route') {
    const { first, second, loss } = values;
    // Work in hundredths of a percentage point, rounding remaining charge down.
    const at = km => Math.floor((initial * 100 - km * Math.round(loss * 10)) / 100);
    const a = at(first), b = at(first + second);
    if (a <= 0 || b <= 0) {
      result.textContent = `Ước tính không đủ pin dự phòng tới trạm ${a <= 0 ? 'A' : 'B'}. Tìm điểm sạc gần hơn.`;
      return;
    }
    result.textContent = `Tới A còn khoảng ${a}%, tới B còn ${b}%. ` + (b < target
      ? `Thiếu ${target - b} điểm phần trăm so với mục tiêu. Tìm trạm sớm hơn.`
      : b === target ? 'Vừa chạm mức dự phòng, chưa tính đường vòng.' : 'Cao hơn mức dự phòng đã chọn.');
    return;
  }
  const { distance, consumption, unit } = values;
  const used = distance * consumption / 100;
  const needed = Math.max(0, used + (target - initial) * 60.13 / 100);
  const charge = Math.round(needed * unit);
  result.textContent = `Limo Green dùng khoảng ${number(used)} kWh. Cần nạp vào pin khoảng ${number(needed)} kWh. Tiền điện tự trả ước tính ${fmtVND(charge)}.`;
  if (panel.open || panel.hasAttribute('data-edited')) {
    params.set('km', String(distance));
    // The comparison may be reversed. Never seed the petrol car with an EV rate.
    const limoFirst = panel.closest('form').elements.namedItem('car').value === 'vinfast-limo-green-2025';
    params.set(limoFirst ? 'rate' : 'otherRate', String(Math.round(charge / distance)));
  }
}
