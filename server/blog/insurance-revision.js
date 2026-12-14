import { insurancePolicy } from '../../src/data/rentalSupport.mjs';

const slug = 'bao-hiem-xe-thue-chi-tra-nhung-gi';
const reviewedVersion = '2026-12-11T02:22:36.622401+00:00';
const summary = {
  title: 'Bảo hiểm xe thuê chi trả gì? Hiểu đúng mức miễn thường',
  categories: ['Bảo hiểm xe thuê'],
  excerpt: insurancePolicy,
};

// Match the exact CMS snapshot. A later edit must win in both the list and the article.
export function insuranceSummary(row) {
  return row.slug === slug && row.updated_at === reviewedVersion ? summary : {};
}

export function refreshInsurancePost(post) {
  if (post.slug?.current !== slug ||
      (post.updatedAt !== reviewedVersion && post._id !== 'static-aeo-rental-insurance-coverage')) return post;
  return {
    ...post, ...summary, updatedAt: '2026-12-13T17:30:00+07:00',
    seoTitle: 'Mức miễn thường khi thuê xe tự lái là gì? Ví dụ khấu trừ',
    seoDescription: 'Hai ví dụ về mức miễn thường có khấu trừ. Hỏi đúng về bảo hiểm vật chất, va chạm, ngập nước và khoản người thuê chịu trước khi đặt xe.',
    ctaTitle: 'Bạn muốn kiểm tra bảo hiểm của xe nào?',
    ctaDescription: 'Chọn mẫu xe và ngày thuê. Nhắn Car Match để xác nhận bảo hiểm vật chất, mức miễn thường và điều khoản thuê trước khi đặt.',
    ctaPrimaryUrl: '#lich-thue', ctaPrimaryLabel: 'Chọn xe theo lịch',
    relatedPostSlugs: ['xe-thue-tu-lai-gap-su-co-tai-nan-hong-xe-lam-gi', 'co-duoc-cho-nguoi-khac-lai-xe-thue-khong', 'bien-ban-ban-giao-xe-thue-can-co-gi'],
    body: [],
    bodyHtml: `<p><strong>Mức miễn thường có khấu trừ là phần tổn thất người được bảo hiểm tự chịu theo từng vụ.</strong> Khi bạn thuê xe, hãy xem thêm hợp đồng thuê để biết phần nào do bạn trả. Chỉ nhìn số tiền miễn thường trên giấy bảo hiểm sẽ chưa đủ.</p>
      <h2>Xe có bảo hiểm thì ai trả tiền sửa khi va quệt?</h2>
      <p>Nếu quệt vào một xe khác, hãy tách thiệt hại của bên kia và vết xước trên xe bạn thuê. Mỗi phần cần kiểm tra một loại bảo hiểm khác nhau.</p>
      <ul>
        <li><strong>Trách nhiệm dân sự bắt buộc.</strong> Phạm vi gồm trách nhiệm đối với thiệt hại về sức khỏe, tính mạng, tài sản của bên thứ ba và về sức khỏe, tính mạng của hành khách theo điều kiện quy định. Giấy chứng nhận này không tự động thanh toán tiền sửa chính xe thuê. Xem <a href="https://datafiles.chinhphu.vn/cpp/files/vbpq/2026/11/64-vbhn-btc.signed.pdf#page=6">Điều 5 và Điều 7, văn bản hợp nhất 64/VBHN-BTC của Bộ Tài chính</a>.</li>
        <li><strong>Bảo hiểm vật chất xe.</strong> Hỏi chiếc xe được giao có hợp đồng còn hiệu lực trong kỳ thuê hay không, áp dụng cho mục đích cho thuê tự lái thế nào và những tổn thất nào thuộc phạm vi. Kiểm tra lại khi đổi xe, kể cả hai chiếc cùng mẫu.</li>
      </ul>
      <h2>Miễn thường 1 triệu đồng có phải lúc nào cũng trả 1 triệu?</h2>
      <p>Giả sử hợp đồng quy định miễn thường có khấu trừ cố định 1.000.000đ mỗi vụ và không có điều chỉnh nào khác. Dùng giá trị tổn thất đã được chấp nhận thuộc phạm vi bảo hiểm để tính, vì báo giá ban đầu của gara có thể khác.</p>
      <table><thead><tr><th>Tổn thất đủ điều kiện</th><th>Phần tự chịu</th><th>Còn lại sau khấu trừ</th></tr></thead><tbody>
        <tr><td>5.000.000đ</td><td>1.000.000đ</td><td>4.000.000đ</td></tr>
        <tr><td>700.000đ</td><td>700.000đ</td><td>0đ</td></tr>
      </tbody></table>
      <p>Ở dòng thứ hai, thiệt hại thấp hơn mức khấu trừ. Con số một triệu không phải phí cố định mỗi lần xe xước. Với vụ nằm ngoài phạm vi bảo hiểm, bảng trên không áp dụng. Xem cách định nghĩa trong <a href="https://www.baominh.com.vn/uploads/source/File%20t%C3%A0i%20li%E1%BB%87u/xe%20co%20gioi/2025/2025-06-27%20%28QD%20so%201414-2025-BM-XCG%20v.v%20Ban%20hanh%20Quy%20tac-dieu%20khoan%20BHTN%20xe%20O%20to%29.pdf#page=6">quy tắc bảo hiểm ô tô của Bảo Minh</a>. Các số trong bảng chỉ để minh họa.</p>
      <h2>Xe ngập nước hoặc hỏng động cơ có được chi trả?</h2>
      <p>Hỏi riêng về xe đỗ bị ngập, nước vào nội thất và hư hỏng động cơ do nước khi xe đang chạy. Yêu cầu xem điều khoản bổ sung, loại trừ và mức khấu trừ riêng nếu có. Ví dụ, <a href="https://baoviet.com.vn/insurance1/Uploads/Library/QT%20BH%20VAT%20CHAT%20O%20TO_9888_2018.pdf#page=15">quy tắc của Bảo Việt có điều khoản 03-BVVC về ngập nước</a>. Các tài liệu của doanh nghiệp bảo hiểm ở đây chỉ minh họa cách đọc. Cần đối chiếu hợp đồng của đúng xe tại Car Match.</p>
      <h2>Trước khi đặt xe, nên yêu cầu xác nhận những gì?</h2>
      <ol>
        <li>Đúng xe, thời hạn bảo hiểm, mục đích sử dụng và điều kiện với <a href="/blog/co-duoc-cho-nguoi-khac-lai-xe-thue-khong">người lái thứ hai</a>.</li>
        <li>Mức tự chịu tính theo số tiền hay tỷ lệ, theo từng vụ hay cách khác. Hỏi riêng phần bạn chịu theo hợp đồng thuê, kể cả khi bảo hiểm từ chối.</li>
        <li>Số cần gọi khi có sự cố, thời hạn thông báo, cách giám định và ai xác nhận việc đưa xe đi sửa.</li>
      </ol>
      <blockquote>Nhờ Car Match kiểm tra xe [mẫu xe] cho lịch [ngày nhận và trả]. Nếu va quệt, phần bảo hiểm khấu trừ là bao nhiêu và theo điều khoản nào tôi phải chịu khoản đó? Trường hợp ngập nước được xử lý thế nào?</blockquote>
      <p>Nếu đã có va chạm, ưu tiên an toàn, liên hệ Car Match qua <a href="tel:0971163290">0971 163 290</a> và làm theo hướng dẫn báo tổn thất trước khi tự thỏa thuận sửa chữa. Xem <a href="/blog/xe-thue-tu-lai-gap-su-co-tai-nan-hong-xe-lam-gi">các bước khi xe gặp sự cố</a> và <a href="/chinh-sach">trách nhiệm khi thuê xe</a>.</p>`,
  };
}
