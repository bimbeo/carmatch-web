import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router';
import type { Session } from '@supabase/supabase-js';
import {
  ArrowRight,
  CarFront,
  Coins,
  FileText,
  Gift,
  Home,
  Heart,
  MessageCircle,
  Plus,
  Ticket,
  UserPlus,
  UserRound,
} from 'lucide-react';
import { AIRPORT_PATH } from '@/data/airportTransfer.mjs';
import { SITE_ZALO_URL } from '@/data/siteContact';
import { useSEO } from '@/hooks/useSEO';

import { AccountData, Book, date, Modal, Support, Wait, useLoad, type Dashboard, type Trip } from './common';
import { Logout, Profile, Avatar } from './Member';
import { Referrals } from './Referrals';
import { Feedback } from './Feedback';
import { Highlights, TripDetail, Trips } from './Trips';
import './portal.css';
import { Wallet, Rewards } from './Benefits';
import { Documents, DocumentProgress, documentCheck, type Doc } from './Documents';
import './refinement.css';
import { WebRequests, type RequestList } from './WebRequests';

import { SavedCars, SavedProvider } from './SavedCars';
import { Notices, MemberCard } from './Notices';
import './journey.css';
import './account-next.css';

const pages = {
  favorites: ['Xe yêu thích', Heart, 'Lưu mẫu xe để xem lại và chọn lịch thuê mới.'],
  home: ['Tổng quan', Home, 'Theo dõi chuyến đi và quyền lợi thành viên Car Match.'],
  trips: ['Chuyến đi', CarFront, 'Xem lịch nhận xe, trạng thái xác nhận và lịch sử thuê xe.'],
  docs: ['Giấy tờ', FileText, 'Xem, tải lên hoặc thay thế ảnh giấy tờ của bạn.'],
  offers: ['Ưu đãi', Gift, 'Chọn voucher cho chuyến thuê xe tự lái tiếp theo.'],
  points: ['Điểm thưởng', Coins, 'Theo dõi số dư và các giao dịch điểm của bạn.'],
  referral: ['Giới thiệu bạn bè', UserPlus, 'Mời bạn bè thuê xe và theo dõi từng lượt giới thiệu.'],
  help: ['Đánh giá & hỗ trợ', MessageCircle, 'Car Match luôn muốn lắng nghe trải nghiệm của bạn.'],
  profile: ['Hồ sơ cá nhân', UserRound, 'Cập nhật thông tin liên hệ và quản lý đăng nhập.'],
} as const;
type View = keyof typeof pages;
const headings: Partial<Record<View, string>> = {
  referral: 'Quyền lợi của bạn',
  help: 'Hỗ trợ của bạn',
  profile: 'Cài đặt của bạn',
  points: 'Car Match Rewards',
};
const aliases = new Map<string, View>([
  ['bookings', 'trips'],
  ['documents', 'docs'],
  ['benefits', 'offers'],
  ['invite', 'referral'],
  ['feedback', 'help'],
]);
const groups: [string, View[]][] = [
  ['Tài khoản', ['home', 'trips', 'favorites', 'docs']],
  ['Quyền lợi', ['offers', 'points', 'referral']],
  ['Hỗ trợ', ['help']],
  ['Cài đặt', ['profile']],
];
const quick: [View, string, string][] = [
  ['trips', 'Chuyến đi', 'Lịch sử thuê xe'],
  ['docs', 'Giấy tờ', 'Hồ sơ thuê xe'],
  ['offers', 'Voucher', 'Mã ưu đãi'],
  ['referral', 'Giới thiệu', 'Mời bạn bè'],
];

