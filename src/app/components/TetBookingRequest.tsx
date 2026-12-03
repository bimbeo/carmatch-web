import { useRef, useState, type FormEvent } from 'react';
import { X } from 'lucide-react';
import { BOOKING_PICKUP_LOCATIONS } from '@/data/bookingPickupLocations';
import type { Car } from '@/data/cars';
import {
  tetAreaLabel, tetDateLabel, tetDeliveryMode, tetRentalZalo,
  type TetDeliveryMode, type TetFlex, type TetRentalRequest, type TetRentalSelection, type TetRequestKind,
} from '@/data/tetRentalCampaign';
import { TET_RENTAL_SOURCE } from '@/data/tetRentalDates.mjs';
import { submitLead } from '@/hooks/useLeads';
import { trackEvent, trackZaloClick } from '@/lib/analytics';

export type TetBookingStatus = 'unchecked' | 'checking' | 'requestable' | 'blocked' | 'error';

export interface TetBookingOptions {
  selection: TetRentalSelection;
  vehicle: Car | undefined;
  status: TetBookingStatus;
  isSelectionValid: () => boolean;
  onAreaChange: (area: string) => void;
  onAvailabilityConflict: () => void;
  onCheck: () => void;
  onDialogChange: (open: boolean) => void;
}

export function tetBookingZaloClick(location: string) {
  trackEvent('tet_zalo_click', { campaign: TET_RENTAL_SOURCE, cta: location });
  trackZaloClick(`tet_rental_${location}`);
}

const deliveryOptions = [
  { mode: 'self', label: 'Tự đến lấy xe', help: 'Chọn khu vực thuận tiện để hẹn nhận xe.' },
  { mode: 'delivery', label: 'Giao xe tận nơi', help: 'Nhận tại nhà, chung cư hoặc văn phòng.' },
  { mode: 'airport', label: 'Nhận xe tại Nội Bài', help: 'Hẹn theo nhà ga và giờ bay.' },
] as const;

const utmFields = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'];
const requestsEnabled = () => window.location.hostname === 'www.carmatch.vn'
  || import.meta.env.VITE_TET_RENTAL_LOCAL_REQUESTS === '1';

