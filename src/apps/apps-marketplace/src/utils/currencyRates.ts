import {
  CurrencyCode,
  CurrencyDefinition,
  PricingInfo,
  BillingCycle,
  SubscriptionPricingDetails,
} from '../types/marketplace';

export const YEARLY_DISCOUNT_PERCENT = 20;

export const SUPPORTED_CURRENCIES: CurrencyDefinition[] = [
  {
    code: 'NGN',
    symbol: '₦',
    name: 'Nigerian Naira',
    flag: '🇳🇬',
    rateToNGN: 1.0,
    decimals: 0,
    countryName: 'Nigeria',
  },
  {
    code: 'USD',
    symbol: '$',
    name: 'US Dollar',
    flag: '🇺🇸',
    rateToNGN: 1 / 1550, // 1 USD = 1,550 NGN
    decimals: 2,
    countryName: 'United States',
  },
  {
    code: 'GBP',
    symbol: '£',
    name: 'British Pound',
    flag: '🇬🇧',
    rateToNGN: 0.78 / 1550, // 1 GBP ≈ 1,987 NGN
    decimals: 2,
    countryName: 'United Kingdom',
  },
  {
    code: 'EUR',
    symbol: '€',
    name: 'Euro',
    flag: '🇪🇺',
    rateToNGN: 0.92 / 1550, // 1 EUR ≈ 1,685 NGN
    decimals: 2,
    countryName: 'European Union',
  },
  {
    code: 'KES',
    symbol: 'KSh',
    name: 'Kenyan Shilling',
    flag: '🇰🇪',
    rateToNGN: 130 / 1550, // 1 KES ≈ 11.92 NGN
    decimals: 0,
    countryName: 'Kenya',
  },
  {
    code: 'ZAR',
    symbol: 'R',
    name: 'South African Rand',
    flag: '🇿🇦',
    rateToNGN: 18.2 / 1550, // 1 ZAR ≈ 85.16 NGN
    decimals: 2,
    countryName: 'South Africa',
  },
  {
    code: 'GHS',
    symbol: 'GH₵',
    name: 'Ghanaian Cedi',
    flag: '🇬🇭',
    rateToNGN: 15.5 / 1550, // 1 GHS ≈ 100 NGN
    decimals: 2,
    countryName: 'Ghana',
  },
  {
    code: 'MAD',
    symbol: 'MAD',
    name: 'Moroccan Dirham',
    flag: '🇲🇦',
    rateToNGN: 9.85 / 1550, // 1 MAD ≈ 157.36 NGN
    decimals: 2,
    countryName: 'Morocco',
  },
  {
    code: 'XAF',
    symbol: 'FCFA',
    name: 'Central African CFA',
    flag: '🇨🇲',
    rateToNGN: 605 / 1550, // 1 XAF ≈ 2.56 NGN
    decimals: 0,
    countryName: 'CEMAC Region',
  },
  {
    code: 'AED',
    symbol: 'AED',
    name: 'UAE Dirham',
    flag: '🇦🇪',
    rateToNGN: 3.67 / 1550, // 1 AED ≈ 422.34 NGN
    decimals: 2,
    countryName: 'United Arab Emirates',
  },
  {
    code: 'UGX',
    symbol: 'USh',
    name: 'Ugandan Shilling',
    flag: '🇺🇬',
    rateToNGN: 3720 / 1550, // 1 UGX ≈ 0.417 NGN
    decimals: 0,
    countryName: 'Uganda',
  },
  {
    code: 'TZS',
    symbol: 'TSh',
    name: 'Tanzanian Shilling',
    flag: '🇹🇿',
    rateToNGN: 2620 / 1550, // 1 TZS ≈ 0.592 NGN
    decimals: 0,
    countryName: 'Tanzania',
  },
  {
    code: 'RWF',
    symbol: 'RF',
    name: 'Rwandan Franc',
    flag: '🇷🇼',
    rateToNGN: 1350 / 1550, // 1 RWF ≈ 1.148 NGN
    decimals: 0,
    countryName: 'Rwanda',
  },
  {
    code: 'ZMW',
    symbol: 'ZK',
    name: 'Zambian Kwacha',
    flag: '🇿🇲',
    rateToNGN: 26.5 / 1550, // 1 ZMW ≈ 58.49 NGN
    decimals: 2,
    countryName: 'Zambia',
  },
  {
    code: 'EGP',
    symbol: 'E£',
    name: 'Egyptian Pound',
    flag: '🇪🇬',
    rateToNGN: 48.5 / 1550, // 1 EGP ≈ 31.96 NGN
    decimals: 2,
    countryName: 'Egypt',
  },
  {
    code: 'ZIP',
    symbol: 'ZiG',
    name: 'Zimbabwe Gold (ZiG)',
    flag: '🇿🇼',
    rateToNGN: 27.2 / 1550, // 1 ZIP ≈ 56.99 NGN
    decimals: 2,
    countryName: 'Zimbabwe',
  },
];

