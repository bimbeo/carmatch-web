import { airportPickupGuide } from './airport-pickup-guide.js';
import { invoiceSlug, monthlyInvoiceGuide } from './monthly-guides.js';
import { driverComparisonGuide } from './driver-guides.js';
import { airportPriceGuide } from './airport-price-guide.js';

const revisedAt = '2026-12-02T22:15:00+07:00';

export const paperworkGuide = {
  title: 'Thuê xe tự lái cần giấy tờ gì, cọc bao nhiêu?',
  seoTitle: 'Thuê xe tự lái cần giấy tờ gì, cọc bao nhiêu?',
  seoDescription: 'Thuê xe tự lái tại Car Match cần căn cước và bằng lái hạng B còn hiệu lực. Xem ví dụ cọc giữ lịch, tài sản bảo đảm và số tiền trả khi nhận xe.',
  excerpt: 'Giấy tờ cần mang khi nhận xe, cách đọc cọc giữ lịch và mức tài sản bảo đảm trên từng xe Car Match.',
  ctaPrimaryUrl: '/xe',
  ctaPrimaryLabel: 'Xem giá và điều kiện từng xe',
  updatedAt: '2026-12-12T00:00:00+07:00',
  bodyHtml: `<p>Khi nhận xe tại Car Match, chuẩn bị <strong>căn cước bản gốc và giấy phép lái xe hạng B còn hiệu lực</strong> để đối chiếu. Số tiền cần chuẩn bị gồm <strong>cọc giữ lịch</strong> theo báo giá và <strong>tài sản bảo đảm</strong> theo điều kiện của chiếc xe bạn chọn.</p>
    <h2>Ai cần mang giấy tờ khi nhận xe?</h2>
    <p>Hãy báo rõ ai đứng tên thuê, ai đến nhận và ai trực tiếp lái. Nếu người đặt hộ hoặc có người lái thay, gửi thông tin của từng người lái để Car Match đối chiếu giấy phép phù hợp và xác nhận người được lái trước khi bàn giao. Hỏi trước nếu giấy tờ sắp hết hạn hoặc bạn cần dùng giấy tờ khác.</p>
    <p>Lúc hỏi lịch, gửi tên người nhận, số điện thoại, ngày giờ thuê và điểm hẹn. Chỉ gửi ảnh giấy tờ khi Car Match hướng dẫn qua kênh chính thức. Chuẩn bị bản gốc để đối chiếu tại buổi nhận xe.</p>
    <h2>Cọc giữ lịch và tài sản bảo đảm tính thế nào?</h2>
    <div class="table-wrap"><table><thead><tr><th scope="col">Khoản</th><th scope="col">Thời điểm</th><th scope="col">Cách đối chiếu</th></tr></thead><tbody>
      <tr><th scope="row">Cọc giữ lịch</th><td>Sau khi Car Match xác nhận xe, lịch và gửi hướng dẫn chuyển khoản.</td><td>Xem số tiền giữ lịch và dòng còn lại khi nhận xe trên báo giá.</td></tr>
      <tr><th scope="row">Tài sản bảo đảm</th><td>Khi nhận xe, theo điều kiện của mẫu xe và hợp đồng.</td><td>Chốt mức tiền hoặc tài sản chấp nhận, biên nhận và điều kiện hoàn trả.</td></tr>
    </tbody></table></div>
    <p>Ví dụ để đọc báo giá: tổng tiền thuê 1.500.000đ, cọc giữ lịch được cấn trừ 450.000đ thì tiền thuê còn lại là 1.050.000đ. Nếu xe yêu cầu tài sản bảo đảm, chuẩn bị riêng khoản này theo xác nhận bàn giao.</p>
    <h2>Xem mức bảo đảm trên trang xe nào?</h2>
    <p>Khi rà ngày 12/12/2026, mục <strong>Điều kiện thuê</strong> trên <a href="/xe/vinfast-vf3-2025">VinFast VF3 2025</a> niêm yết mức tiền bảo đảm từ 15 triệu đồng, <a href="/xe/mitsubishi-xpander-2023">Mitsubishi Xpander 2023</a> từ 25 triệu đồng và <a href="/xe/kia-carnival">Kia Carnival</a> từ 30 triệu đồng. Cả ba trang có phương án xe máy tương đương. Hãy hỏi Car Match xác nhận phương án áp dụng cho đúng xe và ngày thuê của bạn.</p>
    <h2>Chốt gì trước khi chuyển tiền?</h2>
    <ol>
      <li>Chọn mẫu xe, giờ nhận và trả. Nếu giao tận nơi hoặc tại Nội Bài, chốt điểm và phí cho từng chiều cần giao nhận.</li>
      <li>Đối chiếu tổng chi phí dự kiến, cọc giữ lịch, phần còn lại, tài sản bảo đảm và điều kiện đổi hoặc hủy. Chỉ chuyển tiền theo hướng dẫn của Car Match sau khi nhận xác nhận.</li>
      <li>Khi bàn giao, chụp ảnh hiện trạng, ghi số km, mức xăng hoặc pin, chìa khóa và phụ kiện. Giữ biên bản cùng biên nhận tài sản nếu có.</li>
    </ol>
    <p>Điều kiện hoàn cọc giữ lịch khi hủy và hoàn tài sản bảo đảm sau khi trả xe phụ thuộc xác nhận của chuyến thuê. Xem <a href="/chinh-sach">chính sách thuê xe</a> để biết các khoản thường cần đối soát. Với lịch Tết, <a href="/thue-xe-tu-lai-tet-ha-noi">kiểm tra xe và yêu cầu báo giá theo ngày</a> trước khi chuyển tiền.</p>`,
};

