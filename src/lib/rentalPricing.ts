import { calculateRentalPricingUnits } from './rentalDuration.ts';

export interface HolidayBookingWindow {
  pickup_date: string;
  return_date: string;
  label?: string | null;
  rule_name?: string;
  adjustment_value?: number;
}

export interface HolidayPricingRule {
  id: string;
  name: string;
  start_date: string;
  end_date: string;
  adjustment_type: 'fixed' | 'percent';
  adjustment_value: number;
  booking_windows?: HolidayBookingWindow[];
  note?: string | null;
}

interface AppliedHolidayPricing {
  rule_id: string;
  name: string;
  dates: string[];
  adjustment_type: 'fixed' | 'percent';
  adjustment_value: number;
  amount: number;
  pricing_mode?: 'daily_adjustment' | 'combo';
  booking_window_label?: string | null;
  combo_days?: number;
  combo_adjustment_value?: number;
}

export interface Fee {
  label: string;
  amount: number;
  highlight?: boolean;
}

interface CalcResult {
  valid: boolean;
  error?: string;
  total: number;
  fees: Fee[];
  note?: string;
}

/** Format a Date to YYYY-MM-DD using LOCAL time (avoids UTC-offset day shift in VN GMT+7) */
export function toDateStr(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function addDays(d: Date, n: number): Date {
  const r = new Date(d);
  r.setDate(r.getDate() + n);
  return r;
}

function calDaysDiff(a: Date, b: Date): number {
  const msA = Date.UTC(a.getFullYear(), a.getMonth(), a.getDate());
  const msB = Date.UTC(b.getFullYear(), b.getMonth(), b.getDate());
  return Math.round((msB - msA) / 86400000);
}

export function fmtVND(n: number): string {
  return n.toLocaleString('vi-VN') + 'đ';
}

export function parseDateStr(str: string): Date {
  const [y, m, d] = str.split('-').map(Number);
  return new Date(y, m - 1, d);
}

/**
 * Khoảng ngày được tô trên lịch là các ngày tính tiền xe, không phải cả hai
 * mốc bàn giao. Với ca nhận từ 16:00, ngày nhận chỉ là tối bàn giao trước;
 * ngày xe đầu tiên được tính từ ngày hôm sau.
 */
function getBillableDayRange(
  pickupDate: string,
  pickupHour: number,
  returnDate: string,
): { from: Date; to?: Date } {
  const pickup = parseDateStr(pickupDate);
  const dropoff = parseDateStr(returnDate);
  const firstBillableDay = pickupHour >= 16 && dropoff > pickup
    ? addDays(pickup, 1)
    : pickup;

  return firstBillableDay <= dropoff
    ? { from: firstBillableDay, to: dropoff }
    : { from: pickup };
}

function getBillableDateStrings(
  pickupDate: string,
  pickupHour: number,
  returnDate: string,
): string[] {
  const range = getBillableDayRange(pickupDate, pickupHour, returnDate);
  const to = range.to ?? range.from;
  const dates: string[] = [];
  for (let current = range.from, guard = 0; current <= to && guard < 370; current = addDays(current, 1), guard += 1) {
    dates.push(toDateStr(current));
  }
  return dates;
}

export function holidayDailySurcharge(rule: HolidayPricingRule, basePrice: number): number {
  if (rule.adjustment_type === 'fixed') return Math.max(0, rule.adjustment_value);
  return Math.max(0, Math.round((basePrice * rule.adjustment_value / 100) / 1000) * 1000);
}

function findHolidayCombo(
  rules: HolidayPricingRule[],
  pickupDate: string,
  returnDate: string,
) {
  for (const rule of rules) {
    const window = (rule.booking_windows ?? []).find((item) => (
      item.pickup_date === pickupDate && item.return_date === returnDate
    ));
    if (window) return { rule, window };
  }
  return null;
}

export function inclusiveDateCount(from: string, to: string): number {
  return Math.max(1, calDaysDiff(parseDateStr(from), parseDateStr(to)) + 1);
}

export function calculateHolidayPricing(
  rules: HolidayPricingRule[],
  pickupDate: string,
  pickupHour: number,
  returnDate: string,
  basePrice: number,
  baseRentalAmount: number,
): { total: number; applied: AppliedHolidayPricing[]; fees: Fee[] } {
  const comboMatch = findHolidayCombo(rules, pickupDate, returnDate);
  if (comboMatch) {
    const { rule, window } = comboMatch;
    const comboDays = inclusiveDateCount(window.pickup_date, window.return_date);
    const dailyAdjustment = Math.max(0, Number(window.adjustment_value ?? rule.adjustment_value));
    const comboBaseAmount = basePrice * comboDays;
    const baseDayAdjustment = Math.max(0, comboBaseAmount - Math.max(0, baseRentalAmount));
    const peakPriceAdjustment = dailyAdjustment * comboDays;
    const amount = baseDayAdjustment + peakPriceAdjustment;
    const dates = getBillableDateStrings(pickupDate, pickupHour, returnDate)
      .filter((date) => rule.start_date <= date && rule.end_date >= date);
    const applied: AppliedHolidayPricing[] = amount > 0 ? [{
      rule_id: rule.id,
      name: rule.name,
      dates,
      adjustment_type: rule.adjustment_type,
      adjustment_value: rule.adjustment_value,
      amount,
      pricing_mode: 'combo',
      booking_window_label: window.label ?? null,
      combo_days: comboDays,
      combo_adjustment_value: dailyAdjustment,
    }] : [];
    return {
      total: amount,
      applied,
      fees: amount > 0 ? [
        ...(baseDayAdjustment > 0 ? [{
          label: `Bổ sung đủ ${comboDays} ngày của combo`,
          amount: baseDayAdjustment,
        }] : []),
        ...(peakPriceAdjustment > 0 ? [{
          label: `🎉 ${window.label || rule.name} · +${fmtVND(dailyAdjustment)}/ngày × ${comboDays} ngày`,
          amount: peakPriceAdjustment,
        }] : []),
      ] : [],
    };
  }

  const grouped = new Map<string, AppliedHolidayPricing>();

  for (const date of getBillableDateStrings(pickupDate, pickupHour, returnDate)) {
    const candidates = rules
      .filter((rule) => rule.start_date <= date && rule.end_date >= date)
      .map((rule) => ({ rule, amount: holidayDailySurcharge(rule, basePrice) }))
      .filter((candidate) => candidate.amount > 0)
      .sort((a, b) => b.amount - a.amount);
    const selected = candidates[0];
    if (!selected) continue;

    const existing = grouped.get(selected.rule.id);
    if (existing) {
      existing.dates.push(date);
      existing.amount += selected.amount;
    } else {
      grouped.set(selected.rule.id, {
        rule_id: selected.rule.id,
        name: selected.rule.name,
        dates: [date],
        adjustment_type: selected.rule.adjustment_type,
        adjustment_value: selected.rule.adjustment_value,
        amount: selected.amount,
        pricing_mode: 'daily_adjustment',
      });
    }
  }

  const applied = [...grouped.values()];
  return {
    total: applied.reduce((sum, item) => sum + item.amount, 0),
    applied,
    fees: applied.map((item) => ({
      label: `🎉 Phụ thu ${item.name} (${item.dates.length} ngày)`,
      amount: item.amount,
    })),
  };
}

export function calculateRental(
  pickupDateStr: string,
  pickupHour: number,
  returnDateStr: string,
  returnHour: number,
  BP: number,
): CalcResult {
  if (!BP || BP <= 0) {
    return { valid: false, error: 'Liên hệ để nhận báo giá', total: 0, fees: [] };
  }

  const pDate = parseDateStr(pickupDateStr);
  const rDate = parseDateStr(returnDateStr);
  const calDays = calDaysDiff(pDate, rDate);
  const totalHours = calDays * 24 + (returnHour - pickupHour);

  if (totalHours < 4) {
    return { valid: false, error: 'Thời gian thuê tối thiểu 4 tiếng', total: 0, fees: [] };
  }
  if (calDays < 0 || (calDays === 0 && returnHour <= pickupHour)) {
    return { valid: false, error: 'Giờ trả phải sau giờ nhận', total: 0, fees: [] };
  }

  const fees: Fee[] = [];
  if (calDays === 0) {
    const pricingUnits = calculateRentalPricingUnits(
      pickupDateStr,
      pickupHour,
      returnDateStr,
      returnHour,
    );
    const isHalfDay = pricingUnits.billingDays === 0.5;
    const base = Math.round(BP * pricingUnits.priceDays);
    fees.push({ label: isHalfDay ? 'Nửa ngày (×70%)' : '1 ngày', amount: base });

    return { valid: true, total: base, fees };
  }

  let earlyFee = 0;
  if (pickupHour >= 17 && pickupHour < 19) earlyFee = 100_000;
  else if (pickupHour >= 16 && pickupHour < 17) earlyFee = 200_000;

  let lateFee = 0;
  let lateExtraHalf = false;
  if (returnHour >= 23) lateExtraHalf = true;
  else if (returnHour >= 22) lateFee = 200_000;
  else if (returnHour >= 21) lateFee = 100_000;

  const pricingUnits = calculateRentalPricingUnits(
    pickupDateStr,
    pickupHour,
    returnDateStr,
    returnHour,
  );
  const { billingDays: baseDays, priceDays } = pricingUnits;
  let baseAmount = Math.round(BP * priceDays);

  const wholeDays = Math.floor(baseDays);
  const hasSeventyPercentHalfDay = Math.abs(priceDays - baseDays - 0.2) < 0.001;
  const daysLabel = baseDays === 0.5 ? 'Nửa ngày (×70%)'
    : baseDays % 1 === 0 ? (baseDays === 1 ? '1 ngày' : `${baseDays} ngày`)
    : baseDays === wholeDays + 0.5
      ? `${wholeDays} ngày + nửa ngày (${hasSeventyPercentHalfDay ? '×70%' : '×50%'})`
      : `${baseDays} ngày`;

  fees.push({ label: daysLabel, amount: baseAmount });

  if (lateExtraHalf) {
    const halfExtra = Math.round(BP * 0.5);
    fees.push({ label: 'Nửa ca thêm (trả sau 23h)', amount: halfExtra });
    baseAmount += halfExtra;
  }

  if (lateFee > 0) fees.push({ label: 'Phụ phí quá giờ', amount: lateFee });
  if (earlyFee > 0) fees.push({ label: 'Phụ phí nhận xe sớm', amount: earlyFee });

  const total = baseAmount + lateFee + earlyFee;

  return {
    valid: true,
    total,
    fees,
    note: calDays > 14 ? 'Thuê dài ngày — liên hệ để nhận giá tốt hơn' : undefined,
  };
}

function bookingRangeOverlapsHoliday(rule: HolidayPricingRule, pickupDate: string, returnDate: string): boolean {
  return pickupDate <= rule.end_date && returnDate >= rule.start_date;
}

export function dedupeHolidayBookingWindows(windows: HolidayBookingWindow[]): HolidayBookingWindow[] {
  const seen = new Set<string>();
  return windows.filter((window) => {
    const key = `${window.pickup_date}:${window.return_date}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

export function holidayPolicy(holidayPricingRules: HolidayPricingRule[], pickupDate: string, returnDate: string) {
  const overlappingRules = holidayPricingRules.filter((rule) => (
    bookingRangeOverlapsHoliday(rule, pickupDate, returnDate)
  ));
  const restrictedRules = overlappingRules.filter((rule) => (rule.booking_windows?.length ?? 0) > 0);
  const windows = dedupeHolidayBookingWindows(
    restrictedRules.flatMap((rule) => (
      rule.booking_windows ?? []
    ).map((window) => ({
      ...window,
      rule_name: rule.name,
    })).filter((window) => window.pickup_date && window.return_date)),
  );
  const matchedWindow = windows.find((window) => (
    window.pickup_date === pickupDate && window.return_date === returnDate
  )) ?? null;

  return {
    hasHoliday: overlappingRules.length > 0,
    isComboRestricted: restrictedRules.length > 0,
    allowed: restrictedRules.length === 0 || Boolean(matchedWindow),
    matchedWindow,
    windows,
  };
}

export function estimateDeposit(total: number) {
  return total > 0 ? Math.max(200_000, Math.round(total * 0.3 / 10_000) * 10_000) : 0;
}

export async function loadHolidayRules(): Promise<HolidayPricingRule[]> {
  const response = await fetch('/api/holiday-pricing');
  const json = response.ok ? await response.json() : null;
  if (!Array.isArray(json?.rules)) throw new Error('Không tải được giá ngày lễ');
  return json.rules.map((rule: HolidayPricingRule) => ({
    ...rule,
    adjustment_value: Number(rule.adjustment_value),
    booking_windows: Array.isArray(rule.booking_windows)
      ? rule.booking_windows.map((window) => ({
          pickup_date: String(window.pickup_date || ''),
          return_date: String(window.return_date || ''),
          label: window.label ? String(window.label) : null,
          adjustment_value: Number(window.adjustment_value ?? rule.adjustment_value),
        }))
      : [],
  }));
}
