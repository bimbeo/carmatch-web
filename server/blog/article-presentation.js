import { comparisons, priceGuideSlug } from '../../src/data/choiceOptions.mjs';
import { choiceForm } from './choice-form.js';
import { AIRPORT_PATH, AIRPORT_LOAD_FIELDS } from '../../src/data/airportTransfer.mjs';
import { decisionTool } from './decision-tools.js';
import { withGuideAction } from './priority-guides.js';

const readingGuides = new Map([
  ['thue-xe-tu-lai-ha-noi-gia-bao-nhieu', {
    heading: 'Tổng tiền trên bộ lọc đã gồm những gì?',
    href: '/blog/thue-xe-tu-lai-theo-ngay-nen-dat-truoc-bao-lau',
    label: 'Thuê theo ngày nên đặt trước bao lâu?',
  }],
  ['vf5-co-phu-hop-di-tinh-khong', {
    heading: 'Gia đình năm người có nên thuê VF5 đi tỉnh?',
    href: '/blog/vinfast-vf5-hay-toyota-innova-di-du-lich',
    label: 'So sánh VF 5 và Innova cho chuyến du lịch',
  }],
  ['thue-xe-tu-lai-cho-gia-dinh-co-tre-nho', {
    href: '/blog/thue-xe-thang-cho-gia-dinh-o-ha-noi',
    label: 'Gia đình ở Hà Nội thuê xe theo tháng cần tính gì?',
  }],
  ['vf3-vf5-hay-vf6-phu-hop-di-pho', {
    href: '/blog/thue-vinfast-fadil-di-pho-ha-noi',
    label: 'Chi phí thuê Fadil đi phố Hà Nội một ngày',
  }],
]);

// Keep the link beside the relevant answer, or under "Đọc tiếp" if the editor moves it.
export function articleReadingGuide(slug, html = '') {
  const guide = readingGuides.get(slug);
  if (!guide || html.includes(guide.href)) return { html };
  if (guide.heading) {
    const section = /<h2\b[^>]*>([^<]+)<\/h2>\s*<p\b[^>]*>[\s\S]*?<\/p>/gi;
    for (const match of html.matchAll(section)) {
      if (match[1].trim() !== guide.heading) continue;
      const end = match.index + match[0].length;
      const link = `<p><a href="${guide.href}" data-blog-action="related_post">${guide.label}</a></p>`;
      return { html: html.slice(0, end) + link + html.slice(end) };
    }
  }
  return { html, related: { href: guide.href, label: guide.label, action: 'related_post' } };
}

export const depositSlug = 'thue-xe-tu-lai-can-giay-to-va-coc-bao-nhieu';
const depositGuides = new Set([depositSlug, 'thue-xe-tu-lai-khong-can-the-chap']);
export const depositTitle = 'Thuê xe tự lái cần giấy tờ gì, cọc bao nhiêu? | Car Match';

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
  if (post.ctaEnabled !== false && (slug === priceGuideSlug || Object.hasOwn(comparisons, slug))) {
    return { href: '#lich-thue', label: slug === priceGuideSlug ? 'Lọc xe theo tổng tiền thuê' : 'So giá theo lịch của bạn' };
  }
  if (post.ctaEnabled !== false && slug === 'thue-xe-thang-nhieu-nguoi-lai')
    return { href: '#du-toan-thang', label: 'Tính giá xe dùng chung' };
  if (post.ctaEnabled !== false && ['di-thung-nai-bang-o-to-tu-lai', 'chi-phi-thue-xe-tu-lai-di-cat-ba', 'thue-xe-tu-lai-di-san-may-mua-lua'].includes(slug))
    return { href: '#du-toan-tuyen', label: 'Xem chi phí theo lịch' };
  if (post.ctaEnabled !== false && depositGuides.has(slug))
    return { href: '#tinh-coc', label: 'Tính cọc theo xe và lịch thuê' };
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


import { providerSlug, providerForm } from './provider-guide.js';

