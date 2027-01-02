import { estimatedMonthlyVat, MONTHLY_VAT_LABEL } from '../../src/data/monthlyTerms.mjs';

// Use the quoted base rent and deposit from the example, with today's estimated VAT.
const vf5Tax = estimatedMonthlyVat(14_000_000);
const vf5Rent = 14_000_000 + vf5Tax;
const vf5FirstPayment = vf5Rent + 20_000_000;
const millions = amount => (amount / 1_000_000).toLocaleString('vi-VN');
const dong = amount => amount.toLocaleString('vi-VN') + 'đ';

const updatedAt = '2026-12-13T16:51:00+07:00';
export const invoiceSlug = 'thue-xe-thang-co-xuat-hoa-don-khong';

const term = {
  slug: 'thue-xe-3-6-12-thang-ha-noi',
  title: 'Thuê xe tự lái ở Hà Nội nên ký 3, 6 hay 12 tháng?',
  seoTitle: 'Thuê xe 3, 6 hay 12 tháng ở Hà Nội? So giá và tiền cọc',
  seoDescription: 'So tiền thuê VF 3, VF 5 và Xpander trong 3, 6 và 12 tháng. Tính khoản cần chuẩn bị kỳ đầu, tiền cọc riêng và cách gia hạn khi lịch thay đổi.',
  excerpt: 'Car Match thu tiền từng tháng với hợp đồng 3–12 tháng. Chọn kỳ hạn theo thời gian chắc chắn cần xe, rồi so tiền kỳ đầu với tổng tiền thuê.',
  ctaTitle: 'Bạn cần xe đến tháng nào?',
  ctaDescription: 'Chọn mẫu xe và ngày nhận để tính ngân sách, rồi đề nghị Car Match xác nhận thời hạn và lịch thanh toán.',
  relatedPostSlugs: ['thue-xe-thang-doi-xe-huy-som', 'thue-xe-cho-du-an-ngan-han-ha-noi', 'thue-xe-thang-hay-mua-xe'],
  bodyHtml: `<p><strong>Nếu chắc chắn chỉ dùng xe một quý, hãy lấy giá 3 tháng làm mốc.</strong> Khi công việc có thể kéo dài thêm một quý, hỏi song song giá ký 6 tháng và giá gia hạn sau tháng thứ ba. Chọn 12 tháng khi đã biết ai dùng xe cả năm, nơi đỗ và số km thường đi.</p>
    <h2>Thuê ô tô 3, 6 và 12 tháng hết bao nhiêu?</h2>
    <p>Tiền thuê một xe tại Hà Nội, đơn vị triệu đồng. Ví dụ lấy <a href="/thue-xe-thang#monthly-pricing">giá tháng Car Match</a> ngày 13/12/2026 nhân số kỳ, chưa cộng VAT, cọc, giao nhận hay ưu đãi riêng.</p>
    <div class="table-wrap"><table><thead><tr><th>Mẫu xe</th><th>30 ngày</th><th>3 kỳ</th><th>6 kỳ</th><th>12 kỳ</th></tr></thead><tbody>
      <tr><td>VF 3 2025 · 4 chỗ</td><td>10</td><td>30</td><td>60</td><td>120</td></tr>
      <tr><td>VF 5 2025 · 5 chỗ</td><td>14</td><td>42</td><td>84</td><td>168</td></tr>
      <tr><td>Xpander 2023 · 7 chỗ</td><td>16</td><td>48</td><td>96</td><td>192</td></tr>
    </tbody></table></div>
    <h2>Ký 6 tháng có phải trả ngay 84 triệu đồng?</h2>
    <p>Với VF 5, 84 triệu là tiền thuê cơ sở cho 6 kỳ. Mỗi kỳ 14 triệu cộng VAT ${MONTHLY_VAT_LABEL} thành ${millions(vf5Rent)} triệu. Nếu nộp cọc tham khảo 20 triệu cùng kỳ đầu, bạn cần chuẩn bị ${millions(vf5FirstPayment)} triệu trước các phí khác. Ghi cọc một lần, theo dõi riêng đến khi đối soát.</p>
    <p>Gói tiêu chuẩn tính theo 30 ngày. Mười hai kỳ là 360 ngày. Nếu cần xe đủ một năm từ ngày nhận đến đúng ngày đó năm sau, hãy ghi hai ngày cụ thể và hỏi cách tính những ngày còn lại.</p>
    <h2>Nên ký 6 tháng hay chia làm hai lần 3 tháng?</h2>
    <p>Giả sử vẫn chọn VF 5. Ba kỳ đầu là 42 triệu trước thuế. Nếu lúc gia hạn đơn giá tăng giả định 1 triệu mỗi kỳ, ba kỳ sau sẽ là 45 triệu. Chênh lệch 3 triệu so với giữ nguyên giá 6 kỳ là số nên cân nhắc cùng chi phí trả sớm.</p>
    <p>Hỏi rõ có giữ được đúng xe khi gia hạn không, thời điểm cần báo và có phải ký lại phụ lục. Nếu khả năng chuyển công tác cao, hãy đọc <a href="/blog/thue-xe-thang-doi-xe-huy-som">cách đối soát khi đổi hoặc trả xe sớm</a>. Nếu công ty đứng tên, xem <a href="/blog/thue-xe-thang-co-xuat-hoa-don-khong">cách tách thuế và cọc</a>.</p>`,
};

