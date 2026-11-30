import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import {
  CurrencyCode,
  CurrencyDefinition,
  PricingInfo,
  BillingCycle,
  SubscriptionPricingDetails,
} from '../types/marketplace';
import {
  SUPPORTED_CURRENCIES,
  getCurrencyDefinition,
  formatMoney as formatMoneyUtil,
  formatAppPrice as formatAppPriceUtil,
  getSubscriptionPricingDetails as getSubscriptionPricingDetailsUtil,
  convertFromNGN,
  YEARLY_DISCOUNT_PERCENT,
} from '../utils/currencyRates';

interface CurrencyContextType {
  currency: CurrencyCode;
  currencyInfo: CurrencyDefinition;
  setCurrency: (code: CurrencyCode) => void;
  formatMoney: (
    amountInNGN: number,
    options?: {
      compact?: boolean;
      hideSymbol?: boolean;
      decimalsOverride?: number;
    }
  ) => string;
  formatAppPrice: (pricing: PricingInfo, cycleOverride?: BillingCycle) => string;
  getSubscriptionPricing: (pricing: PricingInfo, cycleOverride?: BillingCycle) => SubscriptionPricingDetails;
  convertAmount: (amountInNGN: number) => number;
  supportedCurrencies: CurrencyDefinition[];
  billingCycle: BillingCycle;
  setBillingCycle: (cycle: BillingCycle) => void;
  toggleBillingCycle: () => void;
  yearlyDiscountPercent: number;
}

const CurrencyContext = createContext<CurrencyContextType | undefined>(undefined);

export const CurrencyProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currency, setCurrencyState] = useState<CurrencyCode>(() => {
    try {
      const saved = (localStorage.getItem('msmebooks-currency') || localStorage.getItem('msmebooks_currency'))?.toUpperCase();
      if (saved && SUPPORTED_CURRENCIES.some((c) => c.code === saved)) {
        return saved as CurrencyCode;
      }
    } catch {}
    return 'NGN';
  });

  const [billingCycle, setBillingCycleState] = useState<BillingCycle>(() => {
    try {
      const saved = localStorage.getItem('msmebooks_billing_cycle');
      if (saved === 'monthly' || saved === 'yearly') {
        return saved;
      }
    } catch {}
    return 'monthly';
  });

  const setCurrency = (code: CurrencyCode) => {
    setCurrencyState(code);
    try {
      localStorage.setItem('msmebooks_currency', code);
      if (localStorage.getItem('msmebooks-currency') !== code) {
        localStorage.setItem('msmebooks-currency', code);
        window.dispatchEvent(new CustomEvent('msme:currency', { detail: code }));
      }
    } catch {}
  };

  useEffect(() => {
    const onGlobal = (e: Event) => {
      const code = String((e as CustomEvent<string>).detail || '').toUpperCase();
      if (SUPPORTED_CURRENCIES.some((c) => c.code === code)) {
        setCurrencyState(code as CurrencyCode);
      }
    };
    window.addEventListener('msme:currency', onGlobal);
    return () => window.removeEventListener('msme:currency', onGlobal);
  }, []);

  const setBillingCycle = (cycle: BillingCycle) => {
    setBillingCycleState(cycle);
    try {
      localStorage.setItem('msmebooks_billing_cycle', cycle);
    } catch {}
  };

  const toggleBillingCycle = () => {
    setBillingCycleState((prev) => {
      const next = prev === 'monthly' ? 'yearly' : 'monthly';
      try {
        localStorage.setItem('msmebooks_billing_cycle', next);
      } catch {}
      return next;
    });
  };

  const currencyInfo = useMemo(() => getCurrencyDefinition(currency), [currency]);

  const formatMoney = (
    amountInNGN: number,
    options?: {
      compact?: boolean;
      hideSymbol?: boolean;
      decimalsOverride?: number;
    }
  ) => {
    return formatMoneyUtil(amountInNGN, currency, options);
  };

  const formatAppPrice = (pricing: PricingInfo, cycleOverride?: BillingCycle) => {
    return formatAppPriceUtil(pricing, currency, cycleOverride ?? billingCycle);
  };

  const getSubscriptionPricing = (pricing: PricingInfo, cycleOverride?: BillingCycle) => {
    return getSubscriptionPricingDetailsUtil(pricing, currency, cycleOverride ?? billingCycle);
  };

  const convertAmount = (amountInNGN: number) => {
    return convertFromNGN(amountInNGN, currency);
  };

  const value = {
    currency,
    currencyInfo,
    setCurrency,
    formatMoney,
    formatAppPrice,
    getSubscriptionPricing,
    convertAmount,
    supportedCurrencies: SUPPORTED_CURRENCIES,
    billingCycle,
    setBillingCycle,
    toggleBillingCycle,
    yearlyDiscountPercent: YEARLY_DISCOUNT_PERCENT,
  };

  return <CurrencyContext.Provider value={value}>{children}</CurrencyContext.Provider>;
};

export function useCurrency(): CurrencyContextType {
  const context = useContext(CurrencyContext);
  if (!context) {
    throw new Error('useCurrency must be used within a CurrencyProvider');
  }
  return context;
}
