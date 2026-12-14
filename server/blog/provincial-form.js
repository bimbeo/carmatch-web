// Worked examples checked against Car Match's catalogue on 13/12/2026.
// The interactive quote reads the current vehicles and pricing rules separately.
const raize = { slug: 'toyota-raize-2022', name: 'Raize', price: 900000, limit: 250, litres: 7 };
const mazda = { slug: 'mazda-3-2018', name: 'Mazda 3', price: 800000, limit: 300, litres: 7 };
const xpander = { slug: 'mitsubishi-xpander-2023', name: 'Xpander', price: 1000000, limit: 300, litres: 8 };

export const provincialTrips = [
  { id: 'pu-luong', name: 'Pù Luông', cars: [raize, xpander], days: 2, km: 380, toll: 100000, parking: 50000 },
  { id: 'ba-be', name: 'Ba Bể', cars: [mazda, xpander], days: 2, km: 490, toll: 120000, parking: 50000 },
  { id: 'thac-ban-gioc', name: 'Bản Giốc', cars: [xpander, raize], days: 3, km: 780, toll: 220000, parking: 80000 },
  { id: 'yen-tu', name: 'Yên Tử', cars: [mazda, xpander], days: 1, km: 280, toll: 360000, parking: 0 },
  { id: 'do-son', name: 'Đồ Sơn', cars: [xpander, mazda], days: 1, km: 280, toll: 420000, parking: 60000 },
  { id: 'sam-son', name: 'Sầm Sơn', cars: [mazda, xpander], days: 3, km: 380, toll: 300000, parking: 100000 },
].map(trip => ({ ...trip, slug: 'chi-phi-thue-xe-tu-lai-di-' + trip.id }));

const extraTrips = [
  { slug: 'di-thung-nai-bang-o-to-tu-lai', name: 'Thung Nai', cars: [raize, xpander], days: 1, km: 220, toll: 50000, parking: 50000 },
  { slug: 'chi-phi-thue-xe-tu-lai-di-cat-ba', name: 'Cát Bà', cars: [xpander, raize], days: 2, km: 320, toll: 400000, parking: 0, ferry: true },
  { slug: 'thue-xe-tu-lai-di-san-may-mua-lua', name: 'săn mây hoặc ngắm lúa', cars: [raize, xpander], days: 3, km: 650, toll: 150000, parking: 50000 },
];

function ferryFields(toll) {
  const fields = [
    ['car', 'Vé ô tô hai lượt', 380000], ['riders', 'Vé thêm cho người trên xe', 0],
    ['island', 'Xăng và đỗ xe trên đảo', 120000], ['foot', 'Vé đi bộ hai lượt/người', 20000],
    ['parking', 'Gửi xe trên bờ', 150000], ['transfers', 'Đi lại nếu không mang xe', 300000],
  ];
  return `<input type="hidden" name="road" value="${toll + 500000}">
    <label>Số người cả đoàn<input data-fee="people" type="number" inputmode="numeric" min="1" max="7" value="4" required></label>
    <label>Phí đường bộ (đ)<input data-fee="tolls" type="number" inputmode="numeric" min="0" max="99999999" value="${toll}" required></label>
    <label>Phương án tính vào tổng<select data-ferry><option value="car">Mang xe qua phà</option><option value="shore">Gửi xe trên bờ</option></select></label>
    <details><summary>Sửa tiền phà, gửi xe và đi lại</summary>
      <div>${fields.map(([field, label, value]) => `<label>${label} (đ)<input type="number" inputmode="numeric" required min="0" max="99999999" data-fee="${field}" value="${value}"></label>`).join('')}</div>
    </details>
    <p data-difference aria-live="polite"></p>
    <p>Vé thêm cho người ngồi trên ô tô tạm để 0đ. Hỏi bến phà và sửa lại trước khi chốt. Chỉ nhập km đường chung để tránh cộng tiền xăng trên đảo hai lần.</p>`;
}

const planner = '/cong-cu/tinh-chi-phi-thue-xe-tu-lai';
export const petrolPrice = 22000;
export const fuelRate = car => car.litres * petrolPrice / 100;

export function provincialForm(slug) {
  const trip = provincialTrips.find(item => item.slug === slug) || extraTrips.find(item => item.slug === slug);
  if (!trip) return '';
  const { name, cars: [car, other], days, km, toll, parking } = trip;
  const params = new URLSearchParams({
    car: car.slug, other: other.slug, rate: fuelRate(car), otherRate: fuelRate(other),
    pickupHour: 8, returnHour: 20, days,
  });
  const earlyBoat = trip.slug === 'di-thung-nai-bang-o-to-tu-lai';
  const hidden = Array.from(params).filter(([key]) => !earlyBoat || key !== 'pickupHour').map(([key, value]) => `<input type="hidden" name="${key}" value="${value}">`).join('');
  params.set('km', km);
  params.set('road', toll + parking + (trip.ferry ? 500000 : 0));
  return `<cm-trip-guide class="rental-price-guide provincial-guide" id="du-toan-tuyen" data-tool="provincial">
    <h2>Tính tiền xe đi ${name}</h2>
    <form hidden action="${planner}" method="get" data-cta="blog_schedule_${slug}">
      ${hidden}
      ${earlyBoat ? `<label class="boat-time">Giờ nhận xe<select name="pickupHour">
        <option value="8">8h ngày đi</option><option value="20">20h tối hôm trước</option>
      </select></label>` : ''}
      <label><span data-start-label>Nhận xe lúc 8h</span><input type="date" name="from" required></label>
      <label>Trả xe lúc 20h<input type="date" name="to" required></label>
      <label>${trip.ferry ? 'Đường chung' : 'Cả chuyến'} (km)<input type="number" inputmode="numeric" name="km" value="${km}" min="1" max="50000" required></label>
      ${trip.ferry ? ferryFields(toll) : `<label>Đường và đỗ xe (đ)<input type="number" inputmode="numeric" name="road" value="${toll + parking}" min="0" max="99999999" required></label>`}
      ${trip.id === 'yen-tu' ? '<p hidden data-parking-note>Thông báo miễn phí ở Hạ Kiệu chỉ đến hết 2026. Hãy kiểm tra và cộng phí bãi cho ngày đi này.</p>' : ''}
      <output aria-live="polite">Đang kiểm tra giá thuê…</output>
      <button type="submit">So giá và chọn xe</button>
      <div data-links>${[car, other].map(model => `<a data-name="${model.name}" data-car="${model.slug}" href="/xe/${model.slug}#booking" data-blog-action="provincial_book">Chọn ${model.name} →</a>`).join('')}</div>
    </form>
    <a data-fallback href="${planner}?${params.toString().replaceAll('&', '&amp;')}">So chi phí ${car.name} và ${other.name} trong ${days} ngày →</a>
    <p>Giá dự kiến khi tự nhận xe. Km, tiền xăng, cầu đường và gửi xe là ví dụ. Bạn có thể đổi giờ, sửa chi phí và kiểm tra lịch trống ở bước tiếp theo.</p>
  </cm-trip-guide>`;
}
