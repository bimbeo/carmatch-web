import { useState } from 'react';
import { Box, Route, UsersRound } from 'lucide-react';
import { cargoEstimate } from '@/lib/specialRequest';
import { inputStyle, panelStyle } from './ServiceQuote';
import SpecialRequest from './SpecialRequest';

const link = 'font-bold text-brand-700 underline underline-offset-4';
const title = 'mb-3 text-xl font-bold tracking-tight';
const layout = 'grid min-w-0 items-start gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.12fr)]';

export function ServiceGuide({ kind }: { kind: 'largeGroup' | 'monthlyDriver' }) {
  const group = kind === 'largeGroup';
  return (
    <div className={layout}>
      <div className="min-w-0 space-y-5 leading-7">
        <section className="rounded-3xl bg-[#121a44] p-5 text-white sm:p-7">
          {group ? <UsersRound className="mb-4 text-teal-200" /> : <Route className="mb-4 text-teal-200" />}
          <h2 className={title}>
            {group ? 'Đếm người trước, kiểm tra cốp sau' : 'Hai lượt đón có cần xe chờ cả ngày?'}
          </h2>
          {group ? (
            <>
              <p>
                Ví dụ, 6 người lớn và 2 trẻ em, trong đó một người lớn lái xe, cần ít nhất 8 chỗ. Nếu thêm một
                người đi cùng, hãy yêu cầu đúng 9 ghế.
              </p>
              <p className="mt-3 text-slate-200">
                Đi tỉnh với 4 vali lớn? Hãy hỏi ảnh cốp khi dựng đủ hàng ghế, kèm chiều sâu từ lưng ghế cuối
                tới cửa cốp. Không tính chỗ của người ngồi làm chỗ xếp đồ.
              </p>
            </>
          ) : (
            <>
              <p>
                Chẳng hạn, xe đưa chuyên gia từ Hà Nội đến nhà máy lúc 8h và đón về lúc 17h. Nếu mỗi lượt dài
                30 km và đi 22 ngày, phần đường có khách là 1.320 km/tháng.
              </p>
              <p className="mt-3 text-slate-200">
                Hãy xin hai báo giá cho cùng lịch. Một phương án chỉ đón hai lượt, phương án còn lại có xe chờ
                để đi họp giữa ngày. Hỏi cả cách tính km khi xe chạy đến điểm đón.
              </p>
            </>
          )}
          <a
            className="mt-4 inline-flex min-h-11 items-center rounded-xl bg-white px-4 font-bold text-brand-700"
            href="#hoi-gia"
          >
            {group ? 'Gửi lịch và số người' : 'Lập lịch để hỏi giá'} ↓
          </a>
        </section>
        <section className={panelStyle}>
          {group ? (
            <>
              <h2 className={title}>Bằng B có lái được xe 9 chỗ?</h2>
              <p>
                Về số ghế, hạng B theo luật hiện hành cho phép lái ô tô chở tối đa 8 hành khách ngoài người
                lái. Hãy đối chiếu số chỗ trên đăng ký và hạn chế ghi trên bằng, nhất là khi đổi giữa số tự
                động và số sàn.
              </p>
              <a
                className={link}
                href="https://xaydungchinhsach.chinhphu.vn/toan-van-luat-trat-tu-an-toan-giao-thong-duong-bo-119240909105718285.htm"
                target="_blank"
                rel="noopener noreferrer"
              >
                Xem Điều 57, khoản 1, điểm d
              </a>
              <h3 className="mt-5 font-bold">Trước khi giữ xe</h3>
              <p>
                Hỏi tổng tiền theo ngày giờ, phí giao nhận, cọc và hạn mức km. Nếu có người thay lái, báo
                trước để kiểm tra hồ sơ từng người.
              </p>
              <p className="mt-4">
                <a className={link} href="/tai-lieu/so-sanh-cop-xe-thue-theo-vali">
                  Ước tính chỗ cần cho vali
                </a>{' '}
                ·{' '}
                <a className={link} href="/thue-xe-co-tai-xe-ha-noi#xe-16-cho">
                  Đoàn đông hơn, hỏi xe 16 chỗ có lái
                </a>
              </p>
            </>
          ) : (
            <>
              <h2 className={title}>Đối chiếu báo giá theo tháng</h2>
              <ul className="list-disc space-y-3 pl-5">
                <li>
                  <strong>Lịch trực.</strong> Chốt ngày làm việc, giờ đón đầu tiên, giờ về cuối cùng, thời
                  gian chờ và cách tính cuối tuần.
                </li>
                <li>
                  <strong>Chi phí ngoài gói.</strong> Hỏi số km bao gồm, đơn giá vượt giờ và km, nhiên liệu,
                  vé đường, gửi xe và các chuyến qua đêm.
                </li>
                <li>
                  <strong>Thay người, đổi xe.</strong> Ghi rõ cách báo thay đổi, thời gian bố trí và thủ tục
                  ra vào nhà máy của tài xế mới.
                </li>
              </ul>
              <p className="mt-4">
                <a className={link} href="/xe-cong-tac-khu-cong-nghiep#dat-xe">
                  Chỉ đi nhà máy một chuyến
                </a>{' '}
                ·{' '}
                <a className={link} href="/thue-xe-thang#monthly-pricing">
                  So với tự lái theo tháng
                </a>
              </p>
            </>
          )}
        </section>
      </div>
      <SpecialRequest kind={kind} />
    </div>
  );
}

