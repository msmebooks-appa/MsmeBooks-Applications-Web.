export const GLOBAL_CURRENCY_KEY = 'msmebooks-currency';
export const GLOBAL_CURRENCY_MANUAL_KEY = 'msmebooks-currency-manual';
export const GLOBAL_LANGUAGE_KEY = 'msmebooks-language';
export const GLOBAL_LANGUAGE_MANUAL_KEY = 'msmebooks_lang_manual';

export const GLOBAL_CURRENCY_EVENT = 'msme:currency';
export const GLOBAL_LANGUAGE_EVENT = 'msme:language';

export type GlobalCurrencyCode = 'USD' | 'NGN' | 'KES' | 'EUR' | 'GBP';
export type GlobalLanguageCode = 'en' | 'fr' | 'pt' | 'es';

export const GLOBAL_CURRENCIES: GlobalCurrencyCode[] = ['USD', 'NGN', 'KES', 'EUR', 'GBP'];
export const GLOBAL_LANGUAGES: GlobalLanguageCode[] = ['en', 'fr', 'pt', 'es'];

export function getSavedGlobalCurrency(): GlobalCurrencyCode | null {
  if (typeof window === 'undefined') return null;
  try {
    const saved = localStorage.getItem(GLOBAL_CURRENCY_KEY)?.toUpperCase();
    if (saved && (GLOBAL_CURRENCIES as string[]).includes(saved)) {
      return saved as GlobalCurrencyCode;
    }
  } catch {
    // ignore storage errors
  }
  return null;
}

export function getSavedGlobalLanguage(): GlobalLanguageCode | null {
  if (typeof window === 'undefined') return null;
  try {
    const saved = localStorage.getItem(GLOBAL_LANGUAGE_KEY)?.toLowerCase();
    if (saved && (GLOBAL_LANGUAGES as string[]).includes(saved)) {
      return saved as GlobalLanguageCode;
    }
  } catch {
    // ignore storage errors
  }
  return null;
}

export function broadcastGlobalCurrency(code: string): void {
  if (typeof window === 'undefined') return;
  const upper = String(code || '').toUpperCase();
  if (!upper) return;
  try {
    localStorage.setItem(GLOBAL_CURRENCY_KEY, upper);
    localStorage.setItem(GLOBAL_CURRENCY_MANUAL_KEY, 'true');
  } catch {
    // ignore storage errors
  }
  window.dispatchEvent(new CustomEvent(GLOBAL_CURRENCY_EVENT, { detail: upper }));
}

export function broadcastGlobalLanguage(code: string): void {
  if (typeof window === 'undefined') return;
  const lower = String(code || '').toLowerCase();
  if (!lower) return;
  try {
    localStorage.setItem(GLOBAL_LANGUAGE_KEY, lower);
    localStorage.setItem(GLOBAL_LANGUAGE_MANUAL_KEY, 'true');
    document.documentElement.lang = lower;
  } catch {
    // ignore storage errors
  }
  window.dispatchEvent(new CustomEvent(GLOBAL_LANGUAGE_EVENT, { detail: lower }));
}
