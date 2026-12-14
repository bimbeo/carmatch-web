import { provincialTrips, fuelRate, petrolPrice } from '../server/blog/provincial-form.js';

const money = value => value.toLocaleString('vi-VN') + 'đ';

function estimate(trip, car) {
  const rent = trip.days * car.price;
  const fuel = trip.km * fuelRate(car);
  const allowance = trip.days * car.limit;
  const excess = Math.max(0, trip.km - allowance) * 3000;
  return { ...car, rent, fuel, allowance, excess, total: rent + fuel + excess + trip.toll + trip.parking };
}

function comparison(trip, pair) {
  const { days, km, toll, parking } = trip;
  const row = (label, value) => `<tr><th scope="row">${label}</th>${pair.map(car => `<td>${value(car)}</td>`).join('')}</tr>`;
  return `<div class="table-wrap provincial-costs"><table><thead><tr><th scope="col">${km} km</th>${pair.map(car =>
    `<th scope="col"><a href="/xe/${car.slug}">${car.name}</a></th>`).join('')}</tr></thead>
    <tbody>
      ${row('Giá/ngày', car => money(car.price))}
      ${row('Thuê ' + days + ' ngày', car => money(car.rent))}
      ${row('Xăng', car => money(car.fuel))}
      ${row('Cầu đường', () => money(toll))}
      ${row('Gửi xe', () => money(parking))}
      ${row('Km đã gồm', car => car.allowance + ' km')}
      ${row('Phí vượt km', car => money(car.excess))}
      ${row('Tổng dự kiến', car => `<strong>${money(car.total)}</strong>`)}
    </tbody></table></div>
    <p>Giá cơ sở Car Match ngày 13/12/2026, tự nhận và trả tại Hà Nội, từ 8h ngày đi đến 20h ngày về. Ví dụ dùng xăng ${money(petrolPrice)}/lít, ${pair.map(car => car.name + ' ' + car.litres + ' lít/100 km').join(', ')}. Quãng đường và phí dọc đường là giả định để bạn thay theo lịch thực tế.</p>
    <p>Hạn mức tạm tính gộp cả kỳ, phí vượt là ${money(3000)}/km cho hai xe trên. Xác nhận lại trong hợp đồng. Bảng chưa tính ăn ở, tham quan và phụ thu ngày lễ. Cọc giữ lịch được trừ vào tiền thuê.</p>`;
}

