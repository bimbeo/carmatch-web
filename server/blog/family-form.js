import { BOOKING_PICKUP_LOCATIONS } from '../../src/data/bookingPickupLocations.ts';
import { electricExample } from './electric-form.js';

const vf3 = ['vinfast-vf3-2025', 'VF 3 2025', 'Điện', 3190, 1679, 1652];
const fadil = ['vinfast-fadil-2021', 'Fadil 2021', 'Xăng', 3676, 1632, 1530];
const raize = ['toyota-raize-2022', 'Raize 2022', 'Xăng', 4030, 1710, 1605];

const xpander = ['mitsubishi-xpander-2023', 'Xpander 2023', 'Xăng'];
const creta = ['hyundai-creta-2025', 'Creta 2025', 'Xăng'];
const mazda = ['mazda-3-2018', 'Mazda 3 2018', 'Xăng'];
const j7 = ['jaecoo-j7-2025', 'J7 2025', 'Xăng'];
const vf7 = ['vinfast-vf7s-2025', 'VF 7S', 'Điện'];

const vf5 = ['vinfast-vf5-2024', 'VF 5 2024', 'Điện'];
const limo = ['vinfast-limo-green-2025', 'Limo Green', 'Điện'];

export const familyGuides = {
  'thue-xe-tu-lai-quoc-khanh-2-9-ha-noi': {
    heading: 'So giá xe dịp 2/9', days: 2, cars: [raize, xpander], season: 'september', delivery: true,
  },
  'thue-xe-tu-lai-tet-duong-lich-ha-noi': {
    heading: 'Xem giá thuê xe dịp 1/1', days: 1, cars: [mazda, raize, xpander], season: 'january',
  },
  'thue-xe-tu-lai-di-le-dau-nam-tu-ha-noi': {
    heading: 'So giờ nhận xe đi lễ', days: 1, cars: [raize, xpander, ['kia-carnival', 'Kia Carnival', 'Dầu']], season: 'pilgrimage',
  },
  'thue-xe-tu-lai-du-lich-he-gia-dinh': {
    heading: 'So xe 7 chỗ đi biển', days: 2, cars: [xpander, limo, ['kia-carnival', 'Kia Carnival', 'Dầu']],
    season: 'summer', luggage: [65, 42, 26],
  },
  'dat-xe-ma-mau-da-chon-khong-con': {
    heading: 'So giá hai xe cho cùng lịch', days: 2, cars: [mazda, raize], fuel: [540, 7.5], sharedFuel: true,
  },
  'thue-xe-tu-lai-nhan-tra-xang-the-nao': {
    heading: 'Tính tiền thuê và dự trù xăng', days: 1, cars: [mazda, xpander], fuel: [180, 7], sharedFuel: true,
  },
  'phi-ve-sinh-xe-tu-lai-tinh-khi-nao': {
    heading: 'So giá xe cho chuyến đi biển', days: 2, cars: [mazda, xpander],
  },
  'de-quen-do-tren-xe-thue-tu-lai': {
    heading: 'Xem xe cho chuyến đi tiếp theo', days: 1, cars: [xpander, ['kia-carnival', 'Kia Carnival', 'Dầu']],
  },
  'bao-hiem-xe-thue-chi-tra-nhung-gi': {
    heading: 'Chọn xe để hỏi về bảo hiểm', days: 2, cars: [raize, xpander],
  },
  'nen-thue-xe-tu-lai-hay-xe-co-tai-xe-taxi-xe-cong-nghe': {
    heading: 'So giá tự lái cho nhóm 5 người', days: 1, cars: [xpander, limo, ['kia-carnival', 'Kia Carnival', 'Dầu']],
  },
  'nhan-xe-tu-lai-tai-khach-san-ha-noi': {
    heading: 'So giá thuê xe và phí giao tại khách sạn', days: 1, cars: [vf5, xpander], hotel: true,
  },
  'thue-xe-dien-trai-nghiem-truoc-khi-mua': {
    heading: 'So giá VF 3 và VF 5 theo lịch', days: 1, cars: [vf3, vf5], ev: 'trial',
  },
  'chi-phi-sac-limo-green-di-300-km': {
    heading: 'So giá Limo Green và Xpander', days: 2, cars: [limo, xpander], ev: 'limo',
  },
  'thue-xe-dien-ai-tra-phi-sac': {
    heading: 'Giá thuê xe và phí sạc', days: 1, cars: [vf3, vf5, limo], ev: 'invoice',
  },
  'lap-ke-hoach-sac-xe-dien-khi-di-tinh': {
    heading: 'Chọn xe điện đi tỉnh', days: 2,
    cars: [vf5, ['vinfast-vf6', 'VF 6', 'Điện'], limo], ev: 'route',
  },
  'xpander-cho-duoc-bao-nhieu-vali': {
    heading: 'So giá xe 7 chỗ và tính chỗ để vali', days: 2,
    cars: [xpander, ['kia-carnival', 'Kia Carnival', 'Dầu']], luggage: [75, 50, 30],
  },
  'toyota-raize-di-tinh-4-nguoi': {
    heading: 'So giá xe đi Ninh Bình', days: 1,
    cars: [raize, xpander], luggage: [55, 35, 23],
  },
  'thue-hyundai-creta-cuoi-tuan-di-tinh': {
    heading: 'So giá thuê xe đi Tam Đảo', days: 2,
    cars: [creta, raize, mazda], fuel: [180, 8],
  },
  'mazda-3-thue-di-cong-tac-ha-noi': {
    heading: 'Dự trù chi phí đi công tác', days: 2,
    cars: [mazda, raize], fuel: [160, 7.5],
  },
  'thue-vinfast-fadil-di-pho-ha-noi': {
    heading: 'Tính tiền xe đi phố trong ngày', days: 1,
    cars: [fadil, raize], fuel: [60, 8],
  },
  'thue-jaecoo-j7-xang-di-tinh': {
    heading: 'Giá thuê J7 theo lịch', days: 1,
    cars: [j7, raize], fuel: [340, 8.5],
  },
  'thue-vf3-hay-vf5-di-tinh-gan': {
    heading: 'So giá và dự trù pin cho chuyến đi', days: 1,
    cars: [vf3, vf5], battery: true,
  },
  'jaecoo-j7-hay-vf7-di-tinh': {
    heading: 'So giá J7 và VF 7S cùng lịch', days: 1, cars: [j7, vf7],
  },
  'thue-xe-gam-cao-tu-lai-di-tinh': {
    heading: 'So giá xe gầm cao 5 chỗ', days: 2,
    cars: [raize, ['vinfast-vf6', 'VF 6', 'Điện'], ['vinfast-vf7s-2025', 'VF 7S', 'Điện']],
  },
  'chon-xe-tu-lai-de-do-ham-chung-cu': {
    heading: 'So xe theo ô đỗ và lịch thuê', days: 1, parking: true,
    cars: [vf3, fadil, raize],
  },
  'thue-xe-cho-nguoi-cao-tuoi-di-tinh': {
    heading: 'So giá xe cho chuyến đi cùng ông bà', days: 2,
    cars: [xpander, ['kia-carnival', 'Kia Carnival', 'Dầu']],
  },
};

