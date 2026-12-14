import { useEffect, useRef, useState, type FormEvent } from 'react';
import { ArrowRight, CheckCircle2, Luggage, Mail, Phone, PlaneLanding, PlaneTakeoff } from 'lucide-react';
import { AIRPORT_EN_PATH, AIRPORT_PATH, NINH_BINH_EN_PATH, airportLoadFromQuery, airportScheduleFromQuery, airportVehicleFit, validateAirportContact, validateAirportTrip,
  type AirportContact, type AirportLeg, type AirportTrip } from '@/data/airportTransfer.mjs';
import pages from '@/data/servicePages.json';
import { SITE_PHONE } from '@/data/siteContact';
import { useSEO } from '@/hooks/useSEO';
import { trackEvent } from '@/lib/analytics';
import { getAttributionSnapshot } from '@/lib/attribution';
import { inputStyle, panelStyle, primaryStyle, ServiceFAQ, useServiceQuote } from '../components/ServiceQuote';

const page = pages.english;
const phone = '+84 ' + SITE_PHONE.slice(1);
const tel = 'tel:' + phone.replace(/\s/g, '');
const photoSize = { width: 1200, height: 630, type: 'image/jpeg' };
const sizes = { five: '5-seat car', seven: '7-seat car', mpv: 'MPV' };
const loadFields = [
  ['passengers', 'Passengers', 1, 12], ['large_bags', 'Large bags', 0, 10],
  ['cabin_bags', 'Carry-ons', 0, 10], ['strollers', 'Strollers', 0, 3],
] as const;
const emptyLeg: AirportLeg = { direction: 'from_airport', address: '', date: '', time: '', flight_code: '', terminal: 'unknown' };

