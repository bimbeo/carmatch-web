import {
  AIRPORT_EN_PATH,
  airportScheduleFromQuery,
  airportLoadFromQuery,
  type AirportTerminal,
} from '../data/airportTransfer.mjs';
import { estimatedMonthlyVat, monthlyDeposit } from '../data/monthlyTerms.mjs';
import { monthlyBudget, monthlyToday, shiftDay } from './monthlyGuide.ts';
import type { Car } from '../data/cars.ts';
import type { LeadPayload } from '../hooks/useLeads.ts';

export type AirportPlan = {
  date: string;
  time: string;
  terminal: AirportTerminal;
  passengers: number;
  large_bags: number;
  cabin_bags: number;
  strollers: number;
};

export function airportQuoteUrl(trip: AirportPlan, now = new Date()) {
  const query = new URLSearchParams({
    guide: 'airport',
    direction: 'from_airport',
    area: 'Phố cổ',
    date: trip.date,
    time: trip.time,
    terminal: trip.terminal,
    load: 'luggage',
    passengers: String(trip.passengers),
    large_bags: String(trip.large_bags),
    cabin_bags: String(trip.cabin_bags),
    strollers: String(trip.strollers),
  });
  return airportScheduleFromQuery(query, now) && airportLoadFromQuery(query)
    ? AIRPORT_EN_PATH + '?' + query + '#transfer-title'
    : null;
}

type MonthlyCar = Pick<Car, 'name' | 'priceMonth' | 'available' | 'id'>;
export function monthlyEstimate(car: MonthlyCar, months: number) {
  const budget = car.available && monthlyBudget(car.priceMonth ?? 0, 1, months);
  if (!budget) return null;
  const vat = estimatedMonthlyVat(budget.perPeriod);
  return { ...budget, vat, termWithVat: budget.total + vat * months, deposit: monthlyDeposit(car.name) };
}

export function monthlyEnquiry(
  car: MonthlyCar,
  months: number,
  start: string,
  source: string,
  contact: { name: string; phone: string; email: string; area: string },
  now = new Date(),
): LeadPayload | null {
  if (!monthlyEstimate(car, months) || !shiftDay(start, 0) || start < monthlyToday(now)) return null;
  return {
    source: 'b2b',
    form_type: 'monthly_personal_lead',
    customer_type: 'personal',
    scenario: 'expert',
    vehicle_group: 'flex',
    source_page: source,
    vehicle_id: car.id,
    car_model: car.name,
    name: contact.name,
    phone: contact.phone,
    email: contact.email,
    building: contact.area,
    preferred_contact_channel: 'email',
    quantity: '1',
    duration: String(months),
    operation_mode: 'self',
    expected_km_per_vehicle_month: 4000,
    days_plan: '30',
    formal_quote_required: true,
    note:
      '[English] Requested start ' + start + '. Review driver documents before quoting or taking a deposit.',
  };
}

export { dailyEstimate } from './scheduledQuote.ts';
