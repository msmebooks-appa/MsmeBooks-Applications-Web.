import React, { useState, useEffect } from 'react';
import { ArrowUp, ArrowDown } from 'lucide-react';

interface ScrollControlsProps {
  scrollUpLabel?: string;
  scrollDownLabel?: string;
}

export const ScrollControls: React.FC<ScrollControlsProps> = ({
  scrollUpLabel = 'Scroll up',
  scrollDownLabel = 'Scroll down',
}) => {
  const [canScrollUp, setCanScrollUp] = useState(false);
  const [canScrollDown, setCanScrollDown] = useState(true);

  useEffect(() => {
    const updateScrollState = () => {
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const maxScroll =
        document.documentElement.scrollHeight - document.documentElement.clientHeight;
      setCanScrollUp(scrollTop > 40);
      setCanScrollDown(scrollTop < maxScroll - 40);
    };

    updateScrollState();
    window.addEventListener('scroll', updateScrollState, { passive: true });
    window.addEventListener('resize', updateScrollState, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateScrollState);
      window.removeEventListener('resize', updateScrollState);
    };
  }, []);

  const handleScrollUp = () => {
    const step = Math.round(window.innerHeight * 0.78);
    window.scrollTo({
      top: Math.max(0, window.scrollY - step),
      behavior: 'smooth',
    });
  };

  const handleScrollDown = () => {
    const step = Math.round(window.innerHeight * 0.78);
    const maxScroll =
      document.documentElement.scrollHeight - document.documentElement.clientHeight;
    window.scrollTo({
      top: Math.min(maxScroll, window.scrollY + step),
      behavior: 'smooth',
    });
  };

  return (
    <div
      className="hidden lg:flex fixed left-3 sm:left-4 top-1/2 -translate-y-1/2 z-40 flex-col gap-2"
      aria-label="Page scroll navigation"
    >
      <button
        type="button"
        onClick={handleScrollUp}
        disabled={!canScrollUp}
        aria-label={scrollUpLabel}
        title={scrollUpLabel}
        className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl border shadow-lg backdrop-blur-md flex items-center justify-center transition-all cursor-pointer ${
          canScrollUp
            ? 'bg-white/95 dark:bg-slate-900/95 text-[#0F52BA] dark:text-[#84CC16] border-slate-200 dark:border-slate-700 hover:bg-[#0F52BA] hover:text-white dark:hover:bg-[#84CC16] dark:hover:text-slate-950 hover:scale-105'
            : 'bg-white/60 dark:bg-slate-900/50 text-slate-300 dark:text-slate-600 border-slate-200/60 dark:border-slate-800 cursor-not-allowed'
        }`}
      >
        <ArrowUp className="w-4 h-4 sm:w-4.5 sm:h-4.5" />
      </button>

      <button
        type="button"
        onClick={handleScrollDown}
        disabled={!canScrollDown}
        aria-label={scrollDownLabel}
        title={scrollDownLabel}
        className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl border shadow-lg backdrop-blur-md flex items-center justify-center transition-all cursor-pointer ${
          canScrollDown
            ? 'bg-white/95 dark:bg-slate-900/95 text-[#0F52BA] dark:text-[#84CC16] border-slate-200 dark:border-slate-700 hover:bg-[#0F52BA] hover:text-white dark:hover:bg-[#84CC16] dark:hover:text-slate-950 hover:scale-105'
            : 'bg-white/60 dark:bg-slate-900/50 text-slate-300 dark:text-slate-600 border-slate-200/60 dark:border-slate-800 cursor-not-allowed'
        }`}
      >
        <ArrowDown className="w-4 h-4 sm:w-4.5 sm:h-4.5" />
      </button>
    </div>
  );
};
