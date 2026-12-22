export interface BookingPickupLocation {
  id: string;
  name: string;
  address: string;
  mapUrl: string;
}

export const BOOKING_PICKUP_LOCATIONS: BookingPickupLocation[];
export const RENTAL_PICKUP_AREAS: readonly { id: string; label: string }[];
