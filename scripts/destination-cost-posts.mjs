const number = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 1 });
const amount = (value) => `${number.format(value)}đ`;

function renderExample(name, example) {
  const {
    title, description, roundTripKm, extraKm, days, people, vehicle,
    energyLabel, consumption, unit, unitPrice, extras,
  } = example;
  const tripKm = roundTripKm + extraKm;
  const rental = days * vehicle.dailyPrice;
  const energy = Math.round(tripKm * consumption * unitPrice / 100);
  const total = rental + energy + extras.reduce((sum, row) => sum + row.amount, 0);

  return `<h2>${title}</h2>
    <p>${description} Mốc khứ hồi ${roundTripKm} km cộng ${extraKm} km ghé thêm, tổng ${tripKm} km.</p>
    <div class="table-wrap"><table><thead><tr><th scope="col">Khoản dự tính</th><th scope="col">Số tiền</th></tr></thead><tbody>
      <tr><th scope="row"><a href="/xe/${vehicle.slug}">${vehicle.label}</a>, ${days} ngày tính tiền × ${amount(vehicle.dailyPrice)}</th><td>${amount(rental)}</td></tr>
      <tr><th scope="row">${energyLabel}, ${tripKm} km × ${number.format(consumption)} ${unit}/100 km × ${amount(unitPrice)}/${unit}</th><td>${amount(energy)}</td></tr>
      ${extras.map((row) => `<tr><th scope="row">${row.label}</th><td>${amount(row.amount)}</td></tr>`).join('')}
      <tr><th scope="row">Tổng chi phí xe đi ${name}</th><td><strong>${amount(total)}</strong></td></tr>
    </tbody></table></div>
    <p>Chia cho ${people} người, khoảng <strong>${amount(Math.round(total / people / 1000) * 1000)}/người</strong>. Giá cơ sở của xe được đối chiếu ngày 12/12/2026. Mức tiêu thụ, đơn giá năng lượng và các khoản ngoài tiền thuê dùng để minh họa. Dự toán chưa gồm ăn ở, vé tham quan và phát sinh khác. Cọc giữ lịch và tài sản bảo đảm được xem riêng trong báo giá.</p>`;
}

function createPost({
  name, routeSlug, slug, publishedAt, excerpt, seoTitle, seoDescription, intro,
  example, sections, relatedVehicleLinks, relatedPostSlugs, siteUrl, brandSocialImage,
}) {
  const bodyHtml = `<p>${intro}</p>
    ${renderExample(name, example)}
    ${sections}`;

  return {
    _id: `static-destination-cost-${routeSlug}`,
    title: `Chi phí thuê xe tự lái đi ${name} từ Hà Nội tính thế nào?`,
    slug: { current: slug },
    publishedAt,
    updatedAt: '2026-12-12T00:00:00+07:00',
    excerpt,
    mainImageUrl: brandSocialImage,
    categories: ['Chi phí chuyến đi'],
    author: 'Car Match',
    body: [],
    bodyHtml,
    seoTitle,
    seoDescription,
    canonicalUrl: `${siteUrl}/blog/${slug}`,
    ctaEnabled: true,
    ctaTitle: `Cần dự toán xe đi ${name}?`,
    ctaDescription: 'Gửi ngày đi, số người và lịch trình để Car Match kiểm tra xe cùng điều kiện thuê hiện tại.',
    ctaPrimaryLabel: `Xem tuyến ${name}`,
    ctaPrimaryUrl: `/di-dau/${routeSlug}`,
    ctaZaloLabel: 'Nhắn Zalo để kiểm tra xe',
    ctaZaloUrl: 'https://zalo.me/0971163290',
    relatedDestinationSlugs: [routeSlug],
    relatedVehicleLinks,
    relatedPostSlugs,
  };
}

const creta = { slug: 'hyundai-creta-2025', label: 'Hyundai Creta 2025', dailyPrice: 1000000 };
const xpander = { slug: 'mitsubishi-xpander-2023', label: 'Mitsubishi Xpander 2023', dailyPrice: 1000000 };
const petrol = { energyLabel: 'Xăng dự toán', unit: 'lít', unitPrice: 22000 };
const electric = { energyLabel: 'Sạc dự toán', unit: 'kWh', unitPrice: 4000 };