export function CargoGuide() {
  const fields = [
    ['Số thùng', '8'],
    ['Dài (cm)', '60'],
    ['Rộng (cm)', '40'],
    ['Cao (cm)', '35'],
    ['Kg mỗi thùng', '12'],
  ];
  const [values, setValues] = useState(() => fields.map((f) => f[1]));
  const [count, length, width, height, weight] = values;
  const estimate = cargoEstimate(count, length, width, height, weight);
  const fmt = (value: number) => value.toLocaleString('vi-VN', { maximumSignificantDigits: 6 });
  return (
    <div className={layout}>
      <section className={panelStyle}>
        <h2 className={title}>Tính cho các thùng cùng cỡ</h2>
        <p className="mb-4 text-sm leading-6 text-slate-600">
          Đo bên ngoài cả bao bì, cân sau khi đóng gói. Sửa ví dụ dưới đây theo đồ của bạn.
        </p>
        <div className="grid grid-cols-2 gap-3">
          {fields.map(([label], i) => (
            <label key={label} className="min-w-0 text-sm font-bold">
              {label}
              <input
                className={inputStyle}
                min={i ? 0.1 : 1}
                step={i ? 'any' : 1}
                max={i ? 9999 : 999}
                type="number"
                value={values[i]}
                onChange={(e) => setValues(values.map((v, index) => (index === i ? e.target.value : v)))}
              />
            </label>
          ))}
        </div>
        <output className="mt-6 block rounded-2xl bg-teal-50 p-4 text-teal-950" aria-live="polite">
          {estimate ? (
            <>
              <span className="block text-2xl font-bold">
                {fmt(estimate.volume)} m³ · {fmt(estimate.kg)} kg
              </span>
              <span className="mt-2 block leading-6">
                Đáy các thùng chiếm {fmt(estimate.floor)} m² nếu xếp một lớp theo chiều đã nhập.
              </span>
            </>
          ) : (
            'Nhập 1–999 thùng nguyên và số đo dương cho từng ô.'
          )}
        </output>
        <p className="mt-3 text-sm leading-6 text-slate-600">
          Kết quả chưa tính khe hở, lối bốc dỡ và phần khoang bị hốc bánh chiếm chỗ. Cần đối chiếu tải và kích
          thước thực của xe.
        </p>
      </section>
      <div className="space-y-5 leading-7">
        <section className="rounded-3xl bg-[#121a44] p-5 text-white sm:p-7">
          <Box className="mb-4 text-teal-200" />
          <h2 className={title}>Mẫu hỏi đơn vị cho thuê van</h2>
          {estimate ? (
            <p>
              Tôi cần chở {count} thùng, mỗi thùng {length} × {width} × {height} cm, tổng {fmt(estimate.kg)}{' '}
              kg. Xin cho biết kích thước cửa sau, sàn giữa hai hốc bánh và tải cho phép của xe. Giá đã gồm
              bao nhiêu km, có giới hạn loại hàng và giờ giao trả không?
            </p>
          ) : (
            <p>Điền đủ thông tin thùng để tạo mẫu hỏi.</p>
          )}
          <p className="mt-3 text-sm text-teal-100">
            Bổ sung ngày đi, địa chỉ hai đầu, chiều cao hầm và việc có cần người bốc xếp hay không.
          </p>
        </section>
        <section className={panelStyle}>
          <h2 className={title}>Chuyển nhà hay đi cùng hành lý?</h2>
          <p>
            Chuyển bàn, tủ hoặc hàng đóng thùng thì hãy hỏi bên vận tải về xe chuyên chở. Nếu không tự bốc dỡ,
            so tổng giá thuê van với chuyến có lái và người hỗ trợ ở cả hai đầu.
          </p>
          <p className="mt-4">
            Nếu bạn đi cùng gia đình và chỉ mang vali, hãy{' '}
            <a href="/tai-lieu/so-sanh-cop-xe-thue-theo-vali" className={link}>
              so cốp xe du lịch theo hành lý và xem giá theo lịch
            </a>
            .
          </p>
        </section>
      </div>
    </div>
  );
}