function Overview({
  data,
  go,
  open,
  userId,
  requests,
}: {
  userId: string;
  requests: ReturnType<typeof useLoad<RequestList>>;
  data: Dashboard;
  go: (v: View) => void;
  open: (t: Trip) => void;
}) {
  const { data: docs } = useLoad<{ documents: Doc[] }>('documents');
  const trip = data.current;
  const bill = data.trips.find((t) => ['refund_due', 'pending_collection'].includes(t.settlement || ''));
  const last = data.trips.find((t) => t.status === 'completed');
  const active = trip && ['running', 'return_due'].includes(trip.status);
  const missing = docs && documentCheck(docs.documents, data.nextPickup || trip?.start).missing;
  function tripAction() {
    if (active)
      return {
        title: 'Trả xe và gia hạn',
        message: 'Lịch trả ' + (trip.vehicle || 'xe') + ' · ' + date(trip.end),
        run: () => open(trip),
      };
    if (trip?.payment === 'proof_submitted')
      return {
        title: 'Theo dõi xác nhận',
        message: 'Car Match đang kiểm tra ảnh chuyển khoản. Bạn chưa cần chuyển thêm.',
        run: () => open(trip),
      };
    if (trip?.status === 'pending_deposit' && trip.payment !== 'paid')
      return {
        title: 'Xem thông tin cọc',
        message: 'Chuyến này đang chờ đặt cọc. Xem chi tiết để liên hệ Car Match.',
        run: () => open(trip),
      };
    if (trip && missing)
      return {
        title: 'Bổ sung giấy tờ',
        message: 'Kiểm tra hồ sơ cho lịch nhận xe ngày ' + date(trip.start, true) + '.',
        run: () => go('docs'),
      };
    if (trip)
      return {
        title: trip.status === 'needs_review' ? 'Theo dõi xác nhận' : 'Hướng dẫn nhận xe',
        message: (trip.vehicle || 'Lịch nhận xe') + ' · ' + date(trip.start),
        run: () => open(trip),
      };
    if (bill)
      return {
        title: bill.settlement === 'refund_due' ? 'Theo dõi hoàn tiền' : 'Xem quyết toán',
        message: 'Kiểm tra số tiền của chuyến ' + (bill.code || bill.vehicle || 'vừa kết thúc') + '.',
        run: () => open(bill),
      };
    if (last)
      return {
        title: last.feedbackKey ? 'Đánh giá và thuê lại' : 'Xem lại chuyến đi',
        message: 'Xem chi tiết chuyến ' + (last.vehicle || 'gần nhất') + ' hoặc chọn lịch thuê mới.',
        run: () => open(last),
      };
    return null;
  }
  return (
    <>
      <WebRequests
        {...requests}
        owner={{ userId, phone: data.phone }}
        all={() => go('trips')}
        header={(item, show, pay) => {
          const action =
            item && (pay || !active)
              ? {
                  title: pay
                    ? 'Tiếp tục đặt cọc'
                    : item.state === 'proof'
                      ? 'Theo dõi xác nhận'
                      : 'Xem yêu cầu',
                  message: pay
                    ? 'Giữ ' +
                      (item.vehicle || 'xe') +
                      ' đến ' +
                      date(new Date(item.expires!).toISOString()) +
                      '.'
                    : item.state === 'proof'
                      ? 'Đã nhận ảnh chuyển khoản. Vui lòng chờ Car Match đối soát.'
                      : 'Theo dõi yêu cầu ' + item.code + ' của bạn.',
                  run: show,
                }
              : tripAction();
          return (
            <section className="hero-card">
              <div className="hero-copy">
                <div className="eyebrow">Car Match · Tài khoản của bạn</div>
                <h1>
                  Xin chào,{' '}
                  {data.name === 'Khách Car Match'
                    ? 'bạn'
                    : data.name.trim().split(/\s+/).slice(-2).join(' ')}
                  !
                </h1>
                <p role="status">
                  {action?.message || 'Theo dõi yêu cầu đặt xe và chuẩn bị cho chuyến đi của bạn.'}
                </p>
                <div className="hero-actions">
                  {action ? (
                    <button className="btn btn-primary" onClick={action.run}>
                      {action.title}
                      <ArrowRight size={14} />
                    </button>
                  ) : (
                    <Book />
                  )}
                  <button className="btn btn-outline" onClick={() => go('trips')}>
                    Lịch sử thuê xe <ArrowRight size={14} />
                  </button>
                </div>
              </div>
              <div aria-hidden="true" className="drive-scene" />
            </section>
          );
        }}
      />
      <div className="stats-grid">
        <button className="card stat-card" onClick={() => go('trips')}>
          <span className="stat-icon">
            <CarFront size={19} />
          </span>
          <span>
            <strong className="stat-value">{String(data.total).padStart(2, '0')}</strong>
            <span className="stat-label">Đơn đặt xe</span>
          </span>
        </button>
        <button className="card stat-card" onClick={() => go('points')}>
          <span className="stat-icon green">
            <Coins size={19} />
          </span>
          <span>
            <strong className="stat-value">{data.points ?? '—'}</strong>
            <span className="stat-label">
              {data.pointsError
                ? 'Xem điểm thưởng'
                : data.points == null
                  ? 'Điểm chưa kích hoạt'
                  : 'Điểm thưởng'}
            </span>
          </span>
        </button>
        <button className="card stat-card" onClick={() => go('offers')}>
          <span className="stat-icon amber">
            <Ticket size={19} />
          </span>
          <span>
            <strong className="stat-value">
              {data.vouchers == null ? '—' : String(data.vouchers).padStart(2, '0')}
            </strong>
            <span className="stat-label">{data.vouchers == null ? 'Xem ví ưu đãi' : 'Voucher khả dụng'}</span>
          </span>
        </button>
      </div>
      <div className="dashboard-grid">
        <Highlights data={data} open={open} all={() => go('trips')} />
        <div className="right-stack">
          <MemberCard data={data} go={go} />
          <DocumentProgress open={() => go('docs')} />
          <section className="card card-pad">
            <div className="section-title">
              <div>
                <h2>Truy cập nhanh</h2>
              </div>
            </div>
            <div className="quick-grid">
              {quick.map(([key, label, desc]) => {
                const Icon = pages[key][1];
                return (
                  <button className="quick-action" key={key} onClick={() => go(key)}>
                    <span className="stat-icon">
                      <Icon size={16} />
                    </span>
                    <span>
                      <strong>{label}</strong>
                      <small>{desc}</small>
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        </div>
      </div>
    </>
  );
}

function Account({ session }: { session: Session }) {
  const [params, setParams] = useSearchParams();
  const requested = params.get('tab') || params.get('classic') || 'home';
  useEffect(() => {
    if (params.has('classic')) setParams({ tab: aliases.get(requested) ?? requested }, { replace: true });
  }, [params, requested, setParams]);
  const tab = aliases.get(requested) ?? requested;
  const view: View = Object.prototype.hasOwnProperty.call(pages, tab) ? (tab as View) : 'home';
  const [more, showMore] = useState(false);
  const [detail, open] = useState<Trip | null>(null);
  useEffect(() => {
    open(null);
    showMore(false);
    window.scrollTo(0, 0);
  }, [view]);
  const { data: account, error, reload } = useLoad<Dashboard>('dashboard');
  const requests = useLoad<RequestList>('requests');
  const displayName = session.user.user_metadata?.portal_name;
  const data =
    account && typeof displayName === 'string' && displayName.trim()
      ? { ...account, name: displayName.trim() }
      : account;
  const user = session.user;
  if (!data)
    return (
      <main className="login-shell">
        <Wait error={error} reload={reload} />
        {error && (
          <>
            <Support />
            <Logout />
          </>
        )}
      </main>
    );
  function go(next: View) {
    const invite = params.get('invite');
    setParams(
      next === 'home'
        ? {}
        : { tab: next, ...(invite && (next === 'profile' || next === 'referral') ? { invite } : {}) },
    );
    showMore(false);
    open(null);
  }
  const [title, , description] = pages[view];
  const avatar = <Avatar user={user} name={data.name} />;
  const menu = groups.map(([name, keys], index) => (
    <div key={name}>
      {index > 0 && <div className="side-divider" />}
      <div className="side-label">{name}</div>
      {keys.map((key) => {
        const [label, Item] = pages[key];
        return (
          <button
            key={key}
            className={'nav-item ' + (key === view ? 'active' : '')}
            onClick={() => go(key)}
            aria-current={key === view ? 'page' : undefined}
          >
            <Item />
            {label}
          </button>
        );
      })}
    </div>
  ));
  const mobile: View[] = ['home', 'trips', 'docs', 'offers'];
  return (
    <>
      <header className="site-header">
        <div className="header-inner">
          <a href="/" className="brand" aria-label="Trang chủ Car Match">
            <img className="account-logo" src="/brand/carmatch-lockup-navy.png" alt="Car Match" />
          </a>
          <nav className="site-nav">
            <a href="/xe">Thuê xe tự lái</a>
            <a href={AIRPORT_PATH}>Xe sân bay</a>
            <a href="/di-dau">Đi đâu</a>
            <a href="/lap-ke-hoach-chuyen-di">Lập chuyến đi</a>
            <a href="/thue-xe-thang">Thuê xe tháng</a>
            <a href="/blog">Blog</a>
          </nav>
          <div className="header-actions">
            <a className="header-support" href={SITE_ZALO_URL}>
              <MessageCircle size={15} />
              Hỗ trợ Zalo
            </a>
            <Notices data={data} requests={requests.data} userId={user.id} go={go} open={open} />
            <button className="avatar-mini" aria-label="Mở hồ sơ" onClick={() => go('profile')}>
              {avatar}
            </button>
            <a href="/xe" className="btn btn-primary">
              Đặt xe trực tiếp
            </a>
          </div>
        </div>
      </header>
      <div className="layout">
        <aside className="sidebar">
          <button className="profile-mini" onClick={() => go('profile')} aria-label="Xem thông tin cá nhân">
            <span className="profile-avatar">{avatar}</span>
            <div>
              <strong>{data.name}</strong>
              <small>
                {data.phone ? data.phone.slice(0, 2) + '•• ••• ' + data.phone.slice(-3) : 'Đã liên kết hồ sơ'}
              </small>
            </div>
          </button>
          <nav aria-label="Tài khoản">{menu}</nav>
          <div className="side-help">
            <Support />
          </div>
        </aside>
        <main className="main">
          {view !== 'home' && (
            <div className="page-head">
              <div>
                {headings[view] && <div className="eyebrow">{headings[view]}</div>}
                <h1>{view === 'docs' ? 'Giấy tờ của tôi' : view === 'offers' ? 'Ví ưu đãi' : title}</h1>
                <p>{description}</p>
              </div>
              {view === 'trips' && (
                <span className="desktop-page-action">
                  <Book />
                </span>
              )}
              {view === 'profile' && params.has('invite') && (
                <button className="text-link" onClick={() => go('referral')}>
                  Trở lại lời mời <ArrowRight size={14} />
                </button>
              )}
              {view === 'offers' && (
                <button className="text-link" onClick={() => go('points')}>
                  <Coins size={15} /> Xem điểm thưởng <ArrowRight size={14} />
                </button>
              )}
              {view === 'points' && (
                <button className="text-link" onClick={() => go('offers')}>
                  <Ticket size={15} /> Ví ưu đãi <ArrowRight size={14} />
                </button>
              )}
            </div>
          )}
          {view === 'home' ? (
            <Overview {...{ data, go, open, requests }} userId={user.id} />
          ) : view === 'trips' ? (
            <>
              <WebRequests {...requests} owner={{ userId: user.id, phone: data.phone }} />
              <Trips open={open} links={requests.data?.links} hasRequests={!!requests.data?.items.length} />
              <button className="btn btn-light" onClick={() => go('help')}>
                Đánh giá chuyến đi
              </button>
            </>
          ) : view === 'favorites' ? (
            <SavedCars />
          ) : view === 'docs' ? (
            <Documents phone={data.phone} userId={user.id} pickup={data.nextPickup} />
          ) : view === 'offers' ? (
            <Wallet />
          ) : view === 'points' ? (
            <Rewards phone={data.phone} wallet={() => go('offers')} />
          ) : view === 'profile' ? (
            <Profile {...{ data, user }} />
          ) : view === 'referral' ? (
            <Referrals phone={data.phone} wallet={() => go('offers')} />
          ) : (
            <Feedback
              key={params.get('trip')}
              target={params.get('trip')}
              clear={() => go('help')}
              account={data}
            />
          )}
          <footer className="footer-note">Car Match · Xe của bạn — khi bạn cần.</footer>
        </main>
      </div>
      <nav className="mobile-nav" aria-label="Tài khoản trên điện thoại">
        {mobile.map((key) => {
          const [label, Item] = pages[key];
          return (
            <button
              key={key}
              onClick={() => go(key)}
              className={key === view ? 'active' : ''}
              aria-current={key === view ? 'page' : undefined}
            >
              <Item />
              {label}
            </button>
          );
        })}
        <button
          className={!mobile.includes(view) ? 'active' : ''}
          aria-haspopup="dialog"
          aria-expanded={more}
          onClick={() => showMore(true)}
        >
          <Plus />
          Thêm
        </button>
      </nav>
      {more && (
        <Modal title="Tài khoản" close={() => showMore(false)}>
          <nav aria-label="Các mục khác">{menu}</nav>
          <Support />
          <Logout />
        </Modal>
      )}
      {detail && (
        <TripDetail
          trip={detail}
          userId={user.id}
          close={() => open(null)}
          feedback={(key) => {
            open(null);
            setParams({ tab: 'help', trip: key });
          }}
        />
      )}
    </>
  );
}

export default function Portal({ session }: { session: Session }) {
  useSEO({
    title: 'Tài khoản của tôi',
    description: 'Theo dõi chuyến đi và quản lý hồ sơ Car Match.',
    canonical: 'https://www.carmatch.vn/tai-khoan',
    noIndex: true,
  });
  return (
    <div className="cm-portal">
      <AccountData key={session.user.id} userId={session.user.id}>
        <SavedProvider userId={session.user.id} initial={session.user.user_metadata?.portal_favorites}>
          <Account session={session} />
        </SavedProvider>
      </AccountData>
    </div>
  );
}
