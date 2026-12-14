const revised = '2026-12-13T16:25:00+07:00';
const feeSlug = 'thue-xe-co-tai-xe-tinh-gia-the-nao';
const comparisonSlug = 'nen-thue-xe-tu-lai-hay-xe-co-tai-xe-taxi-xe-cong-nghe';

export function driverFeePost(siteUrl) {
  return {
    _id: 'static-driver-fee-guide',
    slug: { current: feeSlug }, canonicalUrl: siteUrl + '/blog/' + feeSlug,
    title: 'Thuê xe có tài xế tính giá thế nào khi đi nhiều điểm?',
    seoTitle: 'Thuê xe có tài xế tính giá thế nào? So phí chờ và điểm dừng',
    seoDescription: 'So hai báo giá xe có lái theo chuyến và theo giờ. Tự cộng phí chờ, điểm dừng, ăn nghỉ của tài xế và gửi lịch để hỏi giá tại Hà Nội.',
    excerpt: 'Hỏi giá theo chuyến khi đi thẳng. Nếu cần xe chờ qua nhiều cuộc hẹn, hãy so thêm gói giờ. Thử tính xem khi nào gói giờ rẻ hơn.',
    categories: ['Xe và chi phí'], author: 'Car Match', publishedAt: revised, updatedAt: '2026-12-14T10:00:00+07:00',
    relatedDestinationSlugs: [], relatedVehicleLinks: [],
    relatedPostSlugs: [comparisonSlug, 'taxi-san-bay-noi-bai-gia-bao-nhieu'],
    ctaEnabled: true, ctaTitle: 'Bạn cần xe trong ngày?',
    ctaDescription: 'Gửi giờ đón, thứ tự điểm ghé và giờ trả dự kiến để Car Match kiểm tra xe và báo giá.',
    ctaPrimaryLabel: 'Hỏi giá xe có lái', ctaPrimaryUrl: '/thue-xe-co-tai-xe-ha-noi#dat-xe',
    ctaZaloLabel: 'Trao đổi qua Zalo', ctaZaloUrl: 'https://zalo.me/0971163290',
    body: [],
    bodyHtml: `<p><strong>Giá cần so là tổng tiền từ lúc đón đến lúc trả.</strong> Khi xe đứng yên, gói theo giờ vẫn có thể tính thời gian sử dụng, còn giá theo chuyến có thể phát sinh phí chờ.</p>
      <h2>Hai cuộc hẹn trong 8 giờ, tính theo cách nào lợi hơn?</h2>
      <p>Giả sử bạn đón khách ở Cầu Giấy lúc 8h, ghé Mỹ Đình và Hoàn Kiếm rồi về lại Cầu Giấy lúc 16h. Tổng thời gian chờ là 3 giờ. Cả hai bên đều đã tính đủ quãng đường, cùng loại xe và cùng điều kiện gửi xe.</p>
      <p><strong>Các số dưới đây chỉ để minh họa cách tính.</strong> Car Match báo giá riêng sau khi nhận lịch.</p>
      <div class="table-wrap"><table><thead><tr><th>Khoản tính</th><th>Theo chuyến</th><th>Gói 8 giờ</th></tr></thead><tbody>
        <tr><td>Giá ban đầu</td><td>900.000đ</td><td>1.200.000đ</td></tr>
        <tr><td>Hai điểm ghé</td><td>2 × 50.000đ</td><td>Đã gồm</td></tr>
        <tr><td>Chờ 3 giờ</td><td>Miễn 1 giờ, tính 2 × 120.000đ</td><td>Trong 8 giờ</td></tr>
        <tr><td>Tổng cộng</td><td>1.240.000đ</td><td>1.200.000đ</td></tr>
      </tbody></table></div>
      <p>Nếu chỉ chờ 2 giờ, phương án theo chuyến còn 1.120.000đ, rẻ hơn 80.000đ. Chờ thêm một giờ thì gói 8 giờ rẻ hơn 40.000đ. Nếu họp đến 16h30 mới lên xe về, cần tính cả chặng về khi hỏi phí vượt giờ.</p>
      <p>Thử nhập <a href="/thue-xe-co-tai-xe-theo-gio-ha-noi">lịch thuê xe theo giờ</a> để biết thời lượng từ lúc đón đến lúc trả. Với <a href="/xe-cong-tac-khu-cong-nghiep">xe đi nhà máy</a>, cần tính cả thời gian làm thủ tục tại cổng.</p>
      <h2>Chờ ở đâu và tính từ lúc nào?</h2>
      <p>Khi <a href="/thue-xe-co-tai-xe-ha-noi">thuê xe có lái theo ngày tại Hà Nội</a>, hỏi mốc tính giờ ở điểm đón hay từ bãi xe, cách làm tròn 15 phút lẻ, hạn mức km và cách tính nếu vượt cả giờ lẫn km. Làm rõ tài xế chờ tại chỗ hay quay lại theo giờ hẹn.</p>
      <p>Với <a href="/xe-san-bay-noi-bai#dat-xe">xe đón tại Nội Bài</a>, hỏi thời gian chờ tính từ giờ bay dự kiến, giờ hạ cánh thực tế hay giờ hẹn ở sảnh. Nếu <a href="/xe-noi-bai-ninh-binh">đi Ninh Bình</a>, tách giá đưa tới khách sạn và giá giữ xe đi Tràng An. Nếu <a href="/xe-noi-bai-ha-long">đi Hạ Long</a>, ghi đúng cảng trên vé.</p>
      <p>Khi <a href="/xe-dua-don-khach-doan-noi-bai">đón đoàn tại Nội Bài</a>, so thêm chi phí chia xe theo mỗi giờ hạ cánh. Với <a href="/thue-xe-co-lai-su-kien-ha-noi">xe hội nghị</a>, tách giờ đưa khách đến sảnh và giờ đón sau sự kiện.</p>
      <h2>Đi tỉnh qua đêm có phải lo ăn nghỉ cho tài xế?</h2>
      <p>Hỏi xem giá đã bao gồm tiền ăn, phòng nghỉ và gửi xe qua đêm chưa. Nếu khách tự lo, xin mức dự kiến từng khoản và số đêm. Khi <a href="/xe-co-tai-xe-ha-noi-di-tinh">thuê xe có lái đi tỉnh từ Hà Nội</a>, so thêm phương án đặt hai lượt riêng khi xe chỉ đưa đi hôm trước và đón về hôm sau.</p>
      <p>Còn người trong nhóm có thể lái? <a href="/blog/${comparisonSlug}">So tổng tiền tự lái, thuê xe riêng, đi ghép và gọi xe</a> trước khi chốt.</p>`,
  };
}

