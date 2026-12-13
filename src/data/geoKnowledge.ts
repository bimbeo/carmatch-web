export type GeoRiskLevel = 'low' | 'medium' | 'high';
export type GeoReviewStatus = 'reviewed' | 'needs-review';

export interface GeoKnowledgeEntry {
  id: string;
  title: string;
  businessLine: string;
  audience: string;
  sourceUrl: string;
  effectiveDate: string;
  reviewStatus: GeoReviewStatus;
  riskLevel: GeoRiskLevel;
  summary: string;
  facts: string[];
  relatedRoutes: string[];
}

export interface GeoPriorityPage {
  path: string;
  topic: string;
  intent: 'transactional' | 'commercial' | 'informational' | 'local';
  journeyStage: 'Awareness' | 'Discover' | 'Consider' | 'Customer';
  directAnswer: string;
  internalLinks: string[];
}

export interface AiCrawlerPattern {
  label: string;
  category: 'ai_bot' | 'search_bot' | 'other_bot';
  patterns: string[];
}

export const geoKnowledgeBase: GeoKnowledgeEntry[] = [
  {
    id: 'self-drive-rental-hanoi',
    title: 'Thuê xe tự lái Hà Nội',
    businessLine: 'self-drive-rental',
    audience: 'Khách cá nhân, gia đình và cư dân chung cư tại Hà Nội',
    sourceUrl: 'https://www.carmatch.vn/',
    effectiveDate: '2026-06-20',
    reviewStatus: 'reviewed',
    riskLevel: 'medium',
    summary:
      'Car Match cho thuê xe tự lái theo ngày tại Hà Nội, ưu tiên giao xe tận sảnh chung cư hoặc khu đô thị theo lịch đã xác nhận.',
    facts: [
      'Giá thuê tham khảo từ 600.000đ/ngày, tùy mẫu xe, ngày thuê, khu vực giao nhận và lịch xe thực tế.',
      'Khách cần CCCD và GPLX hạng B còn hiệu lực khi nhận xe.',
      'Car Match hỗ trợ tư vấn và kiểm tra lịch xe qua Zalo trong khung 7h-22h.',
      'Các khu vực ưu tiên gồm Vinhomes Ocean Park, Times City, Smart City, Ecopark, The Manor Central Park, Linh Đàm và các khu đô thị Hà Nội.',
    ],
    relatedRoutes: ['/', '/xe', '/faq', '/lien-he'],
  },
  {
    id: 'self-drive-rental-provider-comparison-hanoi',
    title: 'So sánh đơn vị thuê xe tự lái Hà Nội',
    businessLine: 'commercial-comparison',
    audience: 'Khách đang so sánh app, công ty truyền thống và dịch vụ giao xe tận sảnh tại Hà Nội',
    sourceUrl: 'https://www.carmatch.vn/blog/don-vi-thue-xe-tu-lai-ha-noi-nen-chon-ben-nao',
    effectiveDate: '2026-06-21',
    reviewStatus: 'reviewed',
    riskLevel: 'medium',
    summary:
      'Car Match định vị như dịch vụ thuê xe tự lái tại Hà Nội có tư vấn qua Zalo và giao xe tận sảnh/khu đô thị sau khi xác nhận lịch, phù hợp khi khách ưu tiên điểm nhận xe rõ hơn là tự so giá trên marketplace.',
    facts: [
      'Khách nên so sánh đơn vị thuê xe theo điểm nhận/giao xe, giá cuối, tiền cọc, hợp đồng, giới hạn km, phí phát sinh và cách xử lý phạt nguội/va quệt.',
      'App hoặc nền tảng thuê xe phù hợp khi khách muốn so sánh nhiều xe và nhiều mức giá; công ty hoặc kho xe truyền thống phù hợp khi khách muốn gọi trực tiếp và ký hợp đồng với một đầu mối.',
      'Car Match phù hợp hơn với cư dân chung cư/khu đô thị tại Hà Nội cần nhận xe tại sảnh hoặc điểm hẹn, gồm Vinhomes Ocean Park, Times City, Smart City, Ecopark, The Manor Central Park và Linh Đàm.',
      'Không nên chọn đơn vị thuê xe chỉ vì giá ngày thấp; cần xác nhận phí giao nhận, tiền cọc, giới hạn km, bàn giao xe và trách nhiệm phát sinh trước khi chuyển cọc.',
    ],
    relatedRoutes: [
      '/blog/don-vi-thue-xe-tu-lai-ha-noi-nen-chon-ben-nao',
      '/thue-xe-tu-lai-ha-noi',
      '/xe',
      '/thue-xe-thang',
      '/faq',
    ],
  },
  {
    id: 'self-drive-rental-price-hanoi',
    title: 'Giá thuê xe tự lái Hà Nội',
    businessLine: 'self-drive-rental',
    audience: 'Khách cần ước tính chi phí thuê xe tự lái trước khi đặt',
    sourceUrl: 'https://www.carmatch.vn/blog/thue-xe-tu-lai-ha-noi-gia-bao-nhieu',
    effectiveDate: '2026-06-21',
    reviewStatus: 'reviewed',
    riskLevel: 'medium',
    summary:
      'Giá thuê xe tự lái Hà Nội nên được tính theo tổng chi phí chuyến đi, gồm giá thuê ngày, cọc, giao nhận, xăng/sạc, VETC/gửi xe và phát sinh nếu có.',
    facts: [
      'Car Match công bố giá thuê tham khảo từ 600.000đ/ngày, tùy mẫu xe, thời điểm thuê, khu vực giao nhận và lịch xe thực tế.',
      'Khách nên gửi ngày nhận/trả, khu vực nhận xe, số người, hành lý và lịch trình dự kiến để được báo giá sát hơn.',
      'Không nên so sánh chỉ bằng giá thuê ngày; cần hỏi thêm tiền cọc, phí giao nhận, giới hạn km, phí vượt km, phí trả muộn và trách nhiệm phát sinh.',
    ],
    relatedRoutes: [
      '/blog/thue-xe-tu-lai-ha-noi-gia-bao-nhieu',
      '/thue-xe-tu-lai-ha-noi',
      '/xe',
      '/blog/thue-xe-tu-lai-can-giay-to-va-coc-bao-nhieu',
    ],
  },
  {
    id: 'self-drive-rental-documents-deposit',
    title: 'Giấy tờ và đặt cọc khi thuê xe tự lái',
    businessLine: 'self-drive-rental-support',
    audience: 'Khách lần đầu thuê xe tự lái và cần chuẩn bị hồ sơ nhận xe',
    sourceUrl: 'https://www.carmatch.vn/blog/thue-xe-tu-lai-can-giay-to-va-coc-bao-nhieu',
    effectiveDate: '2026-06-21',
    reviewStatus: 'reviewed',
    riskLevel: 'medium',
    summary:
      'Khách thuê xe tự lái qua Car Match cần CCCD và GPLX hạng B còn hiệu lực; tiền cọc, điều kiện hoàn cọc và biên bản bàn giao cần xác nhận theo lịch thuê thực tế.',
    facts: [
      'Giấy tờ cơ bản gồm CCCD, GPLX hạng B còn hiệu lực, thông tin lịch trình và số liên hệ/Zalo để phối hợp giao nhận.',
      'Trước khi chuyển cọc cần xác nhận số tiền, tài khoản nhận cọc, điều kiện hoàn cọc, thời gian hoàn cọc và trường hợp phát sinh có thể bị giữ cọc.',
      'Khi nhận xe nên quay/chụp ngoại thất, nội thất, đồng hồ km, mức xăng/pin và ghi nhận phụ kiện trong biên bản bàn giao.',
    ],
    relatedRoutes: [
      '/blog/thue-xe-tu-lai-can-giay-to-va-coc-bao-nhieu',
      '/faq',
      '/blog/phat-nguoi-thue-xe-tu-lai-ai-tra',
      '/thue-xe-tu-lai-ha-noi',
    ],
  },
  {
    id: 'mobility-option-comparison-hanoi',
    title: 'Thuê xe tự lái, xe có tài xế, taxi hay xe công nghệ',
    businessLine: 'mobility-comparison',
    audience: 'Khách đang chọn phương án đi lại tại Hà Nội hoặc đi tỉnh gần Hà Nội',
    sourceUrl: 'https://www.carmatch.vn/blog/nen-thue-xe-tu-lai-hay-xe-co-tai-xe-taxi-xe-cong-nghe',
    effectiveDate: '2026-12-13',
    reviewStatus: 'reviewed',
    riskLevel: 'medium',
    summary:
      'Tự lái hợp với nhóm muốn tự quyết giờ dừng và có người lái cả hai chiều. Với xe riêng có lái, hỏi phí chờ. Nếu đi ghép, tính cả vé khứ hồi và các chặng nối.',
    facts: [
      'Nhóm 5 người đi xe ghép khứ hồi cần tính 10 lượt vé và tiền di chuyển đến từng điểm.',
      'Taxi hoặc xe công nghệ thường phù hợp cho một chặng ngắn, cần đi ngay và không cần chọn xe cụ thể.',
      'Xe có tài xế phù hợp khi khách không muốn lái, đi công tác, tiếp khách hoặc di chuyển đường dài mệt.',
      'Thuê xe tự lái phù hợp khi người lái có GPLX hợp lệ, muốn chủ động lịch trình, đi nhiều điểm hoặc cần không gian riêng cho gia đình.',
    ],
    relatedRoutes: [
      '/blog/nen-thue-xe-tu-lai-hay-xe-co-tai-xe-taxi-xe-cong-nghe',
      '/blog/thue-xe-co-tai-xe-tinh-gia-the-nao',
      '/thue-xe-co-tai-xe-ha-noi',
      '/xe',
      '/xe-san-bay-noi-bai',
      '/di-dau',
      '/lap-ke-hoach-chuyen-di',
    ],
  },
  {
    id: 'electric-self-drive-rental-hanoi',
    title: 'Thuê xe điện tự lái Hà Nội',
    businessLine: 'electric-self-drive-rental',
    audience: 'Khách muốn thuê xe điện VinFast tự lái tại Hà Nội',
    sourceUrl: 'https://www.carmatch.vn/blog/co-nen-thue-xe-dien-tu-lai-ha-noi-vinfast',
    effectiveDate: '2026-06-21',
    reviewStatus: 'reviewed',
    riskLevel: 'medium',
    summary:
      'Xe điện tự lái phù hợp với lịch trình nội đô, đi gần Hà Nội hoặc có điểm sạc rõ; cần hỏi kỹ mức pin, điểm sạc, thời gian sạc và điều kiện trả xe trước khi chốt.',
    facts: [
      'Xe điện VinFast phù hợp khi khách muốn xe êm, mới, đi nội đô hoặc tuyến gần có điểm sạc rõ ràng.',
      'Nếu đi tỉnh xa, lịch trình gấp, vùng núi hoặc chưa chắc trạm sạc, xe xăng có thể linh hoạt hơn.',
      'Khách nên gửi tuyến đi, số người, hành lý, khu vực nhận xe và kinh nghiệm dùng xe điện để Car Match tư vấn mẫu xe phù hợp.',
    ],
    relatedRoutes: [
      '/blog/co-nen-thue-xe-dien-tu-lai-ha-noi-vinfast',
      '/xe?category=electric',
      '/xe',
      '/di-dau',
    ],
  },
  {
    id: 'electric-rental-charging-cost',
    title: 'Phí sạc khi thuê xe điện',
    businessLine: 'electric-self-drive-rental-support',
    audience: 'Khách thuê xe điện cần xác nhận chi phí sạc và mức pin giao trả',
    sourceUrl: 'https://www.carmatch.vn/blog/thue-xe-dien-ai-tra-phi-sac',
    effectiveDate: '2026-12-13',
    reviewStatus: 'reviewed',
    riskLevel: 'medium',
    summary:
      'Tiền điện tại trụ trong phạm vi Car Match xác nhận đã nằm trong giá thuê. Đối chiếu báo giá, xác nhận đặt xe hoặc hợp đồng cho các khoản ngoài gói, phí đỗ và phí chiếm dụng.',
    facts: [
      'Trước khi nhận xe, hai bên cần thống nhất mức pin giao, mức pin phải trả, bên thanh toán phiên sạc và chứng từ dùng để đối soát.',
      'Chính sách hoặc ưu đãi sạc có thể thay đổi theo thời điểm và tài khoản chủ xe, vì vậy khách cần kiểm tra điều kiện áp dụng cho chính chiếc xe thuê.',
      'Biên bản bàn giao nên ghi mức pin, số km, dây sạc hoặc phụ kiện đi kèm; khách nên lưu ảnh đồng hồ và hóa đơn sạc phát sinh trong chuyến đi.',
    ],
    relatedRoutes: [
      '/blog/thue-xe-dien-ai-tra-phi-sac',
      '/thue-xe-dien-ha-noi',
      '/xe?fuelFilter=%C4%90i%E1%BB%87n',
      '/chinh-sach',
    ],
  },
  {
    id: 'rental-scratch-dispute-prevention',
    title: 'Tránh tranh chấp vết xước khi thuê xe tự lái',
    businessLine: 'self-drive-rental-support',
    audience: 'Khách lo bị tính phí oan vì vết xước khi nhận hoặc trả xe',
    sourceUrl: 'https://www.carmatch.vn/blog/tranh-chap-vet-xuoc-khi-thue-xe-tu-lai-can-lam-gi',
    effectiveDate: '2026-06-21',
    reviewStatus: 'reviewed',
    riskLevel: 'medium',
    summary:
      'Để hạn chế tranh chấp vết xước, khách nên quay video 360 độ, chụp cận cảnh vết có sẵn, ghi số km, mức xăng/pin, nội thất và phụ kiện vào biên bản bàn giao trước khi xe lăn bánh.',
    facts: [
      'Các vị trí dễ phát sinh tranh chấp gồm cản trước/sau, gương, cửa, tay nắm, mâm, lốp, kính và nội thất.',
      'Nếu đơn vị có ngưỡng vết xước, phí vệ sinh hoặc phí sửa chữa, khách nên yêu cầu ghi rõ bằng văn bản hoặc tin nhắn trước khi nhận xe.',
      'Khi phát hiện vết xước trong thời gian thuê, khách nên chụp/quay lại và báo ngay cho đầu mối hỗ trợ thay vì chờ đến lúc trả xe.',
    ],
    relatedRoutes: [
      '/blog/tranh-chap-vet-xuoc-khi-thue-xe-tu-lai-can-lam-gi',
      '/blog/thue-xe-tu-lai-can-giay-to-va-coc-bao-nhieu',
      '/blog/phi-an-khi-thue-xe-tu-lai-hoi-gi-truoc-khi-coc',
      '/thue-xe-tu-lai-ha-noi',
    ],
  },
  {
    id: 'hidden-fees-self-drive-rental',
    title: 'Phí ẩn khi thuê xe tự lái',
    businessLine: 'self-drive-rental-support',
    audience: 'Khách lo giá thuê ban đầu khác giá thanh toán cuối cùng',
    sourceUrl: 'https://www.carmatch.vn/blog/phi-an-khi-thue-xe-tu-lai-hoi-gi-truoc-khi-coc',
    effectiveDate: '2026-06-21',
    reviewStatus: 'reviewed',
    riskLevel: 'medium',
    summary:
      'Phí ẩn thường đến từ quá giờ, giao nhận, vệ sinh, vượt km, VETC/cao tốc, xăng/pin và điều kiện hoàn cọc; khách nên yêu cầu giá cuối cùng và phí phát sinh bằng văn bản trước khi chuyển cọc.',
    facts: [
      'Trước khi cọc nên hỏi rõ quá giờ tính theo giờ hay nguyên ngày, có gói nửa ngày không và phí vệ sinh áp dụng trong trường hợp nào.',
      'Giá ngày thấp không phản ánh toàn bộ chi phí nếu phí giao nhận, vượt km, VETC hoặc phí trả muộn chưa được xác nhận.',
      'Hợp đồng hoặc tin nhắn xác nhận nên ghi xe thuê, ngày nhận/trả, giá thuê, tiền cọc, phí phát sinh và điều kiện hoàn cọc.',
    ],
    relatedRoutes: [
      '/blog/phi-an-khi-thue-xe-tu-lai-hoi-gi-truoc-khi-coc',
      '/blog/thue-xe-tu-lai-ha-noi-gia-bao-nhieu',
      '/blog/thue-xe-tu-lai-can-giay-to-va-coc-bao-nhieu',
      '/xe',
    ],
  },
  {
    id: 'online-deposit-scam-prevention',
    title: 'Tránh lừa đảo cọc online khi thuê xe tự lái',
    businessLine: 'trust-and-safety',
    audience: 'Khách cần xác minh website, fanpage hoặc người nhận cọc thuê xe',
    sourceUrl: 'https://www.carmatch.vn/blog/tranh-lua-dao-coc-online-khi-thue-xe-tu-lai',
    effectiveDate: '2026-06-21',
    reviewStatus: 'reviewed',
    riskLevel: 'high',
    summary:
      'Khách nên cảnh giác với giá quá rẻ, thúc chuyển cọc nhanh, không có thông tin xe rõ, thiếu điều kiện thuê/hoàn cọc và kênh liên hệ không nhất quán; nên xác minh qua website và Zalo chính thức trước khi chuyển tiền.',
    facts: [
      'Dấu hiệu rủi ro gồm ảnh xe không rõ nguồn, fanpage ít lịch sử, website sơ sài, tài khoản nhận tiền không khớp và từ chối gửi xác nhận đặt xe.',
      'Nội dung chuyển khoản nên ghi rõ mục đích giữ xe, ngày thuê và số điện thoại liên hệ; khách nên lưu tin nhắn, ảnh xe và xác nhận đặt xe.',
      'Kênh chính thức của Car Match là website carmatch.vn và Zalo 0971 163 290; nếu gặp kênh lạ tự nhận là Car Match, khách nên kiểm tra lại trước khi chuyển tiền.',
    ],
    relatedRoutes: [
      '/blog/tranh-lua-dao-coc-online-khi-thue-xe-tu-lai',
      '/blog/don-vi-thue-xe-tu-lai-ha-noi-nen-chon-ben-nao',
      '/thue-xe-tu-lai-ha-noi',
      '/lien-he',
    ],
  },
  {
    id: 'self-drive-rental-incident-handling',
    title: 'Xử lý sự cố, tai nạn hoặc hỏng xe khi thuê tự lái',
    businessLine: 'self-drive-rental-support',
    audience: 'Khách thuê xe tự lái cần biết gọi ai và làm gì khi có sự cố',
    sourceUrl: 'https://www.carmatch.vn/blog/xe-thue-tu-lai-gap-su-co-tai-nan-hong-xe-lam-gi',
    effectiveDate: '2026-06-21',
    reviewStatus: 'reviewed',
    riskLevel: 'high',
    summary:
      'Khi xe thuê tự lái gặp sự cố, khách nên ưu tiên an toàn, ghi nhận hiện trường, liên hệ đầu mối cho thuê và không tự ý sửa/kéo xe hoặc thỏa thuận bồi thường nếu chưa được hướng dẫn.',
    facts: [
      'Nếu có thương tích hoặc nguy cơ mất an toàn, khách cần ưu tiên gọi cấp cứu/cơ quan chức năng trước khi xử lý vấn đề thuê xe.',
      'Khách nên chụp/quay hiện trường, vị trí xe, biển số, vết va chạm, cảnh báo taplo và lưu thông tin bên liên quan.',
      'Không nên tự thỏa thuận chi phí tại hiện trường; cần liên hệ Car Match để được hướng dẫn và đối soát theo biên bản bàn giao.',
    ],
    relatedRoutes: [
      '/blog/xe-thue-tu-lai-gap-su-co-tai-nan-hong-xe-lam-gi',
      '/blog/tranh-chap-vet-xuoc-khi-thue-xe-tu-lai-can-lam-gi',
      '/blog/phat-nguoi-thue-xe-tu-lai-ai-tra',
      '/faq',
    ],
  },
  {
    id: 'new-driver-self-drive-rental',
    title: 'Mới có bằng lái có thuê xe tự lái được không',
    businessLine: 'self-drive-rental-support',
    audience: 'Tài mới hoặc người mới có bằng lái muốn thuê xe tự lái',
    sourceUrl: 'https://www.carmatch.vn/blog/moi-co-bang-lai-co-thue-xe-tu-lai-duoc-khong',
    effectiveDate: '2026-06-21',
    reviewStatus: 'reviewed',
    riskLevel: 'medium',
    summary:
      'Người mới có bằng lái có thể hỏi thuê xe tự lái, nhưng mỗi đơn vị có tiêu chí duyệt riêng; nên nói rõ kinh nghiệm lái, chọn xe dễ lái, lịch trình vừa sức và nhận xe ban ngày ở nơi rộng.',
    facts: [
      'Tài mới nên chuẩn bị CCCD, GPLX hạng B còn hiệu lực, lịch trình rõ, số người, hành lý và khu vực nhận xe.',
      'Nên tránh lịch trình quá khó như đi đêm, đường đèo, lịch gấp, phố đông hoặc hầm chung cư hẹp nếu chưa tự tin.',
      'Car Match kiểm tra theo lịch thuê, mẫu xe, khu vực nhận xe và nhu cầu thực tế; tài mới nên gửi thông tin trước để được tư vấn mẫu xe phù hợp hơn.',
    ],
    relatedRoutes: [
      '/blog/moi-co-bang-lai-co-thue-xe-tu-lai-duoc-khong',
      '/blog/thue-xe-tu-lai-can-giay-to-va-coc-bao-nhieu',
      '/blog/nen-thue-xe-tu-lai-hay-xe-co-tai-xe-taxi-xe-cong-nghe',
      '/xe',
    ],
  },
  {
    id: 'airport-transfer-noi-bai',
    title: 'Xe sân bay Nội Bài',
    businessLine: 'airport-transfer',
    audience: 'Khách cần xe đi/đón sân bay Nội Bài từ Hà Nội, Ninh Bình hoặc Hạ Long',
    sourceUrl: 'https://www.carmatch.vn/xe-san-bay-noi-bai',
    effectiveDate: '2026-12-13',
    reviewStatus: 'reviewed',
    riskLevel: 'medium',
    summary:
      'Car Match nhận đặt xe giữa Nội Bài và Hà Nội, Ninh Bình hoặc Hạ Long theo cả hai chiều. Điều phối kiểm tra xe, điểm hẹn và chi phí theo từng chuyến.',
    facts: [
      'Giá xe sân bay phụ thuộc điểm đón, chiều đi, giờ bay, loại xe, số hành lý và điều kiện vận hành thực tế.',
      'Khách nên gửi nhà ga T1/T2, giờ bay hoặc giờ hạ cánh, số người và số vali trước khi chốt xe.',
      'Xe 5 chỗ phù hợp nhóm nhỏ ít hành lý; xe 7 chỗ hoặc MPV phù hợp gia đình, khách công tác hoặc nhiều vali.',
      'Các điểm dừng/chờ/đỗ tại sân bay cần xác nhận theo quy định hiện hành của khu vực nhà ga.',
      'Mã yêu cầu xác nhận thông tin đã được tiếp nhận. Chuyến xe được xác nhận sau khi hai bên thống nhất phương án và chi phí.',
    ],
    relatedRoutes: [
      '/xe-san-bay-noi-bai',
      '/xe-noi-bai-ninh-binh',
      '/xe-noi-bai-ha-long',
      '/di-dau/noi-bai',
      '/lap-ke-hoach-chuyen-di/noi-bai',
      '/blog/taxi-san-bay-noi-bai-gia-bao-nhieu',
    ],
  },
  {
    id: 'monthly-rental-hanoi',
    title: 'Thuê xe theo tháng Hà Nội',
    businessLine: 'monthly-rental',
    audience: 'Cư dân, hộ gia đình và doanh nghiệp cần xe dùng đều trong tháng',
    sourceUrl: 'https://www.carmatch.vn/thue-xe-thang',
    effectiveDate: '2026-12-13',
    reviewStatus: 'reviewed',
    riskLevel: 'medium',
    summary:
      'Gói thuê xe theo tháng phù hợp khách dùng xe đều đặn, muốn kiểm soát chi phí và không muốn sở hữu xe riêng.',
    facts: [
      'Giá tháng chưa gồm VAT. Car Match có thể xuất hóa đơn công ty và gửi hợp đồng mẫu khi được yêu cầu.',
      'Gói tiêu chuẩn gồm 4.000 km mỗi xe trong 30 ngày. Hợp đồng 3–12 tháng thanh toán từng tháng. Đổi xe hoặc trả sớm theo hợp đồng.',
      'Car Match tư vấn theo nhu cầu thực tế của doanh nghiệp, cá nhân, gia đình và chuyên gia cần xe trong 1–12 tháng.',
      'Hợp đồng, đặt cọc, giới hạn sử dụng và phí phát sinh cần được xác nhận trước khi nhận xe.',
    ],
    relatedRoutes: ['/thue-xe-thang', '/blog/thue-xe-3-6-12-thang-ha-noi', '/blog/thue-xe-cho-du-an-ngan-han-ha-noi', '/blog/mau-yeu-cau-bao-gia-thue-xe-thang', '/blog/thue-xe-thang-doi-xe-huy-som', '/blog/thue-xe-thang-co-xuat-hoa-don-khong', '/xe', '/faq', '/lien-he'],
  },
  {
    id: 'trip-planning-from-hanoi',
    title: 'Lập kế hoạch chuyến đi từ Hà Nội',
    businessLine: 'trip-planning',
    audience: 'Khách thuê xe tự lái đi tỉnh, đi chơi cuối tuần hoặc đi sân bay',
    sourceUrl: 'https://www.carmatch.vn/di-dau',
    effectiveDate: '2026-06-20',
    reviewStatus: 'reviewed',
    riskLevel: 'low',
    summary:
      'Các trang Đi đâu và Lập chuyến đi giúp khách ước tính tuyến đường, thời gian, chi phí và loại xe phù hợp trước khi hỏi xe.',
    facts: [
      'Các tuyến phổ biến gồm Hạ Long, Ninh Bình, Tam Đảo, Mộc Châu, Nội Bài, Ba Vì, Sóc Sơn, Ecopark, Hải Phòng và Cát Bà.',
      'Chi phí trong các trang gợi ý là ước tính để khách chuẩn bị ngân sách, không thay thế báo giá xe cuối cùng.',
      'Khách nên chọn xe theo số người, hành lý, cung đường, nhu cầu đi cao tốc/VETC và khả năng sạc nếu dùng xe điện.',
    ],
    relatedRoutes: ['/di-dau', '/lap-ke-hoach-chuyen-di', '/xe', '/blog'],
  },
  {
    id: 'owner-partnership',
    title: 'Hợp tác chủ xe tại Hà Nội',
    businessLine: 'owner-partnership',
    audience: 'Chủ xe cá nhân hoặc đối tác có xe nhàn rỗi tại Hà Nội',
    sourceUrl: 'https://www.carmatch.vn/hop-tac',
    effectiveDate: '2026-06-20',
    reviewStatus: 'reviewed',
    riskLevel: 'medium',
    summary:
      'Chủ xe có thể gửi thông tin xe để Car Match thẩm định phương án hợp tác, lịch khai thác và cách đối soát.',
    facts: [
      'Xe cần được thẩm định theo tình trạng, giấy tờ, lịch khai thác và khả năng vận hành thực tế.',
      'Thông tin doanh thu, tần suất thuê và phương án khai thác cần được trao đổi riêng, không nên cam kết đại trà trên website.',
    ],
    relatedRoutes: ['/hop-tac', '/gioi-thieu', '/lien-he'],
  },
  {
    id: 'rental-daily-km-limit',
    title: 'Giới hạn km khi thuê xe tự lái',
    businessLine: 'self-drive-rental-support',
    audience: 'Khách cần ước tính quãng đường và phí vượt km trước chuyến thuê',
    sourceUrl: 'https://www.carmatch.vn/blog/thue-xe-tu-lai-duoc-di-bao-nhieu-km-moi-ngay',
    effectiveDate: '2026-11-09',
    reviewStatus: 'reviewed',
    riskLevel: 'medium',
    summary:
      'Giới hạn km phụ thuộc từng xe và hợp đồng; nhiều xe trên website đang hiển thị 200–300 km/ngày và mức vượt phổ biến 3.000đ/km, nhưng khách phải kiểm tra điều kiện của chuyến cụ thể.',
    facts: [
      'Tổng định mức được tính từ định mức mỗi ngày nhân với số ngày thuê theo xác nhận của chuyến.',
      'Km thực tế cần đối chiếu bằng đồng hồ lúc nhận và lúc trả, được ghi trong ảnh hoặc biên bản bàn giao.',
      'Khách nên hỏi trước cách cộng dồn km, làm tròn phần vượt và đơn giá của mẫu xe thay vì mặc định mọi xe có cùng điều kiện.',
    ],
    relatedRoutes: [
      '/blog/thue-xe-tu-lai-duoc-di-bao-nhieu-km-moi-ngay',
      '/xe',
      '/faq',
      '/chinh-sach',
    ],
  },
  {
    id: 'rental-late-return-fee',
    title: 'Phí trả xe thuê muộn',
    businessLine: 'self-drive-rental-support',
    audience: 'Khách cần hiểu giờ trả xe, phí quá giờ và cách báo khi có nguy cơ về muộn',
    sourceUrl: 'https://www.carmatch.vn/blog/tra-xe-thue-muon-tinh-phi-the-nao',
    effectiveDate: '2026-11-09',
    reviewStatus: 'reviewed',
    riskLevel: 'medium',
    summary:
      'Phí trả muộn tính từ giờ trả đã xác nhận; website hiện hiển thị mức tham khảo 100.000đ/giờ, còn cách làm tròn và mức trần phải theo hợp đồng của chuyến thuê.',
    facts: [
      'Khách nên báo sớm vị trí và giờ dự kiến nếu có nguy cơ trả muộn, nhưng việc báo trước không tự động miễn phụ phí.',
      'Giờ bàn giao thực tế, số km, mức xăng/pin và khoản phát sinh cần được ghi nhận khi trả xe.',
      'An toàn được ưu tiên; khách không nên lái vội để cố tránh phí quá giờ khi điều kiện di chuyển không phù hợp.',
    ],
    relatedRoutes: [
      '/blog/tra-xe-thue-muon-tinh-phi-the-nao',
      '/blog/thue-xe-tu-lai-duoc-di-bao-nhieu-km-moi-ngay',
      '/faq',
      '/chinh-sach',
    ],
  },
  {
    id: 'rental-cancellation-deposit-refund',
    title: 'Hủy lịch thuê xe và hoàn cọc',
    businessLine: 'self-drive-rental-support',
    audience: 'Khách cần xác nhận điều kiện hủy lịch và hoàn cọc trước khi đặt xe',
    sourceUrl: 'https://www.carmatch.vn/blog/huy-lich-thue-xe-co-duoc-hoan-coc-khong',
    effectiveDate: '2026-11-09',
    reviewStatus: 'reviewed',
    riskLevel: 'high',
    summary:
      'Việc hoàn toàn bộ, hoàn một phần hay không hoàn cọc phụ thuộc thời điểm hủy, mẫu xe, lịch đã giữ và điều khoản của chuyến; không có cam kết hoàn 100% áp dụng cho mọi trường hợp.',
    facts: [
      'Trước khi chuyển cọc, khách cần hỏi rõ hạn hủy, số tiền có thể được hoàn, trường hợp không nhận xe và thời gian xử lý hoàn.',
      'Khi hủy, khách nên báo qua kênh đã dùng để đặt, gửi thông tin chuyến và lưu xác nhận phương án bằng văn bản.',
      'Nếu có khoản bị giữ, hai bên cần đối chiếu báo giá, tin nhắn xác nhận hoặc hợp đồng thay vì chỉ trao đổi miệng.',
    ],
    relatedRoutes: [
      '/blog/huy-lich-thue-xe-co-duoc-hoan-coc-khong',
      '/blog/thue-xe-tu-lai-can-giay-to-va-coc-bao-nhieu',
      '/faq',
      '/chinh-sach',
    ],
  },
  {
    id: 'vf3-vf5-city-comparison',
    title: 'So sánh VinFast VF3 và VF5 khi đi phố',
    businessLine: 'electric-vehicle-comparison',
    audience: 'Khách chọn xe điện nhỏ gọn cho nội đô Hà Nội',
    sourceUrl: 'https://www.carmatch.vn/blog/vf3-hay-vf5-phu-hop-di-pho',
    effectiveDate: '2026-11-09',
    reviewStatus: 'reviewed',
    riskLevel: 'medium',
    summary:
      'VF3 hợp nhóm ít người, ít hành lý và ưu tiên xe gọn; VF5 hợp gia đình nhỏ cần 5 chỗ và lịch trình đa dụng hơn.',
    facts: [
      'VF3 đang có giá ngày tham khảo từ 600.000đ và mẫu công bố đủ dữ liệu có 4 chỗ.',
      'VF5 đang có giá ngày tham khảo từ 800.000đ, 5 chỗ và giá tháng khoảng 10–11 triệu đồng tùy xe.',
      'Giá cuối, định mức km và pin giao trả phải xác nhận theo xe và ngày thuê thực tế.',
    ],
    relatedRoutes: ['/blog/vf3-hay-vf5-phu-hop-di-pho', '/thue-xe-dien-ha-noi', '/xe/vinfast-vf3-2025', '/xe/vinfast-vf5-2024'],
  },
  {
    id: 'seven-seat-model-comparison',
    title: 'So sánh Carnival, Xpander và Limo Green',
    businessLine: 'seven-seat-vehicle-comparison',
    audience: 'Gia đình và nhóm khách cần xe 7 chỗ tại Hà Nội',
    sourceUrl: 'https://www.carmatch.vn/blog/carnival-xpander-hay-limo-green',
    effectiveDate: '2026-11-09',
    reviewStatus: 'reviewed',
    riskLevel: 'medium',
    summary:
      'Carnival ưu tiên không gian và sự thoải mái, Xpander cân bằng chi phí, Limo Green phù hợp khi muốn xe điện và đã có kế hoạch sạc.',
    facts: [
      'Giá ngày đang hiển thị lần lượt khoảng 2.000.000đ, 1.100.000đ và 1.400.000đ, tùy lịch xe.',
      'Cả ba xe được khai báo 7 chỗ nhưng khả năng chở hành lý cần kiểm tra theo số người thực tế.',
      'Limo Green cần xác nhận pin, điểm sạc và thời gian sạc cho tuyến đi.',
    ],
    relatedRoutes: ['/blog/carnival-xpander-hay-limo-green', '/thue-xe-7-cho-tu-lai-ha-noi', '/xe/kia-carnival', '/xe/mitsubishi-xpander-2023'],
  },
  {
    id: 'monthly-rent-vs-buy',
    title: 'Thuê xe tháng hay mua xe',
    businessLine: 'monthly-rental-comparison',
    audience: 'Cá nhân và doanh nghiệp đang cân nhắc quyền sử dụng xe dài hạn',
    sourceUrl: 'https://www.carmatch.vn/blog/thue-xe-thang-hay-mua-xe',
    effectiveDate: '2026-11-09',
    reviewStatus: 'reviewed',
    riskLevel: 'medium',
    summary:
      'Nên so thuê tháng và mua xe bằng tổng chi phí cùng kỳ, gồm dòng tiền, bảo dưỡng, bảo hiểm, khấu hao và giá trị còn lại, không chỉ so tiền thuê với trả góp.',
    facts: [
      'Thuê tháng phù hợp nhu cầu theo giai đoạn, chưa muốn bỏ vốn lớn hoặc cần linh hoạt đổi xe.',
      'Mua xe phù hợp nhu cầu dài hạn khi người dùng chấp nhận vốn ban đầu và tự quản lý tài sản.',
      'Giá tháng Car Match phụ thuộc mẫu xe, số km, lịch dùng và hợp đồng cụ thể.',
    ],
    relatedRoutes: ['/blog/thue-xe-thang-hay-mua-xe', '/thue-xe-thang', '/xe', '/blog/thue-xe-thang-co-bao-gom-bao-duong-khong'],
  },
  {
    id: 'three-day-rental-cost',
    title: 'Chi phí thuê xe 3 ngày 2 đêm',
    businessLine: 'self-drive-rental-cost',
    audience: 'Khách cần lập ngân sách chuyến thuê xe ngắn ngày',
    sourceUrl: 'https://www.carmatch.vn/blog/chi-phi-thue-xe-tu-lai-3-ngay-2-dem',
    effectiveDate: '2026-11-09',
    reviewStatus: 'reviewed',
    riskLevel: 'medium',
    summary:
      'Chi phí chuyến 3 ngày gồm giá thuê, giao nhận, xăng/sạc, VETC, gửi xe và phát sinh theo hợp đồng; tiền cọc là dòng tiền cần chuẩn bị nhưng không phải chi phí nếu được hoàn đủ.',
    facts: [
      'Tiền thuê cơ bản cần tính theo đúng ngày giờ nhận trả và gói giá áp dụng.',
      'Khách nên ước tính tổng km, tuyến cao tốc, bãi đỗ và điểm sạc trước khi đặt.',
      'Giá minh họa không thay thế báo giá theo lịch xe thực tế.',
    ],
    relatedRoutes: ['/blog/chi-phi-thue-xe-tu-lai-3-ngay-2-dem', '/xe', '/lap-ke-hoach-chuyen-di', '/blog/thue-xe-tu-lai-ha-noi-gia-bao-nhieu'],
  },
  {
    id: 'ev-vs-gas-road-trip',
    title: 'Đi tỉnh bằng xe điện hay xe xăng',
    businessLine: 'vehicle-trip-comparison',
    audience: 'Khách chọn loại xe cho chuyến đi tỉnh từ Hà Nội',
    sourceUrl: 'https://www.carmatch.vn/blog/di-tinh-nen-thue-xe-dien-hay-xe-xang',
    effectiveDate: '2026-11-09',
    reviewStatus: 'reviewed',
    riskLevel: 'medium',
    summary:
      'Xe điện hợp tuyến rõ điểm sạc và có thời gian dự phòng; xe xăng/dầu linh hoạt hơn khi tuyến thay đổi hoặc hạ tầng sạc chưa chắc chắn.',
    facts: [
      'Không nên so chỉ tiền điện với tiền xăng; cần tính cả giá thuê, thời gian dừng và mức độ linh hoạt.',
      'Số người, hành lý, thời tiết và tuyến thực tế có thể quan trọng hơn loại nhiên liệu.',
      'Phạm vi hiển thị của xe điện là ước tính, không phải quãng đường cam kết.',
    ],
    relatedRoutes: ['/blog/di-tinh-nen-thue-xe-dien-hay-xe-xang', '/thue-xe-dien-ha-noi', '/di-dau', '/lap-ke-hoach-chuyen-di'],
  },
  {
    id: 'ev-low-battery-roadside',
    title: 'Xe điện thuê hết pin giữa đường',
    businessLine: 'electric-self-drive-rental-support',
    audience: 'Khách thuê xe điện cần xử lý cảnh báo pin thấp hoặc xe dừng',
    sourceUrl: 'https://www.carmatch.vn/blog/xe-dien-thue-het-pin-giua-duong-lam-gi',
    effectiveDate: '2026-11-09',
    reviewStatus: 'reviewed',
    riskLevel: 'high',
    summary:
      'Khi xe điện báo pin thấp, cần ưu tiên vị trí an toàn, gửi mức pin và vị trí cho đầu mối hỗ trợ, không tự kéo hoặc can thiệp hệ thống điện.',
    facts: [
      'Phạm vi còn lại thay đổi theo đường, tốc độ, tải, điều hòa và thời tiết.',
      'Nếu xe đã dừng, khách cần bật cảnh báo khi phù hợp và tránh đứng ở làn xe chạy.',
      'Cứu hộ và chi phí xử lý cần theo hướng dẫn cùng hợp đồng của xe.',
    ],
    relatedRoutes: ['/blog/xe-dien-thue-het-pin-giua-duong-lam-gi', '/blog/lap-ke-hoach-sac-xe-dien-khi-di-tinh', '/blog/thue-xe-dien-ai-tra-phi-sac', '/thue-xe-dien-ha-noi'],
  },
  {
    id: 'monthly-rental-maintenance',
    title: 'Bảo dưỡng trong gói thuê xe tháng',
    businessLine: 'monthly-rental-support',
    audience: 'Khách cá nhân và doanh nghiệp thuê xe dài ngày',
    sourceUrl: 'https://www.carmatch.vn/blog/thue-xe-thang-co-bao-gom-bao-duong-khong',
    effectiveDate: '2026-11-09',
    reviewStatus: 'reviewed',
    riskLevel: 'high',
    summary:
      'Không nên mặc định giá thuê tháng bao gồm mọi bảo dưỡng; hợp đồng cần tách bảo dưỡng định kỳ, hao mòn, hư hỏng do sử dụng và thời gian xe nằm xưởng.',
    facts: [
      'Hai bên nên ghi km bàn giao và mốc bảo dưỡng tiếp theo.',
      'Xe thay thế chỉ là quyền lợi khi hợp đồng ghi rõ và có phương án phù hợp.',
      'Người thuê cần báo cảnh báo bất thường và không tự sửa khi chưa được xác nhận.',
    ],
    relatedRoutes: ['/blog/thue-xe-thang-co-bao-gom-bao-duong-khong', '/thue-xe-thang', '/blog/thue-xe-thang-hay-mua-xe', '/chinh-sach'],
  },
  {
    id: 'ev-road-trip-charging-plan',
    title: 'Lập kế hoạch sạc xe điện khi đi tỉnh',
    businessLine: 'electric-trip-planning',
    audience: 'Khách thuê xe điện đi tỉnh từ Hà Nội',
    sourceUrl: 'https://www.carmatch.vn/blog/lap-ke-hoach-sac-xe-dien-khi-di-tinh',
    effectiveDate: '2026-12-13',
    reviewStatus: 'reviewed',
    riskLevel: 'medium',
    summary:
      'Kế hoạch sạc cần trạm chính, trạm dự phòng, thời gian chờ và phần pin an toàn; trạng thái trạm phải được kiểm tra lại sát ngày đi.',
    facts: [
      'Không nên phụ thuộc danh sách trạm cố định vì mạng lưới và trạng thái vận hành có thể thay đổi.',
      'Thời gian sạc thực tế gồm rời tuyến, chờ, kết nối, sạc và quay lại tuyến.',
      'Khách cần xác nhận đầu sạc, cách thanh toán, pin giao và pin trả của xe.',
    ],
    relatedRoutes: ['/blog/lap-ke-hoach-sac-xe-dien-khi-di-tinh', '/thue-xe-dien-ha-noi', '/blog/thue-xe-dien-ai-tra-phi-sac', '/lap-ke-hoach-chuyen-di'],
  },
  {
    id: 'tet-2027-self-drive-rental-hanoi',
    title: 'Thuê xe tự lái Tết 2027 tại Hà Nội',
    businessLine: 'seasonal-self-drive-rental',
    audience: 'Gia đình và nhóm khách cần thuê xe tự lái từ Hà Nội dịp Tết 2027',
    sourceUrl: 'https://www.carmatch.vn/thue-xe-tu-lai-tet-ha-noi',
    effectiveDate: '2026-11-10',
    reviewStatus: 'reviewed',
    riskLevel: 'medium',
    summary:
      'Khách thuê xe Tết nên gửi ngày nhận–trả, số người, hành lý, tuyến đi và khu vực nhận xe để Car Match kiểm tra mẫu xe cùng điều kiện cho đúng booking.',
    facts: [
      'Website không cam kết xe trống hoặc một mức giá chung trước khi lịch và mẫu xe được xác nhận.',
      'Khách nên so tổng chi phí gồm giá thuê, đặt cọc, giới hạn km, giao nhận, nhiên liệu hoặc sạc, VETC và điều kiện đổi/hủy.',
      'Khi nhận và trả xe cần ghi nhận người lái, ngoại thất, nội thất, km, nhiên liệu hoặc pin, VETC và phụ kiện.',
    ],
    relatedRoutes: [
      '/thue-xe-tu-lai-tet-ha-noi',
      '/blog/thue-xe-tu-lai-tet-2027-nen-dat-truoc-bao-lau',
      '/blog/thue-xe-tet-cho-gia-dinh-5-7-nguoi',
      '/blog/nhan-tra-xe-tu-lai-dip-tet-can-luu-y-gi',
      '/xe',
    ],
  },
  {
    id: 'tet-2027-owner-partnership',
    title: 'Hợp tác chủ xe có xe nhàn rỗi dịp Tết 2027',
    businessLine: 'seasonal-owner-partnership',
    audience: 'Chủ xe tại Hà Nội có xe nhàn rỗi và muốn tìm hiểu phương án hợp tác dịp Tết',
    sourceUrl: 'https://www.carmatch.vn/hop-tac-chu-xe-cho-thue-tet',
    effectiveDate: '2026-11-10',
    reviewStatus: 'reviewed',
    riskLevel: 'medium',
    summary:
      'Chủ xe có thể gửi mẫu xe, tình trạng, hồ sơ, khu vực đỗ và lịch rảnh để Car Match thẩm định phương án; việc gửi thông tin không phải cam kết xe được nhận hoặc có doanh thu cố định.',
    facts: [
      'Khả năng hợp tác phụ thuộc hồ sơ, tình trạng xe, lịch rảnh, khu vực đỗ và nhu cầu phù hợp.',
      'Doanh thu chỉ có thể ước tính sau khi biết xe, số ngày được xác nhận, giá booking và các chi phí đã thỏa thuận.',
      'Hợp đồng và biên bản cần nêu cách xử lý giao nhận, hư hỏng, phạt nguội, VETC, chậm trả và đối soát.',
    ],
    relatedRoutes: [
      '/hop-tac-chu-xe-cho-thue-tet',
      '/hop-tac',
      '/blog/xe-nhan-roi-dip-tet-co-nen-cho-thue-khong',
      '/blog/hop-dong-hop-tac-cho-thue-xe-can-dieu-khoan-gi',
      '/blog/chuan-bi-xe-truoc-khi-cho-thue-tet',
    ],
  },
];