export function createDestinationCostPosts({ siteUrl, brandSocialImage }) {
  const shared = { siteUrl, brandSocialImage };
  return [
    createPost({
      name: 'Ninh Bình', routeSlug: 'ninh-binh', slug: 'chi-phi-thue-xe-tu-lai-di-ninh-binh', publishedAt: '2026-11-09T17:50:00+07:00',
      excerpt: 'Ví dụ thuê Toyota Raize đi Tràng An và Tam Cốc trong ngày, tính tiền xe, xăng, phí đường và chỗ đỗ ở từng điểm.',
      seoTitle: 'Chi Phí Thuê Xe Tự Lái Đi Ninh Bình',
      seoDescription: 'Dự toán thuê Toyota Raize đi Ninh Bình trong ngày từ Hà Nội, tính tiền xe, xăng, phí đường và km khi ghé thêm Bái Đính.',
      intro: 'Với tuyến Hà Nội–Tràng An–Tam Cốc, hãy tính thêm km giữa các điểm ở Ninh Bình. Nếu đi về trong ngày, chốt giờ trả trước để biết chuyến được tính một hay nhiều ngày thuê.',
      example: {
        title: 'Đi Tràng An và Tam Cốc trong ngày bằng Toyota Raize',
        description: 'Giả sử 4 người nhận buổi sáng, trả buổi tối tại điểm miễn phí, lịch được báo giá một ngày.',
        roundTripKm: 190, extraKm: 40, days: 1, people: 4,
        vehicle: { slug: 'toyota-raize-2022', label: 'Toyota Raize 2022', dailyPrice: 900000 },
        ...petrol, consumption: 7.2,
        extras: [{ label: 'Phí đường hai chiều dự trù', amount: 220000 }, { label: 'Đỗ xe tại các điểm', amount: 90000 }],
      },
      sections: `<h2>Ghé thêm Bái Đính có vượt km không?</h2>
        <p>Raize niêm yết 250 km/ngày và 3.000đ/km vượt. Nếu tuyến đổi từ 230 lên 260 km và hợp đồng áp dụng mức trên, bạn vượt 10 km, tức thêm 30.000đ tiền km, ngoài xăng và phí đỗ điểm mới.</p>
        <p>Nếu tham quan nhiều nơi, ưu tiên xếp điểm cùng hướng và hỏi giờ nhận khách cuối của nơi tham quan. Dùng <a href="/di-dau/ninh-binh">bản đồ và lịch trình Ninh Bình</a> để chốt tuyến rồi xem giá xe theo giờ trả thực tế.</p>`,
      relatedVehicleLinks: [{ url: '/xe/toyota-raize-2022', label: 'Toyota Raize 2022' }, { url: '/xe/vinfast-vf5-2025', label: 'VinFast VF5 2025' }],
      relatedPostSlugs: ['thue-xe-tu-lai-ha-noi-gia-bao-nhieu'], ...shared,
    }),
    createPost({
      name: 'Hạ Long', routeSlug: 'ha-long', slug: 'chi-phi-thue-xe-tu-lai-di-ha-long', publishedAt: '2026-11-09T17:40:00+07:00',
      excerpt: 'Ví dụ tính chi phí thuê VF6 đi Hạ Long hai ngày, gồm sạc, hai chiều cao tốc và gửi xe qua đêm ở Bãi Cháy.',
      seoTitle: 'Chi Phí Thuê Xe Tự Lái Đi Hạ Long',
      seoDescription: 'Ví dụ thuê VinFast VF6 đi Hạ Long hai ngày từ Hà Nội. Tách tiền xe, sạc, hai chiều cao tốc và chỗ đỗ qua đêm.',
      intro: 'Khi dự toán thuê xe đi Hạ Long hai ngày một đêm, hãy tách hai chiều cao tốc khỏi tiền sạc và bãi qua đêm. Lộ trình ghé Bãi Cháy, Tuần Châu hoặc Hòn Gai sẽ thay đổi cả quãng đường và điểm sạc.',
      example: {
        title: 'Ví dụ thuê VF6 đi Hạ Long hai ngày một đêm',
        description: 'Nhóm 4 người tự nhận, trả tại điểm miễn phí ở Hà Nội, ngủ ở Bãi Cháy và ghé Tuần Châu.',
        roundTripKm: 380, extraKm: 40, days: 2, people: 4,
        vehicle: { slug: 'vinfast-vf6', label: 'VinFast VF6', dailyPrice: 1000000 },
        ...electric, consumption: 17.5,
        extras: [{ label: 'Ngân sách cao tốc hai chiều theo mốc tuyến', amount: 450000 }, { label: 'Gửi xe qua đêm ở Bãi Cháy và dừng ngắn', amount: 80000 }],
      },
      sections: `<h2>Chọn điểm đỗ và điểm sạc cho lượt về</h2>
        <p>Hỏi khách sạn có giữ xe qua đêm, cho ra vào nhiều lần và có chỗ dùng được khi đến muộn hay không. Nếu sáng hôm sau đi tàu, cộng bãi gần bến vào dự toán và chừa thời gian quay lại lấy xe.</p>
        <p>Tách hạn mức km thuê khỏi khả năng đi của pin. Xác nhận mức pin lúc giao, điều kiện trả pin và một trạm hợp xe trước khi lên cao tốc về Hà Nội. Đối chiếu lối vào ra để tính phí đường theo <a href="/di-dau/ha-long">lộ trình Hạ Long</a>.</p>`,
      relatedVehicleLinks: [{ url: '/xe/vinfast-vf6', label: 'VinFast VF6' }, { url: '/xe/mitsubishi-xpander-2023', label: 'Mitsubishi Xpander' }],
      relatedPostSlugs: ['vf6-co-phu-hop-gia-dinh-5-nguoi-khong'], ...shared,
    }),
    createPost({
      name: 'Tam Đảo', routeSlug: 'tam-dao', slug: 'chi-phi-thue-xe-tu-lai-di-tam-dao', publishedAt: '2026-11-09T17:30:00+07:00',
      excerpt: 'Đi Tam Đảo hai ngày một đêm bằng Hyundai Creta. Xem ví dụ tính 180 km, tiền xăng đường dốc và khoản có thể tiết kiệm khi chỗ ở có bãi đỗ.',
      seoTitle: 'Chi Phí Thuê Xe Tự Lái Đi Tam Đảo',
      seoDescription: 'Ví dụ thuê Hyundai Creta đi Tam Đảo hai ngày một đêm từ Hà Nội, gồm 180 km dự tính, xăng đường dốc, phí đường và bãi đỗ.',
      intro: 'Với Tam Đảo, chênh lệch tiền thuê thường đến từ số ngày được tính và giờ trả xe, dù quãng đường ngắn. Hãy dành thời gian cho đoạn dốc lên thị trấn, kiểm tra chỗ đỗ và để dư giờ xuống núi.',
      example: {
        title: 'Tam Đảo hai ngày một đêm với Hyundai Creta',
        description: 'Nhóm 4 người nhận xe sáng ngày đầu, trả tối ngày sau tại điểm miễn phí, ghé trung tâm và homestay.',
        roundTripKm: 160, extraKm: 20, days: 2, people: 4,
        vehicle: creta, ...petrol, consumption: 8,
        extras: [{ label: 'Phí đường đi và về dự trù', amount: 80000 }, { label: 'Bãi đỗ khu trung tâm hoặc qua đêm', amount: 50000 }],
      },
      sections: `<h2>Chỗ đỗ và giờ xuống núi thay đổi dự toán ra sao?</h2>
        <p>Nếu nơi ở có chỗ đỗ miễn phí và bạn để xe tại đó rồi đi bộ vào trung tâm, bỏ khoản 50.000đ. Dự toán còn 2.396.800đ. Hãy hỏi vị trí sân, đoạn dốc vào và chỗ quay đầu trước khi đến.</p>
        <p>Trang Creta niêm yết 250 km/ngày. Với ví dụ 180 km, khoản cần xem kỹ hơn là <strong>giờ trả</strong>. Nếu phải trả sau giờ đã chốt do ùn xe, hỏi Car Match về giờ nhận lại và phụ phí của đúng chuyến. Xem <a href="/di-dau/tam-dao">bản đồ và điểm dừng Tam Đảo</a> để chừa khoảng đệm trên đường về.</p>
        <h2>Nếu chỉ muốn đi và về trong ngày</h2>
        <p>Xin lại báo giá theo giờ cụ thể. Nếu lịch được tính một ngày, riêng tiền thuê Creta trong ví dụ giảm một ngày giá cơ sở, tức 1.000.000đ. Chọn phương án trong ngày khi bạn có đủ thời gian tham quan và xuống đèo trước tối.</p>`,
      relatedVehicleLinks: [{ url: '/xe/hyundai-creta-2025', label: 'Hyundai Creta 2025' }, { url: '/xe/vinfast-vf6', label: 'VinFast VF6' }],
      relatedPostSlugs: ['lai-xe-duong-deo-tam-dao'], ...shared,
    }),
    createPost({
      name: 'Mộc Châu', routeSlug: 'moc-chau', slug: 'chi-phi-thue-xe-tu-lai-di-moc-chau', publishedAt: '2026-11-09T17:20:00+07:00',
      excerpt: 'Ví dụ thuê Hyundai Creta đi Mộc Châu ba ngày, cộng các chặng đồi chè và điểm tham quan vào quãng đường đi về.',
      seoTitle: 'Chi Phí Thuê Xe Tự Lái Đi Mộc Châu',
      seoDescription: 'Tính chi phí thuê Hyundai Creta đi Mộc Châu ba ngày qua Mai Châu, gồm xăng, phí đường và km đi đồi chè, điểm tham quan.',
      intro: 'Chuyến Mộc Châu dễ phát sinh km ở các chặng giữa nơi ở, đồi chè và điểm vui chơi. Lập lịch ba ngày theo hai cụm tham quan để dự toán số km, thay vì chỉ tính đường từ Hà Nội tới chỗ nghỉ.',
      example: {
        title: 'Ba ngày hai đêm đi Mộc Châu, có ghé đồi chè',
        description: 'Bốn người thuê Creta, tự nhận trả xe ở Hà Nội. Dành thêm quãng đường cho các điểm tham quan ngoài thị trấn.',
        roundTripKm: 400, extraKm: 90, days: 3, people: 4,
        vehicle: creta, ...petrol, consumption: 8.3,
        extras: [{ label: 'Phí đường dự trù qua Hòa Bình và Mai Châu', amount: 180000 }, { label: 'Đỗ xe tại nơi ở và các điểm tham quan', amount: 60000 }],
      },
      sections: `<h2>Tiền xe đổi thế nào khi rút còn hai ngày?</h2>
        <p>Nếu rút được một ngày tính tiền, phần thuê giảm 1.000.000đ theo giá cơ sở minh họa. Tiền xăng chỉ giảm khi bạn cắt bớt điểm hoặc đổi cung đường. Không nên dồn nhiều điểm vào buổi về nếu phải trả sát giờ.</p>
        <p>Ví dụ, cắt 50 km tham quan giảm khoảng 91.300đ tiền xăng với giả định trên. Hãy chọn điểm theo cụm, hỏi nơi ở về bãi đỗ và đối chiếu lịch đi ban ngày bằng <a href="/di-dau/moc-chau">bản đồ Mộc Châu</a>.</p>`,
      relatedVehicleLinks: [{ url: '/xe/hyundai-creta-2025', label: 'Hyundai Creta 2025' }, { url: '/xe/vinfast-vf7s-2025', label: 'VinFast VF7S' }],
      relatedPostSlugs: ['lich-trinh-moc-chau-3-ngay-2-dem'], ...shared,
    }),
    createPost({
      name: 'Sapa', routeSlug: 'sapa', slug: 'chi-phi-thue-xe-tu-lai-di-sapa', publishedAt: '2026-11-09T17:10:00+07:00',
      excerpt: 'Dự toán VF8 đi Sapa bốn ngày qua cao tốc Nội Bài–Lào Cai, kèm cách kiểm tra km vượt và chỗ sạc trên hành trình dài.',
      seoTitle: 'Chi Phí Thuê Xe Tự Lái Đi Sapa',
      seoDescription: 'Ví dụ chi phí thuê VinFast VF8 Plus đi Sapa bốn ngày, gồm cao tốc Nội Bài–Lào Cai, sạc, bãi đỗ và cách kiểm tra km vượt.',
      intro: 'Đi Sapa từ Hà Nội, hãy chốt cả km trên cao tốc Nội Bài–Lào Cai và các chặng vào bản. Với xe điện, lên điểm sạc theo từng chặng, nhất là trước khi lên dốc và trước lượt về.',
      example: {
        title: 'VF8 Plus đi Sapa bốn ngày có ghé các bản',
        description: 'Bốn người, tự nhận trả tại điểm miễn phí, giữ xe bốn ngày để có thời gian dừng và sạc.',
        roundTripKm: 640, extraKm: 70, days: 4, people: 4,
        vehicle: { slug: 'vinfast-vf8-plus-2024', label: 'VinFast VF8 Plus 2024', dailyPrice: 1300000 },
        ...electric, consumption: 22,
        extras: [{ label: 'Cao tốc Hà Nội–Lào Cai hai chiều dự trù', amount: 520000 }, { label: 'Bãi đỗ nhiều ngày ở trung tâm và gần bản', amount: 150000 }],
      },
      sections: `<h2>Đối chiếu km nếu giảm lịch xuống ba ngày</h2>
        <p>VF8 Plus niêm yết 250 km/ngày và 3.000đ/km vượt. Nếu Car Match xác nhận hợp đồng ba ngày tính gộp 750 km, đi 710 km vẫn nằm trong hạn mức. Ghé thêm 60 km đưa tổng lên 770 km. Với điều kiện trên, phần vượt 20 km tương ứng 60.000đ. Hãy hỏi cách tính theo từng ngày nếu hợp đồng áp dụng khác.</p>
        <p>Nếu dùng xe điện, ghi giờ dừng sạc vào lịch và kiểm tra mức pin khi nhận và trả. Chọn chỗ ở có bãi đỗ phù hợp để di chuyển các điểm trong thị trấn, rồi xem <a href="/di-dau/sapa">tuyến và bản đồ đi Sapa</a> trước khi đặt.</p>`,
      relatedVehicleLinks: [{ url: '/xe/vinfast-vf8-plus-2024', label: 'VinFast VF8 Plus 2024' }, { url: '/xe/hyundai-creta-2025', label: 'Hyundai Creta 2025' }],
      relatedPostSlugs: ['vf8-co-phu-hop-di-duong-dai-khong'], ...shared,
    }),
    createPost({
      name: 'Cát Bà', routeSlug: 'cat-ba', slug: 'chi-phi-thue-xe-tu-lai-di-cat-ba', publishedAt: '2026-11-09T17:00:00+07:00',
      excerpt: 'Dự toán Xpander đi Cát Bà ba ngày. So khoản phà đưa xe sang đảo với gửi xe ngoài bến và đi tiếp bằng phương tiện khác.',
      seoTitle: 'Chi Phí Thuê Xe Tự Lái Đi Cát Bà',
      seoDescription: 'Ví dụ thuê Xpander đi Cát Bà ba ngày, tách phí cao tốc, phà, bãi đỗ và cách so với phương án gửi xe ngoài bến.',
      intro: 'Chi phí đi Cát Bà phụ thuộc việc bạn đưa ô tô sang đảo hay gửi xe ngoài bến. Chốt phương án trước khi chọn xe vì phí qua bến, giờ chờ và phương tiện đi lại trên đảo sẽ khác.',
      example: {
        title: 'Ba ngày đưa Mitsubishi Xpander sang đảo',
        description: 'Giả sử nhóm 6 người tự nhận trả xe ở Hà Nội. Mẫu dự toán áp dụng khi đơn vị vận chuyển và Car Match xác nhận ô tô được phép đi theo phương án bạn chọn.',
        roundTripKm: 320, extraKm: 20, days: 3, people: 6,
        vehicle: xpander, ...petrol, consumption: 8.5,
        extras: [{ label: 'Cao tốc hai chiều dự trù', amount: 420000 }, { label: 'Ngân sách qua bến cho xe và nhóm, giả định', amount: 650000 }, { label: 'Đỗ xe trên đảo', amount: 90000 }],
      },
      sections: `<h2>So với phương án gửi xe ngoài bến</h2>
        <p>Trong dự toán trên, hai khoản qua bến và đỗ trên đảo cộng 740.000đ. Nếu gửi ngoài bến, thay chúng bằng phí gửi ô tô, vé qua bến của 6 người và chi phí đi lại trên đảo. Tính lại xăng nếu bạn bỏ các chặng chạy xe trên đảo. Xác nhận biểu phí và lịch vận hành trước ngày đi.</p>
        <p>Xe gửi ngoài bến vẫn trong thời gian thuê của bạn. Hãy tính đủ ngày xe nằm bãi và chừa khoảng đệm cho lượt về khi đổi phương tiện hoặc chờ qua bến. Xem <a href="/blog/cat-ba-tu-lai-co-can-di-pha-khong">cách chọn hành trình qua bến</a> để xác định những khoản cần hỏi.</p>`,
      relatedVehicleLinks: [{ url: '/xe/mitsubishi-xpander-2023', label: 'Mitsubishi Xpander' }, { url: '/xe/hyundai-creta-2025', label: 'Hyundai Creta 2025' }],
      relatedPostSlugs: ['cat-ba-tu-lai-co-can-di-pha-khong'], ...shared,
    }),
    createPost({
      name: 'Ba Vì', routeSlug: 'ba-vi', slug: 'chi-phi-thue-xe-tu-lai-di-ba-vi', publishedAt: '2026-11-09T16:50:00+07:00',
      excerpt: 'Ví dụ VF5 đi Ba Vì trong ngày, tách tiền xe, sạc, phí đường và bãi đỗ khỏi vé vào khu tham quan.',
      seoTitle: 'Chi Phí Thuê Xe Tự Lái Đi Ba Vì',
      seoDescription: 'Dự toán thuê VinFast VF5 đi Ba Vì trong ngày, tính sạc, phí đường và gửi xe. Xem cách tách vé tham quan khỏi tiền xe.',
      intro: 'Đi Ba Vì trong ngày, hãy xác định bạn ghé Vườn quốc gia, một điểm picnic hay thêm Đường Lâm. Vé vào khu tham quan tính theo nhóm đi, còn phí đỗ và số km thêm thuộc dự toán xe.',
      example: {
        title: 'Thuê VF5 đi Vườn quốc gia Ba Vì trong ngày',
        description: 'Gia đình 4 người đi picnic, tự nhận và trả tại điểm miễn phí. Lịch ví dụ được tính một ngày thuê.',
        roundTripKm: 120, extraKm: 30, days: 1, people: 4,
        vehicle: { slug: 'vinfast-vf5-2024', label: 'VinFast VF5 2024', dailyPrice: 800000 },
        ...electric, consumption: 15,
        extras: [{ label: 'Phí đường dự trù', amount: 60000 }, { label: 'Đỗ xe gần khu picnic', amount: 30000 }],
      },
      sections: `<h2>Tách ba loại phí ở điểm picnic</h2>
        <p>Hỏi riêng phí gửi ô tô, vé vào cổng và khoản thuê chỗ hoặc đồ picnic. Khoản 30.000đ ở bảng chỉ là giả định đỗ ô tô. Nếu thêm Đường Lâm, dự toán bãi thứ hai và km vòng, thay vì dùng chung phí gửi xe của Vườn quốc gia.</p>
        <p>Trước khi chốt VF5, kiểm tra chỗ để đồ, mức pin bàn giao và điều kiện trả pin. Xem <a href="/blog/ba-vi-cuoi-tuan-tu-lai-gui-xe-o-dau">cách chọn điểm đỗ ở Ba Vì</a> nếu có trẻ nhỏ hoặc cần mang đồ đi bộ vào trong.</p>`,
      relatedVehicleLinks: [{ url: '/xe/vinfast-vf5-2024', label: 'VinFast VF5 2024' }, { url: '/xe/toyota-raize-2022', label: 'Toyota Raize 2022' }],
      relatedPostSlugs: ['ba-vi-cuoi-tuan-tu-lai-gui-xe-o-dau'], ...shared,
    }),
    createPost({
      name: 'Mai Châu', routeSlug: 'mai-chau', slug: 'chi-phi-thue-xe-tu-lai-di-mai-chau', publishedAt: '2026-11-09T16:40:00+07:00',
      excerpt: 'Ví dụ đi Mai Châu hai ngày một đêm bằng Xpander cho nhóm 6 người, tính 320 km qua Thung Khe và chỗ đỗ ở Bản Lác.',
      seoTitle: 'Chi Phí Thuê Xe Tự Lái Đi Mai Châu',
      seoDescription: 'Ví dụ thuê Xpander đi Mai Châu hai ngày một đêm, tính 320 km qua đèo Thung Khe, tiền xăng, phí đường và chỗ đỗ Bản Lác.',
      intro: 'Đi Mai Châu hai ngày một đêm, tách đường Hà Nội–Hòa Bình–Thung Khe khỏi quãng đường ghé Bản Lác và các điểm trong thung lũng. Với nhóm 6 người, kiểm tra cốp khi dùng hàng ghế cuối trước khi chốt xe.',
      example: {
        title: 'Mai Châu hai ngày một đêm bằng Xpander cho 6 người',
        description: 'Nhóm tự nhận trả xe tại Hà Nội, ngủ ở Bản Lác. Ví dụ giả định nơi ở đã xác nhận sân đỗ miễn phí.',
        roundTripKm: 280, extraKm: 40, days: 2, people: 6,
        vehicle: xpander, ...petrol, consumption: 8.5,
        extras: [{ label: 'Phí đường hai chiều dự trù', amount: 120000 }, { label: 'Đỗ xe tại homestay theo giả định', amount: 0 }],
      },
      sections: `<h2>Ghé thêm một bản hoặc đổi chỗ nghỉ thì cộng gì?</h2>
        <p>Nếu đổi sang nơi ở xa hơn, cộng 40 km vào lịch 320 km ở bảng. Với mức xăng giả định, quãng đường thêm tốn khoảng 74.800đ. Nếu bãi ngoài homestay báo 50.000đ, tổng minh họa tăng lên 2.843.200đ.</p>
        <p>Trang Xpander niêm yết 300 km/ngày. Với chuyến hai ngày, gửi số km dự kiến từng ngày để xác nhận cách tính vì đoạn đi và đoạn về có thể khác độ dài. Hỏi thêm đường vào sân đỗ, chỗ quay đầu và cách xếp đồ khi đi đủ 6 người.</p>
        <h2>Gửi đúng cung đường khi hỏi xe</h2>
        <p>Nêu điểm nhận, mốc nghỉ qua đèo Thung Khe, bản sẽ ghé và giờ rời Mai Châu ngày về. Dùng <a href="/di-dau/mai-chau">lịch trình và bản đồ Mai Châu</a> để chốt các chặng trước khi xem lại giá theo giờ thuê.</p>`,
      relatedVehicleLinks: [{ url: '/xe/mitsubishi-xpander-2023', label: 'Mitsubishi Xpander 2023' }, { url: '/xe/hyundai-creta-2025', label: 'Hyundai Creta 2025' }],
      relatedPostSlugs: ['mai-chau-tu-lai-lich-trinh-2-ngay'], ...shared,
    }),
    createPost({
      name: 'Hải Phòng', routeSlug: 'hai-phong', slug: 'chi-phi-thue-xe-tu-lai-di-hai-phong', publishedAt: '2026-11-09T16:30:00+07:00',
      excerpt: 'Dự toán Mazda 3 đi food tour Hải Phòng trong ngày, gồm cao tốc hai chiều, xăng và phí đỗ theo từng lượt dừng.',
      seoTitle: 'Chi Phí Thuê Xe Tự Lái Đi Hải Phòng',
      seoDescription: 'Ví dụ thuê Mazda 3 đi Hải Phòng trong ngày, tách tiền cao tốc, xăng và phí đỗ từng lượt để dự toán food tour.',
      intro: 'Food tour Hải Phòng trong ngày thường có nhiều chặng ngắn và nhiều lần gửi xe. Chọn trước một cụm quán có thể đi bộ để giảm thời gian tìm chỗ đỗ và chừa giờ về Hà Nội.',
      example: {
        title: 'Food tour Hải Phòng trong ngày với Mazda 3',
        description: 'Bốn người đi cao tốc Hà Nội–Hải Phòng, tự nhận trả xe và giả định lịch được tính một ngày thuê.',
        roundTripKm: 240, extraKm: 28, days: 1, people: 4,
        vehicle: { slug: 'mazda-3-2018', label: 'Mazda 3 2018', dailyPrice: 800000 },
        ...petrol, consumption: 7.5,
        extras: [{ label: 'Cao tốc Hà Nội–Hải Phòng hai chiều dự trù', amount: 360000 }, { label: 'Ba lượt đỗ × 20.000đ, giả định', amount: 60000 }],
      },
      sections: `<h2>Gửi một lần hay chuyển bãi giữa các quán?</h2>
        <p>Nếu có bãi chung phù hợp và tổng phí đỗ chỉ 30.000đ, dự toán giảm 30.000đ xuống 1.632.200đ. Nếu ghép thêm Đồ Sơn, tính lại km và thời gian. Mazda 3 niêm yết 300 km/ngày, nên lịch 268 km trong ví dụ còn 32 km trước hạn mức, theo điều kiện này.</p>
        <p>Từ <a href="/di-dau/hai-phong">bản đồ tuyến Hải Phòng</a>, kiểm tra lối ra cao tốc gần cụm quán và chọn điểm quay lại Hà Nội. So số tiền VETC thực tế theo lối vào ra của chuyến.</p>`,
      relatedVehicleLinks: [{ url: '/xe/mazda-3-2018', label: 'Mazda 3 2018' }, { url: '/xe/vinfast-vf5-2025', label: 'VinFast VF5 2025' }],
      relatedPostSlugs: ['chi-phi-sac-vf5-cho-chuyen-di-300-km'], ...shared,
    }),
    createPost({
      name: 'Sóc Sơn', routeSlug: 'soc-son', slug: 'chi-phi-thue-xe-tu-lai-di-soc-son', publishedAt: '2026-11-09T16:20:00+07:00',
      excerpt: 'Ví dụ VF3 đi Sóc Sơn trong ngày. So tổng tiền theo phương án giao xe một chiều hoặc tự nhận tại điểm miễn phí.',
      seoTitle: 'Chi Phí Thuê Xe Tự Lái Đi Sóc Sơn',
      seoDescription: 'Tính chi phí thuê VinFast VF3 đi Sóc Sơn cho chuyến trong ngày, so giao xe một chiều với tự nhận và kiểm tra chỗ đỗ villa.',
      intro: 'Với chuyến ngắn đi Sóc Sơn, đổi điểm nhận xe có thể làm tổng tiền thay đổi nhiều hơn cộng thêm vài chặng ngắn. Hỏi chủ villa về đường vào và sân đỗ trước khi chọn xe và phí giao nhận.',
      example: {
        title: 'Sóc Sơn trong ngày, giao VF3 một chiều',
        description: 'Nhóm 3 người ít đồ, giả định nơi đến có sân đỗ miễn phí. Xe giao lúc nhận ở Hà Nội và khách tự trả tại điểm miễn phí.',
        roundTripKm: 80, extraKm: 20, days: 1, people: 3,
        vehicle: { slug: 'vinfast-vf3-2025', label: 'VinFast VF3 2025', dailyPrice: 600000 },
        ...electric, consumption: 14,
        extras: [{ label: 'Phí đường dự trù', amount: 50000 }, { label: 'Giao xe lúc nhận, mức giả định', amount: 100000 }, { label: 'Đỗ tại villa theo giả định', amount: 0 }],
      },
      sections: `<h2>Nếu tự đến lấy xe và tự trả</h2>
        <p>Bỏ khoản giao xe minh họa 100.000đ, tổng còn 706.000đ. Khi so hai phương án, cân nhắc thời gian và chi phí đi đến điểm hẹn. Mức giao nhận thực tế phải xác nhận theo địa chỉ và từng chiều.</p>
        <p>Hỏi villa có sân đỗ và đường vào thuận tiện ngay cả khi mưa hay không. Nếu cả nhóm mang thùng đồ hoặc thực phẩm, kiểm tra khoang hành lý theo cấu hình ghế. Xem <a href="/di-dau/soc-son">tuyến Sóc Sơn và các điểm dừng</a> để cộng những chặng ghé mua đồ.</p>`,
      relatedVehicleLinks: [{ url: '/xe/vinfast-vf3-2025', label: 'VinFast VF3 2025' }, { url: '/xe/vinfast-vf5-2025', label: 'VinFast VF5 2025' }],
      relatedPostSlugs: ['soc-son-tu-lai-mot-ngay-cho-gia-dinh'], ...shared,
    }),
  ];
}
