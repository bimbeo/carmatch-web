import { useState } from 'react';
import type { User } from '@supabase/supabase-js';
import { LogOut, ArrowRight, CarFront } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { date, initials, Help, Modal, Support, type Dashboard } from './common';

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

export function Avatar({
  name,
  user,
  mode = user.user_metadata?.portal_avatar ?? 'google',
}: {
  name: string;
  user: User;
  mode?: string;
}) {
  const url = user.identities?.find((i) => i.provider === 'google')?.identity_data?.avatar_url;
  if (mode === 'car') return <CarFront size={20} aria-label="Xe" />;
  return mode === 'google' &&
    typeof url === 'string' &&
    /^https:\/\/lh\d+\.googleusercontent\.com\//.test(url) ? (
    <img src={url} alt="" referrerPolicy="no-referrer" />
  ) : (
    initials(name)
  );
}

export function Profile({ data, user }: { data: Dashboard; user: User }) {
  const linked =
    user.app_metadata.provider === 'google' || user.identities?.some((i) => i.provider === 'google');
  const hasGooglePhoto = user.identities?.some((i) => i.provider === 'google' && i.identity_data?.avatar_url);
  const [name, setName] = useState(data.name);
  const [avatar, setAvatar] = useState(
    user.user_metadata?.portal_avatar || (hasGooglePhoto ? 'google' : 'letters'),
  );
  const [email, setEmail] = useState(user.email || '');
  const [status, notify] = useState('');
  const [busy, wait] = useState(false);
  const [dialog, show] = useState<'phone' | 'google' | null>(null);
  const verified =
    !!data.verified ||
    !!(user.phone_confirmed_at && user.phone && user.phone.replace(/^\+?84/, '0') === data.phone);
  return (
    <div className="profile-grid">
      <div className="right-stack">
        <form
          className="card card-pad stack"
          onSubmit={async (e) => {
            e.preventDefault();
            if (!name.trim()) return notify('Vui lòng nhập họ tên.');
            if (busy) return;
            wait(true);
            notify('');
            try {
              const changeEmail = !linked && email.trim() !== user.email;
              const { error } = await supabase.auth.updateUser({
                data: { portal_avatar: avatar, portal_name: name.trim() },
                ...(changeEmail ? { email: email.trim() } : {}),
              });
              if (error) throw error;
              notify(
                changeEmail ? 'Hãy mở email xác nhận để hoàn tất thay đổi địa chỉ.' : 'Đã lưu thay đổi.',
              );
            } catch {
              notify('Chưa thể lưu hồ sơ. Vui lòng thử lại.');
            } finally {
              wait(false);
            }
          }}
        >
          <div className="profile-mini">
            <span className="profile-avatar">
              <Avatar user={user} name={name.trim() || data.name} mode={avatar} />
            </span>
            <div>
              <strong>{name.trim() || data.name}</strong>
              <small>Tham gia ngày {date(user.created_at, true)}</small>
            </div>
          </div>
          <label className="field">
            Ảnh đại diện
            <select value={avatar} onChange={(e) => setAvatar(e.target.value)}>
              <option value="letters">Chữ cái tên bạn</option>
              <option value="car">Biểu tượng xe</option>
              {hasGooglePhoto && <option value="google">Ảnh Google</option>}
            </select>
          </label>
          <label className="field">
            Họ và tên
            <input
              required
              maxLength={100}
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </label>
          <label className="field">
            Email đăng nhập
            <input
              required
              type="email"
              autoComplete="email"
              readOnly={linked}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            {linked && <small>Email do Google quản lý.</small>}
          </label>
          {status && <p role="status">{status}</p>}
          <button className="btn btn-primary" disabled={busy}>
            {busy ? 'Đang lưu…' : 'Lưu thay đổi'}
          </button>
        </form>
        <section className="card card-pad stack">
          <h2>Số điện thoại</h2>
          <p>
            {data.phone || 'Chưa liên kết'}
            {verified ? ' · Đã xác minh' : ''}
          </p>
          <button className="btn btn-light" onClick={() => show('phone')}>
            Đổi số điện thoại
          </button>
        </section>
      </div>
      <div className="right-stack">
        <section className="card card-pad stack">
          <h2>Phương thức đăng nhập</h2>
          {user.phone_confirmed_at && <p>Điện thoại · OTP</p>}
          {linked ? (
            <p>Google · Đã liên kết</p>
          ) : (
            <button className="google-btn profile-google" onClick={() => show('google')}>
              <b>G</b>Liên kết Google
            </button>
          )}
          <a href="/chinh-sach" className="text-link">
            Chính sách quyền riêng tư <ArrowRight size={14} />
          </a>
        </section>
        <Help />
        <Logout />
      </div>
      {dialog && (
        <Modal title={dialog === 'phone' ? 'Đổi số điện thoại' : 'Liên kết Google'} close={() => show(null)}>
          <div className="stack">
            <p>
              {dialog === 'phone'
                ? 'Để bảo vệ lịch sử thuê xe và điểm thưởng, hãy liên hệ Car Match để xác minh số điện thoại mới.'
                : 'Vui lòng liên hệ Car Match để xác minh tài khoản trước khi liên kết Google.'}
            </p>
            <Support />
          </div>
        </Modal>
      )}
    </div>
  );
}
