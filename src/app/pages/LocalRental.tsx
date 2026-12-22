import BlogGuideLink from '@/app/components/BlogGuideLink';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router';
import {
  ArrowRight,
  Building2,
  CalendarCheck2,
  Car,
  CheckCircle2,
  FileCheck2,
  Luggage,
  MapPin,
  MessageCircle,
  Phone,
  Plane,
  Sparkles,
} from 'lucide-react';
import { formatPrice, type Car as CarModel } from '@/data/cars';
import { calculateRentalPricingUnits, type RentalSchedule } from '@/lib/rentalDuration';
import {
  getLocalRentalArea,
  type LocalRentalAreaSlug,
} from '@/data/localRentalAreas';
import { useVehicles } from '@/hooks/useVehicles';
import { useSEO } from '@/hooks/useSEO';
import { trackCtaClick, trackLocalRentalEvent, trackPhoneClick, trackZaloClick } from '@/lib/analytics';
import { optimizedImageSrcSet, optimizedImageUrl } from '@/lib/imageUrl';
import { vehicleImageAlt } from '@/lib/imageAlt';
import { getLocalHubData } from '@/data/localHubsData';
import { BOOKING_PICKUP_LOCATIONS } from '@/data/bookingPickupLocations';
import { groupLocalRentalCars } from '@/data/localRentalFleet.ts';
import { LOCAL_RENTAL_MOBILE_HERO_MEDIA, LOCAL_RENTAL_MOBILE_HERO_SIZES, localRentalMobileHeroSrcSet } from '@/data/localRentalImages';
import { initialHandover, meetingProfiles } from '@/data/localMeeting';
import { handoverCost, setHandoverParams, type Handover } from '@/lib/rentalHandover';
import { initialSchedule, isValidRange, planCost } from '@/lib/rentalPlanner';
import { holidayPolicy, loadHolidayRules, type HolidayPricingRule } from '@/lib/rentalPricing';
import LocalMeetingPanel, { meetingSummary } from '../components/LocalMeetingPanel';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import CarCard from '../components/CarCard';
import DateRangeFilter, { type AvailabilityResult } from '../components/DateRangeFilter';
import { LocalRentalQuickAnswer, LocalRentalPlanner } from '../components/LocalRentalDecisionTools';
import type { BookingOpenRequest } from '../components/BookingWidget';

const SITE_URL = 'https://www.carmatch.vn';
const ZALO_LINK = 'https://zalo.me/0971163290';
const PHONE_LINK = 'tel:0971163290';
const FLEET_FILTERS = [
  ['all', 'Tất cả'],
  ['electric', 'Xe điện'],
  ['five-seat', '4–5 chỗ'],
  ['seven-seat', '7 chỗ'],
] as const;
type FleetFilter = typeof FLEET_FILTERS[number][0];

export default function LocalRental({ areaSlug }: { areaSlug: LocalRentalAreaSlug }) {
  return <LocalRentalPage key={areaSlug} areaSlug={areaSlug} />;
}

