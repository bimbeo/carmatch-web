import { useState } from 'react';
import { useSearchParams } from 'react-router';
import { ArrowRight } from 'lucide-react';
import type { Car } from '@/data/cars';
import { handoverSummary } from '@/lib/scheduledQuote';
import { useDailyRates } from '@/hooks/useDailyRates';
import { useSectionAnchor } from '@/hooks/useSectionAnchor';
import { useVehicles } from '@/hooks/useVehicles';
import { trackCtaClick, trackEvent } from '@/lib/analytics';
import { scheduledOffer } from '@/lib/rentalDiscovery';
import { readHandover } from '@/lib/rentalHandover';
import { initialSchedule, isValidRange, selectionQuery } from '@/lib/rentalPlanner';
import { fmtVND } from '@/lib/rentalPricing';
import { alternativesFor, modelGuides } from '@/lib/vehicleAlternatives';
import DateRangeFilter, { type AvailabilityResult } from './DateRangeFilter';

const field =
  'mt-1 block w-full min-w-0 rounded-xl border border-slate-300 bg-white px-2 py-3 text-base text-slate-900';
const link =
  'inline-flex items-center min-h-11 text-sm font-bold text-brand-700 underline underline-offset-4';
const heading = 'text-xl font-bold tracking-tight sm:text-2xl';

