import { useState, type ReactNode } from 'react';
import { ArrowRight, CalendarDays, Check, Mail, Phone } from 'lucide-react';
import pages from '@/data/internationalPages.json';
import { TransferQuote } from './HanoiAirportTransfer';
import { AIRPORT_EN_PATH, NINH_BINH_EN_PATH } from '@/data/airportTransfer.mjs';
import { SITE_PHONE } from '@/data/siteContact';
import { useSEO } from '@/hooks/useSEO';
import { ServiceFAQ, panelStyle } from '../components/ServiceQuote';
import { DailyQuote, MonthlyQuote, OldQuarterPickup } from '../components/EnglishQuoteTools';

type Page = (typeof pages)[number];
const link =
  'font-semibold text-teal-800 underline decoration-teal-600/40 underline-offset-4 hover:decoration-current';
const phone = '+84 ' + SITE_PHONE.slice(1);
const airport = 'https://noibaiairport.vn/en/transportation';
const vietnamLaw =
  'https://congbaocdn.chinhphu.vn/180507251028987904/2026/4/9/469185-1775546423_v1_1775697063_signed.pdf#page=47';

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-3 text-base leading-7 text-slate-700">
      <h2 className="text-2xl font-bold leading-tight tracking-tight text-[#121a39]">{title}</h2>
      {children}
    </section>
  );
}

function Options({ rows }: { rows: [string, ReactNode][] }) {
  return (
    <dl className="divide-y divide-slate-200 border-y border-slate-200">
      {rows.map(([name, copy]) => (
        <div key={name} className="grid gap-1 py-4 sm:grid-cols-[9rem_1fr] sm:gap-4">
          <dt className="font-bold text-[#121a39]">{name}</dt>
          <dd>{copy}</dd>
        </div>
      ))}
    </dl>
  );
}

function AirportGuide() {
  return (
    <>
      <Section title="Which ride makes sense for your hotel?">
        <Options
          rows={[
            [
              'Private car',
              <>
                A good fit for a late flight or a family with several bags. Give the{' '}
                <a className={link} href={AIRPORT_EN_PATH}>
                  transfer team
                </a>{' '}
                your hotel address, flight number and bag count. Agree on the total fare, waiting time and
                any night charge before you book.
              </>,
            ],
            [
              'Airport taxi',
              <>
                Useful when you are already at arrivals and have no confirmed ride. Use the{' '}
                <a className={link} href={airport}>
                  designated taxi area
                </a>{' '}
                at your terminal. Check how the fare is calculated and whether the airport fee is included.
              </>,
            ],
            [
              'Bus 86',
              <>
                An option for light luggage if the service is running when you leave arrivals. The route
                goes to Hanoi Railway Station. Use the{' '}
                <a
                  className={link}
                  href="https://noibaiairport.vn/en/airport-transportation/to-from-airport/bus"
                >
                  airport bus planner
                </a>{' '}
                to compare nearby stops with your hotel address before riding to the last stop.
              </>,
            ],
          ]}
        />
        <p>
          The{' '}
          <a className={link} href={airport}>
            airport’s transport page
          </a>{' '}
          lists bus 86 at 50,000 VND per trip with operating hours of 06:40–22:15. Two tickets cost 100,000
          VND before any onward ride. Check departures from your terminal on the day.
        </p>
      </Section>
      <Section title="Landing at 21:55 or just after midnight?">
        <p>
          At 21:55, only 20 minutes remain until the end of the published bus hours. You may still have
          immigration and baggage collection ahead of you. Plan a taxi or arrange a pickup before flying.
        </p>
        <p>
          For a flight leaving on Friday and landing at 00:30 on Saturday, select Saturday at 00:30. If a
          delay changes the date, send the updated flight details to your confirmed driver or booking
          contact.
        </p>
      </Section>
      <Section title="From arrivals to your hotel door">
        <p>
          Check the terminal on your itinerary. T1 handles domestic flights and T2 handles international
          flights. Use the{' '}
          <a className={link} href="https://noibaiairport.vn/en/map">
            terminal map
          </a>{' '}
          to locate the exit, then agree on a pillar or door number with the driver.
        </p>
        <p>
          For a hotel in a narrow lane in Hoan Kiem, ask reception for the closest car access point. Save
          the hotel name, street number and that meeting point offline. A pin for “Old Quarter” alone covers
          too large an area.
        </p>
      </Section>
    </>
  );
}

