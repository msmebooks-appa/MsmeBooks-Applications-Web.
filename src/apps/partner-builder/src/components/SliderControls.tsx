import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

/**
 * Responsive slides-per-view hook for Partner page horizontal carousels.
 */
export function useSlidesPerView(desktopCount: number = 3, tabletCount: number = 2, mobileCount: number = 1): number {
  const getCount = () => {
    if (typeof window === 'undefined') return desktopCount;
    if (window.innerWidth >= 1024) return desktopCount;
    if (window.innerWidth >= 768) return tabletCount;
    return mobileCount;
  };

  const [count, setCount] = useState<number>(getCount);

  useEffect(() => {
    const onResize = () => setCount(getCount());
    onResize();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [desktopCount, tabletCount, mobileCount]);

  return count;
}

interface SliderBottomControlsProps {
  currentPage: number;
  totalPages: number;
  onPrev: () => void;
  onNext: () => void;
  onGoToPage: (page: number) => void;
  itemCount?: number;
  visibleStart?: number;
  visibleEnd?: number;
  label?: string;
}

/**
 * Unified bottom-positioned slider arrows and pagination dots.
 * Always sits below the carousel content (never overlaid on left/right sides).
 */
export const SliderBottomControls: React.FC<SliderBottomControlsProps> = ({
  currentPage,
  totalPages,
  onPrev,
  onNext,
  onGoToPage,
  itemCount,
  visibleStart,
  visibleEnd,
  label = 'items'
}) => {
  if (totalPages <= 1) return null;

  return (
    <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4 max-w-full">
      <div className="flex items-center justify-center gap-2 sm:gap-3 max-w-full">
        <button
          type="button"
          onClick={onPrev}
          aria-label={`Previous ${label}`}
          className="w-10 h-10 sm:w-11 sm:h-11 shrink-0 rounded-xl bg-white dark:bg-[#072457] border border-slate-200 dark:border-blue-800 text-slate-700 dark:text-white hover:bg-blue-50 dark:hover:bg-blue-900/50 hover:border-[#0A3981] dark:hover:border-[#8CE600] flex items-center justify-center transition-all shadow-sm active:scale-95 cursor-pointer"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2 px-1 sm:px-2 min-w-0">
          {Array.from({ length: totalPages }).map((_, idx) => {
            const isActive = idx === currentPage;
            return (
              <button
                key={idx}
                type="button"
                onClick={() => onGoToPage(idx)}
                aria-label={`Go to page ${idx + 1} of ${totalPages}`}
                aria-current={isActive ? 'true' : undefined}
                className={`h-2.5 rounded-full transition-all cursor-pointer ${
                  isActive
                    ? 'w-7 sm:w-8 bg-[#0A3981] dark:bg-[#8CE600]'
                    : 'w-2.5 bg-slate-300 dark:bg-blue-800 hover:bg-slate-400 dark:hover:bg-blue-600'
                }`}
              />
            );
          })}
        </div>

        <button
          type="button"
          onClick={onNext}
          aria-label={`Next ${label}`}
          className="w-10 h-10 sm:w-11 sm:h-11 shrink-0 rounded-xl bg-[#0A3981] dark:bg-[#8CE600] text-white dark:text-[#061F4A] hover:bg-[#082a61] dark:hover:bg-[#9be81c] flex items-center justify-center transition-all shadow-md active:scale-95 cursor-pointer"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};
