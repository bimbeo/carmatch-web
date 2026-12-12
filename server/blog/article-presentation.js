import { RENTAL_PICKUP_AREAS } from '../../src/data/rentalPickupAreas.mjs';
import { AIRPORT_PATH } from '../../src/data/airportTransfer.mjs';
import { withGuideAction } from './priority-guides.js';

const rentalArticleSlugs = new Set([
  'thue-xe-tu-lai-theo-ngay-nen-dat-truoc-bao-lau',
  'thue-xe-tu-lai-cuoi-tuan-ha-noi',
  'khi-nao-nen-thue-xe-7-cho',
  'chon-xe-5-cho-di-pho-hay-di-tinh',
  'giao-xe-tu-lai-tan-noi-ha-noi',
  'thue-xe-tu-lai-khong-can-the-chap',
  'thue-xe-tu-lai-di-san-bay-noi-bai',
  'giao-xe-vinhomes-ocean-park-hen-o-dau',
  'hen-nhan-xe-va-chon-tuyen-tu-ecopark',
  'smart-city-chon-xe-di-cuoi-tuan',
  'times-city-chon-xe-di-tinh-cuoi-tuan',
  'hen-nhan-xe-cau-giay-theo-tuyen',
  'tu-long-bien-di-ha-long-ninh-binh-noi-bai',
  'chon-diem-nhan-xe-ha-dong-truoc-khi-di-tinh',
  'di-ninh-binh-bang-xe-tu-lai-co-nen-khong',
  'xe-5-cho-hay-7-cho-di-ha-long',
  'chi-phi-thue-xe-tu-lai-2-ngay-tai-ha-noi',
  'cao-toc-ha-noi-ha-long-phi-va-diem-dung',
  'moc-chau-tu-lai-duong-deo-co-kho-khong',
  'lich-trinh-tam-dao-2-ngay-1-dem',
  'lai-xe-duong-deo-tam-dao',
  'lich-trinh-moc-chau-3-ngay-2-dem',
  'ha-noi-di-sam-son-lai-xe-mat-bao-lau',
  'cat-ba-tu-lai-co-can-di-pha-khong',
  'ba-vi-cuoi-tuan-tu-lai-gui-xe-o-dau',
  'soc-son-tu-lai-mot-ngay-cho-gia-dinh',
  'mai-chau-tu-lai-lich-trinh-2-ngay',
  'vinfast-vf5-hay-toyota-innova-di-du-lich',
  'xe-dien-vinfast-di-ha-long-co-du-pin-khong',
  'chia-chi-phi-thue-xe-tu-lai-nhom-6-nguoi',
  'checklist-thue-xe-tu-lai-di-bien',
  'khi-nao-nen-thue-xe-theo-thang',
  'thue-xe-thang-cho-gia-dinh-o-ha-noi',
  'thue-xe-thang-hay-taxi-cho-nguoi-di-lam',
  'thue-xe-thang-5-cho-hay-7-cho',
]);

const sevenSeatAction = { href: '/xe?seatFilter=7', label: 'Xem giá và lịch xe 7 chỗ' };
const specificActions = new Map([
  ['khi-nao-nen-thue-xe-7-cho', sevenSeatAction],
  ['chia-chi-phi-thue-xe-tu-lai-nhom-6-nguoi', sevenSeatAction],
  ['chon-xe-5-cho-di-pho-hay-di-tinh', { href: '/xe?seatFilter=5', label: 'Xem giá và lịch xe 5 chỗ' }],
  ['xe-dien-vinfast-di-ha-long-co-du-pin-khong', { href: '/xe?fuelFilter=%C4%90i%E1%BB%87n', label: 'Xem giá và lịch xe điện' }],
  ['thue-xe-tu-lai-di-san-bay-noi-bai', { href: AIRPORT_PATH, label: 'Xem giá xe có tài xế đi Nội Bài' }],
  ['giao-xe-tu-lai-tan-noi-ha-noi', { href: '/xe', label: 'Xem xe và phí giao nhận theo lịch' }],
  ['chi-phi-thue-xe-tu-lai-2-ngay-tai-ha-noi', { href: '/xe', label: 'Xem giá xe theo ngày thuê' }],
]);

