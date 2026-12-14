import { blogArtworkImage, blogArtworkSrcSet } from './cover-presentation.js';
export const blogHubTitle = 'Kinh nghiệm thuê xe tự lái Hà Nội | Blog Car Match';
export const blogHubDescription = 'Cẩm nang thuê xe tự lái Hà Nội: giấy tờ, đặt cọc, giá thuê, so sánh xe và chi phí đi tỉnh. Xem giá và lịch xe theo ngày nhận, trả.';

export const blogHubFaqItems = [
  {
    question: 'Thuê xe tự lái cần chuẩn bị gì?',
    answer: 'Chuẩn bị căn cước, giấy phép lái xe hạng B còn hiệu lực và ngày giờ nhận, trả xe. Điều kiện đặt cọc được xác nhận theo từng xe.',
    href: '/chinh-sach',
    link: 'Xem điều kiện thuê xe',
  },
  {
    question: 'Xem tổng giá thuê xe ở đâu?',
    answer: 'Chọn ngày nhận, trả và mẫu xe để xem giá thuê dự kiến. Phí giao nhận được tính theo lựa chọn của bạn trên trang chi tiết xe.',
    href: '/xe',
    link: 'Xem giá và lịch xe',
  },
];

const topics = [
  { id: 'all', label: 'Tất cả' },
  { id: 'thu-tuc', label: 'Giấy tờ & cọc', match: /giay[ -]to|thu tuc|dat coc|khong-can-the-chap|hoan-coc|moi-co-bang|an toan khi dat xe/ },
  { id: 'chi-phi', label: 'Giá & phụ phí', match: /gia thue|gia-bao-nhieu|chi phi|phu phi|tinh-phi|quoc-khanh|tet-duong-lich|nhan-tra-xang|bao-hiem-xe-thue|phi-(an|sac|vetc)|phat-nguoi-thue|bao-nhieu-km-moi-ngay|qua-dem-tinh-gia|10-14-ngay|trong-ngay-ha-noi|cuoi-tuan-ha-noi|chi-phi-thue-xe-tu-lai-3-ngay/ },
  { id: 'chon-xe', label: 'Chọn xe', match: /so sanh|4-cho-hay-5-cho|xpander-hay-limo-green|chon xe|xe dien tu lai|kinh nghiem thue xe dien|du-lich-he-gia-dinh|di-le-dau-nam|phu-hop|hanh-ly|bao-nhieu-vali|tre-nho|gam-cao-tu-lai|de-do-ham|nguoi-cao-tuoi|raize-di-tinh|creta-cuoi-tuan|mazda-3-thue|fadil-di-pho|jaecoo-j7|vf3-hay-vf5-di-tinh|cho-sac-tai-nha|trai-nghiem-truoc-khi-mua|-vali$/ },
  { id: 'di-tinh', label: 'Đi tỉnh & du lịch', match: /di-thung-nai|san-may|di-cat-ba|chuyen di|di tinh|du lich|di-tinh|di-duong-dai|di-ha-giang|sac-limo-green-di-300-km|noi-bai/ },
  { id: 'nhan-tra', label: 'Nhận trả & sử dụng', match: /giao nhan|phi-ve-sinh|dat-xe-ma-mau|nhan xe tu lai|tai-khach-san-ha-noi|quy dinh su dung|xu ly su co|rui ro|bao hiem|bao-nhieu-km-moi-ngay|huong-dan-sac-xe-dien|trong-ngay-ha-noi|qua-dem-tinh-gia|doi-gio-doi-ngay|tra-xe-can-bao-nhieu-pin|ai-tra-phi-sac|lap-ke-hoach-sac-xe-dien/ },
  { id: 'thue-thang', label: 'Thuê xe tháng', match: /theo thang|10-14-ngay|doanh nghiep|thue-xe-thang/ },
  { id: 'theo-mua', label: 'Lễ & nghỉ hè', match: /du lich theo mua|gia-thue-xe-le-tet/ },
  { id: 'tet', label: 'Dịp Tết', match: /thue xe tet|-tet(?!-duong-lich)(?:-|$)/ },
  { id: 'chu-xe', label: 'Dành cho chủ xe', match: /hop tac chu xe/ },
];

