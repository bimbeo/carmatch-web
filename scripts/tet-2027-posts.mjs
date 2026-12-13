import { withTetExample } from '../server/blog/tet-examples.js';

function createTetPost(item, { siteUrl, brandSocialImage }) {
  const owner = item.audience === 'owner';
  const landingPath = owner ? '/hop-tac-chu-xe-cho-thue-tet' : '/thue-xe-tu-lai-tet-ha-noi';

  return withTetExample({
    _id: `static-tet-2027-${item.slug}`,
    title: item.title,
    slug: { current: item.slug },
    publishedAt: item.publishedAt,
    updatedAt: '2026-12-12T00:00:00+07:00',
    excerpt: item.excerpt,
    mainImageUrl: brandSocialImage,
    categories: [owner ? 'Hợp tác chủ xe' : 'Thuê xe Tết'],
    author: 'Car Match',
    body: [],
    bodyHtml: item.bodyHtml,
    seoTitle: item.seoTitle || item.title,
    seoDescription: item.excerpt,
    canonicalUrl: `${siteUrl}/blog/${item.slug}`,
    ctaEnabled: true,
    ctaTitle: owner ? 'Có xe nhàn rỗi dịp Tết?' : 'Đang lên lịch thuê xe Tết?',
    ctaDescription: owner
      ? 'Gửi mẫu xe, khu vực đỗ và lịch rảnh để Car Match thẩm định phương án hợp tác.'
      : 'Gửi ngày nhận–trả, số người, hành lý và tuyến đi để Car Match kiểm tra xe phù hợp.',
    ctaPrimaryLabel: owner ? 'Xem hướng dẫn hợp tác' : 'Xem trang thuê xe Tết',
    ctaPrimaryUrl: landingPath,
    ctaZaloLabel: 'Nhắn Zalo Car Match',
    ctaZaloUrl: 'https://zalo.me/0971163290',
    relatedDestinationSlugs: [],
    relatedVehicleLinks: [],
    relatedPostSlugs: item.related,
  });
}

