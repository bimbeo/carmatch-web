// Both the CMS and the bundled articles use these headings. Do not replace
// the editor's body or add a second copy when CMS content has caught up.
const revisedAt = '2026-12-13T09:00:00+07:00';
const examples = {
  'xe-nhan-roi-dip-tet-co-nen-cho-thue-khong': {
    before: 'So lợi ích dự kiến với việc giữ xe để dùng',
    title: 'Tách ngày rảnh thành hai đợt',
    body: 'Gia đình đi từ sáng 06/02 đến tối 08/02. Nếu chỉ rảnh từ 04/02 đến 10/02, thực tế bạn còn hai đợt 04–05/02 và 09–10/02. Hãy gửi hai khoảng riêng để tránh có người hỏi thuê xuyên qua ngày cần xe.',
  },
  'hop-tac-chu-xe-cho-thue-tet-can-gi': {
    before: 'Sau khi gửi, chuẩn bị cho bước kiểm tra thực tế',
    title: 'Một mô tả đủ để bắt đầu',
    body: '“Xe 5 chỗ, số tự động, đời 2024, đỗ ở Cầu Giấy. Có thể giao sau 18h ngày 03/02 và cần nhận lại trước 12h ngày 11/02. Tôi trực tiếp giao và nhận xe.” Kèm ảnh mới nhất của đúng xe và đánh dấu khoảng này trên <a href="/hop-tac-chu-xe-cho-thue-tet">lịch dành cho chủ xe</a>.',
  },
  'cho-thue-xe-ca-nhan-ngay-tet-co-an-toan-khong': {
    before: 'Thử hỏi về một tình huống cụ thể',
    title: 'Nếu người đến nhận thay đổi',
    body: 'Ví dụ, người hẹn ban đầu bận và nhờ người khác đến lấy chìa khóa. Hãy liên hệ lại đầu mối đã thống nhất, kiểm tra danh tính và cập nhật tên người nhận trong biên bản trước khi bàn giao. Lưu giờ xác nhận cùng các ảnh của buổi giao.',
  },
  'hop-dong-hop-tac-cho-thue-xe-can-dieu-khoan-gi': {
    before: 'Đưa lịch Tết đã chọn vào thỏa thuận',
    title: 'Kiểm tra cách xử lý một ngày gia hạn',
    body: 'Thử đặt tình huống xe cần trả tối mùng 4 nhưng khách muốn giữ đến sáng mùng 5. Tìm trong dự thảo ba thông tin gồm người có quyền đồng ý, cách tính phần thời gian thêm và thời điểm chủ xe được báo. Ghi rõ điểm còn thiếu trước khi ký.',
  },
  'doanh-thu-xe-nhan-roi-dip-tet-tinh-the-nao': {
    before: 'Kiểm tra cả trường hợp ít ngày có khách',
    title: 'Trừ phần chi phí thực sự phát sinh',
    body: 'Nếu bạn chi 300.000đ cho vệ sinh và đi lại, 3.500.000đ còn 3.200.000đ sau hai khoản này. Nếu chi phí đó đã được trừ trước khi chia, hãy yêu cầu bảng kê để tránh trừ lặp.',
  },
  'uy-thac-xe-theo-ngay-hay-cho-thue-theo-thang': {
    before: 'Cách hỏi Car Match để nhận hai phương án dễ so',
    title: 'Bao nhiêu ngày thuê thì hai phương án ngang nhau?',
    body: 'Giả sử sau chi phí, một phương án còn 600.000đ mỗi ngày có khách, phương án theo tháng còn 9 triệu đồng. Muốn bằng nhau cần 15 ngày có khách trong tháng đó. Nếu xe chỉ rảnh 12 ngày thì dù kín lịch cũng chưa đạt mốc này. Đây là phép so giả định.',
  },
  'xe-nao-phu-hop-khai-thac-dip-tet': {
    before: 'Đối chiếu lịch xe với đợt cao điểm',
    title: 'Ảnh nào giúp khách hình dung được cốp?',
    body: 'Đặt một vali đã đo cạnh miệng cốp, chụp ngang tầm sàn và ghi rõ số ghế đang dựng. Với xe 7 chỗ, xem <a href="/blog/thue-xe-7-cho-di-du-7-nguoi-va-hanh-ly">ví dụ đo ba vali</a> để biết vì sao ảnh cốp lúc gập ghế dễ làm khách ước lượng nhầm.',
  },
  'chuan-bi-xe-truoc-khi-cho-thue-tet': {
    before: 'Gửi các mốc thời gian cùng hồ sơ xe',
    title: 'Khi lịch bảo dưỡng trùng ngày giao',
    body: 'Nếu xưởng dự kiến trả lúc 16h ngày 03/02, đừng chốt giao khách lúc 16h cùng ngày. Hãy dự trù thời gian nhận xe, kiểm tra lại, chụp hiện trạng và đưa xe đến điểm hẹn. Báo khung giờ có thể bàn giao sau các bước này.',
  },
  'phat-nguoi-vetc-hu-hong-xe-hop-tac-xu-ly-the-nao': {
    before: 'Đặt đầu mối và mốc thông báo',
    title: 'Một giao dịch về sau ngày trả xe',
    body: 'Ví dụ, ứng dụng báo trừ tiền ngày 11/02 nhưng xe qua trạm lúc 19h ngày 10/02. Hãy đối chiếu thời điểm qua trạm với biên bản, biển số và mã giao dịch. Nếu khách đã thanh toán khi trả xe, đánh dấu khoản đó trong bảng kê để khỏi thu lại.',
  },
  'chu-xe-can-chuan-bi-gi-khi-ban-giao-xe-tet': {
    before: 'Khi nhận lại xe, so theo biên bản lúc giao',
    title: 'Một dòng ghi phụ kiện có thể kiểm đếm',
    body: '“Giao 1 chìa chính, chủ xe giữ chìa phụ. Trong cốp có 1 túi cáp sạc màu đen và 1 bơm điện, ảnh số 08.” Dùng tên tệp hoặc số ảnh để người nhận ca sau tìm đúng vật dụng trong bộ ảnh.',
  },
  'thue-xe-tu-lai-tet-2027-nen-dat-truoc-bao-lau': {
    before: 'Chuyển cọc sau khi biết điều kiện của lịch', alternate: 'Đối chiếu trước khi chuyển cọc',
    title: 'Nếu chỉ có ngày đi là chắc chắn',
    body: 'Ví dụ, nhà bạn nhận xe 04/02 và có thể về 10/02 hoặc 13/02. Thử lần lượt hai mốc trên <a href="/thue-xe-tu-lai-tet-ha-noi#calendar">lịch âm dương 2027</a>. Khi hỏi giá, ghi rõ mốc về muộn nhất để kiểm tra xe có thể giữ đủ cả khoảng hay không.',
  },
  'goi-thue-xe-tet-7-ngay-hay-10-ngay': {
    before: 'Đọc hai báo giá trên cùng cơ sở',
    title: 'Ba ngày thêm đáng giá bao nhiêu?',
    body: 'Lấy tổng của lịch 10 ngày trừ tổng của lịch 7 ngày, rồi chia ba. Ví dụ nếu chênh 2.400.000đ, mỗi ngày thêm tương đương 800.000đ. So với chi phí đi lại riêng ba ngày cuối và kiểm tra cả số km được thêm. Đây là ví dụ, chưa phải báo giá Tết.',
  },
  'thue-xe-ve-que-an-tet-nen-chon-xe-nao': {
    before: 'Từ phương án xe đến lịch nhận',
    title: 'Chiều về có thêm người',
    body: 'Nếu đi bốn người nhưng đón thêm hai ông bà về Hà Nội, hãy chọn sáu người ngay từ khi tìm xe. Thử <a href="/blog/carnival-di-6-nguoi-va-vali">xếp ghế và vali cho sáu người trên Carnival</a> trước khi tính có thể mang thêm bao nhiêu quà.',
  },
  'thue-xe-tet-cho-gia-dinh-5-7-nguoi': {
    before: 'So xe 7 chỗ đang có trên Car Match',
    title: 'Để lối lên hàng ghế cuối',
    body: 'Nếu bé dùng ghế cố định ở hàng giữa, kiểm tra xem ông bà có lên xuống được mà không tháo ghế của bé hay không. Thử cả lúc xe đẩy đã nằm trong cốp. Xem <a href="/blog/thue-xe-tu-lai-cho-gia-dinh-co-tre-nho">cách chọn xe khi có trẻ nhỏ</a>.',
  },
  'thue-xe-tet-co-nhieu-hanh-ly-chon-xe-nao': {
    before: 'So hai xe bằng cùng một danh sách đồ',
    title: 'Thùng quà mới là kiện khó xếp nhất',
    body: 'Một thùng cứng cao 60 cm có thể vướng phần cửa cốp vát dù đáy thùng lọt. Đo cả chiều cao, thử đổi sang hai thùng thấp hơn nếu đồ cho phép. Khi không gập được ghế, hãy <a href="/blog/thue-xe-7-cho-di-du-7-nguoi-va-hanh-ly">thử hai cách đặt vali cạnh nhau</a>.',
  },
  'thue-xe-dien-di-tet-co-phu-hop-khong': {
    before: 'Hỏi Car Match gì trước khi nhận xe điện?',
    title: 'Nhà người thân không có trụ sạc',
    body: 'Nếu dự kiến trả xe tối mùng 5, tìm trạm gần chỗ ăn trưa trước khi về Hà Nội. Kiểm tra giờ mở bãi dịp Tết và đường vào. Xem <a href="/blog/thue-xe-dien-khong-co-cho-sac-tai-nha">cách tính lùi giờ sạc</a> nếu phải chờ trụ.',
  },
  'nhan-tra-xe-tu-lai-dip-tet-can-luu-y-gi': {
    before: 'Khi trả xe, đối chiếu theo ảnh lúc nhận',
    title: 'Trả khi trời tối',
    body: 'Hẹn ở nơi đủ sáng, mở lại bộ ảnh lúc nhận và chụp cùng góc. Với xe điện, lưu đồng hồ tại điểm hẹn thay vì chỉ giữ ảnh ở trạm sạc. Dùng <a href="/blog/thue-xe-dien-tra-xe-can-bao-nhieu-pin">công cụ so mức pin</a> để kiểm tra trước khi ký.',
  },
  'thue-xe-tet-ha-noi-di-tinh-can-bao-truoc-gi': {
    before: 'Nếu đổi tuyến trong chuyến',
    title: 'Thêm một điểm ghé chiều về',
    body: 'Từ trục chính rẽ vào thăm họ hàng 35 km rồi quay ra cùng đường sẽ thêm 70 km. Nếu chỉ còn 40 km trong hạn mức, hãy dự trù tiền của 30 km vượt và thời gian đi lại. Nếu về trễ, dùng <a href="/blog/thue-xe-tu-lai-doi-gio-doi-ngay">mẫu tin xin đổi giờ trả</a>.',
  },
};

export function withTetExample(post) {
  const example = examples[post.slug.current];
  const html = post.bodyHtml;
  if (!example?.title || !html || html.includes(example.title) ||
      Date.parse(post.updatedAt || post.publishedAt) > Date.parse(revisedAt)) return post;
  const headings = [example.before, example.alternate].filter(Boolean);
  const anchor = headings.map(text => '<h2>' + text + '</h2>').find(tag => html.includes(tag));
  if (!anchor) return post;
  const section = `<h2>${example.title}</h2>\n<p>${example.body}</p>\n`;
  return { ...post, updatedAt: revisedAt, bodyHtml: html.replace(anchor, section + anchor) };
}