const featuredGuides = [
  ['thue-xe-tu-lai-can-giay-to-va-coc-bao-nhieu', 'Giấy tờ & cọc', 'Cần giấy tờ gì, cọc bao nhiêu?', 'Giấy tờ cần chuẩn bị, các khoản cọc và những mục cần ghi trong biên bản nhận xe.'],
  ['thue-xe-tu-lai-ha-noi-gia-bao-nhieu', 'Giá thuê', 'Thuê xe ở Hà Nội hết bao nhiêu?', 'Cách dự trù tiền thuê, phí giao nhận, xăng hoặc sạc và phí đường bộ.'],
  ['limo-green-cho-duoc-bao-nhieu-vali', 'Chọn xe 7 chỗ', 'Limo Green chở được bao nhiêu vali?', 'Cách ước tính chỗ để vali, xe đẩy và hành lý khi đi đủ 7 người.'],
];

const serviceLinks = [
  ['/thue-xe-thang', 'Thuê xe theo tháng', 'Xem gói thuê dài ngày'],
  ['/xe-san-bay-noi-bai', 'Xe sân bay Nội Bài', 'Xem dịch vụ xe đặt trước'],
  ['/di-dau', 'Đi chơi gần Hà Nội', 'Xem tuyến đi và gợi ý xe'],
];

const icons = {
  arrow: '<path d="M5 12h14m-6-6 6 6-6 6"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M8 3v4m8-4v4M3 10h18m-13 5h2m4 0h2"/>',
  search: '<circle cx="11" cy="11" r="6"/><path d="m16 16 4 4"/>',
};

function icon(name) {
  return `<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${icons[name]}</svg>`;
}

function escapeHtml(value = '') {
  return String(value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
}

function fold(value) {
  return value.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/đ/g, 'd');
}

const categoryLabels = new Map([
  ['kinh nghiem thue xe', 'Kinh nghiệm thuê xe'],
  ['di dau bang xe', 'Đi đâu bằng xe'],
  ['xe va chi phi', 'Xe và chi phí'],
  ['tin carmatch', 'Tin Car Match'],
]);

function isPublicImage(url) {
  return /^\/(?!\/)|^https:\/\//i.test(url || '');
}

function renderCardCover(post, imageUrl, imageSrcSet) {
  const cover = post.mainImageUrl;
  if (!isPublicImage(cover)) return '';
  const editorialFile = post.editorialCover?.file;

  const mobileSrcSet = (post.mobileImages || [])
    .filter(({ url, width }) => isPublicImage(url) && Number.isInteger(width) && width > 0)
    .map(({ url, width }) => `${url} ${width}w`)
    .join(', ');
  const mobileSizes = '(max-width: 326px) 88px, (max-width: 459px) 27vw, (max-width: 580px) 124px';
  const desktopSizes = '(min-width: 1240px) 380px, (min-width: 901px) 31vw, 48vw';
  const sizes = mobileSrcSet ? desktopSizes : `${mobileSizes}, ${desktopSizes}`;
  return `<picture class="cm-blog-thumb">
    ${mobileSrcSet ? `<source media="(max-width: 580px)" type="image/webp" srcset="${escapeHtml(mobileSrcSet)}" sizes="${mobileSizes}" width="192" height="${editorialFile ? 108 : 144}">` : ''}
    <img src="${escapeHtml(editorialFile ? blogArtworkImage(editorialFile, 480) : imageUrl(cover))}"
      srcset="${escapeHtml(editorialFile ? blogArtworkSrcSet(editorialFile) : imageSrcSet(cover))}" sizes="${sizes}" alt="" loading="lazy" decoding="async" width="720" height="405">
  </picture>`;
}