const project = {
  slug: 'thue-xe-cho-du-an-ngan-han-ha-noi',
  title: 'Thuê xe cho dự án ngắn hạn ở Hà Nội với 3 người thay phiên lái',
  seoTitle: 'Thuê ô tô cho dự án 2 tháng ở Hà Nội, 3 người lái',
  seoDescription: 'Dự toán 2 tháng thuê Xpander cho nhóm kỹ thuật ở Hà Nội. Xếp ca, tính km, kiểm tra người lái, dụng cụ và điểm giao xe trước khi xin báo giá.',
  excerpt: 'Ba người thay phiên lái có thể dùng chung một xe nếu lịch không trùng và danh sách lái xe được chấp thuận. Hãy so các ca chạy trước khi đặt.',
  ctaTitle: 'Gửi lịch cho nhóm kỹ thuật',
  ctaDescription: 'Chọn số xe và km từng kỳ. Ghi thêm nơi bàn giao và tuyến dự kiến trước khi gửi.',
  relatedPostSlugs: ['mau-yeu-cau-bao-gia-thue-xe-thang', 'thue-xe-thang-cho-nhan-vien-di-cong-tac', 'thue-xe-thang-doi-xe-huy-som'],
  bodyHtml: `<p>Vẽ lịch theo <strong>giờ xe phải có mặt ở từng nơi</strong>. Nếu cả nhóm cùng đến một điểm, một xe có thể đủ. Nếu hai tổ phải đi hai hướng lúc 8h, thêm người lái vẫn không giải quyết được ca trùng.</p>
    <h2>Hai tháng triển khai, cần mấy xe?</h2>
    <p>Ví dụ một nhóm nhận xe tại văn phòng ở Hà Nội, mỗi ngày mang ba thùng dụng cụ tới điểm làm việc. Đây là lịch giả định để hỏi giá. Car Match cần kiểm tra từng tuyến và điều kiện sử dụng trước khi nhận lịch.</p>
    <div class="table-wrap"><table><thead><tr><th>Giai đoạn</th><th>Nhu cầu</th><th>Cách đặt</th></tr></thead><tbody>
      <tr><td>Ngày 1–10</td><td>Hai tổ khảo sát cùng giờ trong 4 ngày</td><td>Hỏi thêm xe theo ngày cho 4 ca trùng</td></tr>
      <tr><td>Ngày 11–45</td><td>Ba người đổi ca tại một điểm</td><td>Một xe, ghi giờ giao chìa khóa và km khi đổi ca</td></tr>
      <tr><td>Ngày 46–60</td><td>Nghiệm thu rải rác</td><td>Đối chiếu ngày trả, hỏi phí giữ thêm nếu lịch lùi</td></tr>
    </tbody></table></div>
    <p>Để so phương án hai xe cả kỳ, cộng tiền <a href="/xe">xe tự lái cho 4 ngày trùng</a> và chi phí giao nhận từng lượt vào tiền xe chính. Nếu ngày trùng chưa cố định, hỏi trước thời gian cần báo để tìm xe.</p>
    <h2>Tính km theo xe, không chia theo số người lái</h2>
    <p>Ví dụ kỳ đầu chạy 20 ngày × 190 km cả đi lẫn về, thêm 400 km di chuyển giữa các điểm, tổng 4.200 km. So với 4.000 km/xe/30 ngày, cần hỏi giá 200 km vượt. Kỳ sau chạy 3.200 km cũng chưa thể lấy phần dư bù kỳ trước nếu hợp đồng chưa cho phép.</p>
    <p>Xpander 2023 có giá cơ sở 16 triệu đồng mỗi 30 ngày tại thời điểm 13/12/2026. Hai kỳ là 32 triệu trước VAT, cọc và phí khác. Hỏi riêng chi phí nếu phải chờ nghiệm thu thêm 5 ngày.</p>
    <h2>Mẫu gửi cho điều phối</h2>
    <p>“Nhóm cần một xe tự lái 7 chỗ trong 60 ngày, ba người luân phiên. Kỳ đầu dự kiến 4.200 km, kỳ sau 3.200 km. Xin xác nhận hồ sơ từng người, nơi giao xe ở văn phòng, phạm vi đường được phép đi và phí vượt km.”</p>
    <p>Bổ sung kích thước, khối lượng thùng và ảnh lối vào. Phân biệt điểm đỗ ngoài cổng với đường nội bộ công trường. Chỉ đưa xe vào khu vực đã được bên cho thuê và đơn vị quản lý địa điểm đồng ý. Có thể <a href="/blog/mau-yeu-cau-bao-gia-thue-xe-thang">tải mẫu hỏi giá cho phòng hành chính</a> hoặc <a href="/thue-xe-thang-cho-doanh-nghiep-ha-noi#du-toan">so ngân sách nhiều mẫu xe</a>.</p>`,
};

