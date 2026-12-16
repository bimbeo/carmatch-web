type GuideGroup = { name: string; items: [string, string][] };

export const relatedGuides: Record<string, { heading: string; groups: GuideGroup[] }> = {
  '/xe': {
    heading: 'Kinh nghiệm thuê xe tự lái',
    groups: [
      { name: 'Thời gian và chi phí', items: [
        ['/blog/thue-xe-tu-lai-nua-ngay-ha-noi', 'Thuê nửa ngày'],
        ['/blog/thue-xe-tu-lai-trong-ngay-ha-noi', 'Nhận và trả trong ngày'],
        ['/blog/thue-xe-tu-lai-qua-dem-tinh-gia', 'Cách tính giá qua đêm'],
        ['/blog/thue-xe-tu-lai-cuoi-tuan-ha-noi', 'Đặt xe cuối tuần'],
        ['/blog/chi-phi-thue-xe-tu-lai-3-ngay-2-dem', 'Dự toán 3 ngày 2 đêm'],
        ['/blog/thue-xe-tu-lai-ha-noi-gia-bao-nhieu', 'Giá thuê theo loại xe'],
        ['/bang-gia/thue-xe-tu-lai-ha-noi-theo-thang-du-lieu', 'Mức giá từ 248 đơn thuê thực tế'],
      ] },
      { name: 'Chỗ ngồi và hành lý', items: [
        ['/blog/thue-xe-tu-lai-cho-gia-dinh-co-tre-nho', 'Đi cùng trẻ nhỏ'],
        ['/blog/thue-xe-cho-nguoi-cao-tuoi-di-tinh', 'Chọn xe cho người lớn tuổi'],
        ['/blog/thue-xe-gam-cao-tu-lai-di-tinh', 'Khi nào cần xe gầm cao?'],
        ['/blog/chon-xe-tu-lai-de-do-ham-chung-cu', 'Chọn xe dễ đỗ dưới hầm'],
        ['/blog/xe-tu-lai-4-cho-hay-5-cho', 'Xe 4 chỗ hay 5 chỗ?'],
        ['/blog/xpander-hay-limo-green-cho-nhom-dong', 'Xpander hay Limo Green?'],
        ['/blog/vf6-hay-vf7-phu-hop-di-tinh-hon', 'So VF6 và VF7 đi tỉnh'],
      ] },
      { name: 'Điểm nhận xe', items: [
        ['/thue-xe-tu-lai-vinhomes-ocean-park', 'Ocean Park'],
        ['/thue-xe-tu-lai-vinhomes-smart-city', 'Smart City'],
        ['/thue-xe-tu-lai-tay-ho', 'Tây Hồ'],
        ['/thue-xe-tu-lai-linh-dam-hoang-mai', 'Linh Đàm, Hoàng Mai'],
        ['/thue-xe-tu-lai-hai-ba-trung', 'Hai Bà Trưng'],
      ] },
      { name: 'Trước khi nhận xe', items: [
        ['/tai-lieu/checklist-nhan-tra-xe-tu-lai', 'Danh sách kiểm tra khi nhận và trả xe'],
        ['/tai-lieu/mau-bien-ban-ban-giao-oto-tu-lai', 'Tải mẫu biên bản bàn giao'],
        ['/blog/don-vi-thue-xe-tu-lai-ha-noi-nen-chon-ben-nao', 'So sánh hai báo giá cùng lịch'],
      ] },
    ],
  },
  '/thue-xe-thang': {
    heading: 'Ai sẽ dùng xe trong tháng?',
    groups: [
      { name: '', items: [
        ['/blog/thue-xe-thang-nhieu-nguoi-lai', 'Đăng ký nhiều người cùng lái'],
        ['/thue-xe-thay-the-khi-sua-oto-ha-noi', 'Thuê xe trong thời gian sửa ô tô'],
      ] },
    ],
  },
  '/thue-xe-tu-lai-dong-anh-noi-bai': {
    heading: 'Hạ cánh ở Nội Bài, trả xe ở đâu?',
    groups: [
      { name: '', items: [
        ['/blog/nhan-xe-tu-lai-noi-bai-tra-trong-ha-noi', 'Nhận xe ở sân bay và trả tại Hà Nội'],
      ] },
    ],
  },
  '/thue-xe-dien-ha-noi': {
    heading: 'Lần đầu thuê xe điện?',
    groups: [
      { name: '', items: [
        ['/blog/huong-dan-sac-xe-dien-thue-lan-dau', 'Cách sạc tại trạm'],
        ['/blog/thue-xe-dien-tra-xe-can-bao-nhieu-pin', 'Mức pin khi trả xe'],
        ['/blog/thue-xe-dien-khong-co-cho-sac-tai-nha', 'Thuê xe khi nhà không có chỗ sạc'],
        ['/blog/thue-vf3-hay-vf5-di-tinh-gan', 'Chọn VF3 hay VF5 đi gần'],
      ] },
    ],
  },
  '/di-dau': {
    heading: 'Dự trù chi phí theo tuyến',
    groups: [
      { name: '', items: [
        ['/blog/chi-phi-thue-xe-tu-lai-di-ha-giang', 'Hà Giang qua những chặng đèo'],
        ['/blog/di-thung-nai-bang-o-to-tu-lai', 'Đi Thung Nai bằng ô tô'],
        ['/blog/chi-phi-thue-xe-tu-lai-di-cat-ba', 'Đi Cát Bà và tính phí phà'],
      ] },
    ],
  },
  '/thue-xe-tu-lai-tet-ha-noi': {
    heading: 'Dự định đi vào dịp khác?',
    groups: [
      { name: '', items: [
        ['/blog/thue-xe-tu-lai-di-le-dau-nam-tu-ha-noi', 'Đi lễ đầu năm'],
        ['/thue-xe-tu-lai-le-30-4-1-5-ha-noi', 'Kỳ nghỉ 30/4 và 1/5'],
        ['/blog/thue-xe-tu-lai-du-lich-he-gia-dinh', 'Nghỉ hè cùng gia đình'],
        ['/blog/thue-xe-tu-lai-quoc-khanh-2-9-ha-noi', 'Quốc khánh 2/9'],
        ['/blog/thue-xe-tu-lai-di-san-may-mua-lua', 'Săn mây và ngắm lúa'],
      ] },
    ],
  },
  '/xe-san-bay-noi-bai': {
    heading: 'Cần xe sau khi rời sân bay?',
    groups: [
      { name: 'Xe có tài xế', items: [
        ['/thue-xe-co-tai-xe-theo-gio-ha-noi', 'Thuê theo giờ tại Hà Nội'],
        ['/xe-co-tai-xe-ha-noi-di-tinh', 'Đi tỉnh từ Hà Nội'],
        ['/xe-cong-tac-khu-cong-nghiep', 'Đi công tác tại khu công nghiệp'],
        ['/thue-xe-co-lai-su-kien-ha-noi', 'Đưa đón khách dự sự kiện'],
      ] },
      { name: 'In English', items: [
        ['/en/noi-bai-airport-to-ninh-binh-private-transfer', 'Private transfer to Ninh Binh'],
        ['/en/guides/hanoi-car-rental-with-or-without-driver', 'Self-drive or hire a driver?'],
      ] },
    ],
  },
  '/xe/mitsubishi-xpander-2023': {
    heading: 'Sắp xếp hành lý',
    groups: [
      { name: '', items: [
        ['/blog/xpander-cho-duoc-bao-nhieu-vali', 'Xpander chở được bao nhiêu vali?'],
      ] },
    ],
  },
  '/xe/toyota-raize-2022': {
    heading: 'Chọn xe cho gia đình',
    groups: [
      { name: '', items: [
        ['/blog/toyota-raize-di-tinh-4-nguoi', 'Raize có phù hợp cho 4 người đi tỉnh?'],
      ] },
    ],
  },
  '/xe/hyundai-creta-2025': {
    heading: 'Chuyến đi cuối tuần',
    groups: [
      { name: '', items: [
        ['/blog/thue-hyundai-creta-cuoi-tuan-di-tinh', 'Đi tỉnh bằng Hyundai Creta cần lưu ý gì?'],
      ] },
    ],
  },
  '/xe/mazda-3-2018': {
    heading: 'Đi công tác',
    groups: [
      { name: '', items: [
        ['/blog/mazda-3-thue-di-cong-tac-ha-noi', 'Chọn Mazda 3 cho lịch gặp khách tại Hà Nội'],
      ] },
    ],
  },
  '/xe/vinfast-fadil-2021': {
    heading: 'Di chuyển trong phố',
    groups: [
      { name: '', items: [
        ['/blog/thue-vinfast-fadil-di-pho-ha-noi', 'Đi phố và tìm chỗ đỗ với VinFast Fadil'],
      ] },
    ],
  },
  '/xe/jaecoo-j7-2025': {
    heading: 'Chuẩn bị đi tỉnh',
    groups: [
      { name: '', items: [
        ['/blog/thue-jaecoo-j7-xang-di-tinh', 'Lên kế hoạch đổ và trả xăng cho Jaecoo J7'],
      ] },
    ],
  },
  '/xe/kia-carnival': {
    heading: 'Đi tỉnh cùng gia đình',
    groups: [
      { name: '', items: [
        ['/di-dau/chu-de/xe-7-cho-di-tinh', 'Tính tiền xăng và phí đường bộ theo tuyến'],
        ['/tai-lieu/so-sanh-cop-xe-thue-theo-vali', 'Ước tính chỗ để vali'],
      ] },
    ],
  },
  '/thue-xe-7-cho-tu-lai-ha-noi': {
    heading: 'Đi xa với nhiều hành lý',
    groups: [
      { name: '', items: [
        ['/di-dau/chu-de/xe-7-cho-di-tinh', 'Dự trù chi phí đi tỉnh'],
        ['/blog/xpander-cho-duoc-bao-nhieu-vali', 'Xếp vali trên Xpander'],
        ['/blog/xpander-hay-limo-green-cho-nhom-dong', 'So Xpander với Limo Green'],
      ] },
    ],
  },
};
