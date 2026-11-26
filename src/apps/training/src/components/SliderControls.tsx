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

export const SliderDots: React.FC<SliderArrowsProps> = ({ page, pageCount, onChange }) => {
  if (pageCount <= 1) return null;
  return (
    <div className="flex items-center justify-center gap-2 mt-6">
      {Array.from({ length: pageCount }).map((_, i) => (
        <button
          key={i}
          type="button"
          aria-label={`Go to slide ${i + 1}`}
          onClick={() => onChange(i)}
          className={`h-2 rounded-full transition-all cursor-pointer ${
            i === page ? 'w-6 bg-[#0B4F9C] dark:bg-blue-400' : 'w-2 bg-slate-300 dark:bg-slate-600 hover:bg-slate-400'
          }`}
        />
      ))}
    </div>
  );
};
