import { FilterState } from '../types/career';

export type SalaryFilterPeriod = 'month' | 'year';

export interface SalaryRangeConfig {
  symbol: string;
  maxLimit: number;
  step: number;
  label: string;
}

const MONTHLY_CURRENCY_LIMITS: Record<
  FilterState['currency'],
  { symbol: string; maxLimit: number; step: number; label: string }
> = {
  ALL: { symbol: '$', maxLimit: 20000, step: 250, label: 'All Currencies ($ USD Base)' },
  USD: { symbol: '$', maxLimit: 20000, step: 250, label: 'USD ($) · US Dollar' },
  NGN: { symbol: '₦', maxLimit: 30000000, step: 250000, label: 'NGN (₦) · Nigeria' },
  GHS: { symbol: 'GH₵', maxLimit: 300000, step: 2500, label: 'GHS (GH₵) · Ghana' },
  KES: { symbol: 'KSh', maxLimit: 2600000, step: 25000, label: 'KES (KSh) · Kenya' },
  RWF: { symbol: 'RF', maxLimit: 28000000, step: 250000, label: 'RWF (RF) · Rwanda' },
  ZAR: { symbol: 'R', maxLimit: 350000, step: 5000, label: 'ZAR (R) · South Africa' },
};

export function getSalaryRangeBounds(
  currency: FilterState['currency'],
  period: SalaryFilterPeriod = 'month'
): SalaryRangeConfig {
  const base = MONTHLY_CURRENCY_LIMITS[currency] || MONTHLY_CURRENCY_LIMITS.ALL;
  if (period === 'year') {
    return {
      symbol: base.symbol,
      maxLimit: base.maxLimit * 12,
      step: base.step * 12,
      label: base.label,
    };
  }
  return base;
}

export function formatCompactSalaryTick(amount: number, symbol: string): string {
  if (amount <= 0) return `${symbol}0`;
  if (amount >= 1_000_000) {
    const val = amount / 1_000_000;
    return `${symbol}${Number.isInteger(val) ? val : val.toFixed(1)}M`;
  }
  if (amount >= 1_000) {
    const val = amount / 1_000;
    return `${symbol}${Number.isInteger(val) ? val : val.toFixed(1)}k`;
  }
  return `${symbol}${amount.toLocaleString()}`;
}
