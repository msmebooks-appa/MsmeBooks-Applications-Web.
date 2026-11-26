import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, Search, Check, RefreshCw, Globe2, ArrowUpDown } from 'lucide-react';
import { useCurrency } from '../context/CurrencyContext';
import { useLanguage } from '../context/LanguageContext';
import { CurrencyDefinition, CurrencyCode } from '../types/marketplace';
import { getExchangeRateSummary } from '../utils/currencyRates';

interface GlobalCurrencySwitcherProps {
  className?: string;
  isCompact?: boolean;
}

export const GlobalCurrencySwitcher: React.FC<GlobalCurrencySwitcherProps> = ({
  className = '',
  isCompact = false,
}) => {
  const { currency, currencyInfo, setCurrency, supportedCurrencies } = useCurrency();
  const { t } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const [searchFilter, setSearchFilter] = useState('');
  const dropdownRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Close when clicking outside or pressing Escape
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  // Focus search input on open
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => {
        searchInputRef.current?.focus();
      }, 50);
    } else {
      setSearchFilter('');
    }
  }, [isOpen]);

  const filteredCurrencies = supportedCurrencies.filter((c) => {
    const q = searchFilter.toLowerCase().trim();
    if (!q) return true;
    return (
      c.code.toLowerCase().includes(q) ||
      c.name.toLowerCase().includes(q) ||
      c.countryName.toLowerCase().includes(q) ||
      c.symbol.toLowerCase().includes(q)
    );
  });

  const handleSelect = (selected: CurrencyDefinition) => {
    setCurrency(selected.code);
    setIsOpen(false);
  };

  // Quick switch popular African & Global currencies
  const quickSwitchCodes: CurrencyCode[] = ['NGN', 'USD', 'ZAR', 'KES', 'GBP', 'EUR'];

  return (
    <div ref={dropdownRef} className={`relative ${className}`}>
      {/* Trigger Button */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-2 text-xs font-semibold rounded-lg border transition-all ${
          isOpen
            ? 'bg-blue-50 dark:bg-blue-950/60 text-[#0A58CA] dark:text-[#84CC16] border-[#0A58CA]/50 shadow-xs ring-2 ring-[#0A58CA]/20'
            : 'bg-white dark:bg-[#0F1B33] text-slate-700 dark:text-slate-200 border-slate-200/90 dark:border-slate-700 hover:border-[#0A58CA]/40 dark:hover:border-slate-600 hover:bg-slate-50 dark:hover:bg-[#152342]'
        }`}
        title={`Global Currency Switcher: Active ${currencyInfo.name} (${currencyInfo.code})`}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
      >
        <span className="text-sm leading-none shrink-0" role="img" aria-label={currencyInfo.countryName}>
          {currencyInfo.flag}
        </span>
        <span className="font-mono font-bold text-slate-900 dark:text-white">
          {currencyInfo.code}
        </span>
        {!isCompact && (
          <span className="text-slate-400 dark:text-slate-500 font-mono hidden md:inline">
            ({currencyInfo.symbol})
          </span>
        )}
        <ChevronDown
          className={`w-3.5 h-3.5 text-slate-400 dark:text-slate-500 transition-transform duration-150 ${
            isOpen ? 'rotate-180 text-[#0A58CA] dark:text-[#84CC16]' : ''
          }`}
        />
      </button>

      {/* Floating Menu Popover */}
      {isOpen && (
        <div className="absolute right-0 top-full mt-2 w-72 sm:w-84 bg-white dark:bg-[#0F1B33] rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-700 divide-y divide-slate-100 dark:divide-slate-800 z-50 animate-in fade-in slide-in-from-top-2 duration-150 overflow-hidden">
          {/* Header */}
          <div className="p-3 bg-slate-50/80 dark:bg-[#0D182E] space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900 dark:text-white">
                <Globe2 className="w-3.5 h-3.5 text-[#0A58CA] dark:text-[#84CC16]" />
                <span>{t('curr.title')}</span>
              </div>
              <span className="text-[10px] text-slate-500 dark:text-slate-400 font-mono">
                {supportedCurrencies.length} currencies
              </span>
            </div>

            {/* Quick Switch Badges */}
            <div className="flex items-center gap-1 overflow-x-auto pb-0.5">
              <span className="text-[10px] uppercase font-bold text-slate-400 dark:text-slate-500 shrink-0 mr-1 flex items-center gap-0.5">
                <ArrowUpDown className="w-2.5 h-2.5" /> Quick:
              </span>
              {quickSwitchCodes.map((code) => {
                const isCurrent = code === currency;
                return (
                  <button
                    key={code}
                    type="button"
                    onClick={() => {
                      setCurrency(code);
                      setIsOpen(false);
                    }}
                    className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold transition-colors shrink-0 ${
                      isCurrent
                        ? 'bg-[#0A58CA] dark:bg-[#84CC16] text-white dark:text-slate-950 shadow-2xs'
                        : 'bg-white dark:bg-[#132345] hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    {code}
                  </button>
                );
              })}
            </div>

            {/* Search Filter Input */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchFilter}
                onChange={(e) => setSearchFilter(e.target.value)}
                placeholder={t('curr.searchPlaceholder')}
                className="w-full pl-8 pr-3 py-1.5 text-xs bg-white dark:bg-[#132345] border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white placeholder:text-slate-400 outline-none focus:border-[#0A58CA] dark:focus:border-[#84CC16]"
              />
            </div>
          </div>

          {/* List of Currencies */}
          <div className="max-h-64 sm:max-h-72 overflow-y-auto p-1.5 space-y-0.5">
            {filteredCurrencies.length === 0 ? (
              <div className="py-6 text-center text-xs text-slate-400">
                No matching currencies found
              </div>
            ) : (
              filteredCurrencies.map((c) => {
                const isSelected = c.code === currency;
                return (
                  <button
                    key={c.code}
                    type="button"
                    onClick={() => handleSelect(c)}
                    className={`w-full text-left px-2.5 py-2 rounded-xl text-xs flex items-center justify-between gap-2 transition-all ${
                      isSelected
                        ? 'bg-blue-50 dark:bg-blue-950/60 text-[#0A58CA] dark:text-[#84CC16] font-semibold'
                        : 'text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-[#152342]'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="text-base leading-none shrink-0" role="img" aria-label={c.countryName}>
                        {c.flag}
                      </span>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono font-bold text-slate-900 dark:text-white">
                            {c.code}
                          </span>
                          <span className="text-slate-400 dark:text-slate-500 font-mono text-[11px]">
                            ({c.symbol})
                          </span>
                          <span className="text-slate-600 dark:text-slate-300 truncate text-[11px]">
                            · {c.name}
                          </span>
                        </div>
                        <p className="text-[10px] text-slate-400 dark:text-slate-500 truncate">
                          {c.countryName} · {getExchangeRateSummary(c)}
                        </p>
                      </div>
                    </div>

                    {isSelected && (
                      <Check className="w-4 h-4 text-[#0A58CA] dark:text-[#84CC16] shrink-0" />
                    )}
                  </button>
                );
              })
            )}
          </div>

          {/* Footer note: live updates ledger across marketplace app cards */}
          <div className="p-2.5 bg-slate-50 dark:bg-[#070D1D] text-[10px] text-slate-500 dark:text-slate-400 flex items-center justify-between">
            <span className="flex items-center gap-1">
              <RefreshCw className="w-3 h-3 text-[#0A58CA] dark:text-[#84CC16]" />
              {t('curr.liveFx')}
            </span>
            <span className="font-mono text-slate-600 dark:text-slate-300">
              Live FX applied across all app cards
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