function depositForm() {
  const hours = Array.from({length:17}, (_, i) => `<option value="${i + 7}">${i + 7}h00</option>`).join('');
  return `<link rel="stylesheet" href="/rental-price-guide.css">
    <cm-trip-guide class="rental-price-guide provider-guide" id="tinh-coc" data-tool="deposit">
      <h2>Tính cọc giữ lịch và tiền thuê còn lại</h2>
      <p>Ví dụ theo giá cơ bản ngày 14/12/2026, tự nhận xe lúc 8h và trả lúc 20h trong một ngày thường. Cọc giữ lịch được trừ vào tiền thuê. Bảng chưa tính tài sản bảo đảm.</p>
      <div class="table-wrap"><table>
        <thead><tr><th scope="col">Xe và giá thuê</th><th scope="col">Cọc dự kiến</th><th scope="col">Còn trả</th></tr></thead>
        <tbody>
          <tr><th scope="row"><a href="/xe/vinfast-vf3-2025">VF3 2025</a><br>600.000đ</th><td>200.000đ</td><td>400.000đ</td></tr>
          <tr><th scope="row"><a href="/xe/mitsubishi-xpander-2023">Xpander 2023</a><br>1.000.000đ</th><td>300.000đ</td><td>700.000đ</td></tr>
          <tr><th scope="row"><a href="/xe/kia-carnival">Carnival</a><br>2.000.000đ</th><td>600.000đ</td><td>1.400.000đ</td></tr>
        </tbody>
      </table></div>
      <p>Đổi mẫu xe hoặc giờ nhận trả để tính cho chuyến của bạn.</p>
      <form hidden>
        <label class="wide">Mẫu xe<select name="vehicle"></select></label>
        <label>Ngày nhận<input type="date" name="from" required></label>
        <label>Giờ nhận<select name="pickupHour">${hours}</select></label>
        <label>Ngày trả<input type="date" name="to" required></label>
        <label>Giờ trả<select name="returnHour">${hours}</select></label>
        <output aria-live="polite" aria-atomic="true"></output>
        <span class="wide" data-security></span>
        <a class="wide" data-book data-blog-action="deposit_to_booking" hidden>Kiểm tra lịch và chọn xe</a>
      </form>
      <a href="/xe" data-fallback>Xem giá và điều kiện từng xe</a>
      <p>Giá tạm tính trước ưu đãi. Chỉ chuyển cọc khi Car Match đã xác nhận xe, số tiền và hướng dẫn thanh toán.</p>
    </cm-trip-guide>`;
}

export function renderPriceGuideSchedule(post) {
  const choices = choiceForm(post.slug.current);
  if (choices) return post.ctaEnabled === false ? '' : choices;
  if (depositGuides.has(post.slug.current) && post.ctaEnabled !== false) return depositForm();
  if (post.slug.current === providerSlug && post.ctaEnabled !== false) return providerForm();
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
  if (next) {
    const links = slug === 'bien-ban-ban-giao-xe-thue-can-co-gi' ? [next, checklist] : [next];
    if (slug === 'lap-ke-hoach-sac-xe-dien-khi-di-tinh') links.push(['/cong-cu/du-toan-pin-xe-dien-di-tinh', 'Tính quãng đường và số lần sạc theo pin dự phòng']);
    return (tool || '') + links.map(([url, label]) =>
      `<p class="article-guide-action"><a href="${url}"${url.startsWith('/en/') ? ' lang="en" hreflang="en"' : ''} data-blog-action="related_guide">${label} →</a></p>`
    ).join('');
  }
  if (tool) return tool;
  return '';
}