export const CURRENCY_MAP = new Map<CurrencyCode, CurrencyDefinition>(
  SUPPORTED_CURRENCIES.map((c) => [c.code, c])
);

export function getCurrencyDefinition(code: CurrencyCode): CurrencyDefinition {
  return CURRENCY_MAP.get(code) || SUPPORTED_CURRENCIES[0];
}

/**
 * Converts an amount from base NGN to the target currency.
 */
export function convertFromNGN(amountInNGN: number, targetCurrency: CurrencyCode): number {
  const currency = getCurrencyDefinition(targetCurrency);
  return amountInNGN * currency.rateToNGN;
}

/**
 * Formats a numeric currency value given base NGN amount and target currency.
 */
export function formatMoney(
  amountInNGN: number,
  targetCurrency: CurrencyCode,
  options?: {
    compact?: boolean;
    hideSymbol?: boolean;
    decimalsOverride?: number;
  }
): string {
  const currency = getCurrencyDefinition(targetCurrency);
  const converted = convertFromNGN(amountInNGN, targetCurrency);

  const decimals =
    options?.decimalsOverride !== undefined
      ? options.decimalsOverride
      : currency.decimals;

  if (options?.compact) {
    if (Math.abs(converted) >= 1_000_000) {
      const formattedNum = (converted / 1_000_000).toFixed(1);
      return options.hideSymbol
        ? `${formattedNum}M`
        : `${currency.symbol} ${formattedNum}M`.trim();
    }
    if (Math.abs(converted) >= 1_000) {
      const formattedNum = (converted / 1_000).toFixed(1);
      return options.hideSymbol
        ? `${formattedNum}k`
        : `${currency.symbol} ${formattedNum}k`.trim();
    }
  }

  const formattedNumber = converted.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });

  if (options?.hideSymbol) return formattedNumber;

  // Spacing conventions: short symbols ($, £, €, ₦) without space, lettered codes (KSh, GH₵, AED, etc.) with thin space
  const needsSpace = currency.symbol.length > 1;
  return needsSpace
    ? `${currency.symbol} ${formattedNumber}`
    : `${currency.symbol}${formattedNumber}`;
}

/**
 * Extracts numeric value from a price string like '₦7,500 / month' or '₦45,000 one-time'
 */
export function extractBaseAmountNGN(priceDisplay: string): number | null {
  // Look for ₦ followed by digits and commas
  const match = priceDisplay.match(/₦\s*([\d,]+(?:\.\d+)?)/);
  if (match) {
    const rawNum = match[1].replace(/,/g, '');
    const parsed = parseFloat(rawNum);
    return isNaN(parsed) ? null : parsed;
  }

  // Look for $ amounts if any
  const dollarMatch = priceDisplay.match(/\$\s*([\d,]+(?:\.\d+)?)/);
  if (dollarMatch) {
    const rawNum = dollarMatch[1].replace(/,/g, '');
    const parsed = parseFloat(rawNum);
    return isNaN(parsed) ? null : parsed * 1550; // Convert USD to base NGN
  }

  return null;
}

/**
 * Helper to determine if an app has recurring subscription pricing.
 */
export function isSubscriptionPricing(pricing: PricingInfo): boolean {
  if (pricing.model === 'Monthly subscription' || pricing.model === 'Annual subscription') {
    return true;
  }
  const lower = (pricing.priceDisplay || '').toLowerCase();
  return lower.includes('/ month') || lower.includes('/ mo') || lower.includes('/ year') || lower.includes('/ yr');
}