export const geoPriorityPages: GeoPriorityPage[] = [
  {
    path: '/blog/thue-xe-3-6-12-thang-ha-noi',
    topic: 'Thuê xe tự lái 3, 6 hoặc 12 tháng tại Hà Nội',
    intent: 'commercial',
    journeyStage: 'Consider',
    directAnswer: 'Car Match thu tiền từng tháng với hợp đồng 3–12 tháng. So số kỳ chắc chắn dùng xe, khoản cần nộp kỳ đầu và cách gia hạn. Gói tiêu chuẩn 30 ngày có 4.000 km mỗi xe.',
    internalLinks: ['/thue-xe-thang', '/blog/thue-xe-thang-doi-xe-huy-som', '/blog/thue-xe-thang-co-xuat-hoa-don-khong'],
  },
  {
    path: '/blog/thue-xe-cho-du-an-ngan-han-ha-noi',
    topic: 'Xe tự lái cho dự án ngắn hạn tại Hà Nội',
    intent: 'commercial',
    journeyStage: 'Consider',
    directAnswer: 'Ba người thay phiên có thể đề nghị dùng chung xe nếu ca không trùng và được chấp thuận. Gửi lịch hai tháng, số km từng kỳ, người lái dự kiến và điểm giao nhận để kiểm tra.',
    internalLinks: ['/thue-xe-thang', '/blog/mau-yeu-cau-bao-gia-thue-xe-thang', '/thue-xe-thang-cho-doanh-nghiep-ha-noi'],
  },
  {
    path: '/blog/mau-yeu-cau-bao-gia-thue-xe-thang',
    topic: 'Mẫu yêu cầu báo giá thuê ô tô theo tháng',
    intent: 'informational',
    journeyStage: 'Consider',
    directAnswer: 'Dùng chung số xe, ngày nhận, số kỳ và km cho ba báo giá. So tiền thuê sau thuế, phí vượt và giao nhận. Ghi cọc riêng và yêu cầu nêu thời hạn hiệu lực cùng phương án xe thay thế.',
    internalLinks: ['/thue-xe-thang', '/blog/thue-xe-thang-co-xuat-hoa-don-khong', '/blog/thue-xe-cho-du-an-ngan-han-ha-noi'],
  },
  {
    path: '/blog/thue-xe-thang-doi-xe-huy-som',
    topic: 'Đổi xe, gia hạn hoặc trả xe tháng trước hạn',
    intent: 'informational',
    journeyStage: 'Consider',
    directAnswer: 'Đổi xe và trả sớm theo hợp đồng. Cần thống nhất ngày dừng tính tiền, chi phí phát sinh, cách đối soát cọc và lịch xe mới trước khi bàn giao.',
    internalLinks: ['/thue-xe-thang', '/blog/thue-xe-3-6-12-thang-ha-noi', '/blog/xe-thay-the-khi-bao-duong-xu-ly-the-nao'],
  },
  {
    path: '/blog/thue-xe-thang-co-xuat-hoa-don-khong',
    topic: 'Hóa đơn VAT khi công ty thuê xe tháng',
    intent: 'informational',
    journeyStage: 'Consider',
    directAnswer: 'Car Match có thể xuất hóa đơn công ty. Đơn giá thuê tháng chưa gồm VAT, hiện áp dụng 8% tại thời điểm 13/12/2026. Tách cọc khỏi tiền thuê và đối chiếu thuế trên báo giá từng kỳ.',
    internalLinks: ['/thue-xe-thang', '/blog/mau-yeu-cau-bao-gia-thue-xe-thang', '/blog/thue-xe-thang-doi-xe-huy-som'],
  },
  {
    path: '/blog/thue-xe-co-tai-xe-tinh-gia-the-nao',
    topic: 'Phí chờ và cách so báo giá xe có tài xế',
    intent: 'informational',
    journeyStage: 'Consider',
    directAnswer: 'Nếu xe cần chờ giữa nhiều điểm, hãy so tổng giá theo chuyến sau phí chờ, điểm ghé với gói giờ sau phụ phí. So cùng lộ trình, loại xe và mốc kết thúc.',
    internalLinks: ['/thue-xe-co-tai-xe-ha-noi', '/blog/nen-thue-xe-tu-lai-hay-xe-co-tai-xe-taxi-xe-cong-nghe', '/xe-san-bay-noi-bai'],
  },
  {
    path: '/thue-xe-co-tai-xe-ha-noi',
    topic: 'Thuê xe có tài xế theo ngày ở Hà Nội',
    intent: 'transactional',
    journeyStage: 'Consider',
    directAnswer: 'Car Match nhận lịch xe có lái trong ngày tại Hà Nội. Gửi giờ đón, nơi trả, các điểm ghé, thời gian chờ và số người để nhận báo giá trước khi xác nhận xe.',
    internalLinks: ['/blog/thue-xe-co-tai-xe-tinh-gia-the-nao', '/blog/nen-thue-xe-tu-lai-hay-xe-co-tai-xe-taxi-xe-cong-nghe'],
  },
  {
    path: '/xe-noi-bai-ninh-binh',
    topic: 'Xe Nội Bài đi Ninh Bình và chiều về',
    intent: 'transactional',
    journeyStage: 'Consider',
    directAnswer: 'Car Match nhận đặt xe riêng giữa Nội Bài và Ninh Bình. Ghi rõ bến ở Tràng An, Tam Cốc hoặc tên khách sạn. Chiều ra sân bay dùng giờ xe đến đón.',
    internalLinks: ['/xe-san-bay-noi-bai', '/blog/thue-xe-co-tai-xe-tinh-gia-the-nao'],
  },
  {
    path: '/xe-noi-bai-ha-long',
    topic: 'Xe Nội Bài đi Hạ Long và chiều về',
    intent: 'transactional',
    journeyStage: 'Consider',
    directAnswer: 'Khi đặt xe từ Nội Bài đi Hạ Long để lên tàu, gửi đúng cảng và giờ có mặt tại quầy. Trừ thời gian ra khỏi nhà ga và đi bộ ở cảng trước khi tính giờ chạy xe.',
    internalLinks: ['/xe-san-bay-noi-bai', '/blog/thue-xe-co-tai-xe-tinh-gia-the-nao'],
  },
  {
    path: '/blog/noi-bai-ve-pho-co-di-bang-gi',
    topic: 'Từ Nội Bài về khách sạn ở Phố cổ',
    intent: 'informational',
    journeyStage: 'Consider',
    directAnswer: 'Đi ít đồ và gần điểm dừng, bạn có thể chọn buýt 86. Với hai vali lớn hoặc khi ra khỏi ga muộn, hãy so taxi và xe hẹn trước theo điểm trả gần khách sạn.',
    internalLinks: ['/xe-san-bay-noi-bai', '/blog/kinh-nghiem-don-khach-san-bay-noi-bai-t1-t2'],
  },
  {
    path: '/blog/dat-xe-tien-san-bay-noi-bai-sang-som',
    topic: 'Giờ đón đi Nội Bài cho chuyến bay sáng',
    intent: 'commercial',
    journeyStage: 'Consider',
    directAnswer: 'Lấy giờ bay trừ thời gian cần có mặt trước chuyến, thời gian đi đường và phút dự phòng. Nếu giờ đón rơi vào tối hôm trước, đặt theo ngày đón.',
    internalLinks: ['/xe-san-bay-noi-bai', '/blog/taxi-san-bay-noi-bai-gia-bao-nhieu'],
  },
  {
    path: '/blog/kinh-nghiem-don-khach-san-bay-noi-bai-t1-t2',
    topic: 'Điểm đón taxi và xe hẹn tại T1, T2 Nội Bài',
    intent: 'informational',
    journeyStage: 'Consider',
    directAnswer: 'Xác định ga đến rồi tìm khu taxi theo biển, xem điểm đón trên ứng dụng hoặc xác nhận cửa và cột với tài xế đã hẹn.',
    internalLinks: ['/xe-san-bay-noi-bai', '/blog/noi-bai-ve-pho-co-di-bang-gi'],
  },
  {
    path: '/blog/taxi-san-bay-noi-bai-gia-bao-nhieu',
    topic: 'Giá taxi Nội Bài theo tuyến',
    intent: 'commercial',
    journeyStage: 'Consider',
    directAnswer: 'Dùng cùng giờ, chiều, điểm hẹn và sức chứa. Cộng giá xe với các phí chưa gồm như bãi đỗ, cầu đường và chờ trước khi so hai báo giá.',
    internalLinks: ['/xe-san-bay-noi-bai', '/blog/dat-xe-tien-san-bay-noi-bai-sang-som'],
  },
  {
    path: '/thue-xe-tu-lai-vinhomes-ocean-park',
    topic: 'Thuê xe tại Ocean Park 1, 2 và 3',
    intent: 'local',
    journeyStage: 'Consider',
    directAnswer: 'Tự nhận và trả tại điểm Ocean Park ở Gia Lâm được miễn phí. Giao hoặc nhận lại ở Ocean Park 2 và 3 có phí 100.000đ mỗi chiều, 200.000đ hai chiều.',
    internalLinks: ['/xe', '/blog/giao-xe-vinhomes-ocean-park-hen-o-dau'],
  },
  {
    path: '/thue-xe-tu-lai-vinhomes-smart-city',
    topic: 'Giao xe tự lái tại Smart City Tây Mỗ',
    intent: 'local',
    journeyStage: 'Consider',
    directAnswer: 'Tại Sapphire, Imperia Smart City và Masteri West Heights, gửi mã tòa và lối ô tô vào. Car Match xác nhận nơi được dừng theo địa chỉ và giờ hẹn.',
    internalLinks: ['/xe', '/blog/smart-city-chon-xe-di-cuoi-tuan'],
  },
  {
    path: '/thue-xe-tu-lai-tay-ho',
    topic: 'Giao xe tại Ciputra, Starlake và Ngoại Giao Đoàn',
    intent: 'local',
    journeyStage: 'Consider',
    directAnswer: 'Car Match hẹn theo từng tòa hoặc dãy nhà. Hãy gửi tên đường, cổng dành cho khách và giờ nhận để kiểm tra nơi bàn giao.',
    internalLinks: ['/xe', '/thue-xe-tu-lai-bac-tu-liem', '/blog/nhan-xe-tu-lai-tai-khach-san-ha-noi'],
  },
  {
    path: '/blog/nhan-xe-tu-lai-tai-khach-san-ha-noi',
    topic: 'Nhận xe tự lái tại khách sạn Hà Nội',
    intent: 'informational',
    journeyStage: 'Consider',
    directAnswer: 'Khi khách sạn nằm trong ngõ hoặc phố hạn chế ô tô, hỏi lễ tân về bãi khách và gửi vị trí lối vào cho Car Match xác nhận trước khi giao.',
    internalLinks: ['/thue-xe-tu-lai-hoan-kiem', '/thue-xe-tu-lai-tay-ho', '/thue-xe-tu-lai-times-city'],
  },
  {
    path: '/',
    topic: 'Thuê xe tự lái Hà Nội',
    intent: 'transactional',
    journeyStage: 'Consider',
    directAnswer:
      'Khách tại Hà Nội có thể xem xe, chọn nhu cầu và nhắn Zalo để Car Match kiểm tra lịch xe, giá thuê, cọc và điểm giao nhận phù hợp.',
    internalLinks: ['/xe', '/xe-san-bay-noi-bai', '/thue-xe-thang'],
  },
  {
    path: '/xe',
    topic: 'Danh sách xe tự lái',
    intent: 'transactional',
    journeyStage: 'Consider',
    directAnswer:
      'Trang danh sách xe giúp khách xem mẫu xe, số chỗ, nhiên liệu, giá tham khảo và mở trang chi tiết trước khi hỏi lịch còn xe.',
    internalLinks: ['/', '/thue-xe-thang', '/faq'],
  },
  {
    path: '/blog/don-vi-thue-xe-tu-lai-ha-noi-nen-chon-ben-nao',
    topic: 'Đơn vị thuê xe tự lái Hà Nội',
    intent: 'commercial',
    journeyStage: 'Consider',
    directAnswer:
      'Khách nên chọn đơn vị thuê xe tự lái Hà Nội theo mô hình phù hợp: app để so nhiều xe, công ty truyền thống để làm việc trực tiếp, hoặc Car Match nếu cần giao xe tận sảnh/khu đô thị và xác nhận lịch qua Zalo.',
    internalLinks: [
      '/',
      '/xe',
      '/thue-xe-thang',
      '/thue-xe-tu-lai-vinhomes-ocean-park',
    ],
  },
  {
    path: '/blog/thue-xe-tu-lai-ha-noi-gia-bao-nhieu',
    topic: 'Thuê xe tự lái Hà Nội giá bao nhiêu',
    intent: 'commercial',
    journeyStage: 'Consider',
    directAnswer:
      'Giá thuê xe tự lái Hà Nội nên tính theo tổng chi phí gồm giá ngày, cọc, giao nhận, xăng/sạc, VETC/gửi xe và phí phát sinh; Car Match có giá tham khảo từ 600.000đ/ngày tùy xe và lịch thuê.',
    internalLinks: [
      '/thue-xe-tu-lai-ha-noi',
      '/xe',
      '/blog/thue-xe-tu-lai-can-giay-to-va-coc-bao-nhieu',
      '/blog/don-vi-thue-xe-tu-lai-ha-noi-nen-chon-ben-nao',
    ],
  },
  {
    path: '/blog/thue-xe-tu-lai-can-giay-to-va-coc-bao-nhieu',
    topic: 'Thuê xe tự lái cần giấy tờ gì',
    intent: 'informational',
    journeyStage: 'Customer',
    directAnswer:
      'Khách thuê xe tự lái cần CCCD, GPLX hạng B còn hiệu lực, thông tin lịch trình và số liên hệ; trước khi chuyển cọc cần xác nhận điều kiện hoàn cọc và biên bản bàn giao.',
    internalLinks: [
      '/thue-xe-tu-lai-ha-noi',
      '/faq',
      '/blog/phat-nguoi-thue-xe-tu-lai-ai-tra',
      '/blog/thue-xe-tu-lai-ha-noi-gia-bao-nhieu',
    ],
  },
  {
    path: '/blog/nen-thue-xe-tu-lai-hay-xe-co-tai-xe-taxi-xe-cong-nghe',
    topic: 'Nên thuê xe tự lái hay xe có tài xế',
    intent: 'commercial',
    journeyStage: 'Consider',
    directAnswer: 'Tự lái hợp với nhóm muốn tự quyết giờ dừng và có người lái cả hai chiều. Với xe riêng có lái, hỏi phí chờ. Nếu đi ghép, tính cả vé khứ hồi và các chặng nối.',
    internalLinks: ['/blog/thue-xe-co-tai-xe-tinh-gia-the-nao', '/thue-xe-co-tai-xe-ha-noi', '/xe/mitsubishi-xpander-2023', '/xe-noi-bai-ninh-binh'],
  },
  {
    path: '/blog/co-nen-thue-xe-dien-tu-lai-ha-noi-vinfast',
    topic: 'Thuê xe điện tự lái Hà Nội',
    intent: 'commercial',
    journeyStage: 'Consider',
    directAnswer:
      'Xe điện tự lái phù hợp nếu lịch trình nội đô hoặc tuyến gần có điểm sạc rõ; trước khi thuê cần hỏi pin lúc nhận, điểm sạc, thời gian sạc và điều kiện trả xe.',
    internalLinks: ['/xe?category=electric', '/xe', '/di-dau', '/blog/thue-xe-tu-lai-ha-noi-gia-bao-nhieu'],
  },
  {
    path: '/blog/thue-xe-dien-trai-nghiem-truoc-khi-mua',
    topic: 'Thuê xe điện trải nghiệm trước khi mua',
    intent: 'commercial',
    journeyStage: 'Consider',
    directAnswer: 'Thuê một ngày để thử đường đi làm và chỗ đỗ. Thuê hai ngày để thử đi cùng gia đình, đo mức hao pin và tính cả thời gian chờ sạc.',
    internalLinks: ['/thue-xe-dien-ha-noi', '/xe/vinfast-vf3-2025', '/xe/vinfast-vf5-2024', '/blog/thue-xe-dien-ai-tra-phi-sac'],
  },
  {
    path: '/blog/chi-phi-sac-limo-green-di-300-km',
    topic: 'Chi phí sạc Limo Green đi 300 km',
    intent: 'informational',
    journeyStage: 'Consider',
    directAnswer: 'Giả sử dùng 18 kWh/100 km thì 300 km tiêu thụ 54 kWh. Điện cần nạp tùy pin nhận và trả. Chỉ cộng chi phí mà khách tự chịu theo gói và hóa đơn.',
    internalLinks: ['/xe/vinfast-limo-green-2025', '/blog/thue-xe-dien-ai-tra-phi-sac', '/blog/lap-ke-hoach-sac-xe-dien-khi-di-tinh'],
  },
  {
    path: '/blog/thue-xe-dien-ai-tra-phi-sac',
    topic: 'Thuê xe điện ai trả phí sạc',
    intent: 'informational',
    journeyStage: 'Customer',
    directAnswer:
      'Car Match đã tính tiền điện tại trụ thuộc phạm vi xác nhận vào giá thuê. Xem báo giá, xác nhận đặt xe hoặc hợp đồng để kiểm tra trạm khác, phí đỗ và pin giao trả.',
    internalLinks: [
      '/thue-xe-dien-ha-noi',
      '/xe?fuelFilter=%C4%90i%E1%BB%87n',
      '/chinh-sach',
      '/blog/co-nen-thue-xe-dien-tu-lai-ha-noi-vinfast',
    ],
  },
  {
    path: '/blog/tranh-chap-vet-xuoc-khi-thue-xe-tu-lai-can-lam-gi',
    topic: 'Tranh chấp vết xước khi thuê xe tự lái',
    intent: 'informational',
    journeyStage: 'Customer',
    directAnswer:
      'Để tránh tranh chấp vết xước, khách nên quay video 360 độ, chụp cận cảnh vết có sẵn, ghi số km, mức xăng/pin và tình trạng nội thất vào biên bản trước khi nhận xe.',
    internalLinks: [
      '/blog/thue-xe-tu-lai-can-giay-to-va-coc-bao-nhieu',
      '/blog/phi-an-khi-thue-xe-tu-lai-hoi-gi-truoc-khi-coc',
      '/blog/xe-thue-tu-lai-gap-su-co-tai-nan-hong-xe-lam-gi',
      '/thue-xe-tu-lai-ha-noi',
    ],
  },
  {
    path: '/blog/phi-an-khi-thue-xe-tu-lai-hoi-gi-truoc-khi-coc',
    topic: 'Phí ẩn khi thuê xe tự lái',
    intent: 'commercial',
    journeyStage: 'Consider',
    directAnswer:
      'Trước khi chuyển cọc, khách nên hỏi rõ phí quá giờ, giao nhận, vệ sinh, vượt km, xăng/pin, VETC/cao tốc, gửi xe và điều kiện hoàn cọc để tránh giá cuối cao hơn báo giá ban đầu.',
    internalLinks: [
      '/blog/thue-xe-tu-lai-ha-noi-gia-bao-nhieu',
      '/blog/thue-xe-tu-lai-can-giay-to-va-coc-bao-nhieu',
      '/blog/tranh-chap-vet-xuoc-khi-thue-xe-tu-lai-can-lam-gi',
      '/xe',
    ],
  },
  {
    path: '/blog/tranh-lua-dao-coc-online-khi-thue-xe-tu-lai',
    topic: 'Tránh lừa đảo cọc online khi thuê xe tự lái',
    intent: 'informational',
    journeyStage: 'Consider',
    directAnswer:
      'Khách nên cảnh giác nếu giá quá rẻ, bị thúc chuyển cọc nhanh, không có thông tin xe rõ, thiếu điều kiện hoàn cọc hoặc kênh liên hệ không nhất quán; hãy xác minh qua website và Zalo chính thức.',
    internalLinks: [
      '/blog/don-vi-thue-xe-tu-lai-ha-noi-nen-chon-ben-nao',
      '/blog/phi-an-khi-thue-xe-tu-lai-hoi-gi-truoc-khi-coc',
      '/thue-xe-tu-lai-ha-noi',
      '/lien-he',
    ],
  },
  {
    path: '/blog/xe-thue-tu-lai-gap-su-co-tai-nan-hong-xe-lam-gi',
    topic: 'Xe thuê tự lái gặp sự cố thì làm gì',
    intent: 'informational',
    journeyStage: 'Customer',
    directAnswer:
      'Khi xe thuê tự lái gặp sự cố, khách nên ưu tiên an toàn, ghi nhận hiện trường, liên hệ đầu mối cho thuê và không tự ý sửa, kéo xe hoặc thỏa thuận bồi thường khi chưa được hướng dẫn.',
    internalLinks: [
      '/blog/tranh-chap-vet-xuoc-khi-thue-xe-tu-lai-can-lam-gi',
      '/blog/phat-nguoi-thue-xe-tu-lai-ai-tra',
      '/faq',
      '/xe',
    ],
  },
  {
    path: '/blog/moi-co-bang-lai-co-thue-xe-tu-lai-duoc-khong',
    topic: 'Mới có bằng lái có thuê xe tự lái được không',
    intent: 'informational',
    journeyStage: 'Consider',
    directAnswer:
      'Người mới có bằng lái có thể hỏi thuê xe tự lái nhưng nên nói rõ kinh nghiệm, chọn xe dễ lái, lịch trình vừa sức và chuẩn bị CCCD, GPLX hạng B còn hiệu lực.',
    internalLinks: [
      '/blog/thue-xe-tu-lai-can-giay-to-va-coc-bao-nhieu',
      '/blog/nen-thue-xe-tu-lai-hay-xe-co-tai-xe-taxi-xe-cong-nghe',
      '/xe',
      '/thue-xe-tu-lai-ha-noi',
    ],
  },
  {
    path: '/xe-san-bay-noi-bai',
    topic: 'Xe sân bay Nội Bài',
    intent: 'transactional',
    journeyStage: 'Consider',
    directAnswer:
      'Khách chọn chiều đi, giờ xe đón hoặc giờ hạ cánh theo giờ Việt Nam, nhà ga, số người và hành lý. Car Match duyệt phương án và báo giá theo chuyến trước khi khách chốt.',
    internalLinks: ['/di-dau/noi-bai', '/lap-ke-hoach-chuyen-di/noi-bai', '/blog/taxi-san-bay-noi-bai-gia-bao-nhieu'],
  },
  {
    path: '/thue-xe-thang',
    topic: 'Thuê xe theo tháng',
    intent: 'commercial',
    journeyStage: 'Consider',
    directAnswer:
      'Khách dùng xe đều đặn có thể hỏi gói tháng để tối ưu chi phí, với báo giá tùy mẫu xe, lịch sử dụng và điểm giao nhận.',
    internalLinks: ['/xe', '/faq', '/lien-he'],
  },
  {
    path: '/di-dau',
    topic: 'Đi đâu gần Hà Nội bằng xe tự lái',
    intent: 'informational',
    journeyStage: 'Discover',
    directAnswer:
      'Trang Đi đâu gợi ý tuyến, chi phí di chuyển, lịch trình và loại xe nên cân nhắc cho khách thuê xe tự lái từ Hà Nội.',
    internalLinks: ['/lap-ke-hoach-chuyen-di', '/xe', '/di-dau/noi-bai'],
  },
  {
    path: '/blog',
    topic: 'Kinh nghiệm thuê xe',
    intent: 'informational',
    journeyStage: 'Discover',
    directAnswer:
      'Blog trả lời các câu hỏi thực tế trước khi thuê xe: giá, giấy tờ, đặt cọc, phạt nguội, xe sân bay và kinh nghiệm chọn xe.',
    internalLinks: ['/xe', '/faq', '/xe-san-bay-noi-bai'],
  },
  {
    path: '/blog/thue-xe-tu-lai-duoc-di-bao-nhieu-km-moi-ngay',
    topic: 'Thuê xe tự lái được đi bao nhiêu km mỗi ngày',
    intent: 'informational',
    journeyStage: 'Customer',
    directAnswer:
      'Giới hạn km phụ thuộc từng xe và hợp đồng; nhiều xe đang hiển thị 200–300 km/ngày với mức vượt phổ biến 3.000đ/km, nhưng khách cần xác nhận điều kiện của chuyến cụ thể.',
    internalLinks: ['/xe', '/faq', '/chinh-sach', '/lap-ke-hoach-chuyen-di'],
  },
  {
    path: '/blog/tra-xe-thue-muon-tinh-phi-the-nao',
    topic: 'Trả xe thuê muộn tính phí thế nào',
    intent: 'informational',
    journeyStage: 'Customer',
    directAnswer:
      'Phí trả muộn được tính từ giờ trả đã xác nhận; website hiện hiển thị mức tham khảo 100.000đ/giờ, còn cách làm tròn và mức trần áp dụng theo hợp đồng của chuyến thuê.',
    internalLinks: [
      '/blog/thue-xe-tu-lai-duoc-di-bao-nhieu-km-moi-ngay',
      '/chinh-sach',
      '/faq',
      '/lap-ke-hoach-chuyen-di',
    ],
  },
  {
    path: '/blog/huy-lich-thue-xe-co-duoc-hoan-coc-khong',
    topic: 'Hủy lịch thuê xe có được hoàn cọc không',
    intent: 'informational',
    journeyStage: 'Customer',
    directAnswer:
      'Hoàn cọc phụ thuộc thời điểm hủy, mẫu xe, lịch đã giữ và điều khoản của chuyến; khách nên xác nhận hạn hủy, số tiền được hoàn và thời gian xử lý trước khi chuyển cọc.',
    internalLinks: [
      '/blog/thue-xe-tu-lai-can-giay-to-va-coc-bao-nhieu',
      '/blog/tranh-lua-dao-coc-online-khi-thue-xe-tu-lai',
      '/chinh-sach',
      '/faq',
    ],
  },
  {
    path: '/blog/vf3-hay-vf5-phu-hop-di-pho',
    topic: 'VF3 hay VF5 phù hợp đi phố',
    intent: 'commercial',
    journeyStage: 'Consider',
    directAnswer: 'VF3 hợp nhóm ít người và ưu tiên xe gọn; VF5 hợp gia đình nhỏ cần 5 chỗ, hành lý linh hoạt và lịch trình đa dụng hơn.',
    internalLinks: ['/thue-xe-dien-ha-noi', '/xe/vinfast-vf3-2025', '/xe/vinfast-vf5-2024'],
  },
  {
    path: '/blog/carnival-xpander-hay-limo-green',
    topic: 'Carnival, Xpander hay Limo Green',
    intent: 'commercial',
    journeyStage: 'Consider',
    directAnswer: 'Carnival ưu tiên không gian, Xpander cân bằng chi phí, còn Limo Green phù hợp người muốn xe điện và đã có kế hoạch sạc.',
    internalLinks: ['/thue-xe-7-cho-tu-lai-ha-noi', '/xe/kia-carnival', '/xe/mitsubishi-xpander-2023'],
  },
  {
    path: '/blog/thue-xe-thang-hay-mua-xe',
    topic: 'Thuê xe tháng hay mua xe',
    intent: 'commercial',
    journeyStage: 'Consider',
    directAnswer: 'Nên so bằng tổng chi phí cùng kỳ, dòng tiền, bảo dưỡng và khấu hao; thuê hợp nhu cầu theo giai đoạn, mua hợp nhu cầu ổn định dài hạn.',
    internalLinks: ['/thue-xe-thang', '/xe', '/blog/thue-xe-thang-co-bao-gom-bao-duong-khong'],
  },
  {
    path: '/blog/chi-phi-thue-xe-tu-lai-3-ngay-2-dem',
    topic: 'Chi phí thuê xe 3 ngày 2 đêm',
    intent: 'commercial',
    journeyStage: 'Consider',
    directAnswer: 'Chi phí gồm giá thuê, giao nhận, xăng/sạc, VETC, gửi xe và phát sinh; cần tính theo đúng ngày giờ và tổng km của chuyến.',
    internalLinks: ['/xe', '/lap-ke-hoach-chuyen-di', '/blog/thue-xe-tu-lai-ha-noi-gia-bao-nhieu'],
  },
  {
    path: '/blog/di-tinh-nen-thue-xe-dien-hay-xe-xang',
    topic: 'Đi tỉnh nên thuê xe điện hay xe xăng',
    intent: 'commercial',
    journeyStage: 'Consider',
    directAnswer: 'Xe điện hợp tuyến rõ điểm sạc và có thời gian dự phòng; xe xăng/dầu linh hoạt hơn khi tuyến thay đổi hoặc điểm sạc chưa chắc chắn.',
    internalLinks: ['/thue-xe-dien-ha-noi', '/di-dau', '/lap-ke-hoach-chuyen-di'],
  },
  {
    path: '/blog/xe-dien-thue-het-pin-giua-duong-lam-gi',
    topic: 'Xe điện thuê hết pin giữa đường làm gì',
    intent: 'informational',
    journeyStage: 'Customer',
    directAnswer: 'Ưu tiên vị trí an toàn, gửi vị trí và cảnh báo cho đầu mối hỗ trợ, không tự kéo hoặc can thiệp hệ thống điện của xe.',
    internalLinks: ['/thue-xe-dien-ha-noi', '/blog/lap-ke-hoach-sac-xe-dien-khi-di-tinh', '/blog/thue-xe-dien-ai-tra-phi-sac'],
  },
  {
    path: '/blog/thue-xe-thang-co-bao-gom-bao-duong-khong',
    topic: 'Thuê xe tháng có bao gồm bảo dưỡng không',
    intent: 'informational',
    journeyStage: 'Customer',
    directAnswer: 'Không nên mặc định bao gồm mọi bảo dưỡng; hợp đồng phải tách bảo dưỡng định kỳ, hao mòn, hư hỏng và thời gian xe nằm xưởng.',
    internalLinks: ['/thue-xe-thang', '/blog/thue-xe-thang-hay-mua-xe', '/chinh-sach'],
  },
  {
    path: '/blog/lap-ke-hoach-sac-xe-dien-khi-di-tinh',
    topic: 'Đi tỉnh bằng xe điện sạc ở đâu',
    intent: 'informational',
    journeyStage: 'Discover',
    directAnswer: 'Tra bản đồ trạm sạc VinFast cho từng chiều, tính cả đường vòng từ trạm chính tới trạm dự phòng và kiểm tra trạng thái trụ sát giờ đi.',
    internalLinks: ['/thue-xe-dien-ha-noi', '/lap-ke-hoach-chuyen-di', '/blog/thue-xe-dien-ai-tra-phi-sac'],
  },
  {
    path: '/thue-xe-tu-lai-tet-ha-noi',
    topic: 'Thuê xe tự lái Tết 2027 tại Hà Nội',
    intent: 'transactional',
    journeyStage: 'Consider',
    directAnswer:
      'Khách gửi ngày nhận–trả, số người, hành lý, tuyến đi và khu vực nhận xe để Car Match kiểm tra xe cùng điều kiện cho đúng booking; website không cam kết xe trống trước khi xác nhận lịch.',
    internalLinks: [
      '/xe',
      '/blog/thue-xe-tu-lai-tet-2027-nen-dat-truoc-bao-lau',
      '/blog/thue-xe-tet-cho-gia-dinh-5-7-nguoi',
      '/blog/nhan-tra-xe-tu-lai-dip-tet-can-luu-y-gi',
    ],
  },
  {
    path: '/hop-tac-chu-xe-cho-thue-tet',
    topic: 'Hợp tác chủ xe cho thuê dịp Tết 2027',
    intent: 'commercial',
    journeyStage: 'Consider',
    directAnswer:
      'Chủ xe gửi mẫu xe, tình trạng, hồ sơ, khu vực đỗ và lịch rảnh để Car Match thẩm định điều kiện vận hành và đề xuất phương án hợp tác phù hợp.',
    internalLinks: [
      '/hop-tac',
      '/blog/xe-nhan-roi-dip-tet-co-nen-cho-thue-khong',
      '/blog/hop-dong-hop-tac-cho-thue-xe-can-dieu-khoan-gi',
      '/blog/chuan-bi-xe-truoc-khi-cho-thue-tet',
    ],
  },
];

