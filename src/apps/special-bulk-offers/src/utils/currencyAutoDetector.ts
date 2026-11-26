import { CurrencyConfig, PaymentGatewayRegion } from '../types';

export interface LocationPreset {
  country: string;
  region: PaymentGatewayRegion;
  currencyCode: string;
  preferredGateway: string;
  vatCountry: string;
}

export const COUNTRY_LOCATION_PRESETS: Record<string, LocationPreset> = {
  // West Africa
  NG: { country: 'Nigeria', region: 'West Africa', currencyCode: 'NGN', preferredGateway: 'Paystack', vatCountry: 'Nigeria' },
  GH: { country: 'Ghana', region: 'West Africa', currencyCode: 'GHS', preferredGateway: 'Paystack', vatCountry: 'Ghana' },
  CI: { country: "Côte d'Ivoire", region: 'West Africa', currencyCode: 'USD', preferredGateway: 'Cinetpay', vatCountry: 'Global / US' },
  SN: { country: 'Senegal', region: 'West Africa', currencyCode: 'USD', preferredGateway: 'Cinetpay', vatCountry: 'Global / US' },
  BJ: { country: 'Benin', region: 'West Africa', currencyCode: 'USD', preferredGateway: 'Fedapay', vatCountry: 'Global / US' },
  TG: { country: 'Togo', region: 'West Africa', currencyCode: 'USD', preferredGateway: 'Fedapay', vatCountry: 'Global / US' },
  BF: { country: 'Burkina Faso', region: 'West Africa', currencyCode: 'USD', preferredGateway: 'LigdiCash', vatCountry: 'Global / US' },

  // Southern Africa
  ZA: { country: 'South Africa', region: 'Southern Africa', currencyCode: 'ZAR', preferredGateway: 'Payfast', vatCountry: 'South Africa' },
  ZM: { country: 'Zambia', region: 'Southern Africa', currencyCode: 'ZMW', preferredGateway: 'Peach Payment', vatCountry: 'Zambia' },
  NA: { country: 'Namibia', region: 'Southern Africa', currencyCode: 'ZAR', preferredGateway: 'Ozow', vatCountry: 'South Africa' },
  ZW: { country: 'Zimbabwe', region: 'Southern Africa', currencyCode: 'USD', preferredGateway: 'Paynow', vatCountry: 'Global / US' },

  // Eastern Africa
  KE: { country: 'Kenya', region: 'Eastern Africa', currencyCode: 'KES', preferredGateway: 'M-Pesa', vatCountry: 'Kenya' },
  UG: { country: 'Uganda', region: 'Eastern Africa', currencyCode: 'UGX', preferredGateway: 'Pesapal', vatCountry: 'Uganda' },
  TZ: { country: 'Tanzania', region: 'Eastern Africa', currencyCode: 'TZS', preferredGateway: 'M-Pesa', vatCountry: 'Tanzania' },
  RW: { country: 'Rwanda', region: 'Eastern Africa', currencyCode: 'RWF', preferredGateway: 'Pesapal', vatCountry: 'Rwanda' },
  ET: { country: 'Ethiopia', region: 'Eastern Africa', currencyCode: 'USD', preferredGateway: 'M-Pesa', vatCountry: 'Global / US' },

  // North Africa & MENA Corridor
  EG: { country: 'Egypt', region: 'North Africa', currencyCode: 'EGP', preferredGateway: 'Paymob', vatCountry: 'Egypt' },
  MA: { country: 'Morocco', region: 'North Africa', currencyCode: 'EUR', preferredGateway: 'Paytabs', vatCountry: 'Europe' },
  TN: { country: 'Tunisia', region: 'North Africa', currencyCode: 'EUR', preferredGateway: 'Paytabs', vatCountry: 'Europe' },
  AE: { country: 'UAE', region: 'North Africa', currencyCode: 'USD', preferredGateway: 'Paymob', vatCountry: 'Global / US' },
  SA: { country: 'Saudi Arabia', region: 'North Africa', currencyCode: 'USD', preferredGateway: 'Paytabs', vatCountry: 'Global / US' },

  // Global
  GB: { country: 'United Kingdom', region: 'Global', currencyCode: 'GBP', preferredGateway: 'Stripe', vatCountry: 'United Kingdom' },
  UK: { country: 'United Kingdom', region: 'Global', currencyCode: 'GBP', preferredGateway: 'Stripe', vatCountry: 'United Kingdom' },
  EU: { country: 'Europe', region: 'Global', currencyCode: 'EUR', preferredGateway: 'Stripe', vatCountry: 'Europe' },
  FR: { country: 'Europe', region: 'Global', currencyCode: 'EUR', preferredGateway: 'Mollie', vatCountry: 'Europe' },
  DE: { country: 'Europe', region: 'Global', currencyCode: 'EUR', preferredGateway: 'Mollie', vatCountry: 'Europe' },
  NL: { country: 'Europe', region: 'Global', currencyCode: 'EUR', preferredGateway: 'Mollie', vatCountry: 'Europe' },
  ES: { country: 'Europe', region: 'Global', currencyCode: 'EUR', preferredGateway: 'Stripe', vatCountry: 'Europe' },
  IT: { country: 'Europe', region: 'Global', currencyCode: 'EUR', preferredGateway: 'Stripe', vatCountry: 'Europe' },
  US: { country: 'Global / US', region: 'Global', currencyCode: 'USD', preferredGateway: 'Stripe', vatCountry: 'Global / US' },
  CA: { country: 'Global / US', region: 'Global', currencyCode: 'USD', preferredGateway: 'Stripe', vatCountry: 'Global / US' },
  AU: { country: 'Global / US', region: 'Global', currencyCode: 'USD', preferredGateway: 'Stripe', vatCountry: 'Global / US' },
  IN: { country: 'Global / US', region: 'Global', currencyCode: 'USD', preferredGateway: 'Razorpay', vatCountry: 'Global / US' },
};