import { providerGuide, providerSlug } from './provider-guide.js';

const guides = {
  [providerSlug]: providerGuide,
  [invoiceSlug]: monthlyInvoiceGuide,
  'nen-thue-xe-tu-lai-hay-xe-co-tai-xe-taxi-xe-cong-nghe': driverComparisonGuide,
  'kinh-nghiem-don-khach-san-bay-noi-bai-t1-t2': airportPickupGuide,
  'taxi-san-bay-noi-bai-gia-bao-nhieu': airportPriceGuide,
  'thue-xe-tu-lai-can-giay-to-va-coc-bao-nhieu': paperworkGuide,
  'moi-co-bang-lai-co-thue-xe-tu-lai-duoc-khong': {
    title: 'Mới có bằng lái có thuê xe tự lái được không?',
    excerpt: 'Cách chuẩn bị giấy tờ, mô tả tuyến đi và chọn xe cho chuyến tự lái đầu tiên.',
    ctaPrimaryUrl: '/xe?seatFilter=4',
    ctaPrimaryLabel: 'Xem xe 4 chỗ theo ngày',
    bodyHtml: `<p>Bạn có thể gửi yêu cầu thuê xe ngay khi có bằng lái còn hiệu lực và phù hợp với xe. Car Match xem xét mẫu xe, tuyến đi, thời gian thuê và kinh nghiệm lái thực tế trước khi xác nhận.</p>
      <h2>Gửi gì để Car Match tư vấn đúng xe?</h2>
      <ul><li>Ngày giờ nhận, trả và khu vực nhận xe.</li><li>Tuyến dự kiến, nhất là khi có cao tốc, đèo hoặc phải lái ban đêm.</li><li>Số người, hành lý và mức độ quen lái trong phố, đỗ xe hoặc xuống hầm.</li></ul>
      <p>Chuẩn bị căn cước và bằng lái để đối chiếu khi nhận xe. Xem trước <a href="/blog/thue-xe-tu-lai-can-giay-to-va-coc-bao-nhieu">giấy tờ và điều kiện cọc</a>.</p>
      <h2>Chọn xe cho chuyến đầu tiên</h2>
      <p>Nếu đi phố ít người và ít đồ, có thể xem <a href="/xe/vinfast-vf3-2025">VinFast VF3 4 chỗ</a>. Nếu cần thêm một chỗ ngồi, xem <a href="/xe/vinfast-vf5-2024">VinFast VF5 5 chỗ</a>. Cả hai đều là xe điện, nên kiểm tra điểm sạc, điều kiện trả pin và khoang hành lý trước khi chọn.</p>
      <p>Với chuyến đầu, chọn giờ nhận ban ngày và dành thời gian làm quen với phanh, gương, cách lùi xe và các hỗ trợ trên đúng chiếc xe nhận. Nếu lịch có đường đèo hoặc phải lái đêm, trao đổi trước để chọn phương án phù hợp.</p>`,
  },
  'limo-green-cho-duoc-bao-nhieu-vali': {
    excerpt: 'Cách kiểm tra chỗ để vali, xe đẩy và hành lý khi Limo Green dùng đủ 7 chỗ.',
    seoDescription: 'Đi đủ 7 người trên Limo Green nên đo vali thế nào? Xem cách kiểm tra cốp và chọn phương án khi có nhiều hành lý.',
    ctaPrimaryUrl: '/xe/vinfast-limo-green-2025',
    ctaPrimaryLabel: 'Xem ảnh và lịch thuê Limo Green',
    bodyHtml: `<p>Khi dùng đủ 7 chỗ trên Limo Green, số vali xếp vừa tùy kích thước và hình dạng của hành lý. Hãy đo từng món lớn rồi nhờ Car Match kiểm tra khoang hành lý trên đúng chiếc xe với hàng ghế cuối dựng lên.</p>
      <h2>Cách kiểm tra trước khi đặt</h2>
      <ol><li>Đếm số người, kể cả trẻ em và vị trí cần gắn ghế trẻ em.</li><li>Đo dài × rộng × cao của từng vali, tính cả bánh xe và tay kéo đã thu. Với xe đẩy, đo khi gấp gọn.</li><li>Gửi ảnh và kích thước các món khó xếp. Nhờ kiểm tra xem cửa cốp có đóng được và đồ có thể giữ cố định khi chạy hay không.</li></ol>
      <h2>Nếu đi đủ 7 người và mang nhiều đồ</h2>
      <p>Giữ đủ ghế cho hành khách, đặt vật nặng thấp và tránh che tầm nhìn. Nếu hành lý vượt chỗ chứa, có thể dùng túi mềm cho đồ nhẹ hoặc xem <a href="/xe/kia-carnival">Kia Carnival</a> và nhờ kiểm tra cốp theo cùng danh sách hành lý.</p>
      <p>Đọc thêm <a href="/blog/carnival-xpander-hay-limo-green">so sánh Carnival, Xpander và Limo Green</a> nếu đang cân nhắc cả ngân sách và không gian cho gia đình.</p>`,
  },
  'chi-phi-thue-xe-tu-lai-3-ngay-2-dem': {
    updatedAt: '2026-12-13T10:33:00+07:00',
    excerpt: 'So tiền xe, xăng và phí đường cho nhóm 4 hoặc 6 người cùng đi 450 km. Xem riêng tiền cọc trước khi chia chi phí.',
    seoDescription: 'Dự trù tiền thuê xe tự lái 3 ngày 2 đêm từ Hà Nội. So Fadil 4 người và Xpander 6 người trên cùng tuyến, gồm xăng, phí đường và tiền cọc.',
    ctaPrimaryUrl: '/xe',
    ctaPrimaryLabel: 'Xem giá xe theo ngày thuê',
    bodyHtml: `<p>Chi phí thuê xe tự lái 3 ngày 2 đêm gồm tiền thuê theo giờ nhận, trả xe và các khoản bạn dùng trong chuyến đi. Hãy chốt giờ trước để biết số ngày tính tiền, rồi cộng giao nhận, xăng hoặc sạc, cầu đường và gửi xe.</p>
      <h2>Ví dụ dự trù chuyến 3 ngày 2 đêm</h2>
      <p>Giả sử chọn <a href="/xe/vinfast-vf3-2025">VinFast VF3 2025</a>, lịch được tính đủ ba ngày ở mức 600.000đ/ngày và tự nhận, trả ở điểm miễn phí. Giá ngày dùng trong ví dụ được đối chiếu ngày 02/12/2026. Sạc, cầu đường và gửi xe bên dưới là số giả định để minh họa cách tính.</p>
      <div class="table-wrap"><table><thead><tr><th>Khoản</th><th>Ví dụ</th></tr></thead><tbody>
        <tr><th scope="row">Tiền thuê 3 ngày × 600.000đ</th><td>1.800.000đ</td></tr>
        <tr><th scope="row">Tự nhận, trả tại điểm miễn phí</th><td>0đ</td></tr>
        <tr><th scope="row">Sạc xe</th><td>120.000đ</td></tr>
        <tr><th scope="row">Cầu đường và gửi xe</th><td>260.000đ</td></tr>
        <tr><th scope="row">Tổng chi phí minh họa</th><td><strong>2.180.000đ</strong></td></tr>
      </tbody></table></div>
      <h2>Cùng đi 450 km, nhóm 4 và 6 người chia tiền thế nào?</h2>
      <p>Ví dụ hai nhóm cùng đi Hà Nội – Hạ Long, tổng cả chiều về và các điểm ghé giả định là 450 km. Nhận lúc 8h ngày đầu, trả 20h ngày thứ ba, tự lấy và trả xe. Giá cơ bản đối chiếu ngày 13/12/2026. Dự trù xăng Fadil 1.500đ/km, Xpander 1.800đ/km và 300.000đ mỗi xe cho cầu đường, gửi xe.</p>
      <div class="table-wrap"><table><thead><tr><th>Khoản</th><th>Fadil · 4 người</th><th>Xpander · 6 người</th></tr></thead><tbody>
        <tr><th scope="row">Thuê 3 ngày</th><td>1.800.000đ</td><td>3.000.000đ</td></tr>
        <tr><th scope="row">Xăng dự trù</th><td>675.000đ</td><td>810.000đ</td></tr>
        <tr><th scope="row">Đường và đỗ xe</th><td>300.000đ</td><td>300.000đ</td></tr>
        <tr><th scope="row">Tổng cả nhóm</th><td>2.775.000đ</td><td>4.110.000đ</td></tr>
        <tr><th scope="row">Mỗi người</th><td>693.750đ</td><td>685.000đ</td></tr>
      </tbody></table></div>
      <p>Đã tính cả người lái. Nhóm 6 người chia đều thì mỗi người ít hơn 8.750đ. Nếu chỉ có 5 người đi Xpander, mỗi người sẽ trả 822.000đ. Hãy chốt số người trước khi thu tiền.</p>
      <p>Cọc giữ lịch dự kiến lần lượt là 540.000đ và 900.000đ, nằm trong tiền thuê ở dòng đầu. Tài sản bảo đảm theo điều kiện từng xe cần chuẩn bị riêng. Mở mục “So Fadil và Xpander” ở đầu bài để thử lại với quãng đường và chi phí xăng của bạn.</p>
      <p>Đọc thêm <a href="/blog/thue-xe-tu-lai-cuoi-tuan-ha-noi">cách chọn giờ nhận xe cuối tuần</a> và <a href="/blog/chi-phi-thue-xe-tu-lai-di-ha-long">cách ước tính quãng đường đi Hạ Long</a>.</p>
      <h2>Cần kiểm tra thêm trước khi chốt</h2>
      <ul><li><strong>Giá thuê:</strong> chọn đúng ngày, giờ và điểm giao nhận để xem tổng giá cập nhật.</li><li><strong>Giới hạn km và giờ trả:</strong> đối chiếu tuyến đi với km được gồm, phí vượt km và phí trả muộn của xe.</li><li><strong>Tiền chuẩn bị:</strong> xem cọc giữ lịch và tài sản bảo đảm riêng. Tránh cộng lại cọc giữ lịch khi khoản đó đã được trừ vào tiền thuê.</li></ul>
      <p>Nếu thuê xe điện, xem thêm <a href="/blog/thue-xe-dien-ai-tra-phi-sac">cách đối chiếu phí sạc</a>. Dùng <a href="/lap-ke-hoach-chuyen-di">công cụ lập chuyến đi</a> để dự trù quãng đường và chi phí theo tuyến.</p>`,
  },
  'thue-xe-tu-lai-tet-2027-nen-dat-truoc-bao-lau': {
    excerpt: 'Khi nào nên hỏi lịch xe Tết 2027 và cần chốt gì nếu đi về quê, đi cùng gia đình hoặc chưa chắc ngày về.',
    ctaPrimaryUrl: '/thue-xe-tu-lai-tet-ha-noi',
    ctaPrimaryLabel: 'Xem phương án thuê xe Tết 2027',
    bodyHtml: `<p>Hãy hỏi lịch xe Tết 2027 khi đã có khoảng ngày đi, số người và tuyến dự kiến. Nếu cần xe 7 chỗ, chở nhiều hành lý hoặc thuê xuyên Tết, nên kiểm tra ngay khi biết khung ngày. Xe còn lịch được xác nhận theo mẫu và giờ nhận, trả cụ thể.</p>
      <h2>Chuẩn bị theo chuyến đi</h2>
      <div class="table-wrap"><table><thead><tr><th>Tình huống</th><th>Gửi trước cho Car Match</th></tr></thead><tbody>
        <tr><th scope="row">Về quê hoặc đi tỉnh</th><td>Điểm đến, tuyến dự kiến, người lái và giờ cần có mặt.</td></tr>
        <tr><th scope="row">Gia đình có trẻ nhỏ hoặc nhiều hành lý</th><td>Số người, ghế trẻ em, kích thước vali và xe đẩy để kiểm tra khoang đồ.</td></tr>
        <tr><th scope="row">Chưa chắc ngày về</th><td>Ngày trả sớm nhất và muộn nhất có thể. Hỏi trước cách đổi lịch hoặc gia hạn.</td></tr>
      </tbody></table></div>
      <h2>Đối chiếu trước khi chuyển cọc</h2>
      <p>Chốt mẫu xe, ngày giờ, tổng giá dịp Tết, phí giao nhận và điều kiện đổi hoặc hủy. Nếu lịch còn linh hoạt, làm rõ phần nào có thể thay đổi trước khi giữ xe.</p>
      <p>Xem thêm <a href="/blog/goi-thue-xe-tet-7-ngay-hay-10-ngay">cách chọn kỳ thuê 7 hay 10 ngày</a> và <a href="/blog/nhan-tra-xe-tu-lai-dip-tet-can-luu-y-gi">checklist khi nhận, trả xe Tết</a>.</p>`,
  },
};

