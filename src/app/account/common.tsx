import { useEffect, useRef, useState, type ReactNode } from 'react';
import { CarFront, MessageCircle, ArrowRight, X } from 'lucide-react';
import { SITE_ZALO_URL } from '@/data/siteContact';
import { supabase } from '@/lib/supabase';

export type Trip = {
  feedbackKey?: string;
  id: string;
  code: string | null;
  vehicle: string | null;
  status: string;
  image?: string;
  start?: string;
  end?: string;
  pickup?: string;
  dropoff?: string;
  daily?: number;
  estimate?: number;
  rental?: number;
  deposit?: number;
  insurance?: number;
  delivery?: number;
  adjustment?: number;
  balance?: number;
  settlement?: string;
  payment?: string;
};
export type History = { trips: Trip[]; total: number; pageSize: number };
export type Dashboard = History & {
  name: string;
  version: string;
  phone?: string;
  verified: boolean;
  points: number | null;
  pointsError?: boolean;
  vouchers?: number | null;
  current?: Trip;
  unlinked?: boolean;
  pending?: boolean;
};

async function request<T>(action: string, params: Record<string, string>, signal: AbortSignal): Promise<T> {
  const {
    data: { session },
  } = await supabase.auth.getSession();
  if (!session) throw Error('Phiên đăng nhập đã hết hạn.');
  const query = new URLSearchParams({ ...params, account07: action });
  const response = await fetch('/api/customer-discount?' + query, {
    signal,
    cache: 'no-store',
    headers: { Authorization: 'Bearer ' + session.access_token },
  });
  if (!response.ok)
    throw Error(
      response.status === 403
        ? 'Chưa xác minh được quyền truy cập hồ sơ. Vui lòng liên hệ Car Match.'
        : response.status === 401
          ? 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.'
          : 'Chưa thể xử lý yêu cầu. Vui lòng thử lại.',
    );
  return response.json();
}
export function useLoad<T>(action: string, params: Record<string, unknown> = {}) {
  const [result, setResult] = useState<{ data?: T; error?: string }>({});
  const [attempt, retry] = useState(0);
  const key = JSON.stringify(params);
  useEffect(() => {
    const controller = new AbortController();
    setResult({});
    request<T>(action, JSON.parse(key), controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) setResult({ data });
      })
      .catch((err) => {
        if (!controller.signal.aborted)
          setResult({
            error: err instanceof TypeError ? 'Không thể kết nối. Vui lòng thử lại.' : err.message,
          });
      });
    return () => controller.abort();
  }, [action, key, attempt]);
  return { ...result, reload: () => retry((n) => n + 1) };
}
export function Wait({ error, reload }: { error?: string; reload?: () => void }) {
  return (
    <section className="card empty-state" role="status">
      <p>{error || 'Đang tải thông tin…'}</p>
      {error && (
        <div className="actions">
          <button className="btn btn-primary" onClick={reload}>
            Thử lại
          </button>
          <Support />
        </div>
      )}
    </section>
  );
}
export function Brand() {
  return (
    <a className="brand" href="/">
      <span className="brand-mark">
        <CarFront strokeWidth={1.5} />
      </span>
      CAR MATCH
    </a>
  );
}
export function Support() {
  return (
    <a href={SITE_ZALO_URL} className="text-link" target="_blank" rel="noopener noreferrer">
      Hỗ trợ qua Zalo <ArrowRight size={14} />
    </a>
  );
}
export function Help() {
  return (
    <aside className="support-card">
      <span className="support-icon">
        <MessageCircle size={17} />
      </span>
      <div>
        <h3>Car Match luôn sẵn sàng hỗ trợ</h3>
        <p>Cần xe gấp hay cần thay đổi lịch nhận xe? Nhắn cho đội ngũ Car Match.</p>
        <Support />
      </div>
    </aside>
  );
}
export function Book({ again = false }: { again?: boolean }) {
  return (
    <a className="btn btn-primary" href="/xe">
      <CarFront size={16} />
      {again ? 'Thuê lại' : 'Đặt xe ngay'}
    </a>
  );
}
export function Modal({
  title,
  close,
  children,
  busy = false,
}: {
  title: string;
  close: () => void;
  children: ReactNode;
  busy?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog
      className="modal"
      ref={ref}
      aria-label={title}
      onCancel={(event) => {
        event.preventDefault();
        if (!busy) close();
      }}
      onClick={(e) => {
        if (!busy && e.target === ref.current) close();
      }}
    >
      <div>
        <header className="modal-head">
          <h2>{title}</h2>
          <button className="icon-btn" aria-label="Đóng" disabled={busy} onClick={close}>
            <X size={18} />
          </button>
        </header>
        <div className="modal-body">{children}</div>
      </div>
    </dialog>
  );
}
export function date(value?: string, onlyDay = false) {
  if (!value) return 'Chưa cập nhật';
  const time = value.length > 10 && !onlyDay;
  return new Date(value).toLocaleString('vi-VN', {
    timeZone: 'Asia/Ho_Chi_Minh',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    ...(time ? { hour: '2-digit', minute: '2-digit' } : {}),
  });
}
export function initials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(-2)
    .map((n) => n[0])
    .join('')
    .toUpperCase();
}
