// Both the API and prerender can see several equally bookable rows in a
// different order. Match the advertised rate, then the year of the page.
export function compareVfRows(slug, left, right) {
  if (!/^vinfast-vf[358](?:-|$)/.test(slug)) return 0;
  const price = row => Number(row.daily_base_price) > 0 ? Number(row.daily_base_price) : Infinity;
  const year = slug.match(/-(20\d{2})$/)?.[1];
  const matches = row => Number(Boolean(year) && String(row.model_year) === year);
  return price(left) - price(right) || matches(right) - matches(left)
    || String(left.id).localeCompare(String(right.id));
}

// Correct public specifications only. Slugs and booking identifiers come from the fleet.
export function publicVfVehicle(row) {
  const model = row.vehicle_models;
  if (!/^vinfast$/i.test(model?.make?.trim()) || !/^vf\s*[358]$/i.test(model.model?.trim())) return row;
  // Confirmed by Car Match for the grey VF3. Keep the original booking ID and name.
  const grey2025 = /^vinfast vf3 2025$/i.test(row.display_name) &&
    row.color?.trim().toLowerCase() === 'xám' && Number(row.model_year) === 2026;
  return {
    ...row,
    ...(grey2025 ? { model_year: 2025 } : {}),
    vehicle_models: {
      ...model,
      fuel_type: 'Điện',
      seats: model.seats || (/3$/.test(model.model.trim()) ? 4 : 5),
    },
  };
}

export function vfRentalFromRow(row) {
  return vfRental({
    name: row.display_name, variant: row.vehicle_models?.variant, color: row.color,
    model_year: row.model_year, price: row.daily_base_price, kmPerDay: row.km_per_day,
    priceMonth: row.monthly_sale_price, seats: row.vehicle_models?.seats,
  });
}

export function vfRental(car) {
  const family = car.name?.match(/^vinfast\s+vf\s*([358])\b/i)?.[1];
  if (!family) return null;
  const namedYear = car.name.match(/\b20\d{2}\b/)?.[0];
  const conflict = namedYear && car.model_year && Number(namedYear) !== Number(car.model_year);
  const year = conflict ? '' : namedYear || car.model_year;
  const variant = car.variant?.trim() || car.name.match(/\b(Plus|Eco)\b/i)?.[0];
  const model = ['VF' + family, variant, year].filter(Boolean).join(' ');
  const label = 'VinFast ' + model;
  const color = car.color?.trim().toLowerCase();
  const rate = Number(car.price) > 0 ? Number(car.price).toLocaleString('vi-VN') + 'đ/ngày' : '';
  const facts = [
    color && 'màu ' + color,
    rate && 'từ ' + rate,
    car.seats > 0 && car.seats + ' chỗ',
    car.kmPerDay > 0 && car.kmPerDay + ' km/ngày',
    car.priceMonth > 0 && 'giá tháng từ ' + Number(car.priceMonth).toLocaleString('vi-VN') + 'đ',
  ].filter(Boolean).join(', ');
  const next = family === '3' ? 'So lịch VF3 và xem tổng tiền trước khi đặt.'
    : family === '5' ? 'Chọn lịch để xem chi phí thuê và giao nhận.'
    : 'Xem tổng giá theo lịch và điều kiện sạc khi đi xa.';
  return {
    family, label, color,
    title: 'Thuê ' + model + (color ? ' ' + color : '') + ' tự lái Hà Nội | Car Match',
    description: label + (facts ? ' ' + facts : '') + '. ' + next,
  };
}
