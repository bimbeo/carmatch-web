import { BOOKING_PICKUP_LOCATIONS, DELIVERY_FEE_PER_WAY } from '../data/bookingPickupLocations.ts';

export const AIRPORT_DELIVERY_FEE_PER_WAY = 250_000;

export interface Handover {
  mode: 'self' | 'airport' | 'delivery';
  direction: 'pickup' | 'return' | 'roundtrip';
  point: string;
}

export function parseDirection(params: URLSearchParams): Handover['direction'] {
  const direction = params.get('direction');
  return direction === 'pickup' || direction === 'return' ? direction : 'roundtrip';
}

export function readHandover(params: URLSearchParams): Handover {
  const hub = params.get('hub');
  const mode = hub === 'noi-bai' ? 'airport' : hub === 'delivery' ? 'delivery' : 'self';
  const point = mode === 'self' ? hub : params.get('point');
  return {
    mode, direction: mode === 'self' ? 'roundtrip' : parseDirection(params),
    point: BOOKING_PICKUP_LOCATIONS.find(location => location.id === point)?.id ?? BOOKING_PICKUP_LOCATIONS[0].id,
  };
}

export function setHandoverParams(params: URLSearchParams, { mode, direction, point }: Handover) {
  params.set('hub', mode === 'self' ? point : mode === 'airport' ? 'noi-bai' : 'delivery');
  if (mode !== 'self') params.set('direction', direction);
  else params.delete('direction');
  if (mode !== 'self' && direction !== 'roundtrip' && point) params.set('point', point);
  else params.delete('point');
}

export function handoverCost({ mode, direction }: Handover) {
  const rate = mode === 'airport' ? AIRPORT_DELIVERY_FEE_PER_WAY : mode === 'delivery' ? DELIVERY_FEE_PER_WAY : 0;
  return rate * (direction === 'roundtrip' ? 2 : 1);
}
