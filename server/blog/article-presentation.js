import { RENTAL_PICKUP_AREAS } from '../../src/data/rentalPickupAreas.mjs';
import { AIRPORT_PATH, AIRPORT_LOAD_FIELDS } from '../../src/data/airportTransfer.mjs';
import { decisionTool } from './decision-tools.js';
import { withGuideAction } from './priority-guides.js';

const rentalArticleSlugs = new Set([
  'nhan-xe-tu-lai-noi-bai-tra-trong-ha-noi',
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
  'thue-xe-dien-hay-xe-xang-theo-thang',
  'thue-xe-tu-lai-nua-ngay-ha-noi',
]);

const sevenSeatAction = { href: '/xe?seatFilter=7', label: 'Xem giá và lịch xe 7 chỗ' };
const specificActions = new Map([
  ['lich-trinh-tam-dao-2-ngay-1-dem', { href: '/blog/thue-xe-gam-cao-tu-lai-di-tinh', label: 'So xe gầm cao cho bốn người đi Tam Đảo' }],
  ['thue-xe-tu-lai-cuoi-tuan-ha-noi', { href: '#lich-thue', label: 'So hai lịch cuối tuần' }],
  ['nhan-xe-tu-lai-noi-bai-tra-trong-ha-noi', { href: '/giao-nhan-xe-tu-lai-ha-noi?hub=noi-bai&direction=pickup&point=trung-lan', label: 'Chọn xe nhận ở Nội Bài, trả tại Cầu Giấy' }],
  ['thue-xe-dien-hay-xe-xang-theo-thang', { href: '/thue-xe-thang#monthly-pricing', label: 'Xem bảng giá thuê tháng' }],
  ['thue-xe-tu-lai-nua-ngay-ha-noi', { href: '/xe/vinfast-vf3-2025#booking', label: 'Chọn giờ thuê VinFast VF3' }],
  ['khi-nao-nen-thue-xe-7-cho', sevenSeatAction],
  ['chia-chi-phi-thue-xe-tu-lai-nhom-6-nguoi', sevenSeatAction],
  ['chon-xe-5-cho-di-pho-hay-di-tinh', { href: '/thue-xe-5-cho-tu-lai-ha-noi', label: 'Xem giá và lịch xe 5 chỗ' }],
  ['xe-dien-vinfast-di-ha-long-co-du-pin-khong', { href: '/xe?fuelFilter=%C4%90i%E1%BB%87n', label: 'Xem giá và lịch xe điện' }],
  ['thue-xe-tu-lai-di-san-bay-noi-bai', { href: AIRPORT_PATH, label: 'Xem giá xe có tài xế đi Nội Bài' }],
  ['giao-xe-tu-lai-tan-noi-ha-noi', { href: '/giao-nhan-xe-tu-lai-ha-noi', label: 'Xem xe và phí giao nhận theo lịch' }],
  ['chi-phi-thue-xe-tu-lai-2-ngay-tai-ha-noi', { href: '/cong-cu/tinh-chi-phi-thue-xe-tu-lai?days=2', label: 'Tính chi phí cho hai ngày thuê' }],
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
  const slug = post.slug.current;
  const tool = decisionTool(slug);
  if (tool && post.ctaEnabled === false) return '';
  if (slug === 'xe-san-bay-noi-bai-4-7-cho-vali') {
    const fields = AIRPORT_LOAD_FIELDS.map(([name, label, min, max, initial]) => {
      const options = Array.from({ length: max - min + 1 }, (_, i) => {
        const value = min + i;
        return `<option${value === initial ? ' selected' : ''}>${value}</option>`;
      });
      return `<label>${label}<select name="${name}">${options.join('')}</select></label>`;
    });
    return `<link rel="stylesheet" href="/rental-price-guide.css">
      <cm-trip-guide class="rental-price-guide" id="chon-xe">
        <h2>Xe nào vừa người và hành lý?</h2>
        <p>Không tính tài xế. Với chuyến khứ hồi, chọn chiều có nhiều đồ hơn.</p>
        <form method="get" action="${AIRPORT_PATH}#dat-xe" data-cta="airport_luggage_quote">
          <input type="hidden" name="load" value="luggage">
          ${fields.join('')}
          <output aria-live="polite">Xem gợi ý xe tại bước 2 của biểu mẫu báo giá.</output>
          <button type="submit">Chọn giờ và hỏi giá xe</button>
        </form>
      </cm-trip-guide>`;
  }
  if (slug === 'carnival-di-6-nguoi-va-vali') {
    return `<link rel="stylesheet" href="/rental-price-guide.css">
      <cm-trip-guide class="rental-price-guide">
        <h2>Xem giá Kia Carnival theo lịch</h2>
        <form method="get" action="/xe/kia-carnival#booking" data-cta="carnival_schedule">
          <label>Ngày nhận xe<input type="date" name="from" required></label>
          <label>Ngày trả xe<input type="date" name="to" required></label>
          <input type="hidden" name="pickupHour" value="8">
          <input type="hidden" name="returnHour" value="20">
          <button type="submit">Kiểm tra lịch và giá</button>
        </form>
        <p>Tạm tính từ 8h ngày nhận đến 20h ngày trả. Bạn có thể đổi giờ ở trang xe.</p>
      </cm-trip-guide>`;
  }
  const next = relatedGuides.get(slug);
  if (next) return `${tool || ''}<p class="article-guide-action"><a href="${next[0]}" data-blog-action="related_guide">${next[1]} →</a></p>`;
  if (tool) return tool;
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
      <a href="/cong-cu/tinh-chi-phi-thue-xe-tu-lai" data-blog-action="price_guide_calculator">So chi phí hai xe</a>
      <a href="/thue-xe-tu-lai-theo-tuan-ha-noi" data-blog-action="price_guide_week">Giá thuê theo tuần</a>
      <a href="/thue-xe-7-cho-tu-lai-ha-noi" data-blog-action="price_guide_seven_seat">So sánh xe 7 chỗ theo lịch</a>
      <a href="/blog/thue-xe-tu-lai-nua-ngay-ha-noi" data-blog-action="price_guide_half_day">Cách tính giá thuê nửa ngày</a>
    </section>`;
}

const checklist = ['/tai-lieu/checklist-nhan-tra-xe-tu-lai', 'Mở checklist nhận và trả xe hoặc tải PDF'];
const relatedGuides = new Map([
  ['giao-xe-tu-lai-tan-noi-ha-noi', ['/blog/nhan-xe-tu-lai-tai-khach-san-ha-noi', 'Hẹn giao xe khi khách sạn ở phố hẹp']],
  ['mazda-3-thue-di-cong-tac-ha-noi', ['/blog/nhan-xe-tu-lai-tai-khach-san-ha-noi', 'Nhận ô tô tại khách sạn khi đi công tác']],
  ['giao-xe-vinhomes-ocean-park-hen-o-dau', ['/thue-xe-tu-lai-vinhomes-ocean-park#nhan-xe', 'Chọn Ocean Park 1, 2 hoặc 3 để xem phí theo chiều']],
  ['smart-city-chon-xe-di-cuoi-tuan', ['/thue-xe-tu-lai-vinhomes-smart-city#nhan-xe', 'Chọn cụm tòa tại Smart City và xem giá theo lịch']],
  ['thue-vf3-hay-vf5-di-tinh-gan', ['/blog/thue-xe-dien-trai-nghiem-truoc-khi-mua', 'Bảng kiểm thử xe điện trước khi mua']],
  ['chi-phi-sac-vf6-cho-chuyen-di-300-km', ['/blog/chi-phi-sac-limo-green-di-300-km', 'Tính tiền sạc Limo Green cho cùng quãng đường 300 km']],
  ['xpander-hay-limo-green-cho-nhom-dong', ['/blog/xpander-cho-duoc-bao-nhieu-vali', 'Tính chỗ cần cho hai vali trên Xpander']],
  ['toyota-raize-hay-vinfast-vf5-di-pho', ['/blog/toyota-raize-di-tinh-4-nguoi', 'Đi Ninh Bình 4 người với Raize']],
  ['chi-phi-thue-xe-tu-lai-di-tam-dao', ['/blog/thue-hyundai-creta-cuoi-tuan-di-tinh', 'Tính tiền xăng Creta đi Tam Đảo']],
  ['mazda-3-hay-hyundai-creta-di-tinh', ['/blog/mazda-3-thue-di-cong-tac-ha-noi', 'Dự toán thuê Mazda 3 đi công tác hai ngày']],
  ['vf6-hay-vf7-phu-hop-chuyen-di-dai', ['/blog/thue-jaecoo-j7-xang-di-tinh', 'Dự toán tiền xăng và km vượt của J7']],
  ['vf5-co-phu-hop-di-tinh-khong', ['/blog/thue-vf3-hay-vf5-di-tinh-gan', 'So VF 3 với VF 5 đi Sóc Sơn và Ba Vì']],
  ['vf3-hay-vf5-phu-hop-di-pho', ['/thue-xe-4-cho-tu-lai-ha-noi', 'So giá xe 4 chỗ theo lịch']],
  ['fadil-hay-vf3-phu-hop-di-pho', ['/blog/chon-xe-tu-lai-de-do-ham-chung-cu', 'Tính khoảng trống trong ô đỗ với VF 3 và Fadil']],
  ['thue-xe-7-cho-di-tinh-2-ngay-tu-ha-noi', ['/blog/thue-xe-cho-nguoi-cao-tuoi-di-tinh', 'Xem bậc lên xuống và hàng ghế khi đi cùng ông bà']],
  ['thue-xe-tu-lai-theo-ngay-nen-dat-truoc-bao-lau', ['/blog/thue-xe-tu-lai-trong-ngay-ha-noi', 'Cách hỏi xe nếu cần nhận hôm nay']],
  ['thue-xe-tu-lai-nua-ngay-ha-noi', ['/blog/thue-xe-tu-lai-qua-dem-tinh-gia', 'Nhận tối và trả sáng hôm sau có tính nửa ngày?']],
  ['thue-xe-dien-hay-xe-xang-theo-thang', ['/blog/thue-xe-10-14-ngay-hay-theo-thang', 'Thuê hai tuần có nên lấy gói tháng?']],
  ['kinh-nghiem-don-khach-san-bay-noi-bai-t1-t2', ['/blog/dat-xe-noi-bai-khi-chuyen-bay-den-muon', 'Cách báo đổi giờ đón khi chuyến bay trễ']],
  ['gia-thue-xe-le-tet-tinh-the-nao', ['/thue-xe-tu-lai-le-30-4-1-5-ha-noi', 'So lịch thuê xe dịp 30/4 và 1/5']],
  ['creta-hay-vf6-phu-hop-gia-dinh', ['/blog/thue-xe-tu-lai-cho-gia-dinh-co-tre-nho', 'Kiểm tra ghế trẻ em và xe đẩy trước khi thuê']],
  ['limo-green-cho-duoc-bao-nhieu-vali', ['/blog/thue-xe-7-cho-di-du-7-nguoi-va-hanh-ly', 'So ba xe khi đi đủ 7 người và mang vali']],
  ['huong-dan-sac-xe-dien-thue-lan-dau', ['/blog/thue-xe-dien-tra-xe-can-bao-nhieu-pin', 'Tính mức pin còn thiếu lúc trả xe']],
  ['co-nen-thue-xe-dien-tu-lai-ha-noi-vinfast', ['/blog/thue-xe-dien-khong-co-cho-sac-tai-nha', 'Xem cách lên lịch sạc xe điện khi chung cư không có trụ sạc']],
  ['chi-phi-thue-xe-tu-lai-di-sapa', ['/blog/chi-phi-thue-xe-tu-lai-di-ha-giang', 'So với chi phí đi Hà Giang 4 ngày']],
  ['tra-xe-thue-muon-tinh-phi-the-nao', ['/blog/thue-xe-tu-lai-doi-gio-doi-ngay', 'Cách xin gia hạn hoặc đổi giờ trả xe']],
  ['bien-ban-ban-giao-xe-thue-can-co-gi', checklist],
  ['can-chup-nhung-gi-khi-nhan-xe-tu-lai', checklist],
  ['carnival-xpander-hay-limo-green', ['/blog/carnival-di-6-nguoi-va-vali', 'Kiểm tra hành lý khi đi Carnival 6 người']],
  ['lap-ke-hoach-sac-xe-dien-khi-di-tinh', ['/blog/huong-dan-sac-xe-dien-thue-lan-dau', 'Xem từng bước sạc VF 3, VF 5']],
  ['thue-xe-dien-ai-tra-phi-sac', ['/blog/huong-dan-sac-xe-dien-thue-lan-dau', 'Cách kiểm tra và kết thúc phiên sạc']],
]);

export function renderArticleBody(post, bodyHtml) {
  const action = rentalArticleAction(post);
  if (!action || !bodyHtml) return withGuideAction(post, bodyHtml);

  const offset = rentalArticleActionOffset(bodyHtml);
  const button = `<p class="article-guide-action"><a class="button primary" href="${action.href.replaceAll('&', '&amp;')}" data-blog-action="inline_vehicle_schedule">${action.label} →</a></p>`;
  return bodyHtml.slice(0, offset) + button + bodyHtml.slice(offset);
}
