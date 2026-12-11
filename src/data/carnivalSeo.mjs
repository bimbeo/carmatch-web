export function carnivalSeo({ slug, name, seats, dailyPrice }) {
  if (slug !== 'kia-carnival' && !/\bcarnival\b/i.test(name || '')) return null;

  const price = Number(dailyPrice);
  const dailyRate = Number.isFinite(price) && price > 0
    ? `${price.toLocaleString('vi-VN')}đ/ngày`
    : null;
  const seatCount = Number(seats);
  const seating = Number.isInteger(seatCount) && seatCount > 0 ? ` ${seatCount} chỗ` : '';
  const rateCopy = dailyRate ? `, giá cơ sở ${dailyRate}` : '';
  return {
    title: `Thuê Kia Carnival tự lái Hà Nội | ${dailyRate ? `Từ ${dailyRate}` : 'Giá & lịch xe'}`,
    description: `Kia Carnival${seating} tự lái tại Hà Nội${rateCopy}. Chọn ngày giờ để xem lịch trống, tổng giá, phí giao nhận và cọc giữ xe.`,
  };
}