export function renderBlogHub(posts, { imageUrl, imageSrcSet, formatDate, loadError = false, loading = false }) {
  const catalog = posts.filter((post) => /^[\p{L}\p{N}-]+$/u.test(post.slug?.current || ''));
  const slugs = new Set(catalog.map((post) => post.slug.current));
  const featured = featuredGuides.filter(([slug]) => slugs.has(slug));
  const entries = catalog.map((post) => {
    const categories = Array.isArray(post.categories) ? post.categories : [];
    const topicText = fold(`${categories.join(' ')} ${post.slug.current}`);
    const postTopics = topics.filter(({ match }) => match?.test(topicText)).map(({ id }) => id);
    return { post, categories, postTopics };
  });
  const availableTopics = new Set(entries.flatMap(({ postTopics }) => postTopics));
  const ownerGuides = entries.filter(({ postTopics }) => postTopics.includes('chu-xe'));
  const renterGuides = entries.filter(({ postTopics }) => !postTopics.includes('chu-xe'));
  const tetGuides = renterGuides.filter(({ postTopics }) => postTopics.includes('tet'));
  const evergreenGuides = renterGuides.filter(({ postTopics }) => !postTopics.includes('tet'));
  const ordered = [
    ...tetGuides.slice(0, 1), ...evergreenGuides, ...tetGuides.slice(1), ...ownerGuides,
  ];
  const cards = ordered.map(({ post, categories, postTopics }) => {
    const slug = post.slug.current;
    const excerpt = featured.find(([featuredSlug]) => featuredSlug === slug)?.[3] || post.excerpt;
    const category = categories[0] || '';
    const label = categoryLabels.get(fold(category)) || category;
    return `<article class="cm-blog-card" data-blog-post data-topics="${postTopics.join(' ')}">
      <a href="/blog/${encodeURIComponent(slug)}">
        ${renderCardCover(post, imageUrl, imageSrcSet)}
        <div class="cm-blog-card-body">
          ${label ? `<span class="cm-blog-label">${escapeHtml(label)}</span>` : ''}
          <h3>${escapeHtml(post.title)}</h3>
          ${excerpt ? `<p>${escapeHtml(excerpt)}</p>` : ''}
          <div class="cm-blog-card-foot">
            ${post.publishedAt ? `<time datetime="${escapeHtml(post.publishedAt)}">${escapeHtml(formatDate(post.publishedAt))}</time>` : '<span>Car Match</span>'}
            ${icon('arrow')}
          </div>
        </div>
      </a>
    </article>`;
  }).join('\n');

  return `<main class="cm-blog-hub" id="main-content" data-blog-hub>
    <section class="cm-blog-hero" aria-labelledby="blog-heading">
      <div class="cm-blog-intro">
        <p class="cm-blog-label">Cẩm nang Car Match</p>
        <h1 id="blog-heading">Kinh nghiệm thuê xe tự lái Hà Nội</h1>
        <p>Chuẩn bị giấy tờ, tính chi phí và chọn xe phù hợp cho chuyến đi của bạn.</p>
        <a class="cm-blog-text-link" href="#bai-viet">Tìm bài viết ${icon('arrow')}</a>
      </div>
      <div class="cm-blog-booking">
        <div class="cm-blog-booking-head">
          <span class="cm-blog-icon">${icon('calendar')}</span>
          <div><h2>Xem xe theo lịch</h2><p>Kiểm tra xe còn lịch và giá thuê dự kiến.</p></div>
        </div>
        <form action="/xe" method="get" data-blog-dates data-cta="blog_hub_check_dates">
          <div class="cm-blog-dates">
            <label>Ngày nhận xe<input type="date" name="from" required></label>
            <label>Ngày trả xe<input type="date" name="to" required></label>
          </div>
          <button class="cm-blog-primary" type="submit">Xem giá và lịch xe ${icon('arrow')}</button>
        </form>
        <div class="cm-blog-booking-links">
          <a href="/xe" data-cta="blog_hub_fleet">Xem tất cả xe</a>
          <a href="https://zalo.me/0971163290" data-cta="blog_hub_zalo">Hỏi qua Zalo</a>
        </div>
      </div>
    </section>
    ${featured.length ? `<section class="cm-blog-section" aria-labelledby="blog-start-title">
      <h2 id="blog-start-title">Nên đọc trước khi thuê</h2>
      <div class="cm-blog-featured">${featured.map(([slug, label, title]) => `<a href="/blog/${slug}" data-cta="blog_hub_featured_guide">
        <div><span class="cm-blog-label">${label}</span><h3>${title}</h3></div>${icon('arrow')}
      </a>`).join('')}</div>
    </section>` : ''}
    ${tetGuides.length ? `<a class="cm-blog-season" href="/thue-xe-tu-lai-tet-ha-noi" data-cta="blog_hub_tet">
      <span>${icon('calendar')}<strong>Thuê xe tự lái Tết 2027</strong></span><span>Xem cách đặt xe Tết ${icon('arrow')}</span>
    </a>` : ''}
    <section class="cm-blog-section cm-blog-library" id="bai-viet" aria-labelledby="blog-library-title">
      <div class="cm-blog-library-head">
        <h2 id="blog-library-title">Khám phá bài viết</h2>
        <label class="cm-blog-search" data-blog-controls hidden>${icon('search')}<input type="search" aria-label="Tìm bài viết" placeholder="Tìm mẫu xe, giấy tờ, chi phí…"></label>
      </div>
      ${catalog.length ? `<div class="cm-blog-topics" data-blog-controls hidden role="group" aria-label="Lọc bài viết theo chủ đề">
        ${topics.filter(({ id }) => id === 'all' || availableTopics.has(id)).map(({ id, label }) => `<button type="button" data-blog-topic="${id}" aria-pressed="${id === 'all'}">${label}</button>`).join('')}
      </div>
      <p class="cm-blog-count" role="status" data-blog-count>${catalog.length} bài viết</p>
      <div class="cm-blog-grid">${cards}</div>
      <div class="cm-blog-empty" data-blog-empty hidden><p>Chưa tìm thấy bài viết phù hợp.</p><button class="cm-blog-outline" type="button" data-blog-reset>Xóa bộ lọc</button></div>
      <button class="cm-blog-outline cm-blog-more" type="button" data-blog-more hidden>Xem thêm bài viết</button>` : `<p class="cm-blog-empty" role="status">${loading ? 'Đang tải bài viết…' : loadError ? 'Chưa tải được bài viết. Vui lòng thử lại sau.' : 'Chưa có bài viết để hiển thị.'}</p>`}
    </section>
    <div class="cm-blog-next">
      <div><h2>Đã có lịch đi?</h2><p>Chọn xe và xem chi phí dự kiến cho chuyến đi.</p></div>
      <a href="/xe" data-cta="blog_hub_after_articles">Xem danh sách xe ${icon('arrow')}</a>
    </div>
    <section class="cm-blog-section" aria-labelledby="blog-planning-title">
      <h2 id="blog-planning-title">Lên kế hoạch chuyến đi</h2>
      <div class="cm-blog-featured">${serviceLinks.map(([href, label, detail]) => `<a href="${href}" data-cta="blog_hub_service">
        <div><h3>${label}</h3><p>${detail}</p></div>${icon('arrow')}
      </a>`).join('')}</div>
      ${ownerGuides.length ? `<a class="cm-blog-text-link" href="/hop-tac#thu-nhap" data-cta="blog_hub_owner_income">Tính thu nhập cho thuê xe ${icon('arrow')}</a><a class="cm-blog-text-link" href="/hop-tac-chu-xe-cho-thue-tet" data-cta="blog_hub_tet_owner">Hợp tác chủ xe dịp Tết ${icon('arrow')}</a>` : ''}
    </section>
    <section class="cm-blog-section cm-blog-faq" aria-labelledby="blog-faq-title">
      <h2 id="blog-faq-title">Câu hỏi thường gặp</h2>
      ${blogHubFaqItems.map(({ question, answer, href, link }) => `<details><summary>${escapeHtml(question)}</summary><p>${escapeHtml(answer)} <a href="${href}">${escapeHtml(link)}</a>.</p></details>`).join('')}
      <a class="cm-blog-text-link" href="/faq">Xem tất cả câu hỏi ${icon('arrow')}</a>
    </section>
  </main>`;
}
