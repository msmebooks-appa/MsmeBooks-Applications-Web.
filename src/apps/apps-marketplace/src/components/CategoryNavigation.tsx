import React, { useState } from 'react';
import { CATEGORIES } from '../data/marketplaceData';
import { DynamicIcon } from './DynamicIcon';
import { ChevronRight } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { PaginationControls } from './PaginationControls';

interface CategoryNavigationProps {
  selectedCategory: string | null;
  onSelectCategory: (categoryName: string | null) => void;
}

const CATEGORIES_PER_PAGE = 12;

export const CategoryNavigation: React.FC<CategoryNavigationProps> = ({
  selectedCategory,
  onSelectCategory,
}) => {
  const { tCategory } = useLanguage();
  const [startPage, setStartPage] = useState(1);
  const [endPage, setEndPage] = useState(1);

  const totalPages = Math.max(1, Math.ceil(CATEGORIES.length / CATEGORIES_PER_PAGE));
  const visibleCategories = CATEGORIES.slice(
    (startPage - 1) * CATEGORIES_PER_PAGE,
    endPage * CATEGORIES_PER_PAGE
  );

  const handleLoadMore = () => {
    setEndPage((prev) => Math.min(totalPages, prev + 1));
  };

  const handleGoToPage = (page: number) => {
    setStartPage(page);
    setEndPage(page);
  };

  return (
    <section id="marketplace-categories" className="py-12 bg-white dark:bg-[#070D1D] border-b border-slate-200/80 dark:border-slate-800 transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#0A58CA] dark:text-[#84CC16] mb-1">
              <span>EXPLORE BY CAPABILITY</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              Marketplace Categories
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-1 max-w-2xl">
              Browse business solutions categorized by core function, accounting module, or operational capability.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => onSelectCategory(null)}
              className={`px-3.5 py-2 text-xs font-semibold rounded-lg border transition-all ${
                selectedCategory === null
                  ? 'bg-[#0A58CA] text-white border-[#0A58CA] shadow-xs'
                  : 'bg-white dark:bg-[#0F1B33] text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 hover:bg-slate-50 dark:hover:bg-[#152342]'
              }`}
            >
              All Categories ({CATEGORIES.length})
            </button>
          </div>
        </div>

        {/* Category Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
          {visibleCategories.map((cat) => {
            const isSelected = selectedCategory === cat.name;

            return (
              <button
                key={cat.id}
                onClick={() => onSelectCategory(isSelected ? null : cat.name)}
                className={`p-3.5 text-left rounded-xl border transition-all flex flex-col justify-between group h-full ${
                  isSelected
                    ? 'bg-blue-50/80 dark:bg-blue-950/40 border-[#0A58CA] ring-2 ring-[#0A58CA]/20 shadow-xs'
                    : 'bg-white dark:bg-[#0F1B33] border-slate-200 dark:border-slate-800 hover:border-[#0A58CA]/50 hover:bg-slate-50/80 dark:hover:bg-[#142344]'
                }`}
              >
                <div>
                  <div
                    className={`w-9 h-9 rounded-lg flex items-center justify-center mb-2.5 transition-colors ${
                      isSelected
                        ? 'bg-[#0A58CA] text-white'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 group-hover:bg-[#0A58CA]/10 group-hover:text-[#0A58CA] dark:group-hover:text-[#84CC16]'
                    }`}
                  >
                    <DynamicIcon name={cat.iconName} className="w-4 h-4" />
                  </div>
                  <h3
                    className={`text-xs font-bold leading-snug line-clamp-2 ${
                      isSelected
                        ? 'text-[#0A58CA] dark:text-[#84CC16]'
                        : 'text-slate-900 dark:text-white group-hover:text-[#0A58CA] dark:group-hover:text-[#84CC16]'
                    }`}
                  >
                    {tCategory(cat.name)}
                  </h3>
                </div>

                <div className="mt-3 pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-400 dark:text-slate-500">
                  <span>{cat.appCount} apps</span>
                  <ChevronRight
                    className={`w-3.5 h-3.5 transition-transform ${
                      isSelected ? 'text-[#0A58CA] dark:text-[#84CC16] translate-x-0.5' : 'group-hover:translate-x-0.5'
                    }`}
                  />
                </div>
              </button>
            );
          })}
        </div>

        {/* Load More & Page Number Pagination */}
        <PaginationControls
          startPage={startPage}
          endPage={endPage}
          totalPages={totalPages}
          loadMoreLabel="Load More Categories"
          onLoadMore={handleLoadMore}
          onGoToPage={handleGoToPage}
        />
      </div>
    </section>
  );
};
