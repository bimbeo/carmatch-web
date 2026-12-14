import { useState, type FormEvent } from 'react';
import type { RentalSchedule } from '@/lib/rentalDuration';
import { compareTrips, driverWindow, englishDriverRequest } from '@/lib/dayTripComparison';
import { inputStyle, primaryStyle } from './ServiceQuote';
import { useDriverRequest } from './DriverQuote';

const label = 'block min-w-0 text-sm font-semibold text-slate-700';
const cash = (amount: number) => amount.toLocaleString('en-US') + ' VND';

export function TripBudget({
  rent,
  kmSurcharge,
}: {
  rent: { total: number; allowance: number | null };
  kmSurcharge: number;
}) {
  const [km, setKm] = useState('');
  const [expenses, setExpenses] = useState('');
  const [driver, setDriver] = useState('');
  const budget = compareTrips(rent, kmSurcharge, km, expenses, driver);
  return (
    <details className="rounded-xl border border-slate-200 p-3">
      <summary className="cursor-pointer py-1.5 text-sm font-bold text-teal-800">
        Compare total costs in VND
      </summary>
      <div className="mt-3 grid gap-3">
        <label className={label}>
          Total distance (km)
          <input
            className={inputStyle}
            type="number"
            inputMode="numeric"
            min="1"
            max="99999"
            placeholder="All driving days"
            value={km}
            onChange={(e) => setKm(e.target.value)}
          />
        </label>
        <label className={label}>
          Fuel or charging, parking and tolls (VND)
          <input
            className={inputStyle}
            type="number"
            inputMode="numeric"
            min="0"
            max="999999999"
            placeholder="Combined for all days"
            value={expenses}
            onChange={(e) => setExpenses(e.target.value)}
          />
        </label>
        <label className={label}>
          Your driver quote including extras (VND)
          <input
            className={inputStyle}
            type="number"
            inputMode="numeric"
            min="1"
            max="999999999"
            placeholder="Optional, for the same trips"
            value={driver}
            onChange={(e) => setDriver(e.target.value)}
          />
        </label>
        <output
          aria-live="polite"
          className="rounded-lg bg-teal-50 p-3 text-sm font-medium leading-6 text-teal-950"
        >
          {!budget ? (
            'Enter distance and running costs in whole numbers. Leave the driver quote blank until you have a total.'
          ) : (
            <>
              <strong className="block">
                Self-drive {budget.extra === null ? 'before mileage fees' : 'estimate'} ·{' '}
                {cash(budget.total)}
              </strong>
              {budget.extra === null ? (
                'Ask for the mileage terms before comparing totals.'
              ) : (
                <>
                  Includes {cash(budget.extra)} for excess distance.{' '}
                  {budget.difference === null ? (
                    'Enter a quote to compare.'
                  ) : budget.difference === 0 ? (
                    'The estimates match.'
                  ) : (
                    <strong>
                      {budget.difference > 0 ? 'Self-drive' : 'A private driver'} costs{' '}
                      {cash(Math.abs(budget.difference))} less.
                    </strong>
                  )}
                </>
              )}
            </>
          )}
        </output>
      </div>
    </details>
  );
}

export function DriverEnquiry({ range }: { range: RentalSchedule }) {
  const { status, error, setError, send } = useDriverRequest();
  const [invalid, setInvalid] = useState(false);
  const [requested, setRequested] = useState('');
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = englishDriverRequest(range, new FormData(event.currentTarget));
    setInvalid(!data);
    if (!data) return;
    setRequested(data.duration || '');
    void send(data);
  }
  if (status === 'sent')
    return (
      <div role="status" className="rounded-xl bg-teal-50 p-4 text-sm leading-6 text-teal-950">
        <strong>Driver quote requested</strong>
        <p>{requested}</p>
        <p>Car Match will call to check the route and fare. Your ride is not booked yet.</p>
      </div>
    );
  const when = driverWindow(range);
  return (
    <details className="rounded-xl border border-indigo-200 bg-indigo-50/40 px-4">
      <summary className="cursor-pointer py-4 font-bold text-[#121a39]">
        Request a private driver quote
      </summary>
      <form
        method="post"
        className="pb-4"
        onSubmit={submit}
        onChange={() => {
          setError('');
          setInvalid(false);
        }}
      >
        <p className="mb-3 text-sm leading-5" aria-live="polite">
          {when || 'Choose a future start and a later end time above.'}
        </p>
        <fieldset className="grid min-w-0 gap-3" disabled={status !== 'idle'}>
          <label className={label}>
            Pickup in Hanoi
            <input
              name="pickup"
              required
              maxLength={160}
              className={inputStyle}
              placeholder="Hotel name or meeting point"
            />
          </label>
          <label className={label}>
            Travel days, stops and waiting time
            <textarea
              name="stops"
              required
              maxLength={550}
              rows={4}
              className={inputStyle}
              placeholder="Day 1 · Hanoi to Trang An and back, 8am–6pm. Day 2 · Bat Trang and back, 9am–2pm."
            />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className={label}>
              Passengers
              <input
                name="passengers"
                type="number"
                inputMode="numeric"
                min="1"
                max="99"
                required
                defaultValue="2"
                className={inputStyle}
              />
            </label>
            <label className={label}>
              Large bags
              <input
                name="bags"
                type="number"
                inputMode="numeric"
                min="0"
                max="99"
                required
                defaultValue="0"
                className={inputStyle}
              />
            </label>
          </div>
          <label className={label}>
            Your name
            <input name="name" autoComplete="name" maxLength={120} required className={inputStyle} />
          </label>
          <label className={label}>
            Phone with country code
            <input
              name="phone"
              autoComplete="tel"
              type="tel"
              maxLength={32}
              placeholder="+84 …"
              required
              className={inputStyle}
            />
          </label>
          <p className="text-sm leading-5 text-slate-600">
            We’ll contact you about this itinerary. No payment is due. We’ll confirm a suitable vehicle
            separately from the self-drive option.
          </p>
          {invalid && (
            <p role="alert">Check your travel dates, stops and phone number, including the country code.</p>
          )}
          {error && (
            <p role="alert">We couldn’t confirm receipt. Retry with the same details or call us.</p>
          )}
          <button disabled={!when} className={primaryStyle} type="submit">
            {status === 'sending' ? 'Sending…' : 'Send driver request'}
          </button>
        </fieldset>
      </form>
    </details>
  );
}
