import { useEffect, useState } from 'react';
import { ArrowRight, Download, FileText } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { ServiceFAQ } from '../components/ServiceQuote';
import LuggagePlan from '../components/LuggagePlan';
import RentalRateStudy, { studyCars } from '../components/RentalRateStudy';
import BatteryPlanner from '../components/BatteryPlanner';
import VehicleAlternatives from '../components/VehicleAlternatives';
import { CargoGuide, ServiceGuide } from '../components/SpecialGuides';
import resources from '@/data/rentalResources.json';
import { useSEO } from '@/hooks/useSEO';
import { useSectionAnchor } from '@/hooks/useSectionAnchor';
import { useVehicles } from '@/hooks/useVehicles';
import { models } from '@/lib/luggage';
import { monthlyToday } from '@/lib/monthlyGuide';
import { useSearchParams } from 'react-router';
import { readHandover } from '@/lib/rentalHandover';
import { dailyEstimate, toolSchedule, handoverSummary } from '@/lib/scheduledQuote';
import { selectionQuery } from '@/lib/rentalPlanner';
import { fmtVND, loadHolidayRules, type HolidayPricingRule } from '@/lib/rentalPricing';
import { trackCtaClick } from '@/lib/analytics';

type Resource = (typeof resources)[number];
const link =
  'inline-flex items-center gap-2 text-sm font-bold text-brand-700 underline underline-offset-4 hover:text-indigo-600 min-h-11';
const button =
  'inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-brand-600 px-4 py-3 text-sm font-bold text-white hover:bg-brand-700';
const card = 'min-w-0 rounded-2xl border border-slate-200 bg-white p-4 sm:p-6';
const title = 'text-xl font-bold tracking-tight sm:text-2xl';
const formClass =
  'mt-1 block w-full max-w-full min-w-0 rounded-xl border border-slate-300 bg-white px-2 py-3 text-base font-medium text-slate-900';
const hours = Array.from({ length: 17 }, (_, i) => 7 + i);

