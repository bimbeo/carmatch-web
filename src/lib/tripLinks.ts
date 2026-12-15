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
