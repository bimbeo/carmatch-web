import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router';
import type { Session } from '@supabase/supabase-js';
import {
  ArrowRight,
  CarFront,
  ChevronRight,
  Coins,
  FileText,
  Gift,
  Home,
  MessageCircle,
  Plus,
  Ticket,
  UserPlus,
  UserRound,
} from 'lucide-react';
import { AIRPORT_PATH } from '@/data/airportTransfer.mjs';
import { SITE_ZALO_URL } from '@/data/siteContact';
import { useSEO } from '@/hooks/useSEO';
import { supabase } from '@/lib/supabase';
import { Help, Book, Modal, Support, Wait, useLoad, type Dashboard, type Trip } from './common';
import { Logout, Profile, Avatar, Referrals, Feedback } from './Member';
import { Highlights, TripDetail, Trips } from './Trips';
import './portal.css';
import { Wallet, Rewards } from './Benefits';
import { Documents, DocumentProgress } from './Documents';

const pages = {
  home: ['Tổng quan', Home, 'Theo dõi chuyến đi và quyền lợi thành viên Car Match.'],
  trips: ['Chuyến đi', CarFront, 'Xem lịch nhận xe, trạng thái xác nhận và lịch sử thuê xe.'],
  docs: ['Giấy tờ', FileText, 'Chỉ bổ sung giấy tờ khi cần xác minh cho chuyến thuê.'],
  offers: ['Ưu đãi', Gift, 'Chọn voucher cho chuyến thuê xe tự lái tiếp theo.'],
  points: ['Điểm thưởng', Coins, 'Theo dõi số dư và các giao dịch điểm của bạn.'],
  referral: ['Giới thiệu bạn bè', UserPlus, 'Mời bạn bè thuê xe và theo dõi từng lượt giới thiệu.'],
  help: ['Đánh giá & hỗ trợ', MessageCircle, 'Car Match luôn muốn lắng nghe trải nghiệm của bạn.'],
  profile: ['Hồ sơ cá nhân', UserRound, 'Cập nhật thông tin liên hệ và quản lý đăng nhập.'],
} as const;
type View = keyof typeof pages;
const aliases = new Map<string, View>([
  ['bookings', 'trips'],
  ['documents', 'docs'],
  ['benefits', 'offers'],
  ['invite', 'referral'],
  ['feedback', 'help'],
]);
const groups: [string, View[]][] = [
  ['Tài khoản', ['home', 'trips', 'docs']],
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

function Overview({ data, go, open }: { data: Dashboard; go: (v: View) => void; open: (t: Trip) => void }) {
  return (
    <>
      <section className="hero-card">
        <div className="hero-copy">
          <div className="eyebrow">Tài khoản khách hàng Car Match</div>
          <h2>
            {data.total
              ? 'Chào ' +
                (data.name === 'Khách Car Match' ? 'bạn' : data.name) +
                ', sẵn sàng cho chuyến đi tiếp theo?'
              : 'Không cần sở hữu xe — vẫn luôn có xe dùng.'}
          </h2>
          <p role="status">
            {data.current?.status === 'pending_deposit'
              ? 'Chuyến đi đang chờ đặt cọc. Xem chi tiết hoặc nhắn Car Match để được hỗ trợ.'
              : data.current?.status === 'return_due'
                ? 'Sắp đến giờ trả xe. Hãy kiểm tra lại thời gian và điểm trả xe.'
                : data.current?.status === 'pickup_due'
                  ? 'Sắp đến giờ nhận xe. Hãy kiểm tra lại lịch hẹn và điểm nhận xe.'
                  : 'Quản lý chuyến thuê, hồ sơ và quyền lợi thành viên tại một nơi.'}
          </p>
          <div className="hero-actions">
            <Book />
            <button className="btn btn-outline" onClick={() => go('trips')}>
              Xem chuyến đi <ArrowRight size={14} />
            </button>
          </div>
        </div>
        <div aria-hidden="true" className="drive-scene" />
      </section>
      <div className="stats-grid">
        <button className="card stat-card" onClick={() => go('trips')}>
          <span className="stat-icon">
            <CarFront size={19} />
          </span>
          <span>
            <strong className="stat-value">{String(data.total).padStart(2, '0')}</strong>
            <span className="stat-label">Chuyến đã đặt</span>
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
          <section className="card member-card">
            <div className="member-head">
              <div className="eyebrow">Car Match Rewards</div>
              <span className="badge badge-navy">Thành viên</span>
            </div>
            <div className="member-balance">
              {data.points != null ? (
                <>
                  <strong>{data.points}</strong>
                  <span>điểm</span>
                </>
              ) : (
                <p>{data.pointsError ? 'Chưa tải được điểm thưởng' : 'Điểm thưởng chưa kích hoạt'}</p>
              )}
            </div>
            <div className="member-bottom">
              Quyền lợi thành viên
              <button className="text-link" onClick={() => go('points')}>
                Xem điểm thưởng <ArrowRight size={13} />
              </button>
            </div>
          </section>
          <section className="card card-pad">
            <div className="section-title">
              <div>
                <h2>Truy cập nhanh</h2>
                <p>Các tiện ích dành cho bạn</p>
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
          <DocumentProgress open={() => go('docs')} />
          <Help />
        </div>
      </div>
    </>
  );
}

function Account({ session }: { session: Session }) {
  const [params, setParams] = useSearchParams();
  const requested = params.get('tab') || 'home';
  const tab = aliases.get(requested) ?? requested;
  const view: View = Object.prototype.hasOwnProperty.call(pages, tab) ? (tab as View) : 'home';
  const [more, showMore] = useState(false);
  const [detail, open] = useState<Trip | null>(null);
  useEffect(() => {
    open(null);
    showMore(false);
    window.scrollTo(0, 0);
  }, [view]);
  const { data, error, reload } = useLoad<Dashboard>('dashboard');
  const user = session.user;
  if (!data)
    return (
      <main className="login-shell">
        <Wait error={error} reload={reload} />
        {error && (
          <>
            <a href="/tai-khoan?classic=bookings">Về trang tài khoản hiện tại</a>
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
            <span className="help-icon">
              <MessageCircle size={16} />
            </span>
            <strong>Car Match luôn sẵn sàng hỗ trợ</strong>
            <p>Cần xe gấp hoặc cần thay đổi chuyến đi?</p>
            <Support />
          </div>
        </aside>
        <main className="main">
          <div className="topline">
            <div className="crumb">
              <button onClick={() => go('home')}>Tài khoản</button>
              <ChevronRight size={13} />
              <strong>{title}</strong>
            </div>
            <button className="scenario-note" onClick={() => go('profile')}>
              {data.verified ? 'Đã xác minh SĐT' : 'Xem hồ sơ'}
            </button>
          </div>
          <div className="page-head">
            <div>
              <div className="eyebrow">
                {view === 'points'
                  ? 'Car Match Rewards'
                  : groups.find(([, keys]) => keys.includes(view))?.[0] + ' của bạn'}
              </div>
              <h1>{view === 'docs' ? 'Giấy tờ của tôi' : view === 'offers' ? 'Ví ưu đãi' : title}</h1>
              <p>{description}</p>
            </div>
            {view === 'trips' && <Book />}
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
          {view === 'home' ? (
            <Overview {...{ data, go, open }} />
          ) : view === 'trips' ? (
            <>
              <Trips open={open} />
              <a className="btn btn-light" href="/tai-khoan?classic=bookings">
                Yêu cầu đặt xe, thanh toán và đánh giá
              </a>
            </>
          ) : view === 'docs' ? (
            <Documents />
          ) : view === 'offers' ? (
            <Wallet />
          ) : view === 'points' ? (
            <>
              <Rewards wallet={() => go('offers')} />
              <a className="btn btn-light" href="/tai-khoan?classic=points">
                Đổi điểm và xem mã đã đổi
              </a>
            </>
          ) : view === 'profile' ? (
            <Profile {...{ data, user }} />
          ) : view === 'referral' ? (
            <Referrals />
          ) : (
            <Feedback />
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
      <Account key={session.user.id} session={session} />
    </div>
  );
}
