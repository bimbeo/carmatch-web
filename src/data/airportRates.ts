import type { AirportDirection, AirportTrip, AirportVehicle } from './airportTransfer.mjs';

export interface AirportPublicRate {
  id: string;
  direction: AirportDirection;
  area: string;
  vehicle: AirportVehicle;
  kind: 'reference' | 'published';
  amountVnd: number;
  startsOn: string;
  endsOn: string;
  coverage: string;
  included: string[];
  additional: string[];
}

// Add only rows approved for public use by Airport Ops. An empty list enables
// the existing trip-specific quote workflow on the website.
export const airportPublicRates: readonly AirportPublicRate[] = [];

export function matchingAirportRates(trip: AirportTrip, area: string | null, available: readonly AirportPublicRate[] = airportPublicRates) {
  if (!area || !trip.legs.length) return [];
  const areaName = area.toLocaleLowerCase('vi');
  if (!trip.legs.every((leg) => {
    const address = leg.address.trim().toLocaleLowerCase('vi');
    return address === areaName || address.startsWith(areaName + ',');
  })) return [];

  return available.filter((rate) => rate.area === area && rate.direction === trip.direction &&
    trip.legs.every((leg) => leg.date >= rate.startsOn && leg.date <= rate.endsOn));
}

export function formatAirportRate(amountVnd: number) {
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amountVnd);
}
