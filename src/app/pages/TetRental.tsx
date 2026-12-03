import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { CalendarDays, CarFront, Check, Sparkles } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import BookingWidget from '../components/BookingWidget';
import { tetBookingZaloClick, type TetBookingStatus } from '../components/TetBookingRequest';
import TetRentalCalendar from './TetRentalCalendar';
import TetRentalFleet, { type TetModelAvailability } from './TetRentalFleet';
import { useSEO } from '@/hooks/useSEO';
import { useVehicles } from '@/hooks/useVehicles';
import { trackEvent } from '@/lib/analytics';
import type { Car } from '@/data/cars';
import {
  initialTetSelection, tetArticles, tetLocalLinks, tetPickupAreas, tetRentalCampaign as campaign,
  tetRentalFaq, tetRentalHero, tetRentalZalo, tetRoutes, type TetRentalSelection,
} from '@/data/tetRentalCampaign';
import { isCivilDate, TET_RENTAL_SOURCE, validateTetDates, vietnamToday } from '@/data/tetRentalDates.mjs';
import './tetRental.css';

const STORE_KEY = 'carmatch_tet_rental_selection_v1';
const tripPath = '/lap-ke-hoach-chuyen-di';
const campaignNav = {
  links: [
    { href: '#lich', label: 'Lịch Tết' }, { href: '#xe', label: 'Xe & giá' },
    { href: '#booking', label: 'Đặt xe' }, { href: '#chuyen-di', label: 'Chuẩn bị chuyến đi' },
    { href: '#faq', label: 'Giải đáp' },
  ],
  cta: { href: '#tim-xe', label: 'Tìm xe Tết ↗' },
};
const tripTips = [
  ['Chọn xe theo hành lý', 'Đếm cả vali lớn, quà Tết và xe đẩy trước khi chọn xe.'],
  ['Chia chặng đường dài', 'Đặt giờ xuất phát và dành thời gian nghỉ giữa các chặng.'],
  ['Điện hay xăng?', 'Kiểm tra điểm sạc trên tuyến nếu chọn xe điện.'],
];
const handoverCards = [
  ['Hồ sơ', 'Giấy tờ thuê xe', 'Chuẩn bị CCCD hoặc giấy tờ định danh và bằng lái phù hợp, còn hiệu lực. Nếu có người lái thay, hãy báo khi đặt xe.'],
  ['Điểm hẹn', 'Nhận xe thuận đường', 'Tự đến điểm nhận xe hoặc hẹn giao tận nơi, tại chung cư hay sân bay. Car Match sẽ xác nhận điểm hẹn, giờ và phí giao nhận.'],
  ['Chi phí', 'Cọc và bảo đảm', 'Cọc giữ lịch được thông báo trước khi bạn xác nhận thuê. Tài sản bảo đảm khi nhận xe và các khoản phụ phí được nêu riêng.'],
  ['Hỗ trợ', 'Kiểm tra xe và hỗ trợ', 'Cùng kiểm tra xe, chụp lại hiện trạng và thống nhất cách liên hệ nếu gặp sự cố.'],
];
const priceGroups = [
  ['VinFast VF3 · 4 chỗ', '1–2 người, ít đồ', /^vinfast\s*vf\s*3$/i],
  ['VinFast VF5 · 5 chỗ', 'Gia đình nhỏ, đi lại dịp Tết', /^vinfast\s*vf\s*5$/i],
  ['VinFast VF6 · 5 chỗ', 'Gia đình cần thêm không gian', /^vinfast\s*vf\s*6$/i],
] as const;

function SectionHeading({ label, title, children }: { label: string; title: string; children?: ReactNode }) {
  return <div className="tet-section-head"><div><p className="tet-eyebrow">{label}</p><h2>{title}</h2></div>{children && <p>{children}</p>}</div>;
}

function ZaloLink({ label, placement }: { label: string; placement: string }) {
  return <a className="tet-btn tet-btn-outline" href={tetRentalZalo} target="_blank" rel="noreferrer"
    onClick={() => tetBookingZaloClick(placement)}>{label}</a>;
}

function selectionKey(selection: TetRentalSelection) {
  const { pickup, pickupTime, returnDate, returnTime } = selection;
  return `${pickup}T${pickupTime}/${returnDate}T${returnTime}`;
}

