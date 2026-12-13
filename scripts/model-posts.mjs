import { rentalPosts } from './family-posts.mjs';

const reviewedAt = '2026-12-13T11:45:00+07:00';

const articles = [
  {
    slug: 'xpander-cho-duoc-bao-nhieu-vali',
    title: 'Xpander chở được bao nhiêu vali khi đi 5, 6 hoặc 7 người?',
    seoTitle: 'Cốp Xpander để được mấy vali khi đi 5–7 người?',
    seoDescription: 'Tính diện tích cần cho hai vali, xem cách bố trí ghế Xpander khi đi 5–7 người và so tiền thuê với Carnival cho lịch đón sân bay.',
    excerpt: 'Đi 5 người có thể gập cả hàng cuối. Đi đủ 7 người phải giữ cả hai ghế, nên kiểm tra phần cốp còn lại trước khi mang hai vali lớn.',
    relatedPostSlugs: ['thue-xe-7-cho-di-du-7-nguoi-va-hanh-ly', 'carnival-di-6-nguoi-va-vali', 'limo-green-cho-duoc-bao-nhieu-vali'],
    ctaTitle: 'Cần đón người thân ở Nội Bài?',
    ctaDescription: 'Gửi số người gồm cả lái xe, số kiện và kích thước vali lớn nhất để hỏi cách xếp đồ trên xe còn lịch.',
    bodyHtml: `<p><strong>Hai vali lớn có vừa khi dựng hàng thứ ba?</strong> Với <a href="/xe/mitsubishi-xpander-2023">Xpander 2023</a>, Car Match chưa có số đo cốp khi dựng đủ ghế để xác nhận. Bạn có thể đo hành lý trước, rồi xin ảnh cốp có thước đo theo đúng cách xếp ghế dưới đây.</p>
      <h2>Ai sẽ ngồi ở hàng ghế cuối?</h2>
      <p>Nhớ tính cả người lái. Nếu bạn đi cùng một người nhà để đón bốn khách, chiều về có sáu người. Lúc đó bạn chỉ còn một ghế trống ở hàng cuối.</p>
      <div class="table-wrap"><table><thead><tr><th scope="col">Số người</th><th scope="col">Cách xếp ghế</th><th scope="col">Chỗ cần đo</th></tr></thead><tbody>
      <tr><th scope="row">5</th><td>Hai người trước, ba người ở giữa, gập cả hàng ba</td><td>Từ cửa cốp đến lưng hàng hai</td></tr>
      <tr><th scope="row">6</th><td>Giữ một ghế hàng ba, gập nửa còn lại</td><td>Bề ngang phần đã gập và chiều sâu cạnh ghế đang dùng</td></tr>
      <tr><th scope="row">7</th><td>Dựng đủ ghế</td><td>Khoảng từ lưng hàng ba tới cửa cốp khi đóng</td></tr>
      </tbody></table></div>
      <p><a href="https://www.mitsubishi-motors.com.vn/tin-tuc-mitsubishi-xpander-co-may-cho-danh-gia-khong-gian-thuc-te-cho-gia-dinh-4-7-nguoi-n154584-html">Mitsubishi mô tả hàng ghế ba gập độc lập</a>. Nếu hàng giữa có ghế trẻ em, hãy tính lại số chỗ thực sự dùng được trước khi quyết định gập ghế.</p>
      {{rear}}
      <h2>Hai vali cỡ lớn cần sàn rộng bao nhiêu?</h2>
      <p>Giả sử mỗi vali dài 75 cm, rộng 50 cm và dày 30 cm. Đặt nằm cạnh nhau cần mặt sàn rộng 100 cm, sâu 75 cm và khoảng cao 30 cm. Xoay ngang cả hai sẽ cần rộng 150 cm, sâu 50 cm. Đây là kích thước của hai kiện đồ.</p>
      <p>Hãy đo cả bánh xe, túi ngoài và phần tay cầm nhô ra. Khi hỏi ảnh cốp, cần thấy đoạn hẹp giữa hai hốc bánh và mép cửa phía trên. Một chiếc vali có thể lọt cửa nhưng vướng lưng ghế khi đóng cốp.</p>
      <h2>Nên đổi xe hay đổi cách mang đồ?</h2>
      <p>Nếu chỉ vướng chiếc túi cuối cùng, thử chuyển đồ nhẹ sang túi mềm. Nếu cả bảy người đều có vali cứng, hãy so <a href="/thue-xe-7-cho-tu-lai-ha-noi">các xe 7 chỗ cùng lịch</a> và hỏi ảnh xếp thử. Với nhiều kiện quá khổ, tính thêm phương án chở hành lý riêng.</p>
      <blockquote>Nhà tôi đi sáu người tính cả lái xe, có hai vali 75 × 50 × 30 cm và một túi mềm. Cho tôi xin ảnh cốp khi còn một người ngồi hàng cuối và số đo phần sàn cạnh ghế đó.</blockquote>`,
  },
  {
    slug: 'toyota-raize-di-tinh-4-nguoi',
    title: 'Toyota Raize đi Ninh Bình 4 người có đủ chỗ cho hai vali?',
    seoTitle: 'Toyota Raize đi tỉnh 4 người | Hành lý và chi phí',
    seoDescription: 'Bốn người thuê Raize đi Ninh Bình một ngày. Kiểm tra chỗ để hai vali khi giữ ghế sau, tính km đi vòng và so chi phí với Xpander.',
    excerpt: 'Raize đáng cân nhắc cho bốn người đi trong ngày với hai vali nhỏ. Nếu có thêm xe đẩy, hãy đo cả khi gấp xe rồi mới chọn.',
    relatedPostSlugs: ['chi-phi-thue-xe-tu-lai-di-ninh-binh', 'di-ninh-binh-bang-xe-tu-lai-co-nen-khong', 'thue-xe-gam-cao-tu-lai-di-tinh'],
    ctaTitle: 'Bạn định ghé thêm điểm nào ở Ninh Bình?',
    ctaDescription: 'So Raize với Xpander cùng giờ nhận trả. Nếu còn phân vân về chỗ để đồ, gửi kích thước từng kiện cho Car Match.',
    bodyHtml: `<p>Với hai người ngồi trước và hai người ngồi sau, hãy thử xếp đồ khi <strong>giữ nguyên hàng ghế sau</strong>. Nếu mỗi người mang một balô ngoài hai vali, chính bốn chiếc balô có thể làm thay đổi lựa chọn.</p>
      <h2>Hai vali nhỏ chiếm bao nhiêu chỗ?</h2>
      <p><a href="https://www.toyota.com.vn/PDFs/D80F9D8525C051816C53AB67C21F7A17.pdf#page=6">Toyota công bố khoang hành lý Raize 369 lít</a>. Để biết hai vali cứng có vừa, cần đối chiếu cả hình dạng khoang. Hai vali 55 × 35 × 23 cm đặt nằm cạnh nhau cần chỗ rộng 70 cm, sâu 55 cm và cao 23 cm.</p>
      <p>Trước khi đặt <a href="/xe/toyota-raize-2022">Raize 2022</a>, gửi ba số đo kèm ảnh xe đẩy nếu có. Hỏi bề rộng giữa hai hốc bánh, chiều sâu ở tầm mặt vali và chỗ trống dưới tấm che. Nếu phải gập ghế, kiểm tra hai người phía sau còn ngồi được thế nào.</p>
      <h2>Đi Tràng An rồi về Hà Nội có vượt km?</h2>
      <p>Giả sử nhận lúc 8h, trả 20h, chạy 190 km cả đi và về, thêm 40 km ghé Tam Cốc. Tổng 230 km còn dư 20 km trong định mức 250 km của một ngày thuê. Nếu đón thêm bạn và đi vòng 35 km, tổng thành 265 km. Phần vượt 15 km × 3.000đ là <strong>45.000đ</strong>.</p>
      <p>Với giá cơ bản 900.000đ, tiền thuê và km vượt ở phương án thứ hai là 945.000đ. Mỗi người góp 236.250đ nếu chia bốn, chưa tính xăng, cầu đường, đỗ xe và giao nhận. Xem <a href="/blog/chi-phi-thue-xe-tu-lai-di-ninh-binh">dự toán cả chuyến Ninh Bình</a> để bổ sung các khoản này.</p>
      <h2>Khi nào nên chuyển sang Xpander?</h2>
      <p>Với cùng lịch một ngày thường, Xpander ở mức cơ bản 1.000.000đ, gồm 300 km. Ở mốc 265 km, tiền thuê và phí vượt của hai xe chỉ còn chênh 55.000đ. Nếu cần thêm khoảng trống cho hành lý, hãy so <a href="/blog/xpander-cho-duoc-bao-nhieu-vali">cách xếp vali trên Xpander</a> trước khi chọn theo giá.</p>`,
  },
  {
    slug: 'thue-hyundai-creta-cuoi-tuan-di-tinh',
    title: 'Thuê Hyundai Creta đi Tam Đảo cuối tuần hết bao nhiêu tiền xăng?',
    seoTitle: 'Thuê Hyundai Creta đi tỉnh cuối tuần từ Hà Nội',
    seoDescription: 'Tính tiền xăng Creta cho 180 km đi Tam Đảo, so hai mức tiêu thụ và kiểm tra chỗ để đồ cho 4 người. Xem giá theo giờ nhận trả.',
    excerpt: 'Với 180 km và giá xăng giả định 22.000đ/lít, mỗi 1 lít/100 km tăng thêm làm ngân sách chuyến đi tăng 39.600đ.',
    relatedPostSlugs: ['chi-phi-thue-xe-tu-lai-di-tam-dao', 'lich-trinh-tam-dao-2-ngay-1-dem', 'mazda-3-hay-hyundai-creta-di-tinh'],
    ctaTitle: 'Đã có giờ nhận phòng và trả phòng?',
    ctaDescription: 'Chọn hai ngày cuối tuần để kiểm tra giá. Nếu Creta tạm dừng nhận lịch, bạn có thể chọn Raize hoặc Mazda 3 ngay trong bảng.',
    bodyHtml: `<p><a href="/xe/hyundai-creta-2025">Hyundai Creta 2025</a> là một lựa chọn cho bốn người nghỉ một đêm ở Tam Đảo, nhất là khi cả nhóm mang túi mềm và muốn ngồi cao. Trước khi chọn xe, hỏi nơi ở về đường vào, sân quay đầu và chỗ đỗ qua đêm.</p>
      <h2>Nên để riêng bao nhiêu tiền xăng?</h2>
      <p>Thử lịch nhận 8h thứ Bảy, trả 20h Chủ nhật. Lấy 160 km khứ hồi làm ví dụ, cộng 20 km đi ăn và ghé các điểm gần nơi nghỉ. Với tổng 180 km, nhân mức tiêu thụ cho 100 km với 1,8 rồi nhân giá xăng.</p>
      <div class="table-wrap"><table><thead><tr><th scope="col">Mức giả định</th><th scope="col">Lượng xăng</th><th scope="col">Với 22.000đ/lít</th></tr></thead><tbody>
      <tr><th scope="row">8 lít/100 km</th><td>14,4 lít</td><td>316.800đ</td></tr>
      <tr><th scope="row">10 lít/100 km</th><td>18 lít</td><td>396.000đ</td></tr></tbody></table></div>
      <p>Hai mức này dùng để dự trù. Tốc độ di chuyển, tải và thời gian chờ có thể làm lượng xăng thực tế thay đổi. Nếu nơi nghỉ cách trung tâm 5 km và bạn đi ăn hai lượt khứ hồi, riêng việc đó đã dùng hết 20 km dự phòng.</p>
      <h2>Hai ngày cuối tuần cần cộng những khoản nào?</h2>
      <p>Nếu lịch bạn chọn báo 2.000.000đ tiền thuê, cộng xăng thành khoảng 2.316.800–2.396.000đ. Chia bốn được 579.200–599.000đ/người. Cộng riêng phí giao nhận, đường và bãi đỗ. <a href="/blog/chi-phi-thue-xe-tu-lai-di-tam-dao">Bảng chi phí Tam Đảo</a> có ví dụ từng khoản.</p>
      {{creta}}
      <h2>Bốn người mang hành lý gì?</h2>
      <p>Nếu mang xe đẩy hoặc thùng giữ lạnh, đo món cứng nhất khi đóng gọn và xin ảnh khoang đồ lúc dựng ghế sau. Để riêng áo khoác và túi dùng trong ngày để đến điểm dừng đầu tiên khỏi phải dỡ toàn bộ đồ.</p>
      <p>Khi Creta chưa nhận lịch trực tuyến, <a href="/blog/thue-xe-gam-cao-tu-lai-di-tinh">so các xe gầm cao khác</a> theo chỗ ngồi, lịch và chi phí thực tế.</p>`,
  },
  {
    slug: 'mazda-3-thue-di-cong-tac-ha-noi',
    title: 'Thuê Mazda 3 đi công tác hai ngày ở Hà Nội, nên nhận xe ở đâu?',
    seoTitle: 'Thuê Mazda 3 đi công tác Hà Nội trong 2 ngày',
    seoDescription: 'So chi phí tự nhận Mazda 3 và giao xe một chiều cho hai người đi công tác. Tính tiền thuê, xăng, bãi đỗ và chuẩn bị thông tin hóa đơn.',
    excerpt: 'Nếu cuộc hẹn đầu ở gần điểm nhận xe, tự lấy xe giúp tiết kiệm phí giao. Khi cuộc họp cuối ở xa, có thể hẹn Car Match đến nhận lại xe.',
    relatedPostSlugs: ['thue-xe-thang-cho-nhan-vien-di-cong-tac', 'mazda-3-hay-hyundai-creta-di-tinh', 'chon-xe-tu-lai-de-do-ham-chung-cu'],
    ctaTitle: 'Cần báo giá gửi công ty?',
    ctaDescription: 'Gửi hai địa chỉ, giờ hẹn đầu và cuối, thông tin xuất hóa đơn và yêu cầu hợp đồng mẫu nếu có.',
    bodyHtml: `<p>Hai người cùng đi gặp khách, mỗi người một vali nhỏ và một túi máy tính, có thể bắt đầu với <a href="/xe/mazda-3-2018">Mazda 3 tự động đời 2018</a>. Nếu mang thêm mẫu hàng, đo thùng lớn nhất trước. Miệng cốp sedan là phần cần kiểm tra đầu tiên.</p>
      <h2>Nhận ở Cầu Giấy hay giao tới khách sạn?</h2>
      <p>Ví dụ sáng thứ Ba có cuộc hẹn tại Cầu Giấy, chiều thứ Tư kết thúc ở Hai Bà Trưng. Hãy so tiền và thời gian quay lại điểm trả xe với phí nhờ Car Match đến nhận tại điểm cuối.</p>
      <ul><li><strong>Tự nhận và trả.</strong> Hợp khi ở cùng một khách sạn hai đêm, có chỗ gửi xe và tiện quay lại điểm hẹn.</li>
      <li><strong>Chỉ giao.</strong> Hợp khi cần xếp hàng mẫu từ khách sạn trước buổi họp đầu.</li>
      <li><strong>Chỉ nhận lại.</strong> Hợp khi hai người tách lịch sau cuộc họp cuối. Chốt người bàn giao, số điện thoại và vị trí được phép dừng.</li></ul>
      <p>Với điểm trong vùng phục vụ nội thành, phí dự kiến 100.000đ mỗi chiều. Kiểm tra lại <a href="/giao-nhan-xe-tu-lai-ha-noi">phí tại địa chỉ của bạn</a> khi chọn lịch. Lịch giao tại nhà và lịch ở sân bay có mức phí riêng.</p>
      <h2>Mẫu dự toán gửi bộ phận hành chính</h2>
      <p>Giả sử tự nhận lúc 8h, trả 20h hôm sau, đơn giá cơ bản 800.000đ/ngày. Hai ngày thuê 1.600.000đ. Với 160 km, tạm tính 7,5 lít/100 km và 22.000đ/lít, tiền xăng là 264.000đ.</p>
      <p>Cộng 100.000đ nhận lại xe một chiều và 120.000đ dự trù gửi xe, tổng là <strong>2.084.000đ</strong> trước phí đường nếu có. Tách cọc giữ lịch đã trả khỏi phần thanh toán còn lại để tránh đưa cọc vào chi phí hai lần.</p>
      {{mazda}}
      <h2>Trước khi chốt lịch với công ty</h2>
      <p>Hỏi khách sạn cả giá gửi qua đêm lẫn phí ra vào nhiều lần. Nếu cần đỗ ở tòa nhà đối tác, xin lối vào hầm và thủ tục đăng ký biển số. Với thùng mẫu, gửi kích thước cả bao bì để kiểm tra khả năng đưa qua miệng cốp.</p>
      <p>Car Match có thể xuất hóa đơn công ty và gửi hợp đồng mẫu theo yêu cầu. Chuẩn bị tên pháp nhân, mã số thuế, địa chỉ và email nhận hóa đơn. Hỏi rõ khoản nào nằm trong báo giá, khoản nào người đi công tác tự lấy chứng từ.</p>`,
  },
  {
    slug: 'thue-vinfast-fadil-di-pho-ha-noi',
    title: 'Thuê VinFast Fadil đi phố Hà Nội một ngày cần bao nhiêu tiền?',
    seoTitle: 'Thuê VinFast Fadil đi phố Hà Nội | Xăng và chỗ đỗ',
    seoDescription: 'Ước tính tiền thuê Fadil 2021, xăng và gửi xe cho 60 km trong phố. Xem cách kiểm tra ô đỗ, cửa hậu và hành lý trước khi đặt.',
    excerpt: 'Một ngày đi 60 km với Fadil có thể tốn 705.600đ tiền thuê và xăng theo ví dụ dưới đây. Ba lần gửi xe tính riêng có thể làm thay đổi lựa chọn.',
    relatedPostSlugs: ['chon-xe-tu-lai-de-do-ham-chung-cu', 'fadil-hay-vf3-phu-hop-di-pho', 'thue-xe-tu-lai-trong-ngay-ha-noi'],
    ctaTitle: 'Bạn sẽ dừng ở mấy điểm trong ngày?',
    ctaDescription: 'Chọn giờ lấy và trả Fadil. Nếu phải vào ngõ hẹp hoặc mang đồ lớn, gửi kích thước ô đỗ và hành lý để hỏi trước.',
    bodyHtml: `<p><a href="/xe/vinfast-fadil-2021">Fadil 2021</a> là xe xăng số tự động, tiện cho hai người đi nhiều điểm trong phố và mang theo vài túi nhỏ. Nếu chỉ ghé một địa chỉ có bãi đỗ tính theo giờ, hãy cộng tiền gửi cả buổi trước khi quyết định thuê.</p>
      <h2>Đi 60 km qua ba điểm hẹn</h2>
      <p>Giả sử nhận xe 8h, trả 20h tại điểm miễn phí. Giá cơ bản một ngày là 600.000đ. Với mức tiêu thụ giả định 8 lít/100 km và xăng 22.000đ/lít, bạn dùng khoảng 4,8 lít, tương đương 105.600đ.</p>
      <p>Ba lượt gửi xe tạm tính 30.000đ/lượt nâng tổng lên <strong>795.600đ</strong>. Nếu giá thuê theo lịch khác 600.000đ, thay riêng dòng tiền thuê. Nếu xong trước buổi chiều, thử <a href="/blog/thue-xe-tu-lai-nua-ngay-ha-noi">đổi giờ để kiểm tra giá nửa ngày</a>.</p>
      <h2>Ô đỗ rộng 2,1 m có đủ mở cửa?</h2>
      <p>Theo <a href="https://reserve.vinfastauto.com/on/demandware.static/-/Sites-app_vinfast_vn-Library/vi_VN/dw87203d68/Document/Brochure_Fadil_VI_22.10.21_Final.pdf#page=1">thông số Fadil của VinFast</a>, xe rộng 1.632 mm, dài 3.676 mm. Trong ô rộng 210 cm, tính theo thân xe còn tổng cộng 46,8 cm hai bên. Nếu đỗ chính giữa, mỗi bên chỉ còn 23,4 cm trước khi tính gương, cột và khoảng mở cửa.</p>
      <p><a href="/blog/chon-xe-tu-lai-de-do-ham-chung-cu">Nhập kích thước ô đỗ thực tế</a>. Nếu phải lùi sát tường, thử lấy đồ ra trước khi đỗ để còn khoảng mở cửa hậu.</p>
      {{fadil}}
      <h2>Fadil chở được mấy người khi có đồ?</h2>
      <p>VinFast công bố 5 chỗ, còn danh mục chiếc Fadil 2021 tại Car Match đang ghi 4. Nếu đi 5 người, hãy xác nhận đăng ký xe trước khi đặt hoặc chọn một <a href="/thue-xe-5-cho-tu-lai-ha-noi">xe đã xác nhận đủ 5 chỗ</a>. Khi có xe đẩy hoặc nhiều túi mua sắm, hỏi ảnh cốp lúc giữ nguyên các ghế cần dùng.</p>`,
  },
  {
    slug: 'thue-jaecoo-j7-xang-di-tinh',
    title: 'Thuê Jaecoo J7 đi tỉnh từ Hà Nội có cần sạc trước khi trả?',
    seoTitle: 'Thuê Jaecoo J7 bản xăng đi tỉnh | Giá và km vượt',
    seoDescription: 'J7 2025 cho thuê tại Car Match là bản xăng. Xem cách đối chiếu nhiên liệu khi trả xe và dự toán tiền thuê, xăng, phí vượt cho 340 km.',
    excerpt: 'J7 2025 của Car Match dùng xăng, không cần sạc. Lúc nhận xe, hãy ghi mức nhiên liệu và số km để đối chiếu hai khoản riêng khi trả.',
    relatedPostSlugs: ['jaecoo-j7-hay-vf7-di-tinh', 'thue-xe-tu-lai-duoc-di-bao-nhieu-km-moi-ngay', 'bien-ban-ban-giao-xe-thue-can-co-gi'],
    ctaTitle: 'Đã tính cả đường về và quãng đón người?',
    ctaDescription: 'Nhập tổng km để ước tính phần vượt. Hỏi Car Match mức xăng cần trả và định mức trên báo giá của bạn.',
    bodyHtml: `<p><a href="https://omodajaecoo.vn/product/category/jaecoo-j7-1719712978000">Hãng có cả J7 xăng và J7 PHEV</a>. Chiếc <a href="/xe/jaecoo-j7-2025">J7 2025 tại Car Match</a> là xe xăng 5 chỗ, số tự động. Với lịch đi tỉnh, bạn cần tính điểm đổ xăng trên đường về và thời gian bàn giao. Nếu đổi xe, hãy kiểm tra lại phiên bản trên xác nhận mới.</p>
      <h2>Đi 340 km trong ngày, phí vượt tính thế nào?</h2>
      <p>Với lịch tính một ngày, mức cơ bản của J7 là 1.200.000đ, gồm 300 km. Chạy 340 km nghĩa là vượt 40 km. Theo mức 3.000đ/km, khoản này là <strong>120.000đ</strong>. Tiền xe và km vượt là 1.320.000đ.</p>
      <p>Để dự phòng, giả sử xe dùng 8,5 lít/100 km và xăng giá 22.000đ/lít. Cả chuyến dùng khoảng 28,9 lít, tương đương 635.800đ. Tổng mẫu 1.955.800đ chưa gồm đường, đỗ xe và giao tận nơi. Mức tiêu thụ minh họa này không dùng để quyết toán với Car Match.</p>
      <h2>Đổ đầy bình hay trả đúng vạch ban đầu?</h2>
      <ol><li>Khi nhận, chụp cùng lúc số km và đồng hồ xăng. Đối chiếu với biên bản, hỏi cần trả ở mức nào và cách tính nếu thiếu.</li>
      <li>Nếu đồng hồ ban đầu chỉ khoảng ba phần tư bình, ghi rõ thỏa thuận thay vì tự mặc định phải đổ đầy. Hỏi đúng loại xăng theo hướng dẫn của chiếc xe được giao.</li>
      <li>Khi về, giữ hóa đơn đổ xăng và chụp lại đồng hồ ở điểm bàn giao. Tính quãng đường bằng số km lúc trả trừ số lúc nhận.</li></ol>
      <h2>Có nên đổi sang xe điện nếu đi nhiều km?</h2>
      <p>So cả tiền năng lượng và phí vượt. Với lịch 340 km, chênh lệch hạn mức giữa hai xe có thể đáng kể. <a href="/blog/jaecoo-j7-hay-vf7-di-tinh">So J7 với VF 7S</a> nếu có thể ghé trạm sạc đúng lúc nghỉ.</p>`,
  },
  {
    slug: 'thue-vf3-hay-vf5-di-tinh-gan',
    title: 'Thuê VF 3 hay VF 5 đi Sóc Sơn, Ba Vì trong ngày?',
    seoTitle: 'VF 3 hay VF 5 đi tỉnh gần từ Hà Nội trong ngày?',
    seoDescription: 'Chọn VF 3 hoặc VF 5 cho chuyến đi Sóc Sơn, Ba Vì. So tiền thuê, chỗ để đồ và tính mức pin cần bổ sung từ quãng đường thực tế.',
    excerpt: 'Hai người mang balô đi Sóc Sơn có thể chọn VF 3. Nếu cần dùng ghế sau và mang cả thùng đồ picnic, hãy kiểm tra VF 5 trước.',
    relatedPostSlugs: ['chi-phi-thue-xe-tu-lai-di-ba-vi', 'chi-phi-thue-xe-tu-lai-di-soc-son', 'lap-ke-hoach-sac-xe-dien-khi-di-tinh'],
    ctaTitle: 'Đi đâu trong ngày và mang theo những gì?',
    ctaDescription: 'Đổi giờ trả, so tiền thuê hai xe và hỏi mức pin dự kiến khi nhận trước khi chọn điểm sạc.',
    bodyHtml: `<p>Với lịch tự nhận từ 8h đến 20h ngày thường, giá cơ bản của <a href="/xe/vinfast-vf3-2025">VF 3 2025</a> là 600.000đ, còn <a href="/xe/vinfast-vf5-2024">VF 5 2024</a> là 800.000đ. Cả hai cùng có hạn mức 250 km/ngày. Đi ít người, hãy xem khoản chênh 200.000đ có giúp bạn xếp đủ đồ và thuận tiện lên xuống hơn không.</p>
      <h2>Sóc Sơn khoảng 100 km hay Ba Vì khoảng 150 km?</h2>
      <p><strong>Đi Sóc Sơn.</strong> Ví dụ chạy 80 km khứ hồi và 20 km đi ăn, đón bạn. Hai người đi VF 3 có thể dành hàng sau cho hành lý nếu không cần thêm ghế. Nếu chiều về đón thêm hai người, hãy thử xếp đủ đồ với toàn bộ ghế dựng lên. Xem <a href="/blog/chi-phi-thue-xe-tu-lai-di-soc-son">chi phí Sóc Sơn khi cần giao xe một chiều</a>.</p>
      <p><strong>Đi Ba Vì.</strong> Lấy 120 km khứ hồi cộng 30 km ghé thêm làm ví dụ. Nếu mang ghế gấp, thùng lạnh và có người ngồi sau, ưu tiên kiểm tra VF 5. Đo chiều dài ghế sau khi gấp và hỏi ảnh khoang hành lý. Cộng thêm chi phí tại <a href="/blog/chi-phi-thue-xe-tu-lai-di-ba-vi">các điểm dừng ở Ba Vì</a>.</p>
      {{vf}}
      <h2>Ước tính pin mà không cần đoán tầm chạy của xe</h2>
      <p>Ví dụ xe nhận ở mức 80%, bạn muốn về tới điểm trả với 20% pin. Nếu mức hao giả định là 5 điểm phần trăm mỗi 10 km, chạy 100 km sẽ còn khoảng 30%. Với 150 km, mức còn lại chỉ khoảng 5%, thiếu 15 điểm so với mục tiêu. Hãy bố trí điểm sạc từ trước.</p>
      <p>Đây là phép thử cho một xe với số liệu giả định. Khi đổi xe, thay mức hao theo xe đó. Dốc, điều hòa và hành lý có thể khiến kết quả khác đi. Hãy kiểm tra mức pin thực tế sau chặng đầu khi dừng nghỉ.</p>
      <h2>Nếu điểm nghỉ không có trụ sạc?</h2>
      <p>Chọn trước một điểm sạc trên đường đi và một điểm dự phòng trên đường về. Xác nhận khả năng dùng trụ, cách trả phí và <a href="/blog/thue-xe-dien-tra-xe-can-bao-nhieu-pin">mức pin hẹn trả</a>. Nếu phải đổi lịch, so lại <a href="/thue-xe-dien-ha-noi">giá thuê xe điện theo giờ nhận trả</a>.</p>`,
  },
];
const photos = {
  rear: ['2b2d5af0-582b-4cb8-9e0f-708643c51555-5e95c9cb7707e2f1.webp', 803, 512,
    'Góc đuôi xe Mitsubishi Xpander 2023 với cửa hậu đang đóng', 'Khi hỏi về hành lý, xin thêm ảnh mở cốp với đúng số ghế bạn cần dùng. Ảnh Car Match.'],
  creta: ['dc6bbea5-4cad-430b-a4f3-ece0710ef167-f0b031a4201fa8a0.webp', 762, 504,
    'Cửa hậu và thân xe Creta 2025 nhìn từ góc sau', 'Với thùng đồ cứng, hãy kiểm tra chiều rộng ngay mép cửa cốp. Ảnh Car Match.'],
  mazda: ['42e35752-fd5b-4563-b102-7bcf36a4a015-965ba9f8d8df7f04.webp', 960, 1280,
    'Vị trí lái và ghế trước của Mazda 3 2018 số tự động', 'Khoang lái Mazda 3 2018 nhìn từ cửa trước. Ảnh Car Match.'],
  fadil: ['2e34eff0-9c4c-4d22-80dd-509724d7f04c-c327259cb3598128.webp', 1400, 1050,
    'Đuôi xe VinFast Fadil 2021 đỗ cạnh vỉa hè', 'Cần chừa khoảng trống phía sau khi lấy đồ. Ảnh Car Match.'],
  vf: ['5694e25f-5a1c-4082-b6ef-1efc06728729-fe6a0bbb7b153828.webp', 784, 340,
    'Hàng ghế sau của VF 5 2024 nhìn từ phía trước', 'Kiểm tra chỗ ngồi phía sau nếu bạn đón thêm người trên đường về. Ảnh Car Match.'],
};

