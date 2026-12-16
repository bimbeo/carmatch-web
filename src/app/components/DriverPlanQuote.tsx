import { useRef, useEffect, useState, type FormEvent } from 'react';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { SITE_PHONE, SITE_PHONE_HREF, SITE_ZALO_URL } from '@/data/siteContact';
import { provinceQuotePreset } from '@/lib/tripLinks';
import { trackEvent } from '@/lib/analytics';
import { dayDriverSchedule } from '@/lib/driverQuote';
import {
  afterHours,
  driverPlanLead,
  previewDriverPlan,
  terminals,
  tripModes,
  vehicleOptions,
  type Plan,
} from '@/lib/driverPlan';
import { useDriverRequest } from './DriverQuote';
import { inputStyle, primaryStyle } from './ServiceQuote';

const pair = 'grid min-w-0 grid-cols-1 gap-3 min-[380px]:grid-cols-2';
const fields = 'grid min-w-0 gap-3 text-sm font-semibold text-slate-700 [&_label]:min-w-0';
const hint = 'text-sm font-normal leading-5 text-slate-600';
const options = {
  group: [
    'Nơi trả đoàn',
    'Khách sạn tại Hoàn Kiếm',
    'Thêm đợt đón, đồ cồng kềnh hoặc giờ cần đến khách sạn',
  ],
  hourly: ['Điểm trả cuối', 'Văn phòng ở Ba Đình', 'Thứ tự các điểm ghé và số phút chờ ở mỗi nơi'],
  province: [
    'Điểm đến ở tỉnh',
    'Ví dụ Tam Cốc, Ninh Bình',
    'Điểm dừng, nơi đón về nếu khác và loại xe mong muốn',
  ],
  factory: [
    'Khu công nghiệp và nhà máy',
    'Tên nhà máy, KCN Yên Phong',
    'Giờ họp, quy định xe vào cổng, vị trí chờ hoặc lịch nhiều ngày',
  ],
  event: ['Địa điểm tổ chức', 'Tên hội trường, sảnh đón', 'Số khách từng điểm, giờ tan và nhu cầu đón về'],
};

function PassengerFields({ terminal, second = false, count }: { terminal?: string; second?: boolean; count?: string }) {
  return (
    <div className={pair}>
      <label>
        {terminal ? 'Khách tại ' + terminal : 'Tổng số khách'}
        <input
          className={inputStyle}
          type="number"
          inputMode="numeric"
          name={second ? 'nextPassengers' : 'passengers'}
          defaultValue={count}
          required
          min={1}
          max={999}
          placeholder="Số người đi"
        />
      </label>
      <label>
        Vali lớn {terminal && 'tại ' + terminal}
        <input
          className={inputStyle}
          type="number"
          inputMode="numeric"
          name={second ? 'nextBags' : 'bags'}
          required
          min={0}
          max={999}
          defaultValue="0"
        />
      </label>
    </div>
  );
}

