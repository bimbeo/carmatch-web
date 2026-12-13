import { ArrowRight, MapPin } from 'lucide-react';
import { BOOKING_PICKUP_LOCATIONS } from '@/data/bookingPickupLocations';
import type { MeetingZone } from '@/data/localMeeting';
import { handoverCost, type Handover } from '@/lib/rentalHandover';
import { formatPrice } from '@/data/cars';

export interface LocalMeeting {
  zone: MeetingZone;
  handover: Handover;
  onChange: (handover: Handover) => void;
}

const fieldStyle = 'mt-1 block w-full min-w-0 min-h-11 rounded-xl border border-slate-300 bg-white px-2 text-base font-medium text-slate-900 focus:border-brand-600';

export function meetingSummary({ zone, handover }: LocalMeeting) {
  const point = handover.point === 'ocean-park' ? 'Ocean Park (Gia Lâm)'
    : BOOKING_PICKUP_LOCATIONS.find(p => p.id === handover.point)?.name;
  const destination = handover.mode === 'airport' ? 'Nội Bài' : zone.name;
  if (handover.mode === 'self') return 'Tự nhận và trả tại ' + point;
  if (handover.direction === 'roundtrip') return 'Nhận và trả tại ' + destination;
  return handover.direction === 'pickup' ? 'Nhận tại ' + destination + ' · Trả tại ' + point
    : 'Nhận tại ' + point + ' · Trả tại ' + destination;
}

export default function LocalMeetingPanel({ ready, zones, meeting, onZone }: {
  ready: boolean;
  zones: MeetingZone[];
  meeting: LocalMeeting;
  onZone: (zone: MeetingZone) => void;
}) {
  const { zone, handover, onChange } = meeting;
  const { mode, direction, point } = handover;
  const showHub = mode === 'self' || direction !== 'roundtrip';
  const pickup = BOOKING_PICKUP_LOCATIONS.find(p => p.id === point);
  const region = /^Ocean Park [23]/.test(zone.name) ? 'Hưng Yên' : 'Hà Nội';
  const zoneMap = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(zone.name.replace(' · ', ' ') + ', ' + region);
  const fee = handoverCost(handover);
  return (
    <section id="nhan-xe" className="scroll-mt-20 border-y border-slate-200 bg-white">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xl font-black tracking-tight sm:text-2xl">Bạn muốn nhận và trả xe ở đâu?</h2>
          <a href={zoneMap} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-10 items-center gap-1 text-sm font-bold text-brand-700">
            <MapPin size={16} /> Tìm khu vực trên bản đồ
          </a>
        </div>
        <fieldset aria-label="Điểm hẹn và số chiều" disabled={!ready} className="mt-3 grid min-w-0 gap-3 text-sm font-bold lg:grid-cols-3">
          <label className="min-w-0">Khu vực cần giao nhận
            <select className={fieldStyle} value={zone.name} onChange={e => {
              const next = zones.find(item => item.name === e.target.value);
              if (!next) return;
              onZone(next);
              if (mode !== 'delivery') onChange({ ...handover, mode: 'delivery', direction: 'pickup' });
            }}>
              {zones.map(item => <option key={item.name}>{item.name}</option>)}
            </select>
          </label>
          <label className="min-w-0">Cách giao nhận
            <select className={fieldStyle} value={mode === 'delivery' ? direction : mode} onChange={e => {
              const value = e.target.value;
              if (value === 'self') onChange({ ...handover, mode: 'self' });
              if (value === 'pickup' || value === 'return' || value === 'roundtrip') {
                onChange({ ...handover, mode: 'delivery', direction: value });
              }
            }}>
              <option value="self">Tự nhận và trả tại điểm</option>
              <option value="pickup">Chỉ giao tận nơi</option>
              <option value="return">Chỉ nhận lại tận nơi</option>
              <option value="roundtrip">Giao nhận hai chiều</option>
              {mode === 'airport' && <option value="airport">Nội Bài · đổi ở bước đặt xe</option>}
            </select>
          </label>
          {showHub && <label className="min-w-0">{mode === 'self' ? 'Điểm tự nhận và trả' : direction === 'pickup' ? 'Điểm bạn tự trả xe' : 'Điểm bạn tự nhận xe'}
            <select className={fieldStyle} value={point} onChange={e => onChange({ ...handover, point: e.target.value })}>
              {BOOKING_PICKUP_LOCATIONS.map(p => <option value={p.id} key={p.id}>{p.id === 'ocean-park' ? 'Ocean Park · Gia Lâm' : p.name}</option>)}
            </select>
          </label>}
        </fieldset>
        <p className="mt-3 text-sm leading-6 text-slate-600">
          {mode === 'delivery' && zone.hint}
          {mode === 'airport' && 'Chọn nhà ga và hẹn giờ với Car Match trước chuyến đi.'}
          {mode === 'self' && 'Miễn phí tại điểm đã chọn. Hẹn giờ với Car Match trước khi đến.'}
          {showHub && pickup && <> <a href={pickup.mapUrl} target="_blank" rel="noopener noreferrer" className="font-bold text-brand-700 underline underline-offset-4">Bản đồ điểm {pickup.id === 'ocean-park' ? 'Ocean Park (Gia Lâm)' : pickup.name}</a></>}
        </p>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-brand-50 p-4">
          <div aria-live="polite">
            <p className="text-sm font-semibold text-slate-700">{meetingSummary(meeting)}</p>
            <strong className="text-lg text-brand-900">{fee ? 'Phí giao nhận tạm tính ' + formatPrice(fee) : 'Miễn phí giao nhận'}</strong>
          </div>
          <a href="#local-schedule-compare" className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-brand-600 px-4 text-sm font-bold text-white">
            Xem giá theo lịch <ArrowRight size={16} />
          </a>
        </div>
      </div>
    </section>
  );
}
