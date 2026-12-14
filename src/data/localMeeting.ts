import { BOOKING_PICKUP_LOCATIONS } from './bookingPickupLocations.ts';
import { readHandover, type Handover } from '../lib/rentalHandover.ts';

export interface MeetingZone {
  name: string;
  hint: string;
}

interface MeetingProfile {
  zones: MeetingZone[];
  point: string;
  startAtHub?: boolean;
}

export const meetingProfiles: Record<string, MeetingProfile | undefined> = {
  'vinhomes-ocean-park': {
    point: 'ocean-park',
    startAtHub: true,
    zones: [
      { name: 'Ocean Park 1 · Gia Lâm', hint: 'Muốn nhận tại Sapphire hoặc Pavilion? Chọn giao xe và ghi mã tòa, sảnh cùng lối ô tô vào.' },
      { name: 'Ocean Park 2 · The Empire', hint: 'Gửi tên phân khu và dãy nhà. Nếu xe bên ngoài cần đăng ký, hãy hỏi bảo vệ về chỗ bàn giao gần cổng.' },
      { name: 'Ocean Park 3 · The Crown', hint: 'Ghi phân khu, tên đường nội khu và lối vào. Nếu trả ở dãy khác, điền riêng địa chỉ trả xe.' },
    ],
  },
  'hai-ba-trung': {
    point: 'times-city',
    zones: [
      { name: 'Minh Khai · Hai Bà Trưng', hint: 'Ghim đúng phía đường ô tô vào được, kèm số nhà. Nếu đón người ở địa chỉ khác, chỉ ghi nơi bàn giao xe tại đây.' },
      { name: 'Imperia Sky Garden', hint: 'Ghi mã tòa và sảnh. Hỏi lễ tân nơi xe ngoài có thể dừng để kiểm tra xe, rồi gửi ghim vị trí.' },
      { name: 'Hinode City', hint: 'Gửi vị trí ô tô đến được. Nếu lối vào bãi xe và lối tới sảnh khác nhau, ghi rõ bạn đợi ở đâu.' },
      { name: 'Sun Grand City Ancora', hint: 'Xác nhận với tòa nhà nơi xe khách có thể đỗ, kèm tên sảnh và thời gian bạn muốn bàn giao.' },
      { name: 'Bạch Mai · Hai Bà Trưng', hint: 'Nếu đường vào nhà hẹp, đề xuất một bãi xe gần đó và gửi cả vị trí đi bộ ra gặp người giao.' },
    ],
  },
  'vinhomes-smart-city': {
    point: 'trung-lan',
    zones: [
      { name: 'Vinhomes Smart City', hint: 'Ghi tên phân khu, mã tòa và lối ô tô vào. Hỏi bảo vệ xem xe có thể dừng đủ lâu để kiểm tra và ký biên bản không.' },
      { name: 'The Sapphire Smart City', hint: 'Gửi đủ mã tòa, số sảnh và hướng xe vào. Nếu các sảnh dùng chung đường đón khách, hẹn tại một mốc dễ thấy.' },
      { name: 'Imperia Smart City', hint: 'Ghi rõ tòa và lối cho xe khách. Hỏi lễ tân có cần báo biển số trước khi xe đến không.' },
      { name: 'Masteri West Heights', hint: 'Chọn đúng tòa và xác nhận với lễ tân lối ô tô đến sảnh. Nếu chỉ được đón nhanh, xin vị trí bãi khách.' },
      { name: 'The Sakura Smart City', hint: 'Gửi mã tòa và vị trí phía đường xe vào. Hỏi bảo vệ lối tiếp cận khi mang nhiều hành lý.' },
    ],
  },
  'tay-ho': {
    point: 'trung-lan',
    zones: [
      { name: 'Tây Hồ · Hà Nội', hint: 'Ghi số nhà, phố và lối vào. Với ngõ hẹp, hỏi nơi lưu trú về bãi khách gần nhất.' },
      { name: 'Ciputra Hà Nội', hint: 'Gửi tên khu, mã tòa hoặc dãy biệt thự và cổng cho khách. Hỏi trước về thủ tục đăng ký xe ngoài.' },
      { name: 'Starlake Tây Hồ Tây', hint: 'Ghi lô hoặc tòa và tên đường tiếp cận. Ghim vị trí phía ô tô vào để tránh nhầm với lối đi bộ.' },
      { name: 'Khu Ngoại Giao Đoàn', hint: 'Gửi mã tòa và tên phố ngay phía sảnh. Nếu sảnh chỉ đón nhanh, đề xuất bãi khách gần tòa.' },
      { name: 'Quảng An · Tây Hồ', hint: 'Nếu lưu trú trong ngõ, hỏi trước chỗ đỗ ở ngoài ngõ và quãng đường đi bộ với vali.' },
      { name: 'Xuân La · Tây Hồ', hint: 'Gửi địa chỉ kèm phía đường thuận hướng xuất phát. Xác nhận riêng lối vào lúc trả xe.' },
    ],
  },
};

export function initialHandover(profile: MeetingProfile, params?: URLSearchParams): Handover {
  const hub = params?.get('hub');
  if (params && (hub === 'delivery' || hub === 'noi-bai' || BOOKING_PICKUP_LOCATIONS.some(p => p.id === hub))) {
    return readHandover(params);
  }
  return { mode: profile.startAtHub ? 'self' : 'delivery', direction: 'pickup', point: profile.point };
}
