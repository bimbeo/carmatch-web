import { useEffect, useState, type FormEvent } from 'react';
import { ArrowRight, Luggage, Check } from 'lucide-react';
import { airportVehicleFit, normalizeAirportPhone, AIRPORT_LOAD_FIELDS } from '@/data/airportTransfer.mjs';
import { MONTHLY_VAT_LABEL, RENTAL_MONTH_OPTIONS } from '@/data/monthlyTerms.mjs';
import { useVehicles } from '@/hooks/useVehicles';
import {
  airportQuoteUrl,
  dailyEstimate,
  monthlyEnquiry,
  monthlyEstimate,
  type AirportPlan,
} from '@/lib/internationalRental';
import { loadHolidayRules, type HolidayPricingRule } from '@/lib/rentalPricing';
import { monthlyToday, shiftDay } from '@/lib/monthlyGuide';
import { trackEvent } from '@/lib/analytics';
import { inputStyle, primaryStyle, useServiceQuote } from './ServiceQuote';
import { DriverEnquiry, TripBudget } from './CompareDriver';

const field = 'block min-w-0 text-sm font-semibold text-slate-700';
const pair = 'grid grid-cols-2 gap-3';
const datePair = 'grid grid-cols-1 min-[390px]:grid-cols-2 gap-3';
const note = 'text-sm font-normal leading-5 text-slate-600';
const hint = 'rounded-xl bg-teal-50 p-3 text-sm font-medium leading-6 text-teal-950';
const money = (n: number) => n.toLocaleString('en-US') + ' VND';
const time = (h: number) => String(h).padStart(2, '0') + ':00';
const hours = Array.from({ length: 16 }, (_, i) => i + 7);
const labels = {
  passengers: 'Passengers',
  large_bags: 'Large bags',
  cabin_bags: 'Carry-ons',
  strollers: 'Strollers',
};
const size = { five: '5-seat car', seven: '7-seat car', mpv: 'larger MPV' };

export function OldQuarterPickup() {
  const [trip, update] = useState<AirportPlan>({
    date: '',
    time: '',
    terminal: 'unknown',
    passengers: 2,
    large_bags: 2,
    cabin_bags: 0,
    strollers: 0,
  });
  const [error, setError] = useState(false);
  const fit = airportVehicleFit(trip)[0];
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const url = airportQuoteUrl(trip);
    if (!url) return setError(true);
    trackEvent('old_quarter_quote_continue');
    window.location.assign(url);
  }
  return (
    <form
      onSubmit={submit}
      method="post"
      aria-label="Old Quarter private ride"
      onChange={() => setError(false)}
      className="space-y-4"
    >
      <h2 className="text-xl font-bold">Plan your Old Quarter pickup</h2>
      <p className={note}>Enter the arrival printed on your ticket in Hanoi time (UTC+7).</p>
      <div className={datePair}>
        <label className={field}>
          Arrival date
          <input
            type="date"
            required
            className={inputStyle}
            min={monthlyToday()}
            value={trip.date}
            onChange={(e) => update({ ...trip, date: e.target.value })}
          />
        </label>
        <label className={field}>
          Arrival time
          <input
            type="time"
            required
            className={inputStyle}
            value={trip.time}
            onChange={(e) => update({ ...trip, time: e.target.value })}
          />
        </label>
      </div>
      <label className={field}>
        Terminal
        <select
          className={inputStyle}
          value={trip.terminal}
          onChange={(e) => update({ ...trip, terminal: e.target.value as AirportPlan['terminal'] })}
        >
          <option value="unknown">Not sure yet</option>
          <option value="T1">T1 · Domestic</option>
          <option value="T2">T2 · International</option>
        </select>
      </label>
      <div className={pair}>
        {AIRPORT_LOAD_FIELDS.map(([key, , min, max]) => (
          <label key={key} className={field}>
            {labels[key]}
            <select
              className={inputStyle}
              value={trip[key]}
              onChange={(e) => update({ ...trip, [key]: Number(e.target.value) })}
            >
              {Array.from({ length: max - min + 1 }, (_, i) => (
                <option key={i}>{min + i}</option>
              ))}
            </select>
          </label>
        ))}
      </div>
      <p className={hint + ' flex gap-2'} aria-live="polite">
        <Luggage size={19} className="mt-0.5 shrink-0" />
        {fit
          ? 'Start with a ' + size[fit] + '. We’ll confirm boot space and the fare.'
          : 'Ask about a larger vehicle or two cars for this group.'}
      </p>
      {error && (
        <p role="alert" className="text-sm text-red-800">
          Choose a future arrival date and time in Hanoi.
        </p>
      )}
      <button className={primaryStyle}>
        Get a private car quote <ArrowRight size={17} />
      </button>
      <p className={note}>
        Add your hotel and flight number on the next screen. Your ride is confirmed only after you agree on
        the fare and meeting point.
      </p>
    </form>
  );
}

