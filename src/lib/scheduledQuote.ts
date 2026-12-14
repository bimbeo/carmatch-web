import { holidayPolicy, type HolidayPricingRule } from './rentalPricing.ts';
import { planCost, selectionQuery } from './rentalPlanner.ts';
import type { RentalSchedule } from './rentalDuration.ts';
import type { Car } from '../data/cars.ts';
import { monthlyToday, shiftDay } from './monthlyGuide.ts';
import type { Handover } from './rentalHandover.ts';

export const timesCity: Handover = { mode: 'self', direction: 'roundtrip', point: 'times-city' };

export function toolSchedule(params: URLSearchParams, now = new Date()): RentalSchedule {
  const today = monthlyToday(now);
  const from = params.get('from') || '',
    to = params.get('to') || '';
  const valid = shiftDay(from, 0) && from >= today && shiftDay(to, 0) && to >= from;
  const hour = (key: string, fallback: number) => {
    const h = Number(params.get(key));
    return valid && Number.isInteger(h) && h >= 7 && h <= 22 ? h : fallback;
  };
  const pickupDate = valid ? from : shiftDay(today, 1);
  return {
    pickupDate,
    returnDate: valid ? to : pickupDate,
    pickupHour: hour('pickupHour', 8),
    returnHour: hour('returnHour', 20),
  };
}

export function dailyEstimate(
  car: Pick<Car, 'slug' | 'available' | 'price' | 'kmPerDay' | 'kmSurcharge'>,
  range: RentalSchedule,
  rules: HolidayPricingRule[] | null,
  now = new Date(),
  handover: Handover = timesCity,
) {
  const { pickupDate, returnDate, pickupHour, returnHour } = range;
  if (
    !car.available ||
    !(car.price > 0) ||
    !shiftDay(pickupDate, 0) ||
    !shiftDay(returnDate, 0) ||
    returnDate < pickupDate ||
    ![pickupHour, returnHour].every((h) => Number.isInteger(h) && h >= 7 && h <= 22) ||
    Date.parse(pickupDate + 'T' + String(pickupHour).padStart(2, '0') + ':00:00+07:00') <= +now ||
    (pickupDate === returnDate && returnHour - pickupHour < 4)
  )
    return null;
  const policy = rules && holidayPolicy(rules, pickupDate, returnDate);
  const cost = rules && policy?.allowed ? planCost(car, range, handover, rules) : null;
  const query = selectionQuery(range, handover, new URLSearchParams());
  return { cost, policy, href: '/xe/' + car.slug + '?' + query + '#booking' };
}