function LongStay() {
  return (
    <>
      <Section title="What does a month cover?">
        <p>
          For long-term car rental in Hanoi, we calculate rent in 30-day periods. A hire starting on 1
          February 2027 runs through 2 March for a full 30 days. Confirm the handover times and the cost of
          any additional days in writing.
        </p>
        <Options
          rows={[
            [
              'Rent',
              'Choose a car to see the base rent, estimated VAT and each payment. For a longer stay, compare the total for several periods. You pay monthly.',
            ],
            [
              'Distance',
              'Each car includes 4,000 km per period. If you expect to drive 4,400 km, ask for the quoted rate on the extra 400 km. Confirm how the next period resets.',
            ],
            [
              'Deposit',
              'Keep the security deposit separate from rent in your budget. Ask what can be deducted, when the balance is returned and how tolls will be reconciled.',
            ],
          ]}
        />
      </Section>
      <Section title="Choose a car around your weekly routine">
        <p>
          For a regular city commute, compare a compact Fadil with an electric VF 3. Check the parking space
          and where you can charge near your home. For a family trip, compare the Xpander with the rear
          seats in use and ask for boot measurements with your luggage.
        </p>
        <p>
          For a short assignment, check the{' '}
          <a className={link} href="/en/guides/self-drive-car-rental-hanoi-requirements#plan">
            daily rental estimate
          </a>{' '}
          for your actual dates. Include any extra mileage and delivery in both options.
        </p>
      </Section>
      <Section title="How to request an English quote">
        <p>
          Start with the date, length of stay, car and pickup area. Have your passport, proof of residence
          and licence ready for the review. If using a foreign licence, also prepare the appropriate IDP.
          See the{' '}
          <a className={link} href="/en/guides/self-drive-car-rental-hanoi-requirements">
            driving document checklist
          </a>
          .
        </p>
        <p>
          If your employer is paying, ask for a company invoice or sample contract when you email us. Check
          who will sign, which drivers will be covered and what happens if your assignment ends early.
        </p>
        <a href="/thue-xe-thang" hrefLang="vi" className={link}>
          Full monthly rental table in Vietnamese
        </a>
      </Section>
    </>
  );
}

function LicenceGuide() {
  return (
    <>
      <Section title="Which licence will you use?">
        <Options
          rows={[
            [
              'Vietnamese licence',
              'Check the vehicle class, validity and any restrictions against the car you want. Bring the licence and your identity and residence documents for the rental review.',
            ],
            [
              'Foreign licence',
              'Car Match requires your national licence and a suitable IDP together. Check that the names match, both documents cover your rental dates and the category covers the car.',
            ],
            [
              'IDP only',
              'You will need the matching national licence. A photo, translation or online card labelled “international” is not enough for Car Match to approve a rental.',
            ],
          ]}
        />
      </Section>
      <Section title="How does Vietnam recognise foreign licences?">
        <p>
          Under the 1968 Vienna Convention route, drivers must carry the valid IDP issued by a contracting
          state together with the corresponding national licence. Both must cover the vehicle being driven.
        </p>
        <p>
          Vietnamese law also provides for recognition under certain international agreements. If your
          permit says “1949”, or you believe a separate agreement applies, verify your position with the
          Vietnamese authorities before driving. Car Match still requires a suitable IDP when you apply with
          a foreign licence.
        </p>
        <p className="text-sm">
          Checked 13 December 2026 against{' '}
          <a href={vietnamLaw} className={link}>
            Article 57(6) and (8) of the Law on Road Traffic Order and Safety
          </a>{' '}
          (Vietnamese PDF) and the{' '}
          <a href="https://chinhphu.vn/?docid=218725&amp;pageid=27160" className={link}>
            Ministry of Public Security’s IDP rules
          </a>
          .
        </p>
      </Section>
      <Section title="Before paying a deposit">
        <ol className="list-decimal space-y-2 pl-5">
          <li>
            Tell us your licence’s issuing country, vehicle class, expiry date, IDP type and the dates you
            want. Ask how to present your passport and proof of residence privately.
          </li>
          <li>
            Have the originals ready. Ask Car Match to confirm each driver, the vehicle, the rental price
            and any security deposit. Do not send document scans or identification numbers in the initial
            enquiry.
          </li>
          <li>
            If your documents are still under review, arrange a{' '}
            <a className={link} href={AIRPORT_EN_PATH}>
              private airport transfer with a driver
            </a>{' '}
            for arrival day. Wait for clearance before planning to drive yourself.
          </li>
        </ol>
        <a className={link} href="/blog/nguoi-nuoc-ngoai-thue-xe-tu-lai-can-giay-to-gi" hrefLang="vi">
          Read the Vietnamese guide for foreign drivers
        </a>
      </Section>
    </>
  );
}

