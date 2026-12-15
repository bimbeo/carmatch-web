import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router';
import { ArrowRight, CalendarDays, Calculator, ChevronDown, ChevronRight, MapPin, RotateCw, Users } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import DateRangeFilter, { type AvailabilityResult } from '../components/DateRangeFilter';
import { useSEO } from '@/hooks/useSEO';
import { useVehicles } from '@/hooks/useVehicles';
import type { Car } from '@/data/cars';
import { BOOKING_PICKUP_LOCATIONS, DELIVERY_FEE_PER_WAY } from '@/data/bookingPickupLocations';
import { SITE_ZALO_URL } from '@/data/siteContact';
import pages from '@/data/rentalPages.json';
import { formatRentalBillingDays } from '@/lib/rentalDuration';
import { fmtVND, holidayPolicy, loadHolidayRules, type HolidayPricingRule } from '@/lib/rentalPricing';
import { AIRPORT_DELIVERY_FEE_PER_WAY, readHandover, handoverCost, type Handover } from '@/lib/rentalHandover';
import { initialSchedule, isValidRange, planCost, selectionQuery, springSchedules } from '@/lib/rentalPlanner';
import { trackCtaClick, trackZaloClick } from '@/lib/analytics';

type Page = typeof pages[number];
type SavedPlan = {
  path: string;
  query: string;
  picks: string[];
  km: string;
  road: string;
  rates: Record<string, string>;
  fuel: string;
  showAll: boolean;
};
const field = 'mt-1 block h-11 w-full min-w-0 rounded-xl border border-slate-200 bg-white px-3 text-base font-medium text-slate-900 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100';
const label = 'block min-w-0 text-xs font-semibold leading-5 text-slate-600';
const action = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-brand-600 px-4 py-2 text-sm font-bold text-white transition hover:bg-brand-700';
const outline = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-brand-700 hover:bg-brand-50';
const icons = { cost: Calculator, four: Users, five: Users, week: CalendarDays, spring: CalendarDays, delivery: MapPin, hoangMai: MapPin, replacement: RotateCw };

function HandoverFields({ value, change }: { value: Handover; change: (next: Handover) => void }) {
  const paid = value.mode !== 'self';
  return (
    <div className={`grid gap-3 ${paid && value.direction !== 'roundtrip' ? 'sm:grid-cols-3' : 'sm:grid-cols-2'}`}>
      <label className={label}>Giao nhận
        <select className={field} value={value.mode} onChange={event => change({
          ...value, mode: event.target.value as Handover['mode'], direction: paid ? value.direction : 'pickup',
        })}>
          <option value="self">Tự đến điểm hẹn</option>
          <option value="delivery">Tận nơi tại Hà Nội</option>
          <option value="airport">Sân bay Nội Bài</option>
        </select>
      </label>
      {paid && <label className={label}>Chiều cần hỗ trợ
        <select className={field} value={value.direction} onChange={event => change({ ...value, direction: event.target.value as Handover['direction'] })}>
          <option value="pickup">Chỉ giao xe</option>
          <option value="return">Chỉ nhận lại xe</option>
          <option value="roundtrip">Hai chiều</option>
        </select>
      </label>}
      {(!paid || value.direction !== 'roundtrip') && (
        <label className={label}>{!paid ? 'Điểm nhận và trả' : value.direction === 'pickup' ? 'Bạn tự trả xe tại' : 'Bạn tự nhận xe tại'}
          <select className={field} value={value.point} onChange={event => change({ ...value, point: event.target.value })}>
            {BOOKING_PICKUP_LOCATIONS.map(place => <option key={place.id} value={place.id}>{place.name}</option>)}
          </select>
        </label>
      )}
    </div>
  );
}

function Expense({ title, value, change, hint }: { title: string; value: string; change: (value: string) => void; hint: string }) {
  return <label className={label}>{title}
    <input className={field} inputMode="numeric" placeholder={hint} value={value}
      onChange={e => change(e.target.value.replace(/[^0-9]/g, '').slice(0, 8))} />
  </label>;
}