const ownerPosts = [
  {
    title: 'Xe nhàn rỗi dịp Tết có nên cho thuê không?', slug: 'xe-nhan-roi-dip-tet-co-nen-cho-thue-khong', publishedAt: '2026-11-10T20:00:00+07:00',
    excerpt: 'Cách chủ xe đánh giá lịch rảnh, chi phí, rủi ro và hợp đồng trước khi quyết định cho thuê xe dịp Tết 2027.',
    bodyHtml: `<p>Có thể cân nhắc cho thuê xe dịp Tết khi gia đình có <strong>một khoảng rảnh liền mạch</strong> và còn thời gian kiểm tra sau khi nhận lại. Hãy xác định ngày cần xe trước, rồi mới tính số ngày có thể mở lịch.</p>
      <h2>Đánh dấu ngày phải giữ xe cho gia đình</h2>
      <p>Trên <a href="/hop-tac-chu-xe-cho-thue-tet">trang hợp tác dịp Tết của Car Match</a>, bạn có thể đánh dấu ngày cho thuê, ngày giữ xe và ngày chưa quyết định. Ví dụ, nếu cần xe trọn mùng 1–3, hãy chọn mùng 4 làm ngày bắt đầu cân nhắc và ghi giờ sớm nhất có thể bàn giao. Nếu phải dùng xe sáng hôm sau, thống nhất giờ nhận lại đủ sớm để kiểm tra hiện trạng.</p>
      <h2>So lợi ích dự kiến với việc giữ xe để dùng</h2>
      <ul>
        <li><strong>Thời gian:</strong> xe rảnh 5 ngày nhưng bạn chỉ có thể giao từ chiều ngày đầu và phải lấy lại sáng ngày cuối? Hãy báo cả hai giờ để Car Match kiểm tra khoảng sử dụng thực tế.</li>
        <li><strong>Chi phí:</strong> so phần chủ xe có thể nhận với phí chuẩn bị, vệ sinh, việc đưa xe đến điểm hẹn và chi phí đi lại thay thế của gia đình.</li>
        <li><strong>Điều kiện:</strong> thống nhất người giao nhận, cách ghi hiện trạng, thời hạn trả xe và xử lý nếu lịch thay đổi.</li>
      </ul>
      <p>Car Match xem mẫu xe, tình trạng, hồ sơ và khoảng ngày trước khi trao đổi phương án. Nếu lịch gia đình còn thay đổi, giữ những ngày chưa chắc trong lịch riêng và chỉ đề xuất khoảng đã chốt.</p>`,
    related: ['hop-tac-chu-xe-cho-thue-tet-can-gi', 'doanh-thu-xe-nhan-roi-dip-tet-tinh-the-nao'], audience: 'owner',
  },
  {
    title: 'Hợp tác chủ xe cho thuê Tết cần gì?', slug: 'hop-tac-chu-xe-cho-thue-tet-can-gi', publishedAt: '2026-11-10T19:50:00+07:00',
    excerpt: 'Checklist thông tin xe, hồ sơ, lịch rảnh và điều kiện chủ xe cần chuẩn bị khi gửi hợp tác cho thuê dịp Tết.',
    bodyHtml: `<p>Để Car Match xem sơ bộ xe có phù hợp cho thuê Tết, hãy gửi <strong>mẫu xe, năm sản xuất, khu vực đang đỗ, tình trạng và khoảng ngày rảnh</strong>. Hồ sơ chính thức và lịch kiểm tra xe được trao đổi sau bước đầu.</p>
      <h2>Thông tin cần gửi khi đăng ký</h2>
      <ol>
        <li>Ghi mẫu xe, phiên bản nếu biết, năm sản xuất, số chỗ và nhiên liệu. Thêm ảnh xe, khoang lái và ảnh đồng hồ km. Báo các lỗi hoặc cảnh báo đang có.</li>
        <li>Chuẩn bị thông tin đăng ký xe, đăng kiểm và giấy tờ liên quan đến quyền giao xe. Nếu xe đứng tên người khác hoặc có ràng buộc, nêu rõ để Car Match hướng dẫn đối chiếu.</li>
        <li>Trên <a href="/hop-tac-chu-xe-cho-thue-tet">trang đăng ký hợp tác Tết</a>, đánh dấu các khoảng rảnh thực tế và ghi giờ có thể giao. Nếu gia đình cần xe lại vào mùng 4, nhập giờ chậm nhất có thể nhận lại.</li>
      </ol>
      <h2>Sau khi gửi, chuẩn bị cho bước kiểm tra thực tế</h2>
      <p>Đội ngũ xem hồ sơ, lịch và tình trạng trước khi trao đổi hình thức giao nhận, khoản chủ xe nhận và kỳ thanh toán. Ghi riêng lịch bảo dưỡng hoặc giấy tờ sắp đến hạn để hai bên xem chúng có trùng kỳ dự kiến cho thuê không.</p>
      <p>Nếu có nhiều xe, gửi riêng thông tin và lịch của từng chiếc. Chỉ gửi ảnh giấy tờ theo hướng dẫn qua kênh đã xác nhận. Khi đã hẹn giao, chuẩn bị <a href="/blog/chu-xe-can-chuan-bi-gi-khi-ban-giao-xe-tet">biên bản hiện trạng và danh sách phụ kiện</a>.</p>`,
    related: ['xe-nhan-roi-dip-tet-co-nen-cho-thue-khong', 'chuan-bi-xe-truoc-khi-cho-thue-tet'], audience: 'owner',
  },
  {
    title: 'Cho thuê xe cá nhân ngày Tết có an toàn không?', slug: 'cho-thue-xe-ca-nhan-ngay-tet-co-an-toan-khong', publishedAt: '2026-11-10T19:40:00+07:00',
    excerpt: 'Các lớp kiểm soát giúp giảm rủi ro khi chủ xe cá nhân hợp tác cho thuê xe ngày Tết.',
    bodyHtml: `<p>Trước khi cho thuê xe cá nhân ngày Tết, hãy kiểm tra xem phương án có trả lời được ba vấn đề: <strong>ai được lái, hai bên chứng minh hiện trạng thế nào, ai xử lý nếu xe trả trễ hoặc có sự cố</strong>.</p>
      <h2>Kiểm tra quy trình ở ba thời điểm</h2>
      <ul>
        <li><strong>Trước chuyến:</strong> thống nhất đầu mối xác minh người thuê, người lái, giới hạn sử dụng và nơi bàn giao. Hỏi rõ khoản nào là giữ lịch, khoản nào dùng để đối soát theo hợp đồng.</li>
        <li><strong>Lúc giao:</strong> đối chiếu ảnh quanh xe, số km, pin hoặc xăng, vật dụng giao kèm. Chủ xe giữ một bản xác nhận có thời gian và đầu mối giao nhận.</li>
        <li><strong>Khi có phát sinh:</strong> chốt ai nhận thông tin đầu tiên, ai trao đổi với khách, khi nào cần chủ xe duyệt và chứng từ nào dùng để đối chiếu.</li>
      </ul>
      <h2>Thử hỏi về một tình huống cụ thể</h2>
      <p>Nếu phải lấy lại xe chiều mùng 5 để đưa gia đình đi, hãy hỏi trước phương án khi người thuê báo kẹt đường hoặc xe cần kiểm tra thêm. Chốt giờ phải nhận lại và bên có quyền đồng ý gia hạn. Car Match thảo luận phương án vận hành theo hồ sơ và lịch từng xe, nên đem yêu cầu này vào buổi tư vấn trước khi mở lịch.</p>
      <p>Đọc <a href="/blog/hop-dong-hop-tac-cho-thue-xe-can-dieu-khoan-gi">các mục cần có trong thỏa thuận</a> khi so sánh tự cho thuê với nhờ Car Match hỗ trợ giao nhận và đối soát.</p>`,
    related: ['hop-dong-hop-tac-cho-thue-xe-can-dieu-khoan-gi', 'phat-nguoi-vetc-hu-hong-xe-hop-tac-xu-ly-the-nao'], audience: 'owner',
  },
  {
    title: 'Hợp đồng hợp tác cho thuê xe cần điều khoản gì?', slug: 'hop-dong-hop-tac-cho-thue-xe-can-dieu-khoan-gi', publishedAt: '2026-11-10T19:30:00+07:00',
    excerpt: 'Danh sách điều khoản chủ xe nên kiểm tra: lịch, giá, giao nhận, hư hỏng, phạt nguội, VETC và đối soát.',
    bodyHtml: `<p>Thỏa thuận hợp tác dịp Tết cần ghi theo <strong>đúng xe, thời điểm bàn giao và các khoản chủ xe sẽ đối soát</strong>. Hãy yêu cầu ghi bằng văn bản những điểm ảnh hưởng trực tiếp đến thời gian nhận lại xe và số tiền nhận được.</p>
      <h2>Bốn nội dung nên đối chiếu trước khi ký</h2>
      <div class="table-wrap"><table><thead><tr><th scope="col">Nội dung</th><th scope="col">Điểm cần chốt</th></tr></thead><tbody>
      <tr><th scope="row">Lịch và quyền thay đổi</th><td>Biển số xe, giờ giao và nhận lại, ngày giữ cho gia đình, bên được xác nhận kéo dài lịch.</td></tr>
      <tr><th scope="row">Phần chủ xe nhận</th><td>Cơ sở tính, khoản được khấu trừ, chứng từ kèm theo và ngày thanh toán.</td></tr>
      <tr><th scope="row">Vận hành</th><td>Ai giao nhận, kiểm tra xe, giữ chìa khóa và liên hệ người thuê khi có vấn đề.</td></tr>
      <tr><th scope="row">Sự cố và đối soát</th><td>Ai báo cho chủ xe, bằng chứng cần có, cách duyệt sửa chữa và cách xử lý khoản phát sinh.</td></tr>
      </tbody></table></div>
      <h2>Đưa lịch Tết đã chọn vào thỏa thuận</h2>
      <p>Nếu lịch trên công cụ Car Match hiển thị hai khoảng rảnh cách nhau, ghi từng khoảng và giờ giao nhận thay vì gom thành một kỳ. Kèm biên bản để sau này đối chiếu ảnh, số km và phụ kiện của đúng xe. Nếu có nhiều xe, đối chiếu riêng mức thu, ngày rảnh và trách nhiệm của từng chiếc.</p>
      <p>Về ETC, phạt nguội và hư hỏng, dùng <a href="/blog/phat-nguoi-vetc-hu-hong-xe-hop-tac-xu-ly-the-nao">mẫu đối chiếu theo chứng từ</a> để hỏi người phụ trách trước khi ký.</p>`,
    related: ['cho-thue-xe-ca-nhan-ngay-tet-co-an-toan-khong', 'phat-nguoi-vetc-hu-hong-xe-hop-tac-xu-ly-the-nao'], audience: 'owner',
  },
  {
    title: 'Doanh thu xe nhàn rỗi dịp Tết tính thế nào?', slug: 'doanh-thu-xe-nhan-roi-dip-tet-tinh-the-nao', publishedAt: '2026-11-10T19:20:00+07:00',
    excerpt: 'Công thức tính doanh thu ròng cho xe nhàn rỗi dịp Tết mà không dựa vào cam kết thu nhập chung.',
    bodyHtml: `<p>Khi tính tiền từ xe nhàn rỗi dịp Tết, hãy tách <strong>số ngày mở lịch</strong>, <strong>số ngày giả định có khách</strong> và <strong>số tiền chủ xe thực nhận sau đối soát</strong>. Đây là ba con số khác nhau.</p>
      <h2>Một phép tính để đọc kết quả mô phỏng</h2>
      <p>Công cụ trên <a href="/hop-tac-chu-xe-cho-thue-tet">trang hợp tác chủ xe</a> cho nhập giá ngày, số ngày dự kiến có khách và tỷ lệ chủ xe nhận. Ví dụ giả định: mở lịch 8 ngày, có khách 5 ngày, đơn giá 1.000.000đ/ngày và phần chủ xe 70%. Doanh thu gộp là 5.000.000đ, phần chủ xe trước chi phí là 3.500.000đ. Các số đầu vào dùng để minh họa phép tính và có thể tự đổi trên công cụ.</p>
      <h2>Kiểm tra cả trường hợp ít ngày có khách</h2>
      <p>Giữ nguyên đơn giá và tỷ lệ giả định rồi thử 3 ngày có khách. Phần chủ xe trước chi phí còn 2.100.000đ. So hai kết quả với phí chuẩn bị xe, giao nhận và chi phí riêng của bạn để biết khoảng nào đáng cân nhắc.</p>
      <p>Khi Car Match xem hồ sơ xe và lịch rảnh, hỏi rõ căn cứ tính phần chủ xe, khoản nào được trừ, kỳ thanh toán và cách đối chiếu khi khách đổi lịch. Dùng số đã xác nhận trong hợp đồng cho quyết định cuối cùng.</p>`,
    related: ['xe-nhan-roi-dip-tet-co-nen-cho-thue-khong', 'uy-thac-xe-theo-ngay-hay-cho-thue-theo-thang'], audience: 'owner',
  },
  {
    title: 'Ủy thác xe theo ngày hay cho thuê theo tháng?', slug: 'uy-thac-xe-theo-ngay-hay-cho-thue-theo-thang', publishedAt: '2026-11-10T19:10:00+07:00',
    excerpt: 'So sánh ủy thác theo ngày và hợp tác theo thời hạn để chủ xe chọn theo nhu cầu sử dụng thực tế.',
    bodyHtml: `<p>Nếu gia đình cần lấy lại xe giữa các đợt nghỉ, hãy hỏi phương án mở theo <strong>từng khoảng ngày</strong>. Khi có thể bàn giao xe liên tục qua cả Tết và sau Tết, có thể xin báo giá theo tháng để so kỳ thanh toán, chi phí và thời gian xa xe.</p>
      <h2>So theo hai lịch sử dụng thực tế</h2>
      <div class="table-wrap"><table><thead><tr><th scope="col">Nếu xe chỉ rảnh từng đợt</th><th scope="col">Nếu xe rảnh liên tục</th></tr></thead><tbody>
      <tr><td>Ghi giờ có thể giao và giờ cần nhận lại cho từng đợt. Kiểm tra thời gian chuẩn bị giữa hai lần bàn giao.</td><td>Ghi ngày lấy lại xe muộn nhất cho cả kỳ. Hỏi lịch kiểm tra, bảo dưỡng và cách xử lý khi cần lấy xe sớm.</td></tr>
      <tr><td>Ước tính theo số ngày có chuyến, rồi tính thời gian giao nhận và vệ sinh từng lượt.</td><td>So khoản nhận theo kỳ với chi phí cố định, giới hạn sử dụng và các chi phí được phân bổ theo thỏa thuận.</td></tr>
      </tbody></table></div>
      <h2>Cách hỏi Car Match để nhận hai phương án dễ so</h2>
      <p>Ví dụ, bạn cần giữ xe mùng 1–3 nhưng rảnh sau đó. Đánh dấu các ngày giữ xe trên lịch Tết. Sau đó gửi ngày có thể bàn giao theo tháng nếu cũng linh hoạt từ mùng 4. Hỏi tổng khoản chủ xe dự kiến nhận, khoản chi thuộc bên nào và thời điểm trả xe ở mỗi phương án.</p>
      <p>Công cụ Tết phù hợp để thử số ngày có khách. Khi so với phương án thuê tháng, dùng lịch và điều kiện thực tế Car Match trao đổi cho đúng mẫu xe. Xem <a href="/blog/doanh-thu-xe-nhan-roi-dip-tet-tinh-the-nao">cách đọc doanh thu gộp và phần chủ xe</a> trước khi so.</p>`,
    related: ['doanh-thu-xe-nhan-roi-dip-tet-tinh-the-nao', 'hop-tac-chu-xe-cho-thue-tet-can-gi'], audience: 'owner',
  },
  {
    title: 'Xe nào phù hợp khai thác dịp Tết?', slug: 'xe-nao-phu-hop-khai-thac-dip-tet', publishedAt: '2026-11-10T19:00:00+07:00',
    excerpt: 'Tiêu chí đánh giá xe 5 chỗ, 7 chỗ và xe điện trước khi đưa vào phương án khai thác dịp Tết.',
    bodyHtml: `<p>Car Match xem xe có phù hợp dịp Tết theo <strong>nhu cầu, tình trạng, hồ sơ và khoảng ngày rảnh</strong>. Hai xe cùng mẫu vẫn có thể phù hợp khác nhau nếu một xe rảnh xuyên Tết, xe còn lại chỉ giao được một khoảng ngắn.</p>
      <h2>Mô tả chiếc xe để đội ngũ đánh giá đúng</h2>
      <ul>
        <li><strong>Xe 4–5 chỗ:</strong> ghi số chỗ thực tế, nhiên liệu, khu vực đỗ, ảnh cốp và nội thất. Đây là những thông tin dùng để so với nhu cầu đi phố hoặc nhóm nhỏ đi tỉnh.</li>
        <li><strong>Xe 7 chỗ:</strong> bổ sung ảnh hàng ghế cuối và khoang hành lý khi ghế dựng. Xe phục vụ gia đình cần xem cả chỗ ngồi lẫn đồ mang theo.</li>
        <li><strong>Xe điện:</strong> gửi tình trạng cổng sạc, phụ kiện đi kèm và cách bàn giao pin. Ghi các giới hạn hoặc cảnh báo gần đây để đội ngũ kiểm tra.</li>
      </ul>
      <h2>Đối chiếu lịch xe với đợt cao điểm</h2>
      <p>Trang đối tác Tết của Car Match ưu tiên xem xe rảnh liên tục trong giai đoạn 04–10/02/2027. Nếu xe chỉ rảnh trước Tết, sau mùng 3 hoặc cần giữ một số ngày cho gia đình, chọn đúng khoảng còn lại. Việc đánh dấu lịch giúp đội ngũ xem xét phương án trước khi hẹn kiểm tra xe.</p>
      <p>Nếu xe sắp bảo dưỡng hoặc giấy tờ đến hạn, nêu mốc cụ thể trong đăng ký. Xem <a href="/blog/chuan-bi-xe-truoc-khi-cho-thue-tet">các điểm cần kiểm tra trước khi mở lịch</a>.</p>`,
    related: ['chuan-bi-xe-truoc-khi-cho-thue-tet', 'xe-nhan-roi-dip-tet-co-nen-cho-thue-khong'], audience: 'owner',
  },
  {
    title: 'Chuẩn bị xe trước khi cho thuê Tết', slug: 'chuan-bi-xe-truoc-khi-cho-thue-tet', publishedAt: '2026-11-10T18:50:00+07:00',
    excerpt: 'Checklist kỹ thuật, vệ sinh, hồ sơ, phụ kiện và bằng chứng chủ xe cần chuẩn bị trước khi bàn giao xe dịp Tết.',
    bodyHtml: `<p>Trước khi mở lịch cho thuê Tết, hãy rà tình trạng vận hành, các mốc bảo dưỡng và phụ kiện trên xe. Dành thời gian xử lý vấn đề đã biết trước ngày hẹn với Car Match.</p>
      <h2>Việc nên làm trước ngày kiểm tra xe</h2>
      <ol>
        <li>Đối chiếu lịch bảo dưỡng, đăng kiểm và hồ sơ còn áp dụng trong kỳ dự kiến. Báo trước nếu có mốc rơi giữa các ngày cho thuê.</li>
        <li>Kiểm tra đèn báo, lốp, đèn chiếu sáng, gạt mưa và điều hòa. Nếu có cảnh báo, tiếng động lạ hoặc dấu hiệu rò rỉ, đưa xe đi kiểm tra chuyên môn rồi cập nhật tình trạng cho Car Match.</li>
        <li>Lấy đồ riêng khỏi xe, sắp chìa khóa, giấy tờ xe và phụ kiện thực tế sẽ giao. Với xe điện, ghi rõ cáp hoặc thiết bị đi kèm.</li>
      </ol>
      <h2>Gửi các mốc thời gian cùng hồ sơ xe</h2>
      <p>Nếu vừa đặt lịch kiểm tra xe tại xưởng, để lại khoảng đệm trước giờ bàn giao. Khi gửi hồ sơ hợp tác Tết, ghi khu vực đỗ, mốc hoàn thành bảo dưỡng và bất kỳ lưu ý nào ảnh hưởng đến việc sử dụng. Đội ngũ sẽ đối chiếu lịch và tình trạng trước khi trao đổi phương án nhận xe.</p>
      <p>Sau khi xe sẵn sàng, chuyển sang <a href="/blog/chu-xe-can-chuan-bi-gi-khi-ban-giao-xe-tet">checklist chụp ảnh và ghi biên bản bàn giao</a>. Giữ hồ sơ sửa chữa có liên quan để đối chiếu nếu cần.</p>`,
    related: ['chu-xe-can-chuan-bi-gi-khi-ban-giao-xe-tet', 'xe-nao-phu-hop-khai-thac-dip-tet'], audience: 'owner',
  },
  {
    title: 'Phạt nguội, VETC, hư hỏng xe hợp tác xử lý thế nào?', slug: 'phat-nguoi-vetc-hu-hong-xe-hop-tac-xu-ly-the-nao', publishedAt: '2026-11-10T18:40:00+07:00',
    excerpt: 'Nguyên tắc bằng chứng và đối soát phạt nguội, VETC, hư hỏng khi xe được đưa vào hợp tác cho thuê.',
    bodyHtml: `<p>Chủ xe nên thống nhất cách đối soát <strong>phí qua trạm, thông báo phạt nguội và hư hỏng</strong> trước khi giao xe Tết. Mỗi khoản cần chứng từ riêng và phải gắn với đúng chiếc xe, đúng chuyến và đúng mốc thời gian.</p>
      <h2>Giữ bằng chứng nào cho từng khoản?</h2>
      <div class="table-wrap"><table><thead><tr><th scope="col">Khoản cần đối soát</th><th scope="col">Thông tin để đối chiếu</th></tr></thead><tbody>
      <tr><th scope="row">Phí qua trạm VETC</th><td>Lịch sử giao dịch, biển số và giờ qua trạm. So với khoảng thời gian xe được bàn giao.</td></tr>
      <tr><th scope="row">Phạt nguội</th><td>Thông tin vi phạm, biển số, giờ và địa điểm trong thông báo. Giữ xác nhận giờ giao và trả vì thông báo có thể đến sau khi đã nhận lại xe.</td></tr>
      <tr><th scope="row">Hư hỏng</th><td>Ảnh trước và sau ở cùng vị trí, biên bản, thông tin sự cố và báo giá sửa chữa nếu có.</td></tr>
      </tbody></table></div>
      <h2>Đặt đầu mối và mốc thông báo</h2>
      <p>Trong buổi trao đổi hợp tác, hỏi Car Match ai tập hợp chứng từ, ai liên hệ người thuê, khi nào chủ xe cần xác nhận phương án và khoản nào sang kỳ đối soát tiếp theo. Khi có thông báo, lưu dữ liệu gốc và gửi cho đầu mối đã ghi trong hợp đồng. Nếu nhiều chuyến liền nhau, đối chiếu giờ và tình trạng xe của từng chuyến riêng.</p>
      <p>Dùng <a href="/blog/hop-dong-hop-tac-cho-thue-xe-can-dieu-khoan-gi">danh sách điều khoản hợp tác</a> để ghi lại người phụ trách và cách chốt chi phí.</p>`,
    related: ['hop-dong-hop-tac-cho-thue-xe-can-dieu-khoan-gi', 'cho-thue-xe-ca-nhan-ngay-tet-co-an-toan-khong'], audience: 'owner',
  },
  {
    title: 'Chủ xe cần chuẩn bị gì khi bàn giao xe Tết?', slug: 'chu-xe-can-chuan-bi-gi-khi-ban-giao-xe-tet', publishedAt: '2026-11-10T18:30:00+07:00',
    excerpt: 'Quy trình bàn giao xe Tết: người nhận, giấy tờ, hiện trạng, phụ kiện, hướng dẫn và xác nhận cuối cùng.',
    bodyHtml: `<p>Chủ xe nên bàn giao cùng <strong>biên bản hiện trạng, ảnh có thể đối chiếu và danh mục phụ kiện</strong>. Đây là mốc đối chiếu khi nhận xe về, nhất là khi kỳ Tết có nhiều lượt giao nhận.</p>
      <h2>Ghi theo đúng thứ tự tại điểm giao</h2>
      <ol>
        <li>Đối chiếu biển số, người trực tiếp nhận, ngày giờ, điểm bàn giao và giờ cần lấy lại xe.</li>
        <li>Chụp bốn góc và nội thất. Ghi rõ vị trí vết xước đã có, tình trạng mâm lốp và các lưu ý đã báo khi thẩm định.</li>
        <li>Chụp đồng hồ để lưu số km và mức nhiên liệu hoặc pin. Đếm chìa khóa, giấy tờ, cáp sạc và phụ kiện. Ghi ai giữ những gì.</li>
        <li>Hai bên xác nhận biên bản và thống nhất cách cập nhật nếu thay đổi người nhận hoặc điểm trả.</li>
      </ol>
      <h2>Khi nhận lại xe, so theo biên bản lúc giao</h2>
      <p>Hẹn điểm đủ sáng và có chỗ dừng để so ảnh, kiểm tra đồng hồ và đếm phụ kiện. Nếu có điểm khác, ghi nhận ngay trong buổi trả, kèm ảnh và người đã tiếp nhận thông tin. Chốt cách đối chiếu trong cùng cuộc trao đổi để tránh nhầm lịch của các chuyến khác.</p>
      <p>Car Match và chủ xe thống nhất đầu mối giao nhận trước hợp tác. Nếu bạn có nhiều xe, lập bộ ảnh và biên bản riêng theo từng biển số.</p>`,
    related: ['chuan-bi-xe-truoc-khi-cho-thue-tet', 'hop-tac-chu-xe-cho-thue-tet-can-gi'], audience: 'owner',
  },
];