/**
 * Formats app pricing display according to active global currency and billing cycle.
 * When billingCycle is 'yearly' for subscription apps, applies a 20% discount.
 */
export function formatAppPrice(
  pricing: PricingInfo,
  targetCurrency: CurrencyCode,
  cycle: BillingCycle = 'monthly'
): string {
  const isSub = isSubscriptionPricing(pricing);
  const baseAmount = pricing.baseAmountNGN ?? extractBaseAmountNGN(pricing.priceDisplay);

  // If not a fixed amount or not a subscription
  if (baseAmount === null || baseAmount === 0) {
    return pricing.priceDisplay;
  }

  // If it's a non-subscription with fixed fee (e.g. one-time or per-SMS)
  if (!isSub) {
    if (targetCurrency === 'NGN') {
      return pricing.priceDisplay;
    }
    const currency = getCurrencyDefinition(targetCurrency);
    const converted = convertFromNGN(baseAmount, targetCurrency);
    const decimals = converted < 10 && currency.decimals > 0 ? 2 : currency.decimals;
    const formattedNum = converted.toLocaleString('en-US', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    });
    const needsSpace = currency.symbol.length > 1;
    const symbolPart = needsSpace ? `${currency.symbol} ` : currency.symbol;
    const convertedAmountStr = `${symbolPart}${formattedNum}`;

    if (pricing.priceDisplay.toLowerCase().includes('one-time')) {
      return `${convertedAmountStr} one-time`;
    }
    if (pricing.priceDisplay.toLowerCase().includes('per sms')) {
      return `${convertedAmountStr} per SMS`;
    }
    return convertedAmountStr;
  }

  // Subscription calculation (applying 20% discount when cycle === 'yearly')
  const isAnnualModel = pricing.model === 'Annual subscription' || pricing.priceDisplay.toLowerCase().includes('/ year');
  const discountMultiplier = cycle === 'yearly' ? 1 - YEARLY_DISCOUNT_PERCENT / 100 : 1.0;
  
  // Calculate effective amount in base NGN
  const effectiveAmountNGN = baseAmount * discountMultiplier;

  // Format in target currency
  const formattedAmount = formatMoney(effectiveAmountNGN, targetCurrency);

  if (isAnnualModel) {
    return `${formattedAmount} / year`;
  }
  return `${formattedAmount} / month`;
}

/**
 * Returns comprehensive breakdown of pricing terms, savings, and cadence comparisons.
 */
export function getSubscriptionPricingDetails(
  pricing: PricingInfo,
  targetCurrency: CurrencyCode,
  cycle: BillingCycle
): SubscriptionPricingDetails {
  const isSub = isSubscriptionPricing(pricing);
  const baseAmount = pricing.baseAmountNGN ?? extractBaseAmountNGN(pricing.priceDisplay);
  const isAnnualModel = pricing.model === 'Annual subscription' || pricing.priceDisplay.toLowerCase().includes('/ year');

  if (!isSub || baseAmount === null || baseAmount === 0) {
    return {
      model: pricing.model,
      isSubscription: false,
      cycle,
      discountPercent: YEARLY_DISCOUNT_PERCENT,
      isDiscounted: false,
      displayPrice: formatAppPrice(pricing, targetCurrency, 'monthly'),
      billingNote: pricing.billingNote || pricing.model,
    };
  }

  const isDiscounted = cycle === 'yearly';

  // Base amounts in NGN
  const monthlyBaseNGN = isAnnualModel ? baseAmount / 12 : baseAmount;
  const annualBaseNGN = isAnnualModel ? baseAmount : baseAmount * 12;

  // Discounted rates (20% OFF on yearly subscription)
  const effectiveMonthlyNGN = isDiscounted ? monthlyBaseNGN * (1 - YEARLY_DISCOUNT_PERCENT / 100) : monthlyBaseNGN;
  const effectiveAnnualNGN = isDiscounted ? annualBaseNGN * (1 - YEARLY_DISCOUNT_PERCENT / 100) : annualBaseNGN;
  const annualSavingsNGN = annualBaseNGN * (YEARLY_DISCOUNT_PERCENT / 100);

  const displayPrice = isAnnualModel
    ? `${formatMoney(effectiveAnnualNGN, targetCurrency)} / year`
    : `${formatMoney(effectiveMonthlyNGN, targetCurrency)} / month`;

  const strikeThroughPrice = isDiscounted
    ? isAnnualModel
      ? `${formatMoney(annualBaseNGN, targetCurrency)} / year`
      : `${formatMoney(monthlyBaseNGN, targetCurrency)} / month`
    : undefined;

  const annualTotalFormatted = `${formatMoney(effectiveAnnualNGN, targetCurrency)} / year`;
  const originalAnnualTotalFormatted = `${formatMoney(annualBaseNGN, targetCurrency)} / year`;
  const annualSavingsFormatted = `Save ${formatMoney(annualSavingsNGN, targetCurrency)} / year`;

  return {
    model: pricing.model,
    isSubscription: true,
    cycle,
    discountPercent: YEARLY_DISCOUNT_PERCENT,
    isDiscounted,
    displayPrice,
    strikeThroughPrice,
    annualTotalFormatted,
    originalAnnualTotalFormatted,
    annualSavingsFormatted,
    savingsBadgeText: `Save ${YEARLY_DISCOUNT_PERCENT}%`,
    billingNote: isDiscounted
      ? `Billed annually at ${annualTotalFormatted} with 20% discount applied (saving ${formatMoney(annualSavingsNGN, targetCurrency)}/yr).`
      : `Billed monthly. Switch to yearly anytime to save 20%.`,
  };
}

