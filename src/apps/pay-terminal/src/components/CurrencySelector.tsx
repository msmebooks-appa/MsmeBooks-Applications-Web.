import React, { useState, useRef, useEffect, useMemo } from 'react';
import { useCurrency } from '../context/CurrencyContext';
import {
  ChevronDown,
  Check,
  Coins,
  ArrowRightLeft,
  Search,
  Globe2,
  MapPin,
  Sparkles,
} from 'lucide-react';

interface CurrencySelectorProps {
  variant?: 'dropdown' | 'segmented' | 'compact';
  className?: string;
  showRateNote?: boolean;
}

export const CurrencySelector: React.FC<CurrencySelectorProps> = ({
  variant = 'dropdown',
  className = '',
  showRateNote = false,
}) => {
  const { currencyCode, activeCurrency, setCurrencyCode, currencies } = useCurrency();
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [regionFilter, setRegionFilter] = useState<'all' | 'Africa' | 'Global'>('all');
  const dropdownRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Focus search input on open
  useEffect(() => {
    if (isOpen && searchInputRef.current) {
      setTimeout(() => searchInputRef.current?.focus(), 50);
    }
  }, [isOpen]);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  // Filtered currencies based on search and region
  const filteredCurrencies = useMemo(() => {
    return currencies.filter((cur) => {
      const matchesSearch =
        cur.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
        cur.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        cur.symbol.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesRegion = regionFilter === 'all' || cur.region === regionFilter;

      return matchesSearch && matchesRegion;
    });
  }, [currencies, searchQuery, regionFilter]);

  // Primary Quick Switches (including user-requested African powerhouses)
  const quickSwitchCodes = ['NGN', 'GHS', 'ZAR', 'UGX', 'ZiG', 'USD', 'GBP'];
  const quickSwitchCurrencies = currencies.filter((c) => quickSwitchCodes.includes(c.code));

  // SEGMENTED VARIANT (tabs)
  if (variant === 'segmented') {
    return (
      <div className={`inline-flex items-center p-1 rounded-xl bg-slate-100 dark:bg-[#0E1B34] border border-slate-200 dark:border-blue-900/50 ${className}`}>
        {quickSwitchCurrencies.slice(0, 6).map((cur) => {
          const isSelected = cur.code === currencyCode;
          return (
            <button
              key={cur.code}
              onClick={() => setCurrencyCode(cur.code)}
              className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all flex items-center space-x-1 ${
                isSelected
                  ? 'bg-[#0F4C81] text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <span>{cur.flag}</span>
              <span>{cur.code}</span>
            </button>
          );
        })}
      </div>
    );
  }

  // COMPACT VARIANT
  if (variant === 'compact') {
    return (
      <div className="relative inline-block" ref={dropdownRef}>
        <button
          onClick={() => setIsOpen(!isOpen)}
          className={`flex items-center space-x-1.5 px-2.5 py-1.5 rounded-lg text-xs font-bold bg-slate-100 dark:bg-[#0E1B34] border border-slate-200 dark:border-blue-900/50 hover:border-[#84CC16] text-slate-800 dark:text-slate-200 transition-colors ${className}`}
          title="Change processing currency"
        >
          <span>{activeCurrency.flag}</span>
          <span className="font-mono">{activeCurrency.code}</span>
          <span className="text-slate-400 text-[10px]">({activeCurrency.symbol.trim()})</span>
          <ChevronDown className="w-3 h-3 text-slate-400" />
        </button>

        {isOpen && (
          <div className="absolute right-0 mt-1.5 w-60 rounded-2xl bg-white dark:bg-[#0B1528] border border-slate-200 dark:border-blue-900/60 shadow-xl z-50 py-1 text-xs animate-in fade-in zoom-in-95 duration-150 max-h-80 overflow-y-auto">
            {currencies.map((cur) => (
              <button
                key={cur.code}
                onClick={() => {
                  setCurrencyCode(cur.code);
                  setIsOpen(false);
                }}
                className={`w-full px-3 py-2 text-left flex items-center justify-between transition-colors ${
                  cur.code === currencyCode
                    ? 'bg-blue-50 dark:bg-blue-950/40 text-[#0F4C81] dark:text-blue-300 font-bold'
                    : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#0E1B34]'
                }`}
              >
                <div className="flex items-center space-x-2">
                  <span>{cur.flag}</span>
                  <div>
                    <span className="font-bold">{cur.code}</span>{' '}
                    <span className="text-slate-400 text-[10px]">({cur.symbol.trim()})</span>
                    <p className="text-[10px] text-slate-400 truncate max-w-[120px]">{cur.name}</p>
                  </div>
                </div>
                {cur.code === currencyCode && <Check className="w-3.5 h-3.5 text-[#84CC16]" />}
              </button>
            ))}
          </div>
        )}
      </div>
    );
  }

  // DEFAULT DROPDOWN VARIANT
  return (
    <div className={`relative inline-block ${className}`} ref={dropdownRef}>
      <button
        id="currency-selector-button"
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Select currency"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        className="flex items-center space-x-1.5 sm:space-x-2 px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-xl bg-slate-100 dark:bg-[#0E1B34] border border-slate-200 dark:border-blue-900/50 hover:border-[#84CC16]/70 dark:hover:border-[#84CC16]/70 transition-all duration-200 text-xs font-bold text-slate-800 dark:text-slate-200 shadow-inner group cursor-pointer"
      >
        <span className="text-sm leading-none">{activeCurrency.flag}</span>
        <span className="tracking-tight">{activeCurrency.code}</span>
        <span className="text-[11px] font-semibold text-[#0F4C81] dark:text-[#84CC16]">
          ({activeCurrency.symbol.trim()})
        </span>
        <ChevronDown
          className={`w-3.5 h-3.5 text-slate-400 dark:text-slate-500 transition-transform duration-200 ${
            isOpen ? 'rotate-180 text-[#84CC16]' : 'group-hover:text-slate-700 dark:group-hover:text-slate-300'
          }`}
        />
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div
          role="listbox"
          aria-label="Currency options"
          className="absolute right-0 mt-2 w-80 rounded-2xl bg-white dark:bg-[#0B1528] border border-slate-200 dark:border-blue-900/60 shadow-2xl z-50 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200"
        >
          {/* Header */}
          <div className="p-3 bg-slate-50 dark:bg-[#070D1E] border-b border-slate-200 dark:border-blue-900/40 flex items-center justify-between">
            <div className="flex items-center space-x-1.5 text-xs font-bold text-slate-800 dark:text-slate-200">
              <Coins className="w-3.5 h-3.5 text-[#84CC16]" />
              <span>Multi-Currency Terminal</span>
            </div>
            <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-mono font-bold">18 FX Rails</span>
          </div>

          {/* Search & Region Filter Bar */}
          <div className="p-2.5 border-b border-slate-100 dark:border-blue-900/40 bg-slate-50/50 dark:bg-[#070D1E]/50 space-y-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search currency, code or country..."
                className="w-full pl-8 pr-3 py-1.5 bg-white dark:bg-[#0E1B34] rounded-lg border border-slate-200 dark:border-blue-900/60 text-xs text-slate-800 dark:text-slate-200 placeholder:text-slate-400 focus:outline-hidden focus:border-[#0F4C81] dark:focus:border-blue-500"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] text-slate-400 hover:text-slate-600 font-bold"
                >
                  Clear
                </button>
              )}
            </div>

            {/* Region Tabs */}
            <div className="flex items-center space-x-1 bg-slate-200/60 dark:bg-slate-800/60 p-0.5 rounded-lg text-[10px] font-bold">
              <button
                onClick={() => setRegionFilter('all')}
                className={`flex-1 py-1 rounded-md transition-all ${
                  regionFilter === 'all'
                    ? 'bg-white dark:bg-blue-600 text-[#0F4C81] dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                }`}
              >
                All Currencies
              </button>
              <button
                onClick={() => setRegionFilter('Africa')}
                className={`flex-1 py-1 rounded-md transition-all flex items-center justify-center space-x-1 ${
                  regionFilter === 'Africa'
                    ? 'bg-white dark:bg-blue-600 text-[#0F4C81] dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                }`}
              >
                <span>🌍</span>
                <span>Africa</span>
              </button>
              <button
                onClick={() => setRegionFilter('Global')}
                className={`flex-1 py-1 rounded-md transition-all flex items-center justify-center space-x-1 ${
                  regionFilter === 'Global'
                    ? 'bg-white dark:bg-blue-600 text-[#0F4C81] dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                }`}
              >
                <span>🌐</span>
                <span>Global</span>
              </button>
            </div>
          </div>

          {/* 1-Click Major Currencies Quick Toggle Strip */}
          {!searchQuery && (
            <div className="p-2 border-b border-slate-100 dark:border-blue-900/40 bg-slate-50/70 dark:bg-[#070D1E]/70">
              <div className="flex items-center justify-between mb-1 px-0.5">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Quick Switch</p>
                <span className="text-[9px] text-slate-400 font-mono">Top African & World</span>
              </div>
              <div className="grid grid-cols-6 gap-1">
                {['NGN', 'GHS', 'ZAR', 'UGX', 'ZiG', 'USD'].map((cCode) => {
                  const cur = currencies.find((c) => c.code === cCode);
                  if (!cur) return null;
                  const isSelected = cur.code === currencyCode;
                  return (
                    <button
                      key={cur.code}
                      onClick={() => {
                        setCurrencyCode(cur.code);
                        setIsOpen(false);
                      }}
                      className={`py-1.5 px-0.5 rounded-lg text-center font-bold text-[11px] transition-all flex flex-col items-center justify-center cursor-pointer ${
                        isSelected
                          ? 'bg-[#0F4C81] text-white shadow-xs'
                          : 'bg-white dark:bg-[#0E1B34] text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-blue-900/40 border border-slate-200/80 dark:border-blue-900/40'
                      }`}
                      title={`${cur.name} (${cur.symbol})`}
                    >
                      <span className="text-xs">{cur.flag}</span>
                      <span className="leading-tight mt-0.5 text-[10px]">{cur.code}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* List of Currencies */}
          <div className="max-h-72 overflow-y-auto p-1.5 space-y-1 text-xs">
            {filteredCurrencies.length === 0 ? (
              <div className="p-6 text-center text-slate-400 text-xs">
                No currencies matching &quot;{searchQuery}&quot;
              </div>
            ) : (
              filteredCurrencies.map((cur) => {
                const isSelected = cur.code === currencyCode;
                return (
                  <button
                    key={cur.code}
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => {
                      setCurrencyCode(cur.code);
                      setIsOpen(false);
                    }}
                    className={`w-full p-2.5 rounded-xl text-left flex items-center justify-between transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-[#0F4C81] text-white shadow-xs font-bold'
                        : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#0E1B34]'
                    }`}
                  >
                    <div className="flex items-center space-x-2.5">
                      <span className="text-lg leading-none">{cur.flag}</span>
                      <div>
                        <div className="flex items-center space-x-1.5">
                          <span className="font-extrabold">{cur.code}</span>
                          <span
                            className={
                              isSelected ? 'text-blue-200 font-normal' : 'text-slate-400 dark:text-slate-500 font-normal'
                            }
                          >
                            ({cur.symbol.trim()})
                          </span>
                          <span
                            className={`text-[9px] px-1.5 py-0.2 rounded-full font-bold uppercase ${
                              cur.region === 'Africa'
                                ? isSelected
                                  ? 'bg-emerald-400/30 text-emerald-100'
                                  : 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800'
                                : isSelected
                                ? 'bg-blue-400/30 text-blue-100'
                                : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                            }`}
                          >
                            {cur.region}
                          </span>
                        </div>
                        <p className={`text-[11px] ${isSelected ? 'text-blue-100' : 'text-slate-500 dark:text-slate-400'}`}>
                          {cur.name}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center space-x-2">
                      {cur.code !== 'NGN' && (
                        <span
                          className={`text-[10px] font-mono ${
                            isSelected ? 'text-lime-200 font-semibold' : 'text-slate-400 dark:text-slate-500'
                          }`}
                        >
                          1 {cur.code} ≈ ₦{cur.rateToNgn.toLocaleString()}
                        </span>
                      )}
                      {isSelected && (
                        <div className="w-5 h-5 rounded-full bg-[#84CC16] text-[#0F172A] flex items-center justify-center shrink-0">
                          <Check className="w-3.5 h-3.5 stroke-[3]" />
                        </div>
                      )}
                    </div>
                  </button>
                );
              })
            )}
          </div>

          {/* FX Note */}
          <div className="p-2.5 bg-slate-50 dark:bg-[#070D1E] border-t border-slate-200 dark:border-blue-900/40 text-[10px] text-slate-500 dark:text-slate-400 flex items-center justify-between">
            <span className="flex items-center space-x-1">
              <ArrowRightLeft className="w-3 h-3 text-[#84CC16]" />
              <span>Real-time Interbank FX rates</span>
            </span>
            <span className="font-bold text-[#0F4C81] dark:text-blue-400">PAPSS / Interswitch Rails</span>
          </div>
        </div>
      )}
    </div>
  );
};
