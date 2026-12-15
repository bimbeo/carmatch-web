import { useState, type FormEvent } from 'react';
import { CalendarDays, CheckCircle2, ArrowUpRight } from 'lucide-react';
import { SITE_PHONE, SITE_PHONE_HREF, SITE_ZALO_URL } from '@/data/siteContact';
import { monthlyToday, shiftDay } from '@/lib/monthlyGuide';
import { monthlyDistance, requestLead, requestKinds, type RequestKind } from '@/lib/specialRequest';
import { useSectionAnchor } from '@/hooks/useSectionAnchor';
import { useDriverRequest } from './DriverQuote';
import { inputStyle, panelStyle, primaryStyle } from './ServiceQuote';

const field = inputStyle + ' block max-w-full min-h-12';
const pair = 'grid grid-cols-2 gap-3 [&>label]:min-w-0';
const link = 'font-bold text-brand-700 underline underline-offset-4';

export default function SpecialRequest({ kind }: { kind: RequestKind }) {
  useSectionAnchor('hoi-gia');
  const group = kind === 'largeGroup',
    month = kind === 'monthlyDriver';
  const { status, error, setError, send } = useDriverRequest();
  const [days, setDays] = useState('22');
  const [km, setKm] = useState('60');
  const [people, setPeople] = useState(group ? '8' : '');
  const [date, setDate] = useState('');
  const [back, setBack] = useState('');
  const total = monthlyDistance(days, km);
  const today = monthlyToday();
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = requestLead(kind, new FormData(event.currentTarget));
    if ('error' in result) return setError(result.error);
    void send(result.payload);
  }
  return (
    <section className={panelStyle + ' scroll-mt-24'} id="hoi-gia">
      <h2 className="flex items-center gap-2 text-xl font-bold tracking-tight">
        <CalendarDays size={22} className="shrink-0 text-teal-700" />
        {group ? 'Hỏi giá xe 8–9 chỗ' : month ? 'Dự tính km và hỏi giá tháng' : 'Hẹn tài xế lái xe của bạn'}
      </h2>
      {status === 'sent' ? (
        <p role="status" className="mt-4 rounded-xl bg-teal-50 p-4 text-teal-900">
          <CheckCircle2 className="mb-2" />
          Đã gửi yêu cầu. Car Match sẽ liên hệ báo giá và xác nhận lịch với bạn.
        </p>
      ) : (
        <form
          onSubmit={submit}
          onChange={() => error && setError('')}
          aria-label={requestKinds[kind]}
          method="post"
        >
          <fieldset
            disabled={status === 'sending'}
            className="mt-4 min-w-0 space-y-3 text-sm font-semibold text-slate-800"
          >
            {month && (
              <>
                <div className={pair}>
                  <label>
                    Ngày đi mỗi tháng
                    <input
                      className={field}
                      type="number"
                      required
                      min="1"
                      max="31"
                      name="days"
                      value={days}
                      onChange={(e) => setDays(e.target.value)}
                    />
                  </label>
                  <label>
                    Km mỗi ngày
                    <input
                      className={field}
                      type="number"
                      required
                      min="1"
                      max="999"
                      name="km"
                      value={km}
                      onChange={(e) => setKm(e.target.value)}
                    />
                  </label>
                </div>
                <output className="block rounded-xl bg-teal-50 px-4 py-3 text-teal-900" aria-live="polite">
                  {total ? total.toLocaleString('vi-VN') + ' km/tháng dự kiến' : 'Nhập số ngày và km hợp lệ.'}
                  <span className="mt-1 block text-xs font-medium">
                    Tính cả lượt về. Bạn có thể sửa số liệu mẫu.
                  </span>
                </output>
              </>
            )}
            {group && (
              <>
                <div className={pair}>
                  <label>
                    Số người cả lái xe
                    <select
                      required
                      className={field}
                      name="people"
                      value={people}
                      onChange={(e) => setPeople(e.target.value)}
                    >
                      {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
                        <option key={n} value={n}>
                          {n} người
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Vali lớn
                    <input
                      className={field}
                      type="number"
                      required
                      min="0"
                      max="99"
                      name="bags"
                      placeholder="Ví dụ 3"
                    />
                  </label>
                </div>
                <output className="block rounded-xl bg-teal-50 p-3 leading-5 text-teal-900">
                  {people === '9' ? (
                    'Cần đúng 9 ghế. Hãy báo kích thước vali để kiểm tra cốp sau hàng cuối.'
                  ) : people === '8' ? (
                    'Cần ít nhất 8 ghế. Thêm một ghế không đồng nghĩa với cốp rộng hơn.'
                  ) : (
                    <>
                      Có thể{' '}
                      <a href="/thue-xe-7-cho-tu-lai-ha-noi" className={link}>
                        so thêm xe 7 chỗ
                      </a>{' '}
                      nếu hành lý vừa cốp.
                    </>
                  )}
                </output>
              </>
            )}
            {month && (
              <div className={pair}>
                <label>
                  Số tháng thuê
                  <input
                    required
                    type="number"
                    min="1"
                    max="60"
                    name="months"
                    placeholder="Ví dụ 3"
                    className={field}
                  />
                </label>
                <label>
                  Số hành khách
                  <input required type="number" min="1" max="999" name="people" className={field} />
                </label>
              </div>
            )}
            {kind === 'ownCar' && (
              <div className={pair}>
                <label>
                  Xe của bạn
                  <input className={field} name="model" required maxLength={60} placeholder="Ví dụ Mazda 3" />
                </label>
                <label>
                  Hộp số
                  <select className={field} name="gear" required defaultValue="">
                    <option value="">Chọn loại</option>
                    <option>Số tự động</option>
                    <option>Số sàn</option>
                  </select>
                </label>
              </div>
            )}
            <div
              className={
                'grid min-w-0 grid-cols-1 gap-3 [&>label]:min-w-0 min-[390px]:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]'
              }
            >
              <label>
                {month ? 'Ngày bắt đầu' : group ? 'Ngày nhận xe' : 'Ngày hẹn'}
                <input
                  className={field}
                  required
                  type="date"
                  min={today}
                  name="date"
                  value={date}
                  onChange={(e) => {
                    setDate(e.target.value);
                    if (back < e.target.value) setBack(shiftDay(e.target.value, 1));
                  }}
                />
              </label>
              <label>
                {group ? 'Giờ nhận' : 'Giờ đón'}
                <input className={field} required type="time" name="time" />
              </label>
              {group && (
                <label>
                  Ngày trả xe
                  <input
                    className={field}
                    required
                    type="date"
                    min={date || today}
                    name="returnDate"
                    value={back}
                    onChange={(e) => setBack(e.target.value)}
                  />
                </label>
              )}
              {(group || month) && (
                <label>
                  {group ? 'Giờ trả' : 'Giờ kết thúc'}
                  <input className={field} required type="time" name="end" />
                </label>
              )}
            </div>
            <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2">
              <label>
                {group ? 'Điểm nhận xe' : 'Điểm đón'}
                <input
                  required
                  className={field}
                  name="pickup"
                  maxLength={100}
                  placeholder="Khu vực tại Hà Nội"
                />
              </label>
              <label>
                {month ? 'Tuyến thường đi' : 'Điểm đến'}
                <input
                  required
                  className={field}
                  name="destination"
                  maxLength={100}
                  placeholder={group ? 'Ví dụ Ninh Bình' : 'Khu vực hoặc địa chỉ'}
                />
              </label>
            </div>
            <label className="block">
              Ghi chú (nếu có)
              <textarea
                className={field}
                name="details"
                rows={2}
                maxLength={400}
                placeholder={
                  month
                    ? 'Thứ trong tuần, giờ chờ, lịch đi tỉnh…'
                    : group
                      ? 'Mẫu xe, kích thước vali, nơi trả xe…'
                      : 'Điểm dừng, thời gian chờ, cách bàn giao xe…'
                }
              />
            </label>
            {month && (
              <label className="flex min-h-8 items-center gap-2">
                <input type="checkbox" name="invoice" />
                Cần hóa đơn công ty
              </label>
            )}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label>
                Họ tên
                <input required className={field} autoComplete="name" name="name" maxLength={80} />
              </label>
              <label>
                Điện thoại
                <input required className={field} autoComplete="tel" type="tel" name="phone" maxLength={32} />
              </label>
            </div>
            {error && (
              <p role="alert" className="text-red-700">
                {error}
              </p>
            )}
            <button className={primaryStyle} disabled={status !== 'idle'}>
              {status === 'sending' ? 'Đang gửi…' : 'Gửi yêu cầu báo giá'}
              <ArrowUpRight size={18} />
            </button>
            <p className="text-center text-xs font-medium text-slate-600">
              Chưa cần thanh toán. Lịch chỉ được giữ sau khi xác nhận.
            </p>
          </fieldset>
        </form>
      )}
      <div className="mt-4 flex flex-wrap justify-center gap-x-6 text-sm">
        <a className={link} href={SITE_PHONE_HREF}>
          Gọi {SITE_PHONE}
        </a>
        <a className={link} href={SITE_ZALO_URL} target="_blank" rel="noopener noreferrer">
          Nhắn Zalo
        </a>
      </div>
    </section>
  );
}