function weekendComparison(post) {
  const updatedAt = '2026-12-13T10:33:00+07:00';
  const heading = '<h2>Nhận tối thứ Sáu hay sáng thứ Bảy?</h2>';
  const anchor = '<h2>Giá thuê xe tự lái cuối tuần ở Hà Nội tính thế nào?</h2>';
  if (!post.bodyHtml?.includes(anchor) || post.bodyHtml.includes(heading)
      || Date.parse(post.updatedAt || post.publishedAt) > Date.parse(updatedAt)) return post;
  const comparison = `${heading}
    <p>Với Fadil 2021 giá cơ bản 600.000đ/ngày, nhận lúc 19h thứ Sáu hoặc 8h thứ Bảy rồi cùng trả 20h Chủ nhật đều tính 2 ngày, tức 1.200.000đ. Nếu nhận lúc 18h thứ Sáu, lịch chạm cuối tuần nên tính 3 ngày và thêm 100.000đ nhận sớm, tổng 1.900.000đ.</p>
    <p>Giá đối chiếu ngày 13/12/2026, chưa cộng giao nhận hoặc điều chỉnh dịp lễ. Nếu muốn đi từ 5h thứ Bảy, nhận tối hôm trước giúp chủ động xếp đồ. Hãy tính thêm tiền gửi xe qua đêm tại nhà và xác nhận chỗ đỗ.</p>
    <p>Nếu chỉ dùng đến sáng thứ Bảy, xem <a href="/blog/thue-xe-tu-lai-qua-dem-tinh-gia">cách tính khi trả trước 12h</a>. Nếu xuất phát từ sáng thứ Sáu, xem <a href="/blog/chi-phi-thue-xe-tu-lai-3-ngay-2-dem">chi phí đi 3 ngày 2 đêm</a>.</p>`;
  return { ...post, updatedAt, bodyHtml: post.bodyHtml.replace(anchor, comparison + anchor) };
}