const customerPosts = [
  {
    title: 'Thuê xe tự lái Tết 2027 nên đặt trước bao lâu?', slug: 'thue-xe-tu-lai-tet-2027-nen-dat-truoc-bao-lau', publishedAt: '2026-11-10T18:20:00+07:00',
    excerpt: 'Mốc chuẩn bị thuê xe Tết 2027 theo độ chắc chắn của lịch, loại xe, số người và hành lý.',
    bodyHtml: `<p>Hãy hỏi lịch xe Tết 2027 khi đã có khoảng ngày đi, số người và tuyến dự kiến. Với xe 7 chỗ, nhiều hành lý hoặc thuê xuyên Tết, nên hỏi ngay khi biết khung ngày để còn thời gian so phương án.</p>
      <h2>Gửi lịch chính và lịch có thể đổi</h2>
      <p>Nhập lịch âm hoặc dương trên trang thuê xe Tết. Nếu chưa chắc ngày về, ghi ngày trả sớm nhất và muộn nhất có thể. Nếu nhận ở Nội Bài, gửi nhà ga và giờ bay. Với khách về quê, kèm tuyến dự kiến, số vali và người lái để Car Match kiểm tra xe phù hợp.</p>
      <h2>Chuyển cọc sau khi biết điều kiện của lịch</h2>
      <p>Đối chiếu mẫu xe, giờ nhận trả, phí giao nhận và tổng giá. Nếu có thể phải đổi ngày, hỏi phần nào của lịch được điều chỉnh và khoản nào có thể phát sinh. Xem <a href="/blog/goi-thue-xe-tet-7-ngay-hay-10-ngay">cách so hai kỳ thuê</a> nếu còn cân nhắc thời lượng.</p>
      <p>Khi nhận xác nhận lịch và chuẩn bị bàn giao, xem <a href="/blog/nhan-tra-xe-tu-lai-dip-tet-can-luu-y-gi">checklist ảnh, km và nhiên liệu khi nhận trả xe</a>.</p>`,
    related: ['goi-thue-xe-tet-7-ngay-hay-10-ngay', 'thue-xe-tet-ha-noi-di-tinh-can-bao-truoc-gi'], audience: 'customer',
  },
  {
    title: 'Gói thuê xe Tết 7 ngày hay 10 ngày?', slug: 'goi-thue-xe-tet-7-ngay-hay-10-ngay', publishedAt: '2026-11-10T18:10:00+07:00',
    excerpt: 'Cách so sánh kỳ thuê 7 ngày và 10 ngày theo lịch thực tế, giờ nhận trả, tổng km và điều kiện thay đổi.',
    bodyHtml: `<p>Chọn 7 hay 10 ngày theo <strong>lịch cần dùng xe và giờ trả được</strong>. Nếu lịch về đã chắc, hỏi phương án kết thúc sớm hơn. Nếu còn chặng thăm họ hàng và giờ về khó đoán, hãy xin thêm báo giá cho phương án dài hơn để so tổng tiền.</p>
      <h2>Dùng mốc âm lịch để gửi hai phương án</h2>
      <p>Lịch chọn xe Tết của Car Match hiển thị cả âm lẫn dương. Mùng 1 Tết 2027 là 06/02. Ví dụ, cùng nhận lúc 8 giờ ngày 04/02 (28 Chạp), bạn có thể hỏi báo giá trả lúc 20 giờ ngày 10/02 (mùng 5) và một phương án trả muộn thêm ba ngày. Nhãn “7 ngày” hoặc “10 ngày” chỉ để so nhu cầu. Số ngày tính tiền và việc nhận lịch cần xác nhận theo giờ cụ thể.</p>
      <h2>Đọc hai báo giá trên cùng cơ sở</h2>
      <ol>
        <li>Giữ cùng mẫu xe và điểm nhận trả ở cả hai phương án. So <strong>tổng giá</strong> bên cạnh đơn giá, cọc giữ lịch và phần còn lại.</li>
        <li>Hỏi tổng km bao gồm, đơn giá vượt và phí từng chiều giao nhận.</li>
        <li>Kiểm tra điều kiện gia hạn và trả sớm trước khi đặt. Nếu xe có lịch sau, Car Match cần kiểm tra trước khi chấp thuận kéo dài.</li>
      </ol>
      <p>Nếu chỉ cần thêm vài giờ do đường đông, hỏi cụ thể giờ trả và khoản tính thêm theo xác nhận. Dùng <a href="/thue-xe-tu-lai-tet-ha-noi">lịch Tết của Car Match</a> để gửi cả hai ngày trả trước khi chốt.</p>`,
    related: ['thue-xe-tu-lai-tet-2027-nen-dat-truoc-bao-lau', 'nhan-tra-xe-tu-lai-dip-tet-can-luu-y-gi'], audience: 'customer',
  },
  {
    title: 'Thuê xe về quê ăn Tết nên chọn xe nào?', slug: 'thue-xe-ve-que-an-tet-nen-chon-xe-nao', publishedAt: '2026-11-10T18:00:00+07:00',
    excerpt: 'Chọn xe về quê ăn Tết theo số người, hành lý, quãng đường, loại đường và kinh nghiệm người lái.',
    bodyHtml: `<p>Hãy chọn xe về quê theo <strong>đoạn đường khó nhất và chỗ đỗ nhỏ nhất</strong> trong chuyến đi. Sau đó kiểm tra số ghế, số vali và người trong nhà sẽ lái mẫu xe đó.</p>
      <h2>Ưu tiên gì theo đường về quê?</h2>
      <ul>
        <li><strong>Chủ yếu cao tốc, về tới nhà có đường vào hẹp:</strong> gửi ảnh ngõ và khoảng trống để quay đầu. Với 4–5 người, so <a href="/xe/mazda-3-2018">Mazda 3</a> và <a href="/xe/hyundai-creta-2025">Hyundai Creta</a> theo hành lý, đường tiếp cận và mẫu xe người lái đã quen.</li>
        <li><strong>Chuyến dài cùng cả gia đình:</strong> xem các mẫu 7 chỗ, kiểm tra hàng ghế cuối và chọn điểm nghỉ cho hành khách. Đọc <a href="/blog/thue-xe-tet-cho-gia-dinh-5-7-nguoi">cách bố trí ghế cho 5–7 người</a> nếu có người lớn tuổi hoặc ghế trẻ em.</li>
        <li><strong>Đi xe điện và ở lại qua đêm:</strong> đối chiếu chỗ sạc trong lượt về. Chọn xe sau khi biết bạn có thể dừng sạc vào lúc nào.</li>
      </ul>
      <h2>Từ phương án xe đến lịch nhận</h2>
      <p>Trên <a href="/thue-xe-tu-lai-tet-ha-noi">trang chọn xe Tết</a>, nhập giờ nhận và trả rồi chọn khu vực nhận. Nếu lấy xe sau khi xuống máy bay, gửi nhà ga và giờ bay để hẹn phương án Nội Bài. Nếu nhận tại nhà, gửi điểm dừng dễ kiểm tra xe và khu vực sẽ trả, nhất là khi hai nơi khác nhau.</p>
      <p>Khi có hai mẫu phù hợp, xin hai báo giá theo <strong>cùng khung giờ và nơi giao nhận</strong>. Lúc đó mới dễ đối chiếu tổng tiền, giới hạn km và chi phí thay đổi nếu chuyến về kéo dài.</p>`,
    related: ['thue-xe-tet-cho-gia-dinh-5-7-nguoi', 'thue-xe-tet-co-nhieu-hanh-ly-chon-xe-nao'], audience: 'customer',
  },
  {
    title: 'Thuê xe Tết cho gia đình 5–7 người', slug: 'thue-xe-tet-cho-gia-dinh-5-7-nguoi', publishedAt: '2026-11-10T17:50:00+07:00',
    excerpt: 'Cách chọn xe 7 chỗ dịp Tết cho gia đình 5–7 người dựa trên ghế, cốp, trẻ em và hành trình.',
    bodyHtml: `<p>Khi thuê xe Tết cho gia đình 5–7 người, hãy đếm cả người lái, trẻ em và số vị trí cần gắn ghế trẻ em. Với 6–7 người, ưu tiên xem xe 7 chỗ và hỏi trước hai điểm: <strong>ai sẽ ngồi hàng cuối</strong> và <strong>còn chỗ cho hành lý sau khi dựng đủ ghế hay không</strong>.</p>
      <h2>Chọn cấu hình ghế theo người đi</h2>
      <div class="table-wrap"><table><thead><tr><th scope="col">Nhóm đi</th><th scope="col">Việc cần xác nhận trước khi đặt</th></tr></thead><tbody>
      <tr><th scope="row">5 người, đồ gọn</th><td>So xe 5 chỗ và 7 chỗ. Nếu có ghế trẻ em, kiểm tra chỗ ngồi của người lớn còn lại ở hàng sau.</td></tr>
      <tr><th scope="row">6 người, có người lớn tuổi</th><td>Chọn vị trí dễ lên xuống và kiểm tra lối vào hàng cuối khi ghế trẻ em đã gắn.</td></tr>
      <tr><th scope="row">7 người, nhiều vali</th><td>Yêu cầu ảnh sau hàng ghế cuối khi dựng đủ. Cân nhắc đổi phương án nếu vali vượt chỗ chứa.</td></tr>
      </tbody></table></div>
      <h2>So xe 7 chỗ đang có trên Car Match</h2>
      <p>Trang thuê Tết cho phép lọc xe 7 chỗ và chọn hai mẫu để so sánh. Có thể bắt đầu với <a href="/xe/mitsubishi-xpander-2023">Xpander</a>, <a href="/xe/vinfast-limo-green-2025">Limo Green</a> hoặc <a href="/xe/kia-carnival">Carnival</a>, rồi gửi sơ đồ chỗ ngồi và số đồ cho đội tư vấn kiểm tra. Nếu cần ghế trẻ em, xác nhận khả năng lắp và phương án chuẩn bị trước ngày giao xe.</p>
      <p>Với gia đình có cả trẻ nhỏ và người lớn tuổi, nhờ đội giao xe chỉ cách ra vào hàng cuối khi bàn giao. Dùng <a href="/blog/thue-xe-tet-co-nhieu-hanh-ly-chon-xe-nao">hướng dẫn đo hành lý</a> nếu chưa biết khoang đồ có đủ.</p>`,
    related: ['thue-xe-ve-que-an-tet-nen-chon-xe-nao', 'thue-xe-tet-co-nhieu-hanh-ly-chon-xe-nao'], audience: 'customer',
  },
  {
    title: 'Thuê xe Tết có nhiều hành lý chọn xe nào?', slug: 'thue-xe-tet-co-nhieu-hanh-ly-chon-xe-nao', publishedAt: '2026-11-10T17:40:00+07:00',
    excerpt: 'Chọn xe Tết khi có nhiều vali và quà: đo hành lý, kiểm tra cốp, ghế và cách xếp an toàn.',
    bodyHtml: `<p>Để chọn xe Tết chở nhiều đồ, hãy đo món lớn nhất rồi kiểm tra cốp ở <strong>cấu hình ghế sẽ dùng</strong>. Số ghế của xe chỉ cho biết chỗ ngồi. Miệng cốp, chiều sâu khi dựng hàng ghế và hình dáng đồ mới quyết định cách xếp.</p>
      <h2>Gửi danh sách hành lý như thế nào?</h2>
      <p>Gửi cho Car Match số người, số vali cứng, túi mềm, thùng quà và kích thước xe đẩy khi gấp. Đo dài × rộng × cao của vật lớn, kể cả bánh và tay nắm. Ví dụ, một nhóm 5 người mang hai vali lớn và một xe đẩy nên gửi cả ảnh xe đẩy đã gấp để đội ngũ đối chiếu với vị trí ghế cần giữ.</p>
      <h2>So hai xe bằng cùng một danh sách đồ</h2>
      <ul>
        <li><strong>Đi 4–5 người:</strong> thử xem cốp của <a href="/xe/vinfast-vf5-2024">VinFast VF5</a> hoặc <a href="/xe/hyundai-creta-2025">Hyundai Creta</a>. Hỏi kích thước miệng và chiều sâu cốp khi đủ người ngồi.</li>
        <li><strong>Đi 6–7 người:</strong> nhờ kiểm tra <a href="/xe/vinfast-limo-green-2025">Limo Green</a> và <a href="/xe/kia-carnival">Carnival</a> với hàng ghế cuối dựng. Có thể tham khảo <a href="/blog/limo-green-cho-duoc-bao-nhieu-vali">cách đo vali cho Limo Green</a> trước khi gửi danh sách.</li>
      </ul>
      <p>Khi nhận xe, thử xếp món cồng kềnh trước. Giữ đủ ghế và dây an toàn, đặt đồ nặng thấp và cố định để hạn chế xô lệch. Nếu cửa cốp khó đóng, đổi sang túi mềm cho đồ nhẹ hoặc cân nhắc chia đồ theo xe thứ hai khi vẫn có nhiều hành khách.</p>`,
    related: ['thue-xe-tet-cho-gia-dinh-5-7-nguoi', 'thue-xe-ve-que-an-tet-nen-chon-xe-nao'], audience: 'customer',
  },
  {
    title: 'Thuê xe điện đi Tết có phù hợp không?', slug: 'thue-xe-dien-di-tet-co-phu-hop-khong', publishedAt: '2026-11-10T17:30:00+07:00',
    excerpt: 'Cách quyết định thuê xe điện đi Tết theo quãng đường, điểm sạc, thời gian dừng và phương án dự phòng.',
    bodyHtml: `<p>Xe điện phù hợp cho chuyến Tết khi bạn chốt được <strong>nơi sạc trước lúc về và một trạm dự phòng</strong>. Với lịch có nhiều chặng nối tiếp hoặc không thể chừa thời gian sạc, hãy so thêm xe xăng trong danh sách Car Match.</p>
      <h2>Lập kế hoạch sạc theo từng chặng</h2>
      <ol>
        <li>Tính quãng đường lượt đi, lượt về và những chặng thăm nhà người thân. Dùng <a href="/lap-ke-hoach-chuyen-di">công cụ lập chuyến đi</a> để lên mốc dừng.</li>
        <li>Kiểm tra trạm hợp với đúng xe trên ứng dụng của mạng sạc. Xem lối vào và khung giờ có thể sử dụng. Đặt một điểm dự phòng mà bạn có thể đến trước khi pin xuống thấp.</li>
        <li>Giữ khoảng nghỉ đủ linh hoạt nếu trạm chính đông hoặc đổi tuyến. Kiểm tra lại trạm trước ngày đi và trước khi rời điểm dừng dài.</li>
      </ol>
      <h2>Hỏi Car Match gì trước khi nhận xe điện?</h2>
      <p>Trong đội xe có <a href="/xe/vinfast-vf3-2025">VF3 4 chỗ</a>, <a href="/xe/vinfast-vf5-2024">VF5 5 chỗ</a> và <a href="/xe/vinfast-limo-green-2025">Limo Green 7 chỗ</a>. Hãy gửi số người, hành lý và tuyến để chọn đúng xe. Khi bàn giao, chụp phần trăm pin lúc nhận. Nhờ hướng dẫn cổng sạc, ứng dụng, cách ghi nhận chi phí sạc và mức pin cần trả theo điều kiện thuê. Hỏi cụ thể nếu muốn sạc ở điểm lưu trú.</p>
      <p>Ví dụ, với lịch Hà Nội–Hạ Long và có thêm chuyến đi trong thành phố, hãy lập phương án sạc cho chặng về ngay khi ở nơi lưu trú. Xem <a href="/blog/xe-dien-vinfast-di-ha-long-co-du-pin-khong">cách dự trù pin cho tuyến Hà Nội–Hạ Long</a> rồi xác nhận lại với đúng xe sẽ nhận.</p>`,
    related: ['thue-xe-tet-ha-noi-di-tinh-can-bao-truoc-gi', 'nhan-tra-xe-tu-lai-dip-tet-can-luu-y-gi'], audience: 'customer',
  },
  {
    title: 'Nhận trả xe tự lái dịp Tết cần lưu ý gì?', slug: 'nhan-tra-xe-tu-lai-dip-tet-can-luu-y-gi', publishedAt: '2026-11-10T17:20:00+07:00',
    excerpt: 'Checklist nhận trả xe Tết: người lái, ảnh hiện trạng, km, nhiên liệu/pin, VETC, giờ và xác nhận bàn giao.',
    bodyHtml: `<p>Hãy dành thời gian kiểm tra xe cùng nhân viên Car Match khi nhận và trả. Hai mốc dễ đối chiếu nhất là <strong>ảnh hiện trạng cùng góc chụp</strong> và <strong>số km, mức xăng hoặc pin</strong> ghi tại mỗi lần bàn giao.</p>
      <h2>Tại điểm nhận, ghi gì vào biên bản?</h2>
      <ul>
        <li><strong>Xe và người nhận:</strong> đối chiếu biển số, người đứng tên, người lái đã xác nhận và giấy tờ. Đọc trước <a href="/blog/thue-xe-tu-lai-can-giay-to-va-coc-bao-nhieu">giấy tờ và các khoản cọc</a>.</li>
        <li><strong>Ảnh hiện trạng:</strong> chụp bốn góc, kính, cản, mâm, lốp và nội thất. Vết đã có cần một ảnh toàn cảnh để xác định vị trí và một ảnh cận để thấy kích thước.</li>
        <li><strong>Đồng hồ và phụ kiện:</strong> ghi số km, mức xăng hoặc pin, đèn cảnh báo, số chìa khóa, giấy tờ xe và cáp sạc nếu được giao. Đối chiếu thiết bị và cách tính phí VETC theo chuyến.</li>
      </ul>
      <p>Nếu hẹn nhận tại sảnh hoặc Nội Bài, xác nhận điểm dừng với người bàn giao. Khi nơi hẹn thiếu sáng hoặc khó dừng, thống nhất điểm gần đó đủ thời gian kiểm tra. Ghi các điểm khác với xác nhận đặt xe trước khi đi.</p>
      <h2>Khi trả xe, đối chiếu theo ảnh lúc nhận</h2>
      <p>Chụp lại các góc cũ và đồng hồ, kiểm tra phụ kiện đã trả và giữ xác nhận giờ nhận lại. Nếu có phát sinh, đề nghị chỉ rõ khoản nào là vượt km, xăng hoặc pin, VETC hay thay đổi giờ trả. Nếu đường về đông và có thể trễ, nhắn giờ đến dự kiến để Car Match kiểm tra lịch và hướng dẫn điểm trả.</p>
      <p>Hỏi rõ mốc đối soát và hoàn tài sản bảo đảm ghi trên biên nhận. Giữ ảnh và biên bản đến khi hai bên chốt các khoản của chuyến thuê.</p>`,
    related: ['goi-thue-xe-tet-7-ngay-hay-10-ngay', 'thue-xe-tet-ha-noi-di-tinh-can-bao-truoc-gi'], audience: 'customer',
  },
  {
    title: 'Thuê xe Tết Hà Nội đi tỉnh cần báo trước gì?', slug: 'thue-xe-tet-ha-noi-di-tinh-can-bao-truoc-gi', publishedAt: '2026-11-10T17:10:00+07:00',
    excerpt: 'Thông tin tuyến, km, người lái, VETC, sạc/nhiên liệu và cứu hộ cần báo khi thuê xe Tết từ Hà Nội đi tỉnh.',
    bodyHtml: `<p>Khi thuê xe Tết từ Hà Nội đi tỉnh, hãy gửi cho Car Match <strong>điểm đến, giờ đi và về, tổng km dự kiến, số người lái và những đoạn đường đặc biệt</strong>. Nếu hành trình có phà, đèo hoặc đường vào nhà khó quay đầu, nói rõ để đội ngũ kiểm tra phương án trước khi báo giá.</p>
      <h2>Mẫu tin nhắn hỏi xe đi tỉnh</h2>
      <blockquote>Nhà mình 5 người, nhận xe sáng 05/02 tại Times City, trả chiều 09/02. Đi Ninh Bình, có ghé thêm một điểm trên đường về và có hai người thay nhau lái. Nhờ Car Match xác nhận xe nào phù hợp, km bao gồm, phí đi quá km và chỗ nhận trả.</blockquote>
      <p>Thêm kích thước vali, giờ phải có mặt và số km dự kiến cho <strong>cả hành trình</strong>. Có thể dùng <a href="/lap-ke-hoach-chuyen-di">công cụ lập chuyến đi</a> để tính quãng đường, rồi cộng các chặng ngắn trong tỉnh và đường vòng có thể phát sinh.</p>
      <h2>Đối chiếu km và chi phí theo mẫu xe</h2>
      <p>Trang <a href="/xe/mitsubishi-xpander-2023">Mitsubishi Xpander 2023</a> hiện niêm yết 300 km/ngày và 3.000đ/km vượt. <a href="/xe/kia-carnival">Kia Carnival</a> niêm yết 250 km/ngày và 5.000đ/km vượt. Đây là ví dụ đọc mục giới hạn và phụ phí. Với lịch Tết, hãy xin xác nhận <strong>tổng km được bao gồm cho cả kỳ</strong> và hỏi cách ghi nhận VETC, xăng hoặc pin trong báo giá của đúng xe.</p>
      <h2>Nếu đổi tuyến trong chuyến</h2>
      <p>Khi thêm tỉnh, chuyển sang tuyến có phà hoặc dự kiến trả muộn, gọi hoặc nhắn Car Match trước khi đổi kế hoạch. Gửi lại điểm đến, thời gian về và tình trạng xe để đội ngũ kiểm tra điều kiện sử dụng, chi phí phát sinh và lịch giao kế tiếp. Lưu đầu mối hỗ trợ trong xác nhận thuê để dùng khi cần.</p>`,
    related: ['thue-xe-dien-di-tet-co-phu-hop-khong', 'thue-xe-tu-lai-tet-2027-nen-dat-truoc-bao-lau'], audience: 'customer',
  },
];

export function createTet2027Posts(config) {
  return [...ownerPosts, ...customerPosts].map((item) => createTetPost(item, config));
}
