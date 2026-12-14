import type { Car } from '../data/cars.ts';
import type { RentalSchedule } from './rentalDuration.ts';
import { selectionQuery, planCost } from './rentalPlanner.ts';
import { fmtVND, holidayPolicy, type HolidayPricingRule } from './rentalPricing.ts';
import type { Handover } from './rentalHandover.ts';

export const rentalPages = {
  '/thue-xe-7-cho-tu-lai-ha-noi': {
    title: 'Thuê xe 7 chỗ tự lái Hà Nội | So giá 3 mẫu MPV | Car Match',
    description: 'So giá Xpander, Limo Green và Carnival theo ngày nhận trả tại Hà Nội. Kiểm tra chỗ ngồi, hành lý và phí giao xe trước khi đặt cho gia đình.',
  },
  '/xe': {
    title: 'Danh sách xe tự lái Hà Nội | So giá theo lịch | Car Match',
    description:
      'Chọn ngày giờ nhận và trả xe ở Hà Nội. Lọc xe theo số chỗ, nhiên liệu và ngân sách, so tổng tiền thuê, phí giao nhận và số km trước khi đặt.',
  },
  '/thue-xe-thang': {
    description:
      'Xem giá thuê ô tô theo tháng cho cá nhân và doanh nghiệp tại Hà Nội. So tiền thuê, hạn mức km, cọc và dự toán theo số xe, thời hạn hợp đồng.',
  },
  '/thue-xe-dien-ha-noi': {
    title: 'Thuê xe điện tự lái Hà Nội | So giá VinFast | Car Match',
    description:
      'So giá VF3, VF5, VF6 và Limo Green theo cùng lịch thuê. Xem số chỗ, hạn mức km, cách tính tiền sạc và chọn xe điện tại Hà Nội.',
  },
};

export function modelFamily(slug?: string) {
  return slug === 'vf3' ? 'VF3' : slug === 'vinfast-vf5' ? 'VF5' : null;
}
export type Family = NonNullable<ReturnType<typeof modelFamily>>;
type Option = Pick<Car, 'slug' | 'name' | 'available' | 'price'>;

export function modelOptions<T extends Option>(family: Family, cars: T[]) {
  return cars
    .filter(
      (car) =>
        car.available &&
        car.price > 0 &&
        !modelFamily(car.slug) &&
        car.name.match(/\bVF\s*([35])\b/i)?.[1] === family[2],
    )
    .sort((a, b) => a.price - b.price || a.name.localeCompare(b.name, 'vi'));
}

export function modelMeta(family: Family, lowest?: number) {
  const price = lowest && lowest > 0 ? ' từ ' + fmtVND(lowest) + '/ngày' : '';
  const heading = `Thuê xe VinFast ${family} tự lái tại Hà Nội`;
  const summary =
    family === 'VF3'
      ? 'So các đời VF3 theo giờ nhận trả, số km và tổng tiền thuê. Chọn đúng xe để kiểm tra lịch và đặt.'
      : 'So VF5 theo đời xe, phiên bản và tổng giá cùng lịch. Xem thêm chi phí sạc, chỗ để vali và giá tháng.';
  return {
    heading,
    title: `Thuê xe ${family} tự lái Hà Nội${price} | Car Match`,
    description: heading + price + '. ' + summary,
  };
}

export function vehicleFocus(slug: string, price: number) {
  const rate = price > 0 ? ' từ ' + fmtVND(price) + '/ngày' : '';
  if (slug === 'vinfast-vf6')
    return {
      title: 'Thuê xe VF6 tự lái Hà Nội' + rate + ' | Car Match',
      description:
        'Thuê VinFast VF6 tại Hà Nội' +
        rate +
        '. Chọn lịch để xem tổng giá, kiểm tra phiên bản xe, chỗ cho gia đình, hành lý và kế hoạch sạc.',
    };
  if (slug === 'vinfast-limo-green-2025')
    return {
      title: 'Thuê Limo Green 7 chỗ tự lái Hà Nội | Car Match',
      description:
        'Thuê VinFast Limo Green 2025' +
        rate +
        ' tại Hà Nội. Xem lịch xe, tổng giá, số km, chỗ để vali khi dùng đủ 7 ghế và dự toán sạc đi tỉnh.',
    };
  return null;
}

// Keep calculations and booking links tied to the very same schedule and handover.
export function scheduledOffer(
  car: Pick<Car, 'available' | 'price' | 'slug' | 'kmPerDay' | 'kmSurcharge'>,
  range: RentalSchedule,
  handover: Handover,
  rules: HolidayPricingRule[] | null,
  search: URLSearchParams,
  now = new Date(),
) {
  const { pickupDate, pickupHour, returnDate, returnHour } = range;
  if (
    !car.available ||
    !(car.price > 0) ||
    ![pickupHour, returnHour].every((h) => Number.isInteger(h) && h >= 7 && h <= 23) ||
    !(Date.parse(pickupDate + 'T' + String(pickupHour).padStart(2, '0') + ':00:00+07:00') > +now)
  )
    return null;
  const estimate = planCost(car, range, handover, rules ?? []);
  if (!estimate) return null;
  const policy = rules && holidayPolicy(rules, pickupDate, returnDate);
  const query = selectionQuery(range, handover, search);
  const href = '/xe/' + car.slug + '?' + query + '#booking';
  return { href, query, cost: policy?.allowed ? estimate : null, restricted: policy?.allowed === false };
}