export const driverComparisonGuide = {
  updatedAt: revised,
  title: 'Đi tỉnh nên thuê xe tự lái, xe có tài xế, taxi hay xe ghép?',
  seoTitle: 'Đi tỉnh nên thuê xe tự lái hay có tài xế? So 4 cách đi',
  seoDescription: 'Nhóm 5 người đi Ninh Bình trong ngày nên chọn tự lái, xe riêng, limousine ghép hay gọi xe? So chi phí khứ hồi, giờ chờ và xem giá xe theo lịch.',
  excerpt: 'Tự lái giúp gia đình chủ động giờ đi và chỗ nghỉ. Nếu không ai muốn cầm lái chiều về, hãy so giá xe riêng với 10 lượt vé ghép cho 5 người.',
  categories: ['So sánh đi lại'],
  relatedPostSlugs: [feeSlug, 'chi-phi-thue-xe-tu-lai-di-ninh-binh'],
  ctaTitle: 'So xe cho lịch của bạn', ctaDescription: 'Chọn ngày, giờ và điểm nhận để so giá tự lái. Nếu cần tài xế, hãy gửi thêm các điểm ghé.',
  ctaPrimaryLabel: 'Xem giá tự lái', ctaPrimaryUrl: '#lich-thue', ctaZaloLabel: 'Hỏi qua Zalo',
  bodyHtml: `<p><strong>Xe ghép hợp khi hai đầu gần điểm đón trả.</strong> Điểm đón xa có thể khiến tiền taxi nối chuyến cho cả nhà cao hơn khoản tiết kiệm được từ vé ghép. Taxi hoặc xe công nghệ tiện cho từng chặng nếu bạn đã có cách về.</p>
    <h2>5 người đi Hà Nội – Ninh Bình trong ngày</h2>
    <p>Nhóm xuất phát lúc 8h, đi thuyền ở Tràng An, ghé Tam Cốc và dự kiến về Hà Nội trước 20h. Tính từ cửa nhà đến khi cả nhóm về lại nhà. Với xe tự lái, một trong 5 người là người lái. Nếu đặt tài xế, xe cần đủ chỗ cho 5 khách và tài xế, cộng chỗ để hành lý.</p>
    <div class="table-wrap"><table><thead><tr><th>Phương án</th><th>Tiền cả nhóm</th><th>Lúc cả nhà xuống thuyền</th></tr></thead><tbody>
      <tr><td>Tự lái</td><td>Giá theo lịch + xăng hoặc sạc + cầu đường, bãi đỗ và phí phát sinh</td><td>Người lái tìm chỗ gửi. Giờ thuê vẫn chạy.</td></tr>
      <tr><td>Xe riêng có lái</td><td>Giá khứ hồi + khoản ngoài gói</td><td>Hẹn tài xế giờ đón lại và hỏi phí nếu về bến muộn.</td></tr>
      <tr><td>Limousine ghép</td><td>5 vé mỗi chiều + các chặng nối</td><td>Nhà xe chạy theo lịch. Cần kịp chuyến về.</td></tr>
      <tr><td>Taxi hoặc xe công nghệ</td><td>Cộng từng cuốc cả đi lẫn về</td><td>Nếu kết thúc cuốc, cần gọi xe khác hoặc hẹn trước.</td></tr>
    </tbody></table></div>
    <h2>Giá vé ghép bao nhiêu thì ngang với tự lái?</h2>
    <p>Ngày 13/12/2026, giá cơ bản của <a href="/xe/mitsubishi-xpander-2023">Xpander 2023</a> là 1.000.000đ/ngày. Giả sử lịch 8h–20h vẫn có giá này, tự đến lấy xe, không vượt km và tạm dành 400.000đ cho xăng, cầu đường, gửi xe. Tổng dự tính là 1.400.000đ, tức 280.000đ/người.</p>
    <p>Nếu các chặng nối của cả nhóm tốn 300.000đ, còn 1.100.000đ cho 10 lượt vé. <strong>Mốc so sánh là 110.000đ/người/chiều.</strong> Đây là phép tính minh họa. Thay bằng giá vé thực và cộng cả tiền từ Tràng An sang Tam Cốc. Xem thêm <a href="/blog/chi-phi-thue-xe-tu-lai-di-ninh-binh">cách dự trù chi phí đi Ninh Bình</a>.</p>
    <h2>Nếu không ai muốn cầm lái chiều về?</h2>
    <p>Xin <a href="/thue-xe-co-tai-xe-ha-noi#dat-xe">báo giá xe có tài xế theo lịch</a> và <a href="/blog/${feeSlug}">kiểm tra phí chờ</a>. Mỗi 250.000đ chênh lệch cho cả nhóm tương ứng 50.000đ mỗi người. Cân nhắc khoản này nếu có người lớn tuổi cần nghỉ dọc đường.</p>
    <p>Nếu định gọi <a href="https://www.grab.com/vn/transport/car/">GrabCar</a> hoặc taxi, kiểm tra riêng điểm đón, loại xe và khả năng có xe chiều về. Nếu chỉ cần đưa từ nhà ga đến nơi ở, xem <a href="/xe-noi-bai-ninh-binh">xe Nội Bài đi Ninh Bình</a>.</p>`,
};
