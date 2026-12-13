import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { BusFront, CarFront } from 'lucide-react';
import {
  AIRPORT_AREAS, AIRPORT_DIRECTIONS, AIRPORT_TERMINALS, AIRPORT_VEHICLES, AIRPORT_VEHICLE_GUIDES,
  airportLegDirections, airportLoadFromQuery, airportLocalTime, airportVehicleFit, validateAirportContact, validateAirportOptions, validateAirportSchedule,
  type AirportContact, type AirportDirection, type AirportLeg, type AirportLegDirection,
  type AirportTerminal, type AirportTrip, type AirportVehicle,
} from '@/data/airportTransfer.mjs';
import { formatAirportRate, matchingAirportRates } from '@/data/airportRates';
import { submitLead } from '@/hooks/useLeads';
import { trackEvent } from '@/lib/analytics';
import { getAttributionSnapshot } from '@/lib/attribution';
import { AirportDatePicker, AirportTimePicker } from './AirportScheduleFields';

export type AirportPrefill = { direction?: AirportDirection; vehicle?: AirportVehicle; area?: string; terminal?: AirportTerminal; date?: string; time?: string };
type Step = 'trip' | 'options' | 'contact' | 'received';
const steps = [
  { id: 'trip', label: 'Lịch trình', title: 'Bạn muốn đi đâu?' },
  { id: 'options', label: 'Phương án xe', title: 'Chọn phương án xe' },
  { id: 'contact', label: 'Gửi yêu cầu', title: 'Kiểm tra và gửi yêu cầu' },
] as const;
const channels = { phone: 'Gọi điện', zalo: 'Zalo', email: 'Email' };
const staging = import.meta.env.VITE_AIRPORT_STAGING === 'true';
const stagingWebLeads = staging ? import.meta.env.VITE_AIRPORT_STAGING_WEB_LEADS_URL : undefined;
function getStagingLeadUrl(requestId: string) {
  if (!stagingWebLeads || !requestId) return null;
  try {
    const url = new URL(stagingWebLeads);
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return null;
    url.searchParams.set('airport', requestId);
    return url.href;
  } catch {
    return null;
  }
}

const emptyLeg = (direction: AirportLegDirection): AirportLeg => ({
  direction, date: '', time: '', address: '', terminal: 'unknown', flight_code: '',
});
const emptyContact: AirportContact = { name: '', phone: '', email: '', channel: 'phone', notes: '' };
const fieldId = (key: string) => 'airport-' + key;
const optionalCount = (value: string) => value === '' ? null : Number(value);
const timeText = ({ time, date }: AirportLeg) => time + ' · ' + date.split('-').reverse().join('/');