function hourOptions(selected) {
  return Array.from({ length: 17 }, (_, i) => i + 7)
    .map(h => `<option value="${h}"${h === selected ? ' selected' : ''}>${h}h</option>`).join('');
}

function tripExample({ luggage, fuel, battery, sharedFuel }) {
  let title, fields, note;
  if (luggage) {
    title = 'Hai vali đặt nằm cần bao nhiêu chỗ?';
    fields = [['Dài (cm)', luggage[0]], ['Rộng (cm)', luggage[1]], ['Dày (cm)', luggage[2]]];
    note = 'Đo cả bánh xe và tay cầm. Hai vali cùng cỡ, đặt cạnh nhau. Đối chiếu thêm cửa cốp và lưng ghế.';
  } else if (fuel) {
    title = 'Dự trù tiền xăng và km vượt';
    fields = [['Cả chuyến (km)', fuel[0], 9999], ['Lít/100 km', fuel[1], 99, 0.1], ['Giá xăng (đ/lít)', 22000, 99999]];
    note = sharedFuel
      ? 'Tạm tính cùng mức tiêu thụ cho hai xe. Bạn có thể chỉnh tiền xăng từng xe ở bảng so sánh. Chưa gồm phí đường và đỗ xe.'
      : 'Thay số ví dụ theo xe và tuyến bạn đi. Chưa gồm phí đường và đỗ xe. Tiền cọc chỉ tính trên giá thuê.';
  } else if (battery) {
    title = 'Cần sạc thêm bao nhiêu pin?';
    fields = [['Cả chuyến (km)', 100, 9999], ['Pin khi nhận (%)', 80, 100], ['Pin hao mỗi 10 km (%)', 5, 100, 0.1], ['Pin muốn còn (%)', 20, 100]];
    note = 'Thay số ví dụ bằng mức hao pin thực tế của xe và mức cần có khi về. Nếu cần trả xe với nhiều pin hơn, nhập mức đã hẹn.';
  } else return '';
  return `<details${sharedFuel ? ' data-shared-fuel' : ''} data-example="${luggage ? 'bags' : fuel ? 'fuel' : 'battery'}">
    <summary>${title}</summary>
    <div class="bay-size">${fields.map(([label, value, max = 300, step = 1]) =>
      `<label>${label}<input type="number" min="${step}" max="${max}" step="${step}" inputmode="${step < 1 ? 'decimal' : 'numeric'}" value="${value}" required></label>`).join('')}</div>
    ${luggage ? `<div class="bag-layout" hidden>
      <span><i aria-hidden="true"></i><b></b></span><span><i aria-hidden="true"></i><b></b></span>
    </div>` : ''}
    <p data-result aria-live="polite"></p>
    <p>${note}</p>
  </details>`;
}

