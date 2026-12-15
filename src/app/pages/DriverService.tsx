import { useState } from 'react';
import { ArrowRight, CalendarDays, MapPin, Phone } from 'lucide-react';
import { isPlan } from '@/lib/driverPlan';
import { DriverPlanQuote } from '../components/DriverPlanQuote';
import { useSEO } from '@/hooks/useSEO';
import { useSectionAnchor } from '@/hooks/useSectionAnchor';
import { NINH_BINH_EN_PATH } from '@/data/airportTransfer.mjs';
import pages from '@/data/driverServices.json';
import { SITE_PHONE, SITE_PHONE_HREF, SITE_ZALO_URL } from '@/data/siteContact';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { ServiceFAQ, panelStyle } from '../components/ServiceQuote';
import { IntercityQuote, DayDriverQuote, ShipTiming } from '../components/DriverQuote';

export type DriverPage = (typeof pages)[number];
const campaign = {
  links: [{ href: '#dat-xe', label: 'Nhận báo giá' }, { href: '#hanh-trinh', label: 'Lịch trình' }, { href: '#hoi-dap', label: 'Hỏi đáp' }],
  cta: { href: SITE_PHONE_HREF, label: SITE_PHONE },
};

export default function DriverService({ page }: { page: DriverPage }) {
  const [landingTime, setLandingTime] = useState('');
  const day = page.key === 'day';
  useSectionAnchor('xe-16-cho');
  const airport = !day && (!page.plan || page.key === 'group');
  const related = [...pages, { key: 'airport', path: '/xe-san-bay-noi-bai', label: 'Xe Nội Bài ↔ Hà Nội' }]
    .filter(other => {
      if (page.plan) return page.plan.related.includes(other.path);
      return other.key !== page.key && (day || !isPlan(other.key) || ['group', 'province'].includes(other.key));
    });
  const bay = page.key === 'halong';
  const image = '/driver/' + page.image + '.webp';
  useSEO({ title: page.title, description: page.description, canonical: 'https://www.carmatch.vn' + page.path,
    ogImage: 'https://www.carmatch.vn' + image, ogImageAlt: page.alt, ogImageSize: { width: 1200, height: 675, type: 'image/webp' } });
  return <>
    <Navbar collapseAtLg useServerSnapshot reloadDocument campaign={campaign} />
    <main id="main-content" className="bg-white pt-16 text-[#131940]">
      <div className="bg-slate-50">
        <div className="mx-auto max-w-6xl px-4 pb-9 pt-6 sm:px-8 lg:pb-14">
          <nav aria-label="Đường dẫn" className="mb-4 flex flex-wrap gap-2 text-sm text-slate-600">
            <a href="/">Trang chủ</a><span>/</span>
            {airport && <><a href="/xe-san-bay-noi-bai">Xe sân bay</a><span>/</span></>}
            {!airport && !day && <><a href="/thue-xe-co-tai-xe-ha-noi">Xe có tài xế</a><span>/</span></>}
            <span aria-current="page">{page.label}</span>
          </nav>
          <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[1.12fr_1fr] lg:gap-12">
            <div className="lg:pt-5">
              <p className="flex items-center gap-2 text-sm font-bold text-teal-800">
                <MapPin size={17} aria-hidden />{page.plan?.tag ?? (day ? 'Hà Nội · Lịch nhiều điểm' : 'Xe riêng có tài xế · Chọn chiều đi')}
              </p>
              <h1 className="mt-3 text-balance text-3xl font-extrabold leading-tight tracking-tight sm:text-5xl">{page.heading.replace('tài xế', 'tài\u00a0xế')}</h1>
              <p className="mt-4 leading-7 text-slate-700 sm:text-lg">{page.intro}</p>
              <img className="mt-6 hidden w-full rounded-3xl lg:block" src={image} width={1200} height={675} alt={page.alt} decoding="async" />
              <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm font-bold">
                <a href={SITE_PHONE_HREF} className="inline-flex items-center gap-2"><Phone size={16} aria-hidden />{SITE_PHONE}</a>
                <a href={SITE_ZALO_URL} className="text-indigo-800 underline underline-offset-4">Hỏi qua Zalo</a>
                {page.key === 'ninhbinh' && <a href={NINH_BINH_EN_PATH} lang="en" hrefLang="en" className="text-indigo-800 underline underline-offset-4">Quote in English</a>}
                <a href="#hanh-trinh" className="text-indigo-800 underline underline-offset-4">{bay ? 'Kiểm tra giờ lên tàu' : day || page.plan ? 'Xem lịch mẫu' : 'So điểm trả xe'}</a>
              </div>
            </div>
            <section id="dat-xe" className={panelStyle + ' scroll-mt-24 [&_input]:appearance-none [&_input]:min-h-11'}>
              {isPlan(page.key) ? <DriverPlanQuote kind={page.key} /> : day ? <DayDriverQuote /> : <IntercityQuote route={bay ? 'halong' : 'ninhbinh'} landingTime={landingTime} setLandingTime={setLandingTime} />}
              <noscript>Hãy bật JavaScript để nhập lịch hoặc gọi <a href={SITE_PHONE_HREF}>{SITE_PHONE}</a> để hỏi giá.</noscript>
            </section>
          </div>
        </div>
      </div>
      <div className="mx-auto max-w-6xl px-4 sm:px-8">
        {day && <section className="mt-7 scroll-mt-24 rounded-2xl border border-teal-100 bg-teal-50 p-5 sm:p-7" id="xe-16-cho">
          <h2 className="text-balance text-xl font-bold">Cần thuê xe 16 chỗ có lái tại Hà Nội?</h2>
          <p className="mt-2 leading-7 text-slate-700">Car Match điều phối xe đón đoàn ở Nội Bài và đưa đón sự kiện theo từng lịch. Đoàn 12 người mang 12 vali lớn nên báo cả kích thước hành lý để so một xe 16 chỗ với phương án chia xe.</p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <a className="rounded-xl border border-teal-200 bg-white p-4 hover:border-teal-700" href="/xe-dua-don-khach-doan-noi-bai#dat-xe">
              <strong className="text-teal-900">Đón đoàn ở Nội Bài →</strong>
              <span className="mt-1 block text-sm leading-6">Ghi giờ hạ cánh, nhà ga, số khách và vali của từng chuyến bay.</span>
            </a>
            <a className="rounded-xl border border-teal-200 bg-white p-4 hover:border-teal-700" href="/thue-xe-co-lai-su-kien-ha-noi#dat-xe">
              <strong className="text-teal-900">Xe đưa đón sự kiện →</strong>
              <span className="mt-1 block text-sm leading-6">Ghi các điểm đón, giờ cần có mặt tại sảnh và giờ về dự kiến.</span>
            </a>
          </div>
          <p className="mt-3 text-sm leading-6">Chọn “Xe 16 chỗ” ở mục “Phương án muốn hỏi giá”. Chờ xác nhận đường vào, vị trí dừng, giờ chờ và giá trọn lịch trước khi đặt.</p>
        </section>}
        <section id="hanh-trinh" className="grid scroll-mt-20 grid-cols-1 items-start gap-7 border-b border-slate-200 py-10 lg:grid-cols-2 lg:gap-14 lg:py-14">
          <div>
            <img className="mb-6 w-full rounded-2xl lg:hidden" src={image} width={1200} height={675} alt={page.alt} loading="lazy" decoding="async" />
            <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">{page.section}</h2>
            <p className="mt-4 leading-7 text-slate-700">{page.example}</p>
            {bay && <ShipTiming landingTime={landingTime} setLandingTime={setLandingTime} />}
          </div>
          <ol className="space-y-5">
            {page.stops.map(([number, title, body]) => <li key={title} className="grid grid-cols-[auto_1fr] gap-4">
              <span className="mt-0.5 rounded-lg bg-teal-50 px-2 py-1 text-sm font-bold text-teal-800 self-start">{number}</span>
              <div><h3 className="font-bold">{title}</h3><p className="mt-1 text-slate-700">{body}</p></div>
            </li>)}
          </ol>
        </section>
        <section className="rounded-2xl bg-slate-50 p-5 sm:p-8">
          <h2 className="text-xl font-bold">Cần kiểm tra gì trong báo giá?</h2>
          <p className="mt-2 leading-7 text-slate-700">{page.plan ? page.plan.check : day
            ? 'Hỏi mốc bắt đầu tính giờ, số km, thời gian chờ giữa hai điểm và đơn giá vượt gói. Ghi riêng phí gửi xe, cầu đường và chi phí ăn nghỉ của tài xế nếu có.'
            : 'So cùng chiều, ngày giờ và điểm dừng. Hỏi phí cao tốc, bãi đỗ, thời gian chờ khi máy bay trễ và giá chiều về. Gửi số khách, số vali và kích thước đồ cồng kềnh trước khi chọn xe.'}</p>
          <div className="mt-4 flex flex-wrap gap-x-6 gap-y-3 text-sm font-bold text-indigo-800">
            {day && <>
              <a href="/thue-xe-co-lai-theo-thang-ha-noi">Xe kèm lái theo tháng →</a>
              <a href="/blog/tu-thue-xe-tu-lai-hay-thue-nguoi-lai-xe-ca-nhan">Có xe riêng, cần người lái →</a>
            </>}
            <a href="/blog/thue-xe-co-tai-xe-tinh-gia-the-nao">So hai báo giá có lái →</a>
            {!airport ? <a href="/blog/nen-thue-xe-tu-lai-hay-xe-co-tai-xe-taxi-xe-cong-nghe">So với giá tự lái theo lịch →</a> :
              <><a href="/blog/kinh-nghiem-don-khach-san-bay-noi-bai-t1-t2">Điểm đón tại T1, T2 →</a>
                <a href="/blog/xe-san-bay-noi-bai-4-7-cho-vali">Chọn xe theo số vali →</a></>}
          </div>
        </section>
        <div id="hoi-dap" className="scroll-mt-16"><ServiceFAQ title="Câu hỏi thường gặp" items={page.faq} /></div>
        <a className="mx-auto flex w-fit items-center gap-2 rounded-full bg-[#121a44] px-6 py-3 font-bold text-white" href="#dat-xe">
          <CalendarDays size={18} aria-hidden /> Chọn lịch và hỏi giá
        </a>
        <nav className="flex flex-wrap justify-center gap-x-6 gap-y-3 py-10 text-sm font-bold" aria-label="Dịch vụ liên quan">
          {related.map(other =>
            <a className="inline-flex items-center gap-1" href={other.path} key={other.path}>{other.label}<ArrowRight size={15} aria-hidden /></a>)}
        </nav>
      </div>
    </main>
    <Footer reloadDocument />
  </>;
}
