import { useEffect, useRef, useState, type FormEvent } from 'react';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { AIRPORT_INTERCITY_AREAS, AIRPORT_LOAD_FIELDS, AIRPORT_TERMINALS, normalizeAirportPhone } from '@/data/airportTransfer.mjs';
import { SITE_PHONE, SITE_PHONE_HREF } from '@/data/siteContact';
import { submitLead, type LeadPayload } from '@/hooks/useLeads';
import { trackEvent } from '@/lib/analytics';
import { dayDriverSchedule, intercityQuoteLink, shipWindow } from '@/lib/driverQuote';
import { inputStyle, primaryStyle } from './ServiceQuote';

const label = 'block min-w-0 text-sm font-semibold text-slate-700';
const fields = 'grid min-w-0 grid-cols-1 gap-3 min-[380px]:grid-cols-2';
const today = () => new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Ho_Chi_Minh' }).format(new Date());

type FlightTime = { landingTime: string; setLandingTime: (time: string) => void };

export function IntercityQuote({ route, landingTime, setLandingTime }: FlightTime & { route: keyof typeof AIRPORT_INTERCITY_AREAS }) {
  const [outbound, setOutbound] = useState(false);
  const [error, setError] = useState(false);
  const [date, setDate] = useState('');
  const [pickupTime, setPickupTime] = useState('');
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  const areas = AIRPORT_INTERCITY_AREAS[route];
  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const url = intercityQuoteLink(route, new FormData(e.currentTarget));
    if (!url) return setError(true);
    trackEvent('driver_route_continue', { route, direction: outbound ? 'to_airport' : 'from_airport' });
    window.location.assign(url);
  };
  return <form onSubmit={onSubmit} onInput={() => setError(false)}>
    <fieldset disabled={!ready} className="grid min-w-0 gap-4">
      <h2 className="text-xl font-bold">Nhận báo giá theo lịch</h2>
      <label className={label}>Chiều đi
        <select className={inputStyle} name="direction" value={outbound ? 'to_airport' : 'from_airport'}
          onChange={e => setOutbound(e.target.value === 'to_airport')}>
          <option value="from_airport">Nội Bài → {areas[0]}</option>
          <option value="to_airport">{areas[0]} → Nội Bài</option>
        </select>
      </label>
      <label className={label}>{outbound ? 'Đón tại' : 'Trả tại'}
        <select name="area" className={inputStyle}>{areas.map(name => <option key={name}>{name}</option>)}</select>
      </label>
      <div className={fields}>
        <label className={label}>{outbound ? 'Ngày đón' : 'Ngày hạ cánh'}
          <input className={inputStyle} type="date" name="date" min={today()} required value={date} onChange={e => setDate(e.target.value)} />
        </label>
        <label className={label}>{outbound ? 'Giờ xe đón' : 'Giờ hạ cánh'}
          <input className={inputStyle} type="time" name="time" required value={outbound ? pickupTime : landingTime}
            onChange={e => (outbound ? setPickupTime : setLandingTime)(e.target.value)} />
        </label>
      </div>
      <p className="-mt-2 text-sm text-slate-600">{outbound ? 'Nhập giờ xe đến điểm hẹn theo giờ Việt Nam.' : 'Dùng giờ Việt Nam. Giờ gặp tài xế sẽ được xác nhận riêng.'}</p>
      <label className={label}>Nhà ga
        <select name="terminal" className={inputStyle}>{Object.entries(AIRPORT_TERMINALS).map(([key, text]) => <option key={key} value={key}>{text}</option>)}</select>
      </label>
      <div className={fields}>{AIRPORT_LOAD_FIELDS.map(([name, title, min, max, initial]) => <label key={name} className={label}>{title}
        <select name={name} defaultValue={name === 'passengers' ? 2 : initial} className={inputStyle}>
          {Array.from({ length: max - min + 1 }, (_, i) => <option key={i}>{min + i}</option>)}
        </select></label>)}</div>
      {error && <p role="alert" className="text-sm text-red-700">Kiểm tra ngày giờ sắp tới, khu vực và số khách.</p>}
      <button className={primaryStyle}>Tiếp tục chọn xe <ArrowRight size={18} aria-hidden /></button>
      <p className="text-sm text-slate-600">Bước tiếp theo giữ lịch bạn vừa nhập để bạn chọn xe, bổ sung điểm hẹn và gửi yêu cầu.</p>
    </fieldset>
  </form>;
}

