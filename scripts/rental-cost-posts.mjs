const publishedAt = '2026-12-12T00:00:00+07:00';
const monthlyPriceUrl = '/thue-xe-thang#monthly-pricing';
const halfDayBookingUrl = '/xe/vinfast-vf3-2025#booking';
const priceGuide = 'thue-xe-tu-lai-ha-noi-gia-bao-nhieu';
const paperworkGuide = 'thue-xe-tu-lai-can-giay-to-va-coc-bao-nhieu';

const vnd = new Intl.NumberFormat('vi-VN');
const money = (amount) => vnd.format(amount) + 'đ';
const monthlyOptions = [
  { vehicle: 'VinFast VF3 2025', rent: 10_000_000, consumption: 13, unitPrice: 4_000 },
  { vehicle: 'VinFast Fadil 2021', rent: 11_000_000, consumption: 6.5, unitPrice: 24_000 },
];
const exampleDistances = [2_000, 4_000];

function monthlyCostRows() {
  return exampleDistances.map((km) => {
    const cells = monthlyOptions.map(({ rent, consumption, unitPrice }) => {
      const energy = km / 100 * consumption * unitPrice;
      return `<td><strong>${money(rent + energy)}</strong><br />${money(rent)} thuê + ${money(energy)} năng lượng</td>`;
    });
    return `<tr><th scope="row">${vnd.format(km)} km</th>${cells.join('')}</tr>`;
  }).join('');
}

