import React, { useEffect, useState } from 'react';
import { MapPin, ArrowRight, X, Check, RefreshCw } from 'lucide-react';
import {
  broadcastGlobalCurrency,
  getSavedGlobalCurrency,
  GLOBAL_CURRENCY_EVENT,
  GlobalCurrencyCode,
} from './globalSync';

/**
 * Shown on all payment, subscription, pricing, and commerce pages:
 * Pricing, Outsourcing, Themes & Templates, Professional Services,
 * Careers, App Marketplace, Special Bulk Offers, Year-End Service,
 * Training Academy, PayTerminal, and Home.
 */
const PAYMENT_COMMERCE_ROUTES = new Set([
  'pricing',
  'outsourcing',
  'themes-marketplace',
  'professional-services',
  'careers',
  'apps-marketplace',
  'special-bulk-offers',
  'year-end-service',
  'training',
  'pay-terminal',
  'home',
]);

const DISMISSED_KEY = 'msmebooks_dismissed_currency_banner';
const SIM_COUNTRY_KEY = 'msmebooks_simulated_country';

interface VisitorCountrySpec {
  code: string;
  name: string;
  city: string;
  flag: string;
  currency: GlobalCurrencyCode;
  currencyName: string;
  symbol: string;
}

const VISITOR_COUNTRIES: VisitorCountrySpec[] = [
  { code: 'NG', name: 'Nigeria', city: 'Lagos', flag: '🇳🇬', currency: 'NGN', currencyName: 'Nigerian Naira (Default)', symbol: '₦' },
  { code: 'KE', name: 'Kenya', city: 'Nairobi', flag: '🇰🇪', currency: 'KES', currencyName: 'Kenyan Shilling', symbol: 'KSh' },
  { code: 'GB', name: 'United Kingdom', city: 'London', flag: '🇬🇧', currency: 'GBP', currencyName: 'British Pound', symbol: '£' },
  { code: 'US', name: 'United States', city: 'New York', flag: '🇺🇸', currency: 'USD', currencyName: 'US Dollar', symbol: '$' },
  { code: 'EU', name: 'European Union', city: 'Dublin', flag: '🇪🇺', currency: 'EUR', currencyName: 'Euro', symbol: '€' },
  { code: 'GH', name: 'Ghana', city: 'Accra', flag: '🇬🇭', currency: 'USD', currencyName: 'US Dollar', symbol: '$' },
  { code: 'ZA', name: 'South Africa', city: 'Johannesburg', flag: '🇿🇦', currency: 'USD', currencyName: 'US Dollar', symbol: '$' },
];

const CURRENCY_LABELS: Record<GlobalCurrencyCode, { name: string; symbol: string }> = {
  USD: { name: 'US Dollar', symbol: '$' },
  NGN: { name: 'Nigerian Naira (Default)', symbol: '₦' },
  KES: { name: 'Kenyan Shilling', symbol: 'KSh' },
  EUR: { name: 'Euro', symbol: '€' },
  GBP: { name: 'British Pound', symbol: '£' },
};

function detectDefaultVisitor(): VisitorCountrySpec {
  try {
    const sim = localStorage.getItem(SIM_COUNTRY_KEY);
    if (sim) {
      const found = VISITOR_COUNTRIES.find((c) => c.code === sim);
      if (found) return found;
    }
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    if (tz.includes('Nairobi') || tz.includes('Kampala') || tz.includes('Dar_es_Salaam')) {
      return VISITOR_COUNTRIES[1]; // Kenya
    }
    if (tz.includes('London')) return VISITOR_COUNTRIES[2]; // UK
    if (tz.includes('America/')) return VISITOR_COUNTRIES[3]; // US
    if (tz.includes('Europe/')) return VISITOR_COUNTRIES[4]; // EU
  } catch {
    // Fallback to Nigeria (Lagos)
  }
  return VISITOR_COUNTRIES[0]; // Nigeria (Lagos)
}

interface GlobalCurrencyMismatchBannerProps {
  routeId: string | null;
}

