import { CurrencyCode, CurrencyConfig } from '../types';

/**
 * Standard formatting helper supporting compact (K, M, B) notations
 * and localized comma separation.
 */
function createFormatter(
  symbol: string,
  isSuffix = false,
  locale = 'en-US'
): (amount: number, options?: { compact?: boolean; decimals?: number }) => string {
  return (amount: number, options?: { compact?: boolean; decimals?: number }): string => {
    const isNegative = amount < 0;
    const abs = Math.abs(amount);
    const sign = isNegative ? '-' : '';

    if (options?.compact) {
      let compactVal: string;
      if (abs >= 1_000_000_000) {
        compactVal = (abs / 1_000_000_000).toFixed(1).replace(/\.0$/, '') + 'B';
      } else if (abs >= 1_000_000) {
        compactVal = (abs / 1_000_000).toFixed(1).replace(/\.0$/, '') + 'M';
      } else if (abs >= 1_000) {
        compactVal = (abs / 1_000).toFixed(1).replace(/\.0$/, '') + 'K';
      } else {
        compactVal = Math.round(abs).toLocaleString(locale);
      }
      return isSuffix ? `${sign}${compactVal} ${symbol.trim()}` : `${sign}${symbol}${compactVal}`;
    }

    const decimals = options?.decimals !== undefined 
      ? options.decimals 
      : (abs > 0 && abs < 100 && abs % 1 !== 0 ? 2 : 0);

    const formattedNum = abs.toLocaleString(locale, {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    });

    return isSuffix ? `${sign}${formattedNum} ${symbol.trim()}` : `${sign}${symbol}${formattedNum}`;
  };
}

export const CURRENCIES: Record<CurrencyCode, CurrencyConfig> = {
  NGN: {
    code: 'NGN',
    name: 'Nigerian Naira',
    symbol: '₦',
    flag: '🇳🇬',
    region: 'West Africa',
    rateAgainstUSD: 1550,
    format: createFormatter('₦', false, 'en-NG'),
  },
  USD: {
    code: 'USD',
    name: 'US Dollar',
    symbol: '$',
    flag: '🇺🇸',
    region: 'Global Reserves',
    rateAgainstUSD: 1,
    format: createFormatter('$', false, 'en-US'),
  },
  GBP: {
    code: 'GBP',
    name: 'British Pound',
    symbol: '£',
    flag: '🇬🇧',
    region: 'Global Reserves',
    rateAgainstUSD: 0.79,
    format: createFormatter('£', false, 'en-GB'),
  },
  KES: {
    code: 'KES',
    name: 'Kenyan Shilling',
    symbol: 'KSh ',
    flag: '🇰🇪',
    region: 'East Africa',
    rateAgainstUSD: 130,
    format: createFormatter('KSh ', false, 'en-KE'),
  },
  ZAR: {
    code: 'ZAR',
    name: 'South African Rand',
    symbol: 'R ',
    flag: '🇿🇦',
    region: 'Southern Africa',
    rateAgainstUSD: 18.2,
    format: createFormatter('R ', false, 'en-ZA'),
  },
  GHS: {
    code: 'GHS',
    name: 'Ghanaian Cedi',
    symbol: 'GH₵',
    flag: '🇬🇭',
    region: 'West Africa',
    rateAgainstUSD: 15.5,
    format: createFormatter('GH₵', false, 'en-GH'),
  },
  MAD: {
    code: 'MAD',
    name: 'Moroccan Dirham',
    symbol: 'MAD ',
    flag: '🇲🇦',
    region: 'North Africa',
    rateAgainstUSD: 10.0,
    format: createFormatter('MAD ', false, 'fr-MA'),
  },
  XAF: {
    code: 'XAF',
    name: 'Central African CFA',
    symbol: 'FCFA ',
    flag: '🇨🇲',
    region: 'Central Africa',
    rateAgainstUSD: 605,
    format: createFormatter('FCFA ', false, 'fr-CM'),
  },
  AED: {
    code: 'AED',
    name: 'UAE Dirham',
    symbol: 'AED ',
    flag: '🇦🇪',
    region: 'Middle East',
    rateAgainstUSD: 3.67,
    format: createFormatter('AED ', false, 'en-AE'),
  },
  UGX: {
    code: 'UGX',
    name: 'Ugandan Shilling',
    symbol: 'USh ',
    flag: '🇺🇬',
    region: 'East Africa',
    rateAgainstUSD: 3700,
    format: createFormatter('USh ', false, 'en-UG'),
  },
  TZS: {
    code: 'TZS',
    name: 'Tanzanian Shilling',
    symbol: 'TSh ',
    flag: '🇹🇿',
    region: 'East Africa',
    rateAgainstUSD: 2600,
    format: createFormatter('TSh ', false, 'en-TZ'),
  },
  RWF: {
    code: 'RWF',
    name: 'Rwandan Franc',
    symbol: 'RF ',
    flag: '🇷🇼',
    region: 'East Africa',
    rateAgainstUSD: 1380,
    format: createFormatter('RF ', false, 'en-RW'),
  },
  ZMW: {
    code: 'ZMW',
    name: 'Zambian Kwacha',
    symbol: 'ZK ',
    flag: '🇿🇲',
    region: 'Southern Africa',
    rateAgainstUSD: 27.5,
    format: createFormatter('ZK ', false, 'en-ZM'),
  },
  EGP: {
    code: 'EGP',
    name: 'Egyptian Pound',
    symbol: 'E£ ',
    flag: '🇪🇬',
    region: 'North Africa',
    rateAgainstUSD: 49.0,
    format: createFormatter('E£ ', false, 'ar-EG'),
  },
  ZIP: {
    code: 'ZIP',
    name: 'Zimbabwe Gold (ZiG)',
    symbol: 'ZiG ',
    flag: '🇿🇼',
    region: 'Southern Africa',
    rateAgainstUSD: 27.0,
    format: createFormatter('ZiG ', false, 'en-ZW'),
  },
  EUR: {
    code: 'EUR',
    name: 'Euro',
    symbol: '€',
    flag: '🇪🇺',
    region: 'Global Reserves',
    rateAgainstUSD: 0.92,
    format: createFormatter('€', false, 'de-DE'),
  },
};

export const CURRENCY_LIST: CurrencyConfig[] = Object.values(CURRENCIES);

export const REGIONS_LIST = [
  'All Regions',
  'West Africa',
  'East Africa',
  'Southern Africa',
  'Central Africa',
  'North Africa',
  'Middle East',
  'Global Reserves',
] as const;