function VehicleSelect({
  cars,
  value,
  onChange,
}: {
  cars: { id: string; name: string; seats: number }[];
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className={field}>
      Car
      <select required className={inputStyle} value={value} onChange={(e) => onChange(e.target.value)}>
        {!cars.some((c) => c.id === value) && <option value="">Choose another car</option>}
        {cars.map((c) => (
          <option key={c.id} value={c.id}>
            {c.name.replace(/Vinfast/i, 'VinFast')} · {c.seats} seats
          </option>
        ))}
      </select>
    </label>
  );
}

function NoCars({ loading }: { loading: boolean }) {
  return (
    <p role="status">
      {loading ? (
        'Loading car options…'
      ) : (
        <>
          Rates are unavailable.{' '}
          <a className="underline" href="mailto:info@carmatch.vn">
            Email us for a quote
          </a>
          .
        </>
      )}
    </p>
  );
}

export function MonthlyQuote({ path }: { path: string }) {
  const { cars, loading } = useVehicles();
  const options = cars
    .filter((c) => c.available && Number(c.priceMonth) > 0)
    .sort((a, b) => Number(a.priceMonth) - Number(b.priceMonth));
  const [id, setId] = useState<string>();
  const [start, setStart] = useState('');
  const [months, setMonths] = useState(1);
  const [contact, setContact] = useState(false);
  const [error, setError] = useState('');
  const quote = useServiceQuote();
  const today = monthlyToday();
  const selected = id ?? options[0]?.id;
  const car = options.find((c) => c.id === selected);
  const budget = car && monthlyEstimate(car, months);
  const end = start && start >= today && shiftDay(start, 30 * months - 1);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!car || !end || !budget || quote.pending) return;
    if (!contact) {
      setContact(true);
      return;
    }
    const fields = new FormData(event.currentTarget);
    const get = (name: string) => String(fields.get(name) ?? '').trim();
    const name = get('name'),
      phone = normalizeAirportPhone(get('phone')),
      email = get('email');
    if (!name || !phone || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return setError(
        'Enter your name, email and a Vietnamese phone number or a number with its country code.',
      );
    }
    const payload = monthlyEnquiry(car, months, start, path, { name, phone, email, area: get('area') });
    if (!payload) return setError('Check the car and start date.');
    setError('');
    void quote.send(payload);
  }

  if (quote.reference)
    return (
      <div role="status" className="space-y-3" tabIndex={-1} ref={(node) => node?.focus()}>
        <Check className="text-teal-700" />
        <h2 className="text-xl font-bold">Request received</h2>
        <p>
          Reference <strong>{quote.reference}</strong>
        </p>
        <p>
          Car Match will contact you in English to review your documents before quoting. Your car has not
          been reserved.
        </p>
      </div>
    );
  if (!options.length) return <NoCars loading={loading} />;
  return (
    <form method="post" onSubmit={submit} onChange={() => setError('')}>
      <fieldset className="min-w-0 space-y-4" disabled={!quote.ready || quote.pending}>
        <h2 className="text-xl font-bold">Monthly rental estimate</h2>
        <VehicleSelect cars={options} value={selected || ''} onChange={setId} />
        <div className={datePair}>
          <label className={field}>
            Start date
            <input
              type="date"
              required
              min={today}
              max="2099-12-31"
              className={inputStyle}
              value={start}
              onChange={(e) => setStart(e.target.value)}
            />
          </label>
          <label className={field}>
            Rental term
            <select
              value={months}
              className={inputStyle}
              onChange={(e) => setMonths(Number(e.target.value))}
            >
              {RENTAL_MONTH_OPTIONS.map((m) => (
                <option key={m} value={m}>
                  {30 * m} days
                </option>
              ))}
            </select>
          </label>
        </div>
        {budget && (
          <div aria-live="polite" className="space-y-2 rounded-2xl bg-slate-50 p-4 text-sm tabular-nums">
            {end && (
              <p className="font-bold text-teal-800">
                {start} to {end} · {months * 30} days
              </p>
            )}
            <p className="flex flex-wrap justify-between gap-1">
              Rent per 30 days <strong>{money(budget.perPeriod)}</strong>
            </p>
            <p className="flex flex-wrap justify-between gap-1">
              Estimated VAT ({MONTHLY_VAT_LABEL}) <strong>{money(budget.vat)}</strong>
            </p>
            <p className="flex flex-wrap justify-between gap-1 border-t border-slate-200 pt-3 font-bold">
              Per payment with VAT <span>{money(budget.perPeriod + budget.vat)}</span>
            </p>
            {months > 1 && (
              <p className="flex flex-wrap justify-between gap-1">
                All {months} payments <strong>{money(budget.termWithVat)}</strong>
              </p>
            )}
            <p className="flex flex-wrap justify-between gap-1">
              Security deposit{' '}
              <strong className="ml-auto">{budget.deposit ? money(budget.deposit) : 'On review'}</strong>
            </p>
          </div>
        )}
        <p className={note}>
          The deposit is separate from rent. Your rate includes 4,000 km per 30 days. Confirm VAT, delivery
          and extra mileage charges in your quote.
        </p>
        {contact && (
          <>
            <p className={hint}>
              We’ll reply in English by email. Please keep document numbers and scans out of this form.
            </p>
            <label className={field}>
              Full name
              <input
                name="name"
                autoFocus
                autoComplete="name"
                required
                maxLength={120}
                className={inputStyle}
              />
            </label>
            <label className={field}>
              Email
              <input
                name="email"
                type="email"
                autoComplete="email"
                required
                maxLength={180}
                className={inputStyle}
              />
            </label>
            <label className={field}>
              Phone with country code
              <input
                name="phone"
                type="tel"
                autoComplete="tel"
                required
                maxLength={32}
                className={inputStyle}
                placeholder="+84 …"
              />
            </label>
            <label className={field}>
              Hanoi pickup area (optional)
              <input name="area" maxLength={80} className={inputStyle} placeholder="e.g. Tay Ho" />
            </label>
            <label className="flex gap-2 text-sm leading-6">
              <input className="size-5 shrink-0" type="checkbox" required />
              Car Match may contact me about this request.
            </label>
          </>
        )}
        {(error || quote.failed) && (
          <p role="alert" className="text-sm text-red-800">
            {error || 'We could not confirm receipt. Try again or call us to check.'}
          </p>
        )}
        <button className={primaryStyle} disabled={!budget || !!(start && !end)}>
          {quote.pending ? 'Sending…' : contact ? 'Send my request' : 'Request a quote in English'}{' '}
          <ArrowRight size={16} />
        </button>
        <p className={note}>No payment now. Dates and rates are subject to review.</p>
      </fieldset>
    </form>
  );
}