function NinhBinhTransfer() {
  return (
    <>
      <Section title="Where should your driver drop you off?">
        <Options
          rows={[
            [
              'Tam Coc',
              'For a homestay, give the name and street. The boat pier and your accommodation can have different pickup points. Ask your host where a car can stop with your bags.',
            ],
            [
              'Trang An',
              'Choose the boat departure area if that is your first stop. Plan where your bags will stay during the boat tour. Include a second destination if you want the same car to continue to your hotel.',
            ],
            [
              'Ninh Binh hotel',
              'If you land before check-in, ask reception to hold your luggage. A hotel drop-off lets you decide when to start sightseeing after the flight.',
            ],
          ]}
        />
      </Section>
      <Section title="One transfer or a car that waits?">
        <p>
          Imagine two adults and two children arriving at T2 with three large bags and a stroller. Enter
          four passengers and the full luggage count. Ask for a child seat if needed and confirm the fit
          before you book.
        </p>
        <p>
          Going directly to a Tam Coc hotel means one drop-off. For a stop at Trang An first, give your
          expected time ashore and the hotel address. Ask for two totals, one with the driver waiting and
          one for a drop-off with a separate onward ride. Check what happens if the boat returns late.
        </p>
      </Section>
      <Section title="Meeting at Noi Bai Airport">
        <p>
          Use the arrival date and time on your ticket in Hanoi time (UTC+7). Check the terminal on your
          itinerary and the{' '}
          <a className={link} href="https://noibaiairport.vn/en/map">
            airport map
          </a>
          . Confirm the exit or pillar number after the team checks your flight. Allow time for baggage
          collection and, for international arrivals, immigration.
        </p>
        <p>
          For the return journey, enter the local time you want to <strong>leave Ninh Binh</strong>. Include
          your flight number and departure time in the notes. Check the pickup time with the team and your
          airline’s check-in deadline.
        </p>
      </Section>
      <Section title="Before you agree to the fare">
        <p>
          Get the vehicle size, stops, waiting allowance, parking, tolls and any late fee in writing.
          Sending the form requests a quote. Wait for booking confirmation before you travel.
        </p>
        <p>
          Staying in Hanoi first? See{' '}
          <a className={link} href="/en/guides/noi-bai-airport-to-old-quarter">
            ways to reach the Old Quarter
          </a>
          . If you are leaving from a Hanoi hotel,{' '}
          <a className={link} href="/en/guides/hanoi-car-rental-with-or-without-driver#plan">
            plan a day trip instead
          </a>
          .
        </p>
      </Section>
    </>
  );
}

