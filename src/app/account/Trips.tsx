import { useEffect, useState } from 'react';
import {
  CalendarDays,
  Search,
  MapPin,
  CarFront,
  ShieldCheck,
  WalletCards,
  ArrowRight,
  Clock,
  type LucideIcon,
} from 'lucide-react';
import { Book, Support, Modal, Wait, date, useLoad, type Trip, type History, type Dashboard } from './common';
import { Journey } from './Journey';
import { Rebook } from './SavedCars';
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
    if (t.balance != null && t.balance !== 0 && t.settlement !== 'settled')
      items.push([WalletCards, t.balance < 0 ? 'Chờ hoàn tiền' : 'Còn phải trả', money(Math.abs(t.balance))]);
    items.push([WalletCards, 'Thanh toán cọc', payment[t.payment || ''] || 'Chưa cập nhật']);
    if (
      !t.past &&
      ['needs_review', 'pending_deposit', 'confirmed', 'assigned', 'pickup_due'].includes(t.status) &&
      !t.settlement &&
      t.payment === 'paid' &&
      t.estimate != null &&
      t.deposit != null &&
      t.estimate >= t.deposit
    )
      items.push([WalletCards, 'Còn lại dự kiến khi nhận xe', money(t.estimate - t.deposit)]);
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
  userId,
  trip,
  close,
  feedback,
}: {
  trip: Trip;
  close: () => void;
  userId: string;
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
      <Journey trip={trip} userId={userId} />
      <Details trip={trip} full />
      <p className="small muted">Khi thuê lại, hãy chọn ngày mới để kiểm tra giá và xe còn trống.</p>
      <div className="trip-footer">
        <Support />
        {trip.feedbackKey && (
          <button className="btn btn-light btn-small" onClick={() => feedback(trip.feedbackKey!)}>
            Đánh giá chuyến đi
          </button>
        )}
        <Rebook trip={trip} />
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
              <button className="btn btn-primary btn-small" onClick={() => open(t)}>
                {['running', 'return_due'].includes(t.status) ? 'Trả xe và gia hạn' : 'Chi tiết chuyến'}
              </button>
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
type RequestInfo = { links?: Record<string, string>; hasRequests?: boolean };
function Page({
  links,
  hasRequests,
  group,
  page,
  turn,
  open,
  filtersApplied,
  reset,
}: {
  group: string;
  page: number;
  turn: (p: number) => void;
  filtersApplied: Record<string, string>;
  reset: () => void;
} & Open &
  RequestInfo) {
  const { data, error, reload } = useLoad<History>('list', { group, page, ...filtersApplied });
  if (!data) return <Wait error={error} reload={reload} />;
  const query = Object.keys(filtersApplied).length > 0;
  const visible = data.trips;
  return (
    <>
      <div className="history-summary" role="status">
        <strong>{data.total} đơn</strong> · {filters[group as keyof typeof filters]}
        {group === 'past' ? ' · Đã qua ngày nhận xe, chưa có xác nhận hoàn thành.' : ''}
      </div>
      <div className="booking-list">
        {visible.length ? (
          visible.map((t) => (
            <article key={t.id} className="card booking-row">
              <Thumb trip={t} />
              <div className="booking-info">
                <h3>{t.vehicle || 'Đang xếp xe'}</h3>
                <div className="code">Mã chuyến {t.code || 'đang cập nhật'}</div>
                {(links?.[t.id] || t.webCode) && (links?.[t.id] || t.webCode) !== t.code && (
                  <div className="code">Mã yêu cầu {links?.[t.id] || t.webCode}</div>
                )}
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
            <h3>Không tìm thấy chuyến phù hợp</h3>
            <button className="btn btn-light" onClick={reset}>
              Xóa tìm kiếm
            </button>
          </section>
        ) : hasRequests && group === 'all' ? (
          <p className="muted small">Yêu cầu đang xử lý được hiển thị phía trên.</p>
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
export function Trips({ open, links, hasRequests }: Open & RequestInfo) {
  const [group, setGroup] = useState('all');
  const [search, setSearch] = useState('');
  const [q, setQuery] = useState('');
  const [from, setFrom] = useState(''),
    [to, setTo] = useState('');
  const [dates, setDates] = useState(false);
  useEffect(() => {
    const timer = window.setTimeout(() => setQuery(search.trim()), 300);
    return () => window.clearTimeout(timer);
  }, [search]);
  const filtersApplied = { ...(q ? { q } : {}), ...(from ? { from } : {}), ...(to ? { to } : {}) };
  function reset() {
    setSearch('');
    setQuery('');
    setFrom('');
    setTo('');
    setPage(0);
  }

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
      <div className="account-filters">
        <label className="trip-search">
          <Search size={16} />
          <input
            type="search"
            aria-label="Tìm chuyến đi"
            value={search}
            maxLength={100}
            placeholder="Tên xe, mã đơn, địa điểm"
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(0);
            }}
          />
        </label>
        <button className="btn btn-light" aria-expanded={dates} onClick={() => setDates(!dates)}>
          <CalendarDays size={16} />
          Ngày nhận{from || to ? ' •' : ''}
        </button>
      </div>
      {dates && (
        <div className="account-dates">
          <label>
            Từ ngày
            <input
              type="date"
              value={from}
              max={to || '9999-12-31'}
              onChange={(e) => {
                setFrom(e.target.value);
                setPage(0);
              }}
            />
          </label>
          <label>
            Đến ngày
            <input
              type="date"
              min={from}
              max="9999-12-31"
              value={to}
              onChange={(e) => {
                setTo(e.target.value);
                setPage(0);
              }}
            />
          </label>
        </div>
      )}
      {(from || to || search) && (
        <div className="account-reset">
          <span>
            {from && 'Từ ' + date(from, true)} {to && 'đến ' + date(to, true)}
          </span>
          <button className="text-link" onClick={reset}>
            Xóa bộ lọc
          </button>
        </div>
      )}
      {from && to && to < from ? (
        <p role="alert">Ngày kết thúc cần bằng hoặc sau ngày bắt đầu.</p>
      ) : q !== search.trim() ? (
        <p role="status">Đang tìm chuyến…</p>
      ) : (
        <Page
          filtersApplied={filtersApplied}
          reset={reset}
          links={links}
          hasRequests={hasRequests}
          key={group + page}
          group={group}
          page={page}
          open={open}
          turn={(p) => {
            setPage(p);
            window.scrollTo(0, 0);
          }}
        />
      )}
    </>
  );
}