export const TIMEZONE_TO_COUNTRY_CODE: Record<string, string> = {
  'Africa/Lagos': 'NG',
  'Africa/Accra': 'GH',
  'Africa/Abidjan': 'CI',
  'Africa/Dakar': 'SN',
  'Africa/Porto-Novo': 'BJ',
  'Africa/Lome': 'TG',
  'Africa/Ouagadougou': 'BF',
  'Africa/Johannesburg': 'ZA',
  'Africa/Lusaka': 'ZM',
  'Africa/Windhoek': 'NA',
  'Africa/Harare': 'ZW',
  'Africa/Nairobi': 'KE',
  'Africa/Kampala': 'UG',
  'Africa/Dar_es_Salaam': 'TZ',
  'Africa/Kigali': 'RW',
  'Africa/Addis_Ababa': 'ET',
  'Africa/Cairo': 'EG',
  'Africa/Casablanca': 'MA',
  'Africa/Tunis': 'TN',
  'Asia/Dubai': 'AE',
  'Asia/Riyadh': 'SA',
  'Europe/London': 'GB',
  'Europe/Dublin': 'EU',
  'Europe/Paris': 'FR',
  'Europe/Berlin': 'DE',
  'Europe/Amsterdam': 'NL',
  'Europe/Madrid': 'ES',
  'Europe/Rome': 'IT',
  'Asia/Kolkata': 'IN',
  'Asia/Calcutta': 'IN',
};

export interface IpGeolocationPlaceholder {
  ip: string;
  countryCode: string;
  source: 'ip-placeholder';
}

export interface CurrencyAutoDetectionResult {
  currency: CurrencyConfig;
  currencyCode: string;
  countryCode: string;
  preset: LocationPreset;
  detectionMethod: 'browser-locale' | 'timezone' | 'ip-placeholder';
  detectionSignal: string;
}

function resolveIpGeolocationPlaceholder(ipOverride?: string): IpGeolocationPlaceholder {
  let storedOverride = '';
  try {
    storedOverride = (localStorage.getItem('msmebooks_ip_country_override') || '')
      .trim()
      .toUpperCase();
  } catch {
    storedOverride = '';
  }

  const ip = ipOverride || '197.210.70.14';
  let countryCode = storedOverride && storedOverride in COUNTRY_LOCATION_PRESETS ? storedOverride : 'NG';

  if (!storedOverride && ipOverride) {
    if (ipOverride.startsWith('196.21.')) countryCode = 'ZA';
    else if (ipOverride.startsWith('197.248.')) countryCode = 'KE';
    else if (ipOverride.startsWith('154.160.')) countryCode = 'GH';
    else if (ipOverride.startsWith('197.52.')) countryCode = 'EG';
    else if (ipOverride.startsWith('51.140.')) countryCode = 'GB';
    else if (ipOverride.startsWith('185.12.')) countryCode = 'EU';
    else if (ipOverride.startsWith('104.16.')) countryCode = 'US';
  }

  return { ip, countryCode, source: 'ip-placeholder' };
}

