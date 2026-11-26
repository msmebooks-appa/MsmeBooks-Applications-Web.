import React, { useState } from 'react';
import {
  X,
  Check,
  SlidersHorizontal,
  ArrowUpDown,
  Grid,
  List,
  RotateCcw,
  Tag,
  Hash,
} from 'lucide-react';
import { MarketplaceCategory, Industry, LanguageCode } from '../types/marketplace';
import { getTranslations } from '../i18n/translations';

export type SortOption =
  | 'popular'
  | 'latest'
  | 'rating'
  | 'price-low'
  | 'price-high'
  | 'downloads';

interface SearchAndFiltersProps {
  currentCategory: MarketplaceCategory;
  onSelectCategory: (category: MarketplaceCategory) => void;
  selectedIndustry: Industry;
  onSelectIndustry: (industry: Industry) => void;
  priceFilter: 'all' | 'free' | 'premium' | 'discounted';
  onPriceFilterChange: (filter: 'all' | 'free' | 'premium' | 'discounted') => void;
  selectedModules: string[];
  onToggleModule: (module: string) => void;
  selectedTags: string[];
  availableTags: string[];
  onToggleTag: (tag: string) => void;
  sortBy: SortOption;
  onSortByChange: (sort: SortOption) => void;
  viewMode: 'grid' | 'list';
  onViewModeChange: (mode: 'grid' | 'list') => void;
  totalResults: number;
  onResetFilters: () => void;
  language?: LanguageCode;
}

