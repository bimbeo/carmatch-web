import { provincialForm } from './provincial-form.js';
import { monthlyForm } from './monthly-form.js';
import { driverForm } from './driver-form.js';
import { airportGuideForm } from './airport-guide-form.js';
import { familyForm } from './family-form.js';
import { durationForm } from './duration-form.js';

const compare = '/cong-cu/tinh-chi-phi-thue-xe-tu-lai';
const schedules = new Map([
  ['thue-xe-tu-lai-cho-gia-dinh-co-tre-nho', ['So xe cho gia đình', '/xe', 'Xem xe theo lịch']],
  ['thue-xe-7-cho-di-du-7-nguoi-va-hanh-ly', ['Chọn lịch cho nhóm 7 người', '/xe', 'Xem giá xe 7 chỗ', { seatFilter: 7 }]],
  ['thue-xe-dien-khong-co-cho-sac-tai-nha', ['VF 3 hay Fadil?', compare, 'So giá hai xe', { car: 'vinfast-vf3-2025', other: 'vinfast-fadil-2021' }]],
  ['chi-phi-thue-xe-tu-lai-di-ha-giang', ['Dự trù tiền xe đi Hà Giang', compare, 'So Raize và Xpander', { car: 'toyota-raize-2022', other: 'mitsubishi-xpander-2023' }]],
]);

const css = '<link rel="stylesheet" href="/rental-price-guide.css">';
export function decisionTool(slug) {
  const guide = provincialForm(slug) || monthlyForm(slug) || driverForm(slug) || airportGuideForm(slug) || durationForm(slug) || familyForm(slug);
  if (guide) return css + guide;
  if (slug === 'bao-lau-sau-khi-tra-xe-duoc-hoan-coc') {
    return css + `<cm-trip-guide class="rental-price-guide" data-tool="refund" id="doi-soat-coc" hidden>
      <h2>Đối chiếu tiền bảo đảm</h2>
      <p>Thay số mẫu bằng số trên biên nhận. Chỉ tính tiền bảo đảm, bỏ qua tiền giữ lịch đã trừ vào tiền thuê.</p>
      <form>
        <label>Đã giao (đ)<input name="security" type="number" min="0" max="999999999" inputmode="numeric" value="15000000" required></label>
        <label>Đã đồng ý khấu trừ (đ)<input name="deductions" type="number" min="0" max="999999999" inputmode="numeric" value="150000" required></label>
        <label>Đã nhận lại (đ)<input name="returned" type="number" min="0" max="999999999" inputmode="numeric" value="14500000" required></label>
        <output aria-live="polite"></output>
      </form>
      <p>Số liệu chỉ tính trên thiết bị của bạn. Liên hệ Car Match để xác nhận khoản chênh và ngày xử lý.</p>
    </cm-trip-guide>`;
  }
  if (slug === 'thue-xe-tu-lai-duoc-di-bao-nhieu-km-moi-ngay') {
    return css + `<cm-trip-guide class="rental-price-guide" data-tool="odo" id="tinh-phi-vuot-km">
      <h2>Tính phí vượt km từ số ODO</h2>
      <p>Thay số ví dụ bằng số trên biên bản giao, trả xe. Dùng tổng hạn mức nếu được cộng dồn. Nếu tính riêng từng ngày, nhập số đầu và cuối từng ngày rồi cộng các khoản phí.</p>
      <form>
        <label>ODO lúc nhận (km)<input type="number" name="odoStart" required min="0" max="9999999" step="1" inputmode="numeric" value="40000"></label>
        <label>ODO lúc trả (km)<input type="number" name="odoEnd" required min="0" max="9999999" step="1" inputmode="numeric" value="41320"></label>
        <label>Hạn mức (km)<input type="number" name="allowance" required min="0" max="9999999" step="1" inputmode="numeric" value="1200"></label>
        <label>Phí vượt (đ/km)<input type="number" name="rate" required min="0" max="999999" step="1" inputmode="numeric" value="3000"></label>
        <output aria-live="polite">Lấy số km đã đi trừ hạn mức. Nếu kết quả dương, nhân số km vượt với đơn giá.</output>
      </form>
      <p>Ví dụ với cùng hạn mức 1.200 km, nếu nhận ở 40.000 km và trả ở 41.050 km thì còn dư 150 km, phí vượt là 0đ. Xác nhận hạn mức và đơn giá trên hợp đồng của xe.</p>
      <a href="/chinh-sach">Xem chính sách thuê xe →</a>
      <a href="/cong-cu/tinh-chi-phi-thue-xe-tu-lai">So chi phí hai xe theo quãng đường →</a>
    </cm-trip-guide>`;
  }
  if (slug === 'thue-xe-dien-tra-xe-can-bao-nhieu-pin') {
    return css + `<cm-trip-guide class="rental-price-guide" data-tool="battery">
      <h2>Đối chiếu pin lúc trả xe</h2>
      <p>Nhập mức đã hẹn với Car Match và số trên đồng hồ. Hai số bên dưới chỉ là ví dụ.</p>
      <form>
        <label>Mức hẹn (%)<input type="number" name="target" min="0" max="100" step="1" required value="82" inputmode="numeric"></label>
        <label>Thực tế (%)<input type="number" name="actual" min="0" max="100" step="1" required value="70" inputmode="numeric"></label>
        <output aria-live="polite">Lấy mức hẹn trừ mức thực tế để tính số điểm phần trăm còn thiếu.</output>
      </form>
      <a href="/tai-lieu/checklist-nhan-tra-xe-tu-lai">Mở phiếu kiểm tra bàn giao →</a>
    </cm-trip-guide>`;
  }
  if (slug === 'thue-xe-tu-lai-doi-gio-doi-ngay') {
    return '<p class="article-guide-action"><a href="https://zalo.me/0971163290" data-blog-action="reschedule_contact">Nhắn Car Match về đơn đã đặt →</a></p>';
  }
  const config = schedules.get(slug);
  if (!config) return '';
  const [heading, action, button, filters = {}] = config;
  const route = slug === 'chi-phi-thue-xe-tu-lai-di-ha-giang';
  return css + `<cm-trip-guide class="rental-price-guide">
    <h2>${heading}</h2>
    <form action="${action}" method="get" data-cta="blog_schedule_${slug}">
      <label>Ngày nhận<input type="date" name="from" required></label>
      <label>Ngày trả<input type="date" name="to" required></label>
      ${route ? `<label>Cả chuyến (km)<input type="number" name="km" min="1" max="99999" value="1000" inputmode="numeric" required></label>
      <label>Đường, đỗ xe (đ)<input type="number" name="road" min="0" max="99999999" value="300000" inputmode="numeric" required></label>` : ''}
      ${Object.entries(filters).map(([name, value]) => `<input type="hidden" name="${name}" value="${value}">`).join('')}
      <input type="hidden" name="pickupHour" value="8">
      <input type="hidden" name="returnHour" value="20">
      <button type="submit">${button}</button>
    </form>
    <p>Tạm tính nhận 8h, trả 20h. Bạn có thể đổi giờ ở bước sau.${route ? ' Số km và phí là ví dụ. Nhập chi phí xăng cho từng xe ở bước sau.' : ''}</p>
  </cm-trip-guide>`;
}
