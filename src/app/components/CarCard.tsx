import type { scheduledOffer } from '@/lib/rentalDiscovery';
import { setHandoverParams, type Handover } from '@/lib/rentalHandover';
import { Link, useLocation } from 'react-router';
import { ArrowRight, CalendarDays, Fuel, Gauge, Truck, Users, Zap } from 'lucide-react';
import { Car, formatPrice } from '@/data/cars';
import { trackEvent, trackVehicleClick } from '@/lib/analytics';
import { vehicleImageAlt } from '@/lib/imageAlt';
import { optimizedImageSrcSet, optimizedImageUrl } from '@/lib/imageUrl';
import { calculateRentalPricingUnits, formatRentalBillingDays, type RentalSchedule } from '@/lib/rentalDuration';

const fuelBadge: Record<Car['fuel'], { class: string; icon: React.ReactNode }> = {
  'Điện': {
    class: 'bg-brand-100 text-brand-700 border border-brand-200',
    icon: <Zap className="w-3 h-3" />,
  },
  'Xăng': {
    class: 'bg-amber-50 text-amber-700 border border-amber-200',
    icon: <Fuel className="w-3 h-3" />,
  },
  'Dầu': {
    class: 'bg-blue-50 text-blue-700 border border-blue-200',
    icon: <Fuel className="w-3 h-3" />,
  },
};

interface CarCardProps {
  car: Car;
  compact?: boolean;
  mode?: 'standard' | 'listing';
  source?: string;
  rentalRange?: RentalSchedule;
  offer?: ReturnType<typeof scheduledOffer>;
  pricingUnavailable?: boolean;
  availabilityChecked?: boolean;
  unavailableForRange?: boolean;
  selectionAction?: {
    selected: boolean;
    onSelect: () => void;
    localRentalAreaSlug?: string;
    pickupHub?: string;
    handover?: Handover;
    estimate?: { total: number; deposit: number; delivery: number } | null;
  };
  position?: number;
}

const PRESERVED_QUERY_KEYS = [
  'utm_source',
  'utm_medium',
  'utm_campaign',
  'promo',
  'area',
  'from',
  'to',
  'pickupHour',
  'returnHour',
  'pickup',
  'return',
  'hub',
  'direction',
  'point',
];

function withPreservedCampaign(
  path: string,
  search: string,
  hash = '',
  extraParams: Record<string, string> = {},
  handover?: Handover,
) {
  const current = new URLSearchParams(search);
  const next = new URLSearchParams();
  PRESERVED_QUERY_KEYS.forEach((key) => {
    const value = current.get(key);
    if (value) next.set(key, value);
  });
  Object.entries(extraParams).forEach(([key, value]) => {
    if (value) next.set(key, value);
  });
  if (handover) setHandoverParams(next, handover);
  const query = next.toString();
  return `${path}${query ? `?${query}` : ''}${hash}`;
}

