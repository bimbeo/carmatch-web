import { useEffect, useState } from 'react';
import {
  CalendarDays,
  Search,
  MapPin,
  CarFront,
  ShieldCheck,
  WalletCards,
  FileText,
  ArrowRight,
  Clock,
  type LucideIcon,
} from 'lucide-react';
import { Book, Support, Modal, Wait, date, useLoad, type Trip, type History, type Dashboard } from './common';
import { cachedFleetPhotos, fleetPhotos, tripPhoto } from './tripPhotos';

const filters = {
  all: 'Tất cả',
  upcoming: 'Sắp tới',
  active: 'Đang thuê',
  past: 'Đã qua ngày nhận',
  completed: 'Đã hoàn thành',
  cancelled: 'Đã hủy',
};
const status: Record<string, string> = {
  needs_review: 'Chờ xác nhận',
  pending_deposit: 'Chờ đặt cọc',
  confirmed: 'Đã xác nhận',
  assigned: 'Đã xếp xe',
  pickup_due: 'Sắp nhận xe',
  running: 'Đang thuê',
  return_due: 'Sắp trả xe',
  completed: 'Đã hoàn thành',
  cancelled: 'Đã hủy',
};
const payment: Record<string, string> = {
  pending: 'Chờ thanh toán',
  proof_submitted: 'Đang kiểm tra',
  paid: 'Đã thanh toán',
  expired: 'Đã hết hạn',
  cancelled: 'Đã hủy',
  refunded: 'Đã hoàn tiền',
  settled: 'Đã quyết toán',
  pending_collection: 'Còn phải thanh toán',
  refund_due: 'Chờ hoàn tiền',
};
const money = (amount?: number) =>
  amount == null ? 'Chưa cập nhật' : Number(amount).toLocaleString('vi-VN') + 'đ';
const price = (t: Trip) =>
  t.rental != null
    ? money(t.rental)
    : t.estimate != null
      ? money(t.estimate)
      : t.daily != null
        ? money(t.daily) + '/ngày'
        : 'Chưa báo giá';
const period = (t: Trip) => (t.start === t.end ? date(t.start) : date(t.start) + ' – ' + date(t.end));