function CompareCars({ people, study = false }: { people: number; study?: boolean }) {
  useSectionAnchor('gia-theo-lich');
  const { cars, loading } = useVehicles({ preferInitialSnapshot: true });
  const [params] = useSearchParams();
  const handover = readHandover(params);
  const [range, setRange] = useState(() => toolSchedule(params));
  const [rules, setRules] = useState<HolidayPricingRule[] | null>(null);
  const [failed, setFailed] = useState(false);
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
  const today = monthlyToday();
  const list = (study ? studyCars : models)
    .flatMap(([slug, name, hint]) => {
      const car = cars.find((c) => c.slug === slug && c.available && c.price > 0 && c.hasVerifiedSeats);
      return car ? [{ car, name, hint, quote: dailyEstimate(car, range, rules, new Date(), handover, params) }] : [];
    })
    .sort((a, b) => Number(a.car.seats < people) - Number(b.car.seats < people));
  const schedule = list[0]?.quote;
  const blocked = schedule?.policy?.allowed === false;
  const query = schedule && typeof window !== 'undefined' ? '?' + selectionQuery(range, handover, params) : '';
  return (
    <section className="mt-8 scroll-mt-24" id="gia-theo-lich">
      <h2 className={title}>{study ? 'Giá dự kiến cho lịch của bạn' : 'So giá thuê xe cho ' + people + ' người'}</h2>
      <p className="mt-2 text-sm leading-6 text-slate-600">
        {handoverSummary(handover)} Tổng trước ưu đãi, gồm phí giao nhận và điều chỉnh ngày lễ nếu có. Chọn xe để
        kiểm tra lịch trống và đổi điểm giao nhận.
      </p>
      <div className="my-4 grid gap-4 rounded-2xl border border-slate-200 bg-white p-4 md:grid-cols-2">
        {(['pickup', 'return'] as const).map((k, i) => {
          const day = i ? 'returnDate' : 'pickupDate',
            hour = i ? 'returnHour' : 'pickupHour',
            action = i ? 'trả' : 'nhận';
          return (
            <div
              key={k}
              className="grid min-w-0 grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)] max-[359px]:grid-cols-1 gap-2 text-sm font-semibold"
            >
              <label className="min-w-0">
                Ngày {action}
                <input
                  type="date"
                  className={formClass + ' appearance-none'}
                  min={i ? range.pickupDate : today}
                  value={range[day]}
                  onChange={(e) => {
                    const v = e.target.value;
                    setRange({
                      ...range,
                      [day]: v,
                      ...(!i && (range.returnDate < v || range.returnDate === range.pickupDate)
                        ? { returnDate: v }
                        : {}),
                    });
                  }}
                />
              </label>
              <label className="min-w-0">
                Giờ {action}
                <select
                  className={formClass}
                  value={range[hour]}
                  onChange={(e) => setRange({ ...range, [hour]: Number(e.target.value) })}
                >
                  {hours.map((h) => (
                    <option key={h} value={h}>
                      {h}:00
                    </option>
                  ))}
                </select>
              </label>
            </div>
          );
        })}
      </div>
      <p role="status" className="mb-4 text-sm font-semibold text-teal-800">
        {!list.length
          ? loading
            ? 'Đang tải xe…'
            : 'Chưa tải được danh mục. Hãy xem danh sách xe.'
          : !schedule
            ? 'Chọn lịch còn hiệu lực. Nếu thuê trong ngày, giờ trả cần cách giờ nhận ít nhất 4 tiếng.'
            : blocked
              ? 'Lịch này cần thuê theo gói lễ. Đổi ngày hoặc chọn một gói bên dưới.'
              : failed
                ? 'Chưa tải được giá theo lịch. Kiểm tra lại tại trang xe.'
                : !rules
                  ? 'Đang tính giá…'
                  : list.filter((r) => r.car.seats >= people).length +
                    (study ? ' mẫu có giá tham khảo' : ' mẫu đủ ghế · Cần xác nhận riêng chỗ xếp đồ')}
      </p>
      {blocked && (
        <div className="mb-4 flex flex-wrap gap-3">
          {schedule?.policy?.windows
            .filter((w) => w.pickup_date >= today)
            .map((w) => (
              <button
                key={w.pickup_date + w.return_date}
                className={button}
                onClick={() =>
                  setRange({
                    pickupDate: w.pickup_date,
                    returnDate: w.return_date,
                    pickupHour: 8,
                    returnHour: 20,
                  })
                }
              >
                {w.pickup_date} → {w.return_date}
              </button>
            ))}
        </div>
      )}
      <div className="grid gap-3 md:grid-cols-2">
        {list.map(({ car, name, hint, quote }) => {
          const enough = car.seats >= people,
            cost = quote?.cost;
          return (
            <article
              key={car.id}
              className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4"
            >
              <div className="flex items-center gap-3">
                <img
                  width={96}
                  height={64}
                  className="h-16 w-24 rounded-lg object-cover"
                  sizes="96px"
                  srcSet={car.thumbnail?.srcSet}
                  src={car.thumbnail?.src || car.images[0]}
                  alt={car.name}
                  loading="lazy"
                />
                <div>
                  <h3 className="font-bold">{name}</h3>
                  <p className="text-sm text-slate-600">
                    {car.seats} chỗ · {fmtVND(car.price)}/ngày
                  </p>
                </div>
              </div>
              <p className="flex-1 text-sm leading-5 text-slate-600">
                {enough ? hint : 'Thiếu ' + (people - car.seats) + ' chỗ cho nhóm của bạn.'}
              </p>
              {enough && quote && !blocked && (
                <a
                  className="text-sm font-semibold text-brand-700 underline underline-offset-4"
                  href={
                    '/blog/don-vi-thue-xe-tu-lai-ha-noi-nen-chon-ben-nao' +
                    query +
                    (query ? '&car=' : '?car=') +
                    car.slug +
                    '#so-bao-gia'
                  }
                  aria-label={'So báo giá ' + name}
                >
                  So với báo giá khác
                </a>
              )}
              {enough && quote && !blocked && (
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
                  {cost && (
                    <div>
                      <span className="block text-xs text-slate-600">Tổng tạm tính</span>
                      <strong className="text-lg tabular-nums text-teal-800">{fmtVND(cost.total)}</strong>
                    </div>
                  )}
                  <a
                    className={button}
                    aria-label={'Xem lịch và đặt ' + name}
                    href={query ? quote.href : '/xe/' + car.slug + '#booking'}
                    onClick={() => trackCtaClick(study ? 'study_vehicle' : 'cargo_vehicle', { target_path: '/xe/' + car.slug })}
                  >
                    Xem lịch và đặt <ArrowRight size={16} />
                  </a>
                </div>
              )}
            </article>
          );
        })}
      </div>
      <div className="mt-4 flex flex-wrap gap-x-6">
        <a className={link} href={'/xe' + query}>
          Xem tất cả xe
        </a>
        <a className={link} href={'/blog/don-vi-thue-xe-tu-lai-ha-noi-nen-chon-ben-nao' + query}>
          Cách đối chiếu phí và cọc
        </a>
      </div>
    </section>
  );
}