export function ShipTiming({ landingTime, setLandingTime }: FlightTime) {
  const [deadline, setDeadline] = useState('11:30');
  const [exit, setExit] = useState('50');
  const [pier, setPier] = useState('20');
  return <section className="mt-6 rounded-2xl bg-indigo-50 p-5" aria-label="Thời gian đi từ sân bay tới cảng">
    <h3 className="mb-3 text-lg font-bold">Tính thời gian còn lại để tới cảng</h3>
    <p className="mb-4 text-sm text-slate-700">Giờ hạ cánh dùng chung với lịch đón ở Nội Bài. Nhập hạn làm thủ tục cùng ngày và chỉnh số phút dự kiến.</p>
    <div className={fields}>
      <label className={label}>Hạ cánh<input className={inputStyle} type="time" value={landingTime} onChange={e => setLandingTime(e.target.value)} /></label>
      <label className={label}>Có mặt tại quầy<input className={inputStyle} type="time" value={deadline} onChange={e => setDeadline(e.target.value)} /></label>
      <label className={label}>Ra khỏi ga, gặp xe (phút)<input className={inputStyle} type="number" min="0" value={exit} onChange={e => setExit(e.target.value)} /></label>
      <label className={label}>Từ xe đến quầy (phút)<input className={inputStyle} type="number" min="0" value={pier} onChange={e => setPier(e.target.value)} /></label>
    </div>
    <output className="mt-4 block font-semibold">{!landingTime ? 'Nhập giờ hạ cánh để tính thời gian đi đường.' : shipWindow(landingTime, deadline, exit === '' ? NaN : Number(exit), pier === '' ? NaN : Number(pier))}</output>
  </section>;
}

export function useDriverRequest() {
  const [error, setError] = useState('');
  const [status, setStatus] = useState<'loading' | 'idle' | 'sending' | 'sent'>('loading');
  const pending = useRef(false);
  const last = useRef<{ identity: string; key: string } | null>(null);
  useEffect(() => {
    setStatus('idle');
  }, []);
  async function send(payload: LeadPayload) {
    if (pending.current || status !== 'idle') return;
    const form_type = payload.form_type;
    const event = form_type === 'driver_day' ? 'driver_day_quote' : 'driver_plan_quote';
    const identity = JSON.stringify(payload);
    setStatus('sending');
    setError('');
    pending.current = true;
    try {
      if (last.current?.identity !== identity) last.current = { identity, key: crypto.randomUUID() };
      trackEvent(event + '_attempt', { form_type });
      const result = await submitLead({ ...payload, idempotency_key: last.current.key });
      if (!result.ok) throw new Error();
      setStatus('sent');
      trackEvent(event + '_success', { form_type });
    } catch {
      setStatus('idle');
      trackEvent(event + '_error', { form_type });
      setError('Chưa xác nhận được yêu cầu. Hãy thử lại hoặc gọi Car Match.');
    } finally { pending.current = false; }
  }
  return { status, error, setError, send };
}

