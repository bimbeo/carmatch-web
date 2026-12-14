import { rentalPosts } from './family-posts.mjs';
import { cleaningPolicy, lostItemPolicy } from '../src/data/rentalSupport.mjs';

const guides = [
  {
    slug: 'dat-xe-ma-mau-da-chon-khong-con',
    category: 'Giấy tờ và đặt cọc',
    title: 'Đã cọc nhưng mẫu xe đã chọn không còn, nên làm gì?',
    seoTitle: 'Hết mẫu xe tự lái đã đặt, đổi xe và xử lý cọc thế nào?',
    seoDescription: 'Xe đã cọc bị hủy sát giờ nhận? So giá, hạn mức km, hành lý và cách chuyển hoặc hoàn cọc trước khi đồng ý đổi xe tại Hà Nội.',
    excerpt: 'Xe thay đắt hơn 100.000đ mỗi ngày có thể khiến chuyến hai ngày tăng 320.000đ. Hãy so cả hạn mức km trước khi đồng ý đổi.',
    ctaTitle: 'Bạn cần giữ giờ đi hay giữ đúng mẫu xe?',
    ctaDescription: 'Gửi mã đặt, giờ muộn nhất có thể nhận và yêu cầu về chỗ ngồi, hành lý để Car Match kiểm tra phương án.',
    relatedPostSlugs: ['huy-lich-thue-xe-co-duoc-hoan-coc-khong', 'thue-xe-tu-lai-doi-gio-doi-ngay', 'thue-xe-tu-lai-duoc-di-bao-nhieu-km-moi-ngay'],
    bodyHtml: `<p><strong>Nếu chủ xe báo hủy sát giờ, giữ lại xác nhận đặt xe và liên hệ Car Match ngay.</strong> Hỏi rõ chiếc xe bị trễ hay không thể giao trong cả kỳ thuê. Nếu bạn đã cọc, hãy làm rõ khoản tiền này trước khi nhận mẫu khác hoặc chuyển thêm tiền.</p>
      <h2>Bạn đã giữ đúng mẫu hay một nhóm xe tương đương?</h2>
      <p>Mở tin nhắn chốt đơn. Dòng “Mazda 3 đời 2018, nhận ở Times City lúc 8h” khác với “xe 5 chỗ tự động”. Nếu đã hẹn đúng xe, đề nghị ghi lại thay đổi. Nếu đặt theo nhóm, vẫn cần xem chiếc thay thế có đáp ứng chuyến đi của bạn hay không.</p>
      <ol>
        <li><strong>Chốt giới hạn thời gian.</strong> Ví dụ, bạn cần rời Hà Nội trước 9h để đón người thân. Hỏi giờ có thể bàn giao xong, kể cả thời gian kiểm tra xe và ký nhận.</li>
        <li><strong>Kiểm tra chỗ ngồi và cốp.</strong> Gửi số người, số vali lớn và kích thước xe đẩy khi gập. Hai xe cùng 5 chỗ có thể khác chiều rộng cửa cốp.</li>
        <li><strong>So cùng điều kiện.</strong> Yêu cầu ảnh xe thay, đời xe, nhiên liệu, điểm nhận trả, số km, phụ phí, bảo hiểm, cọc và tổng tiền cho đúng lịch cũ.</li>
      </ol>
      <p><a href="#lich-thue">So giá Mazda 3 và Raize cho cùng ngày nhận, trả</a>. Lịch hiển thị giúp bạn cân nhắc. Car Match cần kiểm tra lại xe thực tế trước khi xác nhận đổi.</p>
      <h2>Chuyến 540 km trong hai ngày chênh bao nhiêu?</h2>
      <p>Ví dụ hai xe xăng cùng nhận và trả tại một điểm ở Hà Nội, được cộng dồn hạn mức hai ngày. Giả sử phí vượt là 3.000đ/km. Hãy kiểm tra điều kiện này trên báo giá của từng xe.</p>
      <table><thead><tr><th>Khoản so sánh</th><th>Mazda 3 2018</th><th>Raize 2022</th></tr></thead><tbody>
        <tr><td>Đơn giá giả định</td><td>800.000đ/ngày</td><td>900.000đ/ngày</td></tr>
        <tr><td>Hạn mức 2 ngày</td><td>300 × 2 = 600 km</td><td>250 × 2 = 500 km</td></tr>
        <tr><td>Phần vượt</td><td>0đ</td><td>40 × 3.000 = 120.000đ</td></tr>
        <tr><td>Tiền thuê và vượt km</td><td>1.600.000đ</td><td>1.920.000đ</td></tr>
      </tbody></table>
      <p>Chênh 200.000đ tiền thuê cộng 120.000đ vượt km. Nếu đã chuyển 500.000đ và hai bên đồng ý tính hết số đó vào tiền thuê Raize, phần còn lại cho hai khoản trên là 1.420.000đ. Xăng, phí đường và giao nhận tính riêng. Nếu tính km theo từng ngày, hãy gửi cả quãng đường dự kiến mỗi ngày.</p>
      <h2>Nếu không có xe thay phù hợp thì sao?</h2>
      <p>Đề nghị xác nhận bên nào không thể thực hiện lịch, phương án đổi giờ, đổi xe hoặc xử lý cọc theo thỏa thuận ban đầu. Nếu được hoàn, hỏi rõ số tiền, thời điểm và kênh nhận. Đừng tự hủy đơn khi bên giao xe vừa báo hết xe mà hai bên chưa ghi nhận nguyên nhân.</p>
      <blockquote>Đơn [mã] đã cọc [số tiền]. Tôi cần nhận xong trước [giờ], đi [số km] với [số người và hành lý]. Nhờ gửi mẫu thay, tổng mới và cách tính tiền đã cọc. Nếu không có xe phù hợp, khoản cọc sẽ được xử lý thế nào?</blockquote>
      <p>Chỉ xác nhận đồng ý khi bạn đã có phương án bằng văn bản. Xem thêm <a href="/blog/huy-lich-thue-xe-co-duoc-hoan-coc-khong">điều kiện hoàn cọc khi hủy lịch</a> và <a href="/chinh-sach">chính sách thuê xe</a>.</p>`,
  },
  {
    slug: 'thue-xe-tu-lai-nhan-tra-xang-the-nao',
    category: 'Giao nhận xe',
    title: 'Thuê xe tự lái nhận nửa bình xăng thì trả thế nào?',
    seoTitle: 'Thuê xe tự lái nhận trả xăng thế nào? Cách đối chiếu vạch',
    seoDescription: 'Nhận xe 4/8 vạch, trả 3/8 vạch thì tính thế nào? Xem ảnh đồng hồ, mẫu ghi biên bản và dự toán tiền xăng theo quãng đường.',
    excerpt: 'Nếu biên bản yêu cầu trả đúng mức đã nhận, nhận nửa bình thì trả nửa bình. Một vạch thiếu chưa cho biết bạn phải bù bao nhiêu lít.',
    ctaTitle: 'Ước tính tiền xăng trước chuyến đi',
    ctaDescription: 'Mở phần tính xăng và thay số km, mức tiêu thụ, giá mỗi lít. Khi nhận xe, hỏi lại loại nhiên liệu và mốc trả.',
    relatedPostSlugs: ['bien-ban-ban-giao-xe-thue-can-co-gi', 'thue-xe-dien-tra-xe-can-bao-nhieu-pin', 'can-chup-nhung-gi-khi-nhan-xe-tu-lai'],
    bodyHtml: `<p>Trước khi rời điểm nhận, cùng người giao xe đọc vạch xăng và ghi rõ mức cần trả. Nếu bàn giao 4/8 vạch nhưng phiếu lại ghi “đầy bình”, hãy đề nghị sửa ngay và giữ ảnh hai bên đã xác nhận.</p>
      <h2>Giá thuê ô tô có bao xăng không?</h2>
      <p>Khi lập ngân sách, hãy tính riêng xăng đi đường trừ khi báo giá ghi rõ đã bao gồm. Trước khi đặt, hỏi loại xăng, quy ước trả theo vạch hay đầy bình, cách tính lượng thiếu, đơn giá và phí đổ hộ nếu có. Cũng nên hỏi trước nếu bạn định đổ nhiều hơn mức nhận.</p>
      <h2>Chụp đồng hồ thế nào để so được hai lần?</h2>
      <figure class="family-photo"><img src="/generated/blog-artwork/digital-fuel-gauge.webp" width="800" height="600" alt="Đồng hồ Hyundai Elantra với các vạch xăng sáng đến chữ F bên phải và số ODO tính bằng dặm" loading="lazy" decoding="async" style="max-width:100%;height:auto"><figcaption>Thang E–F bên phải đang báo đầy. Bên trái là nhiệt độ. Ảnh này dùng dặm, ví dụ dưới dùng km. <a href="https://commons.wikimedia.org/wiki/File:Digital_Fuel_Gauge.jpg">Digital Fuel Gauge, Deloreanman14</a> · <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a> · Đã thu nhỏ và chuyển WebP, giữ cùng giấy phép.</figcaption></figure>
      <p>Đỗ trên mặt phẳng, chờ đồng hồ ổn định rồi chụp cả số km tích lũy (ODO) và thang xăng. Đọc đúng đơn vị và tránh lấy số km xe dự đoán còn đi được làm mốc. Khi trả, chụp lại cùng góc và giữ hóa đơn lần đổ cuối.</p>
      <h2>Mẫu ghi nhận khi trả thiếu một vạch</h2>
      <table><thead><tr><th>Nội dung</th><th>Nhận lúc 8h</th><th>Trả lúc 20h</th></tr></thead><tbody>
        <tr><td>Công tơ mét</td><td>40.120 km</td><td>40.300 km</td></tr>
        <tr><td>Thang xăng</td><td>4/8 vạch</td><td>3/8 vạch</td></tr>
        <tr><td>Ghi chú</td><td>Trả ở mức 4/8</td><td>Thiếu 1 vạch, chờ đối chiếu</td></tr>
      </tbody></table>
      <p>Nếu còn thời gian, hỏi người nhận xe xem bạn có thể đổ bổ sung rồi cùng kiểm tra lại không. Nếu bên giao nhận đổ hộ, yêu cầu ghi cách xác định lượng bù, đơn giá, chứng từ và khoản dịch vụ đã thỏa thuận. Tránh lấy dung tích bình chia tám để tính tiền cho một vạch.</p>
      <h2>Đi 180 km thì nên dự trù bao nhiêu tiền xăng?</h2>
      <p>Với mức tiêu thụ giả định 7 lít/100 km và giá minh họa 22.000đ/lít, chuyến trên dùng khoảng 180 × 7 ÷ 100 = 12,6 lít, tương đương <strong>277.200đ cho cả chuyến</strong>. Nếu đã đổ dọc đường, không thể dùng số này để thu thêm khi trả.</p>
      <p><a href="#lich-thue">Thử tính với quãng đường của bạn</a>. Xem <a href="/chinh-sach">các khoản phát sinh</a> và <a href="/blog/bien-ban-ban-giao-xe-thue-can-co-gi">mẫu biên bản giao nhận</a>. Với xe điện, đối chiếu <a href="/blog/thue-xe-dien-tra-xe-can-bao-nhieu-pin">mức pin cần trả</a>.</p>`,
  },
  {
    slug: 'phi-ve-sinh-xe-tu-lai-tinh-khi-nao',
    category: 'Phụ phí',
    title: 'Trả xe thuê tự lái bị bẩn, khi nào có phí vệ sinh?',
    seoTitle: 'Phí vệ sinh xe thuê tự lái khi có cát, lông thú hoặc mùi',
    seoDescription: 'Cần chụp gì khi nhận và trả xe? Xem cách đối chiếu cát ở sàn, ghế ướt, lông thú cưng và mùi thuốc trước khi thống nhất phí vệ sinh.',
    excerpt: cleaningPolicy,
    ctaTitle: 'Sắp đi biển hoặc đưa thú cưng đi cùng?',
    ctaDescription: 'Chọn xe, rồi hỏi Car Match về quy định của đúng chiếc xe và cách bàn giao sau chuyến đi.',
    relatedPostSlugs: ['co-duoc-mang-thu-cung-len-xe-thue-khong', 'co-duoc-hut-thuoc-tren-xe-thue-khong', 'can-chup-nhung-gi-khi-nhan-xe-tu-lai'],
    bodyHtml: `<p>Một ít cát trên thảm tháo rời và nước biển ngấm vào đệm ghế cần cách xử lý khác nhau. Khi được báo có phí, hãy cùng người nhận xe xác định phần nào mới bị bẩn, cần làm sạch ra sao và hai bên đã thống nhất gì lúc giao xe.</p>
      <h2>Ba chỗ dễ bỏ sót trong ảnh nhận xe</h2>
      {{floor}}
      <ul>
        <li><strong>Thảm và rãnh sàn.</strong> Chụp rộng cả khoang chân rồi chụp gần mép thảm. Ghi lại bùn khô hoặc cát đã có ở hàng ghế sau.</li>
        <li><strong>Mặt ghế và khe ghế.</strong> Chụp riêng vết ố, phần đệm còn ẩm hoặc lông bám trong khe. Ghi rõ ghế bên nào và hàng thứ mấy.</li>
        <li><strong>Cốp và mép cửa.</strong> Chụp lúc chưa xếp đồ. Sau khi dỡ vali, kiểm tra lại chỗ đặt túi đồ bơi, hải sản hoặc xe đẩy.</li>
      </ul>
      <h2>Đi biển, mang thú cưng hay gặp mùi thuốc thì xử lý thế nào?</h2>
      <p><strong>Đi biển về Hà Nội.</strong> Bỏ đồ ướt vào túi kín trước khi lên xe. Khi trả, lấy đồ ra khỏi cốp, gom rác và kiểm tra sàn. Nếu nước đã thấm vào ghế, báo ngay vị trí và thời điểm. Hỏi trước khi tự thuê dịch vụ giặt ghế.</p>
      <p><strong>Mang chó mèo.</strong> Hỏi trước <a href="/blog/co-duoc-mang-thu-cung-len-xe-thue-khong">xe nào nhận thú cưng</a>, yêu cầu về lồng hoặc tấm lót và cách xử lý lông, mùi. Đồng ý cho mang thú cưng không có nghĩa là đã bao gồm chi phí làm sạch.</p>
      <p><strong>Mùi thuốc.</strong> Ảnh không ghi lại được mùi. Nếu vừa mở cửa đã thấy mùi, mời người giao xe kiểm tra cùng và ghi vào biên bản ngay. Xem <a href="/blog/co-duoc-hut-thuoc-tren-xe-thue-khong">quy định hút thuốc</a> trước khi nhận xe.</p>
      <h2>Nếu hai bên chưa thống nhất khoản phí?</h2>
      <p>Ví dụ ảnh lúc nhận đã có vệt nâu dưới chân ghế phụ, còn khi trả phát hiện thêm vệt ướt ở ghế sau. Tách riêng hai vị trí, ghi tình trạng đã có và phần mới cần xử lý. Đề nghị nhận nội dung công việc và chi phí dự kiến trước khi chốt.</p>
      <blockquote>Nhờ anh chị đối chiếu ảnh lúc nhận và lúc trả, ghi rõ vị trí cần vệ sinh, hạng mục làm sạch và căn cứ tính phí. Mình xin lưu lại phần đã thống nhất và phần còn chờ xác nhận.</blockquote>
      <p>Giữ ảnh gốc cùng <a href="/blog/can-chup-nhung-gi-khi-nhan-xe-tu-lai">bộ ảnh bàn giao</a>. Nếu chưa chốt được ngay, ghi đầu mối và thời gian phản hồi vào biên bản. Xem thêm <a href="/chinh-sach">chính sách phụ phí</a>.</p>`,
  },
  {
    slug: 'de-quen-do-tren-xe-thue-tu-lai',
    category: 'Giao nhận xe',
    title: 'Để quên đồ trên xe thuê tự lái, liên hệ ai để tìm lại?',
    seoTitle: 'Quên đồ trên xe thuê tự lái? Cách báo và hẹn nhận lại',
    seoDescription: 'Liên hệ Car Match khi quên túi, ví hoặc giấy tờ sau khi trả xe. Có mẫu tin nhắn báo vị trí, giờ bàn giao và cách hẹn nhận lại nếu tìm thấy.',
    excerpt: lostItemPolicy,
    ctaTitle: 'Cần báo đồ thất lạc?',
    ctaDescription: 'Gọi 0971 163 290 hoặc nhắn Zalo kèm giờ trả xe và vị trí nghi để quên. Bạn không cần đặt xe mới để báo mất đồ.',
    relatedPostSlugs: ['bien-ban-ban-giao-xe-thue-can-co-gi', 'bao-lau-sau-khi-tra-xe-duoc-hoan-coc'],
    bodyHtml: `<p><strong><a href="tel:0971163290">Gọi 0971 163 290</a> hoặc <a href="https://zalo.me/0971163290">nhắn Zalo cho Car Match</a></strong> ngay khi phát hiện thiếu đồ. Bạn có thể báo trước giờ và điểm trả xe rồi bổ sung mã đơn sau.</p>
      <h2>Tin nhắn báo quên đồ cần ghi gì?</h2>
      <blockquote>Mình vừa trả xe [mẫu xe hoặc biển số], mã [mã yêu cầu], lúc [giờ, ngày] ở [điểm trả]. Mình để quên [đồ vật, màu, dấu hiệu riêng], có thể ở [vị trí]. Nhờ Car Match kiểm tra giúp và báo lại qua số đặt xe.</blockquote>
      <p>Chẳng hạn, “túi vải xanh, quai có nút thắt, ở ngăn bên trái cốp khi nhìn từ phía sau xe” sẽ giúp người kiểm tra tìm đúng ngăn. Nếu quên ví hoặc giấy tờ, chỉ cần nêu loại giấy tờ và mô tả bao đựng trong tin nhắn đầu tiên. Tránh đăng ảnh căn cước, số thẻ hoặc mã đặt xe lên nhóm công khai.</p>
      <h2>Nên nhờ kiểm tra chỗ nào?</h2>
      {{rails}}
      <ul>
        <li><strong>Điện thoại, chìa khóa hoặc ví.</strong> Nêu rõ bên lái hay bên phụ, khe giữa ghế và bệ tì tay, hộc cửa hoặc khay sạc.</li>
        <li><strong>Kính, giấy tờ hoặc máy tính bảng.</strong> Nhớ lại lần cuối bạn dùng món đồ, nhất là lúc cất vé ở tấm chắn nắng hoặc nhét giấy vào túi lưng ghế trước.</li>
        <li><strong>Túi nhỏ sau chuyến đi đông người.</strong> Hỏi người ngồi hàng cuối và người dỡ hành lý. Báo nếu đã gập ghế hoặc đặt túi dưới tấm che cốp.</li>
      </ul>
      <h2>Car Match xác minh và hẹn nhận lại thế nào?</h2>
      <p>Car Match liên hệ người đã nhận xe để kiểm tra theo mô tả. Nếu có vật tương tự, bạn có thể được hỏi thêm về dấu hiệu riêng để đối chiếu. Khi tìm thấy và xác nhận đúng món đồ, hai bên hẹn thời gian, địa điểm và người giao lại.</p>
      <p>Hãy chờ xác nhận trước khi quay lại điểm trả vì xe có thể đã di chuyển. Nếu chưa tìm thấy, bổ sung vị trí ngồi hoặc ảnh món đồ nếu có và kiểm tra cả xe nối chuyến. Việc báo mất không bảo đảm sẽ tìm thấy đồ.</p>
      <p>Để tra lại giờ và nơi đã trả xe, xem bản <a href="/blog/bien-ban-ban-giao-xe-thue-can-co-gi">biên bản bàn giao</a> và <a href="/chinh-sach">quy định giao nhận</a>.</p>`,
  },
];

