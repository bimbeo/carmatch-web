import { useRef, useState } from 'react';
import { CarFront, X } from 'lucide-react';
import type { Car } from '@/data/cars';
import { TET_RENTAL_SOURCE } from '@/data/tetRentalDates.mjs';
import { trackEvent } from '@/lib/analytics';

const filters = [
  ['all', 'Tất cả'], ['electric', 'Xe điện'], ['fuel', 'Xe xăng / dầu'],
  ['small', '4–5 chỗ'], ['seven', '7 chỗ'], ['fit', 'Đủ chỗ cho nhóm'],
] as const;
type Filter = typeof filters[number][0];
export type TetModelAvailability = Map<string, number>;

function matchesFilter(car: Car, filter: Filter, passengers: number) {
  switch (filter) {
    case 'electric': return car.hasVerifiedFuel && car.fuel === 'Điện';
    case 'fuel': return car.hasVerifiedFuel && car.fuel !== 'Điện';
    case 'small': return car.seats <= 5;
    case 'seven': return car.seats === 7;
    case 'fit': return car.seats >= passengers;
    default: return true;
  }
}

interface Props {
  cars: Car[];
  selectedSlug: string;
  passengers: number;
  searched: boolean;
  checking: boolean;
  error: boolean;
  modelStatus: TetModelAvailability | null;
  onSelect: (car: Car) => void;
  onRetry: () => void;
}