export function DailyQuote({ compare = false }: { compare?: boolean }) {
  const { cars, loading } = useVehicles();
  const options = cars.filter((c) => c.available && c.price > 0);
  const [id, setId] = useState<string>();
  const [rules, setRules] = useState<HolidayPricingRule[] | null>(null);
  const [failed, setFailed] = useState(false);
  const today = monthlyToday();
  const tomorrow = shiftDay(today, 1);
  const [range, setRange] = useState({
    pickupDate: tomorrow,
    returnDate: compare ? shiftDay(tomorrow, 1) : tomorrow,
    pickupHour: 8,
    returnHour: 20,
  });
  useEffect(() => {
    let live = true;
    loadHolidayRules()
      .then((rows) => {
        if (live) setRules(rows);
      })
      .catch(() => {
        if (live) setFailed(true);
      });
    return () => {
      live = false;
    };
  }, []);
  const selected = id ?? options[0]?.id;
  const car = options.find((c) => c.id === selected);
  const result = car && dailyEstimate(car, range, rules);
  const cost = result?.cost;
  const restricted = result?.policy && !result.policy.allowed;
  if (!compare && !options.length) return <NoCars loading={loading} />;
  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold">{compare ? 'Compare your dates' : 'Check a self-drive rate'}</h2>
      <p className={note}>
        {compare
          ? 'Choose the full rental period in Hanoi time. For a driver, list the individual trips below.'
          : 'Hanoi time · Collect and return at Times City. You can change the location on the car page.'}
      </p>
      {options.length > 0 && <VehicleSelect cars={options} value={selected || ''} onChange={setId} />}
      {(['pickup', 'return'] as const).map((part, i) => {
        const day = i ? 'returnDate' : 'pickupDate';
        const hour = i ? 'returnHour' : 'pickupHour';
        const label = i ? 'Return' : 'Pickup';
        return (
          <div
            className="grid grid-cols-1 min-[370px]:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] gap-3"
            key={part}
          >
            <label className={field}>
              {label} date
              <input
                type="date"
                className={inputStyle}
                min={i ? range.pickupDate : today}
                value={range[day]}
                onChange={(e) => {
                  const v = e.target.value;
                  setRange({
                    ...range,
                    [day]: v,
                    ...(!i && (range.returnDate < v || range.returnDate === range.pickupDate)
                      ? { returnDate: compare && v ? shiftDay(v, 1) : v }
                      : {}),
                  });
                }}
              />
            </label>
            <label className={field}>
              {label} time
              <select
                className={inputStyle}
                value={range[hour]}
                onChange={(e) => setRange({ ...range, [hour]: Number(e.target.value) })}
              >
                {hours.map((h) => (
                  <option key={h} value={h}>
                    {time(h)}
                  </option>
                ))}
              </select>
            </label>
          </div>
        );
      })}
      <div aria-live="polite" className={hint}>
        {!options.length ? (
          <NoCars loading={loading} />
        ) : !result ? (
          'Select a car and a future pickup. Allow at least four hours for a same-day rental.'
        ) : restricted ? (
          'These dates require a holiday package. Choose another date or one of the available packages.'
        ) : cost ? (
          <>
            <p>{compare ? 'Self-drive rent · Times City pickup' : 'Estimated rent'}</p>
            <p className="mt-1 text-2xl font-bold">{money(cost.total)}</p>
            {cost.holiday > 0 && <p>Includes {money(cost.holiday)} in holiday adjustments.</p>}
            {compare && (
              <p>
                {cost.allowance !== null ? cost.allowance.toLocaleString('en-US') + ' km included. ' : ''}
                Fuel, parking and tolls are separate.
              </p>
            )}
          </>
        ) : failed ? (
          'Check rates and availability on the car page.'
        ) : (
          'Checking your dates…'
        )}
      </div>
      {restricted && (
        <div className="flex flex-wrap gap-2">
          {result.policy?.windows
            .filter((w) => w.pickup_date >= today)
            .map((w) => (
              <button
                key={w.pickup_date + w.return_date}
                className="min-h-11 rounded-xl border px-3 text-sm"
                onClick={() =>
                  setRange({
                    pickupDate: w.pickup_date,
                    returnDate: w.return_date,
                    pickupHour: 8,
                    returnHour: 20,
                  })
                }
              >
                {w.pickup_date} – {w.return_date}
              </button>
            ))}
        </div>
      )}
      {compare && car && cost && <TripBudget rent={cost} kmSurcharge={car.kmSurcharge} />}
      {result && !restricted && (
        <a
          className={primaryStyle}
          href={result.href}
          onClick={() => trackEvent('english_daily_booking_click')}
        >
          {compare ? 'Check self-drive availability' : 'Check availability'} <ArrowRight size={16} />
        </a>
      )}
      {compare && <DriverEnquiry range={range} />}
      <p className={note}>
        {compare ? 'Self-drive booking continues in Vietnamese.' : 'Booking continues in Vietnamese.'} For
        English help,{' '}
        <a
          className="font-semibold underline"
          href="mailto:info@carmatch.vn?subject=Self-drive%20document%20review"
        >
          ask for a document review
        </a>{' '}
        before paying.
      </p>
    </div>
  );
}
