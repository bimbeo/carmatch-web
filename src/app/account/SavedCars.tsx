import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { CarFront, Heart, Search } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { cachedFleetPhotos, fleetPhotos, rentalCar, type RentalCar } from './tripPhotos';
import { type Trip } from './common';

type Saved = { ids: string[]; busy: boolean; error: string; toggle: (id: string) => void };
const Context = createContext<Saved | null>(null);
const idsFrom = (value: unknown) =>
  Array.isArray(value) ? value.filter((id): id is string => typeof id === 'string') : [];
export function SavedProvider({
  children,
  userId,
  initial,
}: {
  children: ReactNode;
  userId: string;
  initial: unknown;
}) {
  const [ids, setIds] = useState(() => idsFrom(initial));
  const [busy, setBusy] = useState(false),
    [error, notify] = useState('');
  async function toggle(id: string) {
    if (busy) return;
    setBusy(true);
    notify('');
    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!session || session.user.id !== userId) throw Error();
      const next = ids.includes(id) ? ids.filter((i) => i !== id) : [id, ...ids];
      const result = await supabase.auth.updateUser({ data: { portal_favorites: next } });
      if (result.error || result.data.user?.id !== userId) throw Error();
      setIds(idsFrom(result.data.user.user_metadata.portal_favorites));
    } catch {
      notify('Chưa lưu được danh sách xe. Vui lòng thử lại.');
    } finally {
      setBusy(false);
    }
  }
  return <Context.Provider value={{ ids, busy, error, toggle }}>{children}</Context.Provider>;
}
function useFleet() {
  const [fleet, set] = useState(cachedFleetPhotos);
  useEffect(() => {
    let live = true;
    void fleetPhotos().then((data) => {
      if (live) set(data);
    });
    return () => {
      live = false;
    };
  }, []);
  return fleet;
}
function Save({ car }: { car: RentalCar }) {
  const { ids, toggle, busy } = useContext(Context)!;
  const selected = ids.includes(car.id);
  return (
    <button
      className={'btn btn-light btn-small jr-save' + (selected ? ' jr-saved' : '')}
      disabled={busy}
      aria-label={(selected ? 'Bỏ lưu ' : 'Yêu thích ') + car.name}
      aria-pressed={selected}
      onClick={() => toggle(car.id)}
    >
      <Heart size={16} fill={selected ? 'currentColor' : 'none'} />
      {selected ? 'Đã lưu' : 'Yêu thích'}
    </button>
  );
}
export function Rebook({ trip }: { trip: Trip }) {
  const car = rentalCar(trip, useFleet());
  const { error } = useContext(Context)!;
  return (
    <>
      {car && <Save car={car} />}
      {error && <p role="alert">{error}</p>}
      <a className="btn btn-primary btn-small" href={car?.path || '/xe'}>
        <CarFront size={16} />
        {car ? 'Thuê lại' : 'Chọn mẫu xe'}
      </a>
    </>
  );
}
export function SavedCars() {
  const fleet = useFleet();
  const { ids, error } = useContext(Context)!;
  const [filter, set] = useState('');
  if (!fleet) return <p role="status">Đang tải danh sách xe…</p>;
  const list = [...fleet.vehicles.values()];
  const saved = ids.flatMap((id) => fleet.vehicles.get(id) || []);
  const other = list.filter(
    (c) => !ids.includes(c.id) && c.name.toLowerCase().includes(filter.trim().toLowerCase()),
  );
  function grid(items: RentalCar[]) {
    return (
      <div className="jr-grid">
        {items.map((c) => (
          <article key={c.id} className="card">
            <a href={c.path}>
              {c.cover ? <img alt={c.name} loading="lazy" src={c.cover} /> : <CarFront />}
              <h3>{c.name}</h3>
            </a>
            <div>
              <Save car={c} />
              <a className="text-link" href={c.path}>
                Xem xe →
              </a>
            </div>
          </article>
        ))}
      </div>
    );
  }
  return (
    <>
      {error && <p role="alert">{error}</p>}
      {saved.length ? (
        grid(saved)
      ) : (
        <p className="jr-next">
          {list.length
            ? 'Chọn trái tim để lưu mẫu xe bạn thích vào tài khoản.'
            : 'Chưa tải được danh mục xe. Vui lòng tải lại trang.'}
        </p>
      )}
      {list.length > 0 && ids.length > saved.length && (
        <p className="muted small">Một số xe đã lưu hiện không có trong danh mục.</p>
      )}
      <h2 className="jr-heading">Khám phá thêm</h2>
      <label className="trip-search">
        <Search size={16} />
        <input
          type="search"
          placeholder="Tìm theo tên xe"
          aria-label="Tìm theo tên xe"
          value={filter}
          onChange={(e) => set(e.target.value)}
        />
      </label>
      {grid(other)}
      {filter && !other.length && <p>Không tìm thấy xe phù hợp.</p>}
    </>
  );
}