function Handover({ page }: { page: Resource }) {
  return (
    <>
      <div className={card}>
        <h2 className={title}>Tải mẫu trống 2 trang A4</h2>
        <p className="mt-2 text-sm leading-6 text-slate-600">
          Chọn Word để điền trên máy hoặc PDF để in và viết tay. Mẫu tham khảo không cần đăng nhập hay gửi thông
          tin cá nhân lên web.
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          {['docx', 'pdf'].map((ext) => (
            <a
              key={ext}
              className={ext === 'docx' ? button : button + ' !bg-slate-100 !text-brand-700'}
              href={page.path + '.' + ext}
              download
              onClick={() => trackCtaClick('handover_form_' + ext, { target_path: page.path })}
            >
              <Download size={17} />
              {ext === 'docx' ? 'Tải Word để điền' : 'Tải PDF để in'}
            </a>
          ))}
        </div>
      </div>
      <section className="mt-7">
        <h2 className={title}>Ví dụ đối chiếu cùng một xe</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {[
            [
              '01 · Nhận xe',
              '08:00 · 34.812 km · Pin 85%',
              'Vết xước khoảng 3 cm bên phải cản sau. Ảnh N01 chụp cả cản, N02 chụp gần vết xước.',
            ],
            [
              '02 · Trả xe',
              '20:00 · 35.044 km · Pin 82%',
              'Đã đi 232 km. Ảnh T01 và T02 chụp cùng góc. Nếu vết xước giữ nguyên, ghi “đã có khi nhận”.',
            ],
          ].map(([label, meter, text]) => (
            <div className={card} key={label}>
              <h3 className="text-sm font-bold text-teal-800">{label}</h3>
              <p className="mt-2 font-bold">{meter}</p>
              <p className="mt-2 text-sm leading-6">{text}</p>
            </div>
          ))}
        </div>
        <p className="mt-3 text-sm leading-6 text-slate-600">
          Số liệu minh họa. Nếu đã thống nhất trả pin ở mức 85%, hai bên cần đối chiếu 3 điểm phần trăm còn
          thiếu theo thỏa thuận. Với xe xăng, ghi số vạch theo cùng thang đo cả hai lần.
        </p>
        <div className="mt-2 flex flex-wrap gap-x-6">
          <a className={link} href="/tai-lieu/checklist-nhan-tra-xe-tu-lai">
            Mở danh sách kiểm tra và 8 góc chụp
          </a>
          <a className={link} href="/blog/bien-ban-ban-giao-xe-thue-can-co-gi">
            Xem cách ghi từng mục
          </a>
        </div>
      </section>
    </>
  );
}