function LocalRentalPage({ areaSlug }: { areaSlug: LocalRentalAreaSlug }) {
  const area = getLocalRentalArea(areaSlug);
  if (!area) throw new Error(`Unknown local rental area: ${areaSlug}`);

  const hub = getLocalHubData(area.slug);
  const profile = meetingProfiles[area.slug];
  const compareSchedule = !!profile || area.slug === 'cau-giay';
  // A prerendered select can otherwise accept a change before React has attached its handlers.
  const [meetingReady, setMeetingReady] = useState(false);
  const [zone, setZone] = useState(profile?.zones[0]);
  const [handover, setHandover] = useState<Handover | undefined>(() => profile && initialHandover(profile));
  const meeting = zone && handover ? { zone, handover, onChange: setHandover } : undefined;
  const [savedSchedule, setSavedSchedule] = useState<RentalSchedule>();
  const [rentalSchedule, setRentalSchedule] = useState<RentalSchedule>();
  const [rules, setRules] = useState<HolidayPricingRule[] | null>();
  useEffect(() => {
    if (!profile) return;
    const params = new URLSearchParams(window.location.search);
    setHandover(initialHandover(profile, params));
    const schedule = initialSchedule(params, 1);
    if (schedule.pickupDate === params.get('from') && schedule.returnDate === params.get('to') && isValidRange(schedule)) {
      setSavedSchedule(schedule);
      setRentalSchedule(schedule);
    }
    const selectedZone = profile.zones.find(z => z.name === params.get('zone'));
    if (selectedZone) setZone(selectedZone);
    setMeetingReady(true);
    let cancelled = false;
    loadHolidayRules().then(data => { if (!cancelled) setRules(data); })
      .catch(() => { if (!cancelled) setRules(null); });
    return () => { cancelled = true; };
  }, [profile]);
  const localPickup = BOOKING_PICKUP_LOCATIONS.find((location) => location.id === hub.selfPickupId);
  const areaMapHref = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${area.name}, ${area.slug === 'ecopark' ? 'Hưng Yên' : 'Hà Nội'}`)}`;
  const { cars: catalog, loading } = useVehicles();
  const modelGroups = useMemo(() => groupLocalRentalCars(catalog, hub.recommendedModels), [catalog, hub]);
  const eligibleCars = useMemo(() => modelGroups.flatMap(({ vehicles }) => vehicles), [modelGroups]);
  const [fleetFilter, setFleetFilter] = useState<FleetFilter>('all');
  const [selectedCarId, setSelectedCarId] = useState('');
  const [variantByModel, setVariantByModel] = useState<Record<string, string>>({});
  const [showAllModels, setShowAllModels] = useState(false);
  const [availability, setAvailability] = useState<AvailabilityResult>({ unavailableVehicleIds: [], unavailableModels: [] });
  const [availabilityChecked, setAvailabilityChecked] = useState(false);
  const [dateRequest, setDateRequest] = useState<BookingOpenRequest | null>(null);
  const dateRequestId = useRef(0);
  const [bookingVisible, setBookingVisible] = useState(false);
  const [bookingDialogOpen, setBookingDialogOpen] = useState(false);
  const selectedCar = eligibleCars.find((car) => car.id === selectedCarId) || eligibleCars[0];
  const pricedSchedule = rentalSchedule && calculateRentalPricingUnits(
    rentalSchedule.pickupDate,
    rentalSchedule.pickupHour,
    rentalSchedule.returnDate,
    rentalSchedule.returnHour,
  ).priceDays > 0 ? rentalSchedule : undefined;
  const hasLiveAvailability = availabilityChecked && !loading && eligibleCars.length > 0;
  const isBusy = (car: CarModel) => hasLiveAvailability && (
    availability.unavailableVehicleIds.includes(car.id) || availability.unavailableModels.includes(car.name)
  );
  const fleetParams = new URLSearchParams();
  const canQuote = rules && pricedSchedule && holidayPolicy(rules, pricedSchedule.pickupDate, pricedSchedule.returnDate).allowed;
  if (meeting) setHandoverParams(fleetParams, meeting.handover);
  else if (compareSchedule && localPickup) fleetParams.set('hub', localPickup.id);
  if (pricedSchedule) {
    fleetParams.set('from', pricedSchedule.pickupDate);
    fleetParams.set('to', pricedSchedule.returnDate);
    fleetParams.set('pickupHour', String(pricedSchedule.pickupHour));
    fleetParams.set('returnHour', String(pricedSchedule.returnHour));
  }
  const fleetHref = fleetParams.size ? `/xe?${fleetParams}` : '/xe';
  const matchesFilter = (car: typeof selectedCar) => {
    if (fleetFilter === 'electric') return car.fuel === 'Điện';
    if (fleetFilter === 'five-seat') return car.seats <= 5;
    if (fleetFilter === 'seven-seat') return car.seats >= 7;
    return true;
  };
  const filteredGroups = modelGroups.flatMap(({ key, vehicles }) => {
    const variants = vehicles.filter(matchesFilter);
    if (!variants.length) return [];
    const car = variants.find(({ id }) => id === variantByModel[key]) ?? variants[0];
    return [{ key, variants, car }];
  });
  const visibleGroups = fleetFilter === 'all' && !showAllModels ? filteredGroups.slice(0, 6) : filteredGroups;
  const startingPrice = modelGroups.length ? Math.min(...modelGroups.map(({ vehicles }) => vehicles[0].price)) : null;
  const heroCar = modelGroups.map(({ vehicles }) => vehicles[0]).find((car) => car.images[0]);
  const [initialHeroPhoto] = useState(() => heroCar && { vehicleId: heroCar.id, src: heroCar.images[0] });
  const heroPhoto = initialHeroPhoto && initialHeroPhoto.vehicleId === heroCar?.id ? initialHeroPhoto.src : heroCar?.images[0];
  const mobileHeroSrcSet = heroPhoto && localRentalMobileHeroSrcSet(heroPhoto);
  const heroPhotoSrcSet = heroPhoto && !mobileHeroSrcSet
    ? optimizedImageSrcSet(heroPhoto, [400, 640, 960, 1280], 72)
    : undefined;
  useSEO({
    title: area.seoTitle,
    description: area.description,
    canonical: `${SITE_URL}${area.path}`,
    ogImage: heroPhoto ? new URL(heroPhoto, SITE_URL).href : undefined,
    ogImageAlt: heroCar ? `${heroCar.name} trong danh mục thuê xe Car Match` : undefined,
  });
  const nearbyAreas = area.nearbySlugs.flatMap((slug) => {
    const nearbyArea = getLocalRentalArea(slug);
    return nearbyArea ? [nearbyArea] : [];
  });
  const source = `local_${area.slug.replace(/-/g, '_')}`;
  const hasTrackedView = useRef(false);
  const hasTrackedCatalog = useRef(false);
  const catalogRef = useRef<HTMLElement>(null);
  const selectedVehicleId = selectedCar?.id;
  useEffect(() => {
    if (hasTrackedView.current) return;
    hasTrackedView.current = true;
    trackLocalRentalEvent('area_landing_view', areaSlug, selectedVehicleId);
  }, [areaSlug, selectedVehicleId]);
  useEffect(() => {
    if (!catalogRef.current || !eligibleCars.length || hasTrackedCatalog.current) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      hasTrackedCatalog.current = true;
      trackLocalRentalEvent('vehicle_list_view', areaSlug);
      observer.disconnect();
    });
    observer.observe(catalogRef.current);
    return () => observer.disconnect();
  }, [areaSlug, eligibleCars.length]);
  const zaloHref = `${ZALO_LINK}?text=${encodeURIComponent(
    `Tôi muốn thuê ${selectedCarId && selectedCar ? selectedCar.name : 'xe tự lái'} tại ${area.name}. ${meeting ? meetingSummary(meeting) + '. ' : ''}Nhờ Car Match kiểm tra lịch và cách nhận xe.`,
  )}`;
  const handleSelectCar = (carId: string) => {
    const nextCar = eligibleCars.find(({ id }) => id === carId);
    if (pricedSchedule && nextCar && isBusy(nextCar)) {
      document.getElementById('local-schedule-compare')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    setSelectedCarId(carId);
    const group = modelGroups.find(({ vehicles }) => vehicles.some(({ id }) => id === carId));
    if (group) setVariantByModel((current) => ({ ...current, [group.key]: carId }));
    trackCtaClick(`${source}_vehicle_select`, { vehicle_id: carId });
    trackLocalRentalEvent('vehicle_select', areaSlug, carId);
    if (pricedSchedule) {
      setDateRequest({
        id: ++dateRequestId.current,
        source: `${source}_price_compare`,
        vehicleId: carId,
        action: 'quote',
        rentalSchedule: pricedSchedule,
      });
    }
    window.requestAnimationFrame(() => document.getElementById('booking-tool')?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
  };
  const changeFilter = (filter: FleetFilter) => {
    setFleetFilter(filter);
    trackCtaClick(`${source}_vehicle_filter`, { filter });
  };
  const openDates = (placement: 'catalog' | 'sticky') => {
    if (!selectedCar) return;
    const requestSource = `${source}_${placement}_calendar`;
    trackCtaClick(requestSource, { vehicle_id: selectedCar.id });
    setDateRequest({ id: ++dateRequestId.current, source: requestSource, vehicleId: selectedCar.id, action: 'calendar' });
  };
  const handleZalo = (placement: 'hero' | 'faq') => {
    trackZaloClick(`${source}_${placement}`, { area_slug: areaSlug, vehicle_id: selectedVehicleId });
    trackLocalRentalEvent('zalo_click', areaSlug, selectedVehicleId, placement);
  };

  return (
    <div className="min-h-screen bg-white pb-24 text-slate-950 sm:pb-0">
      <Navbar collapseAtLg useServerSnapshot />
      <main id="main-content">
        <section className="relative overflow-hidden bg-[#f4f5f9] pt-16 text-slate-950">
          <>
            <div className="absolute -left-40 top-10 h-96 w-96 rounded-full bg-white blur-3xl" />
            <div className="absolute -right-28 bottom-0 h-80 w-80 rounded-full bg-brand-100/70 blur-3xl" />
          </>
          <div className="relative mx-auto max-w-7xl px-4 pb-6 pt-3 sm:px-6 sm:py-12 lg:px-8 lg:py-16">
            <nav aria-label="Đường dẫn" className="mb-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-slate-600 sm:mb-8 sm:text-sm">
              <Link to="/" className="hover:text-brand-700">Trang chủ</Link><span aria-hidden="true">/</span>
              <Link to="/xe" className="hover:text-brand-700">Thuê xe tự lái</Link><span aria-hidden="true">/</span>
              <span aria-current="page" className="text-slate-800">{area.shortName}</span>
            </nav>
            <div className="grid items-center gap-4 lg:grid-cols-[1.02fr_0.98fr] lg:gap-14">
              <div>
                <div className="mb-5 hidden items-center gap-2 rounded-full border border-brand-200 bg-white/90 px-3.5 py-2 text-xs font-extrabold uppercase tracking-[0.12em] text-brand-700 shadow-sm lg:inline-flex">
                  <MapPin className="h-4 w-4 shrink-0" /> Khu vực {area.shortName} · {area.slug === 'vinhomes-ocean-park' ? 'Hà Nội và Hưng Yên' : area.slug === 'ecopark' ? 'Hưng Yên' : 'Hà Nội'}
                </div>
                <h1 className="max-w-3xl text-[2.0625rem] font-black leading-[1.13] tracking-[-0.035em] sm:text-5xl lg:text-[4.15rem]">
                  Thuê xe tự lái {area.name}{area.slug === 'vinhomes-ocean-park' ? ' 1, 2 và 3' : area.slug === 'ecopark' ? ', Hưng Yên' : ', Hà Nội'}
                </h1>
                <div className="mt-2 text-base font-black leading-snug text-brand-700 sm:mt-4 sm:text-2xl">{area.heroSubhead}</div>
                <p className="mt-2 max-w-2xl text-sm leading-snug text-slate-600 sm:mt-4 sm:text-lg sm:leading-7">{area.heroAnswer}</p>
                <div className="mt-4 rounded-xl border border-slate-200 bg-white p-3 sm:mt-5 sm:p-4">
                  <p className="text-sm font-semibold text-slate-600" data-hero-price>
                    Giá tham khảo {startingPrice ? <>từ <strong className="text-base font-black text-brand-900">{formatPrice(startingPrice)}/ngày</strong></> : 'theo xe và lịch thuê'}
                    <span className="block text-xs text-slate-500">Giá trên danh mục 4–7 chỗ, chưa gồm giao nhận.</span>
                  </p>
                  <a href="#nhan-xe" className="mt-2 flex items-start gap-1.5 text-xs font-bold text-brand-800 underline-offset-4 hover:underline sm:text-sm">
                    <MapPin className="h-4 w-4 shrink-0" /> {meeting ? 'Chọn điểm hẹn và xem phí từng chiều' : localPickup ? `Tự nhận tại điểm ${localPickup.name} hoặc yêu cầu giao xe` : 'Yêu cầu giao xe theo địa chỉ'}
                  </a>
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 sm:mt-6">
                  <a
                    href="#xe-goi-y"
                    onClick={() => trackCtaClick(`${source}_view_cars`, { target_path: '#xe-goi-y' })}
                    className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-brand-600 px-3.5 py-2.5 text-sm font-bold text-white shadow-[0_12px_30px_rgba(30,64,175,0.2)] hover:bg-brand-700 sm:min-h-12 sm:px-5"
                  >
                    {compareSchedule ? 'So giá xe theo lịch' : 'Xem xe & giá thuê'} <ArrowRight className="h-4 w-4" />
                  </a>
                  <a
                    href={zaloHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => handleZalo('hero')}
                    className="inline-flex min-h-11 items-center justify-center gap-1.5 px-1 text-sm font-bold text-brand-800 hover:underline"
                  >
                    <MessageCircle className="h-4 w-4" /> Tư vấn Zalo
                  </a>
                </div>
              </div>

              {heroCar && heroPhoto && (
                <div className="relative mx-auto w-full max-w-xl lg:mx-0">
                  <figure className="overflow-hidden rounded-2xl border-4 border-white bg-white shadow-[0_15px_40px_rgba(15,23,42,0.12)] lg:rounded-[2rem] lg:border-8">
                    <picture>
                    {mobileHeroSrcSet && <source media={LOCAL_RENTAL_MOBILE_HERO_MEDIA} srcSet={mobileHeroSrcSet} sizes={LOCAL_RENTAL_MOBILE_HERO_SIZES} />}
                    <img
                      src={optimizedImageUrl(heroPhoto, 960, 72)}
                      srcSet={heroPhotoSrcSet}
                      sizes="(min-width: 1280px) 560px, (min-width: 1024px) 45vw, (min-width: 600px) 560px, calc(100vw - 40px)"
                      alt={vehicleImageAlt(heroCar)}
                      width={960}
                      height={720}
                      loading="eager"
                      fetchPriority="high"
                      decoding="async"
                      className="aspect-[2/1] w-full object-cover lg:aspect-[4/3]"
                    />
                    </picture>
                    <figcaption className="px-3 py-2 sm:px-5 sm:py-3">
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <p className="text-sm font-black sm:text-xl">{heroCar.name}</p>
                          <p className="text-xs text-slate-600">{heroCar.seats} chỗ · {heroCar.fuel} · {heroCar.transmission}</p>
                        </div>
                        <p className="shrink-0 text-right text-xs text-slate-600">Giá mẫu trong ảnh <strong className="block text-sm text-brand-900">{formatPrice(heroCar.price)}/ngày</strong></p>
                      </div>
                    </figcaption>
                  </figure>
                </div>
              )}
            </div>

          </div>
        </section>

        {profile && meeting ? (
          <LocalMeetingPanel ready={meetingReady} zones={profile.zones} meeting={meeting} onZone={setZone} />
        ) : <LocalRentalQuickAnswer area={area} localPickup={localPickup} showDeliveryPrice={compareSchedule} />}

        <section id="xe-goi-y" ref={catalogRef} className="scroll-mt-24 py-10 sm:py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
              <div className="max-w-3xl">
                <p className="text-sm font-black uppercase tracking-[0.18em] text-brand-600">Xe phù hợp cho khách khu vực</p>
                <h2 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">Chọn xe tự lái tại {area.shortName}</h2>
                <p className="mt-3 text-slate-600">{modelGroups.length ? `${modelGroups.length} dòng xe · ` : ''}Giá tham khảo theo ngày. Số ghế gồm cả tài xế.</p>
                {area.slug === 'times-city' && (
                  <BlogGuideLink href="/blog/times-city-chon-xe-di-tinh-cuoi-tuan">Từ Times City đi tỉnh cuối tuần nên chọn xe nào?</BlogGuideLink>
                )}
              </div>
              <Link
                to={fleetHref}
                onClick={() => trackCtaClick(`${source}_all_cars`, { target_path: fleetHref })}
                className="inline-flex items-center gap-2 font-black text-brand-700 hover:text-brand-800"
              >
                Xem toàn bộ xe <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            {compareSchedule && (
              <fieldset id="local-schedule-compare" disabled={!!meeting && !meetingReady} className="mt-5 min-w-0 scroll-mt-24">
                <h3 className="mb-2 font-black">Chọn ngày giờ để so giá xe</h3>
                <DateRangeFilter
                  key={savedSchedule?.pickupDate ?? 'empty'}
                  startEmpty
                  initialPickupDate={savedSchedule?.pickupDate}
                  initialReturnDate={savedSchedule?.returnDate}
                  initialPickupHour={savedSchedule?.pickupHour}
                  initialReturnHour={savedSchedule?.returnHour}
                  analyticsSource={source}
                  onFilter={setAvailability}
                  onActiveChange={setAvailabilityChecked}
                  onRangeChange={(pickupDate, returnDate, pickupHour, returnHour) => {
                    const next = { pickupDate, returnDate, pickupHour, returnHour };
                    setRentalSchedule(next);
                    if (meeting && selectedCarId && isValidRange(next)) {
                      setDateRequest({
                        id: ++dateRequestId.current, source: source + '_price_compare',
                        vehicleId: selectedCarId, action: 'quote', rentalSchedule: next,
                      });
                    }
                  }}
                />
                {meeting ? (
                  <div className="text-sm text-slate-700">
                    <a href="#nhan-xe" className="inline-block py-2 font-bold text-brand-800 underline underline-offset-4">
                      {meetingSummary(meeting)} · {formatPrice(handoverCost(meeting.handover))} · Đổi
                    </a>
                    <p aria-live="polite">{rules === null ? 'Chưa tải được giá ngày lễ. Chọn xe để kiểm tra lại tổng tiền.'
                      : pricedSchedule && rules && !canQuote ? 'Lịch thuộc gói lễ. Chọn xe để xem khung ngày áp dụng.'
                      : 'Tổng dự kiến gồm tiền thuê và phí giao nhận đã chọn. Car Match xác nhận điểm dừng và phí theo địa chỉ.'}</p>
                  </div>
                ) : <p className="text-sm text-slate-600">Thẻ xe hiện tiền thuê tạm tính. Chọn xe để xem phí theo cách nhận và trả xe.</p>}
              </fieldset>
            )}

            <details open={!meeting} className="mt-5 rounded-2xl border border-slate-200 bg-[#f7f8fb] p-4 sm:p-5">
              <summary className="cursor-pointer font-black">Gợi ý cho chuyến đi</summary>
              <div className="mt-3 grid gap-2 md:grid-cols-3">
                {area.useCases.map((item, index) => {
                  const Icon = [Building2, Plane, Luggage][index] || Sparkles;
                  const filter = item.filter;
                  return (
                    <article key={item.title} className="flex gap-3 rounded-xl bg-white p-3">
                      <Icon className="mt-0.5 h-4 w-4 shrink-0 text-brand-700" aria-hidden="true" />
                      <div>
                        <h4 className="text-sm font-black">{item.title}</h4>
                        <p className="mt-1 text-sm leading-5 text-slate-600">{item.description}</p>
                        {filter && (
                          <a href="#loc-xe" onClick={() => changeFilter(filter)} className="inline-flex min-h-10 items-center gap-1.5 text-sm font-bold text-brand-800 hover:underline">
                            {filter === 'seven-seat' ? 'Xem xe 7 chỗ' : 'Xem xe 4–5 chỗ'} <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </a>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
              <p className="mt-3 text-sm text-slate-600">Đi 5 người kể cả tài xế, chọn xe từ 5 chỗ. Nếu mang nhiều đồ, hỏi sức chứa cốp theo số ghế sử dụng.</p>
            </details>

            <div id="loc-xe" className="mt-5 flex scroll-mt-24 flex-wrap items-center gap-2" aria-label="Lọc đội xe">
              {FLEET_FILTERS.map(([value, label]) => (
                <button key={value} type="button" onClick={() => changeFilter(value)} aria-pressed={fleetFilter === value} className={`min-h-11 rounded-full px-3.5 text-sm font-bold transition ${fleetFilter === value ? 'bg-[#10163f] text-white' : 'border border-slate-200 bg-white text-slate-700 hover:border-brand-300'}`}>
                  {label}
                </button>
              ))}
              {selectedCar && !compareSchedule && (
                <button type="button" onClick={() => openDates('catalog')} aria-label={`Chọn lịch cho ${selectedCar.name}`} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-brand-200 px-3.5 text-sm font-bold text-brand-800 hover:bg-brand-50">
                  <CalendarCheck2 className="h-4 w-4" /> Chọn lịch
                </button>
              )}
            </div>

            {visibleGroups.length > 0 ? (
              <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {visibleGroups.map(({ key, variants, car }) => (
                  <div key={key} className={`overflow-hidden rounded-2xl ${selectedCarId === car.id ? 'ring-2 ring-brand-500 ring-offset-4' : ''}`}>
                    <CarCard
                      car={car}
                      mode="listing"
                      source={source}
                      rentalRange={pricedSchedule}
                      availabilityChecked={hasLiveAvailability && car.available}
                      unavailableForRange={isBusy(car)}
                      selectionAction={{
                        selected: selectedCarId === car.id,
                        onSelect: () => handleSelectCar(car.id),
                        localRentalAreaSlug: area.slug,
                        handover,
                        estimate: handover && pricedSchedule && rules && canQuote
                          ? planCost(car, pricedSchedule, handover, rules) : undefined,
                        pickupHub: compareSchedule ? localPickup?.id : undefined,
                      }}
                    />
                    {variants.length > 1 && (
                      <label className="block rounded-b-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-bold text-slate-700">
                        Chọn xe cùng dòng
                        <select
                          aria-label={`Chọn xe cùng dòng ${variants[0].name}`}
                          value={car.id}
                          onChange={(event) => setVariantByModel((current) => ({ ...current, [key]: event.target.value }))}
                          className="mt-1 block min-h-11 w-full rounded-lg border border-slate-300 bg-white px-2 text-sm font-medium"
                        >
                          {variants.map((variant) => (
                            <option key={variant.id} value={variant.id}>{variant.name}{variant.color ? ` · ${variant.color}` : ''} · {formatPrice(variant.price)}/ngày</option>
                          ))}
                        </select>
                      </label>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="mt-8 rounded-2xl border border-slate-200 bg-slate-50 p-8 text-center">
                <p className="font-bold text-slate-700">{loading ? 'Đang tải danh mục xe…' : eligibleCars.length > 0 ? 'Chưa có xe phù hợp với bộ lọc này.' : 'Danh sách xe đang được cập nhật.'}</p>
                {eligibleCars.length > 0 && <button type="button" onClick={() => changeFilter('all')} className="mt-3 font-black text-brand-700">Xem tất cả xe</button>}
                <a href={zaloHref} target="_blank" rel="noopener noreferrer" className="ml-3 mt-3 inline-flex font-black text-brand-700">Nhờ Car Match tư vấn</a>
              </div>
            )}
            {visibleGroups.length < filteredGroups.length && (
              <button type="button" onClick={() => setShowAllModels(true)} className="mt-5 min-h-11 rounded-xl border border-brand-200 px-4 text-sm font-black text-brand-800 hover:bg-brand-50">
                Xem thêm {filteredGroups.length - visibleGroups.length} dòng xe
              </button>
            )}
            {filteredGroups.length > 1 && (
              <details className="mt-8 rounded-2xl border border-slate-200 bg-white p-5">
                <summary className="cursor-pointer font-black text-brand-800">So sánh các mẫu xe gợi ý</summary>
                <div className="mt-4 overflow-x-auto">
                  <table className="w-full min-w-[30rem] text-left text-sm">
                    <thead className="border-b border-slate-200 text-slate-600">
                      <tr>
                        {['Mẫu xe', 'Số chỗ', 'Nhiên liệu', 'Giá niêm yết/ngày', 'Chọn xe'].map((label) => (
                          <th key={label} scope="col" className="p-3">{label}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {filteredGroups.map(({ car }) => (
                        <tr key={car.id} className="border-b border-slate-100 last:border-0">
                          <th scope="row" className="p-3">{car.name}</th>
                          <td className="p-3">{car.seats}</td>
                          <td className="p-3">{car.fuel}</td>
                          <td className="p-3">{formatPrice(car.price)}</td>
                          <td className="p-3">
                            <button type="button" className="min-h-11 font-bold text-brand-700" onClick={() => handleSelectCar(car.id)} aria-label={`Chọn ${car.name}`}>Chọn xe</button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </details>
            )}
          </div>
        </section>

        {selectedCar && (
          <LocalRentalPlanner
            area={area}
            meeting={meeting}
            detailSearch={meeting ? '?' + fleetParams.toString() : ''}
            preferredPickupId={localPickup?.id}
            pickupOrderHint={hub.hubSlug}
            cars={eligibleCars}
            selectedCarId={selectedCar.id}
            explicitlySelected={selectedCarId === selectedCar.id}
            dateRequest={dateRequest}
            onWidgetVisibleChange={setBookingVisible}
            onDialogOpenChange={setBookingDialogOpen}
            onSelectCar={handleSelectCar}
          />
        )}

        <section id="giao-nhan" className="scroll-mt-24 bg-[#10163f] py-16 text-white sm:py-24">
          <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-[0.9fr_1.1fr] lg:px-8">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-blue-200">Giao nhận xe tại {area.shortName}</p>
              <h2 className="mt-3 text-3xl font-black tracking-[-0.03em] sm:text-4xl">Hẹn đúng điểm, nhận xe thuận tiện</h2>
              <p className="mt-5 leading-7 text-slate-300">{area.pickupNote}</p>
              <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-sm font-bold text-blue-200">
                <a href={areaMapHref} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 underline underline-offset-4"><MapPin className="h-4 w-4" /> Bản đồ khu vực {area.shortName}</a>
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {[
                ['1. Chọn xe & lịch', 'Chọn mẫu xe, ngày giờ và địa chỉ nhận trả phù hợp.'],
                ['2. Kiểm tra yêu cầu', 'Car Match đối chiếu lịch, giá và điểm hẹn.'],
                ['3. Xác nhận điều kiện', 'Hai bên thống nhất yêu cầu, cọc và điều kiện thuê.'],
                ['4. Bàn giao', 'Kiểm tra xe, mức nhiên liệu hoặc pin và ký biên bản.'],
              ].map(([title, description]) => (
                <article key={title} className="rounded-2xl border border-white/10 bg-white/10 p-5 backdrop-blur">
                  <CalendarCheck2 className="h-6 w-6 text-blue-200" />
                  <h3 className="mt-3 font-black">{title}</h3>
                  <p className="mt-2 text-sm leading-6 text-slate-300">{description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="bg-slate-950 py-16 text-white sm:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div>
              <FileCheck2 className="h-10 w-10 text-orange-400" />
              <h2 className="mt-4 text-3xl font-black tracking-tight">Giấy tờ và điều kiện cần kiểm tra trước khi thuê</h2>
              <ul className="mt-6 space-y-3 text-slate-300">
                {[
                  'Giấy tờ định danh và giấy phép lái xe phù hợp theo chính sách của từng xe.',
                  'Cọc giữ lịch, khoản bảo đảm và điều kiện hoàn trả được thông báo riêng.',
                  'Ghi nhận ngoại thất, nội thất, km, mức xăng hoặc pin và phụ kiện.',
                  'Đọc rõ giờ trả, giới hạn km, phí vượt km và cách xử lý phát sinh.',
                ].map((item) => (
                  <li key={item} className="flex gap-3"><CheckCircle2 className="mt-0.5 h-5 w-5 flex-none text-orange-400" />{item}</li>
                ))}
              </ul>
              <Link to="/chinh-sach" className="mt-6 inline-flex items-center gap-2 font-bold text-blue-200 hover:text-white">Xem chính sách thuê xe <ArrowRight className="h-4 w-4" /></Link>
            </div>
          </div>
        </section>

        <section id="cau-hoi" className="scroll-mt-24 py-16 sm:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-brand-700">Câu hỏi thường gặp</p>
            <h2 className="mt-3 max-w-2xl text-3xl font-black tracking-[-0.035em] sm:text-5xl">Câu hỏi thường gặp khi thuê xe tại {area.shortName}</h2>
            <div className="mt-9 grid gap-8 lg:grid-cols-[1.35fr_0.65fr]">
              <div className="space-y-3">
                {area.faqs.map((faq) => (
                  <details key={faq.question} className="group rounded-2xl border border-slate-200 bg-white p-5 transition open:border-brand-200 open:bg-brand-50/40 open:shadow-sm">
                    <summary className="cursor-pointer list-none pr-8 text-lg font-black marker:hidden">{faq.question}</summary>
                    <p className="mt-3 leading-7 text-slate-600">{faq.answer}</p>
                  </details>
                ))}
              </div>
              <aside className="h-fit rounded-[1.75rem] border border-slate-200 bg-[#f4f5f9] p-6 sm:p-8">
                <span className="inline-flex rounded-xl bg-white p-2.5 text-brand-700 shadow-sm"><MessageCircle className="h-6 w-6" /></span>
                <h3 className="mt-5 text-2xl font-black">Chưa biết chọn xe nào?</h3>
                  <p className="mt-3 text-sm leading-6 text-slate-600">Gửi số người, hành lý và nơi đến để được tư vấn mẫu phù hợp.</p>
                  <a href={zaloHref} target="_blank" rel="noopener noreferrer" onClick={() => handleZalo('faq')} className="mt-6 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-brand-600 px-4 py-3 font-bold text-white hover:bg-brand-700">
                  Tư vấn trên Zalo <ArrowRight className="h-4 w-4" />
                </a>
                <a href={PHONE_LINK} onClick={() => trackPhoneClick(`${source}_faq`)} className="mt-3 inline-flex min-h-11 items-center gap-2 font-bold text-brand-700"><Phone className="h-4 w-4" /> 0971 163 290</a>
              </aside>
            </div>
          </div>
        </section>

        <section className="bg-white pb-16 sm:pb-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid items-center gap-8 overflow-hidden rounded-[2rem] bg-[#10163f] p-7 text-white shadow-[0_28px_75px_rgba(15,23,42,0.2)] sm:p-10 lg:grid-cols-[1fr_auto] lg:p-12">
              <div>
                <h2 className="text-3xl font-black tracking-[-0.035em] sm:text-4xl">Đã có lịch cho chuyến đi?</h2>
              </div>
              <div className="flex flex-col gap-3 sm:flex-row lg:flex-col">
                  <a href={selectedCar ? '#booking-tool' : '#xe-goi-y'} onClick={() => trackCtaClick(`${source}_final_booking`)} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-white px-6 py-3 font-bold text-brand-900 hover:bg-blue-50"><CalendarCheck2 className="h-4 w-4" /> Xem xe &amp; chọn lịch</a>
              </div>
            </div>
          </div>
        </section>

        <section className="border-t border-slate-200 bg-slate-50 py-14">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
              <div>
                <p className="text-sm font-black uppercase tracking-[0.18em] text-brand-600">Khu vực giao nhận khác</p>
                <h2 className="mt-2 text-2xl font-black">Thuê xe tại các khu vực lân cận</h2>
              </div>
              <Link to="/#khu-vuc-giao-xe" className="inline-flex items-center gap-2 font-black text-brand-700">Xem tất cả khu vực giao xe <ArrowRight className="h-4 w-4" /></Link>
            </div>
            <nav aria-label="Các khu vực giao xe" className="mt-6 flex flex-wrap gap-2">
              {nearbyAreas.map((item) => (
                <Link key={item.path} to={item.path} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-bold hover:border-brand-300">
                  <MapPin className="h-4 w-4" />
                  {item.shortName}
                </Link>
              ))}
            </nav>
            <nav aria-label="Nội dung liên quan" className="mt-6 flex flex-wrap gap-3">
              {area.relatedLinks.map((item) => (
                <Link key={item.href} to={item.href} className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2.5 text-sm font-black text-slate-700 hover:border-brand-300 hover:text-brand-700">
                  {item.label} <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              ))}
              <Link to="/xe" className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2.5 text-sm font-black text-slate-700 hover:border-brand-300 hover:text-brand-700">
                <Car className="h-3.5 w-3.5" /> Danh sách xe
              </Link>
            </nav>
          </div>
        </section>
      </main>
      <Footer />
      {selectedCar && !bookingVisible && !bookingDialogOpen && (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 px-4 pb-[calc(env(safe-area-inset-bottom)+0.5rem)] pt-2 shadow-[0_-8px_24px_rgba(15,23,42,0.12)] sm:hidden">
          {selectedCarId === selectedCar.id ? (
            <button type="button" onClick={() => openDates('sticky')} className="mx-auto flex min-h-11 w-full max-w-md items-center justify-center rounded-xl bg-brand-600 px-3 text-sm font-black text-white hover:bg-brand-700">
              Chọn lịch &amp; xem tổng giá
            </button>
          ) : (
            <a href="#xe-goi-y" className="mx-auto flex min-h-11 w-full max-w-md items-center justify-center rounded-xl bg-brand-600 px-3 text-sm font-black text-white hover:bg-brand-700">
              Xem xe &amp; giá
            </a>
          )}
        </div>
      )}
    </div>
  );
}