/**
 * Returns exchange rate description relative to 1 unit of foreign currency vs NGN
 */
export function getExchangeRateSummary(currency: CurrencyDefinition): string {
  if (currency.code === 'NGN') return 'Base Ledger Currency (1.00)';
  const ngnPerUnit = 1 / currency.rateToNGN;
  return `1 ${currency.code} ≈ ₦${ngnPerUnit.toLocaleString('en-US', {
    maximumFractionDigits: 2,
    minimumFractionDigits: 2,
  })}`;
}

/**
 * Computes gross (before yearly discount) and cycle-adjusted NGN amounts for checkout.
 * All marketplace catalog amounts are VAT-exclusive.
 */
export function getAppCheckoutAmountsNGN(
  pricing: PricingInfo,
  cycle: BillingCycle
): {
  grossAmountNGN: number;
  cycleAdjustedNGN: number;
  yearlyDiscountNGN: number;
  isRecurring: boolean;
  periodLabel: string;
} {
  const isSub = isSubscriptionPricing(pricing);
  const baseAmount = pricing.baseAmountNGN ?? extractBaseAmountNGN(pricing.priceDisplay);

  if (!baseAmount || baseAmount <= 0) {
    return {
      grossAmountNGN: 0,
      cycleAdjustedNGN: 0,
      yearlyDiscountNGN: 0,
      isRecurring: isSub,
      periodLabel: pricing.model === 'Usage-based' ? 'Usage-based' : pricing.model,
    };
  }

  if (!isSub) {
    return {
      grossAmountNGN: baseAmount,
      cycleAdjustedNGN: baseAmount,
      yearlyDiscountNGN: 0,
      isRecurring: false,
      periodLabel: pricing.priceDisplay.toLowerCase().includes('one-time') ? 'One-time' : 'Per usage',
    };
  }

  const isAnnualModel =
    pricing.model === 'Annual subscription' ||
    (pricing.priceDisplay || '').toLowerCase().includes('/ year');

  const monthlyBaseNGN = isAnnualModel ? baseAmount / 12 : baseAmount;
  const annualBaseNGN = isAnnualModel ? baseAmount : baseAmount * 12;

  if (cycle === 'yearly') {
    const discountedAnnual = Math.round(annualBaseNGN * (1 - YEARLY_DISCOUNT_PERCENT / 100));
    return {
      grossAmountNGN: Math.round(annualBaseNGN),
      cycleAdjustedNGN: discountedAnnual,
      yearlyDiscountNGN: Math.round(annualBaseNGN) - discountedAnnual,
      isRecurring: true,
      periodLabel: 'Annual (20% Off)',
    };
  }

  return {
    grossAmountNGN: Math.round(monthlyBaseNGN),
    cycleAdjustedNGN: Math.round(monthlyBaseNGN),
    yearlyDiscountNGN: 0,
    isRecurring: true,
    periodLabel: 'Monthly',
  };
}