const rfq = {
  slug: 'mau-yeu-cau-bao-gia-thue-xe-thang',
  title: 'Mẫu yêu cầu báo giá thuê xe tháng cho phòng hành chính',
  seoTitle: 'Mẫu yêu cầu báo giá thuê xe tháng và bảng so 3 báo giá',
  seoDescription: 'Tải mẫu RFQ thuê ô tô tự lái và bảng so 3 nhà cung cấp. Tách số xe, hạn mức km, VAT, cọc, phí vượt, xe thay thế và thời hạn báo giá.',
  excerpt: 'Gửi cùng lịch, số xe và định mức km cho ba nhà cung cấp. Dùng mẫu dưới đây để so tiền thuê sau thuế và khoản cọc cần chuẩn bị riêng.',
  ctaTitle: 'Cần báo giá để trình duyệt?',
  ctaDescription: 'Gửi lịch và nhu cầu xuất hóa đơn. Bạn có thể yêu cầu Car Match gửi hợp đồng mẫu cùng báo giá.',
  relatedPostSlugs: [invoiceSlug, project.slug, 'xe-thay-the-khi-bao-duong-xu-ly-the-nao'],
  bodyHtml: `<p><strong>Một yêu cầu báo giá (RFQ) nên có hai phần.</strong> Ghi trước những gì công ty cần, rồi để nhà cung cấp điền đơn giá, khoản ngoài gói và các cam kết. Nếu chỉ xin “giá xe 5 chỗ một tháng”, ba câu trả lời có thể tính cho ba số ngày khác nhau.</p>
    <p><a href="/tai-lieu/yeu-cau-bao-gia-xe-thang.txt">Mở mẫu yêu cầu dạng văn bản</a> · <a href="/tai-lieu/so-ba-bao-gia-xe-thang.html">Nhập và so ba báo giá</a></p>
    <h2>Mẫu gửi nhà cung cấp</h2>
    <p>“Phòng hành chính cần 2 xe tự lái 5 chỗ tại Hà Nội, nhận tại văn phòng vào ngày …, sử dụng 3 kỳ liên tục, mỗi kỳ 30 ngày. Mỗi xe có 1 người lái, dự kiến 3.500 km/kỳ. Vui lòng gửi báo giá trước ngày … và cho biết báo giá có hiệu lực đến ngày nào.”</p>
    <ul>
      <li>Ghi mẫu xe, đời xe, phương án tương đương và thời gian bàn giao sớm nhất.</li>
      <li>Tách tiền thuê trước thuế, VAT, phí giao nhận, cọc mỗi xe và lịch thanh toán.</li>
      <li>Nêu số km trong gói, phí vượt km, điều kiện đăng ký thêm người lái và phạm vi đi tỉnh.</li>
      <li>Ghi cách xử lý khi bảo dưỡng, thời gian có xe thay thế nếu có, phí phát sinh và đầu mối tiếp nhận.</li>
      <li>Gửi kèm hợp đồng mẫu, thông tin đơn vị xuất hóa đơn và điều kiện trả xe trước hạn.</li>
    </ul>
    <h2>So ba báo giá trên cùng 90 ngày</h2>
    <p>Ví dụ giả định cho 2 xe. Đơn giá đã gồm thuế, còn phí giao cả đợt tính một lần. Đơn vị triệu đồng. Giả sử các xe đều đáp ứng số km và không phát sinh phí khác.</p>
    <div class="table-wrap"><table><thead><tr><th>Khoản so</th><th>A</th><th>B</th><th>C</th></tr></thead><tbody>
      <tr><td>Mỗi xe mỗi kỳ</td><td>15</td><td>14,8</td><td>15,2</td></tr>
      <tr><td>Giao nhận cả đợt</td><td>0</td><td>2</td><td>0</td></tr>
      <tr><td>Tổng 2 xe × 3 kỳ và giao nhận</td><td>90</td><td>90,8</td><td>91,2</td></tr>
      <tr><td>Cọc riêng cả hai xe</td><td>40</td><td>30</td><td>30</td></tr>
    </tbody></table></div>
    <p>B có đơn giá thấp nhất nhưng tổng cao hơn A 800.000đ. A cần thêm 10 triệu tiền cọc so với B. Nếu giới hạn tiền ứng thấp, ghi cả hai con số vào tờ trình. Với khoản chưa rõ, để trống và hỏi lại trước khi chọn.</p>
    <p>Để lập dự toán ban đầu, xem <a href="/thue-xe-thang#monthly-pricing">đơn giá từng mẫu xe</a>. Trước khi gửi, đối chiếu <a href="/blog/thue-xe-thang-co-xuat-hoa-don-khong">thông tin hóa đơn</a> với kế toán. Nếu chỉ cần thêm xe vài ngày, xem <a href="/blog/thue-xe-cho-du-an-ngan-han-ha-noi">cách tách ca trùng trong dự án</a>.</p>`,
};

