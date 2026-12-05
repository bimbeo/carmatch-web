import { useEffect, useState, type MouseEvent } from 'react';
import { Check, Luggage, MapPin, ReceiptText } from 'lucide-react';
import { Link } from 'react-router';
import Navbar from '../components/Navbar';
import Footer, { SITE_PHONE, SITE_ZALO_URL } from '../components/Footer';
import AirportQuoteForm, { airportAreas, type AirportPrefill } from '../components/AirportQuoteForm';
import { AIRPORT_DIRECTIONS, AIRPORT_VEHICLES, type AirportDirection, type AirportTerminal, type AirportVehicle } from '@/data/airportTransfer.mjs';
import { trackEvent } from '@/lib/analytics';
import './airportTransfer.css';

const quoteHref = '#dat-xe';
const telHref = 'tel:' + SITE_PHONE.replace(/\D/g, '');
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
const vehicleHelp: Record<AirportVehicle, string> = {
  five: 'Gợi ý cho nhóm nhỏ đi ít vali lớn. Hỏi sức chứa cốp nếu mang thêm hành lý.',
  seven: 'Cân nhắc khi đi gia đình hoặc có nhiều vali. Số hàng ghế sử dụng ảnh hưởng đến chỗ để đồ.',
  mpv: 'Cân nhắc khi có nhiều vali, xe đẩy hoặc đồ cồng kềnh. Gửi số lượng và kích thước để điều phối kiểm tra.',
};
const faq = [
  ['Đặt xe sân bay Nội Bài của Car Match như thế nào?', 'Chọn chiều đi, địa chỉ, ngày giờ, nhà ga và số hành khách, vali. Để lại liên hệ để Car Match kiểm tra phương án xe, tài xế và báo giá trước khi bạn chốt chuyến.'],
  ['Xe đặt trước khác taxi sân bay Nội Bài thế nào?', 'Với xe đặt trước, bạn gửi lịch trình và nhu cầu hành lý để thống nhất phương án, điểm hẹn và chi phí trước chuyến. Nếu muốn đón xe ngay tại sân bay, xem hướng dẫn phương tiện chính thức của Nội Bài.'],
  ['Giá xe sân bay Nội Bài bao nhiêu?', 'Car Match nhận báo giá theo từng chuyến. Chi phí phụ thuộc địa chỉ, chiều đi, giờ đón, loại xe và các khoản phí áp dụng cho chuyến của bạn.'],
  ['Báo giá gồm phí cầu đường, sân bay và phí chờ không?', 'Hãy xác nhận trong báo giá khoản nào đã gồm, khoản nào tính riêng. Hỏi thêm về phí chờ, phụ thu theo giờ hoặc điểm dừng bổ sung nếu có.'],
  ['Gia đình có trẻ nhỏ và nhiều vali nên chọn xe nào?', 'Cân nhắc xe 7 chỗ hoặc MPV. Ghi rõ số khách gồm cả trẻ em, số vali lớn, xe đẩy và nhu cầu ghế trẻ em để Car Match kiểm tra với xe thực tế.'],
  ['Cần chuẩn bị gì khi đón khách ở T1 hoặc T2?', 'Kiểm tra nhà ga trên vé, cung cấp giờ hạ cánh theo giờ Việt Nam và mã chuyến nếu có. Thống nhất điểm hẹn, thời gian lấy hành lý và cách liên lạc với người đón.'],
  ['Chuyến bay bị trễ hoặc đổi giờ thì sao?', 'Liên hệ Car Match với mã chuyến bay và giờ mới. Điều phối sẽ kiểm tra khả năng đổi lịch, thời gian chờ và chi phí liên quan theo từng chuyến.'],
  ['Có thể gửi yêu cầu đi đêm hoặc sáng sớm không?', 'Bạn có thể chọn giờ cần đi. Car Match sẽ kiểm tra khả năng phục vụ và chi phí theo lịch trước khi xác nhận.'],
  ['Xe sân bay khứ hồi cần cung cấp gì?', 'Form nhận khứ hồi Hà Nội → Nội Bài → Hà Nội. Điền giờ xe đón chiều đi, giờ hạ cánh chiều về và địa chỉ trả nếu khác điểm đón ban đầu.'],
  ['Gửi yêu cầu báo giá có nghĩa là đã đặt xe thành công chưa?', 'Mã yêu cầu xác nhận Car Match đã tiếp nhận thông tin. Chuyến được xác nhận sau khi hai bên thống nhất xe, thời gian, điểm hẹn, giá và điều kiện áp dụng.'],
];
const guides = [
  ['/blog/taxi-san-bay-noi-bai-gia-bao-nhieu', 'Taxi sân bay Nội Bài giá bao nhiêu?', 'Cách hỏi giá và so sánh các khoản phí.'],
  ['/blog/kinh-nghiem-don-khach-san-bay-noi-bai-t1-t2', 'Kinh nghiệm đón khách tại T1/T2', 'Chuẩn bị nhà ga, điểm hẹn và hành lý.'],
  ['/blog/di-noi-bai-nen-di-taxi-xe-cong-nghe-hay-xe-dat-truoc', 'Taxi, xe công nghệ hay xe đặt trước?', 'Chọn phương án theo giờ bay, hành lý và lịch đi.'],
  ['/di-dau/noi-bai', 'Tự lái đi Nội Bài', 'Lịch trình và lưu ý nếu bạn cần xe để đi tiếp.'],
];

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
        const obscured = Array.from(document.querySelectorAll('[data-airport-primary], [data-airport-consent], .airport-page footer, #dat-xe [role="status"]:not(.airport-statusline)'))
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
  useEffect(() => { trackEvent('airport_landing_view'); }, []);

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
          <nav className="airport-breadcrumb" aria-label="Đường dẫn"><Link to="/" reloadDocument>Trang chủ</Link><span aria-hidden="true">/</span><span aria-current="page">Xe sân bay Nội Bài</span></nav>
          <div className="airport-hero-grid">
            <div className="airport-story">
              <p className="airport-eyebrow">Hà Nội ↔ Sân bay Nội Bài (HAN)</p>
              <h1>Đặt xe sân bay Nội Bài. <span>Chủ động giờ bay.</span></h1>
              <p className="airport-lead">Đi từ Hà Nội đến Nội Bài hoặc đón khách tại T1, T2. Chọn xe phù hợp với người và hành lý, nhận báo giá trước khi chốt chuyến.</p>
              <ul className="airport-pills" aria-label="Thông tin dịch vụ">
                {['Đặt xe trước', 'Tư vấn theo hành lý', 'Xác nhận chi phí'].map((text) => <li key={text}><Check size={13} aria-hidden="true" />{text}</li>)}
              </ul>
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

      <section id="gia" className="airport-section airport-alt">
        <div className="airport-wrap">
          <h2>Giá xe sân bay Nội Bài theo tuyến</h2>
          <p className="airport-intro">Car Match báo giá theo địa chỉ, chiều đi, thời gian và loại xe. Trước khi chốt, hãy xác nhận phí cầu đường, sân bay, chờ và điểm dừng bổ sung nếu có.</p>
          <table className="airport-routes">
            <caption className="sr-only">Các tuyến nhận yêu cầu báo giá riêng</caption>
            <thead><tr><th scope="col">Tuyến đi</th><th scope="col">Báo giá theo chuyến</th></tr></thead>
            <tbody>{(Object.keys(AIRPORT_DIRECTIONS) as AirportDirection[]).map((direction) =>
              <tr key={direction}><th scope="row">{routeLabels[direction]}</th><td><a href={quoteHref} aria-label={'Nhận báo giá ' + AIRPORT_DIRECTIONS[direction].toLocaleLowerCase('vi')} onClick={() => setPrefill({ direction })}>Nhận báo giá</a></td></tr>
            )}</tbody>
          </table>
        </div>
      </section>

      <section id="loaixe" className="airport-section">
        <div className="airport-wrap">
          <h2>Xe 5 chỗ, 7 chỗ hay MPV?</h2>
          <p className="airport-intro">Số ghế theo tên loại xe thường gồm ghế tài xế. Sức chứa thực tế còn tùy mẫu xe và kích thước hành lý.</p>
          <div className="airport-cards">{(Object.keys(AIRPORT_VEHICLES) as AirportVehicle[]).map((vehicle) =>
            <article key={vehicle} className="airport-card"><h3>{AIRPORT_VEHICLES[vehicle]}</h3><p>{vehicleHelp[vehicle]}</p>
              <a href={quoteHref} onClick={() => setPrefill({ vehicle })}>Ưu tiên {AIRPORT_VEHICLES[vehicle].toLocaleLowerCase('vi')}</a>
            </article>
          )}</div>
        </div>
      </section>

      <section id="tuyen" className="airport-section airport-alt">
        <div className="airport-wrap">
          <h2>Điểm đón và trả cho tuyến Nội Bài</h2>
          <p className="airport-intro">Chọn khu vực để điền nhanh, rồi bổ sung địa chỉ. Car Match kiểm tra khả năng phục vụ theo điểm hẹn và thời gian. Ecopark ở Hưng Yên, cần kiểm tra riêng tuyến liên tỉnh.</p>
          <ul className="airport-area-list">{airportAreas.map((area) => <li key={area}>
            <a className="airport-secondary" href={quoteHref} onClick={() => setPrefill({ area })}>{area}</a>
          </li>)}</ul>
        </div>
      </section>

      <section id="quytrinh" className="airport-section">
        <div className="airport-wrap">
          <h2>Cách đặt xe sân bay Nội Bài</h2>
          <ol className="airport-steps">
            <li><h3>Nhập lịch trình</h3><p>Điền chiều đi, địa chỉ, nhà ga, giờ và hành lý.</p></li>
            <li><h3>Gửi yêu cầu</h3><p>Chọn cách nhận báo giá. Giữ mã để tiện trao đổi.</p></li>
            <li><h3>Nhận phương án</h3><p>Trao đổi loại xe, giờ, điểm hẹn và các khoản phí.</p></li>
            <li><h3>Chốt chuyến</h3><p>Xác nhận chi phí và cách liên hệ khi lịch bay thay đổi.</p></li>
          </ol>
        </div>
      </section>

      <section id="nhaga" className="airport-section airport-alt">
        <div className="airport-wrap">
          <h2>Đón khách tại Nội Bài T1 và T2</h2>
          <p className="airport-intro">Kiểm tra nhà ga trên vé. Điểm đón được thống nhất theo luồng xe và quy định tại sân bay vào thời điểm đi.</p>
          <div className="airport-cards airport-cards-two">
            {([
              ['T1', 'Nhà ga nội địa', 'Gửi mã chuyến, giờ hạ cánh và thông tin hành lý. Thống nhất điểm hẹn với người đón.'],
              ['T2', 'Nhà ga quốc tế', 'Dự trù thời gian nhập cảnh và lấy hành lý. Thống nhất cách liên lạc và điều kiện chờ.'],
            ] as [AirportTerminal, string, string][]).map(([terminal, name, text]) => <article className="airport-card" key={terminal}>
              <h3>{terminal} · {name}</h3><p>{text}</p>
              <a href={quoteHref} onClick={() => setPrefill({ direction: 'from_airport', terminal })}>Nhận báo giá đón tại {terminal}</a>
            </article>)}
          </div>
          <p className="airport-sources"><a href="https://noibaiairport.vn/vi/map">Bản đồ chính thức Nội Bài</a> · <a href="https://noibaiairport.vn/vi/transportation?tab=parking">Phương tiện và bãi đỗ</a></p>
        </div>
      </section>

      <section id="faq" className="airport-section">
        <div className="airport-wrap airport-faq">
          <h2>Câu hỏi thường gặp về taxi và xe sân bay Nội Bài</h2>
          {faq.map(([question, answer], index) => <details key={question} open={index === 0 ? true : undefined}><summary>{question}</summary><p>{answer}</p></details>)}
        </div>
      </section>

      <section className="airport-section airport-alt">
        <div className="airport-wrap">
          <h2>Chuẩn bị trước chuyến đi Nội Bài</h2>
          <div className="airport-cards airport-cards-two airport-guides">
            {guides.map(([href, label, description]) => <article key={href} className="airport-card"><h3><a href={href}>{label}</a></h3><p>{description}</p></article>)}
          </div>
          <p className="airport-sources">Cần xe nhiều ngày hoặc đi thêm nhiều nơi? <a href="/xe">Xem xe thuê tự lái tại Hà Nội</a>.</p>
        </div>
      </section>

      <section className="airport-section airport-final">
        <div className="airport-wrap">
          <div><h2>Xe của bạn — khi bạn cần.</h2><p>Gửi lịch bay và nhu cầu hành lý để nhận phương án chuyến đi.</p></div>
          <a className="airport-primary" href={quoteHref}>Nhận báo giá chuyến đi</a>
        </div>
      </section>
    </main>
    <Footer reloadDocument />
    <AirportStickyActions />
  </div>;
}