function comparableText(text) {
  return text.normalize('NFC').replace(/\s+/g, ' ').trim();
}

export function visibleArticleExcerpt(excerpt = '', bodyHtml = '') {
  const firstParagraph = /^\s*<p\b[^>]*>([\s\S]*?)<\/p>/i.exec(bodyHtml)?.[1];
  if (!firstParagraph) return excerpt;
  const intro = firstParagraph
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/<[^>]+>/g, '')
    .replace(/&(?:amp|nbsp|lt|gt|quot|#39);/g, (entity) => ({
      '&amp;': '&', '&nbsp;': ' ', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#39;': "'",
    })[entity]);
  return comparableText(intro) === comparableText(excerpt) ? '' : excerpt;
}

export function rentalArticleAction(post) {
  const slug = post.slug.current;
  if (post.ctaEnabled === false || !rentalArticleSlugs.has(slug)) return null;

  const specific = specificActions.get(slug);
  if (specific) return specific;
  const href = post.ctaPrimaryUrl || '';
  if (href === '/thue-xe-thang') return { href, label: 'Xem giá thuê xe theo tháng' };
  if (/^\/thue-xe-tu-lai-[a-z0-9-]+$/.test(href) && href !== '/thue-xe-7-cho-tu-lai-ha-noi') {
    return { href, label: 'Xem xe và điểm nhận tại khu vực' };
  }
  return { href: '/xe', label: 'Xem xe và giá theo lịch' };
}

export function rentalArticleActionOffset(bodyHtml) {
  const sections = [...bodyHtml.matchAll(/<h2\b[^>]*>/gi)];
  return sections[1]?.index ?? bodyHtml.length;
}

function isRentalPriceGuide(post) {
  return post.slug.current === 'thue-xe-tu-lai-ha-noi-gia-bao-nhieu';
}

export function renderPriceGuideSchedule(post) {
  if (!isRentalPriceGuide(post)) return '';
  return `<link rel="stylesheet" href="/rental-price-guide.css">
    <section class="rental-price-guide" aria-labelledby="rental-price-guide-heading">
      <h2 id="rental-price-guide-heading">Xem giá theo ngày bạn thuê</h2>
      <form action="/xe" method="get" data-cta="price-guide-schedule-search" aria-describedby="rental-price-guide-note">
        <label>Ngày nhận xe<input type="date" name="from" required></label>
        <label>Ngày trả xe<input type="date" name="to" required></label>
        <label>Số chỗ<select name="seatFilter">
          <option value="">Tất cả</option><option value="4">4 chỗ</option><option value="5">5 chỗ</option><option value="7">7 chỗ</option>
        </select></label>
        <label>Điểm nhận xe<select name="hub">
          <option value="">Chọn sau</option>
          ${RENTAL_PICKUP_AREAS.map(({ id, label }) => `<option value="${id}">${label}</option>`).join('')}
        </select></label>
        <button type="submit">Xem xe và giá</button>
      </form>
      <p id="rental-price-guide-note">Mặc định nhận lúc 8:00, trả lúc 20:00. Bạn có thể đổi giờ ở danh sách xe.</p>
      <a href="/thue-xe-7-cho-tu-lai-ha-noi" data-blog-action="price_guide_seven_seat">So sánh xe 7 chỗ theo lịch</a>
    </section>`;
}

export function renderArticleBody(post, bodyHtml) {
  const action = rentalArticleAction(post);
  if (!action || !bodyHtml) return withGuideAction(post, bodyHtml);

  const offset = rentalArticleActionOffset(bodyHtml);
  const button = `<p class="article-guide-action"><a class="button primary" href="${action.href}" data-blog-action="inline_vehicle_schedule">${action.label} →</a></p>`;
  return bodyHtml.slice(0, offset) + button + bodyHtml.slice(offset);
}
