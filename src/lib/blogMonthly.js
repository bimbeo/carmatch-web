import { monthlyBudget, monthlyRequest, monthlyToday, shiftDay, dateLabel } from './monthlyGuide.ts';
import { estimatedMonthlyVat, monthlyDeposit, MONTHLY_VAT_LABEL } from '../data/monthlyTerms.mjs';

const money = n => n.toLocaleString('vi-VN') + 'đ';

export function requestText(request, vehicle) {
  return `YÊU CẦU BÁO GIÁ THUÊ Ô TÔ TỰ LÁI THEO THÁNG
Đơn vị / người liên hệ ..................................................
Địa điểm nhận và trả ....................................................
Phạm vi tuyến, mục đích sử dụng .........................................
Hạn nhận báo giá ........................................................

Nhận ngày ${dateLabel(request.start)}. Thời hạn ${request.months} tháng.
Cần ${request.units} xe, mẫu tham chiếu ${vehicle}. Nếu đề xuất xe khác, xin ghi rõ phiên bản và số chỗ.
Nhu cầu mỗi xe ${request.km} km/30 ngày, ${request.drivers} người lái. Xin xác nhận điều kiện đăng ký lái xe.

Xin ghi tách từng khoản
- Giá mỗi xe cho 30 ngày trước VAT, VAT và tổng sau thuế. Kỳ thanh toán, chứng từ và hạn hiệu lực.
- Định mức km, đơn giá vượt và cách tính theo từng xe, từng kỳ.
- Cọc từng xe, điều kiện khấu trừ, đối soát và lịch hoàn phần còn lại.
- Phí giao nhận, phí một lần, bảo dưỡng và chi phí phát sinh.
- Khi xe nằm xưởng, có xe thay thế không, thời gian đáp ứng và phí nếu có.
- Điều kiện gia hạn, đổi mẫu, trả sớm và thời gian phải báo trước.
Xin gửi kèm hợp đồng mẫu và đầu mối phụ trách hóa đơn công ty.`;
}

export async function mountMonthlyGuide(root, form) {
  const { start, audience, units, vehicle } = form.elements;
  const download = form.querySelector('[data-rfq]');
  const output = form.querySelector('output');
  const fallback = root.querySelector('[data-fallback]');
  start.min = monthlyToday();
  if (!start.value) start.value = shiftDay(start.min, 1);
  try {
    const response = await fetch('/data/vehicles.json');
    if (!response.ok) return;
    const rows = await response.json();
    // Only offer named models represented in the monthly price table.
    const models = ['vinfast-vf3-2025', 'vinfast-fadil-2021', 'vinfast-vf5-2025', 'mitsubishi-xpander-2023', 'vinfast-vf6'];
    const cars = models.map(slug => rows.find(v => v.slug === slug && v.published && !['inactive', 'retired'].includes(v.status)
      && monthlyBudget(v.monthly_sale_price, 1, 1))).filter(Boolean);
    if (!cars.length || !root.isConnected) return;
    const previous = vehicle.value || root.dataset.model;
    vehicle.replaceChildren(new Option('Chọn mẫu xe', ''), ...cars.map(v =>
      new Option(v.display_name.replace(/Vinfast/i, 'VinFast').replace(/^Mitsubishi /i, '') + ' · ' + money(v.monthly_sale_price), v.slug)));
    vehicle.value = cars.some(c => c.slug === previous) ? previous : '';
    const refresh = () => {
      units.readOnly = audience.value === 'personal';
      if (units.readOnly) units.value = '1';
      const request = monthlyRequest(new URLSearchParams(new FormData(form)));
      const car = cars.find(c => c.slug === vehicle.value);
      if (download) download.removeAttribute('href');
      if (!request || !form.matches(':valid') || !car) {
        output.value = 'Chọn mẫu xe, ngày nhận từ hôm nay và kiểm tra các ô số.';
        return;
      }
      const { months, units: count, start: day, intent, km } = request;
      const { perPeriod, total } = monthlyBudget(car.monthly_sale_price, count, months);
      const tax = estimatedMonthlyVat(perPeriod);
      const deposit = monthlyDeposit(car.display_name);
      const line = (label, value, strong = false) => {
        const row = document.createElement('span');
        const amount = document.createElement('b');
        row.className = strong ? 'month-total' : 'month-cost';
        amount.textContent = value;
        row.append(label, amount);
        return row;
      };
      const rows = [
        line(`${count} xe × ${months} kỳ, chưa VAT`, money(total)),
        line(`VAT ${MONTHLY_VAT_LABEL} mỗi kỳ`, money(tax)),
        line('Mỗi kỳ gồm VAT', money(perPeriod + tax), true),
        line('Cọc riêng, tham khảo', deposit ? money(deposit * count) : 'Theo báo giá'),
      ];
      if (intent === 'term') {
        for (const n of [3, 6, 12].filter(n => n !== months)) {
          rows.push(line(`${n} kỳ, chưa VAT`, money(perPeriod * n)));
        }
      } else if (intent === 'project' || intent === 'rfq') {
        rows.push(line(km > 4000 ? 'Dự kiến vượt mỗi xe/kỳ' : 'Còn trong gói mỗi xe/kỳ', Math.abs(km - 4000).toLocaleString('vi-VN') + ' km'));
      } else if (intent === 'invoice' && deposit) {
        rows.push(line('Kỳ đầu nếu nộp cả cọc', money(perPeriod + tax + deposit * count)));
      }
      rows.push(line(`Mốc sau ${months * 30} ngày`, dateLabel(shiftDay(day, months * 30))));
      output.replaceChildren(...rows);
      if (download) download.href = 'data:text/plain;charset=utf-8,' + encodeURIComponent('\uFEFF' + requestText(request, car.display_name.replace(/Vinfast/i, 'VinFast')));
    };
    form.oninput = refresh;
    form.onsubmit = event => {
      refresh();
      if (!monthlyRequest(new URLSearchParams(new FormData(form))) || !form.checkValidity()) event.preventDefault();
    };
    form.hidden = false;
    fallback.hidden = true;
    refresh();
  } catch {
    form.hidden = true;
    fallback.hidden = false;
  }
}
