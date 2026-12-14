import { useEffect, useState, type MouseEvent } from 'react';
import { ArrowRight, CalendarClock, CarFront, CircleHelp, Luggage, MapPin, PlaneLanding, PlaneTakeoff, ReceiptText, Repeat2, Send, Timer } from 'lucide-react';
import { Link } from 'react-router';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import AirportQuoteForm, { type AirportPrefill } from '../components/AirportQuoteForm';
import { AIRPORT_EN_PATH, airportLoadFromQuery, airportScheduleFromQuery, AIRPORT_AREAS, AIRPORT_DIRECTIONS, AIRPORT_VEHICLES, AIRPORT_VEHICLE_GUIDES, type AirportDirection, type AirportVehicle } from '@/data/airportTransfer.mjs';
import { airportPublicRates, formatAirportRate } from '@/data/airportRates';
import { SITE_PHONE, SITE_PHONE_HREF, SITE_ZALO_URL } from '@/data/siteContact';
import { trackEvent } from '@/lib/analytics';
import './airportTransfer.css';

const quoteHref = '#dat-xe';
const telHref = SITE_PHONE_HREF;
const campaign = {
  links: [
    { href: '#gia', label: 'Giá & tuyến đường' },
    { href: '#loaixe', label: 'Chọn xe' },
    { href: '#quytrinh', label: 'Cách đặt xe' },
    { href: '#faq', label: 'Câu hỏi thường gặp' },
  ],
  cta: { href: telHref, label: SITE_PHONE },
};
const routeLabels: Record<AirportDirection, string> = {
  to_airport: 'Hà Nội → Nội Bài', from_airport: 'Nội Bài → Hà Nội', round_trip: 'Hà Nội → Nội Bài → Hà Nội',
};
const routeDetails = {
  to_airport: { icon: PlaneTakeoff, stops: ['Điểm đón ở Hà Nội', 'Sân bay Nội Bài'], areaLabel: 'Bạn muốn đón ở đâu?', guide: 'Điền giờ xe cần đến điểm đón và nhà ga trên vé nếu đã biết.' },
  from_airport: { icon: PlaneLanding, stops: ['Sân bay Nội Bài', 'Điểm trả ở Hà Nội'], areaLabel: 'Bạn muốn trả ở đâu?', guide: 'Điền giờ hạ cánh dự kiến theo giờ Việt Nam. Car Match sẽ trao đổi giờ xe đón và điểm hẹn.' },
  round_trip: { icon: Repeat2, stops: ['Điểm đón ở Hà Nội', 'Sân bay Nội Bài', 'Điểm trả ở Hà Nội'], areaLabel: 'Chiều đi bắt đầu ở đâu?', guide: 'Chọn giờ xe đón cho chiều đi và giờ hạ cánh cho chiều về. Bạn có thể bổ sung địa chỉ trả khác.' },
};
const airportDirections = Object.keys(routeDetails) as AirportDirection[];
const classPhotos = {
  five: { src: '/tet-owner/gallery-mazda3.webp', alt: 'Sedan Mazda 3 minh họa nhóm xe 5 chỗ', width: 480, height: 240 },
  seven: { src: '/tet-owner/gallery-xpander.webp', alt: 'Mitsubishi Xpander minh họa nhóm xe 7 chỗ', width: 720, height: 360 },
  mpv: { src: '/airport/carnival-class.webp', alt: 'Kia Carnival minh họa nhóm MPV', width: 480, height: 240 },
};
const terminalGuides = [
  { terminal: 'T1', name: 'Nhà ga nội địa', detail: 'Kiểm tra nhà ga trên vé và cung cấp giờ hạ cánh. Thống nhất điểm hẹn với người đón trước chuyến.', src: '/airport/noi-bai-t1-guide.webp',
    alt: 'Toàn cảnh nhà ga T1 Nội Bài nhìn từ nhà ga quốc tế', author: 'InterEdit88', source: 'https://commons.wikimedia.org/wiki/File:Domestic_Terminal_of_Noi_Bai_International_Airport_20231213.jpg',
    license: 'CC0 1.0', licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/' },
  { terminal: 'T2', name: 'Nhà ga quốc tế', detail: 'Dự trù thời gian nhập cảnh và lấy hành lý. Thống nhất cách liên lạc, điểm hẹn và thời gian chờ.', src: '/airport/noi-bai-t2-guide.webp',
    alt: 'Lối xe tiếp cận nhà ga quốc tế T2 Nội Bài', author: 'Tycho (Shansov.net)', source: 'https://commons.wikimedia.org/wiki/File:Noibai_T2_gates.jpg',
    license: 'CC BY-SA 3.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0/' },
] as const;
const quoteExamples = [
  {
    name: 'Times City → Nội Bài',
    description: '2 khách, 2 vali lớn. Thử xe 5 chỗ và xác nhận phí đường cùng giờ xe đón.',
    prefill: { direction: 'to_airport', area: 'Times City', vehicle: 'five' },
  },
  {
    name: 'Nội Bài → Mỹ Đình',
    description: '4 khách, 3 vali lớn. Thử xe 7 chỗ và hỏi thời gian chờ, phí đỗ khi đón.',
    prefill: { direction: 'from_airport', area: 'Mỹ Đình', vehicle: 'seven' },
  },
] satisfies { name: string; description: string; prefill: AirportPrefill }[];
const faqTopics = { all: 'Tất cả', booking: 'Đặt xe', price: 'Giá và phí', arrival: 'Đón sân bay' };
const faq = [
  ['booking', 'Đặt xe sân bay Nội Bài của Car Match như thế nào?', 'Nhập lịch trình, chọn phương án xe và gửi thông tin liên hệ. Car Match kiểm tra xe, tài xế và gửi báo giá qua kênh bạn chọn.'],
  ['booking', 'Xe đặt trước khác taxi sân bay Nội Bài thế nào?', 'Với xe đặt trước, bạn gửi lịch trình và nhu cầu hành lý để thống nhất phương án, điểm hẹn và chi phí trước chuyến. Nếu muốn đón xe ngay tại sân bay, xem hướng dẫn phương tiện chính thức của Nội Bài.'],
  ['price', 'Giá xe sân bay Nội Bài bao nhiêu?', 'Car Match nhận báo giá theo từng chuyến. Chi phí phụ thuộc địa chỉ, chiều đi, giờ đón, loại xe và các khoản phí áp dụng cho chuyến của bạn.'],
  ['price', 'Báo giá gồm phí cầu đường, sân bay và phí chờ không?', 'Các khoản đã gồm và tính riêng được xác nhận trong báo giá của từng chuyến. Bạn có thể hỏi về phí cầu đường, bãi đỗ, thời gian chờ hoặc điểm dừng thêm trước khi chốt.'],
  ['booking', 'Gia đình có trẻ nhỏ và nhiều vali nên chọn xe nào?', 'Cân nhắc xe 7 chỗ hoặc MPV. Ghi rõ số khách gồm cả trẻ em, số vali lớn, xe đẩy và nhu cầu ghế trẻ em để Car Match kiểm tra với xe thực tế.'],
  ['arrival', 'Cần chuẩn bị gì khi đón khách ở T1 hoặc T2?', 'Kiểm tra nhà ga trên vé, cung cấp giờ hạ cánh theo giờ Việt Nam và mã chuyến nếu có. Thống nhất điểm hẹn, thời gian lấy hành lý và cách liên lạc với người đón.'],
  ['arrival', 'Chuyến bay bị trễ hoặc đổi giờ thì sao?', 'Liên hệ Car Match với mã chuyến bay và giờ mới. Điều phối sẽ kiểm tra khả năng đổi lịch, thời gian chờ và chi phí liên quan theo từng chuyến.'],
  ['booking', 'Có thể gửi yêu cầu đi đêm hoặc sáng sớm không?', 'Bạn có thể chọn giờ cần đi. Car Match sẽ kiểm tra khả năng phục vụ và chi phí theo lịch trước khi xác nhận.'],
  ['booking', 'Xe sân bay khứ hồi cần cung cấp gì?', 'Form nhận khứ hồi Hà Nội → Nội Bài → Hà Nội. Điền giờ xe đón chiều đi, giờ hạ cánh chiều về và địa chỉ trả nếu khác điểm đón ban đầu.'],
  ['booking', 'Khi nào chuyến xe được xác nhận?', 'Bạn nhận mã yêu cầu ngay sau khi gửi thành công. Chuyến được xác nhận sau khi bạn đồng ý báo giá và Car Match đã bố trí xe, tài xế và điểm hẹn.'],
] as const;
const guides = [
  ['/blog/thue-xe-co-tai-xe-tinh-gia-the-nao', 'Xe theo giờ hay theo chuyến?', 'So tiền xe, thời gian chờ và điểm dừng.', Timer],
  ['/blog/nen-thue-xe-tu-lai-hay-xe-co-tai-xe-taxi-xe-cong-nghe', 'Đi tỉnh cùng gia đình', 'So bốn cách đi cho nhóm 5 người.', CarFront],
  ['/blog/noi-bai-ve-pho-co-di-bang-gi', 'Nội Bài về Phố cổ đi bằng gì?', 'So buýt 86, taxi và xe đặt trước theo giờ đến, số vali.', MapPin],
  ['/blog/dat-xe-tien-san-bay-noi-bai-sang-som', 'Bay sáng sớm, mấy giờ cần đi?', 'Tính giờ đón tại nhà theo giờ bay và thời gian đi đường.', PlaneTakeoff],
  ['/blog/taxi-san-bay-noi-bai-gia-bao-nhieu', 'Taxi sân bay Nội Bài giá bao nhiêu?', 'Cách hỏi giá và so sánh các khoản phí.', ReceiptText],
  ['/blog/kinh-nghiem-don-khach-san-bay-noi-bai-t1-t2', 'Kinh nghiệm đón khách tại T1/T2', 'Chuẩn bị nhà ga, điểm hẹn và hành lý.', PlaneLanding],
  ['/blog/di-noi-bai-nen-di-taxi-xe-cong-nghe-hay-xe-dat-truoc', 'Taxi, xe công nghệ hay xe đặt trước?', 'Chọn phương án theo giờ bay, hành lý và lịch đi.', CarFront],
  ['/di-dau/noi-bai', 'Tự lái đi Nội Bài', 'Lịch trình và lưu ý nếu bạn cần xe để đi tiếp.', MapPin],
] as const;

function AirportRouteExplorer({ onUseRoute }: { onUseRoute: (selection: AirportPrefill) => void }) {
  const [direction, setDirection] = useState<AirportDirection>('to_airport');
  const [area, setArea] = useState<string>();
  const route = routeDetails[direction];
  return <div className="airport-route-explorer">
    <fieldset className="airport-route-switch">
      <legend className="sr-only">So sánh các chiều chuyến</legend>
      {airportDirections.map((key) => {
        const Icon = routeDetails[key].icon;
        return <label key={key}>
          <input type="radio" name="airport-route-explorer" checked={direction === key} onChange={() => setDirection(key)} />
          <Icon size={21} aria-hidden="true" />
          <span><strong>{AIRPORT_DIRECTIONS[key]}</strong><small>{routeLabels[key]}</small></span>
        </label>;
      })}
    </fieldset>
    <div className="airport-route-body">
      <div className="airport-route-preview" aria-live="polite">
        <ol className="airport-route-stops" aria-label="Thứ tự điểm trên tuyến">
          {route.stops.map((stop) => {
            const Icon = stop.includes('Sân bay') ? route.icon : MapPin;
            return <li key={stop}><span><Icon size={21} aria-hidden="true" /></span><strong>{stop}</strong></li>;
          })}
        </ol>
        <p>{route.guide}</p>
      </div>
      <div className="airport-route-choice" id="tuyen">
        <h3>{route.areaLabel}</h3>
        <div className="airport-area-list" role="group" aria-label="Khu vực gợi ý">
          {AIRPORT_AREAS.map((name) =>
            <button className="airport-secondary" type="button" key={name} aria-pressed={area === name} onClick={() => setArea(area === name ? undefined : name)}>{name}</button>
          )}
        </div>
        <p>{area === 'Ecopark' ? 'Ecopark ở Hưng Yên. Car Match kiểm tra tuyến liên tỉnh theo chuyến.' : 'Chọn khu vực hoặc nhập điểm hẹn trong form.'}</p>
        <a className="airport-primary" href={quoteHref} onClick={() => onUseRoute({ direction, area })}>
          Dùng tuyến này <ArrowRight size={17} aria-hidden="true" />
        </a>
      </div>
    </div>
  </div>;
}

function AirportFaq() {
  const [topic, setTopic] = useState<keyof typeof faqTopics>('all');
  return <section id="faq" className="airport-section airport-alt">
    <div className="airport-wrap airport-faq">
      <div className="airport-faq-heading">
        <CircleHelp aria-hidden="true" />
        <h2>Câu hỏi thường gặp về taxi và xe sân bay Nội Bài</h2>
        <div className="airport-faq-filters" role="group" aria-label="Chủ đề câu hỏi">
          {(Object.keys(faqTopics) as (keyof typeof faqTopics)[]).map((key) => (
            <button key={key} type="button" className="airport-secondary" aria-pressed={topic === key} onClick={() => setTopic(key)}>{faqTopics[key]}</button>
          ))}
        </div>
      </div>
      <div className="airport-faq-answers">
        {faq.map(([category, question, answer], index) => (
          <details key={question} hidden={topic !== 'all' && category !== topic} open={index === 0 && topic === 'all' ? true : undefined}>
            <summary>{question}</summary><p>{answer}</p>
          </details>
        ))}
      </div>
    </div>
  </section>;
}

function AirportStickyActions() {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    let frame: number | undefined;
    const viewport = window.visualViewport;
    const media = window.matchMedia('(max-width: 767px)');
    const update = () => {
      if (frame !== undefined) cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const focused = document.activeElement?.closest('#dat-xe input, #dat-xe select, #dat-xe textarea');
        const height = viewport?.height ?? window.innerHeight;
        const keyboard = window.innerHeight - height > 130;
        const obscured = Array.from(document.querySelectorAll('[data-airport-primary], [data-airport-receipt], .airport-page footer, #dat-xe [role="status"]:not(.airport-statusline)'))
          .some((element) => {
            const box = element.getBoundingClientRect();
            return box.bottom > 64 && box.top < height;
          });
        setVisible(media.matches && !keyboard && !focused && !obscured);
      });
    };
    const observer = new ResizeObserver(update);
    const quote = document.getElementById('dat-xe');
    if (quote) observer.observe(quote);
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    document.addEventListener('focusin', update);
    document.addEventListener('focusout', update);
    viewport?.addEventListener('resize', update);
    update();
    return () => {
      observer.disconnect();
      if (frame !== undefined) cancelAnimationFrame(frame);
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
      document.removeEventListener('focusin', update);
      document.removeEventListener('focusout', update);
      viewport?.removeEventListener('resize', update);
    };
  }, []);
  return <div className="airport-sticky" hidden={!visible} aria-label="Liên hệ xe sân bay">
    <a className="airport-secondary" href={SITE_ZALO_URL} data-airport-placement="sticky">Nhắn Zalo</a>
    <a className="airport-primary" href={quoteHref}>Nhận báo giá</a>
  </div>;
}