const change = {
  slug: 'thue-xe-thang-doi-xe-huy-som',
  title: 'Thuê xe tháng muốn đổi xe, gia hạn hoặc trả sớm thì làm gì?',
  seoTitle: 'Thuê xe tháng trả sớm, đổi xe hay gia hạn có mất cọc?',
  seoDescription: 'Kế hoạch đổi sau tháng đầu? Xem cách kiểm tra thời hạn báo trước, tiền thuê còn lại, km, phí phát sinh và khoản cọc khi đổi hoặc trả xe sớm.',
  excerpt: 'Trả xe sớm có mất cọc hay không phụ thuộc hợp đồng. Trước khi giao chìa khóa, cần chốt ngày ngừng tính tiền và các khoản còn phải đối soát.',
  ctaTitle: 'Đang cân nhắc đổi mẫu xe?',
  ctaDescription: 'Xem giá xe dự kiến thay thế. Nếu đang có hợp đồng, liên hệ Car Match để xác nhận thay đổi với mã hợp đồng hiện tại.',
  relatedPostSlugs: [term.slug, 'hop-dong-thue-xe-thang-can-dieu-khoan-gi', 'xe-thay-the-khi-bao-duong-xu-ly-the-nao'],
  bodyHtml: `<p><strong>Đang thuê xe của Car Match?</strong> Gửi mã hợp đồng, ngày muốn thay đổi và số km hiện tại cho đầu mối trên hợp đồng hoặc <a href="tel:0971163290">gọi 0971 163 290</a>. Yêu cầu báo giá xe mới trên trang này không tự thay đổi lịch cũ.</p>
    <h2>Đã thuê một tháng, kế hoạch thay đổi thế nào?</h2>
    <div class="table-wrap"><table><thead><tr><th>Nhu cầu</th><th>Cần chốt trước</th><th>Chứng từ nên giữ</th></tr></thead><tbody>
      <tr><td>Đổi sang xe rộng hơn</td><td>Ngày trả xe cũ, giờ nhận xe mới, giá và chênh lệch cọc</td><td>Hai biên bản bàn giao, mỗi xe một mốc km</td></tr>
      <tr><td>Dùng tiếp</td><td>Còn đúng xe không, giá kỳ tới, hạn mức km và cách chuyển cọc</td><td>Xác nhận gia hạn và ngày trả mới</td></tr>
      <tr><td>Trả trước hạn</td><td>Số ngày báo trước, ngày dừng tính tiền, khoản phải trả theo hợp đồng</td><td>Xác nhận kết thúc và bảng đối soát</td></tr>
    </tbody></table></div>
    <h2>Ví dụ đổi VF 5 sang Xpander sau kỳ đầu</h2>
    <p>Giả sử đổi đúng ranh giới hai kỳ. Theo bảng tham khảo ngày 13/12/2026, giá trước VAT tăng từ 14 lên 16 triệu đồng mỗi 30 ngày. Cọc tham khảo tăng từ 20 lên 25 triệu đồng. Nếu hai bên đồng ý chuyển đủ cọc cũ, khoản cần bổ sung là 5 triệu. Nếu chưa đối soát xong, hỏi riêng số cần nộp khi nhận xe mới.</p>
    <p>Nếu đổi giữa kỳ, đề nghị ghi rõ cách tính phần ngày đã dùng và ngày còn lại. Khi xe đang bảo dưỡng, xem <a href="/blog/xe-thay-the-khi-bao-duong-xu-ly-the-nao">điều kiện xe thay thế</a> trước khi đặt một hợp đồng riêng.</p>
    <h2>Trả sớm thì đối soát những khoản nào?</h2>
    <p>Ví dụ hợp đồng 6 tháng kết thúc sau kỳ đầu. Tách tiền thuê đã trả, tiền thuê phải thanh toán đến ngày được xác nhận, khoản kết thúc sớm nếu có và chi phí sử dụng. Thanh toán từng tháng không đồng nghĩa có thể dừng hợp đồng bất cứ lúc nào mà không phát sinh chi phí.</p>
    <ol>
      <li>Đối chiếu ảnh km, pin hoặc nhiên liệu và biên bản hiện trạng lúc nhận, trả.</li>
      <li>Yêu cầu liệt kê phí vượt km, cầu đường và khoản còn chờ chứng từ. Chỉ đánh dấu đã trả khi có xác nhận.</li>
      <li>Ghi riêng cọc đã nhận, khoản được khấu trừ theo thỏa thuận, phần còn chờ và lịch phản hồi.</li>
    </ol>
    <p>Nếu chưa ký, <a href="/blog/thue-xe-3-6-12-thang-ha-noi">so cam kết 3, 6 và 12 tháng</a> và xin hợp đồng mẫu qua <a href="/thue-xe-thang#monthly-builder">biểu mẫu thuê tháng</a>.</p>`,
};