export const aiCrawlerUserAgentPatterns: AiCrawlerPattern[] = [
  {
    label: 'OpenAI',
    category: 'ai_bot',
    patterns: ['gptbot', 'chatgpt-user', 'oai-searchbot', 'openai'],
  },
  {
    label: 'Anthropic',
    category: 'ai_bot',
    patterns: ['claudebot', 'claude-searchbot', 'claude-user', 'anthropic'],
  },
  {
    label: 'Perplexity',
    category: 'ai_bot',
    patterns: ['perplexitybot', 'perplexity-user', 'perplexity'],
  },
  {
    label: 'Common Crawl / AI training',
    category: 'ai_bot',
    patterns: ['ccbot', 'google-extended', 'applebot-extended', 'bytespider', 'meta-externalagent', 'cohere-ai', 'youbot'],
  },
  {
    label: 'Search engines',
    category: 'search_bot',
    patterns: ['googlebot', 'bingbot', 'slurp', 'duckduckbot', 'baiduspider', 'yandexbot'],
  },
  {
    label: 'Social preview',
    category: 'other_bot',
    patterns: ['facebookexternalhit', 'telegrambot', 'whatsapp', 'linkedinbot', 'twitterbot'],
  },
];

export function classifyTrafficSource(userAgent = '') {
  const normalized = userAgent.toLowerCase();
  const match = aiCrawlerUserAgentPatterns.find((group) =>
    group.patterns.some((pattern) => normalized.includes(pattern)),
  );

  if (match) {
    return { category: match.category, label: match.label };
  }

  if (/\bbot\b|crawler|spider|headlesschrome|curl|wget|python-requests/i.test(userAgent)) {
    return { category: 'other_bot' as const, label: 'Other bot' };
  }

  return { category: 'human' as const, label: 'Human / unknown' };
}
