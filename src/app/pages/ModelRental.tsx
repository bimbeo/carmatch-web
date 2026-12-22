import { useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { ArrowRight, MapPin } from 'lucide-react';
import type { Car } from '@/data/cars';
import { BOOKING_PICKUP_LOCATIONS } from '@/data/bookingPickupLocations';
import { useSEO } from '@/hooks/useSEO';
import { useDailyRates } from '@/hooks/useDailyRates';
import { trackCtaClick } from '@/lib/analytics';
import { fmtVND } from '@/lib/rentalPricing';
import { initialSchedule, selectionQuery } from '@/lib/rentalPlanner';
import { readHandover } from '@/lib/rentalHandover';
import { modelMeta, modelOptions, scheduledOffer, type Family } from '@/lib/rentalDiscovery';
import DateRangeFilter, { type AvailabilityResult } from '../components/DateRangeFilter';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

const link = 'inline-flex min-h-11 items-center gap-1 text-sm font-bold text-brand-700 hover:underline';

export default function ModelRental({
  family,
  cars,
  loading,
}: {
  family: Family;
  cars: Car[];
  loading: boolean;
}) {
  const [params] = useSearchParams();
  const [range, setRange] = useState(() => initialSchedule(params, 1));
  const [picked, setPicked] = useState(params.has('from') || params.has('hub'));
  const [busy, setBusy] = useState<AvailabilityResult>({
    unavailableVehicleIds: [],
    unavailableModels: [],
  });
  const [checked, setChecked] = useState(false);
  const { rules, failed } = useDailyRates();
  const handover = readHandover(params);
  const options = modelOptions(family, cars);
  const vf3 = family === 'VF3';
  const slug = vf3 ? 'vf3' : 'vinfast-vf5';
  const meta = modelMeta(family, options[0]?.price);
  useSEO({ ...meta, canonical: 'https://www.carmatch.vn/xe/' + slug, ogImage: options[0]?.images[0] });
  const quotes = options.map((car) => ({
    car,
    offer: scheduledOffer(car, range, handover, rules, params),
    blocked:
      checked && (busy.unavailableVehicleIds.includes(car.id) || busy.unavailableModels.includes(car.name)),
  }));
  const first = quotes[0]?.offer;
  const withRange = (path: string) => (first && picked ? path + '?' + first.query : path);
  const other = vf3 ? '/xe/vinfast-vf5' : '/xe/vf3';
  const point = BOOKING_PICKUP_LOCATIONS.find((p) => p.id === handover.point)?.name;
  const area =
    handover.mode === 'self'
      ? 'Tự nhận tại ' + point
      : (handover.mode === 'airport' ? 'Nội Bài' : 'Giao tận nơi') +
        (handover.direction === 'pickup'
          ? ' · chỉ giao xe'
          : handover.direction === 'return'
            ? ' · chỉ nhận lại'
            : ' · hai chiều');
  return (
    <div className="min-h-screen bg-slate-50 text-slate-950">
      <Navbar />
      <main id="main-content" className="mx-auto max-w-6xl px-4 pb-14 pt-24 sm:px-6 lg:pt-28">
        <nav className="mb-3 flex gap-2 text-sm text-slate-600" aria-label="Đường dẫn">
          <Link to="/">Trang chủ</Link> / <Link to={withRange('/xe')}>Danh sách xe</Link> / {family}
        </nav>
        <h1 className="text-3xl font-black tracking-tight sm:text-4xl">{meta.heading}</h1>
        <p className="mt-3 max-w-3xl leading-6 text-slate-700">
          {options.length > 0 && <strong>Giá từ {fmtVND(options[0].price)}/ngày. </strong>}
          {vf3
            ? 'VF3 có 4 chỗ. Chọn ngày để so các đời xe và xem tổng tiền thuê cho cả chuyến.'
            : 'VF5 có 5 chỗ. Chọn ngày để so màu xe, hạn mức km và tổng tiền thuê của từng xe.'}
        </p>
        <section id="booking" className="mt-5 scroll-mt-24" aria-label="Chọn lịch và xe">
          <DateRangeFilter
            initialPickupDate={range.pickupDate}
            initialReturnDate={range.returnDate}
            initialPickupHour={range.pickupHour}
            initialReturnHour={range.returnHour}
            onFilter={setBusy}
            onActiveChange={setChecked}
            analyticsSource={'model_' + slug}
            onRangeChange={(pickupDate, returnDate, pickupHour, returnHour) => {
              setPicked(true);
              setRange({ pickupDate, returnDate, pickupHour, returnHour });
            }}
          />
          <div className="mb-3 flex flex-wrap items-center justify-between gap-1 text-sm text-slate-600">
            <span className="flex items-center gap-1">
              <MapPin size={16} />
              {area}
            </span>
            <span role="status">
              {loading
                ? 'Đang tải xe…'
                : !quotes.length
                  ? 'Chưa có xe niêm yết giá.'
                  : !first
                    ? 'Kiểm tra lại ngày và giờ thuê.'
                    : first.restricted
                      ? 'Lịch này cần chọn theo gói lễ. Xem lịch từng xe.'
                      : failed
                        ? 'Chưa tải được giá theo lịch. Kiểm tra lại trên trang xe.'
                        : checked
                          ? `${quotes.filter((x) => !x.blocked).length}/${quotes.length} xe có thể gửi yêu cầu`
                          : 'Lịch cần xác nhận theo xe.'}
            </span>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {quotes.map(({ car, offer, blocked }) => {
              const detail = withRange('/xe/' + car.slug);
              const cost = !blocked && offer?.cost;
              const month =
                offer && car.priceMonth && (picked || rules)
                  ? '/thue-xe-thang?' + offer.query + '&vehicle=' + car.slug + '#monthly-builder'
                  : null;
              return (
                <article
                  key={car.slug}
                  className="flex min-w-0 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white"
                >
                  <Link to={detail} tabIndex={-1} aria-hidden="true">
                    <img
                      src={car.thumbnail?.src || car.images[0]}
                      srcSet={car.thumbnail?.srcSet}
                      sizes="(min-width: 1024px) 360px, (min-width: 640px) 50vw, 100vw"
                      className="aspect-[2/1] w-full object-cover"
                      alt=""
                    />
                  </Link>
                  <div className="flex grow flex-col p-4">
                    <h2 className="text-xl font-bold">
                      <Link to={detail}>{car.name}</Link>
                    </h2>
                    <p className="mt-1 text-sm text-slate-600">
                      {car.variant && !car.name.toLowerCase().includes(car.variant.toLowerCase())
                        ? car.variant + ' · '
                        : ''}
                      {car.color && car.color + ' · '}
                      {car.kmPerDay} km/ngày · {fmtVND(car.price)}/ngày
                    </p>
                    <div className="mt-3 grow border-t border-slate-100 pt-3 text-sm">
                      <p className={blocked ? 'text-amber-800' : 'text-slate-600'}>
                        {blocked
                          ? 'Bận trong lịch này'
                          : cost
                            ? 'Tổng dự kiến trước ưu đãi'
                            : 'Xem giá và điều kiện trên trang xe'}
                      </p>
                      {cost && (
                        <>
                          <strong className="mt-1 block text-2xl text-brand-700">
                            {fmtVND(cost.total)}
                          </strong>
                          <p className="mt-1 text-xs text-slate-600">
                            {cost.delivery
                              ? 'Đã gồm giao nhận ' + fmtVND(cost.delivery)
                              : 'Tự nhận và trả miễn phí'}
                            {cost.holiday ? ' · Đã tính giá lễ' : ''}
                          </p>
                        </>
                      )}
                      {month && (
                        <Link className={link} to={month}>
                          Giá tháng {fmtVND(car.priceMonth!)} →
                        </Link>
                      )}
                    </div>
                    <Link
                      to={!offer || (!picked && !rules && !failed) ? detail + '#booking' : offer.href}
                      onClick={() => trackCtaClick('model_to_booking', { target_path: '/xe/' + car.slug })}
                      className="mt-3 flex min-h-11 items-center justify-center gap-2 rounded-xl bg-brand-600 px-3 text-sm font-bold text-white hover:bg-brand-700"
                    >
                      {blocked ? 'Chọn ngày khác' : cost && checked ? 'Chọn xe và đặt' : 'Xem lịch xe'}{' '}
                      <ArrowRight size={16} />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
        <section className="mt-7 border-t border-slate-200 pt-5">
          <h2 className="text-lg font-bold">
            {vf3 ? 'Khi nào nên cân nhắc VF5?' : 'Đi xa bằng VF5 cần kiểm tra gì?'}
          </h2>
          <p className="mt-1 max-w-3xl text-sm leading-6 text-slate-700">
            {vf3
              ? 'Đi đủ 4 người và có vali lớn, hãy kiểm tra chỗ để đồ khi vẫn dựng ghế sau. Nếu cần chỗ thứ năm, so thêm VF5 theo đúng lịch trên.'
              : 'Đối chiếu km cả hai chiều với hạn mức của xe. Xác nhận mức pin khi nhận, mức cần trả và trụ sạc thuộc gói trước khi lên đường.'}
          </p>
          <div className="flex flex-wrap gap-x-5">
            <Link className={link} to={withRange(other)}>
              So với {vf3 ? 'VF5' : 'VF3'} cùng lịch
            </Link>
            <Link className={link} to={withRange('/tai-lieu/so-sanh-cop-xe-thue-theo-vali')}>
              Ước tính chỗ để vali
            </Link>
            <Link
              className={link}
              to={vf3 ? '/blog/thue-xe-dien-ai-tra-phi-sac' : '/blog/chi-phi-sac-vf5-cho-chuyen-di-300-km'}
            >
              Chi phí sạc
            </Link>
            <Link className={link} to={withRange('/thue-xe-dien-ha-noi')}>
              Xem các xe điện khác
            </Link>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
