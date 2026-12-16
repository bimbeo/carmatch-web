import { isCivilDate, vietnamToday } from '../data/tetRentalDates.mjs';

// Only these destinations have independent, canonical planner pages.
// Other guides open the same form with a selected destination.
const destinationTips = new Map([
  ['ha-long', 'Nếu nghỉ ở Bãi Cháy nhưng lên tàu tại Tuần Châu, hãy tính thêm quãng đường giữa hai điểm và giờ có mặt ở cảng.'],
  ['ninh-binh', 'Chọn Tràng An hoặc Tam Cốc làm điểm chính. So chi phí đi về trong ngày với ở lại một đêm nếu muốn ghé thêm Hang Múa.'],
  ['tam-dao', 'Nếu ở lại một đêm, hãy hỏi chỗ nghỉ về lối vào và bãi đỗ trước khi chọn xe cho cả nhóm.'],
  ['moc-chau', 'Nếu dừng ở Mai Châu cả lượt đi và về, hãy dành thêm thời gian cho hai chặng này trước khi chọn giờ trả xe.'],
  ['noi-bai', 'Xác nhận nhà ga và giờ đón. Nếu chỉ cần đi một chiều, hãy so chi phí tự lái cả lượt về với xe có tài xế.'],
  ['sapa', 'Cộng cả đường từ nơi ở đến các bản vào tổng số km rồi đối chiếu với hạn mức của xe theo số ngày thuê.'],
  ['pu-luong', 'Hỏi nơi ở xem ô tô có vào tận nơi hay phải đỗ bên ngoài. Tính thêm chi phí trung chuyển nếu có.'],
  ['cat-ba', 'So hai phương án đưa ô tô ra đảo hoặc gửi xe ở đất liền. Tính riêng tiền phà, gửi xe và đi lại trên đảo.'],
  ['hoa-binh', 'Nếu ghé nhiều điểm quanh hồ, hãy so lịch về Hà Nội trong ngày với phương án thuê thêm một ngày.'],
]);

export function tripPlannerIntro(slug: string) {
  return destinationTips.get(slug);
}

export function tripPlannerPath(slug = '') {
  return '/lap-ke-hoach-chuyen-di' + (destinationTips.has(slug) ? '/' + slug : '');
}

export function tripPlannerLink(slug: string, options = new URLSearchParams()) {
  const query = new URLSearchParams(options);
  query.set('diem-den', slug);
  return tripPlannerPath(slug) + '?' + query + '#trip-form';
}

const driverDestinations = new Map([
  ['ha-long', 'Hạ Long'],
  ['ninh-binh', 'Ninh Bình'],
  ['sapa', 'Sa Pa'],
  ['hai-phong', 'Hải Phòng'],
  ['bac-ninh', 'Bắc Ninh'],
]);

export type TripSchedule = { pickupDate: string; returnDate: string; travelers: number };

export function provinceQuotePreset(search: URLSearchParams, today = vietnamToday()) {
  const one = (key: string) => search.getAll(key).length === 1 ? search.get(key)! : '';
  if (one('source') !== 'trip') return null;
  const destination = driverDestinations.get(one('diem-den'));
  if (!destination) return null;

  const date = one('ngay-nhan');
  const backDate = one('ngay-tra');
  const count = one('so-nguoi');
  if (!date && !backDate && !count) return { destination };
  if (!isCivilDate(date) || !isCivilDate(backDate) || date < today || backDate < date || !/^[1-7]$/.test(count)) {
    return null;
  }
  return { destination, date, backDate, count };
}

export function travelQuoteLinks(slug: string, schedule?: TripSchedule) {
  const links: { label: string; href: string; service: string }[] = [];
  if (driverDestinations.has(slug)) {
    const query = new URLSearchParams({ source: 'trip', 'diem-den': slug });
    if (schedule) {
      const dated = new URLSearchParams(query);
      dated.set('ngay-nhan', schedule.pickupDate);
      dated.set('ngay-tra', schedule.returnDate);
      dated.set('so-nguoi', String(schedule.travelers));
      if (provinceQuotePreset(dated)) dated.forEach((value, key) => query.set(key, value));
    }
    links.push({
      label: 'Hỏi giá xe có tài xế',
      href: '/xe-co-tai-xe-ha-noi-di-tinh?' + query + '#dat-xe',
      service: 'province',
    });
  }
  if (slug === 'noi-bai') {
    links.push({ label: 'Xe Nội Bài ↔ Hà Nội', href: '/xe-san-bay-noi-bai#dat-xe', service: 'airport' });
    links.push({ label: 'Nhận xe tự lái ở Nội Bài', href: '/blog/nhan-xe-tu-lai-noi-bai-tra-trong-ha-noi', service: 'pickup' });
  }
  if (slug === 'ha-long' || slug === 'noi-bai') {
    links.push({ label: 'Xe Nội Bài ↔ Hạ Long', href: '/xe-noi-bai-ha-long#dat-xe', service: 'airport_halong' });
  }
  if (slug === 'ninh-binh' || slug === 'noi-bai') {
    links.push({ label: 'Xe Nội Bài ↔ Ninh Bình', href: '/xe-noi-bai-ninh-binh#dat-xe', service: 'airport_ninhbinh' });
  }
  return links;
}