const stories = {
  'pu-luong': {
    title: 'Chi phí thuê xe tự lái Hà Nội đi Pù Luông 2 ngày 1 đêm',
    seoTitle: 'Thuê xe tự lái đi Pù Luông 2 ngày hết bao nhiêu?',
    seoDescription: 'Dự toán xe 5 và 7 chỗ từ Hà Nội đi Pù Luông, tiền xăng cho từng chặng, phí bãi homestay và phần tăng nếu ở thêm một đêm. So giá theo ngày.',
    excerpt: ([a]) => `Đi Pù Luông 2 ngày 1 đêm bằng Raize 5 chỗ, nhóm 4 người dự trù ${money(a.total)} cho 380 km, khoảng 634.000đ/người. Hãy hỏi chỗ đỗ ở bản trước khi chọn xe.`,
    destinations: ['pu-luong'],
    related: 'thue-xe-gam-cao-tu-lai-di-tinh',
    heading: 'So tiền xe 5 và 7 chỗ cho 380 km',
    before: `<p><a href="/di-dau/pu-luong">Tuyến Hà Nội – Hòa Bình – Mai Châu – Pù Luông</a> lấy mốc 360 km khứ hồi. Giả sử bạn tự nhận và trả ở Times City. Trên bản đồ, hãy đặt đích là bãi ô tô mà chủ nhà gửi, sau đó đo lại từ điểm nhận.</p>
      <h2>Hai ngày nên dành bao nhiêu km để đi trong bản?</h2>
      <p>Ngày đầu, sau chặng đi khoảng 180 km, cả nhóm để xe tại homestay ở bản Đôn. Ngày sau, nếu đường từ bãi đến điểm hẹn đi bộ dài 10 km mỗi lượt, cộng 20 km rồi về Hà Nội 180 km. Đi bộ từ chỗ nghỉ thì bỏ 20 km này, tiền xăng Raize giảm 30.800đ.</p>`,
    after: `<h2>Ở thêm đêm thứ hai, tiền xe tăng bao nhiêu?</h2>
      <p>Nếu dành riêng ngày giữa đi thác Hiêu và ghé một điểm ngắm ruộng, hãy đo từng nhánh. Ví dụ từ bãi đến điểm đón ở thác và về là 30 km, đường vòng ngắm ruộng thêm 12 km. Tổng mới là 422 km. Nếu điểm ngắm ruộng nằm sẵn trên đường về, chỉ tính 410 km.</p>
      <p>Với 42 km thêm, Raize tăng 900.000đ tiền thuê và 64.680đ tiền xăng. Nếu phí bãi không đổi, dự toán 3 ngày là <strong>3.499.880đ</strong>. Đổi ngày trả và nhập 422 km ở <a href="#du-toan-tuyen">bảng tính</a> để so với lịch của bạn.</p>
      <h2>Ô tô có vào sát homestay ở bản Đôn được không?</h2>
      <p><a href="https://baothanhhoa.vn/thao-go-kho-khan-khai-thac-loi-the-nbsp-de-phat-trien-du-lich-cong-dong-pu-luong-269557.htm">Báo Thanh Hóa từng ghi nhận đường vào một số chỗ ở tại bản Đôn khó đi</a>. Tình trạng có thể thay đổi theo thời tiết và từng lối vào. Đừng chọn xe chỉ dựa vào khoảng cách tới phòng trên bản đồ.</p>
      <blockquote>Nhà mình đi 4 người, dự kiến thuê Raize. Anh chị gửi giúp vị trí bãi, ảnh đoạn cuối và phí đỗ qua đêm. Nếu phải để xe ngoài bản, có ai đón cả nhà và hành lý không?</blockquote>
      <p>Nếu cần trung chuyển, cộng khoản đó vào dự toán riêng. Đối chiếu <a href="/lap-ke-hoach-chuyen-di/pu-luong">lịch trình Pù Luông</a> để chừa thời gian lấy xe, đổ xăng và quay về điểm trả.</p>`,
  },
  'ba-be': {
    title: 'Thuê xe tự lái đi hồ Ba Bể 2 ngày cho cả nhà hết bao nhiêu?',
    seoTitle: 'Chi phí thuê xe tự lái đi Ba Bể 2 ngày từ Hà Nội',
    seoDescription: 'So Mazda 3 và Xpander cho 490 km đi hồ Ba Bể. Tính thêm chặng từ Pác Ngòi ra bến, chỗ đỗ qua đêm và tách tiền thuyền khỏi tiền xe.',
    excerpt: ([a, b]) => `Với 490 km trong 2 ngày, gia đình 4 người dự trù ${money(a.total)} nếu đi Mazda 3. Đi Xpander 7 chỗ thêm ${money(b.total - a.total)}. Tiền thuyền trên hồ tính riêng.`,
    destinations: ['ba-be'],
    related: 'thue-xe-7-cho-di-tinh-2-ngay-tu-ha-noi',
    heading: 'Tiền xe Hà Nội – Ba Bể cho hai ngày',
    before: `<p>Đi hồ Ba Bể, điều đáng hỏi trước khi đặt phòng là <strong>thuyền đón ở đâu và trả khách ở bến nào</strong>. Nếu hai bến khác nhau, một người trong nhà sẽ phải quay lại lấy ô tô hoặc cả nhóm cần xe đón.</p>
      <h2>Tính quãng đường từ nhà nghỉ ra bến thế nào?</h2>
      <p><a href="/di-dau/ba-be">Tuyến qua Thái Nguyên, Bắc Kạn đến hồ Ba Bể</a> có mốc 460 km hai chiều. Nếu nghỉ tại <a href="https://csdl.vietnamtourism.gov.vn/dest/?item=753">bản Pác Ngòi</a>, hãy xin vị trí bãi gần nhà nghỉ và bến lên thuyền. Dùng quãng đường ô tô đi được giữa các điểm đó.</p>
      <ul><li><strong>Ngày đầu</strong> đi khoảng 230 km. Ví dụ đi ăn và quay lại bãi hết 10 km.</li>
      <li><strong>Ngày về</strong> thêm 20 km đi và về giữa bãi, bến và điểm ngắm hồ, rồi 230 km về Hà Nội. Tổng 490 km. Quãng đi thuyền không cộng vào km xe.</li></ul>`,
    after: `<h2>Đỗ xe một chỗ hay lái vòng hồ?</h2>
      <p>Nếu đi bộ ra bến được và chỉ dùng ô tô để đi ăn, sửa còn 470 km. Mazda 3 giảm 30.800đ tiền xăng. Nếu phải vòng thêm 40 km để đón người thân ở bến khác, tổng thành 530 km, tăng 61.600đ tiền xăng so với bảng. Hỏi nơi ở về lối ô tô ra bến trước khi tính theo đường ven hồ.</p>
      <p>Dòng gửi xe dành 50.000đ cho cả hành trình. Nếu phòng đã bao gồm bãi qua đêm và cả nhà đi bộ đến bến, sửa tiền đường và đỗ xe còn 120.000đ. Khi hỏi giá thuyền, ghi riêng tiền theo chuyến, vé theo người và chi phí quay lại bãi.</p>
      <h2>Khi nào nên ở thêm một đêm?</h2>
      <p>Với trẻ nhỏ hoặc ông bà, thử tính từ giờ thuyền cập bến đến lúc phải trả xe, gồm cả lấy hành lý, ăn trưa và dừng nghỉ. Nếu lịch quá sát, <a href="#du-toan-tuyen">lùi ngày trả thêm một ngày</a>. Giữ nguyên 490 km thì tiền thuê cơ sở tăng 800.000đ với Mazda 3, chưa kể phòng và bãi.</p>
      <p>Nếu cả nhà muốn ghé thêm thác Bản Giốc, nên tính lại <a href="/blog/chi-phi-thue-xe-tu-lai-di-thac-ban-gioc">các chặng Cao Bằng – Bản Giốc</a> thay vì ghép hai số km khứ hồi cùng xuất phát ở Hà Nội.</p>`,
  },
  'thac-ban-gioc': {
    title: 'Thuê xe tự lái đi Cao Bằng – thác Bản Giốc 3 ngày từ Hà Nội',
    seoTitle: 'Thuê xe đi Cao Bằng – Bản Giốc 3 ngày, tính km thế nào?',
    seoDescription: 'Lịch 3 ngày đi Cao Bằng, thác Bản Giốc và về qua Lạng Sơn. So tiền thuê, xăng và phí vượt km của Xpander 7 chỗ với Raize 5 chỗ.',
    excerpt: ([a]) => `Dự toán Xpander 7 chỗ cho 780 km đi Cao Bằng và thác Bản Giốc là ${money(a.total)}. Nếu được cộng hạn mức cả 3 ngày, xe còn dư 120 km.`,
    destinations: [],
    related: 'chi-phi-thue-xe-tu-lai-di-ha-giang',
    heading: '780 km có vượt hạn mức của xe thuê không?',
    before: `<p>Nếu chỉ đo Hà Nội đến chỗ nghỉ ở Cao Bằng rồi nhân đôi, bạn sẽ bỏ sót cả ngày đi thác. Chuyến mẫu ngủ hai đêm tại cùng một nơi ở trung tâm Cao Bằng để có thể để lại vali khi đi Bản Giốc.</p>
      <h2>Đi qua Bắc Kạn, về qua Lạng Sơn</h2>
      <ol><li><strong>Ngày 1, 280 km.</strong> Từ Hà Nội đi hướng Thái Nguyên, Bắc Kạn theo QL3 đến Cao Bằng. Ghi vị trí bãi qua đêm, hỏi giờ mở bãi nếu muốn đi sớm.</li>
      <li><strong>Ngày 2, 180 km.</strong> Đi thác Bản Giốc rồi về chỗ nghỉ. Đo đến bãi xe khu du lịch. Theo <a href="https://baocaobang.vn/thay-doi-dia-diem-ban-ve-tham-quan-khu-du-lich-thac-ban-gioc-3176855.html">thông báo chuyển điểm bán vé năm 2025</a>, bãi cách thác khoảng 2 km. Xác nhận lại lối vào trước chuyến đi.</li>
      <li><strong>Ngày 3, 300 km.</strong> Từ Cao Bằng về theo hướng QL4A qua Lạng Sơn rồi về Hà Nội. Dành thêm 20 km cho đón người, đi ăn và trả xe trong cả ba ngày.</li></ol>
      <p>Đây là các chặng giả định. <a href="https://baocaobang.vn/quoc-lo-4a-qua-xa-that-khe-lang-son-thong-tuyen-cac-phuong-tien-den-cao-bang-luu-thong-tro-lai-3191745.html">Báo Cao Bằng ghi nhận QL4A qua Thất Khê thông lại ngày 25/8/2026</a> sau đợt ngập. Khi chốt lịch và trước lượt về, xem thông báo phân luồng mới nhất và thời gian trên bản đồ. Nếu phải đổi đường, sửa cả km lẫn phí qua trạm.</p>`,
    after: `<p>Xpander có 300 km/ngày. Raize có 250 km/ngày, tức 750 km cho 3 ngày. Với cách gộp này, Raize vượt 30 km, tương ứng <strong>90.000đ</strong>. Nếu hợp đồng tính riêng từng ngày, hãy <a href="/blog/thue-xe-tu-lai-duoc-di-bao-nhieu-km-moi-ngay">tính lại theo số công tơ mét mỗi ngày</a>. Ví dụ riêng ngày cuối 300 km đã vượt 50 km với Raize.</p>
      <h2>Điểm ghé thêm thay đổi tiền xe thế nào?</h2>
      <p>Nếu thêm một vòng 150 km, tổng thành 930 km. Xpander vượt 30 km, phát sinh 90.000đ và thêm 264.000đ tiền xăng. Còn nếu cả hai lượt đi theo cung 280 km, tổng chỉ còn 760 km. Phí vượt của Raize giảm còn 30.000đ. Cập nhật số qua trạm theo đúng chiều đi, về ở <a href="#du-toan-tuyen">bảng so giá</a>.</p>
      <p>Raize phù hợp để đối chiếu chi phí khi nhóm ít người. Với 6 người tính cả người lái, hãy xem <a href="/thue-xe-7-cho-tu-lai-ha-noi">xe 7 chỗ</a> và kiểm tra cốp khi dựng hàng ghế ba. Nếu muốn nghỉ giữa đường thay vì về thẳng, thử tách ngày cuối và so với <a href="/blog/chi-phi-thue-xe-tu-lai-di-ba-be">phương án dừng ở Ba Bể trên hướng Bắc Kạn</a>.</p>`,
  },
  'yen-tu': {
    title: 'Thuê xe tự lái đi Yên Tử từ Hà Nội trong ngày',
    seoTitle: 'Thuê xe đi Yên Tử trong ngày từ Hà Nội, giá và bãi đỗ',
    seoDescription: 'Ước tính tiền xe 5 và 7 chỗ cho chuyến đi lễ Yên Tử, nơi gửi ô tô ở Hạ Kiệu và cách tính giờ rời bãi để kịp trả xe tại Hà Nội.',
    excerpt: ([a]) => `Đi Yên Tử trong ngày bằng Mazda 3 dự kiến hết ${money(a.total)} cho 280 km. Nếu hẹn trả xe lúc 20h và đường về mất 3 giờ, nên dành thêm một giờ và rời bãi lúc 16h.`,
    destinations: [],
    related: 'thue-xe-cho-nguoi-cao-tuoi-di-tinh',
    heading: 'Đi lễ cùng gia đình, chọn 5 hay 7 chỗ?',
    before: `<h2>Đi Yên Tử gửi ô tô ở đâu?</h2>
      <p>Đặt điểm đến trên bản đồ là <strong>bến xe Hạ Kiệu, Yên Tử, Quảng Ninh</strong>. Theo <a href="https://www.quangninh.gov.vn/Trang/ChiTietTinTuc.aspx?nid=162958">thông tin của tỉnh Quảng Ninh</a>, ô tô được miễn phí trông giữ tại đây đến hết 31/12/2026. Vì vậy ví dụ lấy 0đ tiền bãi. Đi sau mốc đó hoặc gửi ở bãi khác, hãy kiểm tra giá niêm yết và cộng vào ô chi phí.</p>
      <p>Giả sử từ chỗ nhận ở Hà Nội đến bến là 135 km mỗi lượt và đón thêm người mất 10 km. Dành 360.000đ cho đường bộ hai chiều. Phần đi bộ, đi xe điện nội khu hay lên núi tính riêng với xe thuê.</p>`,
    after: `<p>Nếu đi 4 người với túi nhỏ và đồ lễ gọn, Mazda 3 tiết kiệm 261.600đ trong ví dụ này. Khi nhà có 6 người hoặc mang xe đẩy, hãy hỏi kích thước cốp khi dựng hàng cuối và chọn chỗ để đồ trước khi lên đường.</p>
      <h2>Hẹn nhau ở đâu để kịp về Hà Nội?</h2>
      <p>Khi xuống xe, cả nhà cùng chụp vị trí dãy đỗ và chọn một điểm hẹn dễ nhận ra. Với lịch trả 20h, có thể tính ngược như sau.</p>
      <ul><li><strong>19h–20h</strong> dành cho ùn đường, đổ xăng và bàn giao.</li>
      <li><strong>16h–19h</strong> là 3 giờ lái xe giả định. Nếu bản đồ báo 3 giờ 40 phút, cần rời bãi lúc 15h20.</li>
      <li><strong>Trước lúc rời bãi 30 phút</strong> cả nhà tập trung, kiểm tra đồ và đi bộ ra xe. Tính riêng thời gian xuống núi để có mặt đúng hẹn.</li></ul>
      <p>Nếu muốn đi lễ sớm hơn giờ nhận 8h trong ví dụ, thử <a href="/blog/thue-xe-tu-lai-qua-dem-tinh-gia">nhận xe từ tối hôm trước</a> và so lại tiền thuê. Với ông bà đi cùng, cân nhắc thời gian nghỉ và <a href="/blog/thue-xe-cho-nguoi-cao-tuoi-di-tinh">cách chọn ghế dễ lên xuống</a>.</p>`,
  },
  'do-son': {
    title: 'Thuê xe tự lái Hà Nội đi Đồ Sơn trong ngày cho gia đình',
    seoTitle: 'Thuê xe Hà Nội đi Đồ Sơn trong ngày, giá xe 5 và 7 chỗ',
    seoDescription: 'Dự trù tiền thuê xe đi biển Đồ Sơn, xăng, cao tốc và bãi đỗ ở khu II. Tính phần tăng khi ghé Hải Phòng và kiểm tra hạn mức 300 km.',
    excerpt: ([a]) => `Gia đình 6 người đi biển Đồ Sơn trong ngày bằng Xpander 7 chỗ dự kiến hết ${money(a.total)}, khoảng 329.000đ/người. Lịch 280 km còn 20 km trước khi tính phí vượt.`,
    destinations: ['hai-phong'],
    related: 'chi-phi-thue-xe-tu-lai-di-hai-phong',
    heading: 'Tiền thuê, cao tốc và hai lượt đỗ xe',
    before: `<p>Đi thẳng từ Hà Nội ra biển và ăn gần bãi tắm sẽ khác lịch <a href="/blog/chi-phi-thue-xe-tu-lai-di-hai-phong">đi ăn nhiều điểm trong nội thành Hải Phòng</a>. Đo đường tới bãi định đỗ ở Đồ Sơn, rồi thêm chặng từ đó tới quán ăn nếu phải di chuyển ô tô.</p>
      <h2>Đỗ xe ở khu II hay đi thẳng đến Đồi Rồng?</h2>
      <ul><li><strong>Tắm biển khu II.</strong> <a href="https://cdn.haiphong.gov.vn/gov-hpg/PortalFolders/ImageUploads/QDS/167/N%C4%83m%202023/2.BaocaoTMTH_KH2023_DoSon.pdf#page=16">Tài liệu của Hải Phòng</a> có nêu bãi đỗ khu II. Khi tới nơi, theo chỉ dẫn vào bãi đang hoạt động. Hỏi giá theo lượt hay theo giờ và có phải mua vé mới nếu lấy xe đi ăn.</li>
      <li><strong>Ăn trưa tại Đồi Rồng.</strong> <a href="https://www.dulichdoson.net/nha-hang/8-nha-hang-hai-san-con-so-dragon-ocean-do-son">Nhà hàng Con Sò</a> giới thiệu có bãi cho xe du lịch. Nếu đặt bàn ở đây, hỏi trước lối vào và thời gian được để xe sau bữa ăn. Không mặc định bãi nhà hàng cho gửi cả ngày để đi biển.</li></ul>
      <p>Ví dụ 135 km mỗi chiều và 10 km đi ăn, đón người. Dự phòng 420.000đ đường bộ hai chiều và hai lần gửi xe, mỗi lần 30.000đ. Đây là khoản để dành, hãy thay bằng phí đúng nút ra cao tốc và bảng giá tại bãi.</p>`,
    after: `<h2>Ghé ăn ở Hải Phòng lúc về có vượt km không?</h2>
      <p>Nếu đổi đường về làm tăng 35 km, cả ngày chạy 315 km. Xpander vượt 15 km, thêm 45.000đ phí và 61.600đ xăng. Nếu phát sinh một lần gửi xe 30.000đ nữa, tổng tăng <strong>136.600đ</strong>, lên 2.109.400đ khi phí cao tốc giữ nguyên. Thử nhập 315 km và 510.000đ vào <a href="#du-toan-tuyen">bảng tính</a>.</p>
      <p>Nhà 6 người cần dùng hàng ghế ba. Đếm cả túi đồ ướt, phao đã xả hơi và xe đẩy khi hỏi chỗ để đồ. Khi tính giờ rời biển, cộng cả thời gian tắm tráng và quay lại bãi. Nếu muốn ở biển hai đêm, xem <a href="/blog/chi-phi-thue-xe-tu-lai-di-sam-son">dự toán đi Sầm Sơn 3 ngày</a>.</p>`,
  },
  'sam-son': {
    title: 'Chi phí thuê xe tự lái Hà Nội đi Sầm Sơn 3 ngày 2 đêm',
    seoTitle: 'Chi phí thuê xe đi Sầm Sơn 3 ngày từ Hà Nội',
    seoDescription: 'Bảng so Mazda 3 và Xpander 7 chỗ đi biển Sầm Sơn 3 ngày. Tính lít xăng, phí cao tốc, hai đêm đỗ xe và quãng đường ghé Thanh Hóa.',
    excerpt: ([a, b]) => `Với 380 km đi Sầm Sơn 3 ngày 2 đêm, dự toán là ${money(a.total)} cho Mazda 3 và ${money(b.total)} cho Xpander. Chênh lệch ${money(b.total - a.total)} gồm cả tiền thuê và xăng.`,
    destinations: ['sam-son', 'thanh-hoa'],
    related: 'ha-noi-di-sam-son-lai-xe-mat-bao-lau',
    heading: 'Bảng chi phí xe đi Sầm Sơn 3 ngày',
    before: `<p><a href="/di-dau/sam-son">Tuyến Hà Nội – Sầm Sơn</a> lấy mốc 340 km hai chiều. Với ba ngày ở biển, hãy tách những lần lấy xe ra khỏi khách sạn để tránh tính trùng quãng đường về.</p>
      <h2>380 km hết bao nhiêu lít xăng?</h2>
      <p>Ngày đầu đi 170 km đến khách sạn. Ngày giữa chạy 12 km ăn uống, đi chơi. Ngày về, nếu ghé nhà người thân ở Thanh Hóa khiến đường về dài 198 km thay vì 170 km thì chỉ cộng thêm 28 km. Cả chuyến bằng 340 + 12 + 28 = 380 km.</p>
      <p>Với giả định 7 lít/100 km, Mazda 3 cần khoảng <strong>26,6 lít</strong>. Xpander ở mức 8 lít/100 km cần <strong>30,4 lít</strong>. Nếu giá xăng cao hơn ví dụ 1.000đ mỗi lít, cộng lần lượt 26.600đ và 30.400đ.</p>`,
    after: `<h2>Khách sạn có bãi thì tiết kiệm được bao nhiêu?</h2>
      <p>Bảng dành 300.000đ cho cao tốc hai chiều theo hướng Pháp Vân – Cầu Giẽ đi Thanh Hóa và 50.000đ mỗi đêm gửi xe. Hỏi khách sạn bãi trong giá phòng có giữ chỗ cho xe 7 chỗ, cho ra vào nhiều lần và có tính phí sau giờ trả phòng không.</p>
      <p>Nếu cả hai đêm đã có bãi và không mất phí đỗ ở điểm khác, nhập 300.000đ cho đường và đỗ xe. Tổng Xpander còn <strong>3.968.800đ</strong>. Đi 6 người, mỗi người dự trù khoảng 661.500đ, chưa gồm phòng và ăn uống.</p>
      <h2>Nếu chỉ đi từ khách sạn ra bãi biển?</h2>
      <p>Đi bộ suốt thời gian lưu trú và về thẳng Hà Nội thì xe chạy khoảng 340 km. Bớt 40 km giúp giảm 61.600đ xăng Mazda 3 hoặc 70.400đ xăng Xpander. Số ngày thuê vẫn là ba nếu giữ nguyên giờ nhận và trả.</p>
      <p>Xem <a href="/blog/ha-noi-di-sam-son-lai-xe-mat-bao-lau">thời gian lái xe Hà Nội – Sầm Sơn</a> trước khi chốt giờ trả. Nếu chỉ nghỉ được một ngày, thử so với <a href="/blog/chi-phi-thue-xe-tu-lai-di-do-son">lịch đi biển Đồ Sơn trong ngày</a>.</p>`,
  },
};

