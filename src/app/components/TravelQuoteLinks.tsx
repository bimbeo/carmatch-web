import { useEffect, useState } from 'react';
import { trackCtaClick } from '@/lib/analytics';
import { travelQuoteLinks, type TripSchedule } from '@/lib/tripLinks';

export default function TravelQuoteLinks({ slug, schedule }: { slug: string; schedule?: TripSchedule }) {
  // Static links must not pin the build date as the visitor’s pickup date.
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  const links = travelQuoteLinks(slug, ready ? schedule : undefined);
  if (!links.length) return null;
  return (
    <nav aria-label="Chọn dịch vụ xe cho chuyến đi" className="mt-4 flex flex-wrap gap-x-5 border-t border-slate-200 pt-2">
      {links.map(({ label, href, service }) => (
        <a
          key={service}
          href={href}
          className="inline-flex min-h-11 items-center text-sm font-bold text-brand-700 underline underline-offset-4 hover:text-brand-900"
          onClick={() => trackCtaClick('travel_service', {
            page_group: schedule ? 'trip_finder' : 'go_where_detail',
            destination: slug,
            service,
          })}
        >
          {label}
        </a>
      ))}
    </nav>
  );
}