function CostLine({ title, amount }: { title: string; amount: number }) {
  return <div className="flex justify-between gap-2 py-0.5 text-sm">
    <dt className="text-slate-600">{title}</dt><dd className="shrink-0 font-semibold tabular-nums">{fmtVND(amount)}</dd>
  </div>;
}

function Advice({ page, withRange }: { page: Page; withRange: (path: string) => string }) {
  return (
    <section className="mt-12 border-t border-slate-200 pt-8">
      <h2 className="text-2xl font-bold tracking-tight">{page.section}</h2>
      <div className="mt-5 grid gap-6 md:grid-cols-3">
        {page.tips.map(([title, text]) => <div key={title}>
          <h3 className="font-bold text-brand-700">{title}</h3>
          <p className="mt-2 text-[15px] leading-6 text-slate-600">{text}</p>
        </div>)}
      </div>
      {page.key === 'delivery' && <div id="diem-hen" className="mt-6 grid scroll-mt-24 gap-3 sm:grid-cols-2">
        {BOOKING_PICKUP_LOCATIONS.map(place => (
          <a key={place.id} className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 hover:border-brand-400"
            href={place.mapUrl} target="_blank" rel="noopener noreferrer">
            <MapPin size={18} className="shrink-0 text-brand-500" />
            <span className="flex-1 text-sm font-bold">{place.name}<span className="mt-1 block text-xs font-normal text-slate-600">{place.address}</span></span>
            <span className="text-xs font-semibold text-brand-600">Bản đồ ↗</span>
          </a>
        ))}
      </div>}
      <div className="mt-10 grid gap-8 lg:grid-cols-[1.6fr_1fr]">
        <div>
          <h2 className="mb-2 text-xl font-bold">Câu hỏi thường gặp</h2>
          {page.faq.map(([question, answer]) => (
            <details className="group border-b border-slate-200" key={question}>
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 py-4 text-[15px] font-semibold">
                {question}<ChevronDown size={18} className="shrink-0 group-open:rotate-180" />
              </summary>
              <p className="pb-5 text-[15px] leading-6 text-slate-600">{answer}</p>
            </details>
          ))}
        </div>
        <aside className="rounded-2xl bg-slate-100 p-5">
          <h2 className="font-bold">Trước khi nhận xe</h2>
          <p className="my-3 text-sm leading-6 text-slate-600">Chuẩn bị CCCD và giấy phép lái xe hạng B còn hạn. Chờ Car Match xác nhận lịch, tổng tiền và tài sản bảo đảm trước khi chuyển cọc.</p>
          {[[ '/blog/thue-xe-tu-lai-can-giay-to-va-coc-bao-nhieu', 'Giấy tờ và tiền cọc' ], ...page.links].map(([href, title]) =>
            <a key={href} href={href.startsWith('/bang-gia/') ? withRange(href) : href} className="flex min-h-11 items-center justify-between gap-3 border-t border-slate-200 py-2 text-sm font-semibold text-brand-700 hover:underline">
              {title}<ChevronRight size={16} className="shrink-0" />
            </a>)}
        </aside>
      </div>
    </section>
  );
}