const photos = {
  floor: ['42e35752-fd5b-4563-b102-7bcf36a4a015-9e25a05073497db1.webp', 960, 1280, 'Ghế trước và thảm sàn trên Mazda 3', 'Ảnh minh họa góc chụp ghế và sàn Mazda 3 trước khi xếp đồ. Ảnh Car Match.'],
  rails: ['5e55fb77-5c0c-4111-a80f-85fd62a6c15b-8040e7983688a73f.webp', 1400, 1050, 'Ray trượt và khoảng sàn cạnh ghế Kia Carnival', 'Với Carnival, nhớ chỉ rõ hàng ghế và phía cửa trượt để người nhận xe kiểm tra dọc ray ghế. Ảnh Car Match.'],
};

export function supportPosts(siteUrl, gallery) {
  return rentalPosts(guides, photos, '2026-12-13T17:30:00+07:00', siteUrl, gallery)
    .map(({ category, ...post }) => ({
      ...post, categories: [category],
      ...(post.slug.current === 'de-quen-do-tren-xe-thue-tu-lai'
        ? { ctaPrimaryUrl: 'tel:0971163290', ctaPrimaryLabel: 'Gọi báo quên đồ', ctaZaloLabel: 'Báo quên đồ qua Zalo' }
        : {}),
    }));
}
