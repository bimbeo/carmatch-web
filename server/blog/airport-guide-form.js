import { AIRPORT_AREAS, AIRPORT_DIRECTIONS, AIRPORT_LOAD_FIELDS, AIRPORT_PATH, AIRPORT_TERMINALS } from '../../src/data/airportTransfer.mjs';

const guides = new Map([
  ['noi-bai-ve-pho-co-di-bang-gi', ['oldtown', 'Đón từ Nội Bài về Phố cổ']],
  ['dat-xe-tien-san-bay-noi-bai-sang-som', ['early', 'Tính giờ đón đi Nội Bài']],
  ['kinh-nghiem-don-khach-san-bay-noi-bai-t1-t2', ['arrival', 'Hẹn xe theo chuyến bay đến']],
  ['taxi-san-bay-noi-bai-gia-bao-nhieu', ['price', 'So hai báo giá xe Nội Bài']],
]);

const minuteInput = (name, label, min, initial) =>
  `<label>${label}<input type="number" inputmode="numeric" name="${name}" min="${min}" max="720" required value="${initial}"></label>`;

function quoteComparison() {
  return `<div class="airport-fields" data-compare-fields hidden>
    <p>Nhập giá cùng chiều, cùng giờ và loại xe (đồng). Ghi 0 nếu đã bao gồm mọi phí. Để trống khoản chưa rõ.</p>
    ${['base', 'extra'].map(field => ['A', 'B'].map(key => `<label>${key} · ${field === 'base' ? 'Giá xe' : 'Phí trả thêm'}
      <input name="${field}${key}" inputmode="numeric" autocomplete="off" placeholder="Chưa rõ"></label>`).join('')).join('')}
    <output data-compare></output>
    <p>Đây là phép tính từ số bạn nhập. Các mức giá này chỉ dùng trên trang này.</p>
  </div>`;
}

export function airportGuideForm(slug) {
  if (!guides.has(slug)) return '';
  const [guide, heading] = guides.get(slug);
  const early = guide === 'early';
  const price = guide === 'price';
  const loadFields = AIRPORT_LOAD_FIELDS.map(([name, label, min, max, initial]) => {
    const options = Array.from({ length: max - min + 1 }, (_, index) => {
      const n = min + index;
      return `<option${n === (name === 'passengers' ? 2 : initial) ? ' selected' : ''}>${n}</option>`;
    });
    return `<label>${label}<select name="${name}">${options.join('')}</select></label>`;
  });
  const summary = price ? 'Nhận báo giá theo lịch của bạn' : heading;
  return `<cm-trip-guide class="rental-price-guide airport-blog-guide" data-tool="airport" data-guide="${guide}">
    ${early || price ? `<h2>${heading}</h2>` : ''}
    <form>
      ${price ? quoteComparison() : ''}
      ${early ? '' : `<details class="airport-schedule"><summary>${summary}</summary>`}
      <div class="full" id="lich-san-bay" tabindex="-1">
      <div data-schedule class="airport-fields" hidden>
      <p>${early ? 'Điều chỉnh số phút theo hướng dẫn của hãng và đường đi. ' : ''}Dùng giờ Việt Nam.</p>
      ${price ? `<label class="full">Chiều đi<select name="direction">${['from_airport', 'to_airport'].map(key => `<option value="${key}">${AIRPORT_DIRECTIONS[key]}</option>`).join('')}</select></label>` : ''}
      <label><span data-date-label>${early ? 'Ngày bay' : 'Ngày hạ cánh'}</span><input name="date" type="date" required></label>
      <label><span data-time-label>${early ? 'Giờ khởi hành' : 'Giờ hạ cánh'}</span><input name="time" type="time" required value="${early ? '07:00' : '12:00'}"></label>
      ${early ? `<div class="airport-fields minutes">
        ${minuteInput('lead', 'Đến sớm (phút)', 1, 120)}
        ${minuteInput('drive', 'Đi đường (phút)', 1, 45)}
        ${minuteInput('buffer', 'Dự phòng (phút)', 0, 15)}
      </div>` : ''}
      <label><span data-area-label>${early ? 'Khu vực đón' : 'Khu vực trả'}</span>
        <select name="area"><option value="">Chọn sau</option>${AIRPORT_AREAS.map(area => `<option${guide === 'oldtown' && area === 'Phố cổ' ? ' selected' : ''}>${area}</option>`).join('')}</select>
      </label>
      <label>Nhà ga<select name="terminal">${Object.entries(AIRPORT_TERMINALS).map(([key, name]) => `<option value="${key}">${name}</option>`).join('')}</select></label>
      ${loadFields.slice(0, 2).join('')}
      <details><summary>Thêm vali cabin hoặc xe đẩy</summary><div class="airport-fields">${loadFields.slice(2).join('')}</div></details>
      <output data-trip></output>
      <a class="button full" data-next data-blog-action="inline_airport_quote">Tiếp tục nhận báo giá →</a>
      <p>Bạn có thể sửa lịch ở bước tiếp theo. Car Match kiểm tra xe rồi báo giá.</p>
      </div>
      <a data-fallback href="${AIRPORT_PATH}#dat-xe">Chọn lịch và hỏi giá xe Nội Bài →</a>
      </div>
      ${early ? '' : '</details>'}
    </form>
  </cm-trip-guide>`;
}