export default function CarCard({
  car,
  compact = false,
  mode = 'standard',
  source = 'vehicle_card',
  rentalRange,
  offer,
  pricingUnavailable,
  availabilityChecked = false,
  unavailableForRange = false,
  selectionAction,
  position,
}: CarCardProps) {
  const location = useLocation();
  const badge = fuelBadge[car.fuel];
  const vehicleLinkLabel = [car.name, car.description, car.plateNumber].filter(Boolean).join(' - ');
  const rentalParams: Record<string, string> = rentalRange
    ? {
        from: rentalRange.pickupDate,
        to: rentalRange.returnDate,
        pickupHour: String(rentalRange.pickupHour),
        returnHour: String(rentalRange.returnHour),
      }
    : {};
  if (selectionAction?.pickupHub) rentalParams.hub = selectionAction.pickupHub;
  const detailHref = withPreservedCampaign(`/xe/${car.slug}`, location.search, '', rentalParams, selectionAction?.handover);
  const detailState = selectionAction?.localRentalAreaSlug
    ? { localRentalAreaSlug: selectionAction.localRentalAreaSlug }
    : undefined;
  const bookingHref = withPreservedCampaign(`/xe/${car.slug}`, location.search, '#booking', rentalParams, selectionAction?.handover);
  const rentalPricing = rentalRange
    ? calculateRentalPricingUnits(
        rentalRange.pickupDate,
        rentalRange.pickupHour,
        rentalRange.returnDate,
        rentalRange.returnHour,
      )
    : null;
  const showModelYear = Boolean(car.model_year && !/\b20\d{2}\b/.test(car.name));
  const displayName = car.color && !car.name.toLowerCase().includes(car.color.toLowerCase())
    ? `${car.name} — ${car.color}`
    : car.name;
  const valueBadge = car.popular
    ? { label: 'Đặt nhiều', className: 'bg-rose-50 text-rose-700 border-rose-200' }
    : car.fuel === 'Điện'
      ? { label: 'Xe điện tiết kiệm', className: 'bg-emerald-50 text-emerald-700 border-emerald-200' }
      : car.seats >= 7
        ? { label: 'Phù hợp gia đình', className: 'bg-amber-50 text-amber-800 border-amber-200' }
        : { label: car.fuel, className: badge.class };
  const trackCar = (action: string) => {
    const payload = {
      source,
      vehicle_id: car.id,
      vehicle_slug: car.slug,
      vehicle_name: car.name,
      vehicle_price: car.price,
      item_position: position,
    };
    trackVehicleClick(action, payload);
    trackEvent('select_car_card', { action, ...payload });
  };

  if (mode === 'listing') {
    return (
      <article className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_10px_30px_rgba(15,23,42,0.05)] transition-all duration-300 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-[0_18px_40px_rgba(15,23,42,0.09)]">
        <Link
          to={detailHref}
          state={detailState}
          onClick={() => trackCar('image_click')}
          className="relative block overflow-hidden bg-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2"
        >
          <span className="sr-only">Xem chi tiết {vehicleLinkLabel}</span>
          <div className="aspect-[4/3]">
            <img
              src={car.thumbnail?.src || optimizedImageUrl(car.images[0], 640, 60)}
              srcSet={car.thumbnail?.srcSet || optimizedImageSrcSet(car.images[0], [480, 720, 960], 60)}
              sizes="(min-width: 1280px) 302px, (min-width: 768px) 33vw, 100vw"
              alt={vehicleImageAlt(car)}
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.035]"
              width={720}
              height={540}
              loading="lazy"
              decoding="async"
            />
          </div>
          <div className="absolute left-3 top-3 pointer-events-none">
            <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-semibold shadow-sm backdrop-blur-md ${valueBadge.className}`}>
              {car.fuel === 'Điện' && <Zap className="h-3 w-3" />}
              {valueBadge.label}
            </span>
          </div>
        </Link>

        <div className="p-4">
          <Link
            to={detailHref}
            state={detailState}
            onClick={() => trackCar('title_click')}
            className="block focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2"
          >
            <h3 id={`xe-${car.slug}`} className="line-clamp-1 text-[17px] font-semibold tracking-tight text-slate-950">{displayName}</h3>
            {!compact && car.description && (
              <p className="mt-1 line-clamp-1 text-sm text-slate-500">{car.description}</p>
            )}
          </Link>

          <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-medium text-slate-500">
            <span className="inline-flex items-center gap-1.5">
              <Users className="h-4 w-4 text-slate-400" />
              {car.seats} chỗ
            </span>
            <span className="h-1 w-1 rounded-full bg-slate-300" />
            <span>{car.transmission}</span>
            <span className="h-1 w-1 rounded-full bg-slate-300" />
            <span>{car.fuel}</span>
            {showModelYear && (
              <>
                <span className="h-1 w-1 rounded-full bg-slate-300" />
                <span>Đời {car.model_year}</span>
              </>
            )}
          </div>

          <div className="mt-3 flex flex-wrap gap-2 text-xs font-semibold">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-50 px-2.5 py-1 text-slate-600">
              <Truck className="h-3.5 w-3.5 text-brand-500" />
              Hỗ trợ giao xe theo lịch
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-50 px-2.5 py-1 text-slate-600">
              <Gauge className="h-3.5 w-3.5 text-brand-500" />
              {car.kmPerDay} km/ngày
            </span>
          </div>

          {unavailableForRange ? (
            <p className="mt-3 inline-flex rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-900">
              Xe bận trong lịch đã chọn
            </p>
          ) : availabilityChecked && (
            <div className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              Có thể gửi yêu cầu
            </div>
          )}

          <div className="mt-4 border-t border-slate-100 pt-4">
            <div>
              {car.price > 0 ? (
                <>
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-xl font-semibold tracking-tight text-brand-600">{formatPrice(car.price)}</span>
                    <span className="text-sm font-medium text-slate-500">/ngày</span>
                  </div>
                  {offer !== undefined ? (
                    <div className="mt-2 text-sm text-brand-900">
                      {offer?.cost ? <>
                        <strong>Tổng dự kiến {formatPrice(offer.cost.total)}</strong>
                        <p className="mt-0.5 text-xs leading-5 text-slate-600">
                          {formatRentalBillingDays(offer.cost.billingDays)} · {offer.cost.delivery ? 'Gồm giao nhận ' + formatPrice(offer.cost.delivery) : 'Tự nhận miễn phí'}{offer.cost.holiday ? ' · Đã tính giá lễ' : ''}
                        </p>
                      </> : <p className="text-xs text-slate-600">{!offer ? 'Kiểm tra lại ngày và giờ' : offer.restricted ? 'Xem gói lễ trên trang xe' : pricingUnavailable ? 'Kiểm tra giá trên trang xe' : 'Đang tính theo lịch…'}</p>}
                    </div>
                  ) : selectionAction?.estimate ? (
                    <div className="mt-2 text-sm text-brand-900">
                      <strong>Tổng dự kiến {formatPrice(selectionAction.estimate.total)}</strong>
                      <p className="text-xs text-slate-600">Giao nhận {formatPrice(selectionAction.estimate.delivery)} · Cọc dự kiến {formatPrice(selectionAction.estimate.deposit)}</p>
                    </div>
                  ) : !selectionAction?.handover && rentalPricing && rentalPricing.priceDays > 0 && (
                    <p className="mt-1 text-xs font-medium text-slate-500">
                      Tiền thuê tạm tính ({formatRentalBillingDays(rentalPricing.billingDays).toLowerCase()}): {formatPrice(Math.round(car.price * rentalPricing.priceDays))}
                    </p>
                  )}
                </>
              ) : (
                <span className="text-base font-semibold text-brand-600">Liên hệ báo giá</span>
              )}
            </div>
            {selectionAction ? (
              <div className="mt-4 flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    trackCar(selectionAction.selected ? 'selected_again' : 'select_for_booking');
                    selectionAction.onSelect();
                  }}
                  aria-pressed={selectionAction.selected}
                  className={`inline-flex min-h-11 flex-1 items-center justify-center rounded-xl px-4 text-sm font-black transition focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2 ${selectionAction.selected ? 'bg-brand-700 text-white' : 'bg-brand-600 text-white hover:bg-brand-700'}`}
                >
                  {unavailableForRange ? 'Đổi lịch' : selectionAction.selected ? 'Đã chọn' : 'Chọn xe'}
                </button>
                <Link
                  to={detailHref}
                  state={detailState}
                  onClick={() => trackCar('detail_click')}
                  className="inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 text-sm font-semibold text-slate-800 transition-colors hover:border-brand-200 hover:bg-brand-50 hover:text-brand-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2"
                >
                  Xem chi tiết
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            ) : (
              <div className="mt-3 grid grid-cols-[0.8fr_1.2fr] gap-2">
                <Link
                  to={detailHref}
                  onClick={() => trackCar('detail_click')}
                  className="inline-flex min-h-11 items-center justify-center rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-700 transition-colors hover:border-brand-200 hover:bg-brand-50 hover:text-brand-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2"
                >
                  Chi tiết
                </Link>
                <Link
                  to={bookingHref}
                  onClick={() => trackCar(unavailableForRange ? 'change_schedule_click' : 'book_click')}
                  className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl bg-brand-600 px-3 text-sm font-semibold text-white transition-colors hover:bg-brand-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2"
                >
                  <CalendarDays className="h-4 w-4" />
                  {unavailableForRange || offer === null ? 'Đổi lịch' : 'Xem giá và đặt'}
                </Link>
              </div>
            )}
          </div>
        </div>
      </article>
    );
  }

  return (
    <div className="bg-white border border-gray-100 rounded-2xl overflow-hidden hover:shadow-md hover:border-gray-200 transition-all group">
      {/* Image */}
      <Link
        to={detailHref}
        onClick={() => trackCar('image_click')}
        className="relative block overflow-hidden aspect-video bg-gray-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2"
      >
        <span className="sr-only">Xem chi tiết {vehicleLinkLabel} </span>
        <img
          src={car.thumbnail?.src || optimizedImageUrl(car.images[0], 480, 58)}
          srcSet={car.thumbnail?.srcSet || optimizedImageSrcSet(car.images[0], [480, 720], 58)}
          sizes="(min-width: 1280px) 411px, (min-width: 768px) 33vw, 100vw"
          alt={vehicleImageAlt(car)}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          width={720}
          height={405}
          loading="lazy"
          decoding="async"
        />
        <div className="absolute top-3 left-3 pointer-events-none">
          <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-white/90 backdrop-blur-sm ${badge.class}`}>
            {badge.icon}
            {car.fuel}
          </span>
        </div>
        {car.popular && (
          <div className="absolute top-3 right-3 pointer-events-none">
            <span className="px-2.5 py-1 bg-brand-600 text-white rounded-full text-xs font-semibold shadow-sm">
              Phổ biến
            </span>
          </div>
        )}
      </Link>

      {/* Content */}
      <div className="p-4">
        <h3 id={`xe-${car.slug}`} className="font-semibold text-gray-900 text-base mb-1">{car.name}</h3>

        {!compact && car.description && (
          <p className="text-gray-500 text-xs leading-relaxed mb-3 line-clamp-2">{car.description}</p>
        )}

        {/* Specs */}
        <div className="flex items-center gap-3 mb-4 text-xs text-gray-500">
          <span className="flex items-center gap-1">
            <Users className="w-3.5 h-3.5" />
            {car.seats} chỗ
          </span>
          <span className="text-gray-300">•</span>
          <span>{car.transmission}</span>
          {showModelYear && (
            <>
              <span className="text-gray-300">•</span>
              <span>Đời {car.model_year}</span>
            </>
          )}
        </div>

        {/* Price */}
        <div className="flex items-baseline gap-1.5 mb-4">
          {car.price > 0 ? (
            <>
              <span className="text-brand-600 font-bold text-lg">{formatPrice(car.price)}</span>
              <span className="text-gray-600 text-xs">/ngày</span>
            </>
          ) : (
            <span className="text-brand-600 font-semibold text-base">Liên hệ báo giá</span>
          )}
        </div>

        {/* CTAs */}
        <div className="flex gap-2">
          <Link
            to={detailHref}
            onClick={() => trackCar('detail_click')}
            className="flex-1 py-2.5 text-center text-sm font-medium text-gray-700 border border-gray-200 rounded-xl hover:border-gray-300 hover:bg-gray-50 transition-all"
          >
            Chi tiết<span className="sr-only"> {vehicleLinkLabel}</span>
          </Link>
          <Link
            to={bookingHref}
            onClick={() => trackCar('book_click')}
            className="flex-1 py-2.5 text-center text-sm font-semibold bg-brand-600 text-white rounded-xl hover:bg-brand-700 transition-colors flex items-center justify-center gap-1.5"
          >
            <CalendarDays className="w-3.5 h-3.5" />
            Đặt xe<span className="sr-only"> {vehicleLinkLabel}</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
