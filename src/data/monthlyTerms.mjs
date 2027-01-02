// Used by the article calculators, both quote pages and lead validation.
export const RENTAL_MONTH_OPTIONS = [1, 2, 3, 6, 12];

// Monthly rates exclude VAT. Apply this estimate to rent only, never to deposits.
const MONTHLY_VAT_PERCENT = 10;
export const MONTHLY_VAT_LABEL = `${MONTHLY_VAT_PERCENT}%`;

export function estimatedMonthlyVat(beforeTax) {
  return Math.round(beforeTax * MONTHLY_VAT_PERCENT / 100);
}

export function monthlyDeposit(name) {
  const model = name.toLowerCase().replace(/\s+/g, '');
  if (model.includes('vf3') || model.includes('fadil')) return 15000000;
  if (model.includes('vf5')) return 20000000;
  if (model.includes('vf6') || model.includes('xpander')) return 25000000;
  if (model.includes('vf7') || model.includes('creta')) return 30000000;
  return null;
}