export function modelPosts(siteUrl, gallery) {
  return rentalPosts(articles, photos, reviewedAt, siteUrl, gallery);
}

// Retire the old availability snapshot only while the CMS still serves that text.
export function refreshJ7Comparison(post) {
  if (post.slug?.current !== 'jaecoo-j7-hay-vf7-di-tinh' ||
      !post.bodyHtml?.includes('J7 tạm ngừng có nên giữ bài so sánh không?')) return post;
  return {
    ...post,
    updatedAt: reviewedAt,
    seoTitle: 'Jaecoo J7 hay VF 7S đi tỉnh? So tiền thuê và km vượt',
    seoDescription: 'So J7 xăng và VF 7S điện cho một ngày đi 290 km. Xem mức chênh phí vượt, tiền năng lượng và lịch thuê tại Hà Nội.',
    excerpt: 'Nếu đi 290 km trong một ngày thuê, J7 còn 10 km trong định mức. VF 7S vượt 40 km, tương đương 160.000đ theo đơn giá tham khảo.',
    ctaPrimaryUrl: '#lich-thue', ctaPrimaryLabel: 'So giá J7 và VF 7S',
    ctaTitle: 'Bạn đi bao nhiêu km mỗi ngày?',
    ctaDescription: 'Chọn giờ nhận trả và so chi phí xăng, sạc, đường và phí vượt km của hai xe.',
    body: [],
    bodyHtml: `<p>Chọn <a href="/xe/jaecoo-j7-2025">Jaecoo J7 xăng</a> nếu đường đi còn thay đổi và khó bố trí chỗ sạc. Nếu có thể sạc lúc nghỉ và muốn đi xe điện, hãy so <a href="/xe/vinfast-vf7s-2025">VF 7S</a> trên cùng lịch. Cả hai xe đều có 5 chỗ.</p>
      <h2>Cùng thuê một ngày, mức vượt km khác nhau thế nào?</h2>
      <div class="table-wrap"><table><thead><tr><th scope="col">Theo danh mục Car Match</th><th scope="col">J7 2025</th><th scope="col">VF 7S</th></tr></thead><tbody>
      <tr><th scope="row">Định mức mỗi ngày</th><td>300 km</td><td>250 km</td></tr>
      <tr><th scope="row">Mỗi km vượt</th><td>3.000đ</td><td>4.000đ</td></tr>
      <tr><th scope="row">Phí vượt nếu đi 290 km</th><td>0đ</td><td>160.000đ</td></tr>
      <tr><th scope="row">Phí vượt nếu đi 340 km</th><td>120.000đ</td><td>360.000đ</td></tr>
      </tbody></table></div>
      <h2>Tiết kiệm bao nhiêu tiền sạc thì bù được phần vượt?</h2>
      <p>Nếu giá thuê hai xe bằng nhau và chạy 290 km, chi phí sạc phải thấp hơn tiền xăng trên 160.000đ thì tổng của VF 7S mới thấp hơn, giả sử các khoản khác bằng nhau. Ví dụ xăng 500.000đ, sạc 250.000đ, phần tiết kiệm sau khi trừ phí vượt là 90.000đ.</p>
      <p>Thử lại theo <a href="/blog/thue-jaecoo-j7-xang-di-tinh">lượng xăng dự tính của J7</a> và <a href="/blog/thue-xe-dien-ai-tra-phi-sac">chi phí sạc bạn thực trả</a>. Nếu hai lịch có tiền thuê khác nhau, cộng cả phần chênh đó trước khi quyết định.</p>
      <h2>Đi nhiều ngày thì sao?</h2>
      <p>Với lịch 2 ngày, ngày đầu chạy 290 km, ngày sau 140 km, tổng là 430 km. Nếu được cộng dồn, cả hai xe đều trong định mức. Nếu tính riêng từng ngày, VF 7S vẫn vượt ở ngày đầu. Hãy xác nhận cách tính trên hợp đồng và <a href="/blog/lap-ke-hoach-sac-xe-dien-khi-di-tinh">lên lịch sạc theo các chặng</a>.</p>`,
  };
}
