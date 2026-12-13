import { tetOwnerCampaign, tetOwnerHero } from './tetOwnerCampaign.ts';
import { BOOKING_PICKUP_LOCATIONS } from './bookingPickupLocations.ts';
import { DEFAULT_PICKUP_HOUR, DEFAULT_RETURN_HOUR } from '../lib/rentalDuration.ts';

const { year, season, timeZone, days, peak, newYear } = tetOwnerCampaign;
const path = '/thue-xe-tu-lai-tet-ha-noi';
const canonical = 'https://www.carmatch.vn' + path;

export const tetRentalHero = {
  ...tetOwnerHero,
  sizes: '(max-width: 760px) calc(100vw - 36px), (max-width: 1260px) 44vw, 548px',
  alt: 'Ô tô bên nhà trang trí hoa đào và đèn lồng đón Tết',
};

export const tetRentalCampaign = {
  year, season, timeZone, days, peak, newYear, path, canonical,
  title: 'Thuê xe tự lái Tết 2027 Hà Nội | Lịch và báo giá xe 4–7 chỗ',
  description: 'Chọn ngày nhận, trả trên lịch âm dương Tết 2027. So xe 4–7 chỗ tại Hà Nội, gửi lịch 7 ngày, 10 ngày hoặc lịch riêng để hỏi giá trước khi cọc.',
  image: 'https://www.carmatch.vn' + tetOwnerCampaign.image,
  socialImage: tetOwnerCampaign.socialImage,
};

export const tetRentalPresets = [
  { label: '7 ngày · 28 Chạp – mùng 5', pickup: peak[0], returnDate: peak[1] },
  { label: '10 ngày · 28 Chạp – mùng 8', pickup: peak[0], returnDate: days[17][0] },
  { label: 'Xuyên Tết', pickup: days[7][0], returnDate: days[16][0] },
  { label: 'Du xuân sau Tết', pickup: days[13][0], returnDate: days[19][0] },
  { label: 'Trước Tết', pickup: days[3][0], returnDate: peak[0] },
];

export const tetPickupAreas = [
  { id: 'delivery', name: 'Địa chỉ của bạn tại Hà Nội' },
  ...[...BOOKING_PICKUP_LOCATIONS].sort((a, b) => a.name.localeCompare(b.name, 'vi')),
  { id: 'noi-bai', name: 'Sân bay Nội Bài' },
];

export type TetDeliveryMode = 'self' | 'delivery' | 'airport';
export type TetRequestKind = 'quote' | 'waitlist';
export type TetFlex = 'exact' | 'one' | 'two' | 'consult';

export interface TetRentalSelection {
  pickup: string;
  pickupTime: string;
  returnDate: string;
  returnTime: string;
  area: string;
  passengers: number;
}

export interface TetRentalRequest extends TetRentalSelection {
  kind: TetRequestKind;
  slug?: string;
  mode: TetDeliveryMode;
  pickupAddress: string;
  returnAddress: string;
  flight: string;
  destination: string;
  luggage: string;
  flex: TetFlex;
  preference: string;
  budget: string;
  note: string;
  utm: Record<string, string>;
}

const clock = (hour: number) => String(hour).padStart(2, '0') + ':00';
export const initialTetSelection: TetRentalSelection = {
  pickup: peak[0], returnDate: peak[1], pickupTime: clock(DEFAULT_PICKUP_HOUR),
  returnTime: clock(DEFAULT_RETURN_HOUR), area: 'delivery', passengers: 4,
};

export const lunarLabels = new Map<string, string>(days);
export const tetDayLabel = (date: string) => date.split('-').reverse().join('/');
export const tetDateLabel = (date: string) => [tetDayLabel(date), lunarLabels.get(date)].filter(Boolean).join(' · ');
export const tetAreaLabel = (area: string) => tetPickupAreas.find(({ id }) => id === area)?.name || '';
export const tetDeliveryMode = (area: string): TetDeliveryMode => area === 'noi-bai' ? 'airport' : area === 'delivery' ? 'delivery' : 'self';