export default function VehicleAlternatives() {
  useSectionAnchor('gia-theo-lich');
  const [params] = useSearchParams();
  const [guide, setGuide] = useState(modelGuides[0]);
  const [people, setPeople] = useState(4);
  const [fuel, setFuel] = useState<Car['fuel'] | ''>('');
  const [range, setRange] = useState(() => initialSchedule(params, 1));
  const [availability, setAvailability] = useState<AvailabilityResult>({
    unavailableModels: [],
    unavailableVehicleIds: [],
  });
  const [checked, setChecked] = useState(false);
  const { cars, loading } = useVehicles({ preferInitialSnapshot: true });
  const { rules, failed } = useDailyRates();
  const handover = readHandover(params);
  const query = typeof window !== 'undefined' && isValidRange(range) ? '?' + selectionQuery(range, handover, params) : '';
  const results = alternativesFor(guide, cars, people, fuel)
    .map((car) => ({
      car,
      busy:
        checked &&
        (availability.unavailableVehicleIds.includes(car.id) ||
          availability.unavailableModels.includes(car.name)),
      offer: scheduledOffer(car, range, handover, rules, params),
    }))
    .sort(
      (a, b) =>
        Number(a.busy) - Number(b.busy) ||
        (a.offer?.cost?.total ?? a.car.price) - (b.offer?.cost?.total ?? b.car.price),
    );
  const allBusy = results.length > 0 && results.every((row) => row.busy);

  function choose(next: typeof guide) {
    setGuide(next);
    trackEvent('cm_model_interest', { reference_model: next.id, group_size: people });
  }

  return (
    <>
      <section id="gia-theo-lich" aria-label="Chọn mẫu và lịch thuê" className="scroll-mt-24">
        <div className="mb-3 rounded-2xl border border-slate-200 bg-white p-4">
          <div className="grid grid-cols-[1.2fr_1fr] items-end gap-3 text-sm font-semibold sm:grid-cols-[2fr_1fr_1fr]">
            <label className="col-span-2 min-w-0 sm:col-span-1">
              Mẫu bạn đang tìm
              <select
                className={field}
                value={guide.id}
                onChange={(e) => choose(modelGuides[e.target.selectedIndex])}
              >
                {modelGuides.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="min-w-0">
              Số người<span className="sr-only"> cả lái xe</span>
              <select className={field} value={people} onChange={(e) => setPeople(Number(e.target.value))}>
                {[1, 2, 3, 4, 5, 6, 7].map((n) => (
                  <option key={n} value={n}>
                    {n} người
                  </option>
                ))}
              </select>
            </label>
            <label className="min-w-0">
              Nhiên liệu
              <select className={field} value={fuel} onChange={(e) => setFuel(e.target.value as typeof fuel)}>
                <option value="">Tất cả</option>
                {['Xăng', 'Điện', 'Dầu'].map((f) => (
                  <option key={f}>{f}</option>
                ))}
              </select>
            </label>
          </div>
          <p className="mt-3 text-sm leading-6 text-slate-600">
            {handoverSummary(handover)} Đổi điểm hẹn tại trang xe.
          </p>
        </div>
        <DateRangeFilter
          initialPickupDate={range.pickupDate}
          initialReturnDate={range.returnDate}
          initialPickupHour={range.pickupHour}
          initialReturnHour={range.returnHour}
          onRangeChange={(pickupDate, returnDate, pickupHour, returnHour) =>
            setRange({ pickupDate, returnDate, pickupHour, returnHour })
          }
          onFilter={setAvailability}
          onActiveChange={setChecked}
          analyticsSource="model_alternatives"
        />
        <div aria-live="polite" className="mb-4 mt-6">
          <h2 className={heading}>Gợi ý cho {people} người</h2>
          {guide.id === 'everest' && (
            <p className="mt-1 text-sm font-medium text-amber-900">
              Các xe dưới đây là MPV. Nếu cần SUV hai cầu, hãy xác nhận riêng trước khi đặt.
            </p>
          )}
          <p className="mt-1 text-sm leading-6 text-slate-600">
            {!results.length
              ? loading
                ? 'Đang tải danh mục xe…'
                : 'Chưa có xe phù hợp trong nhóm gợi ý. Thử đổi nhiên liệu hoặc xem tất cả xe.'
              : !results[0].offer
                ? 'Chọn giờ nhận trong tương lai và thuê ít nhất 4 giờ.'
                : allBusy
                  ? 'Các xe gợi ý đều bận. Hãy đổi lịch hoặc xem thêm xe.'
                  : 'Tổng trước ưu đãi, chưa gồm xăng dầu, sạc và phí vượt km.'}
          </p>
          {fuel && !results.length && (
            <button type="button" className={link} onClick={() => setFuel('')}>
              Bỏ lọc nhiên liệu
            </button>
          )}
        </div>
        <div className={'grid gap-3 sm:grid-cols-2' + (results.length === 3 ? ' lg:grid-cols-3' : '')}>
          {results.map(({ car, busy, offer }) => (
            <article
              key={car.id}
              className="flex min-w-0 flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4"
            >
              <div className="flex items-center gap-3">
                <img
                  width={100}
                  height={76}
                  sizes="100px"
                  className="h-20 w-24 rounded-lg object-cover"
                  srcSet={car.thumbnail?.srcSet}
                  src={car.thumbnail?.src || car.images[0]}
                  alt={car.name}
                />
                <div>
                  <h3 className="font-bold">{car.name}</h3>
                  <p className="text-sm text-slate-600">
                    {car.seats} chỗ · {car.fuel}
                    {car.hasVerifiedTransmission && ' · ' + car.transmission}
                  </p>
                  <p className="text-sm text-slate-600">{fmtVND(car.price)}/ngày</p>
                  {!busy && offer?.cost?.allowance && (
                    <p className="text-xs text-slate-600">Gồm {offer.cost.allowance} km cả chuyến</p>
                  )}
                </div>
              </div>
              <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
                <div>
                  <span className="block text-xs text-slate-600">
                    {busy ? 'Đã có lịch thuê' : 'Tổng tạm tính'}
                  </span>
                  <strong className="text-lg tabular-nums text-teal-800">
                    {busy
                      ? 'Bận lịch'
                      : !offer
                        ? 'Đổi lịch'
                        : offer.restricted
                          ? 'Theo gói lễ'
                          : offer.cost
                            ? fmtVND(offer.cost.total)
                            : failed
                              ? 'Cần xác nhận'
                              : 'Đang tính…'}
                  </strong>
                </div>
                {!busy && offer && (
                  <a
                    className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-brand-700 px-3 py-2 text-sm font-bold text-white hover:bg-brand-800"
                    href={query ? offer.href : '/xe/' + car.slug + '#booking'}
                    aria-label={(offer.restricted ? 'Xem gói lễ ' : 'Xem lịch và đặt ') + car.name}
                    onClick={() =>
                      trackCtaClick('alternative_to_booking', {
                        reference_model: guide.id,
                        target_path: '/xe/' + car.slug,
                        group_size: people,
                      })
                    }
                  >
                    {offer.restricted ? 'Xem gói lễ' : 'Xem lịch và đặt'} <ArrowRight size={16} />
                  </a>
                )}
              </div>
            </article>
          ))}
        </div>
        <a className={link + ' mt-2'} href={'/xe' + query}>
          Xem tất cả xe{query && ' theo lịch này'} →
        </a>
      </section>
      <section className="mt-6">
        <h2 className={heading}>Cần kiểm tra gì khi đổi mẫu xe?</h2>
        <div className="mt-4 rounded-2xl border border-brand-100 bg-brand-50 p-4">
          <h3 className="font-bold text-brand-700">
            {guide.name} · {guide.question}
          </h3>
          <p className="mt-2 leading-7 text-slate-700">{guide.advice}</p>
          <a className={link} href={guide.more[0] + query}>
            {guide.more[1]} →
          </a>
        </div>
        {modelGuides
          .filter((item) => item !== guide)
          .map((item) => (
            <details key={item.id} className="border-b border-slate-200 py-1">
              <summary className="cursor-pointer py-3 text-sm font-semibold leading-6">
                {item.name} · {item.question}
              </summary>
              <p className="leading-7 text-slate-700">{item.advice}</p>
              <div className="flex flex-wrap gap-x-6">
                <a className={link} href="#gia-theo-lich" onClick={() => choose(item)}>
                  So giá xe gợi ý
                </a>
                <a className={link} href={item.more[0] + query}>
                  {item.more[1]}
                </a>
              </div>
            </details>
          ))}
      </section>
    </>
  );
}
