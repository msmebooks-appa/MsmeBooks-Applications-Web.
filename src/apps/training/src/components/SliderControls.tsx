import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface SliderArrowsProps {
  page: number;
  pageCount: number;
  onChange: (page: number) => void;
}

export const SliderArrows: React.FC<SliderArrowsProps> = ({ page, pageCount, onChange }) => {
  if (pageCount <= 1) return null;
  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        aria-label="Previous slide"
        onClick={() => onChange((page - 1 + pageCount) % pageCount)}
        className="w-9 h-9 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-[#0B4F9C] dark:text-blue-300 hover:bg-blue-50 dark:hover:bg-slate-700 flex items-center justify-center cursor-pointer transition-colors"
      >
        <ChevronLeft className="w-4 h-4" />
      </button>
      <button
        type="button"
        aria-label="Next slide"
        onClick={() => onChange((page + 1) % pageCount)}
        className="w-9 h-9 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-[#0B4F9C] dark:text-blue-300 hover:bg-blue-50 dark:hover:bg-slate-700 flex items-center justify-center cursor-pointer transition-colors"
      >
        <ChevronRight className="w-4 h-4" />
      </button>
    </div>
  );
};

/**
 * Bottom slider bar: previous arrow, pagination dots, next arrow, centred
 * below the cards.
 */
export const SliderDots: React.FC<SliderArrowsProps> = ({ page, pageCount, onChange }) => {
  if (pageCount <= 1) return null;
  return (
    <div className="mt-8 flex items-center justify-center gap-4">
      <button
        type="button"
        aria-label="Previous slide"
        onClick={() => onChange((page - 1 + pageCount) % pageCount)}
        className="w-10 h-10 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-[#0B4F9C] dark:text-blue-300 hover:bg-[#0B4F9C] hover:text-white dark:hover:bg-blue-500 dark:hover:text-white shadow-sm flex items-center justify-center cursor-pointer transition-colors shrink-0"
      >
        <ChevronLeft className="w-5 h-5" />
      </button>
      <div className="flex items-center justify-center gap-2">
        {Array.from({ length: pageCount }).map((_, i) => (
          <button
            key={i}
            type="button"
            aria-label={`Go to slide ${i + 1}`}
            aria-current={i === page ? 'true' : undefined}
            onClick={() => onChange(i)}
            className={`h-2.5 rounded-full transition-all cursor-pointer ${
              i === page ? 'w-8 bg-[#0B4F9C] dark:bg-blue-400' : 'w-2.5 bg-slate-300 dark:bg-slate-600 hover:bg-slate-400 dark:hover:bg-slate-500'
            }`}
          />
        ))}
      </div>
      <button
        type="button"
        aria-label="Next slide"
        onClick={() => onChange((page + 1) % pageCount)}
        className="w-10 h-10 rounded-full bg-[#0B4F9C] dark:bg-blue-500 text-white hover:bg-[#083b75] dark:hover:bg-blue-400 shadow-md flex items-center justify-center cursor-pointer transition-colors shrink-0"
      >
        <ChevronRight className="w-5 h-5" />
      </button>
    </div>
  );
};
