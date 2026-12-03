export const TET_RENTAL_SOURCE: 'tet_rental_2027';
export function isCivilDate(value: unknown): value is string;
export function vietnamDateTime(date: string, time: string): Date | null;
export function vietnamToday(now?: Date): string;
export function validateTetDates(selection: {
  pickup: string; pickupTime: string; returnDate: string; returnTime: string;
}, now?: Date): string;
