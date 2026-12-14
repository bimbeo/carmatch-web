import { useEffect, useState } from 'react';
import { loadHolidayRules, type HolidayPricingRule } from '@/lib/rentalPricing';

export function useDailyRates() {
  const [rules, setRules] = useState<HolidayPricingRule[] | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let active = true;
    loadHolidayRules()
      .then((data) => {
        if (active) setRules(data);
      })
      .catch(() => {
        if (active) setFailed(true);
      });
    return () => {
      active = false;
    };
  }, []);
  return { rules, failed };
}
