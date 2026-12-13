const slug = 'nhan-xe-tu-lai-noi-bai-tra-trong-ha-noi';
const quoteUrl = '/giao-nhan-xe-tu-lai-ha-noi?hub=noi-bai&direction=pickup&point=trung-lan';

export function airportHandoverPost(siteUrl) {
  return {
    _id: 'static-airport-handover',
    slug: { current: slug },
    canonicalUrl: siteUrl + '/blog/' + slug,
    title: 'Nhận xe tự lái ở Nội Bài, trả trong Hà Nội thế nào?',
    seoTitle: 'Nhận xe tự lái Nội Bài, trả ở Hà Nội | Phí một chiều',
    seoDescription: 'Cách đặt xe tự lái giao ở Nội Bài rồi tự trả tại Cầu Giấy, Times City hoặc điểm hẹn khác. So phí một chiều, hai chiều và cách hẹn khi bay trễ.',
    excerpt: 'Ba ví dụ tính phí và cách chốt điểm bàn giao khi giờ hạ cánh khác giờ bạn có thể nhận xe.',
    author: 'Car Match',
    publishedAt: '2026-12-12T00:00:00+07:00',
    updatedAt: '2026-12-12T00:00:00+07:00',
    categories: ['Kinh nghiệm thuê xe'],
    ctaEnabled: true,
    ctaTitle: 'Bạn muốn tự trả xe ở đâu?',
    ctaDescription: 'Lịch mẫu chọn giao ở Nội Bài và tự trả tại Cầu Giấy. Bạn có thể đổi điểm hẹn và thời gian trước khi chọn xe.',
    ctaPrimaryLabel: 'Chọn lịch và điểm trả xe',
    ctaPrimaryUrl: quoteUrl,
    ctaZaloLabel: 'Hỏi điểm hẹn qua Zalo',
    ctaZaloUrl: 'https://zalo.me/0971163290',
    relatedPostSlugs: ['kinh-nghiem-don-khach-san-bay-noi-bai-t1-t2', 'giao-xe-tu-lai-tan-noi-ha-noi', 'thue-xe-tu-lai-can-giay-to-va-coc-bao-nhieu'],
    relatedDestinationSlugs: ['noi-bai'],
    relatedVehicleLinks: [],
    body: [],
    bodyHtml: `<p>Để nhận xe tự lái tại Nội Bài rồi tự trả ở Cầu Giấy, chọn <strong>Sân bay Nội Bài → Chỉ giao xe → Cầu Giấy</strong>. Phí sân bay dự kiến là <strong>250.000đ cho một chiều</strong>. Bạn tự lái xe từ điểm bàn giao sau khi hai bên kiểm tra và ký biên bản.</p>
      <h2>Tự trả xe ở Hà Nội tiết kiệm bao nhiêu?</h2>
      <p>Ví dụ cùng thuê một xe giá 800.000đ/ngày, nhận lúc 8h và trả 20h cùng ngày thường. Tiền thuê giữ nguyên, chỉ đổi nơi giao nhận.</p>
      <div class="table-wrap"><table><thead><tr><th scope="col">Nhận → Trả</th><th scope="col">Phí giao nhận</th><th scope="col">Tổng dự kiến</th></tr></thead>
      <tbody>
        <tr><th scope="row">Nội Bài → Cầu Giấy</th><td>250.000đ</td><td>1.050.000đ</td></tr>
        <tr><th scope="row">Times City → Nội Bài</th><td>250.000đ</td><td>1.050.000đ</td></tr>
        <tr><th scope="row">Nội Bài → Nội Bài</th><td>500.000đ</td><td>1.300.000đ</td></tr>
      </tbody></table></div>
      <p>Tự trả tại điểm hẹn giúp giảm 250.000đ so với trả ở sân bay. Hãy trừ chi phí đi tiếp từ điểm trả đến nơi ở để biết bạn tiết kiệm thực tế bao nhiêu. Ví dụ chưa gồm xăng, sạc, gửi xe, phí đường hoặc phát sinh theo chuyến.</p>
      <h2>Trả ở điểm hẹn hay nhờ lấy xe tại khách sạn?</h2>
      <p>Car Match có các điểm hẹn ở Cầu Giấy, Times City, Ocean Park và The Manor Central Park. Xem <a href="${quoteUrl}#diem-hen">bản đồ các điểm giao nhận</a> và chốt vị trí cụ thể trước khi đến.</p>
      <p>Nếu khách sạn gần điểm hẹn, bạn có thể trả xe rồi đi bộ hoặc gọi xe về. Nếu cần Car Match nhận lại tận khách sạn, gửi địa chỉ để hỏi phí riêng. Chọn “Hai chiều” ở mục sân bay có nghĩa là cả hai lần bàn giao đều tại Nội Bài.</p>
      <h2>Chuyến bay hạ cánh lúc 9h thì nên hẹn nhận xe lúc nào?</h2>
      <p>Chọn giờ bạn dự kiến có mặt tại điểm bàn giao sau khi đã lấy hành lý. Ví dụ, nếu hạ cánh lúc 9h nhưng dự kiến ra đến nơi lúc 10h, hãy gửi cả hai mốc. Kiểm tra nhà ga trên vé và thống nhất vị trí dừng xe được phép.</p>
      <p>Bạn có thể gửi tin nhắn sau khi đã có lịch bay.</p>
      <blockquote>Chuyến của tôi dự kiến đến Nội Bài lúc 9h ngày 18/12, nhà ga T1. Tôi có hành lý ký gửi, dự kiến nhận xe lúc 10h. Tôi muốn tự trả tại Cầu Giấy lúc 18h ngày 20/12. Nhờ Car Match xác nhận điểm hẹn, tổng phí và cách xử lý nếu chuyến bay trễ.</blockquote>
      <p>Nếu giờ bay thay đổi, báo số hiệu chuyến bay và giờ đến mới ngay khi biết. Chờ xác nhận lại lịch bàn giao, phụ phí chờ nếu có và giờ tính tiền xe. Không mặc định giờ trả cũng lùi theo giờ nhận.</p>
      <h2>Cần kiểm tra gì trước khi lái xe rời sân bay?</h2>
      <ul>
        <li>Chuẩn bị <a href="/blog/thue-xe-tu-lai-can-giay-to-va-coc-bao-nhieu">giấy tờ, cọc và tài sản bảo đảm</a> theo xác nhận của xe đã chọn.</li>
        <li>Đối chiếu biển số, chụp tình trạng xe, đồng hồ km, mức xăng hoặc pin và ghi các điểm cần lưu ý vào biên bản.</li>
        <li>Chốt người nhận lại xe, giờ trả, cách tính km và đối soát phí đường, gửi xe trước khi rời điểm hẹn.</li>
      </ul>
      <p>Nếu bạn chỉ cần di chuyển từ sân bay về nơi ở và không cần dùng xe sau đó, có thể <a href="/xe-san-bay-noi-bai">hỏi giá xe sân bay có tài xế</a>. Mức 250.000đ ở trên là phí giao ô tô tự lái.</p>`,
  };
}
