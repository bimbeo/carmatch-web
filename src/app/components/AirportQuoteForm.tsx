import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import {
  AIRPORT_DIRECTIONS, AIRPORT_TERMINALS, AIRPORT_VEHICLES, airportLegDirections,
  validateAirportContact, validateAirportTrip,
  type AirportContact, type AirportDirection, type AirportLeg, type AirportLegDirection,
  type AirportTerminal, type AirportTrip, type AirportVehicle,
} from '@/data/airportTransfer.mjs';
import { submitLead } from '@/hooks/useLeads';
import { trackEvent } from '@/lib/analytics';
import { getAttributionSnapshot } from '@/lib/attribution';

export type AirportPrefill = { direction?: AirportDirection; vehicle?: AirportVehicle; area?: string; terminal?: AirportTerminal };
export const airportAreas = ['Phố cổ', 'Mỹ Đình', 'Times City', 'Vinhomes Ocean Park', 'The Manor Central Park', 'Ecopark'];
const channels = { phone: 'Gọi điện', zalo: 'Zalo', email: 'Email' };
const emptyLeg = (direction: AirportLegDirection): AirportLeg => ({
  direction, date: '', time: '', address: '', terminal: 'unknown', flight_code: '',
});
const emptyContact: AirportContact = { name: '', phone: '', email: '', channel: 'phone', notes: '', consent: false };
const fieldId = (key: string) => 'airport-' + key;

function focusField(key: string) {
  requestAnimationFrame(() => {
    const field = document.getElementById(fieldId(key));
    const options = field?.closest('details');
    if (options) options.open = true;
    field?.focus();
  });
}

function Field({ name, label, error, children }: { name: string; label: string; error?: string; children: (props: {
  id: string; 'aria-invalid'?: true; 'aria-describedby'?: string;
}) => ReactNode }) {
  const id = fieldId(name);
  return <div className="airport-field">
    <label htmlFor={id}>{label}</label>
    {children({ id, 'aria-invalid': error ? true : undefined, 'aria-describedby': error ? id + '-error' : undefined })}
    {error && <span className="airport-error" id={id + '-error'}>{error}</span>}
  </div>;
}

function timeText(leg: AirportLeg) {
  return leg.time + ' · ' + leg.date.split('-').reverse().join('/');
}

function TripSummary({ trip }: { trip: AirportTrip }) {
  return <div className="airport-summary">
    <strong>{AIRPORT_DIRECTIONS[trip.direction]}</strong>
    {trip.legs.map((leg) => <div key={leg.direction}>
      <strong>{AIRPORT_DIRECTIONS[leg.direction]}</strong>
      <p>{leg.direction === 'to_airport' ? 'Điểm đón' : 'Điểm trả'} {leg.address}</p>
      <p>{leg.direction === 'to_airport' ? 'Giờ xe đón' : 'Hạ cánh dự kiến'} {timeText(leg)} (giờ Việt Nam)</p>
      <p>{AIRPORT_TERMINALS[leg.terminal]}{leg.flight_code && ' · ' + leg.flight_code}</p>
    </div>)}
    <p>{trip.passengers} khách · {trip.large_bags} vali lớn{trip.cabin_bags != null && ' · ' + trip.cabin_bags + ' vali cabin'}</p>
    {trip.vehicle_preference && <p>Ưu tiên {AIRPORT_VEHICLES[trip.vehicle_preference]}</p>}
  </div>;
}

