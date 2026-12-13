import type { Car } from '../data/cars.ts';
import { calculateRentalPricingUnits, DEFAULT_PICKUP_HOUR, DEFAULT_RETURN_HOUR, type RentalSchedule } from './rentalDuration.ts';
import { addDays, calculateRental, calculateHolidayPricing, estimateDeposit, toDateStr, parseDateStr, type HolidayPricingRule } from './rentalPricing.ts';
import { setHandoverParams, handoverCost, type Handover } from './rentalHandover.ts';

function validDate(value: string | null): value is string {
  return Boolean(value && /^\d{4}-\d{2}-\d{2}$/.test(value) && toDateStr(parseDateStr(value)) === value);
}

// Suggested itineraries only. Rates and restrictions come from the pricing API.
export function springSchedules(today = new Date()): RentalSchedule[] {
  const local = new Intl.DateTimeFormat('sv-SE', {
    timeZone: 'Asia/Ho_Chi_Minh', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', hourCycle: 'h23',
  }).formatToParts(today);
  const part = (name: string) => local.find(p => p.type === name)!.value;
  const now = part('month') + '-' + part('day') + 'T' + part('hour');
  const year = Number(part('year')) + Number(now >= '05-01T08');
  const options = [
    { pickupDate: year + '-04-30', pickupHour: 8, returnDate: year + '-05-02', returnHour: 20 },
    { pickupDate: year + '-04-30', pickupHour: 8, returnDate: year + '-05-01', returnHour: 20 },
    { pickupDate: year + '-04-29', pickupHour: 20, returnDate: year + '-05-02', returnHour: 20 },
    { pickupDate: year + '-05-01', pickupHour: 8, returnDate: year + '-05-02', returnHour: 20 },
  ];
  const remaining = options.filter(s => s.pickupDate + 'T' + String(s.pickupHour).padStart(2, '0') > part('year') + '-' + now);
  return remaining.slice(0, 3);
}

export function initialSchedule(params: URLSearchParams, days: number, today = new Date()): RentalSchedule {
  const from = params.get('from');
  const to = params.get('to');
  const hour = (name: string, fallback: number) => {
    const value = Number(params.get(name));
    return Number.isInteger(value) && value >= 7 && value <= 23 ? value : fallback;
  };
  const pickupDate = validDate(from) && from >= toDateStr(today) ? from : toDateStr(addDays(today, 1));
  const returnDate = from === pickupDate && validDate(to) && to >= pickupDate
    ? to : toDateStr(addDays(parseDateStr(pickupDate), days - 1));
  return { pickupDate, returnDate, pickupHour: hour('pickupHour', DEFAULT_PICKUP_HOUR), returnHour: hour('returnHour', DEFAULT_RETURN_HOUR) };
}

export function isValidRange({ pickupDate, pickupHour, returnDate, returnHour }: RentalSchedule) {
  return validDate(pickupDate) && validDate(returnDate) && pickupDate >= toDateStr(new Date())
    && calculateRentalPricingUnits(pickupDate, pickupHour, returnDate, returnHour).billingDays > 0;
}

export function selectionQuery(schedule: RentalSchedule, handover: Handover, search: URLSearchParams) {
  const params = new URLSearchParams({
    from: schedule.pickupDate, to: schedule.returnDate,
    pickupHour: String(schedule.pickupHour), returnHour: String(schedule.returnHour),
  });
  setHandoverParams(params, handover);
  for (const key of ['promo', 'utm_source', 'utm_medium', 'utm_campaign']) {
    const value = search.get(key);
    if (value) params.set(key, value);
  }
  return params;
}

export function planCost(
  car: Pick<Car, 'price' | 'kmPerDay' | 'kmSurcharge'>,
  schedule: RentalSchedule,
  handover: Handover,
  rules: HolidayPricingRule[],
  km = 0,
  energyPerKm = 0,
  roadFees = 0,
) {
  const { pickupDate, pickupHour, returnDate, returnHour } = schedule;
  if (!validDate(pickupDate) || !validDate(returnDate)) return null;
  const rental = calculateRental(pickupDate, pickupHour, returnDate, returnHour, car.price);
  if (!rental.valid) return null;
  const { billingDays } = calculateRentalPricingUnits(pickupDate, pickupHour, returnDate, returnHour);
  const base = rental.fees[0].amount;
  const holiday = calculateHolidayPricing(rules, pickupDate, pickupHour, returnDate, car.price, base);
  const delivery = handoverCost(handover);
  const total = rental.total + holiday.total + delivery;
  const deposit = estimateDeposit(total);
  // Only forecast overage for whole days. A partial shift needs a confirmed km allowance.
  const allowance = Number.isInteger(billingDays) && car.kmPerDay > 0 ? car.kmPerDay * billingDays : null;
  const extra = allowance === null ? 0 : Math.max(0, km - allowance) * car.kmSurcharge;
  const energy = km * energyPerKm;
  return {
    billingDays, base, timing: rental.total - base, holiday: holiday.total, delivery, total, deposit,
    remaining: total - deposit, allowance, extra, energy, roadFees, budget: total + extra + energy + roadFees,
  };
}