export function TransferQuote({ ninhBinh = false }: { ninhBinh?: boolean }) {
  const [area, setArea] = useState('Tam Coc');
  const quote = useServiceQuote();
  const [leg, setLeg] = useState(emptyLeg);
  const [load, setLoad] = useState({ passengers: 2, large_bags: 2, cabin_bags: 0, strollers: 0 });
  useEffect(() => {
    if (ninhBinh) {
      trackEvent('airport_landing_view');
      return;
    }
    const params = new URLSearchParams(window.location.search);
    const schedule = airportScheduleFromQuery(params);
    if (schedule?.area === 'Phố cổ' && schedule.direction === 'from_airport') {
      const { date, time, terminal } = schedule;
      setLeg({ ...emptyLeg, date, time, terminal, address: 'Old Quarter, Hoan Kiem' });
    }
    const preset = airportLoadFromQuery(params);
    if (preset) setLoad(preset);
  }, [ninhBinh]);
  const [contact, setContact] = useState<AirportContact>({ name: '', email: '', phone: '', channel: 'email', notes: '' });
  const [review, setReview] = useState(false);
  const [error, setError] = useState('');
  const started = useRef(false);
  const trap = useRef<HTMLInputElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const pickup = leg.direction === 'from_airport';
  const address = ninhBinh
    ? [leg.address.trim(), area === 'Ninh Binh' ? '' : area, 'Ninh Binh'].filter(Boolean).join(', ')
    : leg.address;
  const trip: AirportTrip = { ...load, direction: leg.direction, legs: [{ ...leg, address }], vehicle_preference: null };
  const fit = airportVehicleFit(trip)[0];
  function changeStep(next: boolean) {
    setReview(next);
    setError('');
    quote.reset();
    requestAnimationFrame(() => heading.current?.focus());
  }
  useEffect(() => {
    if (quote.reference) heading.current?.focus();
  }, [quote.reference]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const problems = validateAirportTrip(trip);
    if (Object.keys(problems).length) {
      setReview(false);
      setError(problems['address-0'] ? 'Check the address or meeting point.'
        : problems['flight-0'] ? 'Check the flight number, for example VN123.'
        : 'Choose a future date and time in Hanoi (UTC+7).');
      return;
    }
    if (!review) {
      trackEvent('airport_quote_step_view', { direction: leg.direction });
      changeStep(true);
      return;
    }
    const details = { ...contact, name: contact.name.trim(), email: contact.channel === 'email' ? contact.email.trim() : '' };
    const issues = validateAirportContact(details);
    if (!details.name) return setError('Enter your name.');
    if (issues.phone) return setError('Enter a Vietnamese phone number or include your country code, for example +65.');
    if (issues.email) return setError('Enter a valid email address to receive your quote.');
    setError('');
    void quote.send({ airport_transfer: {
      ...trip, ...details, consent: true, source_page: ninhBinh ? NINH_BINH_EN_PATH : AIRPORT_EN_PATH, notes: ('[English] ' + details.notes).trim(),
      attribution: { ...getAttributionSnapshot() }, website: trap.current?.value,
    } });
  }

  return <section className={ninhBinh ? '' : panelStyle} aria-labelledby="transfer-title">
    <div className="mb-5 flex items-center justify-between gap-2">
      <h2 ref={heading} id="transfer-title" tabIndex={-1} className="scroll-mt-6 text-xl font-bold outline-none">
        {quote.reference ? 'Request received' : review ? 'How can we reach you?' : ninhBinh ? 'Get a transfer quote' : 'Get a private car quote'}
      </h2>
      {!quote.reference && <span className="shrink-0 text-sm font-semibold text-slate-500">{review ? '2' : '1'} / 2</span>}
    </div>
    {quote.reference ? <div role="status" className="space-y-4">
      <CheckCircle2 className="text-emerald-600" />
      <p>Reference <strong className="break-all">{quote.reference}</strong></p>
      <p>We’ll contact you in English by {contact.channel} to confirm the fare and meeting point. Your ride is not booked yet.</p>
      <button className={primaryStyle} onClick={() => {
        started.current = false;
        setLeg({ ...emptyLeg, address: leg.address, direction: pickup ? 'to_airport' : 'from_airport' });
        setContact({ ...contact, notes: '' });
        changeStep(false);
      }}>Request the return ride <ArrowRight size={18} /></button>
    </div> : <form method="post" noValidate onSubmit={handleSubmit} onChange={() => {
      if (started.current) return;
      started.current = true;
      trackEvent('airport_form_start', { direction: leg.direction });
    }}>
      <input ref={trap} type="text" name="website" hidden tabIndex={-1} autoComplete="off" />
      <fieldset disabled={!quote.ready || quote.pending} className="min-w-0 space-y-4 text-sm font-semibold">
        {!review ? <>
          <div className="flex gap-1 rounded-2xl bg-slate-100 p-1" role="group" aria-label="Direction">
            {(['from_airport', 'to_airport'] as const).map(direction => <button type="button" key={direction}
              aria-pressed={leg.direction === direction}
              className="flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-xl p-1 font-bold max-[365px]:text-sm max-[365px]:[&_svg]:hidden aria-pressed:bg-white aria-pressed:shadow-sm"
              onClick={() => {
                if (direction === leg.direction) return;
                setLeg({ ...emptyLeg, direction, address: leg.address });
                setError('');
                trackEvent('airport_direction_select', { direction });
              }}>{direction === 'from_airport' ? <><PlaneLanding size={16} />{ninhBinh ? 'From airport' : 'Airport pickup'}</> : <><PlaneTakeoff size={16} />To airport</>}</button>)}
          </div>
          {ninhBinh && <label className="block">{pickup ? 'Drop-off area' : 'Pickup area'}
            <select className={inputStyle} value={area} onChange={e => {
              setArea(e.target.value);
              setLeg({ ...leg, address: '' });
            }}>
              <option>Tam Coc</option><option>Trang An</option><option value="Ninh Binh">Ninh Binh city or nearby</option>
            </select>
          </label>}
          <label className="block">{ninhBinh ? 'Hotel or meeting point (optional)' : pickup ? 'Drop-off in Hanoi' : 'Pickup in Hanoi'}
            <input required={!ninhBinh} maxLength={ninhBinh ? 260 : 300} className={inputStyle} placeholder={ninhBinh ? 'Hotel name, boat pier or street' : 'Hotel name, street or area'} value={leg.address}
              onChange={e => setLeg({ ...leg, address: e.target.value })} />
          </label>
          <div className="grid grid-cols-1 gap-3 min-[390px]:grid-cols-2">
            <label className="min-w-0">{pickup ? 'Arrival date' : 'Pickup date'}
              <input className={inputStyle} required type="date" value={leg.date} onChange={e => setLeg({ ...leg, date: e.target.value })} />
            </label>
            <label className="min-w-0">{pickup ? 'Arrival time' : 'Pickup time'}
              <input className={inputStyle} required type="time" value={leg.time} onChange={e => setLeg({ ...leg, time: e.target.value })} />
            </label>
          </div>
          <p className="text-xs font-medium text-slate-600">Hanoi time (UTC+7) · {pickup ? 'Use the arrival on your ticket.' : 'Use the time you want to leave.'}</p>
          <div className="grid grid-cols-2 items-end gap-3">
            <label className="min-w-0">Terminal
              <select className={inputStyle} value={leg.terminal} onChange={e => setLeg({ ...leg, terminal: e.target.value as AirportLeg['terminal'] })}>
                <option value="unknown">Not sure</option><option value="T1">T1</option><option value="T2">T2</option>
              </select>
            </label>
            <label className="min-w-0">Flight (optional)
              <input className={inputStyle} placeholder="VN123" maxLength={16} value={leg.flight_code}
                onChange={e => setLeg({ ...leg, flight_code: e.target.value.toUpperCase().trimStart() })} />
            </label>
          </div>
          <p className="text-xs font-medium text-slate-600">T1 · Domestic flights &nbsp; T2 · International flights</p>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {loadFields.map(([field, label, min, max]) => <label key={field} className="min-w-0">{label}
              <select className={inputStyle} value={load[field]} onChange={e => setLoad({ ...load, [field]: Number(e.target.value) })}>
                {Array.from({ length: max - min + 1 }, (_, i) => <option key={i}>{min + i}</option>)}
              </select>
            </label>)}
          </div>
          <div aria-live="polite" className="flex gap-3 rounded-xl bg-teal-50 p-3 font-medium text-teal-900">
            <Luggage className="size-5 shrink-0" /><span>{fit ? <>We suggest {fit === 'mpv' ? 'an' : 'a'} <strong>{sizes[fit]}</strong>. We’ll check luggage space.</> : 'We’ll check larger vehicles or a second car for your group.'}</span>
          </div>
        </> : <>
          <div className="rounded-xl bg-slate-50 p-4 leading-6">
            <p className="break-words">{pickup ? 'Noi Bai → ' + address : address + ' → Noi Bai'}</p>
            <p>{leg.date} · {leg.time} (UTC+7) {leg.terminal !== 'unknown' && '· ' + leg.terminal} {leg.flight_code}</p>
            <p className="font-normal">Passengers {load.passengers} · Large bags {load.large_bags} · Carry-ons {load.cabin_bags} · Strollers {load.strollers}</p>
            <button type="button" className="mt-2 underline" onClick={() => changeStep(false)}>Edit trip</button>
          </div>
          <label className="block">Your name<input className={inputStyle} required autoComplete="name" maxLength={120} value={contact.name} onChange={e => setContact({ ...contact, name: e.target.value })} /></label>
          <label className="block">Phone with country code<input className={inputStyle} required autoComplete="tel" type="tel" maxLength={32} placeholder="+84 …" value={contact.phone} onChange={e => setContact({ ...contact, phone: e.target.value })} /></label>
          <label className="block">Receive quote by
            <select className={inputStyle} value={contact.channel} onChange={e => setContact({ ...contact, channel: e.target.value as AirportContact['channel'] })}>
              <option value="email">Email</option><option value="phone">Phone call</option>
            </select>
          </label>
          {contact.channel === 'email' && <label className="block">Email address<input className={inputStyle} required type="email" autoComplete="email" maxLength={254} value={contact.email} onChange={e => setContact({ ...contact, email: e.target.value })} /></label>}
          <label className="block">Notes (optional)<textarea rows={2} className={inputStyle} maxLength={960} placeholder={ninhBinh ? (pickup ? 'Waiting at Trang An, next stop, child seat request' : 'Flight departure, extra stops or child seat request') : 'Oversized bags, child seats or extra stops'} value={contact.notes} onChange={e => setContact({ ...contact, notes: e.target.value })} /></label>
          <p className="font-normal text-slate-600">By sending this request you agree to be contacted about your ride. No payment or booking yet.</p>
        </>}
        {(error || quote.failed) && <p role="alert" className="text-red-700">{error || 'We couldn’t verify receipt. Try again with the same details or call us.'}</p>}
        <button type="submit" className={primaryStyle}>{quote.pending ? 'Sending…' : review ? 'Request a quote' : 'Continue to contact details'} <ArrowRight size={18} /></button>
      </fieldset>
    </form>}
    <noscript>Enable JavaScript for the form, or call <a href={tel}>{phone}</a>.</noscript>
  </section>;
}