export function DriverPlanQuote({ kind }: { kind: Plan }) {
  const [preset, setPreset] = useState<ReturnType<typeof provinceQuotePreset>>(null);
  const [date, setDate] = useState('');
  const [start, setStart] = useState('');
  const [end, setEnd] = useState('');
  const [mode, setMode] = useState<string>(tripModes[0]);
  const [terminal, setTerminal] = useState<string>(terminals[3]);
  const [summary, setSummary] = useState<string[]>();
  const { status, send, error, setError } = useDriverRequest();
  const top = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);
  const group = kind === 'group',
    hourly = kind === 'hourly',
    event = kind === 'event';
  const [dropLabel, dropHint, extraHint] = options[kind];
  const today = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Ho_Chi_Minh' }).format(new Date());
  const sent = status === 'sent';
  const mustSplit = group && terminal === 'Cả T1 và T2';
  const [first, setFirst] = useState('T1');
  const [nextDate, setNextDate] = useState('');
  const second = first === 'T1' ? 'T2' : 'T1';

  useEffect(() => {
    if (kind !== 'province') return;
    const trip = provinceQuotePreset(new URLSearchParams(window.location.search));
    if (!trip) return;
    setPreset(trip);
    if (trip.date) {
      setDate(trip.date);
      setMode(tripModes[1]);
    }
  }, [kind]);

  useEffect(() => {
    if (!moved.current) return;
    top.current?.focus({ preventScroll: true });
    top.current?.scrollIntoView({ block: 'start' });
  }, [summary, sent]);

  function edit() {
    setSummary(undefined);
    setError('');
  }
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status !== 'idle') return;
    const data = new FormData(e.currentTarget);
    const preview = previewDriverPlan(kind, data);
    if ('error' in preview) {
      setSummary(undefined);
      return setError(preview.error);
    }
    if (!summary) {
      moved.current = true;
      setError('');
      setSummary([preview.duration, ...preview.lines]);
      trackEvent('driver_plan_review', { form_type: 'driver_' + kind });
      return;
    }
    const result = driverPlanLead(kind, data);
    if ('error' in result) return setError(result.error);
    void send(result.payload);
  }
  const schedule = hourly && date && start && end && dayDriverSchedule(date, start, end);
  return (
    <>
      <h2 ref={top} tabIndex={-1} className="mb-3 scroll-mt-24 text-xl font-bold outline-none">
        {sent
          ? 'Car Match đã nhận yêu cầu'
          : summary
            ? 'Kiểm tra lịch và để lại liên hệ'
            : 'Hỏi giá theo lịch'}
      </h2>
      {summary && (
        <div className="mb-4 space-y-1 break-words rounded-xl bg-teal-50 p-4 text-sm text-teal-950">
          {sent && <CheckCircle2 aria-hidden className="mb-2 text-teal-700" />}
          {summary.map((line, i) => (
            <p className={i < 2 ? 'font-bold' : 'whitespace-pre-wrap'} key={i}>
              {line}
            </p>
          ))}
          {!sent && (
            <button
              type="button"
              className="min-h-11 font-bold underline underline-offset-4"
              onClick={edit}
              disabled={status !== 'idle'}
            >
              Sửa lịch
            </button>
          )}
        </div>
      )}
      {sent ? (
        <div role="status" className="space-y-3">
          <p>Car Match sẽ liên hệ để kiểm tra lịch và báo giá. Xe chỉ được đặt sau khi hai bên xác nhận.</p>
          <a
            className={primaryStyle}
            href={SITE_PHONE_HREF}
            onClick={() =>
              trackEvent('driver_plan_contact', { form_type: 'driver_' + kind, channel: 'phone' })
            }
          >
            Gọi {SITE_PHONE} để chốt lịch
          </a>
          <a
            className="flex min-h-11 items-center justify-center font-bold text-indigo-800 underline"
            href={SITE_ZALO_URL}
            onClick={() =>
              trackEvent('driver_plan_contact', { form_type: 'driver_' + kind, channel: 'zalo' })
            }
          >
            Trao đổi qua Zalo
          </a>
        </div>
      ) : (
        <form method="post" onSubmit={submit} onInput={() => setError('')}>
          <div hidden={!!summary}>
            <fieldset className={fields} disabled={status === 'loading'}>
              <div className={pair}>
                <label>
                  {group ? 'Ngày hạ cánh' : 'Ngày đón'}
                  <input
                    className={inputStyle}
                    required
                    name="date"
                    type="date"
                    min={today}
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                  />
                </label>
                <label>
                  {group ? 'Giờ hạ cánh đầu tiên' : event ? 'Giờ đón đầu tiên' : 'Giờ đón'}
                  <input
                    className={inputStyle}
                    required
                    name="start"
                    type="time"
                    value={start}
                    onChange={(e) => setStart(e.target.value)}
                  />
                </label>
              </div>
              {group && (
                <>
                  <div className={pair}>
                    <label>
                      Nhà ga
                      <select
                        className={inputStyle}
                        name="terminal"
                        value={terminal}
                        onChange={(e) => setTerminal(e.target.value)}
                      >
                        {terminals.map((t) => (
                          <option key={t}>{t}</option>
                        ))}
                      </select>
                    </label>
                    <label>
                      Mã chuyến (nếu có)
                      <input
                        name="flight"
                        maxLength={60}
                        className={inputStyle}
                        placeholder="Ví dụ VN123"
                      />
                    </label>
                  </div>
                  {mustSplit && (
                    <div className="grid min-w-0 gap-3 rounded-xl bg-slate-50 p-3">
                      <label>
                        Ga của chuyến đầu tiên
                        <select
                          name="firstTerminal"
                          value={first}
                          onChange={(e) => setFirst(e.target.value)}
                          className={inputStyle}
                        >
                          <option>T1</option>
                          <option>T2</option>
                        </select>
                      </label>
                      <PassengerFields terminal={first} />
                      <div className={pair}>
                        <label>
                          Ngày đến {second}
                          <input
                            className={inputStyle}
                            name="nextDate"
                            required
                            type="date"
                            min={date || today}
                            value={nextDate || date}
                            onChange={(e) => setNextDate(e.target.value)}
                          />
                        </label>
                        <label>
                          Giờ đến {second}
                          <input className={inputStyle} name="nextTime" required type="time" />
                        </label>
                      </div>
                      <PassengerFields terminal={second} second />
                    </div>
                  )}
                  <p className={hint}>
                    Dùng giờ Việt Nam. Giờ gặp xe sẽ được hẹn riêng sau khi đoàn lấy hành lý.
                  </p>
                </>
              )}
              {hourly && (
                <>
                  <div className={pair}>
                    <label>
                      Giờ kết thúc
                      <input
                        className={inputStyle}
                        required
                        name="end"
                        type="time"
                        value={end}
                        onChange={(e) => setEnd(e.target.value)}
                      />
                    </label>
                    <div className="flex items-end gap-2">
                      {[4, 8].map((n) => (
                        <button
                          key={n}
                          className="min-h-12 flex-1 rounded-xl bg-indigo-50 font-bold text-indigo-900 disabled:bg-slate-50 disabled:text-slate-500"
                          type="button"
                          disabled={!afterHours(start, n)}
                          onClick={() => setEnd(afterHours(start, n))}
                        >
                          +{n} giờ
                        </button>
                      ))}
                    </div>
                  </div>
                  <output className={hint}>
                    {schedule ||
                      'Chọn giờ đón rồi cộng 4 hoặc 8 giờ trong cùng ngày. Thời lượng dự kiến bao gồm cả lúc xe chờ.'}
                  </output>
                </>
              )}
              {(kind === 'province' || kind === 'factory') && (
                <>
                  <label>
                    Chiều đi và về
                    <select
                      className={inputStyle}
                      name="mode"
                      value={mode}
                      onChange={(e) => setMode(e.target.value)}
                    >
                      {tripModes.map((t) => (
                        <option key={t}>{t}</option>
                      ))}
                    </select>
                  </label>
                  {mode !== tripModes[0] && (
                    <div className={pair}>
                      <label>
                        Ngày đón về
                        <input
                          type="date"
                          name="backDate"
                          defaultValue={preset?.backDate}
                          className={inputStyle}
                          min={date || today}
                          required
                        />
                      </label>
                      <label>
                        Giờ đón về
                        <input type="time" name="backTime" className={inputStyle} required />
                      </label>
                    </div>
                  )}
                </>
              )}
              {!group && (
                <label>
                  {event ? 'Điểm đón đầu tiên' : 'Điểm đón'}
                  <input
                    name="pickup"
                    className={inputStyle}
                    required
                    maxLength={160}
                    placeholder="Địa chỉ tại Hà Nội"
                  />
                </label>
              )}
              {event && (
                <label>
                  Điểm đón thứ hai (nếu có)
                  <input
                    className={inputStyle}
                    name="second"
                    maxLength={160}
                    placeholder="Địa chỉ và giờ đón"
                  />
                </label>
              )}
              <label>
                {dropLabel}
                <input
                  className={inputStyle}
                  name="destination"
                  defaultValue={preset?.destination}
                  maxLength={160}
                  required
                  placeholder={dropHint}
                />
              </label>
              {event && (
                <label>
                  Giờ cần có mặt trong ngày
                  <input className={inputStyle} type="time" name="deadline" required />
                </label>
              )}
              {kind === 'factory' && (
                <label>
                  Cổng hẹn (nếu đã rõ)
                  <input
                    className={inputStyle}
                    name="gate"
                    maxLength={100}
                    placeholder="Ví dụ cổng khách, gặp lễ tân"
                  />
                </label>
              )}
              {!mustSplit && <PassengerFields count={preset?.count} />}
              {(group || event) && (
                <label>
                  Phương án muốn hỏi giá
                  <select className={inputStyle} name="vehicle">
                    {vehicleOptions.map((v) => (
                      <option key={v}>{v}</option>
                    ))}
                  </select>
                </label>
              )}
              <label>
                Ghi chú (nếu có)
                <textarea
                  rows={2}
                  className={inputStyle}
                  name="notes"
                  maxLength={600}
                  placeholder={extraHint}
                />
              </label>
              <label className="flex min-h-10 items-center gap-2">
                <input type="checkbox" name="invoice" className="size-5" />
                Cần hóa đơn công ty
              </label>
              <button className={primaryStyle}>
                Xem lại lịch <ArrowRight size={18} aria-hidden />
              </button>
              <p className={hint}>Bước tiếp theo, bạn kiểm tra lịch và nhập số liên hệ để nhận báo giá.</p>
            </fieldset>
          </div>
          <div hidden={!summary}>
            <fieldset className={fields} disabled={!summary || status !== 'idle'}>
              <label>
                Tên liên hệ
                <input className={inputStyle} name="name" maxLength={90} autoComplete="name" required />
              </label>
              <label>
                Điện thoại
                <input
                  className={inputStyle}
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  maxLength={32}
                  required
                />
              </label>
              <button className={primaryStyle}>
                {status === 'sending' ? 'Đang gửi…' : 'Gửi yêu cầu báo giá'}
              </button>
              <p className={hint}>Car Match liên hệ để báo giá và xác nhận xe. Bạn chưa cần thanh toán.</p>
            </fieldset>
          </div>
          {error && (
            <p role="alert" className="mt-2 text-sm font-semibold text-red-700">
              {error}
            </p>
          )}
        </form>
      )}
    </>
  );
}