export default function RentalPlanner({ page }: { page: Page }) {
  useSEO({ title: page.title, description: page.description, canonical: 'https://www.carmatch.vn' + page.path });
  const [search] = useSearchParams();
  const { cars, loading } = useVehicles();
  const compare = page.key === 'cost';
  const isDelivery = page.key === 'delivery' || page.key === 'hoangMai';
  const requestedDays = Number(search.get('days'));
  const days = page.key === 'week' || page.key === 'replacement' ? 7
    : compare && [2, 3, 4].includes(requestedDays) ? requestedDays : 1;
  const estimate = (key: 'km' | 'road' | 'rate' | 'otherRate') => {
    const value = search.get(key) || '';
    return compare && /^\d{1,8}$/.test(value) ? value : '';
  };
  const Icon = icons[page.key as keyof typeof icons];
  // Restore only this history entry. Direct links and new tabs start with their own schedule.
  const [saved] = useState<SavedPlan | undefined>(() => {
    const entry = typeof window !== 'undefined' && window.history.state?.rentalPlan;
    return entry?.path === page.path ? entry : undefined;
  });
  const initial = saved ? new URLSearchParams(saved.query) : search;
  const spring = page.key === 'spring';
  const [presets] = useState(() => spring ? springSchedules() : []);
  const [revision, setRevision] = useState(0);
  const [range, setRange] = useState(() => {
    const schedule = initialSchedule(initial, days);
    return spring && initial.get('from') !== schedule.pickupDate ? presets[0] : schedule;
  });
  const [handover, setHandover] = useState<Handover>(() => isDelivery && !initial.has('hub')
    ? { ...readHandover(initial), mode: 'delivery', direction: 'pickup', point: page.key === 'hoangMai' ? 'manor' : readHandover(initial).point } : readHandover(initial));
  const [availability, setAvailability] = useState<AvailabilityResult>({ unavailableVehicleIds: [], unavailableModels: [] });
  const [checked, setChecked] = useState(false);
  const [rules, setRules] = useState<HolidayPricingRule[] | null>(null);
  const [holidayError, setHolidayError] = useState(false);
  const [km, setKm] = useState(saved?.km ?? estimate('km'));
  const [road, setRoad] = useState(saved?.road ?? estimate('road'));
  const hasRateExample = Boolean(estimate('rate') || estimate('otherRate'));
  const [rates, setRates] = useState<Record<string, string>>(() => {
    if (saved) return saved.rates;
    const seed: Record<string, string> = {};
    for (const [name, rate] of [['car', 'rate'], ['other', 'otherRate']] as const) {
      const slug = search.get(name);
      const value = estimate(rate);
      if (slug && /^[a-z0-9-]+$/.test(slug) && value) seed[slug] = value;
    }
    return seed;
  });
  const [picks, setPicks] = useState(saved?.picks ?? [search.get('car') || '', search.get('other') || '']);
  const [showAll, setShowAll] = useState(saved?.showAll ?? false);
  const [fuel, setFuel] = useState(saved?.fuel ?? '');
  useEffect(() => {
    // The article's map link can arrive before the lazy route and vehicle cards mount.
    if (!isDelivery || loading || window.location.hash !== '#diem-hen') return;
    const frame = requestAnimationFrame(() => document.getElementById('diem-hen')?.scrollIntoView({ block: 'start' }));
    return () => cancelAnimationFrame(frame);
  }, [isDelivery, loading]);

  useEffect(() => {
    let active = true;
    loadHolidayRules().then(data => { if (active) setRules(data); }).catch(() => { if (active) setHolidayError(true); });
    return () => { active = false; };
  }, []);

  const seats = page.key === 'four' ? 4 : page.key === 'five' ? 5 : null;
  // The fleet feed currently groups the five-seat Fadil with compact four-seat cars.
  const catalog = cars.filter(car => car.available && car.price > 0 && (!seats ||
    (car.hasVerifiedSeats && car.seats === seats && !(seats === 4 && /fadil/i.test(car.name)))));
  const busy = (car: Car) => checked && (availability.unavailableVehicleIds.includes(car.id) || availability.unavailableModels.includes(car.name));
  const sorted = catalog.sort((a, b) => Number(busy(a)) - Number(busy(b)) || a.price - b.price);
  const first = sorted.find(car => car.slug === picks[0]) ?? sorted.find(car => /VF5 2025/i.test(car.name)) ?? sorted[0];
  const second = sorted.find(car => car.slug === picks[1] && car !== first)
    ?? sorted.find(car => car !== first && /Mazda 3/i.test(car.name)) ?? sorted.find(car => car !== first);
  const pair = [first, second].filter((car): car is Car => Boolean(car));
  const filtered = sorted.filter(car => !fuel || car.fuel === fuel);
  const visible = compare ? pair : showAll ? filtered : filtered.slice(0, 6);
  const policy = holidayPolicy(rules || [], range.pickupDate, range.returnDate);
  const valid = isValidRange(range);
  const canPrice = valid && policy.allowed;
  const baseOnly = spring && !policy.hasHoliday;
  const query = selectionQuery(range, handover, search);
  // Avoid baking yesterday's schedule into crawlable URLs in the static build.
  const linkWithRange = (path: string, params = query) => canPrice && typeof window !== 'undefined' ? path + '?' + params : path;
  const rememberPlan = () => {
    if (!canPrice) return;
    const rentalPlan: SavedPlan = {
      path: page.path, query: query.toString(), picks: pair.map(car => car.slug), km, road, rates, fuel, showAll,
    };
    window.history.replaceState({ ...window.history.state, rentalPlan }, '');
  };
  const price = (car: Car) => canPrice ? planCost(car, range, handover, rules || [],
    Number(km), Number(rates[car.slug] || 0), Number(road)) : null;
  const budgets = pair.map(car => price(car)?.budget ?? 0);
  const difference = Math.abs(budgets[0] - budgets[1]);
  const missingRate = compare && Number(km) > 0 && pair.some(car => !rates[car.slug]);
  const missingDistance = compare && !Number(km) && pair.some(car => Number(rates[car.slug]) > 0);
  const fee = handoverCost(handover);
  const source = 'rental_' + page.key;
  const meeting = BOOKING_PICKUP_LOCATIONS.find(place => place.id === handover.point)?.name;
  const service = handover.mode === 'airport' ? 'Nội Bài' : 'Tận nơi';
  const summary = handover.mode === 'self' ? 'Tự nhận và trả tại ' + meeting : handover.direction === 'roundtrip'
    ? service + ' hai chiều' : handover.direction === 'pickup' ? service + ' → ' + meeting : meeting + ' → ' + service;
  const calcQuery = new URLSearchParams(query);
  if (filtered[0]) calcQuery.set('car', filtered[0].slug);
  const alternative = filtered.find(car => car.model !== filtered[0].model && !busy(car)) ?? filtered[1];
  const comparePair = seats === 4 && filtered[0] && alternative
    ? 'So chi phí ' + filtered[0].name + ' và ' + alternative.name
    : 'Tính cả xăng, sạc và phí đường';
  if (alternative) calcQuery.set('other', alternative.slug);
  const calcPath = '/cong-cu/tinh-chi-phi-thue-xe-tu-lai';
  const contact = SITE_ZALO_URL + '?text=' + encodeURIComponent([
    'Tôi muốn hỏi Car Match về ' + page.label.toLowerCase() + '.',
    valid ? `Nhận ${range.pickupHour}h ngày ${range.pickupDate}, trả ${range.returnHour}h ngày ${range.returnDate}.` : '',
    summary,
    compare ? pair.map(car => car.name).join(' và ') : '',
  ].join(' '));

  return (
    <div className="min-h-screen bg-slate-50 text-slate-950">
      <Navbar />
      <main id="main-content" className="mx-auto max-w-6xl px-4 pb-14 pt-20 sm:px-6 lg:px-8 lg:pt-24">
        <nav aria-label="Đường dẫn" className="mb-4 flex flex-wrap items-center gap-1 text-xs text-slate-600 sm:text-sm">
          <a href="/" className="hover:underline">Trang chủ</a><ChevronRight size={14} />
          <a href={linkWithRange('/xe')} onClick={rememberPlan} className="hover:underline">Thuê xe tự lái</a><ChevronRight size={14} />
          <span aria-current="page" className="font-semibold text-brand-700">{page.label}</span>
        </nav>
        <div className="flex items-start justify-between gap-6">
          <div>
            <h1 className="text-balance text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl lg:text-[42px]">{page.heading}</h1>
            <p className="mt-2 max-w-3xl text-[15px] leading-6 text-slate-600 sm:text-base">{page.lead}</p>
          </div>
          <Icon className="hidden shrink-0 rounded-2xl bg-brand-100 p-4 text-brand-600 md:block" size={64} />
        </div>

        <section id="lich-thue" aria-label="Lịch và giao nhận" className="mt-5 scroll-mt-24">
          {spring && <div role="group" aria-label="Lịch thuê gợi ý" className="mb-3 flex flex-wrap items-center gap-1.5 sm:gap-2">
            <span className="w-full text-sm font-semibold sm:mr-1 sm:w-auto">Lịch gợi ý {presets[0].pickupDate.slice(0, 4)}</span>
            {presets.map(preset => {
              const active = range.pickupDate === preset.pickupDate && range.returnDate === preset.returnDate
                && range.pickupHour === preset.pickupHour && range.returnHour === preset.returnHour;
              const date = (iso: string) => Number(iso.slice(-2)) + '/' + Number(iso.slice(5, 7));
              return <button type="button" key={preset.pickupDate + preset.returnDate} aria-pressed={active}
                className={`min-h-11 flex-auto rounded-xl border px-1 text-[13px] font-semibold sm:flex-none sm:px-4 sm:text-sm ${active
                  ? 'border-brand-600 bg-brand-600 text-white' : 'border-slate-200 bg-white text-brand-700 hover:bg-brand-50'}`}
                onClick={() => {
                  if (active) return;
                  setChecked(false);
                  setRange(preset);
                  setRevision(previous => previous + 1);
                }}>
                {preset.pickupHour === 20 ? 'Tối ' : ''}{date(preset.pickupDate)} – {date(preset.returnDate)}
              </button>;
            })}
          </div>}
          <DateRangeFilter key={revision} initialPickupDate={range.pickupDate} initialReturnDate={range.returnDate}
            initialPickupHour={range.pickupHour} initialReturnHour={range.returnHour} presetDays={days}
            onRangeChange={(pickupDate, returnDate, pickupHour, returnHour) => setRange({ pickupDate, returnDate, pickupHour, returnHour })}
            onFilter={setAvailability} onActiveChange={setChecked} analyticsSource={source} />
          <div className="rounded-2xl border border-slate-200 bg-white p-4">
            <details open={isDelivery || undefined} className="group">
              <summary className="flex min-h-11 cursor-pointer list-none items-center gap-3">
                <MapPin size={20} className="shrink-0 text-brand-600" />
                <span className="flex-1 text-sm font-semibold">{summary}
                  <span className="block text-xs font-medium text-slate-600">{fee ? 'Phí tạm tính ' + fmtVND(fee) : 'Miễn phí giao nhận'}</span>
                </span>
                <span className="text-xs font-bold text-brand-700">Giao nhận</span>
                <ChevronDown className="shrink-0 group-open:rotate-180" size={16} />
              </summary>
              <div className="mt-2">
                <HandoverFields value={handover} change={setHandover} />
                <p className="mt-2 text-xs text-slate-600">{handover.mode === 'delivery' ? 'Nhập địa chỉ trên trang xe để xác nhận phí.' : 'Xác nhận điểm hẹn trước khi đến.'}</p>
              </div>
            </details>
            {page.key === 'hoangMai' ? <p className="mt-1 text-sm text-slate-600">Linh Đàm, Gamuda và Giáp Bát · 100.000đ một chiều, 200.000đ hai chiều.</p> : isDelivery && <p className="mt-1 text-sm text-slate-600">
              Tận nơi tạm tính {fmtVND(DELIVERY_FEE_PER_WAY)}/chiều · Nội Bài {fmtVND(AIRPORT_DELIVERY_FEE_PER_WAY)}/chiều.
              {' '}<a href="/blog/nhan-xe-tu-lai-noi-bai-tra-trong-ha-noi" className="font-semibold text-brand-700 underline">Hướng dẫn nhận ở Nội Bài</a>
            </p>}
            {compare && <div className="mt-3 grid gap-2 border-t border-slate-100 pt-3 sm:grid-cols-2">
              {pair.map((car, index) => (
                <label key={index} className="grid min-w-0 grid-cols-[auto_minmax(0,1fr)] items-center gap-3 text-xs font-semibold text-slate-600">Xe {index + 1}
                    <select className={field} value={car.slug} onChange={e => {
                      const next = pair.map(item => item.slug);
                      next[index] = e.target.value;
                      setPicks(next);
                    }}>
                      {sorted.map(item => <option key={item.id} value={item.slug} disabled={item === pair[1 - index]}>{item.name}{busy(item) ? ' · Bận' : ''}</option>)}
                    </select>
                  </label>
              ))}
            </div>}
            {compare && <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <Expense title="Cả chuyến (km)" change={setKm} value={km} hint="Ví dụ 320" />
              <Expense title="Đường, đỗ xe (đ)" change={setRoad} value={road} hint="Ví dụ 150000" />
              {pair.map(car => <Expense key={car.slug} title={car.name + ' (đ/km)'} hint={car.fuel === 'Điện' ? 'Tiền sạc' : 'Nhiên liệu'}
                value={rates[car.slug] || ''} change={value => setRates(old => ({ ...old, [car.slug]: value }))} />)}
              <p className="col-span-full text-xs leading-5 text-slate-600">
                {hasRateExample ? 'Các khoản nhập sẵn là ví dụ. Hãy sửa theo chuyến đi của bạn.' : 'Có thể bỏ trống.'}
                {' '}Chi phí mỗi km = mức tiêu thụ cho 100 km × đơn giá ÷ 100.
              </p>
            </div>}
          </div>
        </section>

        <section aria-labelledby="planner-results" className="mt-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 id="planner-results" className="text-xl font-bold sm:text-2xl">
              {compare ? 'So sánh hai xe' : seats ? page.label + ' theo lịch' : 'Giá thuê theo lịch'}
            </h2>
            {!compare && (fuel || new Set(sorted.map(car => car.fuel)).size > 1) && <div className="flex flex-wrap gap-1.5">
              {['', ...new Set(sorted.map(car => car.fuel))].map(value =>
                <button key={value} aria-pressed={fuel === value} onClick={() => { setFuel(value); setShowAll(false); }}
                  className={`min-h-10 rounded-full border px-4 text-sm font-semibold ${fuel === value ? 'border-brand-600 bg-brand-600 text-white' : 'border-slate-200 bg-white text-slate-700'}`}>
                  {value || 'Tất cả'}
                </button>)}
            </div>}
          </div>
          <p className="my-3 text-sm leading-6 text-slate-600" role="status">
            {!valid ? 'Chọn ngày hợp lệ và thuê tối thiểu 4 giờ.' : !policy.allowed
              ? 'Kỳ lễ chỉ nhận theo gói. Chọn lại lịch ' + policy.windows.map(w => w.pickup_date + ' → ' + w.return_date).join(', ')
              : holidayError ? 'Chưa tải được giá lễ. Giá dưới đây chưa gồm phụ thu lễ, Tết.'
              : !rules && !spring ? 'Giá tạm tính trước phụ thu lễ, Tết.'
              : baseOnly ? <>Giá tham khảo đã gồm phí giao nhận bạn chọn. Vui lòng xác nhận giá lễ trước khi cọc.{' '}
                <a className="font-semibold text-brand-700 underline" href={contact} target="_blank" rel="noopener noreferrer"
                  onClick={() => trackZaloClick(source)}>Hỏi giá lễ qua Zalo</a></>
              : 'Giá dự kiến đã gồm phí giao nhận đã chọn, chưa trừ ưu đãi.'}
          </p>
          {compare && canPrice && pair.length === 2 && <div aria-live="polite" className="mb-4 rounded-xl bg-brand-600 px-4 py-3 text-white">
            <div className="mb-3 grid grid-cols-2 gap-3 border-b border-white/20 pb-3">
              {pair.map((car, i) => <div key={car.slug}>
                <span className="text-xs text-white/90">{car.name}</span>
                <span className="block text-lg font-bold tabular-nums">{fmtVND(budgets[i])}</span>
              </div>)}
            </div>
            <p className="font-bold">{missingDistance ? 'Nhập số km để tính tiền xăng hoặc sạc' : missingRate ? 'Nhập đủ chi phí mỗi km để so sánh' : difference ? pair[budgets[0] < budgets[1] ? 0 : 1].name + ' thấp hơn ' + fmtVND(difference) : 'Hai xe có cùng tổng dự kiến'}</p>
            <p className="mt-1 text-sm text-white/85">{missingRate ? 'Đơn giá còn trống tạm tính 0đ.' : 'Chỉ tính các khoản đã nhập. Cọc giữ lịch đã nằm trong tiền thuê.'}</p>
          </div>}
          {!loading && !visible.length && <p className="py-4">Chưa có xe phù hợp. Hãy đổi bộ lọc hoặc hỏi Car Match qua Zalo.</p>}
          {loading && !visible.length && <p>Đang tải danh sách xe…</p>}
          <div className={`grid gap-4 sm:grid-cols-2 ${compare ? '' : 'lg:grid-cols-3'}`}>
            {visible.map((car, index) => {
              const cost = price(car);
              const href = linkWithRange('/xe/' + car.slug) + '#booking';
              const isBusy = busy(car);
              return (
                <article key={car.id} className="flex min-w-0 flex-col rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                  <div className="flex items-center gap-3">
                    {car.hasVehiclePhoto && <img src={car.thumbnail?.src || car.images[0]} srcSet={car.thumbnail?.srcSet}
                      sizes="96px" width={96} height={76} alt={car.name} className="h-[76px] w-24 shrink-0 rounded-xl object-cover"
                      loading={index < 2 ? 'eager' : 'lazy'} decoding="async" />}
                    <div className="min-w-0">
                      <h3 className="font-bold leading-5">{car.name}</h3>
                      <p className="my-1 text-xs text-slate-600">{car.seats} chỗ · {car.fuel} · {car.kmPerDay} km/ngày</p>
                      <p className="text-sm font-semibold text-brand-700">{fmtVND(car.price)}/ngày</p>
                    </div>
                  </div>
                  {cost && <dl className="my-3 border-t border-slate-100 pt-3">
                    {cost.base !== cost.total && <CostLine title={formatRentalBillingDays(cost.billingDays)} amount={cost.base} />}
                    {cost.timing > 0 && <CostLine title="Phụ phí giờ nhận, trả" amount={cost.timing} />}
                    {cost.holiday > 0 && <CostLine title="Điều chỉnh dịp lễ" amount={cost.holiday} />}
                    {cost.delivery > 0 && <CostLine title="Giao nhận" amount={cost.delivery} />}
                    <div className="mt-1 flex flex-wrap justify-between gap-1 font-bold text-brand-700"><dt>{baseOnly ? 'Giá tham khảo' : cost.base === cost.total ? 'Thuê ' + formatRentalBillingDays(cost.billingDays).toLowerCase() : 'Tiền thuê dự kiến'}</dt><dd>{fmtVND(cost.total)}</dd></div>
                    <div className="my-2 text-xs leading-5 text-slate-600">
                      <dt>{cost.allowance === null ? 'Xác nhận hạn mức km cho ca lẻ' : cost.allowance.toLocaleString('vi-VN') + ' km theo định mức'}</dt>
                      <dd>Vượt km {fmtVND(car.kmSurcharge)}/km</dd>
                    </div>
                    {(compare || seats === 4) && <CostLine title="Cọc giữ lịch dự kiến" amount={cost.deposit} />}
                    {compare && <>
                      <CostLine title="Còn lại sau cọc" amount={cost.remaining} />
                      <div className="my-2 border-t border-slate-100 pt-2">
                        <CostLine title={car.fuel === 'Điện' ? 'Sạc điện' : 'Nhiên liệu'} amount={cost.energy} />
                        <CostLine title="Cầu đường, gửi xe" amount={cost.roadFees} />
                        {cost.allowance !== null && <CostLine title="Vượt km dự kiến" amount={cost.extra} />}
                      </div>
                      <div className="flex flex-wrap justify-between gap-1 rounded-lg bg-emerald-50 p-2 font-bold text-emerald-900"><dt>Cả chuyến</dt><dd>{fmtVND(cost.budget)}</dd></div>
                    </>}
                  </dl>}
                  <div className="mt-auto pt-1">
                    {page.key === 'replacement' && (
                      <a href="/thue-xe-thang#monthly-pricing" onClick={rememberPlan} className="mb-2 block rounded-lg bg-brand-50 px-3 py-2.5 text-sm font-semibold text-brand-700 hover:underline">
                        {car.priceMonth && car.priceMonth > 0 ? 'Tham khảo ' + fmtVND(car.priceMonth) + '/tháng' : 'Xem các xe có giá tháng'} →
                      </a>
                    )}
                    <p className="mb-2 text-xs font-medium text-slate-600">{isBusy ? 'Xe bận theo lịch này' : checked && canPrice ? 'Lịch dự kiến còn trống · Chờ xác nhận' : 'Kiểm tra lịch trống trên trang xe'}</p>
                    <a href={canPrice ? href : '#lich-thue'} className={`${isBusy ? outline : action} w-full`}
                      aria-label={canPrice ? (isBusy ? 'Xem ngày khác cho ' : 'Xem xe và đặt ') + car.name : 'Chọn lại lịch'}
                      onClick={() => {
                        if (!canPrice) return;
                        rememberPlan();
                        trackCtaClick(source + (isBusy ? '_change_date' : '_select'), {
                          vehicle_slug: car.slug, rental_days: cost?.billingDays, delivery_mode: handover.mode,
                          delivery_direction: handover.direction, target_path: '/xe/' + car.slug,
                        });
                      }}>
                      {!canPrice ? 'Chọn lại lịch' : isBusy ? 'Xem ngày khác' : 'Xem xe và đặt'} <ArrowRight size={16} />
                    </a>
                  </div>
                </article>
              );
            })}
          </div>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
            {!compare && filtered.length > 6 && <button className={outline} onClick={() => setShowAll(!showAll)}>
              {showAll ? 'Thu gọn' : 'Xem thêm ' + (filtered.length - 6) + ' xe'}
            </button>}
            {seats === 4 && <a href={linkWithRange('/thue-xe-5-cho-tu-lai-ha-noi')} onClick={rememberPlan} className={outline}>Xem xe 5 chỗ cùng lịch</a>}
            {!compare && <a href={canPrice ? linkWithRange(calcPath, calcQuery) : '#lich-thue'} onClick={rememberPlan} className={outline}>{comparePair}</a>}
            <a className={outline} href={contact} target="_blank" rel="noopener noreferrer" onClick={() => trackZaloClick(source)}>Hỏi lịch qua Zalo</a>
          </div>
          {compare && <p className="mt-3 text-sm leading-6 text-slate-600">Km vượt tạm tính theo định mức cả kỳ cho số ngày thuê nguyên. Với ca lẻ, dự toán chưa gồm phí vượt km. Xác nhận cách tính theo hợp đồng của từng xe.</p>}
        </section>
        <Advice page={page} withRange={linkWithRange} />
      </main>
      <Footer />
    </div>
  );
}
