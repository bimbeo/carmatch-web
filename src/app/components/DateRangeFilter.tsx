import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { trackAvailabilityCheck } from '@/lib/analytics';
import { CalendarDays, ChevronDown, ChevronUp, RotateCcw, X } from 'lucide-react';
import {
  calculateRentalBillingDays,
  DEFAULT_PICKUP_HOUR,
  DEFAULT_RETURN_HOUR,
} from '@/lib/rentalDuration';

const HOUR_OPTIONS = Array.from({ length: 17 }, (_, index) => index + 7);

function toDateStr(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function addDays(date: Date, days: number): Date {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

export interface AvailabilityResult {
  unavailableVehicleIds: string[];
  unavailableModels: string[];
}

interface Props {
  onFilter: (availability: AvailabilityResult) => void;
  onActiveChange?: (active: boolean) => void;
  onRangeChange?: (pickupDate: string, returnDate: string, pickupHour: number, returnHour: number) => void;
  initialPickupDate?: string;
  initialReturnDate?: string;
  initialPickupHour?: number;
  initialReturnHour?: number;
  startEmpty?: boolean;
  presetDays?: number;
  analyticsSource?: string;
}

function isValidDateString(value?: string): value is string {
  return Boolean(value && /^\d{4}-\d{2}-\d{2}$/.test(value));
}

export default function DateRangeFilter({
  onFilter,
  onActiveChange,
  onRangeChange,
  initialPickupDate,
  initialReturnDate,
  initialPickupHour = DEFAULT_PICKUP_HOUR,
  initialReturnHour = DEFAULT_RETURN_HOUR,
  startEmpty = false,
  presetDays = 1,
  analyticsSource,
}: Props) {
  const today = useMemo(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate());
  }, []);
  const todayStr = toDateStr(today);
  const defaultPickupDate = toDateStr(addDays(today, 1));
  const safeInitialPickup =
    isValidDateString(initialPickupDate) && initialPickupDate >= todayStr
      ? initialPickupDate
      : startEmpty ? '' : defaultPickupDate;
  const safeInitialReturn =
    safeInitialPickup && isValidDateString(initialReturnDate) && initialReturnDate >= safeInitialPickup
      ? initialReturnDate
      : startEmpty ? '' : safeInitialPickup;
  const [pickupDate, setPickupDate] = useState(safeInitialPickup);
  const [returnDate, setReturnDate] = useState(safeInitialReturn);
  const [pickupHour, setPickupHour] = useState(initialPickupHour);
  const [returnHour, setReturnHour] = useState(initialReturnHour);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [active, setActive] = useState(false);
  const [mobileExpanded, setMobileExpanded] = useState(startEmpty && !safeInitialPickup);
  const fieldsId = useId();
  const latestRequest = useRef(0);

  const checkAvailability = useCallback(async () => {
    if (pickupDate && pickupDate < todayStr) {
      setError('Chọn ngày nhận xe từ hôm nay');
      return;
    }
    if (!pickupDate || !returnDate || returnDate < pickupDate) {
      setError(!pickupDate || !returnDate ? 'Chọn ngày nhận và ngày trả xe' : 'Ngày trả không được trước ngày nhận');
      return;
    }
    const rentalDays = calculateRentalBillingDays(pickupDate, pickupHour, returnDate, returnHour);
    if (rentalDays <= 0) {
      setError('Thời gian thuê tối thiểu là 4 giờ');
      return;
    }

    const requestId = ++latestRequest.current;
    setLoading(true);
    setError('');
    const tracking = { source: analyticsSource, calendar_scope: 'fleet', rental_days: rentalDays };
    if (analyticsSource) trackAvailabilityCheck('start', tracking);
    try {
      const params = new URLSearchParams({
        pickup: pickupDate,
        return: returnDate,
        pickupHour: String(pickupHour),
        returnHour: String(returnHour),
      });
      const res = await fetch(`/api/availability?${params.toString()}`);
      const data = await res.json();
      if (!res.ok || !Array.isArray(data.unavailable_vehicle_ids) || !Array.isArray(data.unavailable_models)) {
        throw new Error(data.error || 'Không kiểm tra được lịch xe');
      }
      if (requestId !== latestRequest.current) return;
      onFilter({
        unavailableVehicleIds: data.unavailable_vehicle_ids,
        unavailableModels: data.unavailable_models,
      });
      setActive(true);
      onActiveChange?.(true);
      if (analyticsSource) trackAvailabilityCheck('success', tracking);
    } catch {
      if (requestId !== latestRequest.current) return;
      setError('Chưa kiểm tra được lịch trống. Thử lại hoặc chọn xe để xác nhận.');
      onFilter({ unavailableVehicleIds: [], unavailableModels: [] });
      setActive(false);
      onActiveChange?.(false);
      if (analyticsSource) trackAvailabilityCheck('error', tracking);
    } finally {
      if (requestId === latestRequest.current) setLoading(false);
    }
  }, [analyticsSource, onActiveChange, onFilter, pickupDate, pickupHour, returnDate, returnHour, todayStr]);

  useEffect(() => {
    if (startEmpty && (!pickupDate || !returnDate)) return;
    const timer = window.setTimeout(() => { void checkAvailability(); }, 250);
    return () => {
      window.clearTimeout(timer);
      // A preset switch can remount the calendar during an availability check.
      latestRequest.current += 1;
    };
  }, [checkAvailability, pickupDate, returnDate, startEmpty]);

  function changeRange(from: string, to: string, fromHour: number, toHour: number) {
    latestRequest.current += 1;
    setLoading(false);
    setError('');
    setActive(false);
    onActiveChange?.(false);
    if (!from || !to || calculateRentalBillingDays(from, fromHour, to, toHour) <= 0 || startEmpty) {
      onFilter({ unavailableVehicleIds: [], unavailableModels: [] });
    }
    onRangeChange?.(from, to, fromHour, toHour);
  }

  function reset() {
    const nextPickup = startEmpty ? '' : toDateStr(addDays(today, 1));
    const nextReturn = nextPickup ? toDateStr(addDays(today, presetDays)) : '';
    setPickupDate(nextPickup);
    setReturnDate(nextReturn);
    setPickupHour(DEFAULT_PICKUP_HOUR);
    setReturnHour(DEFAULT_RETURN_HOUR);
    onFilter({ unavailableVehicleIds: [], unavailableModels: [] });
    changeRange(nextPickup, nextReturn, DEFAULT_PICKUP_HOUR, DEFAULT_RETURN_HOUR);
  }

  return (
    <div className="mb-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-[0_12px_34px_rgba(15,23,42,0.05)]">
      <button
        type="button"
        onClick={() => setMobileExpanded((expanded) => !expanded)}
        className="flex w-full items-center gap-3 rounded-xl bg-slate-50 px-3 py-2.5 text-left sm:hidden"
        aria-expanded={mobileExpanded}
        aria-controls={fieldsId}
      >
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-brand-600 shadow-sm">
          <CalendarDays className="h-4 w-4" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-[11px] font-bold uppercase tracking-[0.12em] text-slate-500">Lịch thuê đang chọn</span>
          <span className="mt-0.5 block text-sm font-bold leading-5 text-slate-900">
            {pickupDate && returnDate
              ? pickupDate === returnDate
                ? `${pickupDate.split('-').reverse().join('/')} · ${pickupHour}h–${returnHour}h`
                : <><span className="block">{pickupHour}h · {pickupDate.split('-').reverse().join('/')}</span>
                  <span className="block">→ {returnHour}h · {returnDate.split('-').reverse().join('/')}</span></>
              : 'Chọn ngày nhận và ngày trả'}
          </span>
        </span>
        <span className="inline-flex items-center gap-1 text-xs font-bold text-brand-600">
          Đổi lịch
          {mobileExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
        </span>
      </button>

      <div
        id={fieldsId}
        className={`${mobileExpanded ? 'mt-3 grid' : 'hidden'} gap-3 sm:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] lg:items-end`}
      >
        <div className="flex-1">
          <label className="mb-1.5 block text-xs font-medium uppercase tracking-[0.12em] text-slate-500">Nhận xe</label>
          <div className="grid grid-cols-[minmax(0,1fr)_88px] gap-2">
            <div className="relative w-full">
              <div className="pointer-events-none flex h-12 w-full items-center rounded-xl border border-slate-200 bg-slate-50 px-3 text-base font-medium text-slate-950">
                <CalendarDays className="mr-2 h-4 w-4 text-slate-400" />
                {pickupDate ? pickupDate.split('-').reverse().join('/') : ''}
              </div>
              <input
                type="date"
                min={todayStr}
                value={pickupDate}
                onChange={event => {
                  const nextPickup = event.target.value;
                  let nextReturn = returnDate;
                  setPickupDate(nextPickup);
                  if (nextPickup && presetDays > 1) {
                    nextReturn = toDateStr(addDays(new Date(nextPickup + 'T00:00:00'), presetDays - 1));
                    setReturnDate(nextReturn);
                  } else if (nextPickup > returnDate) {
                    nextReturn = nextPickup;
                    setReturnDate(nextReturn);
                  }
                  changeRange(nextPickup, nextReturn, pickupHour, returnHour);
                }}
                onClick={event => (event.currentTarget as HTMLInputElement & { showPicker?(): void }).showPicker?.()}
                aria-label="Ngày nhận xe"
                className="absolute inset-0 w-full cursor-pointer opacity-0"
              />
            </div>
            <select
              value={pickupHour}
              onChange={(event) => {
                const nextHour = Number(event.target.value);
                setPickupHour(nextHour);
                changeRange(pickupDate, returnDate, nextHour, returnHour);
              }}
              aria-label="Giờ nhận xe"
              className="h-12 rounded-xl border border-slate-200 bg-slate-50 px-2 text-sm font-semibold text-slate-900 outline-none focus:border-brand-400"
            >
              {HOUR_OPTIONS.map((hour) => <option key={hour} value={hour}>{hour}:00</option>)}
            </select>
          </div>
        </div>
        <div className="flex-1">
          <label className="mb-1.5 block text-xs font-medium uppercase tracking-[0.12em] text-slate-500">Trả xe</label>
          <div className="grid grid-cols-[minmax(0,1fr)_88px] gap-2">
            <div className="relative w-full">
              <div className="pointer-events-none flex h-12 w-full items-center rounded-xl border border-slate-200 bg-slate-50 px-3 text-base font-medium text-slate-950">
                <CalendarDays className="mr-2 h-4 w-4 text-slate-400" />
                {returnDate ? returnDate.split('-').reverse().join('/') : ''}
              </div>
              <input
                type="date"
                min={pickupDate}
                value={returnDate}
                onChange={event => {
                  setReturnDate(event.target.value);
                  changeRange(pickupDate, event.target.value, pickupHour, returnHour);
                }}
                onClick={event => (event.currentTarget as HTMLInputElement & { showPicker?(): void }).showPicker?.()}
                aria-label="Ngày trả xe"
                className="absolute inset-0 w-full cursor-pointer opacity-0"
              />
            </div>
            <select
              value={returnHour}
              onChange={(event) => {
                const nextHour = Number(event.target.value);
                setReturnHour(nextHour);
                changeRange(pickupDate, returnDate, pickupHour, nextHour);
              }}
              aria-label="Giờ trả xe"
              className="h-12 rounded-xl border border-slate-200 bg-slate-50 px-2 text-sm font-semibold text-slate-900 outline-none focus:border-brand-400"
            >
              {HOUR_OPTIONS.map((hour) => <option key={hour} value={hour}>{hour}:00</option>)}
            </select>
          </div>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => {
              void checkAvailability();
              if (pickupDate && returnDate && calculateRentalBillingDays(pickupDate, pickupHour, returnDate, returnHour) > 0) {
                setMobileExpanded(false);
              }
            }}
            disabled={loading}
            className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-brand-600 px-5 text-sm font-semibold text-white shadow-[0_10px_22px_rgba(13,22,71,0.16)] transition-colors hover:bg-brand-700 disabled:opacity-50 lg:flex-none"
          >
            <CalendarDays className="h-4 w-4" />
            {loading ? 'Đang kiểm tra...' : active ? 'Cập nhật lịch' : 'Kiểm tra lịch'}
          </button>
          {active && (
            <button
              type="button"
              onClick={reset}
              className="inline-flex h-12 items-center justify-center rounded-xl border border-slate-200 px-3 text-slate-500 transition-colors hover:bg-slate-50"
              aria-label="Xóa lọc ngày"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
      {presetDays > 1 && pickupDate && pickupDate >= todayStr &&
        calculateRentalBillingDays(pickupDate, pickupHour, returnDate, returnHour) !== presetDays && (
        <button type="button" className="mt-2 min-h-10 px-2 text-left text-sm font-semibold text-brand-700 underline"
          onClick={() => {
            const end = toDateStr(addDays(new Date(pickupDate + 'T00:00:00'), presetDays - 1));
            setReturnDate(end);
            setPickupHour(DEFAULT_PICKUP_HOUR);
            setReturnHour(DEFAULT_RETURN_HOUR);
            changeRange(pickupDate, end, DEFAULT_PICKUP_HOUR, DEFAULT_RETURN_HOUR);
          }}>
          Tính {presetDays} ngày từ ngày nhận ({DEFAULT_PICKUP_HOUR}h – {DEFAULT_RETURN_HOUR}h)
        </button>
      )}
      {error && (
        <p role="status" className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-red-50 px-3 py-1 text-xs font-semibold text-red-600">
          <X className="h-3 w-3" />
          {error}
        </p>
      )}
    </div>
  );
}