export function DayDriverQuote() {
  const [date, setDate] = useState('');
  const [start, setStart] = useState('08:00');
  const [end, setEnd] = useState('17:00');
  const { status, error, setError, send } = useDriverRequest();
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const day = params.get('date') || '', from = params.get('start') || '', to = params.get('end') || '';
    if (!dayDriverSchedule(day, from, to)) return;
    setDate(day);
    setStart(from);
    setEnd(to);
  }, []);
  const schedule = dayDriverSchedule(date, start, end);
  async function request(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const read = (key: string) => String(data.get(key) || '').trim();
    const phone = normalizeAirportPhone(read('phone'));
    const duration = dayDriverSchedule(date, start, end);
    if (!duration) return setError('Chọn giờ đón sắp tới và giờ kết thúc muộn hơn trong cùng ngày.');
    if (!read('pickup') || !read('stops') || !read('name')) return setError('Nhập điểm đón, lịch trình và tên liên hệ.');
    if (!phone) return setError('Kiểm tra số điện thoại. Với số quốc tế, thêm mã quốc gia.');
    const payload: LeadPayload = {
      source: 'b2b', customer_type: 'travel_lead', form_type: 'driver_day', name: read('name'), phone,
      quantity: read('passengers') + ' khách', duration, building: read('pickup'), car_model: 'Xe có lái theo ngày',
      note: ['Xe có tài xế tại Hà Nội', duration, 'Đón tại ' + read('pickup'), 'Lịch trình và chờ xe · ' + read('stops'),
        read('passengers') + ' khách · ' + read('bags') + ' vali lớn'].join('\n'),
    };
    await send(payload);
  }
  if (status === 'sent') return <div role="status" className="grid gap-3">
    <CheckCircle2 className="text-green-700" aria-hidden />
    <h2 className="text-xl font-bold">Car Match đã nhận lịch của bạn</h2>
    <p>{schedule}</p><p>Car Match sẽ liên hệ để báo giá và xác nhận xe. Bạn chưa cần thanh toán.</p>
    <a href={SITE_PHONE_HREF}>Gọi {SITE_PHONE} để điều chỉnh lịch</a>
  </div>;
  return <form method="post" onSubmit={request} onInput={() => setError('')}>
    <h2 className="mb-4 text-xl font-bold">Hỏi giá xe trong ngày</h2>
    <fieldset className="grid min-w-0 gap-3" disabled={status !== 'idle'}>
      <label className={label}>Ngày dùng xe<input className={inputStyle} required type="date" name="date" min={today()} value={date} onChange={e => setDate(e.target.value)} /></label>
      <div className={fields}>
        <label className={label}>Giờ đón<input className={inputStyle} required name="start" type="time" value={start} onChange={e => setStart(e.target.value)} /></label>
        <label className={label}>Giờ kết thúc<input className={inputStyle} required name="end" type="time" value={end} onChange={e => setEnd(e.target.value)} /></label>
      </div>
      {date && <output className="text-sm font-semibold">{schedule ?? 'Kiểm tra giờ đón và giờ kết thúc cùng ngày.'}</output>}
      <label className={label}>Điểm đón<input name="pickup" className={inputStyle} maxLength={160} placeholder="Ví dụ sảnh tòa nhà ở Cầu Giấy" required /></label>
      <label className={label}>Các điểm ghé, thời gian chờ và nơi trả
        <textarea name="stops" className={inputStyle} maxLength={800} rows={2} placeholder="Họp ở Mỹ Đình 2 giờ, trả tại Hoàn Kiếm" required />
      </label>
      <div className={fields}>
        <label className={label}>Số khách<input className={inputStyle} type="number" name="passengers" min="1" max="99" defaultValue="2" required /></label>
        <label className={label}>Vali lớn<input className={inputStyle} type="number" name="bags" min="0" max="99" defaultValue="0" required /></label>
        <label className={label}>Tên liên hệ<input className={inputStyle} name="name" autoComplete="name" maxLength={90} required /></label>
        <label className={label}>Điện thoại<input className={inputStyle} name="phone" type="tel" autoComplete="tel" maxLength={32} required /></label>
      </div>
      {error && <p role="alert" className="text-red-700">{error}</p>}
      <button className={primaryStyle}>{status === 'sending' ? 'Đang gửi…' : 'Gửi yêu cầu báo giá'}</button>
      <p className="text-sm text-slate-600">Car Match liên hệ theo số bạn cung cấp để báo giá và xác nhận xe. Chưa cần thanh toán.</p>
    </fieldset>
  </form>;
}
