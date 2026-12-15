import { fmtVND, holidayPolicy, type HolidayPricingRule } from './rentalPricing.ts';
import { planCost, selectionQuery } from './rentalPlanner.ts';
import type { RentalSchedule } from './rentalDuration.ts';
import type { Car } from '../data/cars.ts';
import { monthlyToday, shiftDay } from './monthlyGuide.ts';
import { type Handover, handoverCost } from './rentalHandover.ts';

import { BOOKING_PICKUP_LOCATIONS } from '../data/bookingPickupLocations.ts';

export function handoverSummary(handover: Handover) {
  const point = BOOKING_PICKUP_LOCATIONS.find(p => p.id === handover.point)?.name || BOOKING_PICKUP_LOCATIONS[0].name;
  if (handover.mode === 'self') return 'Tự nhận và trả tại ' + point + '.';
  const place = handover.mode === 'airport' ? 'tại Nội Bài' : 'tận nơi';
  const trip = handover.direction === 'roundtrip' ? 'Nhận và trả ' + place
    : handover.direction === 'pickup' ? 'Nhận ' + place + ', trả tại ' + point
    : 'Nhận tại ' + point + ', trả ' + place;
  return trip + '. Phí giao nhận ' + fmtVND(handoverCost(handover)) + '.';
}

export const timesCity: Handover = { mode: 'self', direction: 'roundtrip', point: 'times-city' };

export function toolSchedule(params: URLSearchParams, now = new Date()): RentalSchedule {
  const today = monthlyToday(now);
  const from = params.get('from') || '',
    to = params.get('to') || '';
  const valid = shiftDay(from, 0) && from >= today && shiftDay(to, 0) && to >= from;
  const hour = (key: string, fallback: number) => {
    const h = Number(params.get(key));
    return valid && Number.isInteger(h) && h >= 7 && h <= 23 ? h : fallback;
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
  search = new URLSearchParams(),
) {
  const { pickupDate, returnDate, pickupHour, returnHour } = range;
  if (
    !car.available ||
    !(car.price > 0) ||
    !shiftDay(pickupDate, 0) ||
    !shiftDay(returnDate, 0) ||
    returnDate < pickupDate ||
    ![pickupHour, returnHour].every((h) => Number.isInteger(h) && h >= 7 && h <= 23) ||
    Date.parse(pickupDate + 'T' + String(pickupHour).padStart(2, '0') + ':00:00+07:00') <= +now ||
    (pickupDate === returnDate && returnHour - pickupHour < 4)
  )
    return null;
  const policy = rules && holidayPolicy(rules, pickupDate, returnDate);
  const cost = rules && policy?.allowed ? planCost(car, range, handover, rules) : null;
  const query = selectionQuery(range, handover, search);
  return { cost, policy, href: '/xe/' + car.slug + '?' + query + '#booking' };
}
