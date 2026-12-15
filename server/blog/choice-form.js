import { RENTAL_PICKUP_AREAS } from '../../src/data/rentalPickupAreas.mjs';
import { totalLimits, comparisons, priceGuideSlug } from '../../src/data/choiceOptions.mjs';

function hours(defaultHour) {
  return Array.from({ length: 17 }, (_, i) => i + 7)
    .map((h) => `<option value="${h}"${h === defaultHour ? ' selected' : ''}>${h}h00</option>`)
    .join('');
}

export function choiceForm(slug) {
  const budget = slug === priceGuideSlug;
  const pair = Object.hasOwn(comparisons, slug) ? comparisons[slug] : null;
  if (!budget && !pair) return '';
  const head = budget ? 'Lọc xe theo tổng tiền thuê' : pair.title;
  const limits = totalLimits
    .map(
      ([value, label]) =>
        `<option value="${value}"${value === '999999' ? ' selected' : ''}>${label}</option>`,
    )
    .join('');
  const areas = RENTAL_PICKUP_AREAS.map(({ id, label }) => `<option value="${id}">${label}</option>`).join(
    '',
  );
  const picks = [2, 3, 4, 5, 6, 7]
    .map((n) => `<option${n === pair?.seats ? ' selected' : ''}>${n}</option>`)
    .join('');
  return `<link rel="stylesheet" href="/rental-price-guide.css">
    <cm-trip-guide class="rental-price-guide provider-guide choice-guide" id="lich-thue" data-tool="choice" data-article="${slug}">
      <h2>${head}</h2>
      <form method="get" action="/xe" data-cta="${budget ? 'price-guide-schedule-search' : 'comparison_fleet_search'}">
        <label>Ngày nhận<input name="from" type="date" required></label>
        <label>Giờ nhận<select name="pickupHour">${hours(8)}</select></label>
        <label>Ngày trả<input name="to" type="date" required></label>
        <label>Giờ trả<select name="returnHour">${hours(20)}</select></label>
        <label class="wide">Giao nhận<select name="hub">${areas}<option value="delivery">Giao tận nơi nội thành</option></select></label>
        <label class="wide" data-direction>Chiều tính phí<select name="direction">
          <option value="roundtrip">Hai chiều</option><option value="pickup">Chỉ giao xe</option><option value="return">Chỉ nhận lại xe</option>
        </select></label>
        <label class="wide" data-point hidden>Điểm tự nhận hoặc trả ở chiều kia<select name="point">${areas.replace(/<option value="noi-bai">[^<]+<\/option>/, '')}</select></label>
        ${
          budget
            ? `<label>Số chỗ<select name="seatFilter"><option value="">Tất cả</option><option>4</option><option>5</option><option>7</option></select></label>
          <label>Tổng cả kỳ thuê<select name="maxTotal"><option value="">Tất cả</option>${limits}</select></label>`
            : `<input type="hidden" name="seatFilter" value="7" disabled><label class="${pair.key === 'seats' ? 'wide' : ''}">Số người tính cả lái xe<select name="people">${picks}</select></label>
          ${pair.key === 'seats' ? '' : `<label>Tổng km dự kiến<input type="number" min="0" max="50000" step="1" name="km" value="${pair.key === 'ev' ? 290 : 0}" required></label>`}`
        }
        <p class="wide">Giá gồm tiền thuê và giao nhận đã chọn, trước ưu đãi. Tính riêng phí vượt km, xăng hoặc sạc ngoài gói, cầu đường và gửi xe. Kiểm tra lịch trống trên trang xe.</p>
        <output aria-live="polite" hidden></output>
        ${budget ? '' : `<div class="wide choice-results" data-results hidden></div>`}
        <button type="submit">${budget ? 'Xem xe trong ngân sách' : 'Xem tất cả xe cùng lịch'}</button>
      </form>
      ${
        budget
          ? `<div class="choice-links">
        <a href="/bang-gia/thue-xe-tu-lai-ha-noi-theo-thang-du-lieu" data-blog-action="price_guide_study">So giá cuối tuần qua 248 đơn</a>
        <a href="/cong-cu/tinh-chi-phi-thue-xe-tu-lai" data-blog-action="price_guide_calculator">So chi phí hai xe</a>
        <a href="/thue-xe-tu-lai-theo-tuan-ha-noi" data-blog-action="price_guide_week">Giá thuê theo tuần</a>
        <a href="/thue-xe-7-cho-tu-lai-ha-noi" data-blog-action="price_guide_seven_seat">Xe 7 chỗ</a>
        <a href="/blog/thue-xe-tu-lai-nua-ngay-ha-noi" data-blog-action="price_guide_half_day">Giá nửa ngày</a>
      </div>`
          : `<a data-cargo href="/tai-lieu/so-sanh-cop-xe-thue-theo-vali">Ước tính chỗ cho hành lý →</a>`
      }
    </cm-trip-guide>`;
}