export const monthlyInvoiceGuide = {
  updatedAt, categories: ['Thuê xe doanh nghiệp'],
  title: 'Thuê xe tháng có xuất hóa đơn công ty không? Cách tính VAT và cọc',
  seoTitle: 'Thuê xe tháng có xuất hóa đơn VAT không? Cách tính tiền',
  seoDescription: 'Car Match có xuất hóa đơn công ty. Xem ví dụ tiền thuê VF 5 trước VAT, tiền thuế, cọc riêng và thông tin cần gửi để nhận báo giá đúng tên đơn vị.',
  excerpt: `Car Match có thể xuất hóa đơn công ty. Giá thuê tháng niêm yết chưa gồm VAT ${MONTHLY_VAT_LABEL}. Tiền cọc được tính riêng.`,
  ctaTitle: 'Cần báo giá đứng tên công ty?',
  ctaDescription: 'Điền ngày nhận, số xe, tên doanh nghiệp và yêu cầu hóa đơn. Có thể đề nghị gửi kèm hợp đồng mẫu.',
  ctaPrimaryLabel: 'Lập yêu cầu báo giá', ctaPrimaryUrl: '/thue-xe-thang#monthly-builder',
  relatedPostSlugs: [rfq.slug, 'hop-dong-thue-xe-thang-can-dieu-khoan-gi', 'phi-vetc-xe-thue-thanh-toan-the-nao'],
  bodyHtml: `<p><strong>Hãy thống nhất đơn vị đứng tên trước khi ký.</strong> Gửi tên pháp lý, mã số thuế, địa chỉ đăng ký và email nhận hóa đơn cho Car Match. Để gửi yêu cầu ban đầu trên web, chọn khách doanh nghiệp và đánh dấu cần hóa đơn. Đối chiếu lại thông tin với kế toán khi nhận báo giá.</p>
    <h2>Ví dụ một kỳ thuê VF 5 cho công ty</h2>
    <p>Ví dụ dùng <a href="/thue-xe-thang#monthly-pricing">giá thuê cơ sở</a> của VF 5 ngày 13/12/2026 cho một kỳ 30 ngày và mức VAT hiện tại của Car Match. Giả sử công ty nộp cọc cùng kỳ đầu, chưa phát sinh giao nhận hay vượt km.</p>
    <div class="table-wrap"><table><thead><tr><th>Khoản</th><th>Số tiền</th><th>Cách đối chiếu</th></tr></thead><tbody>
      <tr><td>Tiền thuê trước VAT</td><td>14.000.000đ</td><td>1 xe × 1 kỳ</td></tr>
      <tr><td>VAT tiền thuê</td><td>${dong(vf5Tax)}</td><td>14.000.000đ × ${MONTHLY_VAT_LABEL}</td></tr>
      <tr><td>Tiền thuê gồm VAT</td><td>${dong(vf5Rent)}</td><td>Tiền thuê cộng thuế</td></tr>
      <tr><td>Cọc tham khảo</td><td>20.000.000đ</td><td>Đối chiếu điều khoản bảo đảm</td></tr>
      <tr><td>Tổng cần chuẩn bị</td><td>${dong(vf5FirstPayment)}</td><td>Nếu nộp cọc cùng lúc</td></tr>
    </tbody></table></div>
    <p>Trong ví dụ này, khoản chuyển ban đầu cao hơn tiền thuê sau thuế 20 triệu đồng vì có cọc. Khi lập đề nghị thanh toán, tách hai dòng và ghi chứng từ cần nhận cho từng khoản. Nếu đơn giá đã gồm VAT, không cộng thuế thêm lần nữa.</p>
    <h2>Thuê nhiều tháng thì kỳ sau tính thế nào?</h2>
    <p>Hợp đồng 3–12 tháng tại Car Match thanh toán từng tháng. Với mỗi kỳ, kiểm tra ngày bắt đầu, ngày kết thúc, tiền thuê, mức thuế áp dụng và phần đã thanh toán. Không nhân cọc ban đầu với số kỳ.</p>
    <h2>Kế toán cần hỏi thêm gì?</h2>
    <ul>
      <li><strong>Hai xe cho hai dự án.</strong> Hỏi có thể tách bảng đối soát theo biển số và mã dự án hay không. Ghi yêu cầu ngay trong <a href="/blog/mau-yeu-cau-bao-gia-thue-xe-thang">mẫu hỏi giá</a>.</li>
      <li><strong>Phí cầu đường và gửi xe.</strong> Xác định bên thu, cách đối chiếu từng lượt và đơn vị cung cấp chứng từ. Đừng gộp mọi khoản vào hóa đơn thuê xe.</li>
      <li><strong>Đổi xe giữa kỳ.</strong> Đối chiếu <a href="/blog/thue-xe-thang-doi-xe-huy-som">thời điểm bàn giao hai xe</a> để kiểm tra số ngày tính cho mỗi đơn giá.</li>
    </ul>
    <p>Nếu người đặt là cá nhân nhưng công ty thanh toán, trao đổi trước khi chuyển tiền. Kế toán có thể đối chiếu <a href="https://vanban.chinhphu.vn/?classid=0&amp;docid=218689&amp;pageid=27160">quy định về hóa đơn điện tử, chứng từ điện tử</a> và xác nhận bộ hồ sơ cần lưu.</p>`,
};

export function monthlyDecisionPosts(siteUrl) {
  return [term, project, rfq, change].map(({ slug, ...guide }) => ({
    ...guide, _id: 'static-' + slug, slug: { current: slug }, canonicalUrl: siteUrl + '/blog/' + slug,
    categories: ['Thuê xe theo tháng'], author: 'Car Match', publishedAt: updatedAt, updatedAt, body: [],
    relatedDestinationSlugs: [], relatedVehicleLinks: [],
    ctaEnabled: true, ctaPrimaryLabel: 'Xem giá theo lịch', ctaPrimaryUrl: '#du-toan-thang',
    ctaZaloLabel: 'Hỏi qua Zalo', ctaZaloUrl: 'https://zalo.me/0971163290',
  }));
}
