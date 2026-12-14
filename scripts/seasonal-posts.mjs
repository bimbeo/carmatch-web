import { rentalPosts } from './family-posts.mjs';
import { DELIVERY_FEE_PER_WAY } from '../src/data/bookingPickupLocations.ts';

const delivery = DELIVERY_FEE_PER_WAY.toLocaleString('vi-VN') + 'đ';
const articles = [
  {
    slug: 'thue-xe-tu-lai-quoc-khanh-2-9-ha-noi',
    title: 'Thuê xe tự lái dịp 2/9 từ Hà Nội nên đi hai hay ba ngày?',
    seoTitle: 'Thuê xe tự lái 2/9 tại Hà Nội, so giá 2 và 3 ngày',
    seoDescription: 'So lịch đi Ninh Bình dịp Quốc khánh 2027 từ Hà Nội. So giá thuê 2 và 3 ngày khi tự lấy xe hoặc hẹn giao nhận tận nơi một hay hai chiều.',
    excerpt: 'Đi Tràng An và nghỉ một đêm, bạn có thể trả xe tối 3/9. Nếu muốn ghé thêm Tam Cốc mà vẫn đưa cả nhà về sớm, hãy so thêm lịch trả ngày 4/9.',
    ctaTitle: 'Bạn muốn nhận xe ở đâu tại Hà Nội?',
    ctaDescription: 'Chọn chiều cần giao tận nơi và điểm tự trả. Gửi địa chỉ cụ thể khi đặt để Car Match kiểm tra chỗ dừng và giờ bàn giao.',
    relatedPostSlugs: ['chi-phi-thue-xe-tu-lai-di-ninh-binh', 'giao-xe-tu-lai-tan-noi-ha-noi', 'gia-thue-xe-le-tet-tinh-the-nao'],
    bodyHtml: `<p><strong>Hãy kiểm tra xem bạn được nghỉ 1/9 hay 3/9 trước khi đặt.</strong> Theo <a href="https://xaydungchinhsach.chinhphu.vn/lich-nghi-tet-am-lich-nghi-le-quoc-khanh-2027-cua-ha-noi-119261016101131358.htm">thông báo của Hà Nội về Quốc khánh 2027</a>, công chức, viên chức nghỉ 2 và 3/9. Ở doanh nghiệp, ngày liền kề có thể là 1 hoặc 3/9. Nếu làm lại vào thứ Sáu, đổi cả hai ngày trên lịch sang 1–2/9.</p>
      <p><a href="#lich-thue">So giá Raize và Xpander theo lịch 2/9</a></p>
      <h2>Đi Ninh Bình từ Hà Nội, thêm một ngày để làm gì?</h2>
      <p>Với nhóm bốn người mang túi gọn, bắt đầu bằng <a href="/xe/toyota-raize-2022">Raize 5 chỗ</a>. Nếu thêm ông bà, so với <a href="/xe/mitsubishi-xpander-2023">Xpander 7 chỗ</a> và tính cả thời gian đón người ở hai nhà.</p>
      <div class="table-wrap"><table><thead><tr><th scope="col">Lịch mẫu 2027</th><th scope="col">Cách chia chuyến</th></tr></thead><tbody>
        <tr><th scope="row">8h 2/9 – 20h 3/9</th><td>Ngày đầu đi Tràng An. Sáng hôm sau chọn một điểm gần chỗ nghỉ, ăn trưa rồi về Hà Nội.</td></tr>
        <tr><th scope="row">8h 2/9 – 20h 4/9</th><td>Dành ngày thứ hai cho Tam Cốc. Sáng cuối trả phòng, nghỉ dọc đường và đưa người thân về nhà trước khi trả xe.</td></tr>
      </tbody></table></div>
      <p>Giả sử cùng thuê Raize ở giá cơ bản 900.000đ/ngày. Hai ngày là 1.800.000đ, ba ngày là 2.700.000đ, trước điều chỉnh lễ và giao nhận. Nếu chỉ cần thêm một buổi sáng, thử đổi giờ trả ngày 4/9 sang 12h để xem chênh lệch. Giá theo lịch có thể thay đổi nếu ngày thuê thuộc gói lễ.</p>
      <h2>Tự lấy ở Times City hay hẹn giao tận nơi?</h2>
      <p>Nếu cả nhà ở gần Times City và đã gom đủ đồ, tự nhận và trả tại điểm hẹn sẽ tiết kiệm phí giao xe. Hẹn nhận lúc 8h, bạn có thể dành 25 phút kiểm tra xe và 15 phút xếp hành lý. Khi đó giờ khởi hành dự kiến là 8h40.</p>
      <p>Nếu đi cùng trẻ nhỏ, thử chọn <strong>chỉ giao xe tận nơi</strong> ở chiều đi và tự trả tại điểm thuận đường về. Phí giao thông thường là ${delivery} mỗi chiều trong phạm vi hỗ trợ. Nhận cả hai chiều tại nhà thì chọn giao nhận hai chiều và đối chiếu tổng mới. Xác nhận nơi được dừng trước khi hẹn giao.</p>
      <h2>Trả xe lúc 20h thì nên rời Ninh Bình khi nào?</h2>
      <p>Ví dụ bản đồ hôm về báo 2 giờ 15 phút đến điểm trả. Trừ thêm 30 phút đổ xăng, dỡ đồ và 45 phút dự phòng đường đông, bạn cần rời điểm cuối lúc <strong>16h30</strong>. Nếu còn ghé nhà ông bà 40 phút, mốc mới là 15h50. Xem lại thời gian trên bản đồ ngay trước khi đi.</p>
      <p>Để tính thêm tiền đường và nhiên liệu, xem <a href="/blog/chi-phi-thue-xe-tu-lai-di-ninh-binh">dự toán riêng tuyến Ninh Bình</a>. Nếu ngày đã chọn có giới hạn nhận trả, kiểm tra <a href="/blog/gia-thue-xe-le-tet-tinh-the-nao">cách tính giá ngày lễ</a> trước khi cọc.</p>`,
  },
  {
    slug: 'thue-xe-tu-lai-tet-duong-lich-ha-noi',
    title: 'Thuê xe tự lái Tết Dương lịch tại Hà Nội, xem giá 1/1 thế nào?',
    seoTitle: 'Thuê xe Tết Dương lịch Hà Nội 2027, giá theo ngày 1/1',
    seoDescription: 'Chọn ngày 1/1 hoặc chuyến 2–3 ngày từ Hà Nội. So tiền thuê Mazda 3, Raize và Xpander, hạn mức km và phí vượt cho chuyến đi 280 km.',
    excerpt: 'Nếu chỉ đi chơi ngày 1/1, hãy xem giá nhận sáng và trả tối trước. Khi ngủ lại một đêm, đổi ngày trả sang 2/1 rồi so tổng tiền và số km đi kèm.',
    ctaTitle: 'Bạn đi bao nhiêu km cả hai chiều?',
    ctaDescription: 'Chọn lịch đầu năm rồi mở bảng so sánh để nhập quãng đường, tiền xăng và phí đường. Sang trang xe để kiểm tra lịch trống.',
    relatedPostSlugs: ['gia-thue-xe-le-tet-tinh-the-nao', 'thue-xe-tu-lai-duoc-di-bao-nhieu-km-moi-ngay', 'thue-xe-tu-lai-trong-ngay-ha-noi'],
    bodyHtml: `<p>Ngày 1/1/2027 là thứ Sáu. Nếu nghỉ cả thứ Bảy và Chủ nhật, bạn có thể đi đến hết 3/1 theo <a href="https://xaydungchinhsach.chinhphu.vn/lich-nghi-tet-nghi-le-2027-119261115134738791.htm">lịch nghỉ Tết Dương lịch 2027</a>. Số ngày được nghỉ không quyết định số ngày phải thuê. Hãy chọn đúng lúc bạn cần cầm chìa khóa và lúc có thể bàn giao lại.</p>
      <p><a href="#lich-thue">Xem giá ngày 1/1, hai ngày hoặc cả cuối tuần</a></p>
      <h2>Đọc giá nào trước khi gửi yêu cầu?</h2>
      <ol>
        <li><strong>Đi trong ngày.</strong> Chọn 8h–20h ngày 1/1. So số tiền bên cạnh từng mẫu xe. Chọn xe để xem hạn mức km. Nếu xe cần xác nhận lịch, Car Match sẽ báo tiền cọc sau khi kiểm tra.</li>
        <li><strong>Đi hai ngày.</strong> Giữ nguyên giờ nhận, chuyển sang trả 20h ngày 2/1. Nếu sáng hôm sau đã về, thử trả trước hoặc đúng 12h và xem lại số ngày tính tiền.</li>
        <li><strong>Đi trọn cuối tuần.</strong> Chọn trả tối 3/1. Nếu chỉ nhận một số khung ngày, chọn gói phù hợp rồi kiểm tra lại giờ. Đừng suy giá gói từ đơn giá ngày thường.</li>
      </ol>
      <p>Khoản cọc giữ lịch là phần thanh toán trước. Ví dụ tổng thuê 1.600.000đ và cọc 480.000đ, tiền thuê còn lại là 1.120.000đ. Hỏi riêng về tài sản bảo đảm và các chi phí trên đường.</p>
      <h2>Chạy 280 km trong ngày thì xe nào có thể vượt hạn mức?</h2>
      <p>Giả sử hai xe giữ hạn mức ngày thường trong hợp đồng. Cả hai cùng xuất phát từ Hà Nội, đi 125 km mỗi chiều và thêm 30 km đón người, ăn trưa.</p>
      <div class="table-wrap"><table><thead><tr><th scope="col">Xe</th><th scope="col">Hạn mức một ngày</th><th scope="col">Tiền vượt cho 280 km</th></tr></thead><tbody>
        <tr><th scope="row"><a href="/xe/mazda-3-2018">Mazda 3</a></th><td>300 km</td><td>0đ</td></tr>
        <tr><th scope="row"><a href="/xe/toyota-raize-2022">Raize</a></th><td>250 km</td><td>30 × 3.000đ = 90.000đ</td></tr>
      </tbody></table></div>
      <p>Tiền vượt trong ví dụ chưa nằm trong tổng thuê bên cạnh xe. Khi đi nhiều ngày, hỏi hạn mức được cộng dồn hay tính từng ngày. Ca lẻ và gói lễ có thể có quy định riêng. Xem <a href="/blog/thue-xe-tu-lai-duoc-di-bao-nhieu-km-moi-ngay">cách đối chiếu số km</a>.</p>
      <h2>Nếu lịch chưa hiện phụ thu lễ thì sao?</h2>
      <p>Nhắn Car Match mẫu xe, giờ nhận trả và quãng đường để xác nhận tổng cuối cùng trước khi chuyển cọc. Đừng mặc định giá trên lịch đã bao gồm xăng, phí đường và gửi xe. Nếu chuyến đi của bạn là về quê dịp âm lịch, hãy dùng <a href="/thue-xe-tu-lai-tet-ha-noi">lịch thuê xe Tết Nguyên đán</a> để chọn đúng ngày.</p>`,
  },
  {
    slug: 'thue-xe-tu-lai-di-le-dau-nam-tu-ha-noi',
    title: 'Thuê xe tự lái đi lễ đầu năm từ Hà Nội, nhận xe lúc nào?',
    seoTitle: 'Thuê xe đi lễ đầu năm từ Hà Nội, chọn xe 5 hay 7 chỗ?',
    seoDescription: 'So giờ nhận xe sáng và tối hôm trước, chọn xe đi chùa Hương, Đền Hùng hoặc Yên Tử. Tính giờ quay lại bãi để kịp trả xe ở Hà Nội.',
    excerpt: 'Nếu cả nhà muốn rời Hà Nội trước 7h, hãy thử lịch nhận xe tối hôm trước. Với chuyến có ông bà, tính cả thời gian từ bãi xe tới bến đò hoặc điểm đón xe điện.',
    ctaTitle: 'Cả nhà cần khởi hành từ mấy giờ?',
    ctaDescription: 'So tiền thuê khi nhận xe sáng và tối trước. Hỏi Car Match về điểm bàn giao, người lái và hạn mức km cho tuyến đã chọn.',
    relatedPostSlugs: ['chi-phi-thue-xe-tu-lai-di-yen-tu', 'thue-xe-cho-nguoi-cao-tuoi-di-tinh', 'thue-xe-tu-lai-trong-ngay-ha-noi'],
    bodyHtml: `<p>Nếu không có chỗ để xe qua đêm, hãy nhận xe sáng và bớt một điểm dừng. Nếu cần đón người thân ở nhiều nhà, nhận tối trước giúp bạn kiểm tra xe, lắp ghế trẻ em và chuẩn bị hành lý từ tối.</p>
      <p><a href="#lich-thue">So lịch nhận lúc 7h với 20h tối hôm trước</a></p>
      <h2>Raize, Xpander hay Carnival cho chuyến đi lễ?</h2>
      <p>Đi ba hoặc bốn người, đồ lễ gọn, có thể bắt đầu với <a href="/xe/toyota-raize-2022">Raize</a>. Nếu có năm người lớn và nhiều túi, xem thêm <a href="/xe/mitsubishi-xpander-2023">Xpander</a> để có phương án bố trí hàng ghế cuối. Tính cả người lái khi đếm chỗ.</p>
      <p>Với sáu người, hãy hỏi người lớn tuổi muốn ngồi đâu. Nếu ưu tiên lối vào hàng hai, xem <a href="/xe/kia-carnival">Carnival</a> có cửa trượt. Gửi số đo xe lăn hoặc khung tập đi khi gập để kiểm tra chỗ cất trước khi đặt.</p>
      {{seat}}
      <h2>Đến nơi rồi, hẹn cả nhà ở đâu?</h2>
      <p><strong>Chùa Hương.</strong> Trước khi gửi xe, hỏi bến đò nào phục vụ tuyến bạn chọn và từ bãi ra bến bằng cách nào. <a href="https://sovhtt.hanoi.gov.vn/du-khach-thap-phuong-no-nuc-tray-hoi-chua-huong/">Sở Văn hóa và Thể thao Hà Nội từng giới thiệu bãi Hội Xá và bến xe Hương Sơn</a>. Hãy kiểm tra lại bãi đang mở, xe trung chuyển và điểm về trong ngày đi. Đừng hẹn đón ngay sát bến đò khi chưa rõ lối vào.</p>
      <p><strong>Đền Hùng.</strong> <a href="https://baoxaydung.vn/phu-tho-phan-luong-giao-thong-tu-xa-dip-gio-to-hung-vuong-le-hoi-den-hung-192260414113932.htm">Phương án phân luồng dịp Giỗ Tổ 2026</a> có hướng ô tô vào bãi Trung tâm. Tới ngày đi, theo biển chỉ dẫn hiện hành. Chụp tên bãi, dãy xe và gửi vị trí cho người đi cùng trước khi lên đền.</p>
      <p><strong>Yên Tử.</strong> Đơn vị vận hành giới thiệu <a href="https://yentutunglam.com.vn/diem-den/trung-tam-van-hoa-truc-lam-yen-tu/ho-thanh-thuy/">bến xe điện Thanh Thủy nối với bến Hạ Kiệu</a>. Hẹn rõ bến nào và kiểm tra giờ chuyến về. Nếu chọn tuyến này, xem riêng <a href="/blog/chi-phi-thue-xe-tu-lai-di-yen-tu">dự toán Yên Tử và giờ về Hà Nội</a>.</p>
      <h2>Trả xe lúc 20h thì mấy giờ phải rời khu lễ?</h2>
      <p>Giả sử bản đồ báo từ bãi về điểm trả mất 2 giờ 30 phút. Chừa 30 phút dừng nghỉ và 30 phút đổ xăng, trả đồ, bạn cần lái xe ra khỏi bãi lúc <strong>16h30</strong>. Nếu từ điểm hẹn về bãi mất thêm 45 phút, cả nhà cần tập trung lúc 15h45.</p>
      <p>Đổi những khoảng thời gian này theo tuyến thực tế. Khi đi cùng ông bà, xem <a href="/blog/thue-xe-cho-nguoi-cao-tuoi-di-tinh">cách bố trí chỗ ngồi và điểm nghỉ</a>. Nếu đi đúng kỳ Tết âm lịch, kiểm tra thêm <a href="/thue-xe-tu-lai-tet-ha-noi">khung nhận trả của gói Tết</a>.</p>`,
  },
  {
    slug: 'thue-xe-tu-lai-du-lich-he-gia-dinh',
    title: 'Thuê xe tự lái đi biển mùa hè từ Hà Nội cho nhà 5–6 người',
    seoTitle: 'Thuê xe 7 chỗ đi biển mùa hè từ Hà Nội cho gia đình',
    seoDescription: 'So Xpander, Limo Green và Carnival cho gia đình có trẻ nhỏ. Ước tính chỗ để vali, xe đẩy và xem giá chuyến Đồ Sơn hoặc Sầm Sơn theo lịch.',
    excerpt: 'Đi sáu người, hãy xếp chỗ ngồi trước khi tính chỗ cho vali. Nếu hàng ghế ba phải có người ngồi, ảnh cốp khi gập cả hàng sẽ khiến bạn ước lượng sai.',
    ctaTitle: 'Nhà bạn mang mấy vali và xe đẩy?',
    ctaDescription: 'Chọn xe và ngày đi, rồi gửi số người, ảnh hành lý cùng kích thước khi gập để Car Match kiểm tra đúng cấu hình ghế.',
    relatedPostSlugs: ['xpander-cho-duoc-bao-nhieu-vali', 'chi-phi-thue-xe-tu-lai-di-do-son', 'chi-phi-thue-xe-tu-lai-di-sam-son'],
    bodyHtml: `<p>Trước khi đặt xe, đếm cả người lái, trẻ em và số ghế trẻ em cần lắp. Đo xe đẩy sau khi gập, kể cả bánh và tay cầm. Nếu định mua đặc sản trên đường về, hãy chừa chỗ ngay từ lúc xếp hành lý.</p>
      <p><a href="#lich-thue">So giá ba xe 7 chỗ và thử xếp hai vali</a></p>
      <h2>Chọn xe theo người ngồi và đồ mang theo</h2>
      <div class="table-wrap"><table><thead><tr><th scope="col">Cả nhà mang gì?</th><th scope="col">Nên kiểm tra xe nào trước?</th></tr></thead><tbody>
        <tr><th scope="row">5 người, 2 vali, vài túi mềm</th><td><a href="/xe/mitsubishi-xpander-2023">Xpander</a>. Hỏi có thể gập phần ghế nào khi lắp đủ ghế trẻ em.</td></tr>
        <tr><th scope="row">5–6 người, hành lý gọn, nghỉ gần trụ sạc</th><td><a href="/xe/vinfast-limo-green-2025">Limo Green</a>. Kiểm tra hàng cuối, khoảng sàn còn lại và phương án sạc ở nơi lưu trú.</td></tr>
        <tr><th scope="row">6 người, xe đẩy và vali cứng</th><td><a href="/xe/kia-carnival">Carnival</a>. Xin ảnh cốp với đủ sáu vị trí ngồi và đối chiếu chiều cao của xe đẩy khi gập.</td></tr>
      </tbody></table></div>
      <h2>Hai vali và một xe đẩy cần khoảng sàn bao nhiêu?</h2>
      <p>Ví dụ hai vali cùng cỡ 65 × 42 × 26 cm. Đặt nằm cạnh nhau, bạn cần khoảng rộng 84 cm, sâu 65 cm và cao 26 cm. Nếu xe đẩy gập còn 75 × 45 × 30 cm và đặt dọc bên cạnh, ba món cần khoảng <strong>rộng 129 cm, sâu 75 cm, cao 30 cm</strong> theo cách xếp này.</p>
      <figure class="family-photo"><img src="/generated/blog-artwork/so-do-vali-xe-day.webp" width="1000" height="600" loading="lazy" decoding="async" alt="Sơ đồ nhìn từ trên với hai vali rộng 42 cm mỗi chiếc và một xe đẩy gập rộng 45 cm đặt cạnh nhau" style="max-width:100%;height:auto"><figcaption>Minh họa theo kích thước đồ ví dụ. Cần đo miệng cốp, khoảng giữa hai hốc bánh và chiều sâu sau lưng ghế trên xe thực tế.</figcaption></figure>
      <p>Nếu bề rộng không đủ, thử xoay vali, thay một chiếc bằng túi mềm hoặc gửi bớt đồ. Hãy xin ảnh xếp thử với hàng ghế cuối ở đúng vị trí sử dụng. Xem thêm <a href="/blog/xpander-cho-duoc-bao-nhieu-vali">cách đối chiếu cốp Xpander</a> và <a href="/blog/carnival-di-6-nguoi-va-vali">bố trí Carnival khi đi sáu người</a>.</p>
      <h2>Đi Đồ Sơn hai ngày hay Sầm Sơn ba ngày?</h2>
      <p>Nếu chỉ nghỉ thứ Bảy và Chủ nhật, thử <a href="/blog/chi-phi-thue-xe-tu-lai-di-do-son">chi phí đi Đồ Sơn</a> với lịch nhận 8h thứ Bảy. Nếu nghỉ thêm thứ Sáu, xem <a href="/blog/chi-phi-thue-xe-tu-lai-di-sam-son">dự toán Sầm Sơn</a> và hỏi khách sạn có chỗ đỗ xe trước giờ nhận phòng không.</p>
      <p>Ví dụ cần trả xe 20h Chủ nhật, đường về dự kiến 3 giờ 30 phút, dừng cho trẻ nghỉ 30 phút và chừa thêm 45 phút trả đồ, tiếp nhiên liệu. Hãy rời khách sạn muộn nhất 15h15 theo giả định này. Nếu cần sạc, trừ tiếp thời gian chờ và sạc dự kiến. Đóng riêng đồ ướt để dễ <a href="/blog/phi-ve-sinh-xe-tu-lai-tinh-khi-nao">kiểm tra ghế và thảm lúc trả</a>.</p>`,
  },
];

const photos = {
  seat: ['5e55fb77-5c0c-4111-a80f-85fd62a6c15b-8040e7983688a73f.webp', 1400, 1050,
    'Bậc cửa và hàng ghế thứ hai trên Kia Carnival khi mở cửa trượt',
    'Khoảng bước lên hàng hai của Carnival. Hỏi thêm chiều cao bậc nếu người đi cùng khó bước lên xe. Ảnh Car Match.'],
};

export function seasonalPosts(siteUrl, gallery) {
  return rentalPosts(articles, photos, '2026-12-13T18:30:00+07:00', siteUrl, gallery)
    .map(post => ({ ...post, categories: ['Du lịch theo mùa'], ctaPrimaryLabel: 'Chọn lịch và xem giá' }));
}