export default function AirportTransfer() {
  const [prefill, setPrefill] = useState<AirportPrefill | null>(null);
  const [englishUrl, setEnglishUrl] = useState<string>(AIRPORT_EN_PATH);
  useEffect(() => {
    trackEvent('airport_landing_view');
    const params = new URLSearchParams(window.location.search);
    const direction = params.get('direction');
    const schedule = airportScheduleFromQuery(params);
    if (schedule) setPrefill(schedule);
    else if (direction === 'from_airport' || direction === 'round_trip') setPrefill({ direction });
    const load = airportLoadFromQuery(params);
    if (load) {
      const params = new URLSearchParams({ load: 'luggage' });
      for (const [key, value] of Object.entries(load)) params.set(key, String(value));
      setEnglishUrl(AIRPORT_EN_PATH + '?' + params);
    }
  }, []);

  function trackContact(event: MouseEvent<HTMLDivElement>) {
    const link = (event.target as Element).closest<HTMLAnchorElement>('a[href]');
    if (!link) return;
    const placement = link.dataset.airportPlacement || (link.closest('footer') ? 'footer' : 'header');
    if (link.protocol === 'tel:') trackEvent('airport_call_click', { placement });
    if (link.hostname === 'zalo.me') trackEvent('airport_zalo_click', { placement });
  }

  return <div className="airport-page" onClick={trackContact}>
    <Navbar collapseAtLg useServerSnapshot reloadDocument campaign={campaign} />
    <main id="main-content" tabIndex={-1}>
      <div className="airport-hero">
        <div className="airport-wrap">
          <nav className="airport-breadcrumb" aria-label="Đường dẫn"><Link to="/" reloadDocument>Trang chủ</Link><span aria-hidden="true">/</span><span aria-current="page">Xe sân bay Nội Bài</span><a href={englishUrl} lang="en" hrefLang="en" className="ml-auto rounded-full border px-3 py-2 font-bold">English</a></nav>
          <div className="airport-hero-grid">
            <div className="airport-story">
              <p className="airport-eyebrow">Hà Nội · Ninh Bình · Hạ Long</p>
              <h1>Đặt xe đưa đón <span>sân bay Nội Bài</span></h1>
              <p className="airport-lead">Đi sân bay, đón tại T1/T2 hoặc đặt khứ hồi. Chọn xe theo số khách và hành lý, rồi nhận báo giá cho chuyến của bạn.</p>
              <figure className="airport-hero-photo">
                <picture>
                  <source media="(min-width: 1024px)" srcSet="/airport/noi-bai-t2.webp" />
                  <img src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7" width={768} height={318} alt="Mặt ngoài nhà ga quốc tế T2 Nội Bài lúc lên đèn" decoding="async" />
                </picture>
                <figcaption>Nhà ga T2 · Ảnh cắt khung từ <a href="https://commons.wikimedia.org/wiki/File:Noi_Bai_International_Airport_Terminal_2_Night_View.JPG">Christakis Mina</a> · <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a></figcaption>
              </figure>
            </div>
            <AirportQuoteForm prefill={prefill} zalo={SITE_ZALO_URL} />
          </div>
          <noscript><p className="airport-fallback">Để nhận báo giá, bật JavaScript hoặc liên hệ <a href={telHref}>{SITE_PHONE}</a> / <a href={SITE_ZALO_URL}>Zalo Car Match</a>.</p></noscript>
        </div>
      </div>

      <div className="airport-trust airport-wrap">
        <div><Luggage aria-hidden="true" /><span><strong>Đúng xe cho chuyến đi</strong><br />Xem cả số khách và hành lý.</span></div>
        <div><ReceiptText aria-hidden="true" /><span><strong>Rõ chi phí khi chốt</strong><br />Trao đổi giá và khoản phí áp dụng.</span></div>
        <div><MapPin aria-hidden="true" /><span><strong>Thống nhất giờ và điểm đón</strong><br />Kiểm tra nhà ga và cách liên lạc.</span></div>
      </div>

      <section className="airport-section" aria-labelledby="tuyen-di-tinh">
        <div className="airport-wrap">
          <h2 id="tuyen-di-tinh">Đi thẳng từ Nội Bài hay cần xe cả ngày?</h2>
          <p className="mb-5">Đoàn cần xe 16 chỗ hoặc đến hai nhà ga? <a className="font-bold underline" href="/xe-dua-don-khach-doan-noi-bai">Gửi lịch đón đoàn theo từng đợt →</a></p>
          <div className="airport-cards airport-guides">
            <article className="airport-card"><h3><a href="/xe-noi-bai-ninh-binh">Nội Bài ↔ Ninh Bình →</a></h3><p>Đến Tràng An, Tam Cốc hoặc về nơi nghỉ. Chọn điểm dừng theo số vali.</p></article>
            <article className="airport-card"><h3><a href="/xe-noi-bai-ha-long">Nội Bài ↔ Hạ Long →</a></h3><p>Chọn Bãi Cháy, Tuần Châu hoặc cảng trên vé. Tính thời gian còn lại trước giờ lên tàu.</p></article>
            <article className="airport-card"><h3><a href="/thue-xe-co-tai-xe-ha-noi">Xe có tài xế theo ngày →</a></h3><p>Gửi các điểm hẹn ở Hà Nội, giờ đón và giờ kết thúc để hỏi giá cả ngày.</p></article>
          </div>
        </div>
      </section>

      <section id="gia" className="airport-section airport-alt">
        <div className="airport-wrap">
          <h2>Giá xe sân bay Nội Bài theo tuyến</h2>
          <p className="airport-intro">Car Match báo giá theo địa chỉ, giờ, số khách và hành lý. Chọn tuyến để điền nhanh thông tin chuyến đi.</p>
          <AirportRouteExplorer onUseRoute={setPrefill} />
          <article className="airport-card airport-rate-table">
            <h3>Đặt xe Nội Bài khứ hồi, chiều về đổi địa chỉ được không?</h3>
            <p>Có. Ví dụ, chiều đi đón tại Times City lúc 5h, chiều về hạ cánh lúc 21h và trả tại Phố cổ. Nhập giờ xe đón chiều đi, giờ hạ cánh chiều về. Mở “Về địa chỉ khác” và điền Phố cổ để Car Match báo giá từng chiều.</p>
            <a href={quoteHref} onClick={() => setPrefill({ direction: 'round_trip' })}>Hỏi giá hai chiều <ArrowRight size={16} aria-hidden="true" /></a>
          </article>
          {airportPublicRates.length > 0 && <div className="airport-cards airport-rate-table" aria-label="Bảng giá đã được duyệt">
            {airportPublicRates.map((rate) => <article className="airport-card" key={rate.id}>
              <h3>{rate.area} · {AIRPORT_VEHICLES[rate.vehicle]}</h3>
              <p>{routeLabels[rate.direction]}</p>
              <p><strong>{rate.kind === 'reference' ? 'Giá tham khảo' : 'Giá theo bảng công bố'} {formatAirportRate(rate.amountVnd)}</strong></p>
              <p>{rate.coverage}</p>
              <p>Hiệu lực từ {rate.startsOn.split('-').reverse().join('/')} đến {rate.endsOn.split('-').reverse().join('/')}.</p>
              {rate.included.length > 0 && <p>Đã gồm {rate.included.join(', ')}.</p>}
              {rate.additional.length > 0 && <p>Có thể phát sinh {rate.additional.join(', ')}.</p>}
              <a href={quoteHref} onClick={() => setPrefill({ direction: rate.direction, area: rate.area, vehicle: rate.vehicle })}>Dùng tuyến và loại xe này</a>
            </article>)}
          </div>}
          <div className="airport-cards airport-cards-two airport-rate-table">
            {quoteExamples.map(({ name, description, prefill: example }) => (
              <article className="airport-card" key={name}>
                <h3>{name}</h3>
                <p>{description}</p>
                <a href={quoteHref} onClick={() => setPrefill(example)}>
                  Dùng chuyến {name} <ArrowRight size={16} aria-hidden="true" />
                </a>
              </article>
            ))}
          </div>
          <p className="airport-intro airport-rate-table">Trước khi chốt, hỏi tổng tiền từng chiều và các khoản tính riêng, gồm phí cầu đường, bãi đỗ, chờ và ghé thêm điểm.</p>
        </div>
      </section>

      <section id="loaixe" className="airport-section">
        <div className="airport-wrap">
          <h2>Xe 5 chỗ, 7 chỗ hay MPV?</h2>
          <a className="airport-text-button" href="/blog/xe-san-bay-noi-bai-4-7-cho-vali#chon-xe">Chọn xe theo số khách và vali →</a>
          <p className="airport-intro">Số ghế theo tên loại xe thường gồm ghế tài xế. Ảnh minh họa phân hạng. Car Match xác nhận mẫu xe và sức chứa thực tế theo chuyến.</p>
          <div className="airport-cards">{(Object.keys(AIRPORT_VEHICLES) as AirportVehicle[]).map((vehicle) => {
            const guide = AIRPORT_VEHICLE_GUIDES[vehicle];
            return <article key={vehicle} className="airport-card">
              <img className="airport-card-photo" {...classPhotos[vehicle]} loading="lazy" decoding="async" />
              <h3>{AIRPORT_VEHICLES[vehicle]}</h3><p><strong>{guide.fit}</strong></p><p>{guide.detail}</p>
              <a href={quoteHref} onClick={() => setPrefill({ vehicle })}>Ưu tiên {AIRPORT_VEHICLES[vehicle].toLocaleLowerCase('vi')}</a>
            </article>;
          })}</div>
        </div>
      </section>

      <section id="quytrinh" className="airport-section airport-process">
        <div className="airport-wrap">
          <h2>Cách đặt xe sân bay Nội Bài</h2>
          <ol className="airport-steps">
            <li><div className="airport-step-icon"><CalendarClock aria-hidden="true" /></div><h3>Nhập lịch trình</h3><p>Chọn chiều đi, địa chỉ và giờ đón hoặc hạ cánh.</p></li>
            <li><div className="airport-step-icon"><CarFront aria-hidden="true" /></div><h3>Chọn phương án xe</h3><p>Điền số khách và hành lý để xem gợi ý. Bổ sung nhà ga và mã chuyến nếu biết.</p></li>
            <li><div className="airport-step-icon"><Send aria-hidden="true" /></div><h3>Gửi yêu cầu</h3><p>Kiểm tra thông tin, chọn cách nhận báo giá và lưu mã yêu cầu.</p></li>
          </ol>
        </div>
      </section>

      <section id="nhaga" className="airport-section airport-alt">
        <div className="airport-wrap">
          <h2>Đón khách tại Nội Bài T1 và T2</h2>
          <p className="airport-intro">Kiểm tra nhà ga trên vé. Điểm đón được thống nhất theo luồng xe và quy định tại sân bay vào thời điểm đi.</p>
          <div className="airport-cards airport-cards-two">
            {terminalGuides.map(({ terminal, name, detail, src, alt, author, source, license, licenseUrl }) => (
              <article className="airport-card airport-terminal" key={terminal}>
                <figure className="airport-terminal-photo">
                  <img src={src} alt={alt} width={780} height={440} loading="lazy" decoding="async" />
                  <span className="airport-terminal-code" aria-hidden="true">{terminal}</span>
                  <figcaption><a href={source}>{author}</a> · <a href={licenseUrl}>{license}</a> · Ảnh đã cắt khung</figcaption>
                </figure>
                <div className="airport-terminal-copy">
                  <h3>{terminal} · {name}</h3>
                  <p>{detail}</p>
                  <a href={quoteHref} onClick={() => setPrefill({ direction: 'from_airport', terminal })}>
                    Chọn đón tại {terminal} <ArrowRight size={17} aria-hidden="true" />
                  </a>
                </div>
              </article>
            ))}
          </div>
          <p className="airport-sources"><a href="https://noibaiairport.vn/vi/map">Bản đồ chính thức Nội Bài</a> · <a href="https://noibaiairport.vn/vi/transportation?tab=parking">Phương tiện và bãi đỗ</a></p>
        </div>
      </section>

      <section id="phi-doi-lich" className="airport-section">
        <div className="airport-wrap">
          <h2>Phí chờ, chuyến bay trễ và đổi lịch</h2>
          <div className="airport-cards airport-guides">
            <article className="airport-card"><ReceiptText className="airport-info-icon" aria-hidden="true" /><h3>Chi phí theo báo giá</h3><p>Kiểm tra phí cầu đường, bãi đỗ, phụ thu theo giờ và điểm dừng thêm. Báo giá ghi rõ khoản đã gồm và khoản tính riêng.</p></article>
            <article className="airport-card"><Timer className="airport-info-icon" aria-hidden="true" /><h3>Thời gian chờ khi đón sân bay</h3><p>Thống nhất cách tính thời gian chờ và điểm hẹn. Phí chờ nếu có được xác nhận theo chuyến.</p><a href="/blog/dat-xe-noi-bai-khi-chuyen-bay-den-muon">Mẫu tin báo chuyến bay trễ</a></article>
            <article className="airport-card"><CalendarClock className="airport-info-icon" aria-hidden="true" /><h3>Đổi giờ hoặc hủy chuyến</h3><p>Gửi mã yêu cầu, mã chuyến bay và lịch mới. Điều kiện đổi hoặc hủy áp dụng theo báo giá của chuyến.</p></article>
          </div>
        </div>
      </section>

      <AirportFaq />

      <section className="airport-section">
        <div className="airport-wrap">
          <h2>Chuẩn bị trước chuyến đi Nội Bài</h2>
          <div className="airport-cards airport-cards-two airport-guides">
            {guides.map(([href, label, description, Icon]) => (
              <article key={href} className="airport-card airport-guide">
                <Icon className="airport-info-icon" aria-hidden="true" />
                <div><h3><a href={href}>{label} <ArrowRight size={16} aria-hidden="true" /></a></h3><p>{description}</p></div>
              </article>
            ))}
          </div>
          <p className="airport-sources" lang="en"><a href="/en/guides/noi-bai-airport-to-old-quarter" hrefLang="en">Noi Bai to the Old Quarter by bus, taxi or private car</a></p>
          <p className="airport-sources">Cần xe nhiều ngày hoặc đi thêm nhiều nơi? <a href="/xe">Xem xe thuê tự lái tại Hà Nội</a>.</p>
        </div>
      </section>

      <section className="airport-section airport-final">
        <div className="airport-wrap">
          <div><h2>Nhận báo giá xe sân bay</h2><p>Gửi lịch trình để Car Match tư vấn xe và chi phí cho chuyến của bạn.</p></div>
          <a className="airport-primary" href={quoteHref}>Nhận báo giá chuyến đi</a>
        </div>
      </section>
    </main>
    <Footer reloadDocument />
    <AirportStickyActions />
  </div>;
}