export function provincialCostPosts(siteUrl) {
  return provincialTrips.map(trip => {
    const story = stories[trip.id];
    const pair = trip.cars.map(car => estimate(trip, car));
    const publishedAt = '2026-12-13T10:00:00+07:00';
    return {
      _id: 'static-' + trip.slug, slug: { current: trip.slug }, canonicalUrl: siteUrl + '/blog/' + trip.slug,
      publishedAt, updatedAt: publishedAt, categories: ['Chi phí chuyến đi'], author: 'Car Match',
      title: story.title, seoTitle: story.seoTitle, seoDescription: story.seoDescription, excerpt: story.excerpt(pair),
      body: [], bodyHtml: story.before + '<h2>' + story.heading + '</h2>' + comparison(trip, pair) + story.after,
      relatedDestinationSlugs: story.destinations, relatedPostSlugs: [story.related],
      relatedVehicleLinks: [{ label: 'Xem các tuyến tự lái từ Hà Nội', url: '/di-dau' }],
      ctaEnabled: true, ctaTitle: 'Đã chọn ngày đi ' + trip.name + '?',
      ctaDescription: 'Chọn ngày để so tiền thuê và chi phí cả chuyến. Nếu cần tư vấn, gửi lịch trình, số người và hành lý qua Zalo.',
      ctaPrimaryLabel: 'So giá theo lịch', ctaPrimaryUrl: '#du-toan-tuyen',
      ctaZaloLabel: 'Hỏi Car Match qua Zalo', ctaZaloUrl: 'https://zalo.me/0971163290',
    };
  });
}
