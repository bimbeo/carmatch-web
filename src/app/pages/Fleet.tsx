import { useEffect, useMemo, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router';
import { MessageCircle, Phone, SlidersHorizontal, X } from 'lucide-react';
import { totalLimits } from '@/data/choiceOptions.mjs';
import { useDailyRates } from '@/hooks/useDailyRates';
import { rentalPages, scheduledOffer, modelFamily } from '@/lib/rentalDiscovery';
import { readHandover } from '@/lib/rentalHandover';
import { useVehicles } from '@/hooks/useVehicles';
import CarCard from '../components/CarCard';
import DateRangeFilter, { type AvailabilityResult } from '../components/DateRangeFilter';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import ZaloFAB from '../components/ZaloFAB';
import MobileConversionBar from '../components/MobileConversionBar';
import { useSEO } from '@/hooks/useSEO';
import { trackCtaClick, trackEvent, trackPhoneClick, trackZaloClick } from '@/lib/analytics';
import { RENTAL_PICKUP_AREAS } from '@/data/rentalPickupAreas.mjs';
import { DEFAULT_PICKUP_HOUR, DEFAULT_RETURN_HOUR } from '@/lib/rentalDuration';

const ZALO_LINK = 'https://zalo.me/0971163290';
const PHONE_LINK = 'tel:0971163290';

function buildZaloHref(message: string) {
  return `${ZALO_LINK}?text=${encodeURIComponent(message)}`;
}

type FuelFilter  = 'all' | 'Điện' | 'Xăng' | 'Dầu';
type SeatsFilter = 'all' | '4' | '5' | '7' | '8+';
type SortOption  = 'default' | 'price-asc' | 'price-desc';
type BudgetFilter = 'all' | 'under-1m' | '1m-1-5m' | 'over-1-5m';


function parseBudgetFilter(value: string | null): BudgetFilter {
  return value === 'under-1m' || value === '1m-1-5m' || value === 'over-1-5m'
    ? value
    : 'all';
}

function parseIsoDateTime(value: string | null): { date: string; hour: number } | null {
  const match = value?.match(/^(\d{4}-\d{2}-\d{2})T(\d{2}):\d{2}$/);
  if (!match) return null;
  const hour = Number(match[2]);
  return hour >= 7 && hour <= 23 ? { date: match[1], hour } : null;
}

function toIsoDateTime(date: string, hour: number): string {
  return `${date}T${String(hour).padStart(2, '0')}:00`;
}

function parseFuelFilter(value: string | null): FuelFilter {
  return value === 'Điện' || value === 'Xăng' || value === 'Dầu' ? value : 'all';
}

function parseSeatsFilter(value: string | null): SeatsFilter {
  return value === '4' || value === '5' || value === '7' || value === '8+' ? value : 'all';
}

function parseHour(value: string | null, fallback: number): number {
  const hour = Number(value);
  return Number.isInteger(hour) && hour >= 7 && hour <= 23 ? hour : fallback;
}

function toLocalDateStr(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function addLocalDays(date: Date, days: number): Date {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

function SkeletonCard() {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_10px_30px_rgba(15,23,42,0.04)] animate-pulse">
      <div className="relative aspect-[4/3] bg-slate-100">
        <div className="absolute left-3 top-3 h-7 w-16 rounded-full bg-white/80" />
      </div>
      <div className="p-4">
        <div className="h-5 w-2/3 rounded bg-slate-100" />
        <div className="mt-2 h-4 w-1/2 rounded bg-slate-100" />
        <div className="mt-4 flex items-center gap-3">
          <div className="h-4 w-14 rounded bg-slate-100" />
          <div className="h-1 w-1 rounded-full bg-slate-200" />
          <div className="h-4 w-16 rounded bg-slate-100" />
          <div className="h-1 w-1 rounded-full bg-slate-200" />
          <div className="h-4 w-10 rounded bg-slate-100" />
        </div>
        <div className="mt-4 flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
          <div className="h-6 w-24 rounded bg-slate-100" />
          <div className="h-9 w-24 rounded-full bg-slate-100" />
        </div>
      </div>
    </div>
  );
}

function Chip({
  active,
  count,
  onClick,
  children,
}: {
  active: boolean;
  count?: number;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={`h-9 px-3.5 rounded-full text-sm font-semibold transition-all whitespace-nowrap border ${
        active
          ? 'border-brand-200 bg-brand-50 text-brand-700 shadow-none ring-1 ring-brand-100'
          : 'bg-white text-slate-600 border-slate-200 hover:border-slate-400 hover:text-slate-950'
      }`}
    >
      {children}
      {count !== undefined && count > 0 && !active && (
        <span className="ml-1 text-slate-600">{count}</span>
      )}
    </button>
  );
}

export default function Fleet() {
  const [searchParams, setSearchParams] = useSearchParams();
  const hasQueryParams = searchParams.toString().length > 0;

  // Filter values derived directly from URL — chips and sort stay in sync automatically
  const brandFilter  = searchParams.get('brand') || 'all';
  const fuelFilter   = parseFuelFilter(searchParams.get('fuelFilter') || searchParams.get('fuel'));
  const seatsFilter  = parseSeatsFilter(searchParams.get('seatFilter') || searchParams.get('seats'));
  const sortByRaw    = searchParams.get('sort') || '';
  const sortBy       = (sortByRaw === 'price-asc' || sortByRaw === 'price-desc' ? sortByRaw : 'default') as SortOption;
  const budgetFilter = parseBudgetFilter(searchParams.get('budget'));
  const areaFilter = searchParams.get('hub') || 'all';

  // Setters update URL, preserving unrelated params (area, from, to, etc.)
  const setBrandFilter = (v: string) => setSearchParams(prev => {
    const n = new URLSearchParams(prev);
    if (v === 'all') n.delete('brand'); else n.set('brand', v);
    return n;
  }, { replace: true });

  const setFuelFilter = (v: FuelFilter) => setSearchParams(prev => {
    const n = new URLSearchParams(prev);
    if (v === 'all') n.delete('fuelFilter'); else n.set('fuelFilter', v);
    return n;
  }, { replace: true });

  const setSeatsFilter = (v: SeatsFilter) => setSearchParams(prev => {
    const n = new URLSearchParams(prev);
    if (v === 'all') n.delete('seatFilter'); else n.set('seatFilter', v);
    return n;
  }, { replace: true });

  const setSortBy = (v: SortOption) => setSearchParams(prev => {
    const n = new URLSearchParams(prev);
    if (v === 'default') n.delete('sort'); else n.set('sort', v);
    return n;
  }, { replace: true });

  const setBudgetFilter = (v: BudgetFilter) => setSearchParams(prev => {
    const n = new URLSearchParams(prev);
    if (v === 'all') n.delete('budget'); else n.set('budget', v);
    return n;
  }, { replace: true });

  const setAreaFilter = (v: string) => setSearchParams(prev => {
    const n = new URLSearchParams(prev);
    if (n.get('hub') !== v) {
      n.delete('point');
      n.delete('direction');
    }
    if (v === 'all') {
      n.delete('hub');
      n.delete('area');
    } else {
      n.set('hub', v);
      const area = RENTAL_PICKUP_AREAS.find((item) => item.id === v);
      if (area) n.set('area', area.label);
    }
    return n;
  }, { replace: true });

  const { cars: catalog, loading, error } = useVehicles();
  const cars = useMemo(() => catalog.filter(car => car.available && !modelFamily(car.slug)), [catalog]);
  const { rules, failed } = useDailyRates();
  const handover = useMemo(() => readHandover(searchParams), [searchParams]);
  const limit = totalLimits.find(([value]) => value === searchParams.get('maxTotal'));
  const setTotalLimit = (value: string) => setSearchParams(prev => {
    const next = new URLSearchParams(prev);
    if (value) next.set('maxTotal', value);
    else next.delete('maxTotal');
    return next;
  }, { replace: true });

  useSEO({
    ...rentalPages['/xe'],
    canonical: 'https://www.carmatch.vn/xe',
    noIndex: hasQueryParams,
  });

  const [unavailableVehicles, setUnavailableVehicles] = useState<AvailabilityResult>({
    unavailableVehicleIds: [],
    unavailableModels: [],
  });
  const [dateFilterActive, setDateFilterActive] = useState(false);
  const [showFilter, setShowFilter] = useState(false);
  const [selectedRentalRange, setSelectedRentalRange] = useState(() => {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const todayStr = toLocalDateStr(today);
    const defaultPickup = toLocalDateStr(addLocalDays(today, 1));
    const requestedPickupIso = parseIsoDateTime(searchParams.get('pickup'));
    const requestedPickup = searchParams.get('from') || requestedPickupIso?.date || null;
    const pickupDate =
      requestedPickup && /^\d{4}-\d{2}-\d{2}$/.test(requestedPickup) && requestedPickup >= todayStr
        ? requestedPickup
        : defaultPickup;
    const requestedReturnIso = parseIsoDateTime(searchParams.get('return'));
    const requestedReturn = searchParams.get('to') || requestedReturnIso?.date || null;
    const returnDate =
      requestedReturn && /^\d{4}-\d{2}-\d{2}$/.test(requestedReturn) && requestedReturn >= pickupDate
        ? requestedReturn
        : pickupDate;
    return {
      pickupDate,
      returnDate,
      pickupHour: parseHour(searchParams.get('pickupHour'), requestedPickupIso?.hour ?? DEFAULT_PICKUP_HOUR),
      returnHour: parseHour(searchParams.get('returnHour'), requestedReturnIso?.hour ?? DEFAULT_RETURN_HOUR),
    };
  });
  const plannerQuery = new URLSearchParams();
  if (searchParams.has('from') || searchParams.has('pickup')) {
    plannerQuery.set('from', selectedRentalRange.pickupDate);
    plannerQuery.set('to', selectedRentalRange.returnDate);
    plannerQuery.set('pickupHour', String(selectedRentalRange.pickupHour));
    plannerQuery.set('returnHour', String(selectedRentalRange.returnHour));
  }
  for (const key of ['hub', 'direction', 'point', 'promo', 'utm_source', 'utm_medium', 'utm_campaign']) {
    const value = searchParams.get(key);
    if (value) plannerQuery.set(key, value);
  }
  const initialSearchDates = useRef({ from: searchParams.get('from'), to: searchParams.get('to') });
  const [showAdjustedSchedule, setShowAdjustedSchedule] = useState(() => {
    const { from, to } = initialSearchDates.current;
    return Boolean(from && to && (
      from !== selectedRentalRange.pickupDate || to !== selectedRentalRange.returnDate
    ));
  });
  const [leadArea, setLeadArea] = useState(searchParams.get('area') || '');
  const [leadDate, setLeadDate] = useState(searchParams.get('from') || '');
  const [leadPhone, setLeadPhone] = useState('');
  const [leadVehicle, setLeadVehicle] = useState('');
  const [leadPassengers, setLeadPassengers] = useState('');
  const [leadNeed, setLeadNeed] = useState('');

  // ── derive available facet values from unfiltered data ──────────────────────
  const brands = useMemo(() => {
    const set = new Set(cars.map((c) => c.brand).filter(Boolean));
    return Array.from(set).sort();
  }, [cars]);

  const availableSeats = useMemo(() => {
    const set = new Set(cars.map((c) => c.seats));
    return Array.from(set).sort((a, b) => a - b);
  }, [cars]);

  const hasDiesel = useMemo(() => cars.some((c) => c.fuel === 'Dầu'), [cars]);

  const offers = useMemo(() => new Map(cars.map(car => [
    car.id, scheduledOffer(car, selectedRentalRange, handover, rules, searchParams),
  ] as const)), [cars, selectedRentalRange, handover, rules, searchParams]);
  const withinBudget = useMemo(() => limit
    ? cars.filter(car => (offers.get(car.id)?.cost?.total ?? Infinity) <= Number(limit[0]))
    : cars, [cars, limit, offers]);

  // ── counts for chips (apply other active filters, not this dimension) ───────
  const brandCounts = useMemo(() => {
    const base = withinBudget.filter((c) =>
      (fuelFilter === 'all' || c.fuel === fuelFilter) &&
      (seatsFilter === 'all' || c.seats === Number(seatsFilter))
    );
    const map: Record<string, number> = {};
    brands.forEach((b) => { map[b] = base.filter((c) => c.brand === b).length; });
    return map;
  }, [withinBudget, brands, fuelFilter, seatsFilter]);

  const seatCounts = useMemo(() => {
    const base = withinBudget.filter((c) =>
      (brandFilter === 'all' || c.brand === brandFilter) &&
      (fuelFilter === 'all' || c.fuel === fuelFilter)
    );
    const map: Record<number, number> = {};
    availableSeats.forEach((s) => { map[s] = base.filter((c) => c.seats === s).length; });
    return map;
  }, [withinBudget, availableSeats, brandFilter, fuelFilter]);

  const fuelCounts = useMemo(() => {
    const base = withinBudget.filter((c) =>
      (brandFilter === 'all' || c.brand === brandFilter) &&
      (seatsFilter === 'all' || c.seats === Number(seatsFilter))
    );
    return {
      Điện: base.filter((c) => c.fuel === 'Điện').length,
      Xăng: base.filter((c) => c.fuel === 'Xăng').length,
      Dầu:  base.filter((c) => c.fuel === 'Dầu').length,
    };
  }, [withinBudget, brandFilter, seatsFilter]);

  const totalFuelCounts = useMemo(() => ({
    Điện: withinBudget.filter((c) => c.fuel === 'Điện').length,
    Xăng: withinBudget.filter((c) => c.fuel === 'Xăng').length,
    Dầu: withinBudget.filter((c) => c.fuel === 'Dầu').length,
  }), [withinBudget]);

  const filterTrackingReady = useRef(false);
  useEffect(() => {
    if (!filterTrackingReady.current) {
      filterTrackingReady.current = true;
      return;
    }
    trackEvent('filter_cars', {
      hub: areaFilter,
      brand: brandFilter,
      fuel: fuelFilter,
      seats: seatsFilter,
      budget: budgetFilter,
      max_total: limit?.[0],
      sort: sortBy,
    });
  }, [areaFilter, brandFilter, budgetFilter, fuelFilter, seatsFilter, sortBy, limit]);

  useEffect(() => {
    if (cars.length === 0) return undefined;
    const canonical = 'https://www.carmatch.vn/xe';
    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.dataset.fleetStructuredData = 'true';
    script.text = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      '@id': `${canonical}#fleet`,
      name: 'Danh sách xe tự lái Car Match tại Hà Nội',
      numberOfItems: cars.length,
      itemListElement: cars.map((car, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        url: `${canonical}/${car.slug}`,
        name: car.name,
      })),
    });
    document.head.appendChild(script);
    return () => script.remove();
  }, [cars]);

  // ── filtered + sorted result ─────────────────────────────────────────────────
  const filtered = useMemo(() => {
    let r = [...withinBudget];
    if (brandFilter  !== 'all') r = r.filter((c) => c.brand === brandFilter);
    if (fuelFilter   !== 'all') r = r.filter((c) => c.fuel === fuelFilter);
    if (seatsFilter  !== 'all') {
      if (seatsFilter === '8+') r = r.filter((c) => c.seats >= 8);
      else r = r.filter((c) => c.seats === Number(seatsFilter));
    }
    if (budgetFilter === 'under-1m') r = r.filter((c) => c.price > 0 && c.price < 1_000_000);
    if (budgetFilter === '1m-1-5m') r = r.filter((c) => c.price >= 1_000_000 && c.price <= 1_500_000);
    if (budgetFilter === 'over-1-5m') r = r.filter((c) => c.price > 1_500_000);
    if (dateFilterActive && (unavailableVehicles.unavailableVehicleIds.length > 0 || unavailableVehicles.unavailableModels.length > 0)) {
      r = r.filter((c) =>
        !unavailableVehicles.unavailableVehicleIds.includes(c.id) &&
        !unavailableVehicles.unavailableModels.includes(c.name),
      );
    }
    if (sortBy === 'price-asc')  r.sort((a, b) => (a.price || 9_999_999) - (b.price || 9_999_999));
    if (sortBy === 'price-desc') r.sort((a, b) => (b.price || 0) - (a.price || 0));
    return r;
  }, [withinBudget, brandFilter, budgetFilter, fuelFilter, seatsFilter, sortBy, unavailableVehicles, dateFilterActive]);

  const activeCount =
    (limit ? 1 : 0) +
    (brandFilter  !== 'all' ? 1 : 0) +
    (fuelFilter   !== 'all' ? 1 : 0) +
    (seatsFilter  !== 'all' ? 1 : 0) +
    (budgetFilter !== 'all' ? 1 : 0) +
    (areaFilter !== 'all' ? 1 : 0);

  const querySummary = [
    searchParams.get('area') && `Nhận xe: ${searchParams.get('area')}`,
    searchParams.get('from') && `Nhận ngày: ${searchParams.get('from')}`,
    searchParams.get('to') && `Trả ngày: ${searchParams.get('to')}`,
    seatsFilter !== 'all' && `Số chỗ: ${seatsFilter}`,
    fuelFilter !== 'all' && `Nhiên liệu: ${fuelFilter}`,
    budgetFilter !== 'all' && `Ngân sách: ${budgetFilter === 'under-1m' ? 'dưới 1 triệu/ngày' : budgetFilter === '1m-1-5m' ? '1–1,5 triệu/ngày' : 'trên 1,5 triệu/ngày'}`,
  ].filter(Boolean);

  const leadFilterSummary = useMemo(() => [
    limit && `Tổng kỳ thuê ${limit[1].toLowerCase()}`,
    brandFilter !== 'all' && `Hãng xe: ${brandFilter}`,
    fuelFilter !== 'all' && `Nhiên liệu: ${fuelFilter}`,
    seatsFilter !== 'all' && `Số chỗ: ${seatsFilter}`,
    budgetFilter !== 'all' && `Ngân sách: ${budgetFilter === 'under-1m' ? 'dưới 1 triệu/ngày' : budgetFilter === '1m-1-5m' ? '1–1,5 triệu/ngày' : 'trên 1,5 triệu/ngày'}`,
    areaFilter !== 'all' && `Điểm nhận: ${RENTAL_PICKUP_AREAS.find((item) => item.id === areaFilter)?.label || areaFilter}`,
    sortBy !== 'default' && `Sắp xếp: ${sortBy === 'price-asc' ? 'giá thấp trước' : 'giá cao trước'}`,
  ].filter(Boolean), [areaFilter, brandFilter, budgetFilter, fuelFilter, seatsFilter, sortBy, limit]);

  const fleetZaloMessage = useMemo(() => [
    'Xin chào Car Match, tôi cần thuê xe tự lái tại Hà Nội.',
    leadArea.trim() ? `Khu vực nhận xe: ${leadArea.trim()}` : 'Khu vực nhận xe: cần tư vấn',
    leadDate ? `Ngày dự kiến nhận xe: ${leadDate}` : 'Ngày dự kiến nhận xe: cần tư vấn',
    leadPhone.trim() ? `Số điện thoại/Zalo: ${leadPhone.trim()}` : null,
    leadVehicle.trim() ? `Dòng xe mong muốn: ${leadVehicle.trim()}` : null,
    leadPassengers.trim() ? `Số người/hành lý: ${leadPassengers.trim()}` : 'Số người/hành lý: chưa chắc',
    leadNeed.trim() ? `Nhu cầu chuyến đi: ${leadNeed.trim()}` : 'Nhu cầu chuyến đi: cần Car Match gợi ý xe phù hợp',
    leadFilterSummary.length ? `Bộ lọc đang xem: ${leadFilterSummary.join(', ')}` : null,
    `Số xe đang xem sau lọc: ${filtered.length}`,
    '',
    'Car Match kiểm tra giúp xe còn lịch trống, giá thuê, cọc và điểm giao nhận phù hợp ạ.',
  ].filter(Boolean).join('\n'), [
    filtered.length,
    leadArea,
    leadDate,
    leadFilterSummary,
    leadNeed,
    leadPassengers,
    leadPhone,
    leadVehicle,
  ]);

  const fleetZaloHref = buildZaloHref(fleetZaloMessage);

  const handleLeadSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    trackZaloClick('fleet_quick_lead_form', {
      area: leadArea || null,
      pickup_date: leadDate || null,
      phone_provided: Boolean(leadPhone.trim()),
      requested_vehicle: leadVehicle || null,
      passengers: leadPassengers || null,
      need: leadNeed || null,
      filtered_count: filtered.length,
      brand_filter: brandFilter,
      fuel_filter: fuelFilter,
      seats_filter: seatsFilter,
    });
    window.open(fleetZaloHref, '_blank', 'noopener,noreferrer');
  };

  const resetAll = () => setSearchParams(prev => {
    const n = new URLSearchParams(prev);
    ['brand', 'fuelFilter', 'seatFilter', 'sort', 'budget', 'maxTotal', 'hub', 'area', 'direction', 'point'].forEach(k => n.delete(k));
    return n;
  }, { replace: true });

  return (
    <div className="min-h-screen bg-slate-50 pb-24 text-slate-950 sm:pb-0" style={{ fontFamily: "'Be Vietnam Pro', 'Inter', sans-serif" }}>
      <Navbar />
      <ZaloFAB />
      <MobileConversionBar
        source="fleet"
        primaryHref="#fleet-results"
        primaryLabel="Xem xe & đặt trực tiếp"
        primaryKind="direct"
        note="Chọn xe để xem tổng giá theo lịch"
      />

      {/* ── Header ── */}
      <main id="main-content">
      <div className="border-b border-slate-100 bg-white pt-24 pb-4 sm:pb-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="mb-2 text-sm font-semibold uppercase tracking-[0.14em] text-brand-600">Đội xe Car Match</p>
              <h1 className="max-w-3xl text-3xl font-semibold tracking-tight text-slate-950 sm:text-5xl">
                Danh sách xe tự lái Hà Nội
              </h1>
              <p className="mt-3 text-base font-medium text-slate-500">
                {loading
                  ? 'Đang tải danh sách xe...'
                  : 'Chọn ngày và giờ để so tổng tiền thuê, phí giao nhận và hạn mức km của từng xe.'}
              </p>
            </div>
            <div className="hidden grid-cols-3 gap-2 sm:grid sm:w-[420px]">
              {[
                [loading ? '...' : `${cars.length}`, 'mẫu xe'],
                [`${totalFuelCounts['Điện'] || 0}`, 'xe điện'],
                [`${(totalFuelCounts['Xăng'] || 0) + (totalFuelCounts['Dầu'] || 0)}`, 'xe xăng/dầu'],
              ].map(([value, label]) => (
                <div key={label} className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
                  <div className="text-xl font-semibold tracking-tight text-slate-950">{value}</div>
                  <div className="mt-0.5 text-xs font-medium uppercase tracking-wide text-slate-600">{label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-7">
        {querySummary.length > 0 && (
          <div className="mb-5 grid gap-3 rounded-2xl border border-brand-100 bg-brand-50 p-4 shadow-sm lg:grid-cols-[1fr_auto] lg:items-center">
            <div>
              <p className="text-sm font-semibold text-gray-900">Thông tin chuyến đi đã chọn</p>
              <p className="mt-1 text-sm leading-relaxed text-gray-600">{querySummary.join(' · ')}</p>
            </div>
            <a
              href="#fleet-results"
              onClick={() => trackCtaClick('fleet_query_results', { target_path: '#fleet-results' })}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-600 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-700"
              data-cta="fleet-query-results"
            >
              Xem xe còn lịch
            </a>
          </div>
        )}

        <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl">Chọn xe</h2>
            <p className="mt-1 text-sm font-medium text-slate-500">{loading ? 'Đang tải xe...' : `${filtered.length} xe phù hợp`}</p>
          </div>
          {activeCount > 0 && (
            <button onClick={resetAll} className="inline-flex w-fit items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-500 transition-colors hover:border-slate-300 hover:text-slate-900">
              <X className="h-3.5 w-3.5" /> Xóa lọc
            </button>
          )}
        </div>

        {showAdjustedSchedule && (
          <p role="status" className="mb-3 rounded-xl bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-950">
            Ngày bạn nhập đã qua hoặc ngày trả trước ngày nhận. Kiểm tra và chọn lại lịch bên dưới.
          </p>
        )}
        <DateRangeFilter
          analyticsSource="fleet_list"
          onFilter={setUnavailableVehicles}
          onActiveChange={setDateFilterActive}
          initialPickupDate={selectedRentalRange.pickupDate}
          initialReturnDate={selectedRentalRange.returnDate}
          initialPickupHour={selectedRentalRange.pickupHour}
          initialReturnHour={selectedRentalRange.returnHour}
          onRangeChange={(pickupDate, returnDate, pickupHour, returnHour) => {
            setShowAdjustedSchedule(false);
            setSelectedRentalRange({ pickupDate, returnDate, pickupHour, returnHour });
            setSearchParams(prev => {
              const next = new URLSearchParams(prev);
              next.set('from', pickupDate);
              next.set('to', returnDate);
              next.set('pickupHour', String(pickupHour));
              next.set('returnHour', String(returnHour));
              next.set('pickup', toIsoDateTime(pickupDate, pickupHour));
              next.set('return', toIsoDateTime(returnDate, returnHour));
              return next;
            }, { replace: true });
          }}
        />

        <div className="mb-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-slate-600">
          <label className="flex flex-wrap items-center gap-2 font-semibold text-slate-800">
            Tổng kỳ thuê
            <select className="min-h-11 rounded-xl border border-slate-200 bg-white px-3" value={limit?.[0] ?? ''} onChange={event => setTotalLimit(event.target.value)}>
              <option value="">Tất cả mức giá</option>
              {totalLimits.map(([value, label]) => <option value={value} key={value}>{label}</option>)}
            </select>
          </label>
          {limit && <span>Gồm giao nhận đã chọn, chưa trừ ưu đãi và chưa tính phí phát sinh.</span>}
        </div>

        <div className="mb-4 min-h-8" aria-live="polite">
          {dateFilterActive && !loading && (
            <div className="inline-flex rounded-full border border-brand-200 bg-brand-50 px-3 py-1.5 text-xs font-medium text-brand-700">
              {filtered.length} lựa chọn theo lịch · Chờ xác nhận từng xe
            </div>
          )}
        </div>

        <div className="mb-3">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Điểm nhận dự kiến</p>
          <div className="flex gap-2 overflow-x-auto pb-1 [&::-webkit-scrollbar]:hidden" style={{ scrollbarWidth: 'none' }}>
            <Chip active={areaFilter === 'all'} onClick={() => setAreaFilter('all')}>Tất cả khu vực</Chip>
            {RENTAL_PICKUP_AREAS.map((area) => (
              <Chip key={area.id} active={areaFilter === area.id} onClick={() => setAreaFilter(area.id)}>
                {area.label}
              </Chip>
            ))}
          </div>
          <p className="mt-1.5 text-xs leading-5 text-slate-500">Car Match xác nhận điểm giao nhận phù hợp với xe và lịch đã chọn.</p>
        </div>

        {/* ── Filter bar (Mioto-style) ── */}
        <div className="mb-6 flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-3 py-3 shadow-[0_12px_34px_rgba(15,23,42,0.05)]">
          {/* Scrollable chip row */}
          <div className="relative min-w-0 flex-1">
            <div className="overflow-x-auto pr-8 sm:pr-0 [&::-webkit-scrollbar]:hidden" style={{ scrollbarWidth: 'none' }}>
              <div className="flex min-w-max items-center gap-2">
                {/* Brand chips */}
                {brands.length > 1 && (
                  <>
                    <Chip active={brandFilter === 'all'} onClick={() => setBrandFilter('all')}>Tất cả</Chip>
                    {brands.map((b) => (
                      <Chip key={b} active={brandFilter === b} count={brandCounts[b]} onClick={() => setBrandFilter(b)}>{b}</Chip>
                    ))}
                    <span className="mx-1 h-6 w-px flex-shrink-0 bg-slate-200" />
                  </>
                )}
                {/* Fuel chips */}
                <Chip active={fuelFilter === 'Điện'} count={fuelCounts['Điện']} onClick={() => setFuelFilter(fuelFilter === 'Điện' ? 'all' : 'Điện')}>⚡ Điện</Chip>
                <Chip active={fuelFilter === 'Xăng'} count={fuelCounts['Xăng']} onClick={() => setFuelFilter(fuelFilter === 'Xăng' ? 'all' : 'Xăng')}>Xăng</Chip>
                {hasDiesel && <Chip active={fuelFilter === 'Dầu'} count={fuelCounts['Dầu']} onClick={() => setFuelFilter(fuelFilter === 'Dầu' ? 'all' : 'Dầu')}>Dầu</Chip>}
                <span className="mx-1 h-6 w-px flex-shrink-0 bg-slate-200" />
                {/* Seat chips */}
                {availableSeats.map((s) => (
                  <Chip
                    key={s}
                    active={seatsFilter === String(s)}
                    count={seatCounts[s]}
                    onClick={() => setSeatsFilter(seatsFilter === String(s) ? 'all' : String(s) as SeatsFilter)}
                  >
                    {s} chỗ
                  </Chip>
                ))}
                <span className="mx-1 h-6 w-px flex-shrink-0 bg-slate-200" />
                <Chip
                  active={budgetFilter === 'under-1m'}
                  onClick={() => setBudgetFilter(budgetFilter === 'under-1m' ? 'all' : 'under-1m')}
                >
                  Dưới 1 triệu
                </Chip>
                <Chip
                  active={budgetFilter === '1m-1-5m'}
                  onClick={() => setBudgetFilter(budgetFilter === '1m-1-5m' ? 'all' : '1m-1-5m')}
                >
                  1–1,5 triệu
                </Chip>
                <Chip
                  active={budgetFilter === 'over-1-5m'}
                  onClick={() => setBudgetFilter(budgetFilter === 'over-1-5m' ? 'all' : 'over-1-5m')}
                >
                  Trên 1,5 triệu
                </Chip>
              </div>
            </div>
            <div className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-white via-white/90 to-transparent sm:hidden" />
          </div>

          {/* Count + reset */}
          <div className="flex flex-shrink-0 items-center gap-2 border-l border-slate-100 pl-3">
            <select
              value={sortBy}
              onChange={(event) => setSortBy(event.target.value as SortOption)}
              aria-label="Sắp xếp danh sách xe"
              className="hidden h-9 rounded-full border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-700 outline-none transition-colors hover:border-slate-400 focus:border-brand-400 md:block"
            >
              <option value="default">Tối ưu</option>
              <option value="price-asc">Giá thấp nhất</option>
              <option value="price-desc">Giá cao nhất</option>
            </select>
            <span className="hidden whitespace-nowrap text-sm font-medium text-slate-500 sm:inline">
              {loading ? '...' : <><strong className="text-slate-950">{filtered.length}</strong> xe</>}
            </span>
            {/* Bộ lọc button */}
            <button
              onClick={() => setShowFilter(true)}
              className={`flex h-9 items-center gap-1.5 rounded-full border px-3.5 text-sm font-semibold transition-colors ${
                sortBy !== 'default'
                  ? 'bg-slate-950 text-white border-slate-950'
                  : 'border-slate-300 text-slate-700 hover:border-slate-500 bg-white'
              }`}
            >
              <SlidersHorizontal className="h-4 w-4" />
              Bộ lọc
              {sortBy !== 'default' && <span className="h-1.5 w-1.5 flex-shrink-0 rounded-full bg-white" />}
            </button>
          </div>
        </div>

        {/* ── Bộ lọc modal ── */}
        {showFilter && (
          <div
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/50"
            onClick={(e) => { if (e.target === e.currentTarget) setShowFilter(false); }}
          >
            <div className="bg-white rounded-t-2xl sm:rounded-2xl w-full sm:max-w-md shadow-2xl">
              {/* Header */}
              <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
                <h3 className="font-bold text-gray-900 text-base">Bộ lọc nâng cao</h3>
                <button type="button" onClick={() => setShowFilter(false)} className="p-1.5 rounded-full hover:bg-gray-100 transition-colors">
                  <X className="w-5 h-5 text-gray-500" />
                </button>
              </div>

              <div className="px-5 py-4 space-y-6 max-h-[60vh] overflow-y-auto">
                {/* Sắp xếp */}
                <div>
                  <p className="text-sm font-bold text-gray-900 mb-3">Sắp xếp</p>
                  <div className="flex flex-col gap-3">
                    {([
                      ['default', 'Tối ưu (mặc định)'],
                      ['price-asc', 'Giá thấp trước'],
                      ['price-desc', 'Giá cao trước'],
                    ] as const).map(([val, label]) => (
                      <label key={val} className="flex items-center gap-3 cursor-pointer">
                        <input
                          type="radio"
                          name="sort"
                          checked={sortBy === val}
                          onChange={() => setSortBy(val)}
                          className="w-4 h-4 accent-gray-900 cursor-pointer"
                        />
                        <span className="text-sm text-gray-700">{label}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Nhiên liệu */}
                <div>
                  <p className="text-sm font-bold text-gray-900 mb-3">Nhiên liệu</p>
                  <div className="flex gap-2 flex-wrap">
                    {([
                      ['all', 'Tất cả'],
                      ['Điện', '⚡ Điện'],
                      ['Xăng', 'Xăng'],
                      ...(hasDiesel ? [['Dầu', 'Dầu']] : []),
                    ] as [FuelFilter, string][]).map(([val, label]) => (
                      <button
                        key={val}
                        type="button"
                        onClick={() => setFuelFilter(val)}
                        className={`px-4 py-2 rounded-full text-sm border transition-colors ${
                          fuelFilter === val ? 'bg-gray-900 text-white border-gray-900' : 'border-gray-200 text-gray-600 hover:border-gray-400'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Số chỗ */}
                <div>
                  <p className="text-sm font-bold text-gray-900 mb-3">Số chỗ</p>
                  <div className="flex gap-2 flex-wrap">
                    {([
                      ['all', 'Tất cả'],
                      ...availableSeats.map((s) => [String(s), `${s} chỗ`]),
                    ] as [SeatsFilter, string][]).map(([val, label]) => (
                      <button
                        key={val}
                        type="button"
                        onClick={() => setSeatsFilter(val)}
                        className={`px-4 py-2 rounded-full text-sm border transition-colors ${
                          seatsFilter === val ? 'bg-gray-900 text-white border-gray-900' : 'border-gray-200 text-gray-600 hover:border-gray-400'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Footer CTA */}
              <div className="border-t border-gray-100 px-5 py-4 flex gap-3">
                <button
                  type="button"
                  onClick={() => { resetAll(); setShowFilter(false); }}
                  className="flex-1 py-3 border border-gray-200 rounded-xl text-sm font-semibold text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  Đặt lại
                </button>
                <button
                  type="button"
                  onClick={() => setShowFilter(false)}
                  className="flex-1 py-3 bg-gray-900 text-white rounded-xl text-sm font-bold hover:bg-gray-800 transition-colors"
                >
                  Xem {filtered.length} xe
                </button>
              </div>
            </div>
          </div>
        )}

        <div id="fleet-results" className="scroll-mt-24" />

        {/* ── Grid ── */}
        {loading ? (
          <div className="grid grid-cols-1 gap-5 pb-16 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => <SkeletonCard key={i} />)}
          </div>
        ) : error ? (
          <div className="text-center py-24">
            <p className="text-gray-500 mb-4">{error}</p>
            <a href={fleetZaloHref} target="_blank" rel="noopener noreferrer"
              onClick={() => trackZaloClick('fleet_error_state')}
              className="px-5 py-2.5 bg-brand-600 text-white rounded-xl text-sm font-semibold hover:bg-brand-700 transition-colors">
              Liên hệ qua Zalo
            </a>
          </div>
        ) : limit && !filtered.length ? (
          <div className="py-8 text-center" role="status">
            <p>{failed ? 'Chưa tải được giá theo lịch.' : !rules ? 'Đang kiểm tra giá…'
              : !cars.some(car => offers.get(car.id)?.cost) ? 'Chưa tính được giá cho lịch này. Kiểm tra ngày giờ hoặc điều kiện thuê dịp lễ.'
              : 'Chưa có xe phù hợp với tổng tiền và bộ lọc đã chọn.'}</p>
            <button className="min-h-11 font-bold text-brand-700 underline" onClick={() => setTotalLimit('')}>Bỏ giới hạn tổng tiền, giữ lịch thuê</button>
          </div>
        ) : filtered.length > 0 ? (
          <div className="grid grid-cols-1 gap-5 pb-16 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filtered.map((car, index) => (
              <CarCard
                key={car.id}
                car={car}
                mode="listing"
                source="fleet_list"
                rentalRange={selectedRentalRange}
                offer={offers.get(car.id)}
                pricingUnavailable={failed}
                availabilityChecked={dateFilterActive}
                position={index + 1}
              />
            ))}
          </div>
        ) : (
          <div className="mx-auto max-w-xl rounded-2xl border border-slate-200 bg-white px-5 py-10 text-center shadow-sm">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <SlidersHorizontal className="w-7 h-7 text-gray-400" />
            </div>
            <h3 className="text-gray-900 font-semibold text-lg mb-2">Nhận gợi ý xe tương đương</h3>
            <p className="text-gray-500 text-sm mb-6">Để lại số Zalo và dòng xe cần thuê. Car Match sẽ kiểm tra lịch phù hợp.</p>
            <form onSubmit={handleLeadSubmit} className="grid gap-2 sm:grid-cols-2">
              <label className="block text-left">
                <span className="sr-only">Số điện thoại hoặc Zalo</span>
                <input
                  required
                  type="tel"
                  inputMode="tel"
                  value={leadPhone}
                  onChange={(event) => setLeadPhone(event.target.value)}
                  placeholder="Số điện thoại / Zalo"
                  className="h-11 w-full rounded-xl border border-slate-200 px-3 text-sm outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100"
                />
              </label>
              <label className="block text-left">
                <span className="sr-only">Dòng xe mong muốn</span>
                <input
                  required
                  value={leadVehicle}
                  onChange={(event) => setLeadVehicle(event.target.value)}
                  placeholder="Dòng xe mong muốn"
                  className="h-11 w-full rounded-xl border border-slate-200 px-3 text-sm outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100"
                />
              </label>
              <button type="submit" className="h-11 rounded-xl bg-brand-600 px-4 text-sm font-semibold text-white hover:bg-brand-700 sm:col-span-2">
                Gửi nhu cầu qua Zalo
              </button>
            </form>
            <div className="mt-4 flex gap-3 justify-center">
              <button
                onClick={resetAll}
                className="px-5 py-2.5 border border-gray-200 text-gray-700 rounded-xl text-sm hover:bg-gray-50 transition-colors"
              >
                Xóa bộ lọc
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <nav aria-label="So sánh theo nhu cầu" className="mb-5 flex flex-wrap gap-2">
          {[
            ['/xe/vf3', 'So các đời VF3'],
            ['/xe/vinfast-vf5', 'So các bản VF5'],
            ['/cong-cu/tim-xe-tu-lai-tuong-tu', 'Tìm xe tương tự theo mẫu'],
            ['/blog/thue-xe-tu-lai-can-giay-to-va-coc-bao-nhieu', 'Giấy tờ và cọc'],
            ['/cong-cu/tinh-chi-phi-thue-xe-tu-lai', 'Tính chi phí chuyến đi'],
            ['/tai-lieu/so-sanh-cop-xe-thue-theo-vali', 'So cốp xe theo vali'],
            ['/thue-xe-4-cho-tu-lai-ha-noi', 'So giá xe 4 chỗ'],
            ['/thue-xe-5-cho-tu-lai-ha-noi', 'So giá xe 5 chỗ'],
            ['/thue-xe-9-cho-tu-lai-ha-noi', 'Hỏi giá xe 8–9 chỗ'],
            ['/giao-nhan-xe-tu-lai-ha-noi', 'Phí giao nhận xe'],
            ['/thue-xe-tu-lai-theo-tuan-ha-noi', 'Thuê theo tuần'],
            ['/thue-xe-thay-the-khi-sua-oto-ha-noi', 'Xe thay thế khi sửa ô tô'],
          ].map(([path, label]) => (
            <a key={path} href={plannerQuery.size ? path + '?' + plannerQuery : path}
              className="inline-flex min-h-11 items-center rounded-full border border-brand-100 px-4 text-sm font-semibold text-brand-700 hover:bg-brand-50">
              {label}
            </a>
          ))}
        </nav>
        <form
          onSubmit={handleLeadSubmit}
          className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
          aria-label="Gửi nhu cầu thuê xe nhanh qua Zalo"
        >
          <div className="flex items-start justify-between gap-4 mb-3">
            <div>
              <p className="text-sm font-bold text-gray-900">Chưa chắc nên thuê xe nào?</p>
              <p className="mt-0.5 text-xs text-gray-500">Điền thông tin — Car Match kiểm tra xe trống và báo giá qua Zalo.</p>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <a
                href={PHONE_LINK}
                onClick={() => trackPhoneClick('fleet_advice_banner')}
                className="inline-flex items-center gap-1.5 rounded-xl border border-gray-200 px-3 py-2 text-xs font-semibold text-gray-700 transition-colors hover:bg-gray-50"
              >
                <Phone className="h-3.5 w-3.5" />
                Gọi ngay
              </a>
              <a
                href="/thue-xe-thang"
                onClick={() => trackCtaClick('fleet_monthly_banner', { target_path: '/thue-xe-thang' })}
                className="hidden sm:inline-flex items-center rounded-xl border border-brand-200 bg-brand-50 px-3 py-2 text-xs font-semibold text-brand-700 transition-colors hover:bg-brand-100"
              >
                Thuê theo tháng
              </a>
              <Link
                to="/thue-xe-dien-ha-noi"
                onClick={() => trackCtaClick('fleet_electric_hub', { target_path: '/thue-xe-dien-ha-noi' })}
                className="hidden items-center rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-800 transition-colors hover:bg-emerald-100 lg:inline-flex"
              >
                Hướng dẫn thuê xe điện
              </Link>
              <Link
                to="/thue-xe-7-cho-tu-lai-ha-noi"
                onClick={() => trackCtaClick('fleet_seven_seat_hub', { target_path: '/thue-xe-7-cho-tu-lai-ha-noi' })}
                className="hidden items-center rounded-xl border border-orange-200 bg-orange-50 px-3 py-2 text-xs font-semibold text-orange-800 transition-colors hover:bg-orange-100 xl:inline-flex"
              >
                So sánh xe 7 chỗ
              </Link>
            </div>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="grid flex-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
              <label className="block">
                <span className="sr-only">Khu vực nhận xe</span>
                <input
                  value={leadArea}
                  onChange={(event) => setLeadArea(event.target.value)}
                  placeholder="Khu vực nhận xe"
                  className="h-10 w-full rounded-xl border border-gray-200 bg-slate-50 px-3 text-sm text-gray-800 outline-none transition-colors focus:border-brand-400 focus:bg-white focus:ring-2 focus:ring-brand-100"
                />
              </label>
              <label className="block">
                <span className="sr-only">Ngày nhận xe dự kiến</span>
                <div className="relative h-10 w-full">
                  <div className="h-10 w-full rounded-xl border border-gray-200 bg-slate-50 px-3 text-sm text-gray-800 flex items-center pointer-events-none">
                    {leadDate ? leadDate.split('-').reverse().join('/') : 'Ngày nhận xe'}
                  </div>
                  <input
                    type="date"
                    value={leadDate}
                    onChange={(event) => setLeadDate(event.target.value)}
                    onClick={(event) => (event.currentTarget as HTMLInputElement & { showPicker?(): void }).showPicker?.()}
                    className="absolute inset-0 opacity-0 w-full cursor-pointer"
                  />
                </div>
              </label>
              <label className="block">
                <span className="sr-only">Số người và hành lý</span>
                <input
                  value={leadPassengers}
                  onChange={(event) => setLeadPassengers(event.target.value)}
                  placeholder="Số người / hành lý"
                  className="h-10 w-full rounded-xl border border-gray-200 bg-slate-50 px-3 text-sm text-gray-800 outline-none transition-colors focus:border-brand-400 focus:bg-white focus:ring-2 focus:ring-brand-100"
                />
              </label>
              <label className="block">
                <span className="sr-only">Nhu cầu chuyến đi</span>
                <input
                  value={leadNeed}
                  onChange={(event) => setLeadNeed(event.target.value)}
                  placeholder="Đi tỉnh, nội thành..."
                  className="h-10 w-full rounded-xl border border-gray-200 bg-slate-50 px-3 text-sm text-gray-800 outline-none transition-colors focus:border-brand-400 focus:bg-white focus:ring-2 focus:ring-brand-100"
                />
              </label>
            </div>
            <button
              type="submit"
              className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-xl bg-brand-600 px-5 text-sm font-semibold text-white transition-colors hover:bg-brand-700"
              data-cta="fleet-quick-lead-zalo"
            >
              <MessageCircle className="h-4 w-4" />
              Gửi Zalo
            </button>
          </div>
        </form>
      </div>

      </main>
      <Footer />
    </div>
  );
}
