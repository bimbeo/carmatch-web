import { useState } from 'react';
import type { User } from '@supabase/supabase-js';
import { LogOut, CarFront, Copy } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { date, initials, Help, Wait, useLoad, type Dashboard } from './common';

export function Logout() {
  const [notice, show] = useState('');
  return (
    <>
      <button
        className="btn btn-light btn-wide"
        onClick={async () => {
          try {
            const { error } = await supabase.auth.signOut({ scope: 'local' });
            if (error) throw error;
          } catch {
            show('Chưa thể đăng xuất. Vui lòng thử lại.');
          }
        }}
      >
        <LogOut size={16} />
        Đăng xuất
      </button>
      {notice && <p role="alert">{notice}</p>}
    </>
  );
}
export function Avatar({ name, user }: { name: string; user: User }) {
  const url = user.identities?.find((i) => i.provider === 'google')?.identity_data?.avatar_url;
  return typeof url === 'string' && /^https:\/\/lh\d+\.googleusercontent\.com\//.test(url) ? (
    <img src={url} alt="" referrerPolicy="no-referrer" />
  ) : (
    initials(name)
  );
}
export function Profile({ data, user }: { data: Dashboard; user: User }) {
  return (
    <div className="profile-grid">
      <section className="card card-pad">
        <div className="profile-mini">
          <span className="profile-avatar">
            <Avatar user={user} name={data.name} />
          </span>
          <div>
            <strong>{data.name}</strong>
            <p>Tham gia ngày {date(user.created_at, true)}</p>
          </div>
        </div>
        <div className="activity-row">
          <div>
            <strong>Email đăng nhập Google</strong>
            <p>{user.email}</p>
          </div>
        </div>
        <div className="activity-row">
          <div>
            <strong>Số điện thoại liên hệ</strong>
            <p>{data.phone}</p>
          </div>
        </div>
        <a className="btn btn-light btn-wide" href="/tai-khoan?classic=bookings">
          Quản lý số điện thoại
        </a>
      </section>
      <div className="right-stack">
        <Help />
        <Logout />
      </div>
    </div>
  );
}
type RefData = {
  code: string | null;
  history: { id: string; created_at: string; status: string; reward_value: number }[];
};
export function Referrals() {
  const { data, error, reload } = useLoad<RefData>('referrals');
  const [status, set] = useState('');
  if (!data) return <Wait {...{ error, reload }} />;
  return (
    <div className="right-stack">
      <section className="card card-pad">
        <div className="section-title">
          <h2>Mã giới thiệu của bạn</h2>
        </div>
        {data.code ? (
          <div className="coupon-code">
            <code>{data.code}</code>
            <button
              className="text-link"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(data.code!);
                  set('Đã sao chép');
                } catch {
                  set('Hãy chọn và sao chép mã thủ công.');
                }
              }}
            >
              <Copy size={15} />
              Sao chép
            </button>
          </div>
        ) : (
          <p>Chưa có mã giới thiệu.</p>
        )}
        <p role="status">{status}</p>
      </section>
      <section className="card card-pad">
        <h2>Thưởng giới thiệu gần đây</h2>
        {!data.history.length && <p>Chưa có giao dịch thưởng.</p>}
        {data.history.map((r) => (
          <div className="activity-row" key={r.id}>
            <div>
              <strong>{Number(r.reward_value).toLocaleString('vi-VN')}đ</strong>
              <p>
                {date(r.created_at, true)} ·{' '}
                {r.status === 'paid'
                  ? 'Đã ghi nhận'
                  : r.status === 'pending'
                    ? 'Đang chờ duyệt'
                    : 'Xem chi tiết trong ưu đãi'}
              </p>
            </div>
          </div>
        ))}
        <a className="btn btn-light" href="/tai-khoan?classic=benefits">
          Quản lý ưu đãi giới thiệu
        </a>
      </section>
    </div>
  );
}
export function Feedback() {
  return (
    <div className="right-stack">
      <section className="card card-pad">
        <div className="section-title">
          <h2>Đánh giá chuyến đi</h2>
        </div>
        <p>
          Chọn chuyến đã kết thúc trong lịch sử thuê xe để gửi đánh giá. Nhận xét đã duyệt có thể hiển thị
          trên website.
        </p>
        <a className="btn btn-primary" href="/tai-khoan?classic=bookings">
          <CarFront size={16} />
          Chọn chuyến để đánh giá
        </a>
      </section>
      <Help />
    </div>
  );
}
