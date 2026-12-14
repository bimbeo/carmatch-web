import { useState } from 'react';
import { useSearchParams } from 'react-router';
import { ArrowRight, BatteryCharging } from 'lucide-react';
import { useVehicles } from '@/hooks/useVehicles';
import { useDailyRates } from '@/hooks/useDailyRates';
import { batteryBudget, batteryBounds, batteryExample, type BatteryInputs } from '@/lib/batteryBudget';
import { fmtVND } from '@/lib/rentalPricing';
import { initialSchedule, selectionQuery } from '@/lib/rentalPlanner';
import { readHandover, handoverCost } from '@/lib/rentalHandover';
import { modelFamily, scheduledOffer } from '@/lib/rentalDiscovery';
import { BOOKING_PICKUP_LOCATIONS } from '@/data/bookingPickupLocations';
import { trackCtaClick } from '@/lib/analytics';
import DateRangeFilter, { type AvailabilityResult } from './DateRangeFilter';

const labels: Record<keyof BatteryInputs, string> = {
  distance: 'Cả chuyến (km)',
  capacity: 'Pin hữu dụng (kWh)',
  start: 'Pin lúc đi (%)',
  reserve: 'Giữ lại (%)',
  target: 'Sạc tới (%)',
  low: 'Mức thấp',
  high: 'Mức cao',
  rate: 'Đơn giá tự trả (đ/kWh)',
};
const numeric = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 2 });
function band(a: number, b: number) {
  return numeric.format(a) + (numeric.format(a) === numeric.format(b) ? '' : '–' + numeric.format(b));
}
const box = 'rounded-2xl border border-slate-200 bg-white p-4 sm:p-6';
const field =
  'mt-1 block w-full min-h-11 min-w-0 rounded-xl border border-slate-300 bg-white px-3 text-base font-semibold text-slate-950 focus:border-emerald-600';
const jump =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-brand-700 px-4 py-3 text-sm font-bold text-white hover:bg-brand-800';

function QuoteElectricCars() {
  const [params] = useSearchParams();
  const [range, setRange] = useState(() => initialSchedule(params, 1));
  const [availability, setAvailability] = useState<AvailabilityResult>({
    unavailableModels: [],
    unavailableVehicleIds: [],
  });
  const [checked, setChecked] = useState(false);
  const { cars, loading } = useVehicles();
  const { rules, failed } = useDailyRates();
  const handover = readHandover(params);
  const fleet = cars
    .filter((c) => c.available && c.fuel === 'Điện' && c.price > 0 && !modelFamily(c.slug))
    .sort((a, b) => a.price - b.price);
  const point = BOOKING_PICKUP_LOCATIONS.find((p) => p.id === handover.point)?.name;
  const delivery = handoverCost(handover);
  const query = selectionQuery(range, handover, params);
  query.set('fuelFilter', 'Điện');
  return (
    <section className="mt-8 scroll-mt-24" id="gia-theo-lich">
      <h2 className="text-2xl font-bold">Giá thuê xe điện theo lịch</h2>
      <p className="mb-4 mt-2 text-sm leading-6 text-slate-600">
        {delivery
          ? `Phí ${handover.mode === 'airport' ? 'Nội Bài' : 'tận nơi'} ${handover.direction === 'roundtrip' ? 'hai chiều' : handover.direction === 'pickup' ? 'chiều nhận' : 'chiều trả'} ${fmtVND(delivery)} đã tính vào tổng. `
          : `Tự nhận và trả tại ${point}, miễn phí giao nhận. `}
        Chọn xe để đổi điểm hẹn và kiểm tra lịch. Giá trước ưu đãi, chưa cộng tiền sạc tự trả hoặc phí vượt
        km.
      </p>
      <DateRangeFilter
        initialPickupDate={range.pickupDate}
        initialPickupHour={range.pickupHour}
        initialReturnDate={range.returnDate}
        initialReturnHour={range.returnHour}
        onRangeChange={(pickupDate, returnDate, pickupHour, returnHour) =>
          setRange({ pickupDate, returnDate, pickupHour, returnHour })
        }
        onFilter={setAvailability}
        onActiveChange={setChecked}
        analyticsSource="battery_budget"
      />
      <div className="grid gap-3 sm:grid-cols-2">
        {fleet.map((car) => {
          const busy =
            checked &&
            (availability.unavailableVehicleIds.includes(car.id) ||
              availability.unavailableModels.includes(car.name));
          const offer = scheduledOffer(car, range, handover, rules, params);
          const price = busy
            ? 'Bận lịch'
            : !offer
              ? 'Đổi lịch'
              : offer.restricted
                ? 'Xem gói lễ'
                : offer.cost
                  ? fmtVND(offer.cost.total)
                  : failed
                    ? 'Kiểm tra giá'
                    : 'Đang tính…';
          const row = (
            <>
              <span className="min-w-0">
                {car.name}
                <span className="mt-1 block text-xs font-normal text-slate-600">
                  {car.seats} chỗ{car.kmPerDay > 0 ? ' · ' + car.kmPerDay + ' km/ngày' : ''}
                </span>
              </span>
              <span className="inline-flex items-center gap-1">
                {price}
                {!busy && offer && <ArrowRight size={16} />}
              </span>
            </>
          );
          const style =
            'flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-200 bg-white p-4 text-sm font-bold';
          return busy || !offer ? (
            <div className={style + ' text-slate-500'} key={car.id}>
              {row}
            </div>
          ) : (
            <a
              key={car.id}
              className={style + ' text-brand-700 hover:border-emerald-600'}
              href={offer.href}
              onClick={() => trackCtaClick('battery_to_booking', { target_path: '/xe/' + car.slug })}
            >
              {row}
            </a>
          );
        })}
      </div>
      {!fleet.length && (
        <p role="status">
          {loading ? 'Đang tải xe…' : 'Chưa có dữ liệu giá. Kiểm tra trong danh sách xe điện.'}
        </p>
      )}
      <a
        className="mt-4 inline-flex min-h-11 items-center text-sm font-bold text-brand-700 underline"
        href={'/xe?' + query}
      >
        Xem tất cả xe điện theo lịch →
      </a>
    </section>
  );
}

