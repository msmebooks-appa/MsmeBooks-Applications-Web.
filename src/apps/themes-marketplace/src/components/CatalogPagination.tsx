import React from 'react';
import { ChevronLeft, ChevronRight, Plus, Loader2 } from 'lucide-react';
import { LanguageCode } from '../types/marketplace';
import { getTranslations } from '../i18n/translations';

interface CatalogPaginationProps {
  currentPage: number;
  totalPages: number;
  pageSize: number;
  totalItems: number;
  startItemIndex: number;
  endItemIndex: number;
  remainingItemsCount: number;
  autoLoadEnabled: boolean;
  isLoadingNextPage: boolean;
  language: LanguageCode;
  sentinelRef: React.RefObject<HTMLDivElement | null>;
  onPageChange: (page: number) => void;
  onViewMore: () => void;
  onPageSizeChange: (newSize: number) => void;
  onToggleAutoLoad: () => void;
}

export const CatalogPagination: React.FC<CatalogPaginationProps> = ({
  currentPage,
  totalPages,
  pageSize,
  totalItems,
  startItemIndex,
  endItemIndex,
  remainingItemsCount,
  autoLoadEnabled,
  isLoadingNextPage,
  language,
  sentinelRef,
  onPageChange,
  onViewMore,
  onPageSizeChange,
  onToggleAutoLoad,
}) => {
  const t = getTranslations(language);

  if (totalItems === 0) return null;

  const pageNumbers = Array.from({ length: totalPages }, (_, idx) => idx + 1);
  const nextBatchSize = Math.min(pageSize, remainingItemsCount);

  return (
    <div className="mt-10 space-y-4">
      {/* Scroll Sentinel for Automatic Page Loading */}
      <div ref={sentinelRef} className="h-1 w-full" aria-hidden="true" />

      {isLoadingNextPage && (
        <div className="flex items-center justify-center gap-2 py-3 text-xs font-semibold text-[#0F52BA] dark:text-[#84CC16]">
          <Loader2 className="w-4 h-4 animate-spin" />
          <span>{t.filters.autoLoadingText}</span>
        </div>
      )}

      {/* Main Pagination & View More Control Bar */}
      <div className="bg-white dark:bg-[#0F172A] rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5 flex flex-col lg:flex-row items-center justify-between gap-4 shadow-2xs transition-colors">
        {/* Left: Item Range & Per-Page Selector */}
        <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3 text-xs text-slate-600 dark:text-slate-300">
          <span className="tabular-nums font-medium">
            {t.filters.showingRange}{' '}
            <strong className="text-slate-900 dark:text-white">
              {startItemIndex + 1}–{endItemIndex}
            </strong>{' '}
            {t.filters.ofWord}{' '}
            <strong className="text-slate-900 dark:text-white">{totalItems}</strong>{' '}
            {t.filters.templatesWord}
          </span>

          <span className="text-slate-300 dark:text-slate-700 hidden sm:inline">|</span>

          <label className="inline-flex items-center gap-1.5 text-xs">
            <span className="text-slate-500 dark:text-slate-400">{t.filters.perPageLabel}</span>
            <select
              value={pageSize}
              onChange={(e) => onPageSizeChange(Number(e.target.value))}
              aria-label="Templates per page"
              className="px-2.5 py-1.5 rounded-lg bg-slate-50 dark:bg-[#1E293B] border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-800 dark:text-slate-100 focus:outline-hidden focus:border-[#0F52BA] cursor-pointer tabular-nums"
            >
              <option value={4}>4</option>
              <option value={6}>6</option>
              <option value={8}>8</option>
              <option value={12}>12</option>
            </select>
          </label>
        </div>

        {/* Center: Numbered Page Controls + View More Action */}
        <div className="flex flex-wrap items-center justify-center gap-2">
          {totalPages > 1 && (
            <div className="flex items-center gap-1 bg-slate-100 dark:bg-[#1E293B] p-1 rounded-xl border border-slate-200 dark:border-slate-700">
              <button
                type="button"
                onClick={() => onPageChange(currentPage - 1)}
                disabled={currentPage <= 1}
                aria-label="Previous page"
                className="px-2.5 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1 text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-800 disabled:opacity-40 disabled:pointer-events-none transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{t.filters.previousPage}</span>
              </button>

              {pageNumbers.map((pageNum) => {
                const isActive = pageNum === currentPage;
                return (
                  <button
                    key={pageNum}
                    type="button"
                    onClick={() => onPageChange(pageNum)}
                    aria-label={`Page ${pageNum}`}
                    aria-current={isActive ? 'page' : undefined}
                    className={`min-w-8 h-8 px-2.5 rounded-lg text-xs font-bold tabular-nums transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-[#0F52BA] text-white shadow-xs'
                        : 'text-slate-700 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800'
                    }`}
                  >
                    {pageNum}
                  </button>
                );
              })}

              <button
                type="button"
                onClick={() => onPageChange(currentPage + 1)}
                disabled={currentPage >= totalPages}
                aria-label="Next page"
                className="px-2.5 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1 text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-800 disabled:opacity-40 disabled:pointer-events-none transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span className="hidden sm:inline">{t.filters.nextPage}</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {remainingItemsCount > 0 ? (
            <button
              type="button"
              onClick={onViewMore}
              className="px-4 py-2 rounded-xl bg-[#84CC16] hover:bg-lime-400 text-[#0A3D91] text-xs font-black inline-flex items-center gap-1.5 shadow-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>
                {t.filters.viewMoreBtn} (+{nextBatchSize})
              </span>
            </button>
          ) : (
            <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 px-2">
              {t.filters.allTemplatesShown}
            </span>
          )}
        </div>

        {/* Right: Auto-Load Next Page Toggle */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            role="switch"
            aria-checked={autoLoadEnabled}
            onClick={onToggleAutoLoad}
            className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer group whitespace-nowrap shrink-0"
          >
            <span
              className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${
                autoLoadEnabled
                  ? 'bg-[#0F52BA] dark:bg-[#84CC16]'
                  : 'bg-slate-300 dark:bg-slate-700'
              }`}
            >
              <span
                className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white dark:bg-slate-950 transition-transform ${
                  autoLoadEnabled ? 'translate-x-4.5' : 'translate-x-1'
                }`}
              />
            </span>
            <span>{t.filters.autoLoadLabel}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