export function createRentalCostPosts({ siteUrl, brandSocialImage }) {
  const posts = [
    {
      _id: 'static-monthly-electric-or-petrol',
      slug: { current: 'thue-xe-dien-hay-xe-xang-theo-thang' },
      title: 'Thuê xe điện hay xe xăng theo tháng? So chi phí VF3 và Fadil',
      seoTitle: 'Thuê Xe Điện Hay Xe Xăng Theo Tháng? So Giá VF3 và Fadil',
      seoDescription: 'So tiền thuê và chi phí sạc, xăng của VinFast VF3 và Fadil tại Hà Nội khi chạy 2.000 hoặc 4.000 km/tháng. Xem cách tính và những khoản cần hỏi.',
      excerpt: 'So tiền thuê, sạc và xăng của VinFast VF3 và Fadil khi chạy 2.000 hoặc 4.000 km/tháng ở Hà Nội.',
      categories: ['Thuê xe tháng'],
      ctaTitle: 'Kiểm tra giá thuê xe theo tháng',
      ctaDescription: 'Chọn thời hạn, mẫu xe và km dự kiến để đối chiếu ngân sách theo nhu cầu của bạn.',
      ctaPrimaryLabel: 'Xem bảng giá thuê tháng',
      ctaPrimaryUrl: monthlyPriceUrl,
      relatedVehicleLinks: [
        { url: '/xe/vinfast-vf3-2025', label: 'VinFast VF3 2025' },
        { url: '/xe/vinfast-fadil-2021', label: 'VinFast Fadil 2021' },
      ],
      relatedPostSlugs: ['thue-xe-thang-co-gioi-han-km-khong', 'thue-vf5-theo-ngay-hay-theo-thang'],
      bodyHtml: `<p>Trong ví dụ chạy <strong>2.000 km/tháng tại Hà Nội</strong>, thuê VinFast VF3 và trả tiền sạc dự toán khoảng <strong>11.040.000đ/tháng</strong>. Thuê VinFast Fadil và đổ xăng dự toán <strong>14.120.000đ/tháng</strong>. Nếu khó bố trí chỗ sạc đều đặn, hãy tính cả số lần phải đi vòng và thời gian chờ trước khi chọn xe điện.</p>
        <h2>So chi phí thuê VF3 và Fadil ở 2.000 và 4.000 km</h2>
        <p><a href="${monthlyPriceUrl}">Bảng giá xe tháng của Car Match</a> ngày 12/12/2026 niêm yết VF3 2025 ở mức 10.000.000đ và Fadil 2021 ở mức 11.000.000đ mỗi tháng. Gói tiêu chuẩn tính 4.000 km/xe/tháng.</p>
        <p>Ví dụ giả định sạc có trả phí ở mức 4.000đ/kWh với mức tiêu thụ 13 kWh/100 km. Phương án xe xăng dùng 24.000đ/lít và 6,5 lít/100 km. Bạn có thể thay các số này bằng mức giá và mức tiêu thụ thực tế trên tuyến mình đi.</p>
        <div class="table-wrap"><table><thead><tr><th scope="col">Km/tháng</th><th scope="col">VF3 · xe điện</th><th scope="col">Fadil · xe xăng</th></tr></thead><tbody>${monthlyCostRows()}</tbody></table></div>
        <p>Dự toán trên gồm tiền thuê và năng lượng. Hãy cộng riêng VAT nếu áp dụng, phí giao nhận, bãi đỗ, cầu đường và phí vượt km nếu có. Cả hai mẫu xe niêm yết cọc 15.000.000đ. Dự trù khoản này trong số tiền cần chuẩn bị lúc nhận xe và hỏi điều kiện hoàn cọc trong báo giá.</p>
        <h2>Chạy đều mỗi ngày hay thường xuyên đi tỉnh?</h2>
        <ul>
          <li><strong>Đi làm khoảng 2.000 km/tháng:</strong> Xem có chỗ sạc thuận tiện ở nhà, nơi làm việc hoặc trên tuyến hằng ngày. Nếu gói thuê có hỗ trợ sạc, hỏi trạm được áp dụng và cách tính phí tại trạm khác.</li>
          <li><strong>Chạy khoảng 4.000 km/tháng:</strong> Bạn đã chạm định mức của gói tiêu chuẩn. Tính cả km đi sạc, đón người hoặc đi tỉnh và hỏi trước đơn giá km vượt. Với xe điện, kiểm tra thêm các điểm sạc trên tuyến và điều kiện trả pin.</li>
          <li><strong>Cần chở đủ người và đồ thường xuyên:</strong> So ảnh cốp và số ghế của xe thực tế. Nếu VF3 hoặc Fadil thiếu chỗ, xem thêm xe 5 chỗ trong bảng giá tháng rồi tính lại bằng giá thuê của mẫu đó.</li>
        </ul>
        <h2>Để nhận báo giá sát nhu cầu, cần gửi gì?</h2>
        <p>Gửi tháng bắt đầu thuê, km dự kiến, tuyến thường đi, điểm nhận xe và khả năng sạc. Đề nghị ghi rõ tổng tiền xe, VAT, cọc, km, phí vượt và điều kiện giao trả trong cùng một báo giá để dễ so sánh hai phương án.</p>`,
    },
    {
      _id: 'static-self-drive-half-day-hanoi',
      slug: { current: 'thue-xe-tu-lai-nua-ngay-ha-noi' },
      title: 'Thuê xe tự lái nửa ngày ở Hà Nội tính giá thế nào?',
      seoTitle: 'Thuê Xe Tự Lái Nửa Ngày Hà Nội | Giờ Thuê và Cách Tính Giá',
      seoDescription: 'Xem cách tính 70% giá ngày cho lịch thuê nửa ngày đủ điều kiện tại Car Match, ví dụ VF3 8h–12h và cách kiểm tra giá theo giờ.',
      excerpt: 'Một ca thuê nửa ngày tại Car Match tính 70% giá ngày. Xem mốc giờ và ví dụ khi chọn lịch VF3.',
      categories: ['Xe và chi phí'],
      ctaTitle: 'Xem giá cho khung giờ của bạn',
      ctaDescription: 'Chọn cùng ngày nhận và trả, chỉnh giờ theo lịch đi rồi kiểm tra tổng dự kiến.',
      ctaPrimaryLabel: 'Chọn giờ thuê VinFast VF3',
      ctaPrimaryUrl: halfDayBookingUrl,
      relatedVehicleLinks: [{ url: '/xe/vinfast-vf3-2025', label: 'VinFast VF3 2025' }],
      relatedPostSlugs: [priceGuide, paperworkGuide],
      bodyHtml: `<p>Car Match tính <strong>70% giá ngày</strong> cho lịch thuê tự lái nửa ngày đủ điều kiện. Ví dụ, nhận VinFast VF3 lúc 8h, trả lúc 12h cùng ngày và giá xe theo lịch là 600.000đ/ngày thì tiền thuê tạm tính là <strong>420.000đ</strong>.</p>
        <h2>Thuê nửa ngày được chọn giờ nào?</h2>
        <p>Với lịch nhận và trả cùng ngày, mỗi lượt thuê cần ít nhất 4 giờ. Ca sáng nhận từ 7h và trả chậm nhất 12h. Ca chiều nhận từ 13h và trả chậm nhất 20h.</p>
        <div class="table-wrap"><table><thead><tr><th scope="col">Giờ nhận và trả</th><th scope="col">Thời lượng tính tiền</th><th scope="col">Ví dụ với giá ngày 600.000đ</th></tr></thead><tbody>
          <tr><th scope="row">8h–12h</th><td>Nửa ngày</td><td>420.000đ</td></tr>
          <tr><th scope="row">13h–17h</th><td>Nửa ngày</td><td>420.000đ</td></tr>
          <tr><th scope="row">10h–14h</th><td>Một ngày</td><td>600.000đ</td></tr>
        </tbody></table></div>
        <p>Khung 10h–14h kéo qua hai ca nên được tính một ngày dù bạn chỉ giữ xe 4 giờ. Nếu cuộc hẹn dễ kéo dài, hãy chọn giờ trả có dư thời gian và xem lại chênh lệch trước khi đặt.</p>
        <h2>Kiểm tra giá nửa ngày trên web thế nào?</h2>
        <ol>
          <li>Mở <a href="${halfDayBookingUrl}">lịch thuê VinFast VF3</a> và chọn cùng ngày nhận và trả. Chỉnh giờ, ví dụ 8h và 12h.</li>
          <li>Chọn điểm nhận và trả theo từng chiều. Nếu cần giao tận nơi, thêm dịch vụ cho chiều bạn cần rồi xem phụ phí.</li>
          <li>Xem tổng dự kiến và gửi yêu cầu để Car Match đối chiếu lịch xe. Mức 600.000đ/ngày trong ví dụ được đối chiếu ngày 12/12/2026. Giá theo lịch và điều kiện gói thuê có thể thay đổi vào ngày lễ hoặc Tết.</li>
        </ol>
        <p>Muốn so nhiều xe, xem <a href="/blog/${priceGuide}">bảng giá và cách tính tiền thuê xe ở Hà Nội</a>. Trước khi nhận xe, kiểm tra <a href="/blog/${paperworkGuide}">giấy tờ, cọc giữ lịch và tài sản bảo đảm</a> theo báo giá của chiếc xe bạn chọn.</p>`,
    },
  ];

  return posts.map((post) => ({
    publishedAt,
    updatedAt: publishedAt,
    mainImageUrl: brandSocialImage,
    author: 'Car Match',
    body: [],
    ctaEnabled: true,
    ctaZaloLabel: 'Hỏi qua Zalo Car Match',
    ctaZaloUrl: 'https://zalo.me/0971163290',
    ...post,
    canonicalUrl: `${siteUrl}/blog/${post.slug.current}`,
  }));
}