export default function BatteryPlanner() {
  const [values, setValues] = useState<Record<keyof BatteryInputs, number | string>>(batteryExample);
  const input = Object.fromEntries(
    Object.entries(values).map(([k, v]) => [k, v === '' ? NaN : Number(v)]),
  ) as BatteryInputs;
  const result = batteryBudget(input);
  function control(key: keyof BatteryInputs) {
    return (
      <label className="block min-w-0 text-sm font-semibold" key={key}>
        {labels[key]}
        <input
          className={field}
          type="number"
          inputMode="decimal"
          min={batteryBounds[key][0]}
          max={batteryBounds[key][1]}
          step="any"
          name={key}
          required
          value={values[key]}
          aria-invalid={result.error === key}
          aria-describedby={result.error === key ? 'pin-error' : undefined}
          onChange={(event) => setValues({ ...values, [key]: event.target.value })}
        />
      </label>
    );
  }
  return (
    <>
      <section
        className="grid items-start gap-4 md:grid-cols-[1.1fr_1fr]"
        id="calculator"
        aria-label="Dự toán pin và sạc"
      >
        <div className={box}>
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-xl font-bold">Thông số chuyến đi</h2>
            <button
              className="min-h-11 text-sm font-bold text-brand-700 underline"
              onClick={() => setValues(batteryExample)}
            >
              Đặt lại ví dụ
            </button>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {control('distance')}
            {control('capacity')}
            {control('start')}
            {control('reserve')}
          </div>
          <fieldset className="my-4 min-w-0">
            <legend className="text-sm font-bold">Tiêu thụ (kWh/100 km)</legend>
            <div className="mt-1 grid grid-cols-2 gap-3">
              {control('low')}
              {control('high')}
            </div>
          </fieldset>
          <div className="grid grid-cols-2 gap-3 items-end">
            {control('target')}
            {control('rate')}
          </div>
          <p className="mt-3 text-sm leading-6 text-slate-600">
            Số có sẵn chỉ là ví dụ. Dùng mức tiêu thụ trên hành trình tương tự với số người và hành lý của
            bạn. Nhập 0 nếu chưa tính tiền sạc.
          </p>
          {result.error && (
            <p role="alert" id="pin-error" className="mt-2 text-sm font-semibold text-red-700">
              {labels[result.error]}. {result.message}
            </p>
          )}
        </div>
        <div className="rounded-2xl bg-[#10163f] p-5 text-white sm:p-6">
          <h2 className="flex items-center gap-2 text-base font-semibold">
            <BatteryCharging className="text-emerald-300" aria-hidden />
            Trước khi chạm mức dự phòng
          </h2>
          <div aria-live="polite" aria-atomic="true">
            {result.error ? (
              <p className="my-6">Kiểm tra lại thông số để xem ước tính.</p>
            ) : (
              <>
                <p data-range className="my-3 text-3xl font-bold tracking-tight text-emerald-300">
                  {band(result.high.initialKm, result.low.initialKm)} km
                </p>
                <p className="mb-4 text-sm leading-6 text-slate-200">
                  Có {numeric.format(result.available)} kWh để đi từ {input.start}% xuống {input.reserve}%.{' '}
                  {input.start === input.reserve
                    ? 'Cần sạc trước khi đi.'
                    : 'Dùng mốc thấp hơn để tìm điểm dừng sớm hơn.'}
                </p>
                <dl className="divide-y divide-white/15 text-sm">
                  {[
                    ['Điện dùng cả chuyến', band(result.low.used, result.high.used) + ' kWh'],
                    ['Cần nạp thêm vào pin', band(result.low.needed, result.high.needed) + ' kWh'],
                    ['Số lần sạc tối thiểu', band(result.low.stops, result.high.stops) + ' lần'],
                    ...(input.rate
                      ? [['Nếu tự trả toàn bộ', band(result.low.fee, result.high.fee) + 'đ']]
                      : []),
                  ].map(([label, value]) => (
                    <div className="flex flex-wrap justify-between gap-2 py-3" key={label}>
                      <dt>{label}</dt>
                      <dd className="font-bold">{value}</dd>
                    </div>
                  ))}
                </dl>
                <p className="mt-3 text-sm leading-6 text-slate-200">
                  Mỗi lần từ {input.reserve}% lên {input.target}% nạp {numeric.format(result.perStop)} kWh.
                  Lần cuối chỉ tính phần còn thiếu. Trạm thực tế có thể khiến bạn phải dừng nhiều hơn.
                </p>
              </>
            )}
          </div>
          <a className={jump + ' mt-5 w-full !bg-emerald-300 !text-slate-950'} href="#gia-theo-lich">
            So giá thuê và chọn xe <ArrowRight size={16} />
          </a>
        </div>
      </section>
      <details className={box + ' mt-4 text-sm leading-6 text-slate-700'}>
        <summary className="cursor-pointer font-bold text-brand-700">Cách tính và ví dụ đi 300 km</summary>
        <p className="mt-3">
          Pin hữu dụng 40 kWh, từ 80% xuống 20% dùng được 40 × 60% = 24 kWh. Với mức tiêu thụ 15–20 kWh/100
          km, lấy 24 chia cho từng mức rồi nhân 100, bạn đi được khoảng 120–160 km.
        </p>
        <p className="mt-2">
          Đi 300 km dùng 45–60 kWh, cần nạp thêm 21–36 kWh. Mỗi lần nạp tối đa 24 kWh theo mức đã chọn nên
          cần ít nhất 1–2 lần. Hãy kiểm tra khoảng cách giữa các trạm, thời gian chờ và mức pin cần trả.
        </p>
        <p className="mt-2">
          Chi phí quy đổi bằng điện cần nạp thêm nhân đơn giá. Chưa tính hao hụt, phí đỗ, điện đã có lúc
          nhận xe hoặc lần sạc riêng để trả xe.{' '}
          <a className="font-bold underline" href="/blog/thue-xe-dien-ai-tra-phi-sac">
            Kiểm tra khoản sạc được bao gồm
          </a>
          .
        </p>
      </details>
      <QuoteElectricCars />
      <nav
        aria-label="Kinh nghiệm sạc xe"
        className="mt-2 flex flex-wrap gap-x-6 text-sm font-semibold text-brand-700 underline"
      >
        <a className="py-3" href="/blog/lap-ke-hoach-sac-xe-dien-khi-di-tinh">
          Chọn trạm và điểm dự phòng
        </a>
        <a className="py-3" href="/blog/chi-phi-sac-vf5-cho-chuyen-di-300-km">
          Ví dụ VF5 đi 300 km
        </a>
        <a className="py-3" href="/thue-xe-dien-ha-noi">
          Xem các mẫu xe điện tại Hà Nội
        </a>
      </nav>
    </>
  );
}
