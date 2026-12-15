export function garagePost(siteUrl) {
  const slug = 'gara-can-xe-thay-the-cho-khach';
  const publishedAt = '2026-12-14T20:30:00+07:00';
  const planner = '/thue-xe-thay-the-khi-sua-oto-ha-noi#lich-thue';
  return {
    _id: 'static-' + slug,
    slug: { current: slug },
    canonicalUrl: siteUrl + '/blog/' + slug,
    title: 'Gara cần xe thay thế cho khách trong lúc sửa ô tô, nên hỏi gì?',
    seoTitle: 'Xe thay thế cho khách của gara Hà Nội, mẫu hỏi giá và bàn giao',
    seoDescription: 'Mẫu hỏi giá cho cố vấn dịch vụ khi khách cần xe tự lái trong lúc sửa ô tô. Chốt người thuê, bên trả tiền, ngày giao và phương án nếu chậm phụ tùng.',
    excerpt: 'Một mẫu tin nhắn cho cố vấn dịch vụ, kèm cách xử lý khi xưởng trả xe sớm hoặc phải chờ thêm phụ tùng.',
    author: 'Car Match', categories: ['Kinh nghiệm thuê xe'], publishedAt, updatedAt: publishedAt,
    ctaEnabled: true, ctaPrimaryLabel: 'Chọn ngày và so giá xe', ctaPrimaryUrl: planner,
    ctaTitle: 'Khách cần đi lại trong những ngày nào?',
    ctaDescription: 'Chọn khoảng thời gian khách chắc chắn cần xe. Nếu muốn giao tại gara, ghi rõ địa chỉ và vị trí được dừng.',
    ctaZaloUrl: 'https://zalo.me/0971163290', ctaZaloLabel: 'Hỏi Car Match về lịch giao',
    relatedPostSlugs: ['xe-thay-the-khi-bao-duong-xu-ly-the-nao', 'bien-ban-ban-giao-xe-thue-can-co-gi'],
    relatedDestinationSlugs: [], relatedVehicleLinks: [], body: [],
    bodyHtml: `<p>Trước khi hỏi xe thay thế, cố vấn dịch vụ nên chốt với khách ba việc. Ai lái, ai thanh toán và khách cần xe đến lúc nào? Nếu xưởng mới ước tính ngày sửa xong, hãy xin giá cho thời gian chắc chắn cần xe và hỏi riêng cách gia hạn.</p>
      <h2>Mẫu tin nhắn hỏi xe cho khách của gara</h2>
      <blockquote>Gara ở Cầu Giấy cần xe tự lái 5 chỗ cho gia đình 4 người, nhận lúc 9h ngày 12/1, trả lúc 18h ngày 14/1. Khách tự lái và thanh toán. Xin báo tiền thuê, phí giao tại sân trước gara, cọc, hạn mức km và chi phí nếu phải dùng đến 18h ngày 16/1. Khi nào cần báo gia hạn?</blockquote>
      <p>Thay ngày, giờ và địa chỉ bằng lịch thật. Để hỏi giá ban đầu, chỉ cần mô tả nhu cầu. Hãy để người thuê trực tiếp xác nhận hồ sơ với Car Match, tránh gửi ảnh giấy tờ của khách vào nhóm chat của xưởng.</p>
      <p><a href="${planner}">Chọn lịch để so giá xe thay thế tại Hà Nội</a>. Nếu xưởng không có chỗ đỗ, hãy thống nhất điểm giao gần đó trước khi hẹn khách.</p>
      <h2>Ai chịu tiền thuê nếu xe sửa lâu hơn dự kiến?</h2>
      <table><thead><tr><th>Người trả tiền</th><th>Cần thống nhất trước khi đặt</th></tr></thead><tbody>
      <tr><td>Khách tự trả</td><td>Khách duyệt xe, cọc và giờ trả. Gara hẹn giờ báo tiến độ để khách quyết định có thuê thêm.</td></tr>
      <tr><td>Gara hỗ trợ một phần</td><td>Ghi rõ số ngày, hạn mức hỗ trợ và bên chịu phần vượt, kể cả phí giao nhận. Chốt tên người ký và thông tin hóa đơn.</td></tr>
      <tr><td>Khách dự kiến đề nghị bảo hiểm chi trả</td><td>Đợi bên bảo hiểm xác nhận phạm vi và chứng từ. Nếu chưa có xác nhận, hỏi khách có đồng ý tự thanh toán hay không.</td></tr>
      </tbody></table>
      <p>Car Match cung cấp xe thuê có phí. Việc gara giới thiệu xe không đồng nghĩa với việc gara hoặc bảo hiểm đã nhận trả chi phí.</p>
      <h2>Ví dụ khi phụ tùng về chậm hai ngày</h2>
      <p>Với lịch mẫu trên, giả sử xưởng báo lúc 11h ngày 14/1 rằng phải chờ đến chiều 16/1. Cố vấn gọi khách ngay để hỏi có cần đi lại thêm hai ngày hay chỉ cần một chuyến về nhà.</p>
      <ol>
        <li><strong>Nếu cần giữ xe</strong>, người thuê gửi mã đơn và giờ trả mới. Chờ Car Match xác nhận lịch trống, phần tiền thêm và hạn mức km trước khi tiếp tục dùng xe sau giờ hẹn cũ.</li>
        <li><strong>Nếu xe đã có lịch khác</strong>, hỏi giờ đổi xe, nơi đổi và tổng phí. Chụp lại số km, nhiên liệu hoặc pin của từng xe ở thời điểm đổi.</li>
        <li><strong>Nếu sửa xong sớm</strong>, hẹn giờ nghiệm thu trước khi chốt giờ trả xe thuê. Hỏi cách tính tiền trả sớm theo thỏa thuận, tránh hứa hoàn tiền với khách khi chưa có xác nhận.</li>
      </ol>
      <h2>Giao xe tại xưởng cần ghi lại những gì?</h2>
      <p>Chọn một người của gara làm đầu mối chỉ chỗ đỗ. Người thuê và bên giao cùng kiểm tra thân xe, đồng hồ km, mức xăng hoặc pin, chìa khóa và phụ kiện. Tách biên bản xe thuê khỏi phiếu nhận sửa ô tô để không nhầm hiện trạng hai xe.</p>
      <p><a href="/tai-lieu/mau-bien-ban-ban-giao-oto-tu-lai">Tải mẫu biên bản nhận và trả xe</a> hoặc <a href="/thue-xe-tu-lai-theo-tuan-ha-noi">so chi phí thuê một tuần</a> nếu xe phải nằm xưởng dài ngày.</p>`,
  };
}
