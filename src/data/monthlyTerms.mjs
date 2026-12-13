// Used by the article calculators, both quote pages and lead validation.
export const RENTAL_MONTH_OPTIONS = [1, 2, 3, 6, 12];

// Current monthly quotes exclude VAT. Confirm the rate again at invoicing.
export function estimatedMonthlyVat(beforeTax) {
  return Math.round(beforeTax * 0.08);
}

export function monthlyDeposit(name) {
  const model = name.toLowerCase().replace(/\s+/g, '');
  if (model.includes('vf3') || model.includes('fadil')) return 15000000;
  if (model.includes('vf5')) return 20000000;
  if (model.includes('vf6') || model.includes('xpander')) return 25000000;
  if (model.includes('vf7') || model.includes('creta')) return 30000000;
  return null;
}
