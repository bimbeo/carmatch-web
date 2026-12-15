import type { Car } from '../data/cars.ts';

type ModelGuide = {
  id: string;
  name: string;
  question: string;
  advice: string;
  candidates: string[];
  more: [string, string];
};

const luggage: [string, string] = ['/tai-lieu/so-sanh-cop-xe-thue-theo-vali', 'Ước tính chỗ xếp vali'];
const seven = ['mitsubishi-xpander-2023', 'vinfast-limo-green-2025', 'kia-carnival'];

// Reference models describe the customer's starting point. Only inventory slugs can produce offers.
export const modelGuides: ModelGuide[] = [
  {
    id: 'vios',
    name: 'Toyota Vios',
    question: 'Đi công tác nên thuê theo ngày hay theo tháng?',
    advice:
      'Nếu quen lái sedan, hãy xem Mazda 3 và đối chiếu hộp số trước. Nếu đi làm nhiều tuần, cộng tiền từng đợt thuê, kể cả các lần giao xe, rồi so với báo giá tháng cùng hạn mức km.',
    candidates: ['mazda-3-2018', 'toyota-raize-2022', 'vinfast-vf5-2025'],
    more: ['/thue-xe-thang', 'Xem giá thuê tháng'],
  },
  {
    id: 'accent',
    name: 'Hyundai Accent',
    question: 'Ba đồng nghiệp mang vali đi hai ngày cần kiểm tra gì?',
    advice:
      'Với Mazda 3, hãy đo cả miệng cốp nếu có vali cứng. Nếu mang thêm thùng mẫu, thử cách xếp trên VF5 hoặc VF6 khi vẫn giữ đủ ghế cho cả nhóm.',
    candidates: ['mazda-3-2018', 'vinfast-vf5-2025', 'vinfast-vf6'],
    more: luggage,
  },
  {
    id: 'veloz',
    name: 'Toyota Veloz Cross',
    question: 'Gia đình đi tỉnh nên chọn Xpander hay Limo Green?',
    advice:
      'Nếu lộ trình có thể đổi nhiều lần, so chi phí đổ xăng của Xpander với thời gian dừng sạc Limo Green. Đi đủ bảy người thì cần kiểm tra chỗ để xe đẩy sau hàng ghế cuối.',
    candidates: seven,
    more: ['/thue-xe-7-cho-tu-lai-ha-noi', 'So xe 7 chỗ cho gia đình'],
  },
  {
    id: 'innova',
    name: 'Toyota Innova Cross',
    question: 'Sáu người và ba vali lớn có cần đổi xe?',
    advice:
      'Vẽ sơ đồ sáu chỗ ngồi trước khi tính phần ghế có thể gập. Hỏi ảnh cốp Carnival và Xpander ở đúng cách xếp ghế đó. Nếu cần bản hybrid, hãy xác nhận động cơ trước khi đặt.',
    candidates: ['kia-carnival', 'mitsubishi-xpander-2023', 'vinfast-limo-green-2025'],
    more: ['/blog/carnival-di-6-nguoi-va-vali', 'Xếp đồ trên Carnival cho 6 người'],
  },
  {
    id: 'everest',
    name: 'Ford Everest',
    question: 'Đi tỉnh cần đủ ghế hay cần SUV cho đoạn đường khó?',
    advice:
      'Nếu đi đường trải nhựa và ưu tiên bảy ghế, có thể cân nhắc MPV. Nếu đường vào nơi ở có dốc cao, rãnh sâu hoặc cần dẫn động hai cầu, hãy gửi lộ trình để kiểm tra xe và điều kiện thuê trước.',
    candidates: ['mitsubishi-xpander-2023', 'kia-carnival'],
    more: ['/thue-xe-7-cho-tu-lai-ha-noi', 'So các phương án 7 chỗ'],
  },
  {
    id: 'cx5',
    name: 'Mazda CX-5',
    question: 'Đi phố hằng ngày, cuối tuần chở đủ năm người thì chọn thế nào?',
    advice:
      'Đối chiếu chỗ đỗ ở nhà với Raize và J7. Nếu hàng sau thường có ghế trẻ em, thử chỗ ngồi còn lại cho hai người lớn. Với VF8, kiểm tra thêm điểm sạc trên đường về.',
    candidates: ['toyota-raize-2022', 'jaecoo-j7-2025', 'vinfast-vf8'],
    more: ['/blog/chon-xe-tu-lai-de-do-ham-chung-cu', 'Kiểm tra chỗ đỗ dưới hầm'],
  },
  {
    id: 'vf9',
    name: 'VinFast VF9',
    question: 'Tự lái đón người nhà ở Nội Bài tính số ghế ra sao?',
    advice:
      'Một người lái đi đón sáu khách cần đủ bảy ghế cả lượt về. Nếu muốn đi điện, xem Limo Green và tính mức pin cho cả hai lượt. Nếu mang nhiều vali, đối chiếu thêm khoang đồ Carnival.',
    candidates: ['vinfast-limo-green-2025', 'kia-carnival'],
    more: ['/cong-cu/du-toan-pin-xe-dien-di-tinh', 'Tính pin và số lần sạc'],
  },
  {
    id: 'i10',
    name: 'Hyundai Grand i10',
    question: 'Cần xe nhỏ vào ngõ hoặc đỗ hầm, nên đo gì?',
    advice:
      'Đo đoạn hẹp nhất trên lối vào và chừa khoảng mở cửa khi đỗ. Fadil và VF3 trong danh mục có bốn chỗ. Nếu có thêm người thứ năm, hãy so VF5 hoặc Raize.',
    candidates: ['vinfast-fadil-2021', 'vinfast-vf3-2025', 'vinfast-vf5-2025', 'toyota-raize-2022'],
    more: ['/thue-xe-4-cho-tu-lai-ha-noi', 'So các xe nhỏ 4 chỗ'],
  },
];

export function alternativesFor(guide: ModelGuide, cars: Car[], people: number, fuel: Car['fuel'] | '') {
  const candidates =
    people > 5 && !guide.candidates.some((slug) => seven.includes(slug)) ? seven : guide.candidates;
  return candidates.flatMap((slug) => {
    const car = cars.find(
      (c) =>
        c.slug === slug &&
        c.available &&
        c.price > 0 &&
        c.hasVehiclePhoto &&
        c.hasVerifiedSeats &&
        c.seats >= people &&
        c.hasVerifiedFuel &&
        (!fuel || fuel === c.fuel),
    );
    return car ? [car] : [];
  });
}