export const SearchAndFilters: React.FC<SearchAndFiltersProps> = ({
  currentCategory,
  onSelectCategory,
  selectedIndustry,
  onSelectIndustry,
  priceFilter,
  onPriceFilterChange,
  selectedModules,
  onToggleModule,
  selectedTags,
  availableTags,
  onToggleTag,
  sortBy,
  onSortByChange,
  viewMode,
  onViewModeChange,
  totalResults,
  onResetFilters,
  language = 'en',
}) => {
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const t = getTranslations(language);

  const industries: Industry[] = [
    'All Industries',
    'Retail & Supermarket',
    'Fashion & Apparel',
    'Electronics & Gadgets',
    'Restaurant & Food',
    'Hotel & Hospitality',
    'Booking & Appointments',
    'Real Estate',
    'Beauty & Spa',
    'Healthcare & Pharmacy',
    'Logistics & Transportation',
    'Professional Services',
    'Portfolio & Agency',
  ];

  const modulesList = [
    'MsmeBooks POS',
    'MsmeBooks Inventory',
    'MsmeBooks Accounting',
    'MsmeBooks Ecommerce',
    'MsmeBooks Hotel/PMS',
    'MsmeBooks Restaurant',
    'MsmeBooks Booking',
    'MsmeBooks Invoicing',
    'MsmeBooks CRM',
  ];

  const hasActiveFilters =
    currentCategory !== 'all' ||
    selectedIndustry !== 'All Industries' ||
    priceFilter !== 'all' ||
    selectedModules.length > 0 ||
    selectedTags.length > 0;

  return (
    <div className="bg-white dark:bg-[#0B1120] border-b border-slate-200 dark:border-slate-800 py-4 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top Controls Row */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          {/* Left: Quick Category and Pricing Chips */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 max-w-full no-scrollbar">
            {/* Price Filter Pills */}
            <div className="flex items-center p-1 bg-slate-100 dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-300 shrink-0">
              <button
                onClick={() => onPriceFilterChange('all')}
                className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                  priceFilter === 'all'
                    ? 'bg-white dark:bg-slate-800 text-[#0F52BA] dark:text-[#84CC16] shadow-xs font-black'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {t.filters.allPrices}
              </button>
              <button
                onClick={() => onPriceFilterChange('free')}
                className={`px-3 py-1.5 rounded-lg transition-all flex items-center gap-1 cursor-pointer ${
                  priceFilter === 'free'
                    ? 'bg-lime-500 text-slate-950 shadow-xs font-black'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Tag className="w-3 h-3" />
                <span>{t.filters.freeOnly}</span>
              </button>
              <button
                onClick={() => onPriceFilterChange('premium')}
                className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                  priceFilter === 'premium'
                    ? 'bg-[#0F52BA] text-white shadow-xs font-black'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {t.filters.premium}
              </button>
              <button
                onClick={() => onPriceFilterChange('discounted')}
                className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                  priceFilter === 'discounted'
                    ? 'bg-amber-500 text-white shadow-xs font-black'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {t.filters.onSale}
              </button>
            </div>

            {/* Industry Selector Dropdown */}
            <div className="relative shrink-0">
              <select
                value={selectedIndustry}
                onChange={(e) => onSelectIndustry(e.target.value as Industry)}
                aria-label="Filter templates by industry"
                className="px-3 py-2 bg-slate-100 dark:bg-slate-900 hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-700 focus:outline-hidden cursor-pointer"
              >
                {industries.map((ind) => (
                  <option key={ind} value={ind}>
                    {ind}
                  </option>
                ))}
              </select>
            </div>

            {/* Mobile Filter Drawer Button */}
            <button
              onClick={() => setMobileFilterOpen(!mobileFilterOpen)}
              className="lg:hidden px-3 py-2 bg-slate-100 dark:bg-slate-900 hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 text-xs font-bold rounded-xl border border-slate-200 dark:border-slate-700 flex items-center gap-1.5 shrink-0 cursor-pointer"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-[#0F52BA] dark:text-[#84CC16]" />
              <span>Filters ({selectedModules.length + selectedTags.length})</span>
            </button>

            {hasActiveFilters && (
              <button
                onClick={onResetFilters}
                className="px-2.5 py-1.5 text-xs text-rose-600 dark:text-rose-400 hover:text-rose-700 font-bold flex items-center gap-1 shrink-0 cursor-pointer"
                title="Reset all search filters"
              >
                <RotateCcw className="w-3 h-3" />
                <span>{t.filters.reset}</span>
              </button>
            )}
          </div>

          {/* Right: Results Count, Sorting and Grid/List View Mode */}
          <div className="flex items-center gap-3 shrink-0 ml-auto">
            <span className="text-xs text-slate-500 dark:text-slate-400 hidden sm:inline font-medium">
              {t.filters.showing}{' '}
              <strong className="text-slate-800 dark:text-slate-100">{totalResults}</strong>{' '}
              {t.filters.templatesWord}
            </span>

            {/* Sort Dropdown */}
            <div className="flex items-center gap-1 text-xs">
              <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />
              <select
                value={sortBy}
                onChange={(e) => onSortByChange(e.target.value as SortOption)}
                aria-label="Sort templates by"
                className="px-2.5 py-1.5 bg-slate-100 dark:bg-slate-900 hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 focus:outline-hidden cursor-pointer"
              >
                <option value="popular">{t.filters.sortPopular}</option>
                <option value="latest">{t.filters.sortLatest}</option>
                <option value="rating">{t.filters.sortRating}</option>
                <option value="downloads">{t.filters.sortDownloads}</option>
                <option value="price-low">{t.filters.sortPriceLow}</option>
                <option value="price-high">{t.filters.sortPriceHigh}</option>
              </select>
            </div>

            {/* View Mode Toggle */}
            <div className="hidden sm:flex items-center p-0.5 bg-slate-100 dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-700">
              <button
                onClick={() => onViewModeChange('grid')}
                className={`p-1.5 rounded-md cursor-pointer ${
                  viewMode === 'grid'
                    ? 'bg-white dark:bg-slate-800 text-[#0F52BA] dark:text-[#84CC16] shadow-2xs'
                    : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
                }`}
                title="Grid view"
              >
                <Grid className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => onViewModeChange('list')}
                className={`p-1.5 rounded-md cursor-pointer ${
                  viewMode === 'list'
                    ? 'bg-white dark:bg-slate-800 text-[#0F52BA] dark:text-[#84CC16] shadow-2xs'
                    : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
                }`}
                title="List view"
              >
                <List className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Tag-Based Discovery Filter Row */}
        <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center gap-1.5 text-xs">
          <span className="text-slate-500 dark:text-slate-400 font-bold text-[11px] mr-1 flex items-center gap-1">
            <Hash className="w-3 h-3 text-[#84CC16]" />
            <span>{t.filters.filterByTag}</span>
          </span>
          {availableTags.map((tag) => {
            const isSelected = selectedTags.includes(tag);
            return (
              <button
                key={tag}
                type="button"
                onClick={() => onToggleTag(tag)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all flex items-center gap-1 cursor-pointer border ${
                  isSelected
                    ? 'bg-[#84CC16] text-[#0A3D91] border-lime-500 shadow-xs'
                    : 'bg-blue-50/70 dark:bg-slate-900 hover:bg-blue-100 dark:hover:bg-slate-800 text-[#0F52BA] dark:text-sky-300 border-blue-200/70 dark:border-slate-700'
                }`}
              >
                {isSelected && <Check className="w-3 h-3" />}
                <span>#{tag}</span>
              </button>
            );
          })}
        </div>

        {/* MsmeBooks Module Compatibility Chips Row (Desktop) */}
        <div className="mt-2.5 pt-2.5 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center gap-1.5 text-xs">
          <span className="text-slate-400 dark:text-slate-500 font-semibold text-[11px] mr-1">
            {t.filters.filterByModule}
          </span>
          {modulesList.map((mod) => {
            const isSelected = selectedModules.includes(mod);
            return (
              <button
                key={mod}
                onClick={() => onToggleModule(mod)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all flex items-center gap-1 cursor-pointer ${
                  isSelected
                    ? 'bg-[#0F52BA] text-white shadow-2xs font-bold'
                    : 'bg-slate-100 dark:bg-slate-900 hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200/80 dark:border-slate-700'
                }`}
              >
                {isSelected && <Check className="w-3 h-3 text-[#84CC16]" />}
                <span>{mod.replace('MsmeBooks ', '')}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Mobile Filters Drawer Modal */}
      {mobileFilterOpen && (
        <div className="lg:hidden fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex justify-end">
          <div className="w-80 bg-white dark:bg-slate-900 h-full p-5 flex flex-col justify-between shadow-2xl overflow-y-auto border-l dark:border-slate-800">
            <div>
              <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
                <div className="flex items-center gap-2">
                  <SlidersHorizontal className="w-4 h-4 text-[#0F52BA] dark:text-[#84CC16]" />
                  <span className="font-bold text-sm text-slate-900 dark:text-white">
                    Module & Tag Filters
                  </span>
                </div>
                <button
                  onClick={() => setMobileFilterOpen(false)}
                  className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="py-4 space-y-5">
                <div>
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-2">
                    Tags
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {availableTags.map((tag) => {
                      const isSelected = selectedTags.includes(tag);
                      return (
                        <button
                          key={tag}
                          type="button"
                          onClick={() => onToggleTag(tag)}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border ${
                            isSelected
                              ? 'bg-[#84CC16] text-[#0A3D91] border-lime-500'
                              : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                          }`}
                        >
                          #{tag}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-2">
                    MsmeBooks Module Compatibility
                  </label>
                  <div className="space-y-1.5">
                    {modulesList.map((mod) => {
                      const isSelected = selectedModules.includes(mod);
                      return (
                        <button
                          key={mod}
                          onClick={() => onToggleModule(mod)}
                          className={`w-full text-left px-3 py-2 rounded-lg text-xs font-medium flex items-center justify-between border ${
                            isSelected
                              ? 'bg-blue-50 dark:bg-blue-950/60 border-blue-300 dark:border-blue-700 text-[#0F52BA] dark:text-[#84CC16] font-bold'
                              : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                          }`}
                        >
                          <span>{mod}</span>
                          {isSelected && <Check className="w-4 h-4 text-[#0F52BA] dark:text-[#84CC16]" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex gap-2">
              <button
                onClick={onResetFilters}
                className="flex-1 py-2 text-xs font-bold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl"
              >
                Clear
              </button>
              <button
                onClick={() => setMobileFilterOpen(false)}
                className="flex-1 py-2 text-xs font-bold text-white bg-[#0F52BA] hover:bg-[#0A3D91] rounded-xl"
              >
                Apply Filters
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