export const GlobalCurrencyMismatchBanner: React.FC<GlobalCurrencyMismatchBannerProps> = ({
  routeId,
}) => {
  const [currentCurrency, setCurrentCurrency] = useState<GlobalCurrencyCode>(
    () => getSavedGlobalCurrency() || 'NGN',
  );
  const [visitor, setVisitor] = useState<VisitorCountrySpec>(() => detectDefaultVisitor());
  const [isDismissed, setIsDismissed] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem(DISMISSED_KEY) === 'true';
    } catch {
      return false;
    }
  });
  const [isSwitching, setIsSwitching] = useState(false);
  const [showSimulator, setShowSimulator] = useState(false);

  useEffect(() => {
    const onCurrency = (e: Event) => {
      const code = String((e as CustomEvent<string>).detail || '').toUpperCase();
      if (code in CURRENCY_LABELS) {
        setCurrentCurrency(code as GlobalCurrencyCode);
      }
    };
    window.addEventListener(GLOBAL_CURRENCY_EVENT, onCurrency);
    return () => window.removeEventListener(GLOBAL_CURRENCY_EVENT, onCurrency);
  }, []);

  if (!routeId || !PAYMENT_COMMERCE_ROUTES.has(routeId)) return null;
  if (isDismissed) return null;

  const isMismatch = visitor.currency !== currentCurrency;
  const currentInfo = CURRENCY_LABELS[currentCurrency] || CURRENCY_LABELS.NGN;
  const alternateCurrency: GlobalCurrencyCode = currentCurrency === 'USD' ? 'NGN' : 'USD';
  const alternateInfo = CURRENCY_LABELS[alternateCurrency];

  const handleDismiss = () => {
    setIsDismissed(true);
    try {
      sessionStorage.setItem(DISMISSED_KEY, 'true');
    } catch {
      // Ignore
    }
  };

  const handleSwitch = (targetCode: GlobalCurrencyCode) => {
    setIsSwitching(true);
    setCurrentCurrency(targetCode);
    broadcastGlobalCurrency(targetCode);
    setTimeout(() => {
      setIsSwitching(false);
    }, 300);
  };

  const handleSimulateCountry = (spec: VisitorCountrySpec) => {
    setVisitor(spec);
    setIsDismissed(false);
    setShowSimulator(false);
    try {
      localStorage.setItem(SIM_COUNTRY_KEY, spec.code);
      sessionStorage.removeItem(DISMISSED_KEY);
    } catch {
      // Ignore
    }
  };

  return (
    <div
      id="msme-global-currency-banner"
      role="region"
      aria-label="Currency detection suggestion"
      className="relative bg-gradient-to-r from-[#0B1E38] via-[#0D2648] to-[#0A1A2E] text-white border-b border-blue-500/30 py-2.5 px-4 sm:px-6 shadow-md transition-all duration-300 z-40"
    >
      <div className="max-w-7xl mx-auto flex flex-row items-center justify-between gap-2 sm:gap-2.5 text-xs">
        <div className="flex items-center gap-2 sm:gap-2.5 min-w-0 sm:flex-wrap justify-start">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-blue-500/20 border border-blue-400/30 text-blue-200 font-bold text-[11px] shrink-0">
            <MapPin className="w-3.5 h-3.5 text-[#A3E635]" />
            <span>
              {visitor.code} {visitor.name}
            </span>
            <span className="opacity-75 font-normal hidden sm:inline">({visitor.city})</span>
          </span>

          {isMismatch ? (
            <p className="text-slate-200 leading-snug text-left hidden sm:block">
              We noticed you are visiting from <strong>{visitor.name}</strong>. Currently viewing prices in{' '}
              <span className="font-bold text-slate-300">
                {currentInfo.name} ({currentCurrency})
              </span>
              . Would you like to switch to{' '}
              <span className="font-extrabold text-[#B7F000] underline decoration-lime-400/40 underline-offset-2">
                {visitor.currencyName} ({visitor.symbol})
              </span>
              ?
            </p>
          ) : (
            <p className="text-slate-200 leading-snug text-left hidden sm:block">
              Local pricing active for <strong>{visitor.name}</strong> — viewing amounts in{' '}
              <span className="font-extrabold text-[#B7F000]">
                {currentInfo.name} ({currentInfo.symbol})
              </span>
              . Prefer international billing?
            </p>
          )}
          <span className="sm:hidden font-bold text-[#B7F000] whitespace-nowrap" data-no-currency-convert="true">
            {currentInfo.symbol} {currentCurrency}
          </span>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0 justify-end">
          {isMismatch ? (
            <>
              <button
                type="button"
                onClick={() => handleSwitch(visitor.currency)}
                disabled={isSwitching}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#A3E635] hover:bg-[#B7F000] text-slate-950 font-black text-xs shadow-sm transition-all cursor-pointer disabled:opacity-60"
              >
                {isSwitching ? (
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Check className="w-3.5 h-3.5 stroke-[3]" />
                )}
                <span className="whitespace-nowrap">
                  Switch to {visitor.currency}<span className="hidden sm:inline"> ({visitor.symbol})</span>
                </span>
                <ArrowRight className="w-3 h-3 hidden sm:block" />
              </button>

              <button
                type="button"
                onClick={handleDismiss}
                className="hidden sm:inline-flex px-2.5 py-1.5 rounded-xl text-slate-300 hover:text-white hover:bg-white/10 transition-colors font-semibold text-xs cursor-pointer"
              >
                Keep {currentCurrency}
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => handleSwitch(alternateCurrency)}
              disabled={isSwitching}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#A3E635] hover:bg-[#B7F000] text-slate-950 font-black text-xs shadow-sm transition-all cursor-pointer disabled:opacity-60"
            >
              {isSwitching ? (
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <ArrowRight className="w-3 h-3" />
              )}
              <span className="whitespace-nowrap">
                View in {alternateCurrency}<span className="hidden sm:inline"> ({alternateInfo.symbol})</span>
              </span>
            </button>
          )}

          <div className="relative hidden sm:block">
            <button
              type="button"
              onClick={() => setShowSimulator((v) => !v)}
              className="text-[11px] text-blue-300 hover:text-white underline decoration-dotted px-1.5 py-1 cursor-pointer"
            >
              Test country
            </button>
            {showSimulator && (
              <div className="absolute right-0 top-full mt-2 w-56 bg-slate-900 border border-slate-700 rounded-xl shadow-2xl p-2 z-50 text-xs">
                <div className="text-[10px] font-bold text-slate-400 mb-1 px-1 uppercase tracking-wider">
                  Simulate visitor IP:
                </div>
                <div className="space-y-1">
                  {VISITOR_COUNTRIES.map((loc) => (
                    <button
                      key={loc.code}
                      type="button"
                      onClick={() => handleSimulateCountry(loc)}
                      className={`w-full text-left px-2 py-1.5 rounded-lg flex items-center justify-between text-xs hover:bg-slate-800 cursor-pointer ${
                        visitor.code === loc.code ? 'bg-blue-900/60 font-bold text-white' : 'text-slate-300'
                      }`}
                    >
                      <span>
                        {loc.flag} {loc.name}
                      </span>
                      <span className="font-mono text-[#B7F000] font-bold text-[10px]">{loc.currency}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={handleDismiss}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            aria-label="Dismiss currency suggestion"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
