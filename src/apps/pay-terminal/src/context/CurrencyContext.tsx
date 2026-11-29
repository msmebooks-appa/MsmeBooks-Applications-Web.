import React, { createContext, useContext, useState, useEffect } from 'react';

export interface CurrencyConfig {
  code: string;
  name: string;
  symbol: string;
  flag: string;
  rateToNgn: number; // 1 unit of this foreign currency = rateToNgn NGN
  popular?: boolean;
  region: 'Africa' | 'Global';
}

export const ALL_CURRENCIES: CurrencyConfig[] = [
  // Core African Trade Corridor
  {
    code: 'NGN',
    name: 'Nigerian Naira',
    symbol: '₦',
    flag: '🇳🇬',
    rateToNgn: 1,
    popular: true,
    region: 'Africa',
  },
  {
    code: 'GHS',
    name: 'Ghanaian Cedi',
    symbol: 'GH₵',
    flag: '🇬🇭',
    rateToNgn: 95,
    popular: true,
    region: 'Africa',
  },
  {
    code: 'ZAR',
    name: 'South African Rand',
    symbol: 'R ',
    flag: '🇿🇦',
    rateToNgn: 82,
    popular: true,
    region: 'Africa',
  },
  {
    code: 'KES',
    name: 'Kenyan Shilling',
    symbol: 'KSh ',
    flag: '🇰🇪',
    rateToNgn: 11.4,
    popular: true,
    region: 'Africa',
  },
  {
    code: 'UGX',
    name: 'Ugandan Shilling',
    symbol: 'USh ',
    flag: '🇺🇬',
    rateToNgn: 0.40,
    popular: true,
    region: 'Africa',
  },
  {
    code: 'ZiG',
    name: 'Zimbabwean Gold / Dollar',
    symbol: 'ZiG ',
    flag: '🇿🇼',
    rateToNgn: 55,
    popular: true,
    region: 'Africa',
  },
  {
    code: 'RWF',
    name: 'Rwandan Franc',
    symbol: 'FRw ',
    flag: '🇷🇼',
    rateToNgn: 1.10,
    popular: false,
    region: 'Africa',
  },
  {
    code: 'TZS',
    name: 'Tanzanian Shilling',
    symbol: 'TSh ',
    flag: '🇹🇿',
    rateToNgn: 0.57,
    popular: false,
    region: 'Africa',
  },
  {
    code: 'EGP',
    name: 'Egyptian Pound',
    symbol: 'E£ ',
    flag: '🇪🇬',
    rateToNgn: 30.5,
    popular: false,
    region: 'Africa',
  },
  {
    code: 'XOF',
    name: 'West African CFA Franc',
    symbol: 'CFA ',
    flag: '🇨🇮',
    rateToNgn: 2.48,
    popular: false,
    region: 'Africa',
  },
  {
    code: 'XAF',
    name: 'Central African CFA Franc',
    symbol: 'FCFA ',
    flag: '🇨🇲',
    rateToNgn: 2.48,
    popular: false,
    region: 'Africa',
  },
  {
    code: 'ZMW',
    name: 'Zambian Kwacha',
    symbol: 'ZK ',
    flag: '🇿🇲',
    rateToNgn: 54,
    popular: true,
    region: 'Africa',
  },
  {
    code: 'BWP',
    name: 'Botswana Pula',
    symbol: 'P ',
    flag: '🇧🇼',
    rateToNgn: 108,
    popular: false,
    region: 'Africa',
  },
  {
    code: 'NAD',
    name: 'Namibian Dollar',
    symbol: 'N$ ',
    flag: '🇳🇦',
    rateToNgn: 82,
    popular: false,
    region: 'Africa',
  },
  {
    code: 'MAD',
    name: 'Moroccan Dirham',
    symbol: 'DH ',
    flag: '🇲🇦',
    rateToNgn: 149,
    popular: false,
    region: 'Africa',
  },
  {
    code: 'ETB',
    name: 'Ethiopian Birr',
    symbol: 'Br ',
    flag: '🇪🇹',
    rateToNgn: 12.2,
    popular: false,
    region: 'Africa',
  },

  // Major Global Settlement Currencies
  {
    code: 'USD',
    name: 'US Dollar',
    symbol: '$',
    flag: '🇺🇸',
    rateToNgn: 1480,
    popular: true,
    region: 'Global',
  },
  {
    code: 'GBP',
    name: 'British Pound',
    symbol: '£',
    flag: '🇬🇧',
    rateToNgn: 1940,
    popular: true,
    region: 'Global',
  },
  {
    code: 'EUR',
    name: 'Euro',
    symbol: '€',
    flag: '🇪🇺',
    rateToNgn: 1630,
    popular: true,
    region: 'Global',
  },
  {
    code: 'CAD',
    name: 'Canadian Dollar',
    symbol: 'CA$',
    flag: '🇨🇦',
    rateToNgn: 1075,
    popular: false,
    region: 'Global',
  },
  {
    code: 'AED',
    name: 'UAE Dirham',
    symbol: 'AED ',
    flag: '🇦🇪',
    rateToNgn: 403,
    popular: false,
    region: 'Global',
  },
  {
    code: 'CNY',
    name: 'Chinese Yuan',
    symbol: '¥',
    flag: '🇨🇳',
    rateToNgn: 208,
    popular: false,
    region: 'Global',
  },
  {
    code: 'INR',
    name: 'Indian Rupee',
    symbol: '₹',
    flag: '🇮🇳',
    rateToNgn: 17.5,
    popular: false,
    region: 'Global',
  },
];

