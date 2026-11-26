import React, { useState, useMemo, useEffect, useRef } from 'react';
import { Search, X, ChevronDown } from 'lucide-react';

export interface SearchableOption {
  value: string;
  label: string;
  secondary?: string;
  group: 'Africa' | 'Global';
  keywords?: string;
}

interface SearchableSelectFieldProps {
  id?: string;
  label: string;
  value: string;
  options: SearchableOption[];
  onChange: (value: string) => void;
  placeholder?: string;
  searchPlaceholder?: string;
  isRequired?: boolean;
  error?: string;
  leftIcon?: React.ReactNode;
  africaGroupLabel?: string;
  globalGroupLabel?: string;
}

export const SearchableSelectField: React.FC<SearchableSelectFieldProps> = ({
  id,
  label,
  value,
  options,
  onChange,
  placeholder = 'Select an option',
  searchPlaceholder = 'Search...',
  isRequired = false,
  error,
  leftIcon,
  africaGroupLabel = 'Africa',
  globalGroupLabel = 'Global / Rest of World',
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [regionFilter, setRegionFilter] = useState<'all' | 'Africa' | 'Global'>('all');
  const searchInputRef = useRef<HTMLInputElement>(null);

  const selectedOption = useMemo(
    () => options.find((o) => o.value === value),
    [options, value]
  );

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  const filteredOptions = useMemo(() => {
    const q = query.trim().toLowerCase();
    return options.filter((opt) => {
      if (regionFilter !== 'all' && opt.group !== regionFilter) return false;
      if (!q) return true;
      const haystack = `${opt.label} ${opt.value} ${opt.secondary || ''} ${opt.keywords || ''}`.toLowerCase();
      return haystack.includes(q);
    });
  }, [options, query, regionFilter]);

  const africaOptions = useMemo(
    () => filteredOptions.filter((o) => o.group === 'Africa'),
    [filteredOptions]
  );
  const globalOptions = useMemo(
    () => filteredOptions.filter((o) => o.group === 'Global'),
    [filteredOptions]
  );

  const handleOpen = () => {
    setQuery('');
    setRegionFilter('all');
    setIsOpen(true);
    setTimeout(() => {
      if (typeof window !== 'undefined' && window.innerWidth >= 640) {
        searchInputRef.current?.focus();
      }
    }, 50);
  };

  const handlePick = (val: string) => {
    onChange(val);
    setIsOpen(false);
  };

  return (
    <div className="w-full space-y-1.5 text-left">
      <label
        htmlFor={id}
        className="block text-xs font-bold text-[#072644] dark:text-slate-200 tracking-tight uppercase"
      >
        {label} {isRequired && <span className="text-[#84CC16] font-extrabold">*</span>}
      </label>

      <button
        type="button"
        id={id}
        onClick={handleOpen}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        className={`
          w-full min-h-[44px] sm:min-h-[42px] rounded-xl border bg-white dark:bg-[#071626] px-3 sm:px-3.5 py-2.5
          text-base sm:text-sm text-[#0F172A] dark:text-white text-left
          flex items-center justify-between gap-2 transition-all duration-200 cursor-pointer
          ${
            error
              ? 'border-red-400 focus:border-red-500 ring-2 ring-red-100 dark:ring-red-950/40'
              : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 focus:border-[#0F4C81] focus:ring-2 focus:ring-[#0F4C81]/15'
          }
          focus:outline-none
        `}
      >
        <span className="flex items-center gap-2 min-w-0">
          {leftIcon && <span className="text-slate-400 shrink-0">{leftIcon}</span>}
          <span className="truncate font-medium">
            {selectedOption ? selectedOption.label : placeholder}
          </span>
        </span>
        <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
      </button>

      {error && <p className="text-xs text-red-600 dark:text-red-400 font-medium">{error}</p>}

      {/* Responsive Radio Sheet / Modal Picker */}
      {isOpen && (
        <div
          className="fixed inset-0 z-[120] flex items-end sm:items-center justify-center bg-slate-900/60 backdrop-blur-xs p-0 sm:p-4"
          onClick={() => setIsOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label={label}
        >
          <div
            className="w-full sm:max-w-md bg-white dark:bg-[#0A1F36] rounded-t-3xl sm:rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-700 overflow-hidden flex flex-col max-h-[82vh]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header & Search */}
            <div className="p-4 border-b border-slate-200 dark:border-slate-800 space-y-3 bg-white dark:bg-[#0A1F36]">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-extrabold text-[#072644] dark:text-white">
                    {label}
                  </h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                    {filteredOptions.length} of {options.length} available
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  aria-label="Close selector"
                  className="min-h-[38px] min-w-[38px] rounded-xl flex items-center justify-center text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  ref={searchInputRef}
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={searchPlaceholder}
                  aria-label={searchPlaceholder}
                  className="w-full min-h-[44px] pl-9 pr-9 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#071626] text-base sm:text-sm text-[#072644] dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0F4C81] dark:focus:ring-[#84CC16]"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    aria-label="Clear filter"
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              {/* Region Tabs: All · Africa First · Global */}
              <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-slate-100 dark:bg-[#071626] border border-slate-200 dark:border-slate-800">
                {[
                  { id: 'all' as const, text: 'All' },
                  { id: 'Africa' as const, text: 'Africa First' },
                  { id: 'Global' as const, text: 'Global' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setRegionFilter(tab.id)}
                    className={`min-h-[34px] rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      regionFilter === tab.id
                        ? 'bg-white dark:bg-[#0F4C81] text-[#072644] dark:text-white shadow-xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-[#072644] dark:hover:text-white'
                    }`}
                  >
                    {tab.text}
                  </button>
                ))}
              </div>
            </div>

            {/* Scrollable Radio List (Matching Mobile Sheet Aesthetics) */}
            <div className="flex-1 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
              {filteredOptions.length === 0 ? (
                <div className="p-8 text-center space-y-2">
                  <p className="text-sm font-bold text-[#072644] dark:text-white">
                    No matches found for &ldquo;{query}&rdquo;
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setQuery('');
                      setRegionFilter('all');
                    }}
                    className="min-h-[40px] px-4 py-1.5 rounded-xl bg-[#0F4C81] text-white text-xs font-bold cursor-pointer"
                  >
                    Reset Filter
                  </button>
                </div>
              ) : (
                <>
                  {africaOptions.length > 0 && (
                    <div>
                      <div className="px-4 py-2 bg-slate-50 dark:bg-[#071626] text-[11px] font-extrabold uppercase tracking-wider text-[#0F4C81] dark:text-[#9AE61C] sticky top-0 z-10 border-b border-slate-100 dark:border-slate-800">
                        {africaGroupLabel} ({africaOptions.length})
                      </div>
                      <div className="divide-y divide-slate-100 dark:divide-slate-800">
                        {africaOptions.map((opt) => {
                          const isSelected = opt.value === value;
                          return (
                            <button
                              key={opt.value}
                              type="button"
                              onClick={() => handlePick(opt.value)}
                              className={`w-full min-h-[52px] px-4 py-3 text-left flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                                isSelected
                                  ? 'bg-[#0F4C81]/[0.05] dark:bg-[#84CC16]/10'
                                  : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'
                              }`}
                            >
                              <div className="min-w-0">
                                <p className="text-sm font-semibold text-[#072644] dark:text-white truncate">
                                  {opt.label}
                                </p>
                                {opt.secondary && (
                                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                                    {opt.secondary}
                                  </p>
                                )}
                              </div>
                              <span
                                className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                                  isSelected
                                    ? 'border-[#0F4C81] dark:border-[#84CC16]'
                                    : 'border-slate-300 dark:border-slate-600'
                                }`}
                              >
                                {isSelected && (
                                  <span className="w-2.5 h-2.5 rounded-full bg-[#0F4C81] dark:bg-[#84CC16]" />
                                )}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {globalOptions.length > 0 && (
                    <div>
                      <div className="px-4 py-2 bg-slate-50 dark:bg-[#071626] text-[11px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400 sticky top-0 z-10 border-b border-slate-100 dark:border-slate-800">
                        {globalGroupLabel} ({globalOptions.length})
                      </div>
                      <div className="divide-y divide-slate-100 dark:divide-slate-800">
                        {globalOptions.map((opt) => {
                          const isSelected = opt.value === value;
                          return (
                            <button
                              key={opt.value}
                              type="button"
                              onClick={() => handlePick(opt.value)}
                              className={`w-full min-h-[52px] px-4 py-3 text-left flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                                isSelected
                                  ? 'bg-[#0F4C81]/[0.05] dark:bg-[#84CC16]/10'
                                  : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'
                              }`}
                            >
                              <div className="min-w-0">
                                <p className="text-sm font-semibold text-[#072644] dark:text-white truncate">
                                  {opt.label}
                                </p>
                                {opt.secondary && (
                                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                                    {opt.secondary}
                                  </p>
                                )}
                              </div>
                              <span
                                className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                                  isSelected
                                    ? 'border-[#0F4C81] dark:border-[#84CC16]'
                                    : 'border-slate-300 dark:border-slate-600'
                                }`}
                              >
                                {isSelected && (
                                  <span className="w-2.5 h-2.5 rounded-full bg-[#0F4C81] dark:bg-[#84CC16]" />
                                )}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
