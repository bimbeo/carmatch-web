import type { Car } from './cars';

export function vfRental(car: Pick<Car, 'name' | 'color' | 'variant' | 'model_year' | 'price' | 'kmPerDay' | 'priceMonth' | 'seats'>): {
  family: '3' | '5' | '8';
  label: string;
  color?: string;
  title: string;
  description: string;
} | null;
