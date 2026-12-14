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
  strollers?: number | null;
  child_seats?: number | null;
  vehicle_preference: AirportVehicle | null;
}
export interface AirportContact {
  name: string;
  phone: string;
  email: string;
  channel: AirportContactChannel;
  notes: string;
}
export interface AirportLeadRequest extends AirportTrip, AirportContact {
  source_page?: typeof AIRPORT_EN_PATH | typeof AIRPORT_PATH | typeof NINH_BINH_EN_PATH;
  consent?: boolean;
  attribution?: Record<string, unknown> | null;
  website?: string;
}
export const AIRPORT_PATH: '/xe-san-bay-noi-bai';
export const AIRPORT_EN_PATH: '/en/hanoi-airport-transfer';
export const NINH_BINH_EN_PATH: '/en/noi-bai-airport-to-ninh-binh-private-transfer';
export const AIRPORT_QUOTE_PATHS: readonly string[];
export function airportLanguages(path: string): { vi: string; en: string } | undefined;
export const AIRPORT_SERVICE: 'airport_transfer';
export const AIRPORT_TIME_ZONE: 'Asia/Ho_Chi_Minh';
export const AIRPORT_WEB_EVENTS: readonly string[];
export const AIRPORT_DIRECTIONS: Record<AirportDirection, string>;
export const AIRPORT_TERMINALS: Record<AirportTerminal, string>;
export const AIRPORT_VEHICLES: Record<AirportVehicle, string>;
export const AIRPORT_AREAS: string[];
export const AIRPORT_INTERCITY_AREAS: Record<'ninhbinh' | 'halong', string[]>;
export const AIRPORT_VEHICLE_GUIDES: Record<AirportVehicle, { fit: string; detail: string }>;
export function airportLegDirections(direction: AirportDirection): AirportLegDirection[];
export function airportLocalTime(date: string, time: string): string | null;
export const AIRPORT_LOAD_FIELDS: readonly [keyof AirportLoad, string, number, number, number][];
type AirportLoad = Record<'passengers' | 'large_bags' | 'cabin_bags' | 'strollers', number>;
export function airportLoadFromQuery(params: URLSearchParams): AirportLoad | null;
export function airportScheduleFromQuery(params: URLSearchParams, now?: Date): Pick<AirportLeg, 'date' | 'time' | 'direction' | 'terminal'> & { area: string } | null;
export function airportVehicleFit(trip: AirportTrip | AirportLoad): AirportVehicle[];
export function validateAirportSchedule(trip: AirportTrip, now?: Date | null): Record<string, string>;
export function validateAirportOptions(trip: AirportTrip): Record<string, string>;
export function validateAirportTrip(trip: AirportTrip, now?: Date | null): Record<string, string>;
export function normalizeAirportPhone(value: string): string | null;
export function validateAirportContact(contact: AirportContact): Record<string, string>;
