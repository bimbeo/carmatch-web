export function driverForm(slug) {
  if (slug !== 'thue-xe-co-tai-xe-tinh-gia-the-nao') return '';
  const amount = (name, title, value, max = 999999) => `<label>${title}<input name="${name}" type="number" inputmode="numeric" min="0" max="${max}" step="1" value="${value}" required></label>`;
  return `<cm-trip-guide class="rental-price-guide driver-guide" data-tool="driver" id="so-bao-gia">
    <h2>So hai báo giá có lái</h2>
    <p>Số mẫu tính bằng <strong>nghìn đồng</strong>. Thay bằng báo giá bạn nhận được. Chỉ cộng phần ngoài gói, kể cả tiền ăn nghỉ nếu có.</p>
    <form hidden>
      ${amount('trip', 'Giá theo chuyến', 900)}
      ${amount('bundle', 'Giá gói theo giờ', 1200)}
      ${amount('wait', 'Số giờ chờ tính phí', 2, 999)}
      ${amount('rate', 'Phí mỗi giờ chờ', 120)}
      ${amount('extra', 'Tổng phí khác theo chuyến', 100)}
      ${amount('over', 'Tổng phí ngoài gói giờ', 0)}
      <output aria-live="polite"></output>
      <h3>Hỏi giá Car Match theo lịch</h3>
      <label class="day">Ngày đi<input name="date" type="date" required></label>
      <label>Giờ đón<input name="start" type="time" value="08:00" required></label>
      <label>Giờ kết thúc<input name="end" type="time" value="16:00" required></label>
      <p>Chỉ chuyển ngày và giờ sang bước nhập điểm đón, điểm ghé. Các số mẫu ở trên không phải giá của Car Match.</p>
      <button>Chọn điểm đón và hỏi giá →</button>
    </form>
    <noscript><a href="/thue-xe-co-tai-xe-ha-noi#dat-xe">Liên hệ đặt xe theo ngày</a></noscript>
  </cm-trip-guide>`;
}
