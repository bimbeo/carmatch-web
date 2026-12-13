import type { Car } from '../data/cars';
import { RENTAL_MONTH_OPTIONS } from '../data/monthlyTerms.mjs';

export type FleetItem = { id: string; quantity: number };
type MonthlyCar = Pick<Car, 'id' | 'name' | 'priceMonth' | 'available'>;

export function monthlyOptions(cars: MonthlyCar[]) {
  return cars.filter(car => car.available && Number.isSafeInteger(car.priceMonth) && Number(car.priceMonth) > 0)
    .sort((a, b) => Number(a.priceMonth) - Number(b.priceMonth));
}

export function fleetBudget(cars: MonthlyCar[], items: FleetItem[], months: number) {
  const options = monthlyOptions(cars);
  const lines = items.map(({ id, quantity }) => {
    // A missing selection must never silently switch an existing quote to another model.
    const car = id ? options.find(option => option.id === id) : undefined;
    const unit = car?.priceMonth ?? null;
    return { id, quantity, name: car?.name ?? 'Cần tư vấn chọn xe', unit, cost: unit ? unit * quantity : null };
  });
  const count = items.reduce((sum, item) => sum + item.quantity, 0);
  const unavailable = lines.some(line => line.id && !line.unit);
  const valid = !unavailable && items.length > 0 && items.length <= 3 && count <= 50 &&
    items.every(item => Number.isInteger(item.quantity) && item.quantity >= 1) &&
    new Set(items.map(item => item.id)).size === items.length && RENTAL_MONTH_OPTIONS.includes(months);
  const monthly = valid && lines.every(line => line.unit) ? lines.reduce((sum, line) => sum + Number(line.cost), 0) : null;
  return { lines, count, valid, unavailable, monthly, total: monthly ? monthly * months : null };
}
