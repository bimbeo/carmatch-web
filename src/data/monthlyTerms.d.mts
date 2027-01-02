export const RENTAL_MONTH_OPTIONS: readonly number[];
export const MONTHLY_VAT_LABEL: string;
export function estimatedMonthlyVat(beforeTax: number): number;
export function monthlyDeposit(name: string): number | null;