export default function TetRentalFleet({ cars, selectedSlug, passengers, searched, checking, error, modelStatus, onSelect, onRetry }: Props) {
  const [filter, setFilter] = useState<Filter>('all');
  const [sort, setSort] = useState('default');
  const [showAll, setShowAll] = useState(false);
  const [compare, setCompare] = useState<string[]>([]);
  const [showCompare, setShowCompare] = useState(false);
  const [gallery, setGallery] = useState<{ car: Car; index: number } | null>(null);
  const galleryRef = useRef<HTMLDialogElement>(null);
  const galleryTrigger = useRef<HTMLElement | null>(null);
  const eligible = cars.filter((car) => car.seats >= passengers);
  const blocked = (car: Car) => modelStatus !== null && (modelStatus.get(car.slug) ?? 0) < passengers;
  const suggestions = searched && passengers <= 7 ? eligible : cars;
  const filtered = suggestions.filter((car) => matchesFilter(car, filter, passengers));
  const ordered = [...filtered].sort((left, right) => Number(Boolean(blocked(left))) - Number(Boolean(blocked(right)))
    || (sort === 'seats' ? right.seats - left.seats : 0));
  const compareCars = compare.map((slug) => cars.find((car) => car.slug === slug)).filter((car): car is Car => Boolean(car));
  const noMatch = searched && (passengers > 7 || eligible.length === 0 || (modelStatus && eligible.every(blocked)));

  function toggleCompare(slug: string) {
    setCompare((prior) => prior.includes(slug) ? prior.filter((value) => value !== slug) : [...prior, slug]);
    setShowCompare(false);
  }

  function selectButton(car: Car) {
    if (car.seats < passengers) return <span className="tet-card-note">Cần xe nhiều chỗ hơn</span>;
    if (blocked(car)) return <a className="tet-btn tet-btn-outline" href="#tet-waitlist-button">Nhờ tìm xe</a>;
    return <button className="tet-btn tet-btn-red" type="button" onClick={() => onSelect(car)}>Chọn xe này →</button>;
  }

  return <>
    <div className="tet-filters">
      <div className="tet-pills" aria-label="Lọc xe">
        {filters.map(([value, label]) => <button className="tet-pill" type="button" aria-pressed={filter === value} key={value} onClick={() => {
          setFilter(value); setShowAll(false);
          trackEvent('tet_filter', { campaign: TET_RENTAL_SOURCE, filter: value, passengers });
        }}>{label}</button>)}
      </div>
      <label>Sắp xếp <select value={sort} onChange={(event) => setSort(event.target.value)}><option value="default">Gợi ý</option><option value="seats">Nhiều chỗ trước</option></select></label>
    </div>
    <div className="tet-results" aria-live="polite">
      {checking ? 'Đang kiểm tra lịch xe…' : error ? 'Chưa kiểm tra được lịch. Thử lại hoặc liên hệ Car Match.'
        : passengers > 7 ? 'Nhóm 8 người trở lên có thể nhờ Car Match tư vấn phương án nhiều xe.'
        : noMatch ? 'Chưa có xe phù hợp với lịch và số người bạn chọn.'
        : modelStatus ? 'Chọn một mẫu phù hợp để Car Match xác nhận xe và điểm nhận.'
        : 'Chọn mẫu xe bạn quan tâm để Car Match báo giá theo lịch.'}
      {error && <button type="button" className="tet-text-link" onClick={onRetry}>Thử lại</button>}
      {noMatch && <a className="tet-text-link" href="#tet-waitlist-button">Nhờ Car Match tìm xe →</a>}
    </div>
    <div className="tet-cards">
      {(showAll ? ordered : ordered.slice(0, 4)).map((car) => (
        <article className="tet-card" key={car.slug} data-selected={car.slug === selectedSlug}>
          {car.hasVehiclePhoto ? <button type="button" className="tet-car-image" aria-label={`Xem ảnh ${car.name}`} onClick={(event) => {
            galleryTrigger.current = event.currentTarget;
            setGallery({ car, index: 0 });
            galleryRef.current?.showModal();
          }}>
            <img src={car.thumbnail?.src || car.images[0]} srcSet={car.thumbnail?.srcSet}
              sizes="(max-width: 600px) calc(100vw - 36px), (max-width: 1080px) 44vw, 280px"
              alt={car.name} loading="lazy" fetchPriority="low" decoding="async" width={560} height={390} />
            <span>Xem ảnh</span>
          </button> : <div className="tet-car-image tet-car-no-image"><CarFront aria-hidden="true" size={42} /></div>}
          <div className="tet-car-content">
            <h3>{car.name}</h3>
            <p>{car.seats} chỗ{car.hasVerifiedFuel ? ` · ${car.fuel}` : ''}{car.hasVerifiedTransmission ? ` · ${car.transmission}` : ''}</p>
            <strong className="tet-card-price">{blocked(car) ? 'Chưa phù hợp với lịch' : 'Nhận báo giá theo lịch'}</strong>
            {selectButton(car)}
            <button type="button" className="tet-pill" aria-pressed={compare.includes(car.slug)}
              disabled={compare.length === 2 && !compare.includes(car.slug)}
              onClick={() => toggleCompare(car.slug)}>{compare.includes(car.slug) ? '✓ Đã chọn so sánh' : 'So sánh'}</button>
          </div>
        </article>
      ))}
    </div>
    {!ordered.length && <p className="tet-hint">{cars.length ? 'Chưa có mẫu xe phù hợp với bộ lọc này.' : 'Bạn có thể gửi nhu cầu để Car Match tư vấn mẫu xe.'}</p>}
    {ordered.length > 4 && <button className="tet-btn tet-btn-outline tet-more" type="button" aria-expanded={showAll}
      onClick={() => setShowAll(!showAll)}>{showAll ? 'Thu gọn danh sách' : `Xem tất cả ${ordered.length} mẫu xe`}</button>}
    <div className="tet-compare-bar">
      <span>{compareCars.length ? compareCars.map((car) => car.name).join(' · ') : 'Chọn 2 mẫu xe để so sánh.'}</span>
      <button className="tet-btn tet-btn-outline" type="button" disabled={compareCars.length !== 2}
        aria-expanded={showCompare} onClick={() => {
          if (!showCompare) trackEvent('tet_compare', { campaign: TET_RENTAL_SOURCE, models: compare.join(',') });
          setShowCompare(!showCompare);
        }}>{showCompare ? 'Thu gọn' : 'So sánh xe'}</button>
    </div>
    {showCompare && compareCars.length === 2 && (
      <div className="tet-table-shell tet-compare">
        <table aria-label="So sánh xe">
          <thead><tr><th scope="col">Thông tin</th>{compareCars.map((car) => <th key={car.slug} scope="col">{car.name}</th>)}</tr></thead>
          <tbody>
            <tr><th scope="row">Số ghế</th>{compareCars.map((car) => <td key={car.slug}>{car.seats} chỗ</td>)}</tr>
            <tr><th scope="row">Nhiên liệu</th>{compareCars.map((car) => <td key={car.slug}>{car.hasVerifiedFuel ? car.fuel : 'Hỏi Car Match'}</td>)}</tr>
            <tr><th scope="row">Hộp số</th>{compareCars.map((car) => <td key={car.slug}>{car.hasVerifiedTransmission ? car.transmission : 'Hỏi Car Match'}</td>)}</tr>
            <tr><th scope="row">Giá thuê Tết</th>{compareCars.map((car) => <td key={car.slug}>Nhận báo giá theo lịch</td>)}</tr>
            <tr><th scope="row">Chọn xe</th>{compareCars.map((car) => <td key={car.slug}>{selectButton(car)}</td>)}</tr>
          </tbody>
        </table>
      </div>
    )}
    <dialog className="tet-dialog tet-gallery" ref={galleryRef} aria-label={gallery ? `Ảnh ${gallery.car.name}` : 'Ảnh xe'}
      onClose={() => { setGallery(null); galleryTrigger.current?.focus(); }}>
      {gallery && <>
        <div className="tet-dialog-head"><h3>{gallery.car.name}</h3><button className="tet-close" aria-label="Đóng" onClick={() => galleryRef.current?.close()}><X size={22} /></button></div>
        <img src={gallery.car.images[gallery.index] || gallery.car.thumbnail?.src} alt={gallery.car.name} />
        {gallery.car.images.length > 1 && <div className="tet-gallery-controls">
          <button className="tet-pill" type="button" disabled={gallery.index === 0} onClick={() => setGallery({ ...gallery, index: gallery.index - 1 })}>Ảnh trước</button>
          <span>{gallery.index + 1} / {gallery.car.images.length}</span>
          <button className="tet-pill" type="button" disabled={gallery.index === gallery.car.images.length - 1} onClick={() => setGallery({ ...gallery, index: gallery.index + 1 })}>Ảnh sau</button>
        </div>}
      </>}
    </dialog>
  </>;
}