function DriverComparison() {
  return (
    <>
      <Section title="Two days out, one car or two pickups?">
        <p>
          Suppose you are staying in Hanoi. On Saturday you want a boat ride at Trang An and lunch in Tam
          Coc. On Sunday you plan a shorter trip to the pottery village of Bat Trang.
        </p>
        <Options
          rows={[
            [
              'With a driver',
              'Ask for a Saturday round trip with a pickup after the boat ride and a separate Sunday trip. List where you will finish each day. Check whether waiting costs less than booking a later pickup.',
            ],
            [
              'Self-drive',
              'Compare keeping the car overnight with returning it on Saturday and collecting it again on Sunday. Ask the hotel about overnight parking. Factor in the time and cost of two extra handovers.',
            ],
            [
              'A day off between trips',
              'For Saturday and Monday outings, price a continuous rental through Monday, then check the two dates separately. The extra day can change which option costs less.',
            ],
          ]}
        />
      </Section>
      <Section title="What belongs in the comparison?">
        <p>
          Start with the same stops and times. For self-drive, add fuel or charging, tolls, parking and
          excess distance. The estimate uses pickup at Times City. Include delivery separately if you change
          the pickup point. Keep refundable security outside the trip cost.
        </p>
        <p>
          For a private car, ask whether the quote covers all passengers, return journeys, waiting, tolls
          and parking. Confirm the rate if you return later than agreed.
        </p>
        <div className="rounded-2xl border border-teal-100 bg-teal-50 p-5 text-teal-950">
          <h3 className="font-bold">Example for two days</h3>
          <p className="mt-2">
            If rent is 1,800,000 VND and driving expenses are 650,000 VND within the mileage allowance,
            self-drive comes to <strong>2,450,000 VND</strong>. A driver quote below that amount costs less
            if it includes both trips. These figures illustrate the calculation. Enter your own costs and
            quote above.
          </p>
        </div>
      </Section>
      <Section title="Can a visitor drive a rental car?">
        <p>
          Ask Car Match to review your passport, proof of residence and driving licence. If you use a
          foreign licence, Car Match also requires a suitable International Driving Permit (IDP). A booking
          request does not establish your eligibility to drive.
        </p>
        <p>
          Under the 1968 Vienna Convention route, carry the matching national licence with the IDP for the
          vehicle class. Other agreements can apply. See{' '}
          <a className={link} href={vietnamLaw}>
            Article 57 of Vietnam’s road traffic law (PDF)
          </a>{' '}
          and the{' '}
          <a className={link} href="/en/guides/self-drive-car-rental-hanoi-requirements">
            Car Match document checklist
          </a>{' '}
          before paying.
        </p>
      </Section>
      <Section title="Starting from the airport?">
        <p>
          For a flight straight into a countryside stay, request a{' '}
          <a className={link} href={NINH_BINH_EN_PATH}>
            direct transfer from Noi Bai to Ninh Binh
          </a>
          . If you are sleeping in Hanoi,{' '}
          <a className={link} href={AIRPORT_EN_PATH}>
            plan the airport pickup
          </a>{' '}
          separately and start the rental on the first day you need a car.
        </p>
      </Section>
    </>
  );
}

function PhotoCredit({ kind }: { kind: string }) {
  if (kind === 'ninhbinh' || kind === 'compare') return <>Illustration by Car Match</>;
  if (kind === 'airport')
    return (
      <>
        <a href="https://commons.wikimedia.org/wiki/File:Noibai_T2_gates.jpg">Tycho (Shansov.net)</a> ·{' '}
        <a href="https://creativecommons.org/licenses/by-sa/3.0/">CC BY-SA 3.0</a> · cropped
      </>
    );
  if (kind === 'month')
    return (
      <>
        Car Match ·{' '}
        <a href="https://www.pexels.com/photo/business-desk-with-financial-documents-and-cash-35029019/">
          Jakub Zerdzicki
        </a>
      </>
    );
  return (
    <>
      <a href="https://commons.wikimedia.org/wiki/File:Car_keys_with_keychain.jpg">MediaPhoto.Org</a> ·{' '}
      <a href="https://creativecommons.org/licenses/by/3.0">CC BY 3.0</a> · cropped with{' '}
      <a href="https://www.pexels.com/photo/a-person-signing-a-contract-7641842/">Alena Darmel</a>
    </>
  );
}