export default function RentalResources({ page }: { page: Resource }) {
  const cargo = page.key === 'cargo';
  const service = page.key === 'largeGroup' || page.key === 'monthlyDriver';
  const van = page.key === 'cargoVan';
  const [people, setPeople] = useState(4);
  useSEO({
    title: page.title,
    description: page.description,
    canonical: 'https://www.carmatch.vn' + page.path,
  });
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Navbar />
      <main id="main-content" className="mx-auto max-w-5xl px-4 pb-12 pt-24 sm:px-6 lg:pt-28">
        <nav aria-label="Đường dẫn" className="mb-4 flex flex-wrap items-center gap-2 text-sm text-slate-600">
          <a href="/">Trang chủ</a> / {page.key === 'monthlyDriver' ? <a href="/thue-xe-co-tai-xe-ha-noi">Xe có tài xế</a> : <a href="/xe">Thuê xe tự lái</a>}
        </nav>
        <h1 className="text-balance text-3xl font-extrabold tracking-tight text-brand-700 sm:text-4xl">
          {page.heading}
        </h1>
        <p className="mb-6 mt-3 max-w-3xl leading-7 text-slate-600">{page.lead}</p>
        {page.key === 'largeGroup' || page.key === 'monthlyDriver' ? (
          <ServiceGuide kind={page.key} />
        ) : van ? (
          <CargoGuide />
        ) : page.key === 'alternatives' ? (
          <VehicleAlternatives />
        ) : page.key === 'rates' ? (
          <><RentalRateStudy /><CompareCars people={1} study /></>
        ) : page.key === 'battery' ? (
          <BatteryPlanner />
        ) : cargo ? (
          <>
            <section className={card}>
              <div className="mb-3 flex flex-wrap items-center justify-between gap-x-4">
                <h2 className={title}>Bạn mang theo gì?</h2>
                <a className={link} href="#gia-theo-lich">
                  So giá theo lịch ↓
                </a>
              </div>
              <LuggagePlan people={people} setPeople={setPeople} />
            </section>
            <p className="mt-3 text-sm leading-6 text-slate-600">
              Sơ đồ ước tính từ kích thước đồ. Car Match chưa có số đo và ảnh thử xếp đủ sáu mẫu xe. Hãy kiểm
              tra trên xe trước khi chốt.
            </p>
            <CompareCars people={people} />
            <section className={card + ' mt-5 grid items-center gap-5 sm:grid-cols-[180px_1fr]'}>
              <img
                className="mx-auto max-h-60 rounded-xl"
                src="/tai-lieu/cop-vf5.webp"
                loading="lazy"
                width="180"
                height="240"
                alt="Khoang hành lý phía sau VinFast VF5 của Car Match"
              />
              <div>
                <h2 className={title}>Đối chiếu với cốp thật</h2>
                <p className="mt-2 leading-7">
                  Ảnh VF5 của Car Match giúp bạn xác định vị trí đo. Đo ngang giữa hai hốc bánh, đo từ lưng ghế
                  tới mặt trong cửa cốp và đo chiều cao ở điểm thấp nhất. Thử đưa kiện lớn nhất qua cửa cốp
                  trước khi xếp các kiện nhỏ.
                </p>
                <div className="mt-2 flex flex-wrap gap-x-4">
                  <a className={link} href="/thue-xe-van-cho-hang-tu-lai-ha-noi">Tính chỗ cho thùng hàng</a>
                  <a className={link} href="/thue-xe-9-cho-tu-lai-ha-noi">Hỏi xe 8–9 chỗ</a>
                  <a className={link} href="/blog/xpander-cho-duoc-bao-nhieu-vali">
                    Xếp vali trên Xpander
                  </a>
                  <a className={link} href="/blog/limo-green-cho-duoc-bao-nhieu-vali">
                    Cốp Limo Green
                  </a>
                  <a className={link} href="/blog/carnival-di-6-nguoi-va-vali">
                    Carnival cho 6 người
                  </a>
                </div>
              </div>
            </section>
          </>
        ) : (
          <Handover page={page} />
        )}
        <ServiceFAQ title="Câu hỏi thường gặp" items={page.faq} />
        {service && <a className={button} href="#hoi-gia">Hỏi giá theo lịch <ArrowRight size={16} /></a>}
        {!service && !van && <section className={card + ' flex flex-wrap items-center justify-between gap-4'}>
          <a className={link} href={resources[cargo ? 1 : 0].path}>
            <FileText size={17} />
            {resources[cargo ? 1 : 0].heading}
          </a>
          <a className={button} href={page.key !== 'handover' ? '#gia-theo-lich' : '/cong-cu/tinh-chi-phi-thue-xe-tu-lai'}>
            Xem giá theo lịch và chọn xe <ArrowRight size={16} />
          </a>
        </section>}
      </main>
      <Footer />
    </div>
  );
}