export default function HanoiAirportTransfer() {
  const [noIndex] = useState(() => typeof document !== 'undefined' && !!document.querySelector('meta[name="robots"][content^="noindex"]'));
  useSEO({ title: page.title, description: page.description, canonical: 'https://www.carmatch.vn' + page.path,
    ogImage: 'https://www.carmatch.vn/airport/noi-bai-t2-social.jpg', ogImageAlt: 'Noi Bai International Airport Terminal 2 at night', ogImageSize: photoSize, noIndex });
  useEffect(() => { trackEvent('airport_landing_view'); }, []);

  return <div lang="en" className="min-h-screen bg-slate-50 text-[#121a39]">
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-7">
        <a href="/" aria-label="Car Match home (Vietnamese)"><img className="w-36" src="/brand/carmatch-lockup-navy.png" alt="Car Match" /></a>
        <a href={AIRPORT_PATH} hrefLang="vi" lang="vi" className="rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold">Tiếng Việt</a>
      </div>
    </header>
    <main className="mx-auto max-w-6xl px-4 sm:px-7">
      <div className="grid items-start gap-6 pt-7 lg:grid-cols-2 lg:gap-14 lg:pt-14">
        <div className="lg:pt-5">
          <p className="text-xs font-bold uppercase tracking-widest text-teal-700">Noi Bai (HAN) ↔ Hanoi</p>
          <h1 className="mt-3 text-4xl font-extrabold tracking-tight sm:text-6xl">{page.heading}</h1>
          <p className="mt-4 max-w-md leading-7 text-slate-700">Request a private car with a driver between the airport and your hotel. Get a quote in English by email or phone before you book.</p>
          <div className="mt-4 flex flex-wrap gap-x-5 gap-y-3 text-sm font-bold">
            <a href={tel} className="inline-flex items-center gap-2" onClick={() => trackEvent('airport_call_click')}><Phone size={16}/>{phone}</a>
            <a href="mailto:info@carmatch.vn" className="inline-flex items-center gap-2"><Mail size={16}/>Email us</a>
          </div>
          <figure className="mt-8 hidden lg:block">
            <img src="/airport/noi-bai-t2.webp" width={768} height={318} className="w-full rounded-2xl" alt="Noi Bai International Airport Terminal 2 at night" />
            <figcaption className="mt-2 text-xs text-slate-500">Terminal 2 · <a className="underline" href="https://commons.wikimedia.org/wiki/File:Noi_Bai_International_Airport_Terminal_2_Night_View.JPG">Christakis Mina</a> · <a className="underline" href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a> · cropped</figcaption>
          </figure>
        </div>
        <TransferQuote />
      </div>
      <section className="mt-8 grid gap-4 rounded-2xl bg-[#121a39] p-6 text-white sm:grid-cols-3">
        <h2 className="text-lg font-bold">Which terminal?<br/><a className="text-sm font-medium text-teal-200 underline" href="https://noibaiairport.vn/en/transportation?tab=between-terminal">Noi Bai terminal guide</a></h2>
        <p><strong>T1 · Domestic</strong><br/>Flights within Vietnam</p>
        <p><strong>T2 · International</strong><br/>Flights to or from other countries</p>
      </section>
      <nav aria-label="Hanoi guides" className="mt-6 flex flex-wrap gap-x-6 gap-y-3 font-semibold text-teal-800 underline underline-offset-4">
        <a href="/en/guides/noi-bai-airport-to-old-quarter">Old Quarter by bus, taxi or private car</a>
        <a href={NINH_BINH_EN_PATH}>Direct transfer to Ninh Binh</a>
        <a href="/en/guides/hanoi-car-rental-with-or-without-driver">Self-drive or private driver?</a>
        <a href="/en/monthly-car-rental-hanoi">Monthly car rental</a>
        <a href="/en/guides/self-drive-car-rental-hanoi-requirements">Self-drive documents</a>
      </nav>
      <ServiceFAQ title="Before you book" items={page.faq} />
    </main>
  </div>;
}
