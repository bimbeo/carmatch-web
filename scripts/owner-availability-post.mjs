import income from '../src/data/ownerIncome.json' with { type: 'json' };

export function ownerAvailabilityPost(siteUrl) {
  const slug = income.guide.split('/').pop();
  const publishedAt = '2026-12-13T22:00:00+07:00';
  return {
    _id: 'static-' + slug,
    slug: { current: slug },
    canonicalUrl: siteUrl + income.guide,
    title: 'Gửi xe nhàn rỗi cho thuê quanh năm, làm sao giữ xe dùng cuối tuần?',
    seoTitle: 'Gửi xe nhàn rỗi cho thuê theo lịch rảnh tại Hà Nội',
    seoDescription: 'Cách mở lịch cho thuê ô tô cá nhân mà vẫn giữ xe cuối tuần. Xem lịch mẫu 12 ngày, chi phí cho 8 ngày thuê và cách đối chiếu khi nhận lại xe.',
    excerpt: 'Bạn có thể dành thứ Hai đến thứ Tư cho khách thuê, giữ cuối tuần cho gia đình và chừa thời gian kiểm tra xe. Lịch mẫu dưới đây giúp bạn tính xem cách này có đủ bù chi phí.',
    author: 'Car Match', categories: ['Hợp tác chủ xe'], publishedAt, updatedAt: publishedAt,
    ctaEnabled: true, ctaPrimaryLabel: 'Đăng ký hợp tác chủ xe', ctaPrimaryUrl: '/hop-tac#dang-ky',
    ctaTitle: 'Bạn có thể giao xe những ngày nào?',
    ctaDescription: 'Gửi mẫu xe, khu vực đỗ, ngày rảnh và giờ bạn cần nhận lại. Car Match sẽ trao đổi lịch khai thác và cách đối soát trước khi hai bên quyết định.',
    ctaZaloUrl: 'https://zalo.me/0971163290', ctaZaloLabel: 'Hỏi về hợp tác',
    relatedPostSlugs: ['phat-nguoi-vetc-hu-hong-xe-hop-tac-xu-ly-the-nao'],
    relatedDestinationSlugs: [], relatedVehicleLinks: [], body: [],
    bodyHtml: `<p><strong>Nếu thứ Bảy nào bạn cũng cần xe, hãy chọn ủy thác theo lịch rảnh và thống nhất giờ nhận lại trước khi mở lịch.</strong> Đừng đợi khách đặt xong mới báo ngày bạn cần dùng. Nếu có thể giao xe liên tục vài tháng, hãy hỏi thêm phương án theo tháng và điều kiện lấy lại xe giữa kỳ.</p>

      <h2>Xe rảnh 3 ngày mỗi tuần thì mở lịch thế nào?</h2>
      <p>Giả sử xe đỗ ở Cầu Giấy. Sáng thứ Hai bạn đưa con đi học xong mới giao được xe, tối thứ Tư cần nhận lại để sáng hôm sau đi làm. Hãy báo cả hai mốc giờ. Chỉ ghi “rảnh đầu tuần” dễ dẫn tới một chuyến trả xe muộn hơn giờ bạn cần.</p>
      <table><thead><tr><th>Khung giờ mẫu</th><th>Việc cần thống nhất</th></tr></thead><tbody>
        <tr><td>Thứ Hai, từ 9h</td><td>Hẹn nơi được phép dừng, người giữ chìa khóa và thời gian cùng kiểm tra xe.</td></tr>
        <tr><td>Đến 18h thứ Tư</td><td>Chốt giờ chủ xe nhận lại, địa điểm và ai báo nếu khách muốn gia hạn.</td></tr>
        <tr><td>Thứ Năm đến Chủ nhật</td><td>Giữ xe cho gia đình. Kiểm tra xác nhận đã khóa lịch trước khi lên kế hoạch cá nhân.</td></tr>
      </tbody></table>
      <p>Lặp lại trong bốn tuần sẽ có 12 ngày có thể giao xe. Nếu một tuần bạn phải đưa xe đi bảo dưỡng vào thứ Hai, hãy sửa lịch trước khi nhận chuyến. Số ngày tính tiền còn tùy giờ nhận trả và cách quy đổi trong thỏa thuận.</p>
      <blockquote>Xe VF5 ở Cầu Giấy, có thể giao từ 9h thứ Hai, cần nhận lại trước 18h thứ Tư. Tôi giữ xe từ thứ Năm đến hết Chủ nhật. Nhờ Car Match xác nhận thời hạn báo thay đổi và cách xử lý khi khách xin trả muộn.</blockquote>

      <h2>Mở 12 ngày, có khách 8 ngày thì chủ xe nhận bao nhiêu?</h2>
      <p>Thử một VF5 với giá giả định 800.000đ/ngày, chủ xe nhận 75% và chịu 100.000đ chi phí vận hành mỗi ngày thuê. Mỗi ngày có khách còn 500.000đ để bù các khoản cố định. Bốn ngày trống không tạo doanh thu.</p>
      <ul>
        <li>Phần chủ xe nhận trong 8 ngày là 8 × 800.000đ × 75% = 4.800.000đ.</li>
        <li>Trừ 800.000đ chi theo ngày và 2.500.000đ chi cố định, còn 1.500.000đ tiền mặt nếu không vay.</li>
        <li>Giả sử xe giảm giá trị 18 triệu đồng trong 12 tháng, khấu hao bình quân là 1.500.000đ/tháng. Kết quả trước thuế khi tính cả khoản này là 0đ.</li>
      </ul>
      <p>Ở mức chi trên, 5 ngày có khách đủ bù chi tiền mặt. Để bù cả khấu hao cần 8 ngày. Nếu chỉ mở được 6 ngày thì ngay cả khi có khách cả 6 ngày, bạn vẫn thiếu 1 triệu đồng so với mốc thứ hai.</p>
      <p>Đây là phép tính minh họa. Tỷ lệ chia, giá và số ngày có khách cần đối chiếu riêng. Khoản vệ sinh 100.000đ cho một chuyến hai ngày chỉ tương ứng 50.000đ/ngày nếu bạn là người chi. Tránh cộng lại phí đã được trừ khi chia doanh thu.</p>
      <p><a href="/hop-tac#thu-nhap">Tính lại điểm hòa vốn với lịch rảnh, khoản vay và chi phí của bạn</a></p>

      <h2>Trước khi bàn giao, cần xác nhận những gì?</h2>
      <ol>
        <li><strong>Quyền sử dụng xe.</strong> Ghi ngày giữ xe, thời hạn báo trước, cách xác nhận đổi lịch và đầu mối xử lý nếu trùng chuyến. Đọc <a href="/blog/hop-dong-hop-tac-cho-thue-xe-can-dieu-khoan-gi">các điều khoản cần thống nhất trong hợp đồng hợp tác</a>.</li>
        <li><strong>Tình trạng xe.</strong> Cùng ghi số km, mức xăng hoặc pin, phụ kiện, số chìa khóa và ảnh vết xước. Dùng <a href="/tai-lieu/checklist-ban-giao-xe-15-diem.html">danh sách 15 điểm cần kiểm tra</a> để tránh bỏ sót.</li>
        <li><strong>Tiền và chứng từ.</strong> Hỏi tỷ lệ chia tính trên giá nào, ai chịu giao nhận và vệ sinh, kỳ chuyển tiền, cách kiểm tra phí ETC, tiền sạc và các khoản còn chờ.</li>
      </ol>

      <h2>Nếu cần lấy xe sớm hoặc khách xin thêm ngày thì sao?</h2>
      <p>Với ngày chưa có chuyến, đề nghị cập nhật lịch và giữ lại xác nhận. Nếu đã có khách, gửi mã chuyến cùng giờ bạn cần xe cho đầu mối phụ trách. Hai bên đối chiếu điều kiện đổi lịch trước khi chốt phương án. Chỉ sắp xếp chuyến riêng khi giờ trả đã được xác nhận lại.</p>
      <p>Khi nhận lại, so đồng hồ và ảnh theo cùng góc lúc giao. Chẳng hạn, số km tăng từ 24.150 lên 24.430 là 280 km. Đối chiếu con số đó với hạn mức đã chốt cho chuyến và lưu mã ảnh của phần cần kiểm tra thêm. Ghi riêng phí qua trạm chưa có chứng từ và ngày hẹn đối soát vào <a href="/tai-lieu/mau-bien-ban-ban-giao-oto-tu-lai">mẫu biên bản nhận trả xe</a>.</p>
      <p>Nếu lịch xe thay đổi từng tuần, chọn “Lịch thay đổi theo tuần” khi <a href="/hop-tac#dang-ky">gửi lịch rảnh cho Car Match</a>. Ghi cụ thể ngày cần giữ trong phần ghi chú để tránh hiểu nhầm với ngày cho thuê.</p>`,
  };
}