const checklist = ['/tai-lieu/checklist-nhan-tra-xe-tu-lai', 'Mở checklist nhận và trả xe hoặc tải PDF'];
const relatedGuides = new Map([
  ['chi-phi-thue-xe-tu-lai-di-cat-ba', ['/lap-ke-hoach-chuyen-di/cat-ba', 'Tính thêm tiền ăn ở cho chuyến Cát Bà']],
  ['di-thung-nai-bang-o-to-tu-lai', ['/lap-ke-hoach-chuyen-di/hoa-binh', 'Dự toán chuyến Hòa Bình trước khi cộng chặng ra bến Thung Nai']],
  ['thue-xe-co-tai-xe-tinh-gia-the-nao', ['/blog/tu-thue-xe-tu-lai-hay-thue-nguoi-lai-xe-ca-nhan', 'Đã có xe riêng? Hỏi tài xế lái hộ']],
  ['dat-xe-ma-mau-da-chon-khong-con', ['/cong-cu/tim-xe-tu-lai-tuong-tu', 'Xem xe khác phù hợp với số người và lịch thuê']],
  ['xe-thay-the-khi-bao-duong-xu-ly-the-nao', ['/blog/gara-can-xe-thay-the-cho-khach', 'Mẫu hỏi xe thay thế cho cố vấn dịch vụ gara']],
  ['thue-xe-tu-lai-tet-2027-nen-dat-truoc-bao-lau', ['/blog/thue-xe-tu-lai-tet-duong-lich-ha-noi', 'Xem cách chọn lịch thuê dịp Tết Dương lịch']],
  ['thue-xe-cho-du-an-ngan-han-ha-noi', ['/blog/thue-xe-thang-nhieu-nguoi-lai', 'Chia ca và bàn giao xe giữa hai người lái']],
  ['co-duoc-cho-nguoi-khac-lai-xe-thue-khong', ['/blog/thue-xe-thang-nhieu-nguoi-lai', 'Đăng ký nhiều người lái cho xe thuê tháng']],
  ['mai-chau-tu-lai-lich-trinh-2-ngay', ['/blog/di-thung-nai-bang-o-to-tu-lai', 'Canh giờ tàu và gửi ô tô ở Thung Nai']],
  ['moc-chau-tu-lai-duong-deo-co-kho-khong', ['/blog/thue-xe-tu-lai-di-san-may-mua-lua', 'Tính số ngày và km khi đi săn mây, ngắm lúa']],
  ['cat-ba-tu-lai-co-can-di-pha-khong', ['/blog/chi-phi-thue-xe-tu-lai-di-cat-ba', 'So chi phí gửi xe ở bờ và đưa xe qua phà']],
  ['chi-phi-sac-vf5-cho-chuyen-di-300-km', ['/cong-cu/du-toan-pin-xe-dien-di-tinh', 'Thử dự toán pin cho quãng đường của bạn']],
  ['xpander-cho-duoc-bao-nhieu-vali', ['/tai-lieu/so-sanh-cop-xe-thue-theo-vali', 'So chỗ xếp vali, xe đẩy và giá 6 mẫu xe']],
  ['thue-xe-7-cho-di-du-7-nguoi-va-hanh-ly', ['/tai-lieu/so-sanh-cop-xe-thue-theo-vali', 'Tính chỗ cần cho hành lý khi đi đủ 7 người']],
  ['noi-bai-ve-pho-co-di-bang-gi', ['/en/guides/noi-bai-airport-to-old-quarter', 'Read the airport transfer guide in English']],
  ['nguoi-nuoc-ngoai-thue-xe-tu-lai-can-giay-to-gi', ['/en/guides/self-drive-car-rental-hanoi-requirements', 'Driving licence and IDP checklist in English']],
  ['thue-xe-thang-cho-chuyen-gia-nuoc-ngoai', ['/en/monthly-car-rental-hanoi', 'Check monthly rates in English']],
  ['di-noi-bai-nen-di-taxi-xe-cong-nghe-hay-xe-dat-truoc', ['/en/guides/noi-bai-airport-to-old-quarter', 'Noi Bai to the Old Quarter in English']],
  ['chi-phi-thue-xe-tu-lai-di-ninh-binh', ['/blog/thue-xe-tu-lai-quoc-khanh-2-9-ha-noi', 'Đi Ninh Bình dịp 2/9 hai hay ba ngày?']],
  ['di-ninh-binh-bang-xe-tu-lai-co-nen-khong', ['/blog/thue-xe-tu-lai-quoc-khanh-2-9-ha-noi', 'Chọn giờ giao xe dịp Quốc khánh']],
  ['thue-xe-tu-lai-trong-ngay-ha-noi', ['/blog/thue-xe-tu-lai-tet-duong-lich-ha-noi', 'Xem giá thuê ngày 1/1 tại Hà Nội']],
  ['chi-phi-thue-xe-tu-lai-di-yen-tu', ['/blog/thue-xe-tu-lai-di-le-dau-nam-tu-ha-noi', 'Chọn giờ nhận xe đi lễ đầu năm']],
  ['chi-phi-thue-xe-tu-lai-di-do-son', ['/blog/thue-xe-tu-lai-du-lich-he-gia-dinh', 'Xếp vali và xe đẩy cho chuyến đi biển']],
  ['chi-phi-thue-xe-tu-lai-di-sam-son', ['/blog/thue-xe-tu-lai-du-lich-he-gia-dinh', 'So xe 7 chỗ cho chuyến nghỉ hè']],
  ['thue-xe-tu-lai-cho-gia-dinh-co-tre-nho', ['/blog/thue-xe-tu-lai-du-lich-he-gia-dinh', 'Đi biển với xe đẩy và hai vali']],
  ['huy-lich-thue-xe-co-duoc-hoan-coc-khong', ['/blog/dat-xe-ma-mau-da-chon-khong-con', 'Đã cọc mà hết mẫu xe thì sao?']],
  ['thue-xe-dien-tra-xe-can-bao-nhieu-pin', ['/blog/thue-xe-tu-lai-nhan-tra-xang-the-nao', 'Đối chiếu xăng khi trả xe xăng']],
  ['co-duoc-hut-thuoc-tren-xe-thue-khong', ['/blog/phi-ve-sinh-xe-tu-lai-tinh-khi-nao', 'Cách ghi nhận mùi và phí vệ sinh']],
  ['co-duoc-mang-thu-cung-len-xe-thue-khong', ['/blog/phi-ve-sinh-xe-tu-lai-tinh-khi-nao', 'Đối chiếu lông thú và phí vệ sinh']],
  ['bao-lau-sau-khi-tra-xe-duoc-hoan-coc', ['/blog/de-quen-do-tren-xe-thue-tu-lai', 'Báo quên đồ sau khi trả xe']],
  ['xe-thue-tu-lai-gap-su-co-tai-nan-hong-xe-lam-gi', ['/blog/bao-hiem-xe-thue-chi-tra-nhung-gi', 'Cách tính mức miễn thường']],
  ['chi-phi-thue-xe-tu-lai-di-mai-chau', ['/blog/chi-phi-thue-xe-tu-lai-di-pu-luong', 'So tiền xe đi Pù Luông 2 ngày']],
  ['chi-phi-thue-xe-tu-lai-2-ngay-tai-ha-noi', ['/blog/chi-phi-thue-xe-tu-lai-di-ba-be', 'Dự toán đi hồ Ba Bể 2 ngày']],
  ['chi-phi-thue-xe-tu-lai-di-ha-giang', ['/blog/chi-phi-thue-xe-tu-lai-di-thac-ban-gioc', 'Dự toán 780 km đi Cao Bằng và thác Bản Giốc']],
  ['thue-xe-cho-nguoi-cao-tuoi-di-tinh', ['/blog/chi-phi-thue-xe-tu-lai-di-yen-tu', 'Tính giờ về và chi phí đi lễ Yên Tử']],
  ['chi-phi-thue-xe-tu-lai-di-hai-phong', ['/blog/chi-phi-thue-xe-tu-lai-di-do-son', 'So tiền xe đi thẳng ra biển Đồ Sơn']],
  ['ha-noi-di-sam-son-lai-xe-mat-bao-lau', ['/blog/chi-phi-thue-xe-tu-lai-di-sam-son', 'So chi phí xe đi Sầm Sơn 3 ngày']],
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
  ['bien-ban-ban-giao-xe-thue-can-co-gi', ['/tai-lieu/mau-bien-ban-ban-giao-oto-tu-lai', 'Tải mẫu biên bản Word và PDF để điền']],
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