function focusField(key: string) {
  requestAnimationFrame(() => {
    const field = document.getElementById(fieldId(key));
    const details = field?.closest('details');
    if (details) details.open = true;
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

function TripSummary({ trip }: { trip: AirportTrip }) {
  const extras = [
    trip.cabin_bags ? trip.cabin_bags + ' vali cabin' : '',
    trip.strollers ? trip.strollers + ' xe đẩy' : '',
    trip.child_seats ? trip.child_seats + ' ghế trẻ em' : '',
  ].filter(Boolean);
  return <div className="airport-summary">
    <strong>{AIRPORT_DIRECTIONS[trip.direction]}</strong>
    {trip.legs.map((leg) => <div key={leg.direction}>
      {trip.legs.length > 1 && <strong>{AIRPORT_DIRECTIONS[leg.direction]}</strong>}
      <p>{leg.direction === 'to_airport' ? 'Điểm đón' : 'Điểm trả'} {leg.address}</p>
      <p>{leg.direction === 'to_airport' ? 'Xe đón lúc' : 'Hạ cánh dự kiến'} {timeText(leg)} (giờ Việt Nam)</p>
      <p>{AIRPORT_TERMINALS[leg.terminal]}{leg.flight_code && ' · ' + leg.flight_code}</p>
    </div>)}
    <p>{[trip.passengers + ' khách', trip.large_bags + ' vali lớn', ...extras].join(' · ')}</p>
    <p>{trip.vehicle_preference ? 'Ưu tiên ' + AIRPORT_VEHICLES[trip.vehicle_preference] : 'Nhờ Car Match tư vấn loại xe'}</p>
  </div>;
}

export default function AirportQuoteForm({ prefill, zalo }: { prefill: AirportPrefill | null; zalo: string }) {
  const [direction, setDirection] = useState<AirportDirection>('to_airport');
  const [legs, setLegs] = useState({ to_airport: emptyLeg('to_airport'), from_airport: emptyLeg('from_airport') });
  const [areas, setAreas] = useState<Partial<Record<AirportLegDirection, string>>>({});
  const [passengers, setPassengers] = useState('2');
  const [largeBags, setLargeBags] = useState('1');
  const [cabinBags, setCabinBags] = useState('');
  const [strollers, setStrollers] = useState('');
  const [childSeats, setChildSeats] = useState('');
  const [vehicle, setVehicle] = useState<AirportVehicle | ''>('');
  const [contact, setContact] = useState(emptyContact);
  const [step, setStep] = useState<Step>('trip');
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

  const [hasLoad, setHasLoad] = useState(false);
  useEffect(() => {
    const load = airportLoadFromQuery(new URLSearchParams(window.location.search));
    if (load) {
      setPassengers(String(load.passengers));
      setLargeBags(String(load.large_bags));
      setCabinBags(String(load.cabin_bags));
      setStrollers(String(load.strollers));
      setHasLoad(true);
    }
    setReady(true);
  }, []);
  useEffect(() => {
    if (!prefill || sending.current || step === 'received') return;
    start();
    setStep('trip');
    setErrors({});
    const nextDirection = prefill.direction ?? direction;
    if (prefill.direction) {
      setDirection(prefill.direction);
      trackEvent('airport_direction_select', { direction: prefill.direction });
    }
    if (prefill.vehicle) chooseVehicle(prefill.vehicle);
    const { date, time, terminal } = prefill;
    if (date && time && terminal && nextDirection !== 'round_trip') {
      setLegs((current) => ({ ...current, [nextDirection]: { ...current[nextDirection], date, time, terminal } }));
    } else if (terminal) {
      setLegs((current) => ({ ...current, from_airport: { ...current.from_airport, terminal } }));
    }
    if (prefill.area) chooseArea(airportLegDirections(nextDirection)[0], prefill.area);
    else focusField('title');
  // A prefill is a one-off selection from a link on this page.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [prefill]);

  const activeDirections = airportLegDirections(direction);
  const trip: AirportTrip = {
    direction,
    legs: activeDirections.map((kind, index) => ({
      ...legs[kind],
      address: legs[kind].address.trim() || (index === 1 ? legs.to_airport.address.trim() : ''),
      flight_code: legs[kind].flight_code.trim(),
    })),
    passengers: passengers === '' ? NaN : Number(passengers),
    large_bags: largeBags === '' ? NaN : Number(largeBags),
    cabin_bags: optionalCount(cabinBags),
    strollers: optionalCount(strollers),
    child_seats: optionalCount(childSeats),
    vehicle_preference: vehicle || null,
  };
  const suitable = airportVehicleFit(trip);
  const recommendation = suitable[0];
  const mismatch = Boolean(vehicle && !suitable.includes(vehicle as AirportVehicle));
  const rates = step === 'options' ? matchingAirportRates(trip, areas[activeDirections[0]] ?? null)
    .filter((rate) => suitable.includes(rate.vehicle)) : [];
  const currentStep = steps.find((entry) => entry.id === step);
  const stagingLeadUrl = getStagingLeadUrl(requestId);

  function start() {
    if (started.current) return;
    started.current = true;
    trackEvent('airport_form_start');
  }

  function move(next: Step) {
    setStep(next);
    setErrors({});
    setCopyStatus('');
    focusField('title');
  }

  function chooseDirection(value: AirportDirection) {
    start();
    setErrors({});
    setDirection(value);
    trackEvent('airport_direction_select', { direction: value });
  }

  function chooseVehicle(value: AirportVehicle | '') {
    setVehicle(value);
    trackEvent('airport_vehicle_preference', { vehicle_class: value || 'any' });
  }

  function editLeg(kind: AirportLegDirection, key: keyof AirportLeg, value: string) {
    start();
    setLegs((current) => ({ ...current, [kind]: { ...current[kind], [key]: value } }));
    const index = activeDirections.indexOf(kind);
    setErrors((current) => {
      const next = { ...current };
      delete next[(key === 'flight_code' ? 'flight' : key) + '-' + index];
      if (key === 'date' || key === 'time') {
        delete next['date-' + index];
        delete next['date-1'];
      }
      return next;
    });
  }

  function editContact<Key extends keyof AirportContact>(key: Key, value: AirportContact[Key]) {
    setContact((current) => ({ ...current, [key]: value }));
    setErrors((current) => {
      if (!current[key] && key !== 'channel') return current;
      const next = { ...current };
      delete next[key];
      if (key === 'channel') delete next.email;
      return next;
    });
  }

  function chooseArea(kind: AirportLegDirection, area: string) {
    start();
    setAreas((current) => ({ ...current, [kind]: area }));
    setLegs((current) => {
      const address = current[kind].address;
      const next = address.toLocaleLowerCase('vi').startsWith(area.toLocaleLowerCase('vi') + ',') ? address : area;
      return { ...current, [kind]: { ...current[kind], address: next } };
    });
    setErrors((current) => {
      const next = { ...current };
      delete next['address-0'];
      return next;
    });
    focusField('address-0');
  }

  function showErrors(next: Record<string, string>) {
    setErrors(next);
    const key = Object.keys(next)[0];
    if (key) focusField(key);
    return Boolean(key);
  }

  function reviewSchedule(event: FormEvent) {
    event.preventDefault();
    if (!ready) return;
    start();
    if (showErrors(validateAirportSchedule(trip))) return;
    move('options');
    trackEvent('airport_quote_step_view', { direction });
  }

  function reviewOptions(event: FormEvent) {
    event.preventDefault();
    if (!checkTrip()) return;
    move('contact');
  }

  function checkTrip() {
    const scheduleErrors = validateAirportSchedule(trip);
    if (Object.keys(scheduleErrors).length) {
      setStep('trip');
      showErrors(scheduleErrors);
      return false;
    }
    const optionErrors = validateAirportOptions(trip);
    if (Object.keys(optionErrors).length) {
      setStep('options');
      showErrors(optionErrors);
      return false;
    }
    return true;
  }

  async function send(event: FormEvent) {
    event.preventDefault();
    if (sending.current || !ready || !checkTrip()) return;
    const cleanContact = { ...contact, email: contact.channel === 'email' ? contact.email.trim() : '', name: contact.name.trim() };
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
      move('received');
    } catch {
      setFailure('Chưa xác nhận đã tiếp nhận. Vui lòng thử lại hoặc liên hệ qua Zalo.');
      trackEvent('airport_quote_error', { direction });
    } finally {
      sending.current = false;
      setPending(false);
    }
  }

  async function copyText(value: string, feedback: string) {
    try {
      await navigator.clipboard.writeText(value);
      setCopyStatus(feedback);
    } catch {
      setCopyStatus('Bạn có thể chọn nội dung trên màn hình để sao chép thủ công.');
    }
  }

  function copyTrip() {
    const text = [
      'Yêu cầu báo giá xe sân bay Nội Bài · ' + AIRPORT_DIRECTIONS[direction],
      ...trip.legs.map((leg) => [AIRPORT_DIRECTIONS[leg.direction], leg.address, timeText(leg) + ' (giờ Việt Nam)', AIRPORT_TERMINALS[leg.terminal], leg.flight_code].filter(Boolean).join(' · ')),
      trip.passengers + ' khách · ' + trip.large_bags + ' vali lớn',
      trip.cabin_bags ? trip.cabin_bags + ' vali cabin' : '',
      trip.strollers ? trip.strollers + ' xe đẩy' : '',
      trip.child_seats ? trip.child_seats + ' ghế trẻ em' : '',
      vehicle ? 'Ưu tiên ' + AIRPORT_VEHICLES[vehicle] : '',
      contact.notes,
    ].filter(Boolean).join('\n');
    void copyText(text, 'Đã sao chép. Bạn có thể dán vào tin nhắn Zalo.');
  }

  const numberField = (name: string, label: string, value: string, setValue: (value: string) => void, min = 0, required = false) => (
    <Field name={name} label={label} error={errors[name]}>
      {(props) => <input {...props} type="number" inputMode="numeric" min={min} step={1} required={required} value={value}
        onChange={(event) => setValue(event.target.value)} />}
    </Field>
  );

  return <section id="dat-xe" tabIndex={-1} className="airport-quote" aria-labelledby={fieldId('title')}>
    {currentStep && <ol className="airport-progress" aria-label="Tiến độ gửi yêu cầu">
      {steps.map((entry) => <li key={entry.id} aria-current={step === entry.id ? 'step' : undefined}>{entry.label}</li>)}
    </ol>}
    <h2 id={fieldId('title')} tabIndex={-1}>{currentStep?.title ?? 'Đã tiếp nhận yêu cầu'}</h2>
    {staging && step !== 'received' && <p className="airport-environment">Bản kiểm thử · Yêu cầu lưu vào CRM staging</p>}
    {step === 'trip' && <form noValidate onSubmit={reviewSchedule} onFocusCapture={start}>
      <fieldset className="airport-form-fields airport-step-fields" disabled={!ready}>
        <legend className="sr-only">Lịch trình</legend>
        {hasLoad && <p className="airport-hint">{passengers} khách · {largeBags} vali lớn · {cabinBags || 0} vali cabin · {strollers || 0} xe đẩy. Có thể sửa ở bước 2.</p>}
        <fieldset className="airport-segment" id={fieldId('direction')}>
          <legend className="sr-only">Chiều chuyến đi</legend>
          {Object.entries(AIRPORT_DIRECTIONS).map(([key, label]) =>
            <label key={key}><input type="radio" name="airport-direction" checked={direction === key}
              onChange={() => chooseDirection(key as AirportDirection)} /><span>{label}</span></label>
          )}
        </fieldset>
        {activeDirections.map((kind, index) => {
          const leg = legs[kind];
          const outbound = kind === 'to_airport';
          const isReturn = index === 1;
          const dateLabel = outbound ? 'Ngày đón' : 'Ngày hạ cánh';
          const timeLabel = outbound ? 'Giờ xe đón' : 'Giờ hạ cánh dự kiến';
          const addressField = <Field name={'address-' + index} label={outbound ? 'Khu vực đón' : isReturn ? 'Khu vực trả chiều về (nếu khác)' : 'Khu vực trả'} error={errors['address-' + index]}>
            {(props) => <input {...props} autoComplete="off" required={!isReturn} maxLength={300} placeholder={isReturn ? 'Về cùng khu vực nếu để trống' : 'Ví dụ Mỹ Đình, Ocean Park'}
              value={leg.address} onChange={(event) => editLeg(kind, 'address', event.target.value)} />}
          </Field>;
          return <fieldset key={kind} className={direction === 'round_trip' ? 'airport-leg airport-leg-box' : 'airport-leg'}>
            <legend className={direction === 'round_trip' ? '' : 'sr-only'}>{isReturn ? 'Chiều về · Đón tại Nội Bài' : outbound ? 'Chiều đi · Ra Nội Bài' : 'Đón tại Nội Bài'}</legend>
            {!isReturn && addressField}
            {!isReturn && <p className="airport-hint">Chỉ cần tên khu vực hoặc điểm hẹn. Car Match sẽ hỏi địa chỉ cụ thể khi liên hệ.</p>}
            <div className="airport-two">
              <Field name={'date-' + index} label={dateLabel} error={errors['date-' + index]}>
                {(props) => <AirportDatePicker {...props} label={dateLabel} value={leg.date} earliest={isReturn ? legs.to_airport.date : undefined}
                  onChange={(date) => editLeg(kind, 'date', date)} />}
              </Field>
              <Field name={'time-' + index} label={timeLabel} error={errors['time-' + index]}>
                {(props) => <AirportTimePicker {...props} label={timeLabel} value={leg.time} date={leg.date}
                  earliest={isReturn ? airportLocalTime(legs.to_airport.date, legs.to_airport.time) : undefined}
                  onChange={(time) => editLeg(kind, 'time', time)} />}
              </Field>
            </div>
            {isReturn && <details className="airport-options" open={leg.address ? true : undefined}>
              <summary>Về địa chỉ khác</summary>{addressField}
            </details>}
          </fieldset>;
        })}
        <p className="airport-hint">Dùng giờ Việt Nam (UTC+7). {direction !== 'to_airport' && 'Giờ xe đón tại sân bay sẽ được thống nhất sau.'}</p>
        <details className="airport-options">
          <summary>Chọn nhanh khu vực</summary>
          <div className="airport-quick-areas">{AIRPORT_AREAS.map((area) =>
            <button className="airport-secondary" type="button" key={area} aria-pressed={areas[activeDirections[0]] === area && trip.legs[0].address.toLocaleLowerCase('vi').startsWith(area.toLocaleLowerCase('vi'))}
              onClick={() => chooseArea(activeDirections[0], area)}>{area}</button>
          )}</div>
        </details>
        <button className="airport-primary" data-airport-primary type="submit">Xem phương án xe</button>
        <p className="airport-statusline">Đi gấp, chưa rõ giờ hoặc cần khứ hồi bắt đầu từ Nội Bài? <a href={zalo} target="_blank" rel="noopener" data-airport-placement="schedule_help">Nhắn Zalo</a></p>
      </fieldset>
    </form>}
    {step === 'options' && <form noValidate onSubmit={reviewOptions}>
      <fieldset className="airport-form-fields airport-step-fields">
        <legend className="sr-only">Phương án xe và hành lý</legend>
        <button className="airport-text-button" type="button" onClick={() => move('trip')}>Sửa lịch trình</button>
        <div className="airport-two">
          {numberField('passengers', 'Số khách (cả trẻ em)', passengers, setPassengers, 1, true)}
          {numberField('large_bags', 'Số vali lớn', largeBags, setLargeBags, 0, true)}
        </div>
        <details className="airport-options" open={hasLoad && (Number(strollers) > 0 || Number(cabinBags) > 0) ? true : undefined}>
          <summary>Vali cabin, xe đẩy và ghế trẻ em</summary>
          <div className="airport-two">
            {numberField('cabin_bags', 'Số vali cabin', cabinBags, setCabinBags)}
            {numberField('strollers', 'Số xe đẩy', strollers, setStrollers)}
            {numberField('child_seats', 'Số ghế trẻ em cần hỏi', childSeats, setChildSeats)}
          </div>
          <p className="airport-hint">Car Match sẽ kiểm tra khả năng bố trí theo chuyến.</p>
        </details>
        <details className="airport-options" open={activeDirections.some((kind) => legs[kind].terminal !== 'unknown') ? true : undefined}>
          <summary>Nhà ga và mã chuyến bay</summary>
          {activeDirections.map((kind, index) => <fieldset className="airport-leg" key={kind}>
            <legend>{direction === 'round_trip' ? AIRPORT_DIRECTIONS[kind] : 'Thông tin chuyến bay (tùy chọn)'}</legend>
            <div className="airport-two">
              <Field name={'terminal-' + index} label={index === 1 ? 'Nhà ga chiều về' : 'Nhà ga Nội Bài'} error={errors['terminal-' + index]}>
                {(props) => <select {...props} value={legs[kind].terminal} onChange={(event) => editLeg(kind, 'terminal', event.target.value)}>
                  {Object.entries(AIRPORT_TERMINALS).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
                </select>}
              </Field>
              <Field name={'flight-' + index} label="Mã chuyến bay (nếu có)" error={errors['flight-' + index]}>
                {(props) => <input {...props} maxLength={16} placeholder="VD: VN123" autoCapitalize="characters"
                  value={legs[kind].flight_code} onChange={(event) => editLeg(kind, 'flight_code', event.target.value)} />}
              </Field>
            </div>
          </fieldset>)}
        </details>
        <fieldset className="airport-vehicle-options" id={fieldId('vehicle')} tabIndex={-1}>
          <legend>Loại xe ưu tiên</legend>
          <p className="airport-hint" aria-live="polite">{recommendation
            ? AIRPORT_VEHICLES[recommendation] + ' có thể phù hợp. Car Match sẽ xác nhận sức chứa theo xe thực tế.'
            : 'Car Match sẽ tư vấn riêng theo số khách và hành lý của chuyến.'}</p>
          <label className="airport-vehicle-option">
            <input type="radio" name="airport-vehicle" checked={!vehicle} onChange={() => chooseVehicle('')} />
            <span><strong>Nhờ Car Match tư vấn</strong><small>Ưu tiên xe vừa số khách và hành lý.</small></span>
          </label>
          {(Object.keys(AIRPORT_VEHICLES) as AirportVehicle[]).map((choice) => {
            const Icon = choice === 'mpv' ? BusFront : CarFront;
            const offered = rates.filter((rate) => rate.vehicle === choice);
            return <label className="airport-vehicle-option" key={choice}>
              <input type="radio" name="airport-vehicle" checked={vehicle === choice} onChange={() => chooseVehicle(choice)} />
              <Icon size={22} aria-hidden="true" />
              <span><strong>{AIRPORT_VEHICLES[choice]}</strong><small>{AIRPORT_VEHICLE_GUIDES[choice].fit}</small>
                {offered.map((rate) => <span className="airport-rate" key={rate.id}>
                  <strong>{rate.kind === 'reference' ? 'Giá tham khảo' : 'Giá theo bảng công bố'} {formatAirportRate(rate.amountVnd)}</strong>
                  <small>{rate.coverage}</small>
                  {rate.included.length > 0 && <small>Đã gồm {rate.included.join(', ')}</small>}
                  {rate.additional.length > 0 && <small>Có thể phát sinh {rate.additional.join(', ')}</small>}
                </span>)}
              </span>
            </label>;
          })}
          {errors.vehicle && <p className="airport-error">{errors.vehicle}</p>}
        </fieldset>
        {mismatch && <p className="airport-advice" role="status">Loại xe ưu tiên cần được kiểm tra thêm với số khách và hành lý này.</p>}
        <p className="airport-advice"><strong>{rates.length ? 'Giá cần xác nhận theo chuyến' : 'Nhận báo giá theo chuyến'}</strong>
          <span>Car Match sẽ gửi phương án, giá, các phí đã gồm và khoản có thể phát sinh để bạn xem trước khi chốt.</span></p>
        <button className="airport-primary" data-airport-primary type="submit">Tiếp tục để gửi yêu cầu</button>
      </fieldset>
    </form>}
    {step === 'contact' && <form onSubmit={send} noValidate>
      <fieldset className="airport-form-fields airport-step-fields" disabled={pending}>
        <legend className="sr-only">Thông tin liên hệ</legend>
        <div className="airport-form-actions">
          <button type="button" className="airport-text-button" onClick={() => move('trip')}>Sửa lịch trình</button>
          <button type="button" className="airport-text-button" onClick={() => move('options')}>Đổi phương án xe</button>
        </div>
        <TripSummary trip={trip} />
        <div className="airport-two airport-contact-grid">
          <Field name="phone" label="Số điện thoại" error={errors.phone}>
            {(props) => <input {...props} type="tel" autoComplete="tel" maxLength={32} required value={contact.phone}
              onChange={(event) => editContact('phone', event.target.value)} />}
          </Field>
          <Field name="channel" label="Nhận báo giá qua" error={errors.channel}>
            {(props) => <select {...props} value={contact.channel} onChange={(event) => editContact('channel', event.target.value as AirportContact['channel'])}>
              {Object.entries(channels).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
            </select>}
          </Field>
        </div>
        {contact.channel === 'email' && <Field name="email" label="Email nhận báo giá" error={errors.email}>
          {(props) => <input {...props} type="email" autoComplete="email" maxLength={254} required value={contact.email}
            onChange={(event) => editContact('email', event.target.value)} />}
        </Field>}
        <details className="airport-options">
          <summary>Tên và ghi chú (tùy chọn)</summary>
          <Field name="name" label="Tên người liên hệ" error={errors.name}>
            {(props) => <input {...props} autoComplete="name" maxLength={120} value={contact.name}
              onChange={(event) => editContact('name', event.target.value)} />}
          </Field>
          <Field name="notes" label="Ghi chú cho chuyến" error={errors.notes}>
            {(props) => <textarea {...props} rows={2} maxLength={1000} placeholder="Ví dụ có đồ cồng kềnh hoặc cần thêm điểm dừng" value={contact.notes}
              onChange={(event) => editContact('notes', event.target.value)} />}
          </Field>
        </details>
        <div hidden aria-hidden="true"><input ref={trap} tabIndex={-1} autoComplete="off" name="website" /></div>
        {failure && <div className="airport-failure" role="alert">
          <p>{failure}</p>
          <div className="airport-form-actions"><button className="airport-text-button" type="button" onClick={copyTrip}>Sao chép yêu cầu</button>
            <a href={zalo} target="_blank" rel="noopener" data-airport-placement="submit_error">Mở Zalo</a></div>
          {copyStatus && <p role="status">{copyStatus}</p>}
        </div>}
        <button className="airport-primary" data-airport-primary type="submit" disabled={pending}>{pending ? 'Đang gửi yêu cầu…' : 'Gửi yêu cầu báo giá'}</button>
        <p className="airport-statusline" role="status">{pending ? 'Đang chờ hệ thống tiếp nhận.' : 'Car Match sẽ gửi báo giá qua kênh bạn chọn.'}</p>
      </fieldset>
    </form>}
    {step === 'received' && <div className="airport-form-fields airport-step-fields" data-airport-receipt>
      {staging && <p className="airport-environment">Yêu cầu kiểm thử đã lưu trong CRM staging.</p>}
      <div className="airport-advice" role="status"><strong>Mã yêu cầu {requestId}</strong>
        <span>Car Match sẽ liên hệ qua {channels[contact.channel].toLocaleLowerCase('vi')} để trao đổi phương án và báo giá. Chuyến xe chưa được xác nhận.</span></div>
      {stagingLeadUrl && <a className="airport-secondary airport-crm-link" href={stagingLeadUrl} target="_blank" rel="noopener noreferrer">Mở yêu cầu trong CRM staging</a>}
      <div className="airport-form-actions">
        <button className="airport-text-button" type="button" onClick={() => void copyText(requestId, 'Đã sao chép mã yêu cầu.')}>Sao chép mã yêu cầu</button>
        <a className="airport-text-button" href={zalo} target="_blank" rel="noopener" data-airport-placement="receipt">Liên hệ qua Zalo</a>
      </div>
      {copyStatus && <p className="airport-hint" role="status">{copyStatus}</p>}
      <TripSummary trip={trip} />
    </div>}
  </section>;
}