export default function AirportQuoteForm({ prefill, zalo }: { prefill: AirportPrefill | null; zalo: string }) {
  const [direction, setDirection] = useState<AirportDirection>('to_airport');
  const [legs, setLegs] = useState({ to_airport: emptyLeg('to_airport'), from_airport: emptyLeg('from_airport') });
  const [passengers, setPassengers] = useState('2');
  const [largeBags, setLargeBags] = useState('1');
  const [cabinBags, setCabinBags] = useState('');
  const [vehicle, setVehicle] = useState<AirportVehicle | ''>('');
  const [contact, setContact] = useState(emptyContact);
  const [step, setStep] = useState<'trip' | 'contact' | 'received'>('trip');
  const [ready, setReady] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [failure, setFailure] = useState('');
  const [copyStatus, setCopyStatus] = useState('');
  const [pending, setPending] = useState(false);
  const [requestId, setRequestId] = useState('');
  const started = useRef(false);
  const sending = useRef(false);
  const lastAttempt = useRef<{ signature: string; key: string } | null>(null);
  const trap = useRef<HTMLInputElement>(null);
  const activeDirections = airportLegDirections(direction);

  useEffect(() => setReady(true), []);
  useEffect(() => {
    if (!prefill || sending.current || step === 'received') return;
    setStep('trip');
    setErrors({});
    if (prefill.direction) {
      setDirection(prefill.direction);
      trackEvent('airport_direction_select', { direction: prefill.direction });
    }
    if (prefill.vehicle) {
      setVehicle(prefill.vehicle);
      trackEvent('airport_vehicle_preference', { vehicle_class: prefill.vehicle });
    }
    if (prefill.terminal) {
      const terminal = prefill.terminal;
      setLegs((current) => ({ ...current, from_airport: { ...current.from_airport, terminal } }));
    }
    if (prefill.area) {
      const area = prefill.area;
      const target = direction === 'from_airport' ? 'from_airport' : 'to_airport';
      setLegs((current) => ({ ...current, [target]: { ...current[target], address: area + ', ' } }));
      focusField('address-0');
    }
  // Reapply only when a section passes a new selection.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [prefill]);

  const trip: AirportTrip = {
    direction,
    legs: activeDirections.map((kind, i) => ({
      ...legs[kind],
      address: legs[kind].address.trim() || (i === 1 ? legs.to_airport.address.trim() : ''),
      flight_code: legs[kind].flight_code.trim(),
    })),
    passengers: passengers === '' ? NaN : Number(passengers),
    large_bags: largeBags === '' ? NaN : Number(largeBags),
    cabin_bags: cabinBags === '' ? null : Number(cabinBags),
    vehicle_preference: vehicle || null,
  };
  const largerGroup = trip.passengers >= 7 || trip.large_bags >= 4;
  const fiveSeatsTight = trip.passengers > 3 || trip.large_bags > 2;
  const largerTrunk = trip.passengers > 5 || trip.large_bags > 3;
  const recommended = largerGroup ? 'Car Match sẽ kiểm tra xe theo số khách và hành lý.'
    : largerTrunk ? 'Cân nhắc MPV có khoang hành lý rộng.'
      : fiveSeatsTight ? 'Cân nhắc xe 7 chỗ hoặc MPV.' : 'Có thể cân nhắc xe 5 chỗ nếu đủ chỗ để hành lý.';
  const mismatch = (vehicle === 'five' && fiveSeatsTight) || (vehicle === 'seven' && largerTrunk) || (vehicle === 'mpv' && trip.passengers >= 7);

  function start() {
    if (started.current) return;
    started.current = true;
    trackEvent('airport_form_start');
  }

  function chooseDirection(value: AirportDirection) {
    start();
    setErrors({});
    setDirection(value);
    trackEvent('airport_direction_select', { direction: value });
  }

  function editLeg(kind: AirportLegDirection, key: keyof AirportLeg, value: string) {
    start();
    setLegs((current) => ({ ...current, [kind]: { ...current[kind], [key]: value } }));
  }

  function showErrors(next: Record<string, string>) {
    setErrors(next);
    const key = Object.keys(next)[0];
    if (key) focusField(key);
    return Boolean(key);
  }

  function review(event: FormEvent) {
    event.preventDefault();
    if (!ready) return;
    start();
    const next = validateAirportTrip(trip);
    trip.legs.forEach((leg, index) => {
      const area = airportAreas.find((item) => item.toLocaleLowerCase() === leg.address.replace(/[\s,]+$/, '').toLocaleLowerCase());
      if (area) next['address-' + index] = 'Bổ sung tòa nhà, số nhà hoặc điểm hẹn cụ thể.';
    });
    if (showErrors(next)) return;
    setStep('contact');
    setFailure('');
    focusField('title');
    trackEvent('airport_quote_step_view', { direction });
  }

  async function send(event: FormEvent) {
    event.preventDefault();
    if (sending.current || !ready) return;
    const tripErrors = validateAirportTrip(trip);
    if (Object.keys(tripErrors).length) {
      setStep('trip');
      showErrors(tripErrors);
      return;
    }
    const cleanContact = { ...contact, email: contact.email.trim(), name: contact.name.trim() };
    if (showErrors(validateAirportContact(cleanContact))) return;
    sending.current = true;
    setPending(true);
    setFailure('');
    setCopyStatus('');
    try {
      const payload = { ...trip, ...cleanContact };
      const signature = JSON.stringify(payload);
      if (lastAttempt.current?.signature !== signature) lastAttempt.current = { signature, key: crypto.randomUUID() };
      trackEvent('airport_quote_submit_attempt', { direction });
      const result = await submitLead({
        idempotency_key: lastAttempt.current.key,
        airport_transfer: { ...payload, attribution: { ...getAttributionSnapshot() }, website: trap.current?.value },
      });
      if (!result.ok || !result.requestId) {
        setFailure(result.error || 'Chưa xác nhận đã tiếp nhận. Vui lòng thử lại.');
        trackEvent('airport_quote_error', { direction });
        return;
      }
      setRequestId(result.requestId);
      setStep('received');
      focusField('title');
    } catch {
      setFailure('Chưa xác nhận đã tiếp nhận. Vui lòng thử lại hoặc liên hệ qua Zalo.');
      trackEvent('airport_quote_error', { direction });
    } finally {
      sending.current = false;
      setPending(false);
    }
  }

  async function copyTrip() {
    const copied = [
      'Yêu cầu báo giá xe sân bay Nội Bài · ' + AIRPORT_DIRECTIONS[direction],
      ...trip.legs.map((leg) => [AIRPORT_DIRECTIONS[leg.direction], leg.address, timeText(leg) + ' (giờ Việt Nam)', AIRPORT_TERMINALS[leg.terminal], leg.flight_code].filter(Boolean).join(' · ')),
      trip.passengers + ' khách · ' + trip.large_bags + ' vali lớn',
      trip.cabin_bags != null ? trip.cabin_bags + ' vali cabin' : '',
      vehicle ? 'Ưu tiên ' + AIRPORT_VEHICLES[vehicle] : '',
      contact.notes,
    ].filter(Boolean).join('\n');
    try {
      await navigator.clipboard.writeText(copied);
      setCopyStatus('Đã sao chép. Bạn có thể dán vào tin nhắn Zalo.');
    } catch {
      setCopyStatus('Trình duyệt chưa cho phép sao chép. Bạn có thể mở Zalo và gửi thông tin chuyến.');
    }
  }

  return <section id="dat-xe" tabIndex={-1} className="airport-quote" aria-labelledby={fieldId('title')}>
    <h2 id={fieldId('title')} tabIndex={-1}>
      {step === 'trip' ? 'Bạn muốn đi đâu?' : step === 'contact' ? 'Kiểm tra thông tin chuyến' : 'Đã tiếp nhận yêu cầu'}
    </h2>
    {step === 'trip' && <>
      <p className="airport-quote-intro">Điền thông tin chuyến đi để nhận phương án xe.</p>
      <form noValidate onSubmit={review} onFocusCapture={start}>
        <fieldset className="airport-form-fields" disabled={!ready}>
          <legend className="sr-only">Thông tin chuyến</legend>
          <fieldset className="airport-segment" id={fieldId('direction')}>
            <legend className="sr-only">Chiều chuyến đi</legend>
            {Object.entries(AIRPORT_DIRECTIONS).map(([key, label]) =>
              <label key={key}><input type="radio" name="airport-direction" checked={direction === key} onChange={() => chooseDirection(key as AirportDirection)} /><span>{label}</span></label>
            )}
          </fieldset>
          {direction === 'round_trip' && <p className="airport-hint">Khứ hồi theo thứ tự Hà Nội → Nội Bài → Hà Nội. Nếu cần đi chiều ngược lại, hãy trao đổi qua Zalo.</p>}
          {activeDirections.map((kind, index) => {
            const leg = legs[kind];
            const outbound = kind === 'to_airport';
            const optional = index === 1;
            return <fieldset key={kind} className={direction === 'round_trip' ? 'airport-leg airport-leg-box' : 'airport-leg'}>
              <legend className={direction === 'round_trip' ? '' : 'sr-only'}>{optional ? 'Chặng về · Đón sân bay' : 'Chặng ' + (outbound ? 'đi · Ra sân bay' : 'đón tại sân bay')}</legend>
              <Field name={'address-' + index} label={outbound ? 'Điểm đón tại Hà Nội' : optional ? 'Điểm trả chiều về (nếu khác)' : 'Điểm trả tại Hà Nội'} error={errors['address-' + index]}>
                {(props) => <input {...props} autoComplete="off" required={!optional} maxLength={300} placeholder={optional ? 'Để trống nếu về cùng địa chỉ' : 'Tòa nhà, khách sạn hoặc địa chỉ'} value={leg.address} onChange={(e) => editLeg(kind, 'address', e.target.value)} />}
              </Field>
              <div className="airport-two">
                <Field name={'terminal-' + index} label={optional ? 'Nhà ga chiều về' : 'Nhà ga Nội Bài'} error={errors['terminal-' + index]}>
                  {(props) => <select {...props} value={leg.terminal} onChange={(e) => editLeg(kind, 'terminal', e.target.value)}>
                    {Object.entries(AIRPORT_TERMINALS).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
                  </select>}
                </Field>
                <Field name={'flight-' + index} label="Mã chuyến bay (nếu có)" error={errors['flight-' + index]}>
                  {(props) => <input {...props} maxLength={16} placeholder="VD: VN123" autoCapitalize="characters" value={leg.flight_code} onChange={(e) => editLeg(kind, 'flight_code', e.target.value)} />}
                </Field>
              </div>
              <div className="airport-two">
                <Field name={'date-' + index} label={outbound ? 'Ngày đón' : 'Ngày hạ cánh'} error={errors['date-' + index]}>
                  {(props) => <input {...props} type="date" required value={leg.date} onChange={(e) => editLeg(kind, 'date', e.target.value)} />}
                </Field>
                <Field name={'time-' + index} label={outbound ? 'Giờ xe đón' : 'Giờ hạ cánh dự kiến'} error={errors['time-' + index]}>
                  {(props) => <input {...props} type="time" required value={leg.time} onChange={(e) => editLeg(kind, 'time', e.target.value)} />}
                </Field>
              </div>
              <p className="airport-hint">{outbound ? 'Chọn giờ xe đến đón. Dự trù thời gian theo hướng dẫn của hãng bay.' : 'Nhập giờ máy bay hạ cánh. Car Match sẽ trao đổi giờ và điểm xe đón.'} Dùng giờ Việt Nam (UTC+7).</p>
            </fieldset>;
          })}
          <div className="airport-two">
            <Field name="passengers" label="Số khách (cả trẻ em)" error={errors.passengers}>
              {(props) => <input {...props} type="number" inputMode="numeric" min={1} step={1} required value={passengers} onChange={(e) => setPassengers(e.target.value)} />}
            </Field>
            <Field name="large_bags" label="Số vali lớn" error={errors.large_bags}>
              {(props) => <input {...props} type="number" inputMode="numeric" min={0} step={1} required value={largeBags} onChange={(e) => setLargeBags(e.target.value)} />}
            </Field>
          </div>
          <details className="airport-options" open={vehicle ? true : undefined}>
            <summary>Ưu tiên loại xe và vali cabin</summary>
            <div className="airport-two">
              <Field name="vehicle" label="Loại xe ưu tiên" error={errors.vehicle}>
                {(props) => <select {...props} value={vehicle} onChange={(e) => {
                  setVehicle(e.target.value as AirportVehicle | '');
                  trackEvent('airport_vehicle_preference', { vehicle_class: e.target.value || 'any' });
                }}>
                  <option value="">Nhờ Car Match tư vấn</option>
                  {Object.entries(AIRPORT_VEHICLES).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
                </select>}
              </Field>
              <Field name="cabin_bags" label="Số vali cabin (nếu có)" error={errors.cabin_bags}>
                {(props) => <input {...props} type="number" inputMode="numeric" min={0} step={1} value={cabinBags} onChange={(e) => setCabinBags(e.target.value)} />}
              </Field>
            </div>
          </details>
          <div className="airport-advice" aria-live="polite">
            <strong>{mismatch ? 'Loại xe ưu tiên có thể thiếu chỗ.' : 'Gợi ý chọn xe'}</strong>
            <span>{recommended} Sức chứa xác nhận theo xe thực tế.</span>
          </div>
          <button className="airport-primary" data-airport-primary type="submit">Kiểm tra chuyến &amp; nhận báo giá</button>
          <p className="airport-statusline">Chưa cần thanh toán · Chưa xác nhận đặt xe</p>
          <p className="airport-statusline">Cần đi gấp hoặc chưa rõ giờ? <a href={zalo} target="_blank" rel="noopener" data-airport-placement="schedule_help">Nhắn Zalo để trao đổi</a></p>
        </fieldset>
      </form>
    </>}
    {step === 'contact' && <form onSubmit={send} noValidate>
      <fieldset className="airport-form-fields" disabled={pending}>
        <legend className="sr-only">Thông tin liên hệ</legend>
        <button type="button" className="airport-text-button" onClick={() => { setStep('trip'); setErrors({}); focusField('title'); }}>Sửa thông tin chuyến</button>
        <TripSummary trip={trip} />
        {mismatch && <p className="airport-advice" role="status">Loại xe ưu tiên có thể thiếu chỗ. {recommended}</p>}
        <div className="airport-two airport-contact-grid">
          <Field name="name" label="Tên người liên hệ (tùy chọn)" error={errors.name}>
            {(props) => <input {...props} autoComplete="name" maxLength={120} value={contact.name} onChange={(e) => setContact({ ...contact, name: e.target.value })} />}
          </Field>
          <Field name="phone" label="Số điện thoại" error={errors.phone}>
            {(props) => <input {...props} type="tel" autoComplete="tel" maxLength={32} required value={contact.phone} onChange={(e) => setContact({ ...contact, phone: e.target.value })} />}
          </Field>
        </div>
        <div className="airport-two airport-contact-grid">
          <Field name="channel" label="Nhận báo giá qua" error={errors.channel}>
            {(props) => <select {...props} value={contact.channel} onChange={(e) => setContact({ ...contact, channel: e.target.value as AirportContact['channel'] })}>
              {Object.entries(channels).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
            </select>}
          </Field>
          <Field name="email" label={contact.channel === 'email' ? 'Email' : 'Email (tùy chọn)'} error={errors.email}>
            {(props) => <input {...props} type="email" autoComplete="email" maxLength={254} required={contact.channel === 'email'} value={contact.email} onChange={(e) => setContact({ ...contact, email: e.target.value })} />}
          </Field>
        </div>
        <Field name="notes" label="Ghi chú (tùy chọn)" error={errors.notes}>
          {(props) => <textarea {...props} rows={2} maxLength={1000} placeholder="Xe đẩy, ghế trẻ em, đồ cồng kềnh hoặc cần đi gấp…" value={contact.notes} onChange={(e) => setContact({ ...contact, notes: e.target.value })} />}
        </Field>
        <div hidden aria-hidden="true"><input ref={trap} tabIndex={-1} autoComplete="off" name="website" /></div>
        <div data-airport-consent>
          <div className="airport-consent">
            <input id={fieldId('consent')} type="checkbox" required checked={contact.consent} aria-invalid={!!errors.consent} aria-describedby={errors.consent ? 'airport-consent-error' : undefined}
              onChange={(e) => setContact({ ...contact, consent: e.target.checked })} />
            <div><label htmlFor={fieldId('consent')}>Tôi đồng ý cung cấp thông tin để Car Match liên hệ về chuyến đi.</label>{' '}
              <a href="/chinh-sach" target="_blank" rel="noopener">Xem chính sách</a></div>
          </div>
          {errors.consent && <p className="airport-error" id="airport-consent-error">{errors.consent}</p>}
        </div>
        {failure && <div className="airport-failure" role="alert">
          <p>{failure}</p>
          <div><button className="airport-text-button" type="button" onClick={() => void copyTrip()}>Sao chép yêu cầu</button>{' '}
            <a href={zalo} target="_blank" rel="noopener" data-airport-placement="submit_error">Mở Zalo</a></div>
          {copyStatus && <p role="status">{copyStatus}</p>}
        </div>}
        <button className="airport-primary" data-airport-primary type="submit" disabled={pending}>{pending ? 'Đang gửi yêu cầu…' : 'Gửi yêu cầu báo giá'}</button>
        <p className="airport-statusline" role="status">{pending ? 'Đang chờ hệ thống tiếp nhận.' : 'Car Match sẽ trao đổi phương án và giá trước khi bạn chốt chuyến.'}</p>
      </fieldset>
    </form>}
    {step === 'received' && <div className="airport-form-fields" role="status">
      <p className="airport-advice"><strong>Mã yêu cầu {requestId}</strong><span>Nhận báo giá qua {channels[contact.channel].toLocaleLowerCase('vi')}. Chuyến xe chưa được xác nhận.</span></p>
      <TripSummary trip={trip} />
    </div>}
  </section>;
}
