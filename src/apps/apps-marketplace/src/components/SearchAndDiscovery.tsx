import React, { useState, useRef, useEffect } from 'react';
import { Search, X, Sparkles, ArrowRight, Tag } from 'lucide-react';
import { MarketplaceApp } from '../types/marketplace';
import { useLanguage } from '../context/LanguageContext';

interface SearchAndDiscoveryProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  onSelectSuggestion: (query: string) => void;
  onSelectCategory: (categoryId: string) => void;
  apps: MarketplaceApp[];
  activeCategory: string | null;
  resultsCount: number;
  onOpenAiAssistant?: () => void;
}

const POPULAR_SEARCHES = [
  'Inventory Management',
  'WhatsApp Integration',
  'E-commerce',
  'Hotel Management',
  'Restaurant POS',
  'Payment Gateways',
  'AI Business Tools',
  'Payroll and HR',
  'E-invoicing',
  'Business Intelligence',
];

export const SearchAndDiscovery: React.FC<SearchAndDiscoveryProps> = ({
  searchQuery,
  onSearchChange,
  onSelectSuggestion,
  onSelectCategory,
  apps,
  resultsCount,
  onOpenAiAssistant,
}) => {
  const { t, tCategory } = useLanguage();
  const [showAutocomplete, setShowAutocomplete] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Derive autocomplete matches based on query
  const autocompleteSuggestions = searchQuery.trim().length > 1
    ? apps
        .filter(
          (a) =>
            a.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            a.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
            a.industryTags.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase())) ||
            a.developer.name.toLowerCase().includes(searchQuery.toLowerCase())
        )
        .slice(0, 5)
    : [];

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setShowAutocomplete(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <section className="py-10 bg-slate-50/70 dark:bg-[#080E20] border-b border-slate-200/80 dark:border-slate-800 transition-colors duration-200">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center space-y-3 mb-6">
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            {t('search.headline')}
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 max-w-2xl mx-auto">
            {t('search.subheadline')}
          </p>
        </div>

        {/* Search Input Box with Autocomplete */}
        <div ref={containerRef} className="relative max-w-3xl mx-auto">
          <div className="relative flex items-center bg-white dark:bg-[#0F1B33] rounded-2xl shadow-sm border-2 border-slate-200 dark:border-slate-700/80 hover:border-[#0A58CA]/60 dark:hover:border-[#0A58CA] focus-within:border-[#0A58CA] focus-within:ring-4 focus-within:ring-blue-100 dark:focus-within:ring-blue-950/40 transition-all p-1.5">
            <div className="pl-3.5 pr-2 text-slate-400">
              <Search className="w-5 h-5 text-slate-400 dark:text-slate-500" />
            </div>

            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                onSearchChange(e.target.value);
                setShowAutocomplete(true);
              }}
              onFocus={() => setShowAutocomplete(true)}
              placeholder={t('search.inputPlaceholder')}
              className="w-full py-2.5 text-sm sm:text-base text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 bg-transparent outline-none"
            />

            {searchQuery && (
              <button
                onClick={() => {
                  onSearchChange('');
                  setShowAutocomplete(false);
                }}
                className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
                title="Clear search"
                aria-label="Clear search input"
              >
                <X className="w-4 h-4" />
              </button>
            )}

            <button
              onClick={() => setShowAutocomplete(false)}
              className="hidden sm:inline-flex items-center gap-1.5 px-5 py-2.5 text-sm font-semibold text-white bg-[#0A58CA] hover:bg-[#07419A] rounded-xl transition-colors whitespace-nowrap ml-1"
            >
              <span>{t('card.connect') ? 'Search' : 'Search'}</span>
            </button>
          </div>

          {/* Autocomplete Dropdown */}
          {showAutocomplete && autocompleteSuggestions.length > 0 && (
            <div className="absolute top-full left-0 right-0 mt-2 bg-white dark:bg-[#0F1B33] rounded-xl shadow-xl border border-slate-200 dark:border-slate-700 divide-y divide-slate-100 dark:divide-slate-800 z-30 overflow-hidden">
              <div className="p-2 text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 bg-slate-50 dark:bg-[#0D182E]">
                Matching Marketplace Apps ({autocompleteSuggestions.length})
              </div>
              {autocompleteSuggestions.map((item) => (
                <button
                  key={item.id}
                  onClick={() => {
                    onSelectSuggestion(item.name);
                    setShowAutocomplete(false);
                  }}
                  className="w-full text-left p-3 hover:bg-blue-50/60 dark:hover:bg-slate-800/60 transition-colors flex items-center justify-between group"
                >
                  <div>
                    <p className="text-sm font-semibold text-slate-900 dark:text-white group-hover:text-[#0A58CA] dark:group-hover:text-[#84CC16]">
                      {item.name}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {item.category} · {item.developer.name}
                    </p>
                  </div>
                  <span className="text-xs font-semibold text-[#0A58CA] dark:text-[#84CC16] opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1">
                    View <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Popular Search Suggestions (Functional Segmented Tabs / Shortcuts) */}
        <div className="mt-5 max-w-3xl mx-auto">
          <div className="flex items-center gap-2 mb-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
            <Sparkles className="w-3.5 h-3.5 text-[#84CC16]" />
            <span>Popular searches:</span>
          </div>

          <div className="flex flex-wrap gap-2">
            {POPULAR_SEARCHES.map((term) => {
              const isSelected = searchQuery.toLowerCase() === term.toLowerCase();
              return (
                <button
                  key={term}
                  onClick={() => onSelectSuggestion(term)}
                  className={`text-xs px-3 py-1.5 rounded-lg border font-medium transition-all ${
                    isSelected
                      ? 'bg-[#0A58CA] text-white border-[#0A58CA] shadow-xs'
                      : 'bg-white dark:bg-[#0F1B33] text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-[#0A58CA]/60 hover:bg-slate-50 dark:hover:bg-[#152342]'
                  }`}
                >
                  {term}
                </button>
              );
            })}
          </div>
        </div>

        {/* AI Marketplace Consultant Quick Trigger */}
        {onOpenAiAssistant && (
          <div className="mt-5 max-w-3xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 p-3.5 bg-gradient-to-r from-blue-50/90 via-white to-blue-50/70 dark:from-[#0F1B33] dark:via-[#132345] dark:to-[#0F1B33] rounded-2xl border border-blue-200/80 dark:border-slate-700/80 shadow-2xs">
            <div className="flex items-center gap-2.5 text-xs text-slate-700 dark:text-slate-200">
              <span className="p-1.5 rounded-xl bg-[#0A58CA]/10 dark:bg-[#84CC16]/10 text-[#0A58CA] dark:text-[#84CC16] shrink-0">
                <Sparkles className="w-4 h-4" />
              </span>
              <span>
                Need specific tools? <strong>Ask our AI Consultant</strong> to match verified apps by your workflow needs, budget & location.
              </span>
            </div>
            <button
              type="button"
              onClick={onOpenAiAssistant}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#0A58CA] hover:bg-[#07419A] text-white font-bold rounded-xl text-xs whitespace-nowrap transition-colors shadow-2xs shrink-0 self-end sm:self-auto"
            >
              <span>Ask AI Matcher</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Results Count & Filter Status */}
        {searchQuery && (
          <div className="mt-4 max-w-3xl mx-auto flex items-center justify-between text-xs text-slate-600 dark:text-slate-300 bg-white dark:bg-[#0F1B33] p-2.5 rounded-lg border border-slate-200 dark:border-slate-700">
            <span>
              Found <strong className="text-slate-900 dark:text-white">{resultsCount}</strong> matching result{resultsCount === 1 ? '' : 's'} for &ldquo;{searchQuery}&rdquo;
            </span>
            <button
              onClick={() => onSearchChange('')}
              className="text-[#0A58CA] dark:text-[#84CC16] font-medium hover:underline text-xs"
            >
              Reset search
            </button>
          </div>
        )}
      </div>
    </section>
  );
};