export default function TetBookingRequest({
  selection, vehicle, status, isSelectionValid, onAreaChange, onAvailabilityConflict, onCheck, onDialogChange,
}: TetBookingOptions) {
  const mode = tetDeliveryMode(selection.area);
  const [selfArea, setSelfArea] = useState(() => mode === 'self' ? selection.area : '');
  const [addresses, setAddresses] = useState({ delivery: '', airport: '', returnDelivery: '', returnAirport: '' });
  const [flight, setFlight] = useState('');
  const [destination, setDestination] = useState('');
  const [luggage, setLuggage] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [flex, setFlex] = useState<TetFlex>('exact');
  const [budget, setBudget] = useState('');
  const [preference, setPreference] = useState('');
  const [note, setNote] = useState('');
  const [kind, setKind] = useState<TetRequestKind>('quote');
  const [canSend, setCanSend] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [sent, setSent] = useState<{ requestId?: string } | null>(null);
  const panelRef = useRef<HTMLFormElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const triggerRef = useRef<HTMLElement | null>(null);
  const requestRef = useRef({ fingerprint: '', key: '', sent: null as { requestId?: string } | null });
  const submitting = useRef(false);

  function chooseMode(next: TetDeliveryMode) {
    if (mode === 'self' && selection.area) setSelfArea(selection.area);
    onAreaChange(next === 'self' ? selfArea || BOOKING_PICKUP_LOCATIONS[0].id : next === 'airport' ? 'noi-bai' : 'delivery');
  }

  function openRequest(next: TetRequestKind, trigger: HTMLElement) {
    if (!isSelectionValid() || (next === 'quote' && !panelRef.current?.reportValidity())) return;
    setKind(next);
    setCanSend(requestsEnabled());
    setError('');
    setSent(null);
    triggerRef.current = trigger;
    dialogRef.current?.showModal();
    onDialogChange(true);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canSend || submitting.current) return;
    const params = new URLSearchParams(window.location.search);
    const request: TetRentalRequest = {
      ...selection, kind, mode, slug: vehicle?.slug, flight: mode === 'airport' ? flight : '',
      pickupAddress: mode === 'self' ? '' : addresses[mode],
      returnAddress: mode === 'self' ? '' : mode === 'delivery' ? addresses.returnDelivery : addresses.returnAirport,
      destination, luggage, flex: kind === 'quote' ? 'exact' : flex,
      preference: vehicle?.model || vehicle?.name || preference,
      budget: kind === 'quote' ? '' : budget, note: kind === 'quote' ? '' : note,
      utm: Object.fromEntries(utmFields.flatMap((field) => params.has(field) ? [[field, params.get(field) || '']] : [])),
    };
    const fingerprint = JSON.stringify({ request, name, phone });
    if (requestRef.current.fingerprint !== fingerprint) {
      requestRef.current = { fingerprint, key: `tet:${crypto.randomUUID()}`, sent: null };
    }
    const attempt = requestRef.current;
    if (attempt.sent) {
      setSent(attempt.sent);
      return;
    }
    setError('');
    submitting.current = true;
    setBusy(true);
    try {
      const result = await submitLead({
        source: 'b2b', name, phone, idempotency_key: attempt.key, tet_rental: request,
      });
      if (result.ok) {
        attempt.sent = { requestId: result.requestId };
        setSent(attempt.sent);
        if (!result.duplicate) {
          trackEvent(kind === 'quote' ? 'tet_booking_submit' : 'tet_waitlist_submit', {
            campaign: TET_RENTAL_SOURCE, car_slug: vehicle?.slug, passengers: selection.passengers,
          });
        }
      } else if (result.errorCode === 'tet_model_unavailable') {
        onAvailabilityConflict();
        setKind('waitlist');
        setError('Xe này chưa phù hợp với lịch của bạn. Bạn có thể nhờ Car Match tìm xe.');
      } else {
        setError('Chưa gửi được yêu cầu. Thử lại, thông tin của bạn vẫn được giữ.');
      }
    } finally {
      submitting.current = false;
      setBusy(false);
    }
  }

  return (
    <div className="tet-booking">
      <form className="tet-panel" ref={panelRef} onSubmit={(event) => event.preventDefault()}>
        <h3>Xe và lịch thuê của bạn</h3>
        <div className="tet-selected-car">
          {vehicle?.hasVehiclePhoto && <img src={vehicle.thumbnail?.src || vehicle.images[0]} alt={vehicle.name} width={100} height={72} loading="lazy" />}
          <div><strong>{vehicle?.name || 'Chưa chọn xe'}</strong>
            <p>{vehicle ? `${vehicle.seats} chỗ${vehicle.hasVerifiedFuel ? ` · ${vehicle.fuel}` : ''}` : 'Chọn một mẫu ở danh sách phía trên.'}</p>
          </div>
          <a className="tet-pill" href="#xe">{vehicle ? 'Đổi xe' : 'Xem xe'}</a>
        </div>
        <dl className="tet-booking-dates">
          <div><dt>Nhận xe</dt><dd>{selection.pickupTime} · {tetDateLabel(selection.pickup)}</dd></div>
          <div><dt>Trả xe</dt><dd>{selection.returnTime} · {tetDateLabel(selection.returnDate)}</dd></div>
        </dl>
        <a className="tet-text-link" href="#tim-xe">Đổi ngày, giờ</a>
        <fieldset className="tet-handover">
          <legend>Phương án nhận xe</legend>
          {deliveryOptions.map((item) => (
            <label className="tet-radio" key={item.mode}>
              <input type="radio" name="tet-delivery" checked={mode === item.mode} onChange={() => chooseMode(item.mode)} />
              <span><strong>{item.label}</strong>{item.help}</span>
            </label>
          ))}
          {mode === 'self' ? (
            <label className="tet-field">Khu vực tự nhận xe
              <select value={selection.area} onChange={(event) => onAreaChange(event.target.value)}>
                {BOOKING_PICKUP_LOCATIONS.map(({ id, name: hubName }) => <option key={id} value={id}>{hubName}</option>)}
              </select>
              <small>Car Match sẽ xác nhận điểm hẹn theo xe và lịch thuê.</small>
            </label>
          ) : (
            <div className="tet-field-grid">
              <label className="tet-field tet-full">{mode === 'airport' ? 'Nhà ga nhận xe' : 'Địa chỉ nhận xe'}
                <input required maxLength={180} value={addresses[mode]} onChange={(event) => setAddresses({ ...addresses, [mode]: event.target.value })}
                  placeholder={mode === 'airport' ? 'Ví dụ T1, cửa ra A1' : 'Số nhà, tòa nhà hoặc sảnh'} />
              </label>
              {mode === 'airport' && <label className="tet-field tet-full">Giờ bay và số hiệu chuyến (nếu có)
                <input required maxLength={80} value={flight} onChange={(event) => setFlight(event.target.value)} placeholder="Ví dụ 14:30, VN123" />
              </label>}
              <label className="tet-field tet-full">Điểm trả xe khác (tùy chọn)
                <input maxLength={180} value={mode === 'delivery' ? addresses.returnDelivery : addresses.returnAirport}
                  onChange={(event) => setAddresses({ ...addresses, [mode === 'delivery' ? 'returnDelivery' : 'returnAirport']: event.target.value })}
                  placeholder="Địa chỉ hoặc nhà ga" />
              </label>
            </div>
          )}
        </fieldset>
        <div className="tet-field-grid">
          <label className="tet-field">Điểm đến (tùy chọn)<input maxLength={180} value={destination} placeholder="Ví dụ Nam Định" onChange={(event) => setDestination(event.target.value)} /></label>
          <label className="tet-field">Hành lý dự kiến
            <select value={luggage} onChange={(event) => setLuggage(event.target.value)}>
              <option value="">Chưa xác định</option>
              {['1–2 túi nhỏ', '2–3 vali', 'Nhiều vali / đồ cồng kềnh'].map((item) => <option key={item}>{item}</option>)}
            </select>
          </label>
        </div>
      </form>
      <aside className="tet-panel tet-summary" aria-label="Chi phí chuyến thuê">
        <h3>Chi phí chuyến thuê</h3>
        <dl className="tet-cost-lines">
          <div><dt>Phương án nhận xe</dt><dd>{tetAreaLabel(selection.area)}</dd></div>
          <div><dt>Phí giao nhận</dt><dd>Theo điểm xác nhận</dd></div>
          <div><dt>Cọc giữ lịch</dt><dd>Sau xác nhận</dd></div>
          <div><dt>Tài sản bảo đảm</dt><dd>Theo xe và hợp đồng</dd></div>
        </dl>
        <div className="tet-total"><small>Tổng tiền thuê dự kiến</small><strong>Nhận báo giá theo lịch</strong></div>
        <div aria-live="polite" className="tet-booking-status">
          {status === 'checking' && <p>Đang kiểm tra lịch xe…</p>}
          {status === 'blocked' && <p>Xe này chưa phù hợp với lịch của bạn. Thử mẫu khác hoặc nhờ Car Match tìm xe.</p>}
          {status === 'error' && <p>Chưa kiểm tra được lịch. Thử lại hoặc liên hệ Car Match.</p>}
          {status === 'requestable' && <p>Car Match sẽ kiểm tra lịch và báo giá trước khi hướng dẫn giữ xe. Bạn chưa cần thanh toán.</p>}
        </div>
        {!vehicle ? <a className="tet-btn" href="#xe">Chọn xe trước</a>
          : status === 'unchecked' || status === 'error'
            ? <button className="tet-btn" type="button" onClick={onCheck}>{status === 'error' ? 'Thử lại' : 'Kiểm tra lịch xe'}</button>
            : status !== 'blocked' && <button className="tet-btn" type="button" disabled={status === 'checking'} onClick={(event) => openRequest('quote', event.currentTarget)}>Gửi yêu cầu thuê xe →</button>}
        <button id="tet-waitlist-button" className="tet-btn tet-btn-outline" type="button" onClick={(event) => openRequest('waitlist', event.currentTarget)}>Nhờ Car Match tìm xe</button>
      </aside>

      <dialog ref={dialogRef} className="tet-dialog" aria-labelledby="tet-dialog-title"
        onCancel={(event) => { if (busy) event.preventDefault(); }}
        onClose={() => { onDialogChange(false); triggerRef.current?.focus(); }}>
        <div className="tet-dialog-head">
          <h3 id="tet-dialog-title">{sent ? 'Đã gửi yêu cầu · Chờ xác nhận' : kind === 'quote' ? 'Kiểm tra yêu cầu' : 'Nhờ Car Match tìm xe'}</h3>
          <button className="tet-close" type="button" disabled={busy} aria-label="Đóng" onClick={() => dialogRef.current?.close()}><X size={22} /></button>
        </div>
        {sent ? <div role="status">
          {sent.requestId && <p>Mã yêu cầu <strong>{sent.requestId}</strong></p>}
          <p>Car Match sẽ liên hệ để trao đổi về yêu cầu của bạn.</p>
        </div> : <>
          <p className="tet-dialog-context">{tetDateLabel(selection.pickup)} → {tetDateLabel(selection.returnDate)} · {selection.passengers === 8 ? '8+' : selection.passengers} người
            {vehicle ? ` · ${vehicle.name}` : ''}</p>
          {!canSend && <p id="tet-preview-notice" className="tet-dialog-context" role="status">
            Bạn đang xem bản dùng thử. Thông tin điền ở đây sẽ không được gửi vào Web Leads.
          </p>}
          <form onSubmit={handleSubmit} className="tet-field-grid" aria-describedby={canSend ? undefined : 'tet-preview-notice'}>
            <label className="tet-field tet-full">Họ và tên<input autoComplete="name" value={name} maxLength={120} required onChange={(event) => setName(event.target.value)} /></label>
            <label className="tet-field tet-full">Số điện thoại<input autoComplete="tel" type="tel" value={phone} pattern="(?:0|\+84)[0-9 ]{9,13}" required maxLength={18} onChange={(event) => setPhone(event.target.value)} /></label>
            {kind === 'waitlist' && <>
              {!vehicle && <label className="tet-field tet-full">Mẫu xe ưu tiên (tùy chọn)<input maxLength={180} value={preference} onChange={(event) => setPreference(event.target.value)} /></label>}
              <label className="tet-field tet-full">Lịch của bạn có linh hoạt không?
                <select value={flex} onChange={(event) => setFlex(event.target.value as TetFlex)}>
                  <option value="exact">Cần đúng lịch đã chọn</option>
                  <option value="one">Có thể sớm hoặc muộn 1 ngày</option>
                  <option value="two">Có thể sớm hoặc muộn 2 ngày</option>
                  <option value="consult">Linh hoạt, cần tư vấn</option>
                </select>
              </label>
              <label className="tet-field tet-full">Ngân sách (tùy chọn)<input maxLength={80} value={budget} onChange={(event) => setBudget(event.target.value)} /></label>
              <label className="tet-field tet-full">Nhu cầu thêm (tùy chọn)<textarea rows={2} maxLength={600} value={note} onChange={(event) => setNote(event.target.value)} /></label>
            </>}
            {canSend && <p className="tet-hint tet-full">Car Match dùng thông tin này để liên hệ về yêu cầu của bạn. <a href="/chinh-sach">Xem chính sách</a>.</p>}
            {error && <p className="tet-error tet-full" role="alert">{error} <a href={tetRentalZalo} target="_blank" rel="noreferrer" onClick={() => tetBookingZaloClick('request')}>Nhắn Zalo</a></p>}
            <button className="tet-btn tet-full" disabled={!canSend || busy} type="submit">{busy ? 'Đang gửi…' : kind === 'quote' ? 'Gửi yêu cầu thuê xe' : 'Gửi yêu cầu tìm xe'}</button>
          </form>
        </>}
      </dialog>
    </div>
  );
}
