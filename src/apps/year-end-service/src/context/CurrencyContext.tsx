import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { CurrencyCode, CurrencyConfig } from '../types';
import { CURRENCIES, CURRENCY_LIST } from '../data/currencies';
import { PREFERENCE_STORAGE_KEYS, readStorage, writeStorage } from '../utils/storage';

export interface CurrencyContextType {
  selectedCurrency: CurrencyCode;
  setSelectedCurrency: (code: CurrencyCode) => void;
  currencyConfig: CurrencyConfig;
  allCurrencies: CurrencyConfig[];
  symbol: string;
  code: CurrencyCode;
  flag: string;
  rateAgainstUSD: number;
  
  // Dynamic conversions & formatters
  convertFromUSD: (usdAmount: number) => number;
  formatFromUSD: (usdAmount: number, options?: { compact?: boolean; decimals?: number }) => string;
  
  convertFromNGN: (ngnAmount: number) => number;
  formatFromNGN: (ngnAmount: number, options?: { compact?: boolean; decimals?: number }) => string;
}

const CurrencyContext = createContext<CurrencyContextType | undefined>(undefined);

const CURRENCY_STORAGE_KEY = PREFERENCE_STORAGE_KEYS.currency;

// Baseline USD to NGN rate for cross-conversion
const BASELINE_NGN_PER_USD = 1550;

const isValidCurrencyCode = (value: string | null): value is CurrencyCode =>
  Boolean(value && Object.prototype.hasOwnProperty.call(CURRENCIES, value));

export const CurrencyProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [selectedCurrency, setSelectedCurrencyState] = useState<CurrencyCode>(() => {
    const globalSaved = typeof window !== 'undefined' ? localStorage.getItem('msmebooks-currency')?.toUpperCase() ?? null : null;
    if (isValidCurrencyCode(globalSaved)) {
      return globalSaved;
    }
    const saved = readStorage(CURRENCY_STORAGE_KEY);
    if (isValidCurrencyCode(saved)) {
      return saved;
    }
    return 'NGN';
  });

  useEffect(() => {
    writeStorage(CURRENCY_STORAGE_KEY, selectedCurrency);
  }, [selectedCurrency]);

  // Keep currency synchronized across browser tabs/windows
  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key === CURRENCY_STORAGE_KEY && isValidCurrencyCode(event.newValue)) {
        setSelectedCurrencyState(event.newValue);
      }
    };
    const onGlobal = (e: Event) => {
      const code = String((e as CustomEvent<string>).detail || '').toUpperCase();
      if (isValidCurrencyCode(code)) setSelectedCurrencyState(code);
    };
    window.addEventListener('storage', handleStorage);
    window.addEventListener('msme:currency', onGlobal);
    return () => {
      window.removeEventListener('storage', handleStorage);
      window.removeEventListener('msme:currency', onGlobal);
    };
  }, []);

  const setSelectedCurrency = useCallback((code: CurrencyCode) => {
    if (isValidCurrencyCode(code)) {
      setSelectedCurrencyState(code);
      writeStorage(CURRENCY_STORAGE_KEY, code);
    }
  }, []);

  const currencyConfig = useMemo(() => {
    return CURRENCIES[selectedCurrency] || CURRENCIES.NGN;
  }, [selectedCurrency]);

  const convertFromUSD = useCallback(
    (usdAmount: number): number => {
      return usdAmount * currencyConfig.rateAgainstUSD;
    },
    [currencyConfig]
  );

  const formatFromUSD = useCallback(
    (usdAmount: number, options?: { compact?: boolean; decimals?: number }): string => {
      const converted = convertFromUSD(usdAmount);
      return currencyConfig.format(converted, options);
    },
    [convertFromUSD, currencyConfig]
  );

  const convertFromNGN = useCallback(
    (ngnAmount: number): number => {
      if (selectedCurrency === 'NGN') {
        return ngnAmount;
      }
      const usdEquivalent = ngnAmount / BASELINE_NGN_PER_USD;
      return convertFromUSD(usdEquivalent);
    },
    [selectedCurrency, convertFromUSD]
  );

  const formatFromNGN = useCallback(
    (ngnAmount: number, options?: { compact?: boolean; decimals?: number }): string => {
      if (selectedCurrency === 'NGN') {
        return currencyConfig.format(ngnAmount, options);
      }
      const converted = convertFromNGN(ngnAmount);
      return currencyConfig.format(converted, options);
    },
    [selectedCurrency, currencyConfig, convertFromNGN]
  );

  const value: CurrencyContextType = useMemo(
    () => ({
      selectedCurrency,
      setSelectedCurrency,
      currencyConfig,
      allCurrencies: CURRENCY_LIST,
      symbol: currencyConfig.symbol,
      code: currencyConfig.code,
      flag: currencyConfig.flag,
      rateAgainstUSD: currencyConfig.rateAgainstUSD,
      convertFromUSD,
      formatFromUSD,
      convertFromNGN,
      formatFromNGN,
    }),
    [
      selectedCurrency,
      setSelectedCurrency,
      currencyConfig,
      convertFromUSD,
      formatFromUSD,
      convertFromNGN,
      formatFromNGN,
    ]
  );

  return (
    <CurrencyContext.Provider value={value}>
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