export function familyForm(slug) {
  if (!Object.hasOwn(familyGuides, slug)) return '';
  const { heading, cars, days, parking, ev, hotel, season, delivery } = familyGuides[slug];
  const handover = hotel || delivery;
  return `<cm-trip-guide class="rental-price-guide family-guide" data-tool="family" data-days="${days}"${season ? ` data-season="${season}"` : ''} id="lich-thue">
    <h2>${heading}</h2>
    <form hidden>
      ${season ? '<div data-presets role="group" aria-label="Lịch tham khảo"></div>' : ''}
      ${ev ? electricExample(ev) : ''}
      <label>Ngày nhận<input type="date" name="from" required></label>
      <label>Giờ nhận<select name="pickupHour">${hourOptions(8)}</select></label>
      <label>Ngày trả<input type="date" name="to" required></label>
      <label>Giờ trả<select name="returnHour">${hourOptions(20)}</select></label>
      ${handover ? `<label class="hotel-option">${hotel ? 'Giao nhận tại khách sạn' : 'Cách nhận và trả xe'}
        <select name="handover">
          <option value="pickup">${hotel ? 'Chỉ giao đến khách sạn' : 'Chỉ giao xe tận nơi'}</option>
          <option value="return">${hotel ? 'Chỉ nhận lại tại khách sạn' : 'Chỉ nhận lại xe tận nơi'}</option>
          <option value="roundtrip">Giao nhận hai chiều</option>
          <option value="self"${delivery ? ' selected' : ''}>Tự nhận và trả tại điểm</option>
        </select>
      </label>
      <label class="hotel-option"><span data-point-label>Điểm bạn tự trả xe</span>
        <select name="point">${BOOKING_PICKUP_LOCATIONS.map(loc => `<option value="${loc.id}">${loc.name}${loc.id === 'ocean-park' ? ' · Gia Lâm' : ''}</option>`).join('')}</select>
      </label>` : ''}
      <fieldset><legend>Chọn xe · ${handover ? 'Tổng gồm phí giao nhận dự kiến' : 'Tổng tiền thuê dự kiến'}</legend>
        ${cars.map(([slug, name, fuel, length, width, height], i) => `
          <label class="family-car">
            <input type="radio" name="car" value="${slug}" data-name="${name}" ${i === 0 ? 'checked' : ''}
              ${parking ? `data-size="${length},${width},${height}"` : ''}>
            <span>${name} <small>${fuel}</small></span>
            <strong>…</strong>
          </label>`).join('')}
      </fieldset>
      ${parking ? `<details>
        <summary>Tính khoảng trống trong ô đỗ</summary>
        <div class="bay-size">
          <label>Dài (cm)<input type="number" inputmode="numeric" min="1" max="9999" value="450" data-size-input></label>
          <label>Rộng (cm)<input type="number" inputmode="numeric" min="1" max="9999" value="230" data-size-input></label>
        </div>
        <p data-space aria-live="polite"></p>
        <p>Thay số ví dụ bằng kích thước sử dụng được. Chưa trừ khoảng mở cửa và gương. Kiểm tra riêng biển giới hạn chiều cao, dốc và khúc cua.</p>
      </details>` : ''}
      ${ev ? '' : tripExample(familyGuides[slug])}
      <output aria-live="polite"></output>
      ${season ? '<div data-windows role="group" aria-label="Chọn gói lễ theo ngày nhận và trả" hidden></div>' : ''}
      <a class="family-book" data-blog-action="family_book" href="/xe">Xem xe và đặt</a>
      <div data-compare>${cars.map(([slug, name]) => `<a data-other="${slug}" data-blog-action="family_compare" href="/cong-cu/tinh-chi-phi-thue-xe-tu-lai">So với ${name} →</a>`).join('')}</div>
    </form>
    <p>${season ? (delivery ? 'Nhập địa chỉ giao tận nơi ở bước đặt xe. ' : '') + 'Lịch mẫu có thể thay đổi. Kiểm tra xe trống và xác nhận giá, phụ phí trước khi cọc.' : hotel ? 'Nhập địa chỉ ở bước đặt xe. Car Match xác nhận lịch, chỗ dừng và phí trước khi giao.' : 'Tự nhận và trả xe tại điểm hẹn. Kiểm tra lịch trống và phí giao tận nơi trên trang xe.'}</p>
    <a data-fallback href="/xe">Chọn xe và xem giá theo lịch →</a>
  </cm-trip-guide>`;
}
