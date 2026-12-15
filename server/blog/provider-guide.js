export const providerSlug = 'don-vi-thue-xe-tu-lai-ha-noi-nen-chon-ben-nao';
export const providerGuide = {
  title: 'Thuê xe tự lái Hà Nội nên chọn bên nào?',
  seoTitle: 'So sánh giá thuê xe tự lái Hà Nội cùng lịch',
  seoDescription:
    'So giá thuê, giao nhận, phí bắt buộc và cọc giữ lịch của Car Match với báo giá bạn có. Xem cách đối chiếu hạn mức km trước khi đặt xe tại Hà Nội.',
  excerpt:
    'Chọn cùng mẫu xe, giờ nhận trả và điểm giao. Cộng tiền thuê với phí bắt buộc và phí giao nhận của từng bên. Tách tiền cọc để biết cả chi phí chuyến đi lẫn số tiền cần chuẩn bị.',
  updatedAt: '2026-12-13T22:30:00+07:00',
  categories: ['Kinh nghiệm thuê xe'],
  ctaTitle: 'Đã chọn được mức giá phù hợp?',
  ctaDescription:
    'Kiểm tra lịch trống và xác nhận lại hạn mức km, tiền cọc cùng điểm nhận xe trước khi chuyển tiền.',
  ctaPrimaryUrl: '/xe',
  ctaPrimaryLabel: 'Chọn xe theo lịch',
  bodyHtml: `<h2>So hai báo giá trong một phút</h2>
  <p>Ví dụ ngày 13/12/2026, danh mục Car Match niêm yết VF3 2025 ở mức 600.000đ/ngày. Với một ngày thường từ 8h đến 20h, giao và nhận lại trong nội thành Hà Nội tạm tính 100.000đ mỗi chiều, tổng dự kiến là 800.000đ. Nếu tự trả tại Times City, tổng còn 700.000đ. Hãy hỏi trước nơi được dừng để giao xe.</p>
  <p>Giả sử bạn nhận một báo giá 750.000đ đã gồm hai chiều. Báo giá đó thấp hơn 50.000đ khi so cùng cách giao xe. Nếu 750.000đ chưa gồm phí giao, chưa thể kết luận. Con số này chỉ minh họa cách tính.</p>
  <h2>Car Match hay đặt qua ứng dụng?</h2>
  <p>Nếu đang xem Mioto, Sigo, Green Future hoặc một đơn vị địa phương, hãy lưu màn hình báo giá cuối, tên mẫu xe, thời điểm xem và điều kiện đi kèm. Công cụ trên chỉ tính từ giá Car Match và số bạn nhập. Giá của bên khác có thể thay đổi khi đổi lịch hoặc áp mã.</p>
  <div class="table-wrap"><table><thead><tr><th>Khoản cần so</th><th>Cách kiểm tra hai báo giá</th></tr></thead><tbody>
  <tr><td>Thời gian</td><td>Ghi cả giờ lấy và trả. Đổi từ 20h sang sáng hôm sau có thể làm thay đổi số ngày tính tiền.</td></tr>
  <tr><td>Giao nhận</td><td>So cùng hai địa chỉ và cùng số chiều. Nếu tự lấy xe, cộng chi phí đi đến điểm nhận và về nhà sau khi trả.</td></tr>
  <tr><td>Hạn mức km</td><td>Hỏi hạn mức cả chuyến và phí mỗi km vượt. Nếu đi 340 km mà chỉ gồm 300 km, cộng tiền cho 40 km theo đơn giá trong báo giá.</td></tr>
  <tr><td>Tiền cọc</td><td>Tách cọc giữ lịch được trừ vào tiền thuê với khoản bảo đảm khi nhận xe. Hỏi thời điểm hoàn và trường hợp khấu trừ.</td></tr>
  <tr><td>Đổi lịch và va quệt</td><td>Đối chiếu hạn hủy, phí đổi giờ, mức miễn thường và người xử lý sự cố trên hợp đồng của đúng xe.</td></tr>
  </tbody></table></div>
  <h2>Khi nào nên hỏi trực tiếp đơn vị giao xe?</h2>
  <p>Nếu đi 6 người với xe đẩy và vali lớn, gửi số đo và hỏi ảnh khoang sau khi giữ đủ ghế. Dùng <a href="/tai-lieu/so-sanh-cop-xe-thue-theo-vali">sơ đồ xếp hành lý cho 6 mẫu xe</a> trước khi chọn. Với khách ở <a href="/thue-xe-tu-lai-vinhomes-ocean-park">Ocean Park</a>, phân biệt điểm tự nhận và phí giao tới tòa.</p>
  <p>Nếu còn linh hoạt giờ và địa điểm, hãy so thêm các xe tự nhận gần nhà. Nếu dùng đều 30 ngày, đối chiếu thêm <a href="/thue-xe-thang">giá thuê tháng</a>, giới hạn km và VAT.</p>
  <h2>Cần hỏi gì trước khi giữ xe?</h2>
  <p>“Tôi cần xe 5 chỗ từ 8h thứ Bảy đến 20h Chủ nhật, nhận và trả tại cùng một sảnh ở Hà Nội, dự kiến đi 340 km. Xin báo tổng sau phí hai chiều, giới hạn km, giá vượt km, cọc giữ lịch và khoản bảo đảm khi nhận xe.” Thay ngày cụ thể và điểm giao trước khi gửi.</p>
  <p>Đối chiếu <a href="/blog/phi-an-khi-thue-xe-tu-lai-hoi-gi-truoc-khi-coc">các phí có thể phát sinh</a> và giữ <a href="/tai-lieu/mau-bien-ban-ban-giao-oto-tu-lai">biên bản kèm mã ảnh</a> cho cả hai lần bàn giao.</p>`,
};

