import React, { useState, useRef, useEffect, useMemo } from 'react';
import { 
  ChevronDown, 
  Search, 
  Check, 
  Globe2, 
  TrendingUp,
  X 
} from 'lucide-react';
import { useCurrency } from '../context/CurrencyContext';
import { CurrencyCode } from '../types';
import { REGIONS_LIST } from '../data/currencies';

interface CurrencySelectorProps {
  variant?: 'header' | 'compact' | 'mobile-drawer';
  className?: string;
  id?: string;
}

export const CurrencySelector: React.FC<CurrencySelectorProps> = ({
  variant = 'header',
  className = '',
  id = 'global-currency-selector',
}) => {
  const { 
    selectedCurrency, 
    setSelectedCurrency, 
    currencyConfig, 
    allCurrencies 
  } = useCurrency();

  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRegion, setSelectedRegion] = useState<string>('All Regions');
  const dropdownRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Close on outside click
  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleOutsideClick);
      // Focus search input on open
      setTimeout(() => {
        inputRef.current?.focus();
      }, 50);
    }

    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
    };
  }, [isOpen]);

  // Close on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  // Filter currencies by query and region
  const filteredCurrencies = useMemo(() => {
    return allCurrencies.filter((c) => {
      const matchesSearch = 
        c.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.symbol.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.region.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesRegion = 
        selectedRegion === 'All Regions' || 
        c.region === selectedRegion ||
        (selectedRegion === 'North Africa & Middle East' && (c.region === 'North Africa' || c.region === 'Middle East'));

      return matchesSearch && matchesRegion;
    });
  }, [allCurrencies, searchQuery, selectedRegion]);

  const handleSelect = (code: CurrencyCode) => {
    setSelectedCurrency(code);
    setIsOpen(false);
    setSearchQuery('');
  };

  return (
    <div className={`relative ${className}`} ref={dropdownRef}>
      {/* Trigger Button */}
      {variant === 'mobile-drawer' ? (
        <button
          type="button"
          id={id}
          onClick={() => setIsOpen(!isOpen)}
          className="w-full flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-sm font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
          aria-expanded={isOpen}
          aria-label="Toggle currency selector"
        >
          <div className="flex items-center gap-2.5">
            <span className="text-xl" role="img" aria-label={currencyConfig.name}>
              {currencyConfig.flag}
            </span>
            <div className="text-left">
              <div className="font-bold text-xs uppercase tracking-wider text-slate-400 dark:text-slate-400">
                Active Currency
              </div>
              <div className="text-sm font-bold text-[#0f2b5c] dark:text-[#38bdf8]">
                {currencyConfig.code} ({currencyConfig.symbol.trim()}) • {currencyConfig.name}
              </div>
            </div>
          </div>
          <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
        </button>
      ) : (
        <button
          type="button"
          id={id}
          onClick={() => setIsOpen(!isOpen)}
          className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800/90 hover:bg-slate-200/80 dark:hover:bg-slate-700 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 transition-all duration-150 shadow-sm"
          title={`Active currency: ${currencyConfig.name} (${currencyConfig.code})`}
          aria-expanded={isOpen}
          aria-label={`Select currency, current is ${currencyConfig.code}`}
        >
          <span className="text-sm leading-none" role="img" aria-label={currencyConfig.name}>
            {currencyConfig.flag}
          </span>
          <span className="font-bold">{currencyConfig.code}</span>
          <span className="text-slate-400 dark:text-slate-500 font-mono text-[11px]">
            {currencyConfig.symbol.trim()}
          </span>
          <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-200 ${isOpen ? 'rotate-180 text-[#84cc16]' : ''}`} />
        </button>
      )}

      {/* Dropdown Panel */}
      {isOpen && (
        <div 
          className="absolute right-0 sm:right-auto sm:left-0 md:right-0 md:left-auto mt-2 w-[320px] sm:w-[360px] max-w-[92vw] bg-white dark:bg-[#0d1728] rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-700/80 p-3.5 z-50 animate-in fade-in slide-in-from-top-2 duration-150 backdrop-blur-md"
        >
          {/* Header */}
          <div className="flex items-center justify-between pb-2.5 mb-2.5 border-b border-slate-150 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <Globe2 className="w-4 h-4 text-[#84cc16]" />
              <div>
                <span className="text-xs font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider block">
                  Select Global Currency
                </span>
                <span className="text-[10px] text-slate-500 dark:text-slate-400">
                  Updates all ledgers, conversions & pricing
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
              aria-label="Close currency menu"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Search Bar */}
          <div className="relative mb-2.5">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              ref={inputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by code, country, or name..."
              className="w-full pl-8 pr-3 py-1.5 text-xs bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#84cc16]/50 focus:border-[#84cc16]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </div>

          {/* Region Tabs (Horizontal Scroll) */}
          <div className="flex gap-1.5 overflow-x-auto pb-2 mb-2 no-scrollbar text-[11px]">
            {['All Regions', 'West Africa', 'East Africa', 'Southern Africa', 'Global Reserves'].map((reg) => (
              <button
                key={reg}
                type="button"
                onClick={() => setSelectedRegion(reg)}
                className={`px-2 py-1 rounded-lg shrink-0 font-medium transition-colors ${
                  selectedRegion === reg
                    ? 'bg-[#0f2b5c] dark:bg-blue-600 text-white font-semibold shadow-xs'
                    : 'bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {reg.replace(' Regions', '')}
              </button>
            ))}
          </div>

          {/* Currency List */}
          <div className="max-h-[260px] overflow-y-auto space-y-1 pr-1 custom-scrollbar">
            {filteredCurrencies.length === 0 ? (
              <div className="py-6 text-center text-xs text-slate-500">
                No currency matches &quot;{searchQuery}&quot;
              </div>
            ) : (
              filteredCurrencies.map((c) => {
                const isSelected = c.code === selectedCurrency;
                return (
                  <button
                    key={c.code}
                    type="button"
                    onClick={() => handleSelect(c.code)}
                    className={`w-full flex items-center justify-between px-2.5 py-2 rounded-xl text-xs transition-colors ${
                      isSelected
                        ? 'bg-[#0f2b5c] dark:bg-blue-600 text-white font-semibold shadow-sm'
                        : 'text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/80'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="text-base shrink-0 leading-none" role="img" aria-label={c.name}>
                        {c.flag}
                      </span>
                      <div className="text-left truncate">
                        <div className="flex items-center gap-1.5">
                          <span className="font-bold">{c.code}</span>
                          <span className={`text-[10px] ${isSelected ? 'text-blue-100' : 'text-slate-400 dark:text-slate-400'}`}>
                            • {c.region}
                          </span>
                        </div>
                        <div className={`text-[11px] truncate ${isSelected ? 'text-white/80' : 'text-slate-500 dark:text-slate-400'}`}>
                          {c.name}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0 ml-2">
                      <span className={`font-mono text-xs px-1.5 py-0.5 rounded ${
                        isSelected 
                          ? 'bg-white/20 text-[#84cc16] font-bold' 
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                      }`}>
                        {c.symbol.trim()}
                      </span>
                      {isSelected ? (
                        <Check className="w-4 h-4 text-[#84cc16] shrink-0" />
                      ) : (
                        <div className="w-4 h-4" />
                      )}
                    </div>
                  </button>
                );
              })
            )}
          </div>

          {/* Footer Conversion Rate Pill */}
          <div className="mt-2.5 pt-2 border-t border-slate-150 dark:border-slate-800 flex items-center justify-between text-[10px] text-slate-500 dark:text-slate-400 px-1">
            <div className="flex items-center gap-1 text-slate-600 dark:text-slate-300 font-medium">
              <TrendingUp className="w-3 h-3 text-[#84cc16]" />
              <span>Conversion baseline:</span>
            </div>
            <div className="font-mono text-slate-700 dark:text-slate-200">
              1 USD ≈ {currencyConfig.format(currencyConfig.rateAgainstUSD)}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
