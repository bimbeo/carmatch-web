import { comparisons, priceGuideSlug } from './choiceOptions.mjs';

export const cleaningPolicy = 'Phí vệ sinh tùy tình trạng xe khi bàn giao và thỏa thuận giữa hai bên. Car Match không áp dụng một mức chung.';
export const insurancePolicy = 'Bảo hiểm vật chất và mức miễn thường tùy từng xe và hợp đồng. Hãy xác nhận với Car Match trước khi đặt.';
export const lostItemPolicy = 'Nếu quên đồ trên xe, hãy gọi hoặc nhắn Zalo cho Car Match. Chúng tôi sẽ kiểm tra với người nhận xe, đối chiếu mô tả và hẹn bạn nhận lại nếu tìm thấy.';

export const supportGuides = [
  {
    slug: 'dat-xe-ma-mau-da-chon-khong-con',
    title: 'Mẫu xe đã đặt không còn',
    text: 'So mẫu thay thế, tiền chênh lệch và cách xử lý khoản đã cọc trước khi đồng ý.',
  },
  {
    slug: 'thue-xe-tu-lai-nhan-tra-xang-the-nao',
    title: 'Đối chiếu xăng khi trả xe',
    text: 'Cách ghi số vạch xăng, số km và kiểm tra khoản bù nhiên liệu.',
  },
  {
    slug: 'phi-ve-sinh-xe-tu-lai-tinh-khi-nao',
    title: 'Khi nào có phí vệ sinh?',
    text: 'Đối chiếu ảnh thảm, ghế, cốp và ghi nhận mùi khi giao nhận.',
  },
  {
    slug: 'de-quen-do-tren-xe-thue-tu-lai',
    title: 'Báo đồ để quên trên xe',
    text: 'Số điện thoại, Zalo và mẫu tin nhắn để người nhận xe kiểm tra đúng chỗ.',
  },
  {
    slug: 'bao-hiem-xe-thue-chi-tra-nhung-gi',
    title: 'Bảo hiểm và mức miễn thường',
    text: 'Phân biệt khoản bảo hiểm khấu trừ với khoản người thuê phải trả theo hợp đồng.',
  },
];

// Keep contextual links and calculators below the answer in the article.
const itineraryGuides = new Set([
  'thue-xe-cho-du-an-ngan-han-ha-noi',
  'co-duoc-cho-nguoi-khac-lai-xe-thue-khong',
  'mai-chau-tu-lai-lich-trinh-2-ngay',
  'moc-chau-tu-lai-duong-deo-co-kho-khong',
  'cat-ba-tu-lai-co-can-di-pha-khong',
  'thue-xe-thang-nhieu-nguoi-lai',
  'di-thung-nai-bang-o-to-tu-lai',
  'chi-phi-thue-xe-tu-lai-di-cat-ba',
  'thue-xe-tu-lai-khong-can-the-chap',
  'bao-lau-sau-khi-tra-xe-duoc-hoan-coc',
  'thue-xe-tu-lai-di-san-may-mua-lua',
]);

export function scheduleAfterArticle(post) {
  const slug = post?.slug?.current;
  if (itineraryGuides.has(slug) || slug === priceGuideSlug || Object.hasOwn(comparisons, slug)) return true;
  return post?.slug?.current === 'thue-xe-tu-lai-can-giay-to-va-coc-bao-nhieu' || post?.categories?.includes('Du lịch theo mùa') || supportGuides.some(guide => guide.slug === post?.slug?.current);
}