export const MAJOR_CURRENCIES: CurrencyConfig[] = ALL_CURRENCIES;
export const SUPPORTED_CURRENCIES: CurrencyConfig[] = ALL_CURRENCIES;

interface CurrencyContextType {
  currencyCode: string;
  activeCurrency: CurrencyConfig;
  setCurrencyCode: (code: string) => void;
  currencies: CurrencyConfig[];
  formatAmount: (baseNgnAmount: number, options?: { showCode?: boolean; decimals?: number }) => string;
  convertToCurrency: (baseNgnAmount: number, targetCode?: string) => number;
  convertFromCurrencyToNgn: (amountInSelectedCurrency: number, fromCode?: string) => number;
  formatDirect: (amountInSelectedCurrency: number, options?: { showCode?: boolean; decimals?: number }) => string;
}

const CurrencyContext = createContext<CurrencyContextType | undefined>(undefined);

export const CurrencyProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currencyCode, setCurrencyCodeState] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('msmebooks-currency') || localStorage.getItem('msmebooks_currency');
      if (saved && ALL_CURRENCIES.some((c) => c.code === saved)) {
        return saved;
      }
    }
    return 'NGN';
  });

  useEffect(() => {
    const onCurrency = (e: Event) => {
      const code = String((e as CustomEvent<string>).detail || '').toUpperCase();
      if (ALL_CURRENCIES.some((c) => c.code === code)) {
        setCurrencyCodeState(code);
      }
    };
    window.addEventListener('msme:currency', onCurrency);
    return () => window.removeEventListener('msme:currency', onCurrency);
  }, []);

  const activeCurrency =
    ALL_CURRENCIES.find((c) => c.code === currencyCode) || ALL_CURRENCIES[0];

  const setCurrencyCode = (code: string) => {
    if (ALL_CURRENCIES.some((c) => c.code === code)) {
      setCurrencyCodeState(code);
      if (typeof window !== 'undefined') {
        localStorage.setItem('msmebooks_currency', code);
        localStorage.setItem('msmebooks-currency', code);
      }
    }
  };

  const convertToCurrency = (baseNgnAmount: number, targetCode?: string): number => {
    const target = targetCode
      ? ALL_CURRENCIES.find((c) => c.code === targetCode) || activeCurrency
      : activeCurrency;

    if (target.code === 'NGN') return baseNgnAmount;
    return baseNgnAmount / target.rateToNgn;
  };

  const convertFromCurrencyToNgn = (
    amountInSelectedCurrency: number,
    fromCode?: string
  ): number => {
    const from = fromCode
      ? ALL_CURRENCIES.find((c) => c.code === fromCode) || activeCurrency
      : activeCurrency;

    if (from.code === 'NGN') return amountInSelectedCurrency;
    return amountInSelectedCurrency * from.rateToNgn;
  };

  const formatAmount = (
    baseNgnAmount: number,
    options?: { showCode?: boolean; decimals?: number }
  ): string => {
    const converted = convertToCurrency(baseNgnAmount);
    return formatDirect(converted, options);
  };

  const formatDirect = (
    amount: number,
    options?: { showCode?: boolean; decimals?: number }
  ): string => {
    // Zero-decimal currencies in retail practice
    const noDecimalCurrencies = ['NGN', 'UGX', 'TZS', 'RWF', 'XOF', 'XAF'];
    const isZeroDecimal = noDecimalCurrencies.includes(activeCurrency.code);
    const defaultDecimals = isZeroDecimal ? 0 : 2;
    const decimals = options?.decimals !== undefined ? options.decimals : defaultDecimals;

    const formattedNumber = amount.toLocaleString(undefined, {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    });

    const prefix = activeCurrency.symbol;
    const suffix = options?.showCode ? ` ${activeCurrency.code}` : '';

    return `${prefix}${formattedNumber}${suffix}`;
  };

  return (
    <CurrencyContext.Provider
      value={{
        currencyCode,
        activeCurrency,
        setCurrencyCode,
        currencies: ALL_CURRENCIES,
        formatAmount,
        convertToCurrency,
        convertFromCurrencyToNgn,
        formatDirect,
      }}
    >
      {children}
    </CurrencyContext.Provider>
  );
};

export const useCurrency = (): CurrencyContextType => {
  const context = useContext(CurrencyContext);
  if (!context) {
    throw new Error('useCurrency must be used within a CurrencyProvider');
  }
  return context;
};