export default function InternationalRental({ page }: { page: Page }) {
  const [noIndex] = useState(
    () =>
      typeof document !== 'undefined' &&
      !!document.querySelector('meta[name="robots"][content^="noindex"]'),
  );
  const monthly = page.key === 'month';
  const pickup = page.key === 'airport';
  const transfer = page.key === 'ninhbinh';
  const compare = page.key === 'compare';
  const image = '/' + (page.imageFolder || 'generated/blog-artwork') + '/' + page.image + '.webp';
  useSEO({
    title: page.title,
    description: page.description,
    canonical: 'https://www.carmatch.vn' + page.path,
    noIndex,
    ogImage: 'https://www.carmatch.vn' + image,
    ogImageAlt: page.alt,
    ogImageSize: { width: page.width, height: page.height, type: 'image/webp' },
  });
  return (
    <div className="min-h-screen bg-[#f7f9fc] text-[#121a39]" lang="en">
      <header className="border-b border-slate-200 bg-white">
        <nav
          className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4 sm:px-7"
          aria-label="Car Match"
        >
          <a href="/" aria-label="Car Match home in Vietnamese">
            <img src="/brand/carmatch-lockup-navy.png" alt="Car Match" className="w-32 sm:w-40" />
          </a>
          <a
            className="flex min-h-10 items-center gap-2 rounded-full bg-[#121a39] px-4 text-sm font-bold text-white"
            href={'tel:' + phone.replace(/\s/g, '')}
          >
            <Phone size={15} />
            Call in English
          </a>
        </nav>
      </header>
      <main className="mx-auto max-w-6xl px-4 pb-12 sm:px-7">
        <div className="grid min-w-0 items-start gap-7 pt-8 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:gap-x-14 lg:gap-y-10 lg:pt-12">
          <div className="min-w-0">
            <p className="text-xs font-bold uppercase tracking-[.16em] text-teal-800">
              Car Match · {monthly ? 'Long stays' : transfer ? 'HAN ↔ Ninh Binh' : 'Hanoi guide'}
            </p>
            <h1 className="mt-3 text-balance text-4xl font-extrabold leading-[1.08] tracking-tight sm:text-5xl">
              {page.heading}
            </h1>
            <p className="mt-4 max-w-xl leading-7 text-slate-700 sm:text-lg">{page.intro}</p>
            <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2">
              <a
                href="#plan"
                className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#121a39] px-4 py-3 text-sm font-bold text-white lg:hidden"
              >
                <CalendarDays size={17} />
                {page.cta}
              </a>
              <a
                className={link + ' inline-flex min-h-11 items-center gap-2 text-sm'}
                href="mailto:info@carmatch.vn"
              >
                <Mail size={17} />
                Email us
              </a>
              {transfer && (
                <a className={link + ' text-sm'} href="/xe-noi-bai-ninh-binh" hrefLang="vi" lang="vi">
                  Tiếng Việt
                </a>
              )}
            </div>
            <figure className="mt-5">
              <img
                src={image}
                width={page.width}
                height={page.height}
                className={
                  (transfer || compare ? 'aspect-video' : 'aspect-[2.45]') +
                  ' w-full rounded-2xl object-cover'
                }
                alt={page.alt}
                fetchPriority="high"
              />
              <figcaption className="mt-1 text-xs leading-5 text-slate-500 [&_a]:underline">
                <PhotoCredit kind={page.key} />
              </figcaption>
            </figure>
          </div>
          <section
            className={
              panelStyle +
              (monthly || transfer || compare ? '' : ' order-last lg:order-none') +
              ' scroll-mt-4 lg:col-start-2 lg:row-span-2 lg:row-start-1 [&_input]:max-w-full [&_input[type=date]]:appearance-none [&_input[type=time]]:appearance-none'
            }
            id="plan"
            aria-label={page.cta}
          >
            {transfer ? (
              <TransferQuote ninhBinh />
            ) : pickup ? (
              <OldQuarterPickup />
            ) : monthly ? (
              <MonthlyQuote path={page.path} />
            ) : (
              <DailyQuote compare={compare} />
            )}
          </section>
          <article className="min-w-0 space-y-9 lg:col-start-1">
            {transfer ? (
              <NinhBinhTransfer />
            ) : compare ? (
              <DriverComparison />
            ) : pickup ? (
              <AirportGuide />
            ) : monthly ? (
              <LongStay />
            ) : (
              <LicenceGuide />
            )}
            <a
              href="#plan"
              className={
                link +
                (monthly || transfer || compare ? ' inline-flex' : ' hidden lg:inline-flex') +
                ' items-center gap-2'
              }
            >
              {page.cta}
              <ArrowRight size={17} />
            </a>
            <p className="flex items-center gap-2 text-sm font-medium text-slate-600">
              <Check className="shrink-0 text-teal-800" size={17} />
              Car Match · Updated {transfer || compare ? '14' : '13'} December 2026
            </p>
          </article>
        </div>
        <div id="faq">
          <ServiceFAQ
            title={
              transfer
                ? 'Ninh Binh transfer questions'
                : compare
                  ? 'Planning your day trips'
                  : monthly
                    ? 'Monthly hire questions'
                    : pickup
                      ? 'Before you land'
                      : 'Questions from visiting drivers'
            }
            items={page.faq}
          />
        </div>
        <nav aria-label="More in English" className="rounded-2xl bg-[#121a39] p-6 text-white">
          <h2 className="text-lg font-bold">More in English</h2>
          <div className="mt-4 flex flex-wrap gap-x-6 gap-y-4 text-sm font-semibold text-teal-100">
            {pages
              .filter((item) => item.key !== page.key)
              .map((item) => (
                <a key={item.key} href={item.path}>
                  {item.label} →
                </a>
              ))}
            <a href={AIRPORT_EN_PATH}>Private airport transfer →</a>
          </div>
        </nav>
      </main>
    </div>
  );
}
