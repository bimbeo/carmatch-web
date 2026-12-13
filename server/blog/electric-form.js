function field(name, label, initial, max, min = 0, step = 1) {
  return `<label>${label}<input type="number" name="${name}" value="${initial}" min="${min}" max="${max}"
    step="${step}" inputmode="${step === 1 ? 'numeric' : 'decimal'}" required></label>`;
}

function panel(type, title, controls, help) {
  return `<details data-example="ev" data-ev="${type}">
    <summary>${title}</summary>
    <div id="tinh-thu">${controls}</div>
    <p data-result aria-live="polite"></p>
    <p>${help}</p>
  </details>`;
}

export function electricExample(type) {
  switch (type) {
    case 'trial':
      return panel(type, 'Bảng kiểm khi thử xe', [
        'Đỗ xe, mở cửa và lấy đồ trong hầm',
        'Thử ghế sau và điều hòa cùng cả nhà',
        'Xếp hành lý khi đủ người ngồi',
        'Ghi số km và mức pin đầu, cuối ngày',
        'Tính thời gian đi vòng, chờ và sạc',
      ].map(item => `<label class="ev-check"><input type="checkbox">${item}</label>`).join(''),
      'Lựa chọn chỉ giữ trên trang này. Bạn có thể chụp lại để so với xe thứ hai.');
    case 'limo':
      return panel(type, 'Tính điện và tiền sạc Limo Green', `
        <div class="bay-size">
          ${field('distance', 'Cả chuyến (km)', 300, 9999, 1)}
          ${field('consumption', 'kWh/100 km', 18, 99, 0.1, 0.1)}
          ${field('initial', 'Pin nhận (%)', 90, 100)}
          ${field('target', 'Pin trả (%)', 30, 100)}
        </div>
        <label>Tiền điện tự trả (đ/kWh)
          <input name="unit" type="number" inputmode="numeric" min="0" max="99999" value="0" required>
        </label>`,
      'Nhập 0 nếu gói đã gồm điện. Dùng pin 60,13 kWh, bỏ qua hao hụt. Khi so xe, chi phí sạc được làm tròn theo đ/km.');
    case 'invoice':
      return panel(type, 'Đối chiếu một hóa đơn sạc', `
        <label>Tiền điện tại trụ
          <select name="coverage"><option value="included">Đã gồm trong gói</option><option value="paid">Khách tự trả</option></select>
        </label>
        <div class="bay-size">
          ${field('electricity', 'Tiền điện (đ)', 80000, 99999999)}
          ${field('parking', 'Gửi xe (đ)', 15000, 99999999)}
          ${field('idle', 'Chiếm dụng (đ)', 10000, 99999999)}
          ${field('paid', 'Đã trả (đ)', 15000, 99999999)}
        </div>`,
      'Nhập 0 cho khoản được miễn. Phí tại trạm được tính riêng với cọc giữ xe.');
    case 'route':
      return panel(type, 'Ước tính pin tới trạm dự phòng', `
        <div class="bay-size">
          ${field('initial', 'Pin hiện tại (%)', 80, 100)}
          ${field('loss', 'Hao mỗi 10 km (%)', 5, 100, 0.1, 0.1)}
          ${field('first', 'Đến trạm A (km)', 100, 9999)}
          ${field('second', 'Từ A tới B (km)', 20, 9999, 1)}
          ${field('target', 'Muốn còn ở B (%)', 20, 100, 1)}
        </div>`,
      'Giả sử không sạc ở A. Thay số ví dụ bằng mức hao pin và quãng đường thực tế. Xem lại trạng thái trạm trên ứng dụng trước khi đi.');
    default: return '';
  }
}