export function providerForm() {
  const hours = (hour) =>
    Array.from(
      { length: 17 },
      (_, i) => `<option value="${i + 7}"${i + 7 === hour ? ' selected' : ''}>${i + 7}:00</option>`,
    ).join('');
  const fields = [
    ['rent', 'Tiền thuê sau ưu đãi'],
    ['delivery', 'Phí giao nhận'],
    ['fees', 'Phí bắt buộc khác'],
    ['hold', 'Cọc giữ lịch (nếu biết)'],
  ];
  return `<link rel="stylesheet" href="/rental-price-guide.css">
 <cm-trip-guide id="so-bao-gia" data-tool="provider" class="rental-price-guide provider-guide">
 <h2>So báo giá theo lịch thuê</h2>
 <form hidden autocomplete="off">
 <label class="wide">Xe tại Car Match<select name="vehicle"></select></label>
 <label>Ngày nhận<input name="from" type="date"></label><label>Giờ nhận<select name="pickupHour">${hours(8)}</select></label>
 <label>Ngày trả<input name="to" type="date"></label><label>Giờ trả<select name="returnHour">${hours(20)}</select></label>
 <label class="wide">Giao nhận tại Hà Nội<select name="handover">
 <option value="self">Tự nhận và trả tại Times City</option><option value="pickup">Giao tận nơi, trả tại Times City</option>
 <option value="return">Nhận tại Times City, trả tận nơi</option><option value="roundtrip">Giao và trả tận nơi</option>
 <option value="airport-pickup">Nhận tại Nội Bài, trả tại Times City</option>
 <option value="airport-return">Nhận tại Times City, trả tại Nội Bài</option>
 <option value="airport-roundtrip">Nhận và trả tại Nội Bài</option></select></label>
 <div class="wide quote-inputs"><strong id="other-price">Báo giá khác cho cùng lịch (đồng)</strong><p>Nhập 0 nếu đã gồm phí. Để trống khi chưa rõ. Dữ liệu chỉ dùng trên trang này.</p>
 <div>${fields.map(([key, name]) => `<label>${name}<input type="text" name="${key}" maxlength="13" inputmode="numeric" placeholder="Chưa nhập"></label>`).join('')}</div></div>
 <div class="wide quote-grid" role="group" aria-label="Đối chiếu các khoản bằng đồng"><span>Khoản phí</span><strong>Car Match</strong><strong>Bên khác</strong>
 ${['Tiền thuê', 'Giao nhận', 'Phí khác', 'Tổng dự kiến', 'Cọc giữ lịch'].map((s, i) => `<span>${s}</span><b data-cm="${i}">—</b><b data-other="${i}">—</b>`).join('')}</div>
 <output aria-live="polite"></output>
 <button class="wide" type="button" data-recheck hidden>Báo giá này áp dụng cho lịch mới</button>
 <p class="wide" data-km></p>
 <a class="wide family-book" data-book data-blog-action="provider_quote_booking" hidden>Xem lịch và đặt xe</a>
 </form>
 <a data-fallback href="/xe">Xem xe và giá theo lịch →</a></cm-trip-guide>`;
}