function Badge({ trip: t }: { trip: Trip }) {
  const tone = t.past
    ? 'neutral'
    : ['needs_review', 'pending_deposit'].includes(t.status)
      ? 'warning'
      : t.status === 'cancelled'
        ? 'neutral'
        : 'success';
  return (
    <span className={'badge badge-' + tone}>
      <i className="dot" />
      {t.past ? 'Đã qua lịch' : status[t.status] || 'Đang cập nhật'}
    </span>
  );
}
export function Thumb({ trip }: { trip: Trip }) {
  const [fleet, setFleet] = useState(cachedFleetPhotos);
  const [failed, setFailed] = useState<Set<string>>(() => new Set());
  useEffect(() => {
    if (fleet) return;
    let active = true;
    fleetPhotos().then((photos) => {
      if (active) setFleet(photos);
    });
    return () => {
      active = false;
    };
  }, [fleet]);
  const photo = tripPhoto(trip, fleet, failed);
  const [day, month, year] = !photo && trip.start ? date(trip.start, true).split('/') : [];
  return (
    <div className="car-thumb">
      {photo ? (
        <>
          <img
            key={photo.src}
            alt={photo.sameModel ? 'Ảnh xe cùng mẫu ' + trip.vehicle : trip.vehicle || 'Xe đã thuê'}
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            src={photo.src}
            onError={() => setFailed((prev) => new Set(prev).add(photo.src))}
          />
          {photo.sameModel && <span className="model-caption">Cùng mẫu</span>}
        </>
      ) : (
        <span className="trip-date-tile" aria-hidden="true">
          {year ? (
            <>
              <b>
                {day}/{month}
              </b>
              {year}
            </>
          ) : (
            <CalendarDays size={22} />
          )}
        </span>
      )}
    </div>
  );
}
function Car({ trip: t }: { trip: Trip }) {
  return (
    <div className="trip-car-row">
      <Thumb key={t.id} trip={t} />
      <div className="trip-car-info">
        <h3>{t.vehicle || 'Đang xếp xe'}</h3>
        <p>Mã chuyến {t.code || 'đang cập nhật'}</p>
        <Badge trip={t} />
      </div>
    </div>
  );
}
function Details({ trip: t, full = false }: { trip: Trip; full?: boolean }) {
  const items: [LucideIcon, string, string][] = [
    [CalendarDays, 'Nhận xe', date(t.start)],
    [Clock, 'Trả xe', date(t.end)],
    [MapPin, 'Điểm nhận xe', t.pickup || 'Chưa cập nhật'],
    [MapPin, 'Điểm trả xe', t.dropoff || 'Chưa cập nhật'],
    [WalletCards, t.rental != null ? 'Tiền thuê' : 'Giá thuê dự kiến', price(t)],
    [ShieldCheck, 'Tiền đặt cọc', money(t.deposit)],
  ];
  if (full) {
    if (t.delivery) items.push([WalletCards, 'Phí giao xe', money(t.delivery)]);
    if (t.insurance) items.push([ShieldCheck, 'Bảo hiểm', money(t.insurance)]);
    if (t.adjustment) items.push([WalletCards, 'Điều chỉnh khi trả xe', money(t.adjustment)]);
    if (t.balance != null) items.push([WalletCards, 'Số dư đối soát', money(t.balance)]);
    items.push(
      [WalletCards, 'Thanh toán cọc', payment[t.payment || ''] || 'Chưa cập nhật'],
      [FileText, 'Hợp đồng', 'Chưa có thông tin'],
    );
    if (t.settlement) items.push([WalletCards, 'Quyết toán', payment[t.settlement] || 'Chưa cập nhật']);
  }
  return (
    <div className="trip-details">
      {items.map(([Icon, label, value]) => (
        <div key={label} className="detail-item">
          <Icon size={15} />
          <div>
            <span>{label}</span>
            <strong>{value}</strong>
          </div>
        </div>
      ))}
    </div>
  );
}
export function TripDetail({
  trip,
  close,
  feedback,
}: {
  trip: Trip;
  close: () => void;
  feedback: (key: string) => void;
}) {
  return (
    <Modal title="Chi tiết chuyến đi" close={close}>
      <Car trip={trip} />
      {trip.past && (
        <p className="muted small">
          Lịch nhận xe đã qua. Trạng thái đơn trong hệ thống là “{status[trip.status]}”.
        </p>
      )}
      <Details trip={trip} full />
      <p className="small muted">Khi thuê lại, hãy chọn ngày mới để kiểm tra giá và xe còn trống.</p>
      <div className="trip-footer">
        <Support />
        {trip.feedbackKey && (
          <button className="btn btn-light btn-small" onClick={() => feedback(trip.feedbackKey!)}>
            Đánh giá chuyến đi
          </button>
        )}
        <Book again />
      </div>
    </Modal>
  );
}
function Empty({ filtered = false }) {
  return (
    <section className="card empty-state">
      <span className="empty-illustration">
        <CarFront />
      </span>
      <h3>{filtered ? 'Chưa có chuyến đi trong mục này' : 'Bạn chưa có chuyến đi nào.'}</h3>
      <p>Hãy chọn chiếc xe phù hợp cho hành trình tiếp theo.</p>
      <Book />
    </section>
  );
}
type Open = { open: (t: Trip) => void };
export function Highlights({ data, open, all }: { data: Dashboard; all: () => void } & Open) {
  const t = data.current;
  if (!data.total) return <Empty />;
  return (
    <div className="right-stack">
      {t && (
        <article className="card trip-card">
          <div className="trip-top">
            <span className="trip-kicker">
              {['running', 'return_due'].includes(t.status) ? 'Chuyến đi hiện tại' : 'Chuyến đi sắp tới'}
            </span>
          </div>
          <Car trip={t} />
          <Details trip={t} />
          <div className="trip-footer">
            <span className="muted">
              {t.payment
                ? 'Tiền cọc · ' + (payment[t.payment] || 'Đang cập nhật')
                : 'Thanh toán chưa cập nhật'}
            </span>
            <div className="trip-actions">
              <button className="btn btn-light btn-small" onClick={() => open(t)}>
                Chi tiết chuyến
              </button>
              <a href="/xe" className="btn btn-primary btn-small">
                Đặt xe tiếp
              </a>
            </div>
          </div>
        </article>
      )}
      {data.trips.some((item) => item.id !== t?.id) && (
        <section className="card card-pad">
          <div className="section-title">
            <h2>Đơn gần đây</h2>
            <button className="text-link" onClick={all}>
              Xem tất cả ({data.total}) <ArrowRight size={14} />
            </button>
          </div>
          <div className="activity-list recent-orders">
            {data.trips
              .filter((item) => item.id !== t?.id)
              .slice(0, t ? 3 : 5)
              .map((t) => (
                <button className={'activity-row ' + t.status} key={t.id} onClick={() => open(t)}>
                  <Thumb trip={t} />
                  <span>
                    <strong>{t.vehicle || 'Đang xếp xe'}</strong>
                    <small>
                      {date(t.start, true)}
                      {t.pickup ? ' · ' + t.pickup : ''}
                    </small>
                  </span>
                  <Badge trip={t} />
                  <ArrowRight size={15} />
                </button>
              ))}
          </div>
        </section>
      )}
    </div>
  );
}
function searchable(value: string) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/đ/g, 'd')
    .trim();
}