export function refreshPriorityGuide(post) {
  if (post.slug.current === 'thue-xe-tu-lai-cuoi-tuan-ha-noi') return weekendComparison(post);
  const guide = Object.hasOwn(guides, post.slug.current) ? guides[post.slug.current] : null;
  if (!guide) return post;
  const updatedAt = guide.updatedAt || revisedAt;
  if (Date.parse(post.updatedAt || post.publishedAt) > Date.parse(updatedAt)) return post;
  return { ...post, ...guide, updatedAt };
}

const standaloneGuides = new Set([providerGuide, airportPriceGuide, airportPickupGuide, driverComparisonGuide, monthlyInvoiceGuide]);

export function airportGuideSummary(row) {
  const guide = guides[row.slug];
  if (!standaloneGuides.has(guide)) return {};
  if (Date.parse(row.updated_at || row.published_at || row.created_at) > Date.parse(guide.updatedAt)) return {};
  return { title: guide.title, excerpt: guide.excerpt, categories: guide.categories };
}

export function withGuideAction(post, bodyHtml) {
  const guide = Object.hasOwn(guides, post.slug.current) ? guides[post.slug.current] : null;
  if (!guide || post.ctaEnabled === false) return bodyHtml;
  if (standaloneGuides.has(guide)) return bodyHtml;
  const actionName = 'inline_vehicle_schedule';
  const action = `<p class="article-guide-action"><a class="button" href="${guide.ctaPrimaryUrl}" data-blog-action="${actionName}">${guide.ctaPrimaryLabel} →</a></p>`;
  const end = bodyHtml.indexOf('</p>');
  return end < 0 ? bodyHtml + action : bodyHtml.slice(0, end + 4) + action + bodyHtml.slice(end + 4);
}