function extractCountryFromLocale(localeTag: string): string | null {
  if (!localeTag) return null;
  const parts = localeTag.replace('_', '-').split('-');
  for (let i = 1; i < parts.length; i++) {
    const token = parts[i].toUpperCase();
    if (/^[A-Z]{2}$/.test(token) && token in COUNTRY_LOCATION_PRESETS) {
      return token;
    }
  }
  const langOnly = parts[0].toLowerCase();
  if (langOnly === 'sw') return 'KE';
  if (langOnly === 'rw') return 'RW';
  if (langOnly === 'ar') return 'EG';
  if (langOnly === 'fr') return 'FR';
  if (langOnly === 'de') return 'DE';
  if (langOnly === 'nl') return 'NL';
  if (langOnly === 'es') return 'ES';
  if (langOnly === 'it') return 'IT';
  return null;
}

function inferCountryFromTimezone(timeZone: string): string | null {
  if (!timeZone) return null;
  if (timeZone in TIMEZONE_TO_COUNTRY_CODE) {
    return TIMEZONE_TO_COUNTRY_CODE[timeZone];
  }
  if (timeZone.startsWith('Europe/')) return 'EU';
  if (timeZone.startsWith('America/')) return 'US';
  if (timeZone.startsWith('Australia/')) return 'AU';
  return null;
}

/**
 * Currency Auto-Detector helper:
 * Uses browser locale (`navigator.languages` / `navigator.language`) with timezone
 * and IP placeholder fallbacks to infer default currency and keep Marketplace,
 * PackageBuilderSection, Navbar, and CheckoutModal synchronized.
 */
export function currencyAutoDetector(
  availableCurrencies: CurrencyConfig[],
  options?: { localeOverride?: string; timeZoneOverride?: string; ipOverride?: string }
): CurrencyAutoDetectionResult {
  const nav = typeof navigator !== 'undefined' ? navigator : undefined;
  const candidateLocales: string[] = options?.localeOverride
    ? [options.localeOverride]
    : Array.from(
        new Set(
          [
            ...(nav?.languages ? Array.from(nav.languages) : []),
            nav?.language || '',
          ].filter(Boolean)
        )
      );

  let localeCountry: string | null = null;
  let matchedLocale = candidateLocales[0] || '';
  for (const loc of candidateLocales) {
    const extracted = extractCountryFromLocale(loc);
    if (extracted) {
      localeCountry = extracted;
      matchedLocale = loc;
      if (extracted !== 'US') break;
    }
  }

  let resolvedTimeZone = options?.timeZoneOverride || '';
  if (!resolvedTimeZone && typeof Intl !== 'undefined') {
    try {
      resolvedTimeZone = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    } catch {
      resolvedTimeZone = '';
    }
  }

  const timezoneCountry = inferCountryFromTimezone(resolvedTimeZone);

  let countryCode: string;
  let detectionMethod: CurrencyAutoDetectionResult['detectionMethod'];
  let detectionSignal: string;

  if (localeCountry && localeCountry !== 'US') {
    countryCode = localeCountry;
    detectionMethod = 'browser-locale';
    detectionSignal = matchedLocale;
  } else if (timezoneCountry && (!localeCountry || timezoneCountry !== 'US')) {
    countryCode = timezoneCountry;
    detectionMethod = 'timezone';
    detectionSignal = resolvedTimeZone;
  } else if (localeCountry) {
    countryCode = localeCountry;
    detectionMethod = 'browser-locale';
    detectionSignal = matchedLocale;
  } else {
    const ipGeo = resolveIpGeolocationPlaceholder(options?.ipOverride);
    countryCode = ipGeo.countryCode;
    detectionMethod = 'ip-placeholder';
    detectionSignal = `IP ${ipGeo.ip}`;
  }

  const preset = COUNTRY_LOCATION_PRESETS[countryCode] || COUNTRY_LOCATION_PRESETS.NG;

  const validCurrency =
    availableCurrencies.find((c) => c.code === preset.currencyCode) ||
    availableCurrencies.find((c) => c.code === 'USD') ||
    availableCurrencies[0];

  return {
    currency: validCurrency,
    currencyCode: validCurrency?.code || preset.currencyCode,
    countryCode,
    preset,
    detectionMethod,
    detectionSignal,
  };
}
