function withDirectAnswerClass(attributes = '') {
  if (/\bclass\s*=\s*(["'])/i.test(attributes)) {
    return attributes.replace(/\bclass\s*=\s*(["'])([^"']*)\1/i, (_match, quote, value) => {
      const classes = new Set(String(value).split(/\s+/).filter(Boolean));
      classes.add('direct-answer');
      return `class=${quote}${Array.from(classes).join(' ')}${quote}`;
    });
  }
  return `${attributes} class="direct-answer"`;
}

// Monthly guides in the CMS can still contain the old slug and auto-generated link text.
const legacyKm = 'xe-thue-tu-lai-gioi-han-km-va-phi-vuot-km';
const dailyKm = 'thue-xe-tu-lai-duoc-di-bao-nhieu-km-moi-ngay';
const guideLabels = new Map([
  [dailyKm, 'Cách tính phí vượt km khi thuê theo ngày'],
  ['hop-dong-thue-xe-thang-can-dieu-khoan-gi', 'Điều khoản trong hợp đồng thuê tháng'],
  ['thue-xe-thang-co-bao-gom-bao-duong-khong', 'Chi phí bảo dưỡng khi thuê tháng'],
  ['xe-thue-khong-khoi-dong-can-lam-gi', 'Khi xe thuê không khởi động được'],
  ['thue-xe-thang-cho-nhan-vien-di-cong-tac', 'Thuê xe tháng cho nhân viên đi công tác'],
  ['thue-xe-thang-cho-doanh-nghiep-nho', 'Thuê xe tháng cho doanh nghiệp nhỏ'],
  ['thue-vf5-theo-ngay-hay-theo-thang', 'Thuê VF5 theo ngày hay theo tháng'],
  ['thue-xe-thang-co-gioi-han-km-khong', 'Giới hạn km khi thuê tháng'],
  ['goi-thue-xe-22-ngay-va-30-ngay-khac-gi-nhau', 'So sánh gói 22 và 30 ngày'],
  ['thue-xe-thang-co-xuat-hoa-don-khong', 'Hóa đơn thuê xe tháng'],
  ['nguoi-nuoc-ngoai-thue-xe-tu-lai-can-giay-to-gi', 'Giấy tờ cho người nước ngoài'],
  ['co-duoc-cho-nguoi-khac-lai-xe-thue-khong', 'Điều kiện thêm người lái'],
  ['phi-vetc-xe-thue-thanh-toan-the-nao', 'Thanh toán phí VETC'],
  ['co-duoc-di-xe-thue-ra-ngoai-ha-noi-khong', 'Tự lái xe ra ngoài Hà Nội'],
  ['bien-ban-ban-giao-xe-thue-can-co-gi', 'Biên bản bàn giao xe'],
  ['xe-thay-the-khi-bao-duong-xu-ly-the-nao', 'Xe thay thế khi bảo dưỡng'],
]);

function normalizeGuideLinks(html) {
  return html.replace(
    /(<a\b[^>]*?\shref=)(["'])\/blog\/([a-z0-9-]+)\2([^>]*>)([^<]*)(<\/a>)/gi,
    (link, prefix, quote, slug, attrs, label, end) => {
      const target = slug === legacyKm ? dailyKm : slug;
      if (!guideLabels.has(target)) return link;
      const text = label.trim() === slug.replaceAll('-', ' ') ? guideLabels.get(target) : label;
      return prefix + quote + '/blog/' + target + quote + attrs + text + end;
    }
  );
}

export function deTemplateDirectAnswer(html = '') {
  return normalizeGuideLinks(String(html)).replace(
    /<p([^>]*)>\s*(?:<strong>\s*Câu trả lời ngắn:\s*<\/strong>|Câu trả lời ngắn:)\s*/gi,
    (_match, attributes) => `<p${withDirectAnswerClass(attributes)}>`
  );
}