function Page({
  group,
  page,
  turn,
  open,
}: { group: string; page: number; turn: (p: number) => void } & Open) {
  const [search, setSearch] = useState('');
  const { data, error, reload } = useLoad<History>('list', { group, page });
  if (!data) return <Wait error={error} reload={reload} />;
  const query = searchable(search);
  const visible = data.trips.filter((t) =>
    searchable([t.code, t.vehicle, t.pickup, t.dropoff].join(' ')).includes(query),
  );
  return (
    <>
      <div className="history-summary" role="status">
        <strong>{data.total} đơn</strong> · {filters[group as keyof typeof filters]}
        {group === 'past' ? ' · Đã qua ngày nhận xe, chưa có xác nhận hoàn thành.' : ''}
      </div>
      {data.trips.length > 0 && (
        <label className="trip-search">
          <Search size={16} />
          <input
            type="search"
            aria-label="Tìm chuyến đi"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder={
              data.total > data.pageSize
                ? 'Tìm trên trang này theo xe, mã, địa điểm'
                : 'Tìm theo tên xe, mã chuyến hoặc địa điểm'
            }
          />
        </label>
      )}
      <div className="booking-list">
        {visible.length ? (
          visible.map((t) => (
            <article key={t.id} className="card booking-row">
              <Thumb trip={t} />
              <div className="booking-info">
                <h3>{t.vehicle || 'Đang xếp xe'}</h3>
                <div className="code">Mã chuyến {t.code || 'đang cập nhật'}</div>
                <div className="booking-meta">
                  <span>
                    <CalendarDays size={14} />
                    {period(t)}
                  </span>
                  <span>
                    <MapPin size={14} />
                    {t.pickup || 'Chưa có điểm nhận'}
                  </span>
                </div>
              </div>
              <div className="booking-side">
                <Badge trip={t} />
                <strong>{price(t)}</strong>
                <button className="btn btn-light btn-small" onClick={() => open(t)}>
                  Chi tiết
                </button>
              </div>
            </article>
          ))
        ) : query ? (
          <section className="card empty-state" role="status">
            <h3>Không tìm thấy chuyến phù hợp trên trang này</h3>
            <button className="btn btn-light" onClick={() => setSearch('')}>
              Xóa tìm kiếm
            </button>
          </section>
        ) : (
          <Empty filtered={group !== 'all'} />
        )}
      </div>
      {(page > 0 || data.total > data.pageSize) && (
        <div className="actions">
          <button className="btn btn-light" disabled={!page} onClick={() => turn(page - 1)}>
            Trang trước
          </button>
          <span>Trang {page + 1}</span>
          <button
            className="btn btn-light"
            disabled={(page + 1) * data.pageSize >= data.total}
            onClick={() => turn(page + 1)}
          >
            Trang sau
          </button>
        </div>
      )}
    </>
  );
}
export function Trips({ open }: Open) {
  const [group, setGroup] = useState('all');
  const [page, setPage] = useState(0);
  return (
    <>
      <div className="filter-row">
        {Object.entries(filters).map(([key, label]) => (
          <button
            key={key}
            aria-pressed={key === group}
            className={'filter-chip ' + (key === group ? 'active' : '')}
            onClick={() => {
              setGroup(key);
              setPage(0);
            }}
          >
            {label}
          </button>
        ))}
      </div>
      <Page
        key={group + page}
        group={group}
        page={page}
        open={open}
        turn={(p) => {
          setPage(p);
          window.scrollTo(0, 0);
        }}
      />
    </>
  );
}