export default function TetRental() {
  useSEO({
    title: campaign.title, description: campaign.description, canonical: campaign.canonical,
    ogImage: campaign.image, ogImageAlt: tetRentalHero.alt, ogImageSize: campaign.socialImage,
    noIndex: typeof window === 'undefined' || window.location.hostname !== 'www.carmatch.vn',
  });
  const { cars } = useVehicles({ preferInitialSnapshot: true });
  const catalog = cars.filter((car) => car.available && car.hasVerifiedSeats && car.seats >= 4 && car.seats <= 7);
  const featured = [
    ...priceGroups.map(([, , pattern]) => catalog.find((car) => car.hasVehiclePhoto && pattern.test(car.model || car.name))),
    catalog.find((car) => car.hasVehiclePhoto && car.seats === 7),
  ].filter((car): car is Car => Boolean(car));
  const fleet = [...featured, ...catalog.filter((car) => !featured.includes(car))];
  const [selection, setSelection] = useState(initialTetSelection);
  const [today, setToday] = useState('');
  const [restored, setRestored] = useState(false);
  const [activePreset, setActivePreset] = useState('');
  const [selectedSlug, setSelectedSlug] = useState('');
  const [error, setError] = useState('');
  const [hasSearched, setHasSearched] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [mobileCtaVisible, setMobileCtaVisible] = useState(false);
  const [availability, setAvailability] = useState<{
    key: string; state: 'checking' | 'ready' | 'error'; models?: TetModelAvailability;
  } | null>(null);
  const inFlight = useRef<{ key: string; controller: AbortController } | null>(null);
  const selected = fleet.find((car) => car.slug === selectedSlug && car.seats >= selection.passengers);
  const latestAvailability = availability?.key === selectionKey(selection) ? availability : null;
  const modelStatus = latestAvailability?.models || null;
  const selectedSeats = selected && modelStatus?.get(selected.slug);
  const bookingStatus: TetBookingStatus = !selected ? 'unchecked'
    : latestAvailability?.state === 'checking' ? 'checking'
    : latestAvailability?.state === 'error' ? 'error'
    : latestAvailability?.state === 'ready'
      ? typeof selectedSeats === 'number' && selectedSeats >= selection.passengers ? 'requestable' : 'blocked'
      : 'unchecked';

  useEffect(() => {
    const currentDate = vietnamToday();
    setToday(currentDate);
    try {
      const saved = JSON.parse(sessionStorage.getItem(STORE_KEY) || 'null');
      if (saved?.selection && typeof saved.selection === 'object') {
        const item = saved.selection as TetRentalSelection;
        if (!validateTetDates(item) && tetPickupAreas.some(({ id }) => id === item.area)
            && Number.isInteger(item.passengers) && item.passengers >= 1 && item.passengers <= 8) {
          setSelection(item);
          if (typeof saved.slug === 'string') setSelectedSlug(saved.slug);
        }
      } else if (initialTetSelection.pickup < currentDate) {
        setSelection({ ...initialTetSelection, pickup: '', returnDate: '' });
      }
    } catch {
      // A saved selection is optional on browsers that disable storage.
    }
    setRestored(true);
    return () => { inFlight.current?.controller.abort(); inFlight.current = null; };
  }, []);

  useEffect(() => {
    if (!restored) return;
    try { sessionStorage.setItem(STORE_KEY, JSON.stringify({ selection, slug: selectedSlug })); } catch { /* optional storage */ }
  }, [restored, selection, selectedSlug]);

  useEffect(() => {
    let pendingFrame = 0;
    function update() {
      cancelAnimationFrame(pendingFrame);
      pendingFrame = requestAnimationFrame(() => {
        const hero = document.querySelector('.tet-hero')?.getBoundingClientRect();
        const search = document.getElementById('tim-xe')?.getBoundingClientRect();
        const booking = document.getElementById('booking')?.getBoundingClientRect();
        const keyboard = window.visualViewport && window.visualViewport.height < window.innerHeight - 120;
        const editing = document.activeElement?.matches('input, select, textarea');
        const searchVisible = search && search.bottom > 75 && search.top < window.innerHeight;
        setMobileCtaVisible(Boolean(hero && hero.bottom < 72 && booking && booking.top > window.innerHeight
          && !searchVisible && !keyboard && !editing && !document.querySelector('dialog[open]')));
      });
    }
    const dialogObserver = new MutationObserver(update);
    document.querySelectorAll('#main-content dialog').forEach((dialog) => dialogObserver.observe(dialog, { attributeFilter: ['open'] }));
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    document.addEventListener('focusin', update);
    document.addEventListener('focusout', update);
    window.visualViewport?.addEventListener('resize', update);
    update();
    return () => {
      cancelAnimationFrame(pendingFrame);
      dialogObserver.disconnect();
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
      document.removeEventListener('focusin', update);
      document.removeEventListener('focusout', update);
      window.visualViewport?.removeEventListener('resize', update);
    };
  }, []);

  function updateSelection(change: Partial<TetRentalSelection>, preset = '') {
    const next = { ...selection, ...change };
    if (selectionKey(next) !== selectionKey(selection)) {
      inFlight.current?.controller.abort();
      inFlight.current = null;
      setAvailability(null);
    }
    if (change.passengers && fleet.some((car) => car.slug === selectedSlug && car.seats < next.passengers)) setSelectedSlug('');
    setSelection(next);
    if ('pickup' in change || 'returnDate' in change) setActivePreset(preset);
    setError('');
  }

  function validSelection() {
    const issue = validateTetDates(selection);
    setError(issue);
    if (issue) jumpTo('tim-xe');
    return !issue;
  }

  function jumpTo(id: string) {
    const target = document.getElementById(id);
    target?.scrollIntoView();
    if (target) {
      target.tabIndex = -1;
      target.focus({ preventScroll: true });
    }
  }

  async function searchAvailability(force = false) {
    const key = selectionKey(selection);
    if (inFlight.current?.key === key || (!force && latestAvailability?.state === 'ready')) return;
    inFlight.current?.controller.abort();
    const controller = new AbortController();
    inFlight.current = { key, controller };
    setAvailability({ key, state: 'checking' });
    const timeout = window.setTimeout(() => controller.abort(), 6500);
    const query = new URLSearchParams({
      campaign: TET_RENTAL_SOURCE, pickup: selection.pickup, pickupTime: selection.pickupTime,
      return: selection.returnDate, returnTime: selection.returnTime,
    });
    try {
      const response = await fetch('/api/availability?' + query, { signal: controller.signal, cache: 'no-store' });
      if (!response.ok) throw new Error('Availability error');
      const { tet_models: models } = await response.json();
      if (!Array.isArray(models)) throw new Error('Model availability missing');
      const eligible = new Map<string, number>();
      for (const row of models) {
        if (typeof row?.slug !== 'string' || !Number.isInteger(row.requestableSeats)) throw new Error('Invalid model availability');
        eligible.set(row.slug, row.requestableSeats);
      }
      if (inFlight.current?.controller === controller && !controller.signal.aborted) setAvailability({ key, state: 'ready', models: eligible });
    } catch {
      if (inFlight.current?.controller === controller) setAvailability({ key, state: 'error' });
    } finally {
      window.clearTimeout(timeout);
      if (inFlight.current?.controller === controller) inFlight.current = null;
    }
  }

  function canSearch() {
    if (!validSelection()) return false;
    setHasSearched(true);
    return true;
  }

  function handleSearch(event: FormEvent) {
    event.preventDefault();
    if (!canSearch()) return;
    trackEvent('tet_search', { campaign: TET_RENTAL_SOURCE, passengers: selection.passengers, pickup_area: selection.area });
    if (selection.passengers <= 7) void searchAvailability(true);
    jumpTo('xe');
  }

  function selectVehicle(car: Car) {
    if (car.seats < selection.passengers || !canSearch()) return;
    setSelectedSlug(car.slug);
    trackEvent('tet_vehicle_select', { campaign: TET_RENTAL_SOURCE, car_slug: car.slug });
    trackEvent('tet_quote_view', { campaign: TET_RENTAL_SOURCE, car_slug: car.slug });
    void searchAvailability();
    jumpTo('booking');
  }

  function openPriceGroup(pattern: RegExp) {
    const match = fleet.find((car) => car.seats >= selection.passengers && pattern.test(car.model || car.name)
      && (!modelStatus || (modelStatus.get(car.slug) || 0) >= selection.passengers));
    if (match) selectVehicle(match);
    else {
      trackEvent('tet_quote_view', { campaign: TET_RENTAL_SOURCE, cta: 'price_table' });
      jumpTo('xe');
    }
  }

  function plannerLink(slug?: string) {
    const query = new URLSearchParams({ 'so-nguoi': String(selection.passengers), 'khu-vuc': selection.area, tu: TET_RENTAL_SOURCE });
    if (slug) query.set('diem-den', slug);
    if (isCivilDate(selection.pickup)) query.set('ngay-nhan', selection.pickup);
    if (isCivilDate(selection.returnDate)) query.set('ngay-tra', selection.returnDate);
    if (selected) query.set('mau-xe', selected.slug);
    return `${tripPath}${slug ? `/${slug}` : ''}?${query}#trip-form`;
  }

  function trackPlanner(slug?: string) {
    trackEvent('tet_trip_planner_click', { campaign: TET_RENTAL_SOURCE, destination: slug });
  }

  return (
    <div className="tet-rental">
      <header className="tet-site-header">
        <div className="tet-ribbon">Xuân Đinh Mùi 2027 · Mùng 1 Tết 06/02/2027</div>
        <Navbar useServerSnapshot collapseAtLg campaign={campaignNav} />
      </header>
      <main id="main-content" className="tet-main">
        <section className="tet-hero">
          <div className="tet-wrap tet-hero-grid">
            <div className="tet-hero-copy">
              <span className="tet-campaign-pill">✿ Tết Đinh Mùi 2027</span>
              <h1>Thuê xe tự lái Tết 2027 tại Hà Nội</h1>
              <p className="tet-tagline">Chủ động xe, trọn vẹn Tết.</p>
              <p className="tet-lead">Về quê đón Tết, thăm người thân hay đưa cả nhà đi du xuân? Chọn xe 4–7 chỗ, ngày nhận và trả xe, xem chi phí cho cả kỳ nghỉ cùng Car Match.</p>
              <div className="tet-hero-actions">
                <a className="tet-btn tet-btn-red" href="#tim-xe">Chọn lịch &amp; tìm xe →</a>
                <a className="tet-btn tet-btn-outline" href="#xe">Xem xe &amp; giá</a>
              </div>
              <ul className="tet-hero-facts">
                {['Xe 4–7 chỗ', 'Hẹn giao xe tận nơi', 'Xem giá trước khi giữ xe'].map((item) => <li key={item}><Check size={13} aria-hidden="true" /> {item}</li>)}
              </ul>
            </div>
            <figure className="tet-hero-photo">
              <picture>
                <source media={tetRentalHero.mobileMedia} type="image/avif" srcSet={tetRentalHero.mobileSrcSet} sizes={tetRentalHero.mobileSizes} />
                <img src={tetRentalHero.src} srcSet={tetRentalHero.srcSet} sizes={tetRentalHero.sizes}
                  alt={tetRentalHero.alt} width={1536} height={1024} fetchPriority="high" />
              </picture>
              <div className="tet-hero-note"><strong>06/02/2027 · Mùng 1 Tết</strong><span>Giao thừa tối 05/02 · 29 tháng Chạp</span></div>
              <figcaption>Ảnh minh họa mùa Tết</figcaption>
            </figure>
          </div>
        </section>
        <div className="tet-values"><div className="tet-wrap tet-value-grid">
          <div><CalendarDays aria-hidden="true" /><div><strong>Chủ động lịch Tết</strong><p>Chọn ngày âm dương, giờ nhận và trả xe.</p></div></div>
          <div><CarFront aria-hidden="true" /><div><strong>Xe phù hợp cả nhà</strong><p>Chọn theo số người và hành lý.</p></div></div>
          <div><Sparkles aria-hidden="true" /><div><strong>Chi phí rõ ràng</strong><p>Kiểm tra giá và điều kiện trước khi giữ lịch.</p></div></div>
        </div></div>

        <section className="tet-section tet-calendar-section" id="lich">
          <div className="tet-wrap">
            <SectionHeading label="Chọn thời gian" title="Bạn cần xe từ ngày nào?">Chọn theo lịch âm hoặc dương để chủ động ngày về quê, ngày trở lại Hà Nội.</SectionHeading>
            <TetRentalCalendar selection={selection} today={today} activePreset={activePreset} error={error} onChange={updateSelection}
              onPreset={({ pickup, returnDate, label }) => updateSelection({ pickup, returnDate }, label)} onSearch={handleSearch} />
          </div>
        </section>

        <section className="tet-section" id="xe">
          <div className="tet-wrap">
            <SectionHeading label="Xe & giá" title="Chọn xe cho cả gia đình">Đi mấy người, mang bao nhiêu hành lý? So sánh xe nhỏ, xe 5 chỗ và xe gia đình 7 chỗ trước khi chọn.</SectionHeading>
            <TetRentalFleet cars={fleet} selectedSlug={selectedSlug} passengers={selection.passengers} searched={hasSearched}
              checking={latestAvailability?.state === 'checking'} error={latestAvailability?.state === 'error'} modelStatus={modelStatus}
              onRetry={() => { if (canSearch()) void searchAvailability(true); }} onSelect={selectVehicle} />
          </div>
        </section>

        <section className="tet-section tet-price" id="bang-gia">
          <div className="tet-wrap">
            <SectionHeading label="Minh bạch chi phí" title="Giá thuê xe Tết 2027">Xem phương án theo số người và hành lý. Giá thuê cả chuyến được báo theo ngày nhận, trả xe.</SectionHeading>
            <div className="tet-table-shell">
              <table aria-label="Báo giá thuê xe Tết 2027">
                <thead><tr><th scope="col">Nhóm xe</th><th scope="col">Phù hợp với</th><th scope="col">Báo giá theo lịch</th></tr></thead>
                <tbody>
                  {priceGroups.map(([name, description, match]) => <tr key={name}><th scope="row">{name}</th><td>{description}</td>
                    <td><a className="tet-text-link" href="#xe" onClick={(event) => { event.preventDefault(); openPriceGroup(match); }}>Xem giá</a></td></tr>)}
                  <tr><th scope="row">Xe gia đình 7 chỗ</th><td>Nhóm 5–7 người, cần chọn theo hành lý</td>
                    <td><a className="tet-text-link" href="#tet-waitlist-button" onClick={() => trackEvent('tet_quote_view', { campaign: TET_RENTAL_SOURCE, cta: 'price_table_7_seat' })}>Nhờ tìm xe</a></td></tr>
                </tbody>
              </table>
            </div>
            <p className="tet-hint">Giá Tết, số ngày thuê tối thiểu, phí giao nhận và điều kiện giữ lịch sẽ được báo theo xe.</p>
          </div>
        </section>

        <section className="tet-section tet-alt" id="booking">
          <div className="tet-wrap">
            <SectionHeading label="Đặt xe" title="Xem chi phí & đặt xe">Kiểm tra xe, thời gian thuê và điểm giao nhận trước khi gửi yêu cầu.</SectionHeading>
            <BookingWidget tetRequest={{
              selection, vehicle: selected, status: bookingStatus,
              isSelectionValid: validSelection, onAreaChange: (area) => updateSelection({ area }), onDialogChange: setDialogOpen,
              onCheck: () => { if (canSearch()) void searchAvailability(true); },
              onAvailabilityConflict: () => {
                if (selected) setAvailability({ key: selectionKey(selection), state: 'ready', models: new Map(modelStatus).set(selected.slug, 0) });
              },
            }} />
          </div>
        </section>

        <section className="tet-section tet-story" id="chuyen-di">
          <div className="tet-wrap">
            <SectionHeading label="Chuẩn bị chuyến đi" title="Lên kế hoạch cho chuyến về quê">Chuẩn bị đường đi, hành lý và điểm nghỉ trước khi xuất phát để cả nhà có một chuyến đi thoải mái.</SectionHeading>
            <div className="tet-travel-tips">{tripTips.map(([title, body]) => <article key={title}><h3>{title}</h3><p>{body}</p></article>)}</div>
            <div className="tet-trip-grid">
              <article className="tet-panel">
                <h3>Lên đường cùng cả nhà</h3><p>Chọn điểm đến để xem gợi ý hành trình, thời gian di chuyển và những điểm dừng phù hợp.</p>
                <div className="tet-route-links">{tetRoutes.map(([name, slug]) => <a key={slug} href={plannerLink(slug)} onClick={() => trackPlanner(slug)}>{name} <span aria-hidden="true">→</span></a>)}</div>
                <a className="tet-btn tet-btn-red" href={plannerLink()} onClick={() => trackPlanner()}>Lập kế hoạch chuyến đi →</a>
              </article>
              <article className="tet-trip-ev">
                <h3>Lần đầu thuê xe điện đi Tết?</h3>
                <p>Hãy xem tuyến đường, điểm sạc phù hợp, mức pin lúc nhận xe và thời gian nghỉ giữa các chặng.</p>
                <ul><li>Kiểm tra trạm sạc và phương án dự phòng trước khi xuất phát.</li><li>Chọn điểm nghỉ có chỗ ăn uống, vệ sinh và sạc xe khi cần.</li><li>Hỏi về các trụ sạc được bao gồm trong giá thuê xe.</li></ul>
                <a className="tet-btn tet-btn-outline" href="/thue-xe-dien-ha-noi">Xem hướng dẫn đi xe điện →</a>
              </article>
            </div>
          </div>
        </section>

        <section className="tet-section tet-alt" id="giao-nhan">
          <div className="tet-wrap">
            <SectionHeading label="Giao nhận & điều kiện" title="Nhận xe thuận tiện, yên tâm lên đường">Từ giấy tờ, điểm nhận xe đến tiền cọc và hỗ trợ trên đường, những điều bạn cần biết trước chuyến đi.</SectionHeading>
            <div className="tet-trust">{handoverCards.map(([label, title, body]) => (
              <article className="tet-panel" key={label}><p className="tet-eyebrow">{label}</p><h3>{title}</h3><p>{body}</p></article>
            ))}</div>
            <div className="tet-panel tet-local">
              <div><p className="tet-eyebrow">Giao nhận tại Hà Nội</p><h3>Hẹn xe gần nơi bạn ở</h3>
                <p>Chọn khu vực thuận tiện hoặc hẹn giao tại địa chỉ khác. Car Match sẽ xác nhận điểm nhận và phí giao xe theo lịch Tết.</p></div>
              <div className="tet-local-links">{tetLocalLinks.map(([name, href]) => <a key={href} href={href}>{name} ↗</a>)}<a href="#tim-xe">Địa chỉ khác →</a></div>
            </div>
          </div>
        </section>

        <section className="tet-section" id="faq">
          <div className="tet-wrap tet-faq">
            <div><SectionHeading label="Giải đáp" title="Trước khi đặt xe Tết." />
              <p>Những câu hỏi cần biết khi thuê xe tự lái về quê từ Hà Nội.</p>
              <div className="tet-hero-actions"><a className="tet-btn tet-btn-outline" href="#booking">Xem lại chi phí</a><ZaloLink label="Hỏi Car Match qua Zalo" placement="faq" /></div>
            </div>
            <div>{tetRentalFaq.map(({ question, answer }, index) => <details key={question} open={index === 0}><summary>{question}</summary><p>{answer}</p></details>)}</div>
          </div>
        </section>

        <section className="tet-guides">
          <div className="tet-wrap">
            <h2>Hướng dẫn thuê xe Tết</h2>
            <ul>{tetArticles.map(([name, href]) => <li key={href}><a href={href}>{name}</a></li>)}</ul>
            <ul className="tet-guides-services">
              <li><a href="/xe">Danh sách xe tự lái</a></li><li><a href="/thue-xe-7-cho-tu-lai-ha-noi">Thuê xe 7 chỗ</a></li>
              <li><a href="/thue-xe-thang">Thuê xe theo tháng</a></li><li><a href="/di-dau">Đi đâu</a></li>
              <li><a href="/faq">Câu hỏi thường gặp</a></li><li><a href="/chinh-sach">Chính sách thuê xe</a></li>
              <li><a href="/hop-tac-chu-xe-cho-thue-tet">Hợp tác chủ xe Tết</a></li>
            </ul>
          </div>
        </section>

        <section className="tet-bottom">
          <div className="tet-wrap"><div><h2>Chuyến về nhà, bắt đầu từ một chiếc xe.</h2><p>Chọn lịch của bạn hoặc gửi nhu cầu để Car Match tư vấn.</p></div>
            <a className="tet-btn tet-btn-light" href="#tim-xe">Tìm xe cho kỳ nghỉ →</a>
          </div>
        </section>
        {mobileCtaVisible && !dialogOpen && <div className="tet-mobile-cta">
          <a className="tet-btn tet-btn-outline" href={tetRentalZalo} onClick={() => tetBookingZaloClick('mobile')} target="_blank" rel="noreferrer">Zalo</a>
          <a className="tet-btn" href={selected ? '#booking' : hasSearched ? '#xe' : '#tim-xe'}>{selected ? 'Xem chi phí & đặt' : hasSearched ? 'Xem xe & giá' : 'Chọn lịch & tìm xe'}</a>
        </div>}
      </main>
      <Footer />
    </div>
  );
}
