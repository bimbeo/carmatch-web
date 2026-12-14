import { RENTAL_MONTH_OPTIONS } from '../../src/data/monthlyTerms.mjs';

const guides = new Map([
  ['thue-xe-thang-nhieu-nguoi-lai', ['project', 'Dự tính tiền thuê cho xe dùng chung', 'mitsubishi-xpander-2023', 3]],
  ['thue-xe-3-6-12-thang-ha-noi', ['term', 'So tiền thuê 3, 6 và 12 tháng', 'vinfast-vf3-2025', 3]],
  ['thue-xe-cho-du-an-ngan-han-ha-noi', ['project', 'Tính tiền xe cho dự án', 'mitsubishi-xpander-2023', 2]],
  ['mau-yeu-cau-bao-gia-thue-xe-thang', ['rfq', 'Lập yêu cầu báo giá thuê xe', 'vinfast-vf5-2025', 3]],
  ['thue-xe-thang-doi-xe-huy-som', ['change', 'Dự tính chi phí nếu đổi sang xe khác', 'mitsubishi-xpander-2023', 1]],
  ['thue-xe-thang-co-xuat-hoa-don-khong', ['invoice', 'Tách tiền thuê, VAT và cọc', 'vinfast-vf5-2025', 1]],
]);

export function monthlyForm(slug) {
  const guide = guides.get(slug);
  if (!guide) return '';
  const [intent, title, model, duration] = guide;
  const shared = slug === 'thue-xe-thang-nhieu-nguoi-lai';
  const project = intent === 'project', rfq = intent === 'rfq';
  const individual = intent === 'term' || intent === 'change';
  return `<cm-trip-guide class="rental-price-guide month-guide" id="du-toan-thang" data-tool="monthly" data-model="${model}">
    <h2>${title}</h2>
    <form hidden action="/thue-xe-thang#monthly-builder" method="get">
      <input type="hidden" name="guide" value="monthly">
      <input type="hidden" name="intent" value="${intent}">
      <label class="wide">Mẫu xe<select name="vehicle" required></select></label>
      <label>Ngày nhận<input type="date" required name="start"></label>
      <label>Thời hạn<select name="months">${RENTAL_MONTH_OPTIONS.map(m => `<option value="${m}"${m === duration ? ' selected' : ''}>${m} tháng</option>`).join('')}</select></label>
      <label>Người thuê<select name="audience"><option value="business">Công ty</option><option value="personal"${individual ? ' selected' : ''}>Cá nhân</option></select></label>
      <label>Số xe<input type="number" name="units" required min="1" max="50" inputmode="numeric" value="${rfq ? 2 : 1}"></label>
      ${project || rfq ? `<label>Km/xe mỗi kỳ<input type="number" name="km" required min="1" max="50000" inputmode="numeric" value="${shared ? 3020 : project ? 4200 : 3500}"></label>
      <label>Người lái/xe<input type="number" name="drivers" required min="1" max="99" inputmode="numeric" value="${shared ? 2 : project ? 3 : 1}"></label>` : '<input type="hidden" name="km" value="4000"><input type="hidden" name="drivers" value="1">'}
      <output aria-live="polite"></output>
      <p>${intent === 'change' ? 'Chỉ ước tính xe mới. Hai bên đối soát hợp đồng cũ riêng. ' : ''}Mỗi kỳ 30 ngày. Giá xe chưa gồm VAT. Car Match xác nhận lịch, thuế và phí từng kỳ.</p>
      <button type="submit" data-blog-action="monthly_guide_quote">Dùng lịch này để hỏi giá →</button>
      ${rfq ? `<a class="wide" data-rfq download="yeu-cau-bao-gia-xe-thang.txt" href="/tai-lieu/yeu-cau-bao-gia-xe-thang.txt">Tải mẫu theo lịch đã chọn (.txt)</a>
        <a class="wide" download href="/tai-lieu/so-ba-bao-gia-xe-thang.html">Tải bảng so 3 báo giá dùng ngoại tuyến</a>` : ''}
    </form>
    <p data-fallback><a href="/thue-xe-thang#monthly-pricing">Xem bảng giá tháng và chọn xe →</a></p>
  </cm-trip-guide>`;
}
