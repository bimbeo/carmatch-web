export type AirportLegDirection = 'to_airport' | 'from_airport';
export type AirportDirection = AirportLegDirection | 'round_trip';
export type AirportTerminal = 'T1' | 'T2' | 'unknown';
export type AirportVehicle = 'five' | 'seven' | 'mpv';
export type AirportContactChannel = 'phone' | 'zalo' | 'email';
export interface AirportLeg {
  direction: AirportLegDirection;
  date: string;
  time: string;
  address: string;
  terminal: AirportTerminal;
  flight_code: string;
}
export interface AirportTrip {
  direction: AirportDirection;
  legs: AirportLeg[];
  passengers: number;
  large_bags: number;
  cabin_bags: number | null;
  vehicle_preference: AirportVehicle | null;
}
export interface AirportContact {
  name: string;
  phone: string;
  email: string;
  channel: AirportContactChannel;
  notes: string;
  consent: boolean;
}
export interface AirportLeadRequest extends AirportTrip, AirportContact {
  attribution?: Record<string, unknown> | null;
  website?: string;
}
export const AIRPORT_PATH: '/xe-san-bay-noi-bai';
export const AIRPORT_SERVICE: 'airport_transfer';
export const AIRPORT_TIME_ZONE: 'Asia/Ho_Chi_Minh';
export const AIRPORT_DIRECTIONS: Record<AirportDirection, string>;
export const AIRPORT_TERMINALS: Record<AirportTerminal, string>;
export const AIRPORT_VEHICLES: Record<AirportVehicle, string>;
export function airportLegDirections(direction: AirportDirection): AirportLegDirection[];
export function airportLocalTime(date: string, time: string): string | null;
export function validateAirportTrip(trip: AirportTrip, now?: Date | null): Record<string, string>;
export function normalizeAirportPhone(value: string): string | null;
export function validateAirportContact(contact: AirportContact): Record<string, string>;