export const tetRentalFaq = [
  { question: 'Tết 2027 vào ngày nào?', answer: 'Mùng 1 Tết Đinh Mùi rơi vào thứ Bảy, ngày 06/02/2027. Giao thừa là tối 05/02 (29 tháng Chạp). Bạn có thể chọn lịch trước, trong hoặc sau Tết theo kế hoạch gia đình.' },
  { question: 'Thuê xe Tết Hà Nội giá bao nhiêu?', answer: 'Giá thuê Tết phụ thuộc mẫu xe, ngày nhận và trả, số ngày thuê tối thiểu và cách giao nhận. Để lại lịch thuê và nhu cầu. Car Match sẽ kiểm tra xe và gửi báo giá riêng cho cả chuyến.' },
  { question: 'Có thể thuê xe Tết chỉ 2–3 ngày không?', answer: 'Có thể gửi yêu cầu thuê 2–3 ngày. Car Match sẽ kiểm tra các xe và gói thuê phù hợp với khoảng ngày bạn cần.' },
  { question: 'Đi 5–7 người và mang nhiều vali nên chọn xe nào?', answer: 'Nếu đi 5–7 người, hãy ưu tiên xe 7 chỗ và kiểm tra khoang hành lý khi dùng đủ ghế. Với nhiều vali lớn, nên hỏi về xe có khoang đồ rộng hoặc phương án xe thứ hai.' },
  { question: 'Thuê xe điện đi Tết có phù hợp không?', answer: 'Xe điện phù hợp khi bạn có kế hoạch sạc trên tuyến và đủ thời gian nghỉ. Car Match có thể tư vấn về mẫu xe, trạm sạc và điều kiện sạc đi kèm giá thuê.' },
  { question: 'Đặt xe Tết có cần chuyển cọc ngay không?', answer: 'Bạn chưa cần chuyển tiền khi gửi yêu cầu. Car Match sẽ xác nhận xe, lịch, tổng giá và điều kiện giữ lịch rồi mới hướng dẫn bạn đặt cọc.' },
  { question: 'Đổi lịch, hủy chuyến hoặc trả xe muộn thì sao?', answer: 'Điều kiện đổi, hủy và trả muộn sẽ được thông báo trước khi bạn giữ lịch. Nếu kế hoạch thay đổi, hãy liên hệ sớm để Car Match kiểm tra phương án phù hợp.' },
  { question: 'Xe hết lịch thì có cách nào khác?', answer: 'Bạn có thể chọn mẫu xe khác, thử lịch linh hoạt hơn hoặc nhờ Car Match tìm thêm xe theo số người và hành lý. Chúng tôi sẽ liên hệ khi có phương án phù hợp.' },
];

export const tetArticles = [
  ['Nên đặt xe Tết 2027 trước bao lâu?', '/blog/thue-xe-tu-lai-tet-2027-nen-dat-truoc-bao-lau'],
  ['Chọn gói thuê xe Tết 7 ngày hay 10 ngày?', '/blog/goi-thue-xe-tet-7-ngay-hay-10-ngay'],
  ['Về quê ăn Tết nên chọn xe nào?', '/blog/thue-xe-ve-que-an-tet-nen-chon-xe-nao'],
  ['Thuê xe Tết cho gia đình 5–7 người', '/blog/thue-xe-tet-cho-gia-dinh-5-7-nguoi'],
  ['Nhiều hành lý nên chọn xe nào?', '/blog/thue-xe-tet-co-nhieu-hanh-ly-chon-xe-nao'],
  ['Thuê xe điện đi Tết có phù hợp không?', '/blog/thue-xe-dien-di-tet-co-phu-hop-khong'],
  ['Nhận trả xe tự lái dịp Tết cần lưu ý gì?', '/blog/nhan-tra-xe-tu-lai-dip-tet-can-luu-y-gi'],
  ['Đi tỉnh dịp Tết cần báo trước gì?', '/blog/thue-xe-tet-ha-noi-di-tinh-can-bao-truoc-gi'],
];

export const tetRoutes = [
  ['Ninh Bình', 'ninh-binh'], ['Hạ Long', 'ha-long'], ['Mộc Châu', 'moc-chau'], ['Tam Đảo', 'tam-dao'],
];

export const tetLocalLinks = [
  ['Cầu Giấy', '/thue-xe-tu-lai-cau-giay'], ['Times City', '/thue-xe-tu-lai-times-city'],
  ['Ocean Park', '/thue-xe-tu-lai-vinhomes-ocean-park'], ['The Manor', '/thue-xe-tu-lai-the-manor'],
  ['Nội Bài', '/xe-san-bay-noi-bai'],
];

export const tetRentalZalo = 'https://zalo.me/0971163290';
