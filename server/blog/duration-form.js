// Each option describes a rental interval. The shared pricing engine owns all rates.
const guides = new Map([
  ['thue-xe-10-14-ngay-hay-theo-thang', {
    type: 'long', title: 'So giá thuê ngày và tháng', label: 'Thời gian thuê',
    choices: [10, 11, 12, 13, 14, 15, 18, 19, 30].map(days => [days + ' ngày', 8, 20, days - 1]),
  }],
  ['thue-xe-tu-lai-trong-ngay-ha-noi', {
    type: 'day', title: 'Chọn giờ thuê trong ngày', label: 'Giờ nhận – trả',
    choices: [['13h – 20h', 13, 20, 0], ['8h – 12h', 8, 12, 0], ['10h – 14h', 10, 14, 0],
      ['8h – 20h', 8, 20, 0], ['13h – 21h', 13, 21, 0], ['15h – 20h', 15, 20, 0], ['17h – 21h', 17, 21, 0]],
  }],
  ['thue-xe-tu-lai-qua-dem-tinh-gia', {
    type: 'night', title: 'Tính giá qua một đêm', label: 'Tối → hôm sau',
    choices: [['19h → 10h', 19, 10, 1], ['18h → 10h', 18, 10, 1], ['19h → 12h', 19, 12, 1],
      ['19h → 13h', 19, 13, 1], ['20h → 8h', 20, 8, 1], ['21h → 10h', 21, 10, 1]],
  }],
  ['thue-xe-tu-lai-cuoi-tuan-ha-noi', {
    type: 'weekend', title: 'Cùng trả xe 20h Chủ nhật', label: 'Giờ nhận xe',
    choices: [['Thứ Sáu 19h', 19, 20, 2], ['Thứ Bảy 8h', 8, 20, 1], ['Thứ Sáu 18h', 18, 20, 2]],
  }],
  ['chi-phi-thue-xe-tu-lai-3-ngay-2-dem', {
    type: 'trip', title: 'So chi phí 3 ngày 2 đêm', label: 'Nhận → trả',
    choices: [['8h → 20h', 8, 20, 2], ['8h → 11h', 8, 11, 2], ['19h → 20h', 19, 20, 2]],
  }],
]);

export function durationForm(slug) {
  const guide = guides.get(slug);
  if (!guide) return '';
  const weekend = guide.type === 'weekend';
  const monthly = guide.type === 'long';
  const trip = guide.type === 'trip';
  return `<cm-trip-guide class="rental-price-guide duration-guide" data-tool="duration" data-period="${guide.type}" id="lich-thue">
    <h2>${guide.title}</h2>
    <form action="/xe" method="get" data-cta="blog_schedule_${slug}" hidden>
      <label>${weekend ? 'Chủ nhật trả xe' : 'Ngày nhận xe'}<input type="date" required data-date></label>
      <label>${guide.label}<select data-slot>${guide.choices.map(([label, start, end, nights]) =>
        `<option data-start="${start}" data-end="${end}" data-nights="${nights}"${monthly && nights === 13 ? ' selected' : ''}>${label}</option>`).join('')}</select></label>
      <input type="hidden" name="from"><input type="hidden" name="to">
      <input type="hidden" name="pickupHour"><input type="hidden" name="returnHour">
      <output aria-live="polite"></output>
      <button type="submit">Xem xe theo lịch</button>
      <div data-links>
        <a data-target="compare" data-blog-action="duration_compare" href="/cong-cu/tinh-chi-phi-thue-xe-tu-lai">${trip ? 'So Fadil và Xpander' : 'So chi phí hai xe'} →</a>
        ${monthly ? '<a data-target="month" data-blog-action="duration_month" href="/thue-xe-thang#monthly-pricing">Hỏi giá tháng →</a>'
          : '<a data-target="book" data-blog-action="duration_book" href="/xe/vinfast-fadil-2021#booking">Chọn Fadil →</a>'}
      </div>
    </form>
    <p data-note>Giá ví dụ với Fadil 2021, tự nhận và trả xe. Kiểm tra lịch trống và giá hiện tại trên trang xe.</p>
    <a data-fallback href="/xe">Chọn xe và xem giá theo lịch →</a>
  </cm-trip-guide>`;
}
