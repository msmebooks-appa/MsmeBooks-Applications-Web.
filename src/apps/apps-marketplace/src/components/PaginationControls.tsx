import React from 'react';
import { ChevronLeft, ChevronRight, Plus, RotateCcw } from 'lucide-react';

interface PaginationControlsProps {
  startPage: number;
  endPage: number;
  totalPages: number;
  loadMoreLabel?: string;
  onLoadMore: () => void;
  onGoToPage: (page: number) => void;
}

export const PaginationControls: React.FC<PaginationControlsProps> = ({
  startPage,
  endPage,
  totalPages,
  loadMoreLabel = 'Load More',
  onLoadMore,
  onGoToPage,
}) => {
  if (totalPages <= 1) return null;

  const canLoadMore = endPage < totalPages;
  const isExpandedMultiple = endPage > startPage;
  const pages = Array.from({ length: totalPages }, (_, idx) => idx + 1);

  return (
    <div className="mt-8 pt-6 border-t border-slate-200/80 dark:border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-4">
      {/* Load More / Collapse Action */}
      <div className="flex items-center gap-2.5">
        {canLoadMore ? (
          <button
            type="button"
            onClick={onLoadMore}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-bold text-white bg-[#0A58CA] hover:bg-[#07419A] active:bg-[#053275] rounded-xl shadow-xs hover:shadow transition-all cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5 text-[#84CC16]" />
            <span>{loadMoreLabel}</span>
          </button>
        ) : isExpandedMultiple ? (
          <button
            type="button"
            onClick={() => onGoToPage(1)}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-[#0F1B33] hover:bg-slate-200/80 dark:hover:bg-[#152342] border border-slate-200 dark:border-slate-700 rounded-xl transition-all cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Back to Page 1</span>
          </button>
        ) : (
          <div className="hidden sm:block" />
        )}
      </div>

      {/* Numbered Page Navigation */}
      <nav
        aria-label="Pagination"
        className="inline-flex items-center gap-1.5 flex-wrap justify-center"
      >
        <button
          type="button"
          onClick={() => onGoToPage(Math.max(1, startPage - 1))}
          disabled={startPage <= 1}
          aria-label="Previous page"
          className="inline-flex items-center gap-1 px-3 py-2 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0F1B33] text-slate-700 dark:text-slate-200 hover:border-[#0A58CA] hover:text-[#0A58CA] dark:hover:border-[#84CC16] dark:hover:text-[#84CC16] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
        >
          <ChevronLeft className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Prev</span>
        </button>

        {pages.map((page) => {
          const isActive = page >= startPage && page <= endPage;
          return (
            <button
              key={page}
              type="button"
              onClick={() => onGoToPage(page)}
              aria-label={`Page ${page}`}
              aria-current={isActive && startPage === endPage ? 'page' : undefined}
              className={`min-w-[34px] h-[34px] px-2.5 text-xs font-bold rounded-lg border transition-all cursor-pointer ${
                isActive
                  ? 'bg-[#0A58CA] text-white border-[#0A58CA] shadow-xs'
                  : 'bg-white dark:bg-[#0F1B33] text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-[#0A58CA]/60 hover:text-[#0A58CA] dark:hover:border-[#84CC16] dark:hover:text-[#84CC16]'
              }`}
            >
              {page}
            </button>
          );
        })}

        <button
          type="button"
          onClick={() => onGoToPage(Math.min(totalPages, endPage + 1))}
          disabled={endPage >= totalPages}
          aria-label="Next page"
          className="inline-flex items-center gap-1 px-3 py-2 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0F1B33] text-slate-700 dark:text-slate-200 hover:border-[#0A58CA] hover:text-[#0A58CA] dark:hover:border-[#84CC16] dark:hover:text-[#84CC16] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
        >
          <span className="hidden sm:inline">Next</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </nav>
    </div>
  );
};
