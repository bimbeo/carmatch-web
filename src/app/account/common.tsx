import {
  createContext,
  useContext,
  useSyncExternalStore,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { CarFront, MessageCircle, ArrowRight, X } from 'lucide-react';
import { SITE_ZALO_URL } from '@/data/siteContact';
import { supabase } from '@/lib/supabase';

export type Trip = {
  feedbackKey?: string;
  id: string;
  code: string | null;
  webCode?: string;
  vehicle: string | null;
  status: string;
  past?: boolean;
  vehicleId?: string | null;
  image?: string | null;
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
  nextPickup?: string;
  member?: { tier:string; discount:number } | null;
  name: string;
  walletPage?: unknown;
  rewardPage?: unknown;
  phone?: string;
  verified: boolean;
  points: number | null;
  pointsError?: boolean;
  vouchers?: number | null;
  current?: Trip;
  unlinked?: boolean;
  pending?: boolean;
};

class AccessError extends Error {}
export async function request<T>(
  action: string,
  params: Record<string, string>,
  signal: AbortSignal,
  userId: string,
): Promise<T> {
  const {
    data: { session },
  } = await supabase.auth.getSession();
  if (!session || session.user.id !== userId) throw new AccessError('Phiên đăng nhập đã hết hạn.');
  const query = new URLSearchParams({ ...params, account07: action });
  const response = await fetch('/api/customer-discount?' + query, {
    signal,
    cache: 'no-store',
    headers: { Authorization: 'Bearer ' + session.access_token },
  });
  if (!response.ok)
    throw new (response.status === 401 || response.status === 403 ? AccessError : Error)(
      response.status === 403
        ? 'Chưa xác minh được quyền truy cập hồ sơ. Vui lòng liên hệ Car Match.'
        : response.status === 401
          ? 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.'
          : 'Chưa thể xử lý yêu cầu. Vui lòng thử lại.',
    );
  return response.json();
}
type Result = { data?: unknown; error?: string; time?: number };
const idle: Result = {};
const cacheKey = (action: string, params: Record<string, unknown> = {}) => JSON.stringify([action, params]);

// Lifetime is limited to one mounted, authenticated account. No files or
// preview URLs enter this store, including when a tab is prefetched.
function makeStore(userId: string) {
  const results = new Map<string, Result>();
  const pending = new Map<string, AbortController>();
  const listeners = new Set<() => void>();
  const emit = () => listeners.forEach((fn) => fn());
  function write(key: string, data: unknown) {
    results.set(key, { data, time: Date.now() });
    if (results.size > 40) {
      const oldest = [...results.keys()].find((entry) => entry !== cacheKey('dashboard') && entry !== key);
      if (oldest) results.delete(oldest);
    }
  }
  function load(key: string, force = false, retain = false) {
    // A saved review can appear under both a trip ID and a paged list.
    if (force && JSON.parse(key)[0] === 'feedback') {
      for (const other of new Set([...results.keys(), ...pending.keys()])) {
        if (other === key || JSON.parse(other)[0] !== 'feedback') continue;
        pending.get(other)?.abort();
        pending.delete(other);
        results.delete(other);
      }
    }
    if (force && JSON.parse(key)[0] === 'journey') load(cacheKey('changes'), true, true);
    const old = results.get(key);
    if (!force && (pending.has(key) || (old?.time && Date.now() - old.time < 60000))) return;
    pending.get(key)?.abort();
    const controller = new AbortController();
    pending.set(key, controller);
    if (old?.error || (force && !retain && key !== cacheKey('requests'))) {
      results.delete(key);
      emit();
    }
    const [action, params] = JSON.parse(key);
    request<unknown>(action, params, controller.signal, userId)
      .then((data) => {
        if (controller.signal.aborted) return;
        if (action === 'requests' && old?.data) {
          // Refresh CRM rows when a web request becomes a trip while this tab is open.
          const previous = (old.data as { links?: Record<string,string> }).links;
          const links = (data as { links?: Record<string,string> }).links;
          if (links && Object.keys(links).some((id) => previous?.[id] !== links[id])) {
            load(cacheKey('dashboard'), true, true);
            for (const other of results.keys()) {
              if (JSON.parse(other)[0] === 'list') load(other, true, true);
            }
          }
        }
        if (action === 'dashboard') {
          const d = data as Dashboard;
          if (d.trips.length === Math.min(d.total, d.pageSize))
            write(cacheKey('list', { group: 'all', page: 0 }), {
              trips: d.trips,
              total: d.total,
              pageSize: d.pageSize,
            });
          if (d.walletPage) write(cacheKey('wallet'), d.walletPage);
          if (d.rewardPage) write(cacheKey('rewards', { page: 0 }), d.rewardPage);
        }
        write(key, data);
      })
      .catch((err) => {
        if (controller.signal.aborted) return;
        if (err instanceof AccessError) {
          pending.forEach((other) => {
            if (other !== controller) other.abort();
          });
          pending.clear();
          pending.set(key, controller);
          results.clear();
          results.set(cacheKey('dashboard'), { error: err.message });
        }
        results.set(key, {
          error: err instanceof TypeError ? 'Không thể kết nối. Vui lòng thử lại.' : err.message,
        });
      })
      .finally(() => {
        if (pending.get(key) === controller) {
          pending.delete(key);
          emit();
        }
      });
  }
  return {
    load,
    get: (key: string) => results.get(key) ?? idle,
    subscribe: (listener: () => void) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    refreshBenefits() {
      for (const [key, controller] of pending) {
        if (['wallet', 'referrals', 'rewards'].includes(JSON.parse(key)[0])) {
          controller.abort();
          pending.delete(key);
        }
      }
      for (const key of results.keys()) {
        if (JSON.parse(key)[0] === 'rewards' && JSON.parse(key)[1].page !== 0) results.delete(key);
      }
      for (const key of [
        cacheKey('dashboard'),
        cacheKey('referrals'),
        cacheKey('wallet'),
        cacheKey('rewards', { page: 0 }),
      ])
        load(key, true, true);
    },
    dispose() {
      pending.forEach((c) => c.abort());
      pending.clear();
      results.clear();
    },
  };
}
const Context = createContext<ReturnType<typeof makeStore> | null>(null);
export function AccountData({ userId, children }: { userId: string; children: ReactNode }) {
  const [store] = useState(() => makeStore(userId));
  useEffect(() => {
    store.load(cacheKey('documents'));
    store.load(cacheKey('referrals'));
    store.load(cacheKey('feedback', { page: 0 }));
    const refresh = () => {
      store.load(cacheKey('dashboard'));
      store.load(cacheKey('changes'));
      store.load(cacheKey('requests'), true, true);
      store.load(cacheKey('documents'));
    };
    window.addEventListener('focus', refresh);
    return () => {
      window.removeEventListener('focus', refresh);
      store.dispose();
    };
  }, [store]);
  return <Context.Provider value={store}>{children}</Context.Provider>;
}
export function useRefreshBenefits() {
  return useContext(Context)!.refreshBenefits;
}
export function useLoad<T>(action: string, params: Record<string, unknown> = {}) {
  const store = useContext(Context)!;
  const key = cacheKey(action, params);
  const result = useSyncExternalStore(store.subscribe, () => store.get(key));
  useEffect(() => {
    store.load(key);
  }, [store, key]);
  return { data: result.data as T | undefined, error: result.error, reload: () => store.load(key, true) };
}
export function Wait({ error, reload }: { error?: string; reload?: () => void }) {
  if (!error)
    return (
      <div role="status" aria-label="Đang tải" className="loading-rows">
        <i />
        <i />
        <i />
      </div>
    );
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
