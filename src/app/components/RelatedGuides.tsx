import { useLocation } from 'react-router';
import { ArrowUpRight, ChevronDown } from 'lucide-react';
import rates from '@/data/rentalRateStudy.json';
import { relatedGuides } from '@/data/relatedGuides';
import { trackCtaClick } from '@/lib/analytics';

// Keep the links in the HTML, including the long lists that readers can expand.
export default function RelatedGuides() {
  const { pathname } = useLocation();
  const path = pathname.replace(/\/$/, '');
  const guides = relatedGuides[path];
  if (!guides) return null;

  return (
    <nav aria-label={guides.heading} className="border-t border-slate-200 bg-white text-slate-900">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <h2 className="mb-3 text-lg font-bold">{guides.heading}</h2>
        {path === '/xe' && (
          <p className="mb-4 max-w-3xl text-sm leading-6 text-slate-600">
            Trong {rates.count} đơn thuê một ngày từ 15/4 đến 30/11/2026, giá thuê trung vị tại Car Match là{' '}
            <strong>{rates.median.toLocaleString('vi-VN')}đ</strong>. Đây là số liệu tham khảo. Chọn ngày ở đầu trang để xem giá cho chuyến của bạn.
          </p>
        )}
        {path === '/thue-xe-dien-ha-noi' && (
          <figure className="mb-3 flex items-center gap-4 rounded-2xl bg-slate-50 p-3 sm:gap-6">
            <img src="/tai-lieu/cop-vf5.webp" width="96" height="128" loading="lazy"
              alt="Khoang hành lý phía sau chiếc VinFast VF5 của Car Match"
              className="h-32 w-24 shrink-0 rounded-xl object-contain" />
            <figcaption className="max-w-lg text-sm leading-6 text-slate-700">
              <strong>Cốp VF5 tại Car Match.</strong> Đi đủ 5 người, bạn cần giữ nguyên hàng ghế sau. Khi đo vali, nhớ tính cả bánh xe và tay kéo.
              <a className="block py-2 font-bold text-brand-700 underline" href="/tai-lieu/so-sanh-cop-xe-thue-theo-vali"
                onClick={() => trackCtaClick('related_guide', { target: '/tai-lieu/so-sanh-cop-xe-thue-theo-vali' })}>
                Ước tính chỗ để vali
              </a>
            </figcaption>
          </figure>
        )}
        <div className={guides.groups.length > 1 ? 'grid items-start gap-2 md:grid-cols-2' : ''}>
          {guides.groups.map(({ name, items }) => {
            const links = (
              <ul className={name ? 'border-t border-slate-200 px-4' : 'grid gap-x-6 sm:grid-cols-2 lg:grid-cols-3'}>
                {items.map(([href, text]) => (
                  <li key={href}>
                    <a
                      href={href}
                      onClick={() => trackCtaClick('related_guide', { target: href })}
                      className="flex min-h-11 items-center justify-between gap-2 rounded py-2 text-sm font-semibold text-brand-700 hover:underline focus-visible:outline-2"
                    >
                      {text}
                      <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden />
                    </a>
                  </li>
                ))}
              </ul>
            );
            return name ? (
              <details key={name} lang={name === 'In English' ? 'en' : 'vi'} className="group rounded-xl border border-slate-200">
                <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 rounded-xl px-4 py-3 text-sm font-bold hover:bg-slate-50 [&::-webkit-details-marker]:hidden">
                  {name}
                  <ChevronDown className="h-4 w-4 shrink-0 group-open:rotate-180" aria-hidden />
                </summary>
                {links}
              </details>
            ) : <div key={name}>{links}</div>;
          })}
        </div>
      </div>
    </nav>
  );
}
