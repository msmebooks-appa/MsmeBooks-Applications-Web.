import React, { useEffect, useState } from 'react';
import { ChevronUp, ChevronDown } from 'lucide-react';

export const LeftSideScrollControls: React.FC = () => {
  const [atTop, setAtTop] = useState(true);
  const [atBottom, setAtBottom] = useState(false);

  useEffect(() => {
    const updateScrollBounds = () => {
      const scrollTop = window.scrollY;
      const maxScroll =
        document.documentElement.scrollHeight - window.innerHeight;
      setAtTop(scrollTop <= 8);
      setAtBottom(maxScroll <= 0 || scrollTop >= maxScroll - 8);
    };

    updateScrollBounds();
    window.addEventListener('scroll', updateScrollBounds, { passive: true });
    window.addEventListener('resize', updateScrollBounds, { passive: true });

    return () => {
      window.removeEventListener('scroll', updateScrollBounds);
      window.removeEventListener('resize', updateScrollBounds);
    };
  }, []);

  const handleScrollUp = () => {
    const step = Math.max(300, Math.round(window.innerHeight * 0.75));
    window.scrollBy({
      top: -step,
      behavior: 'smooth',
    });
  };

  const handleScrollDown = () => {
    const step = Math.max(300, Math.round(window.innerHeight * 0.75));
    window.scrollBy({
      top: step,
      behavior: 'smooth',
    });
  };

  return (
    <nav
      aria-label="Page vertical scroll controls"
      className="hidden lg:flex fixed left-2.5 sm:left-4 top-1/2 -translate-y-1/2 z-40 flex-col items-center rounded-2xl bg-white/95 dark:bg-[#111827]/95 backdrop-blur-md border border-slate-200/90 dark:border-slate-700/80 shadow-lg p-1 gap-1 transition-colors"
    >
      <button
        id="left-scroll-up-button"
        type="button"
        onClick={handleScrollUp}
        disabled={atTop}
        aria-label="Scroll up"
        title="Scroll up"
        className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl flex items-center justify-center text-[#0f2b5c] dark:text-slate-200 hover:bg-[#0f2b5c] hover:text-white dark:hover:bg-[#84cc16] dark:hover:text-[#0b1528] disabled:opacity-30 disabled:pointer-events-none transition-colors focus:outline-none focus:ring-2 focus:ring-[#84cc16]/60 active:scale-95"
      >
        <ChevronUp className="w-4 h-4 sm:w-4.5 sm:h-4.5 stroke-[2.5]" />
      </button>

      <div
        className="w-5 h-px bg-slate-200 dark:bg-slate-700"
        aria-hidden="true"
      />

      <button
        id="left-scroll-down-button"
        type="button"
        onClick={handleScrollDown}
        disabled={atBottom}
        aria-label="Scroll down"
        title="Scroll down"
        className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl flex items-center justify-center text-[#0f2b5c] dark:text-slate-200 hover:bg-[#0f2b5c] hover:text-white dark:hover:bg-[#84cc16] dark:hover:text-[#0b1528] disabled:opacity-30 disabled:pointer-events-none transition-colors focus:outline-none focus:ring-2 focus:ring-[#84cc16]/60 active:scale-95"
      >
        <ChevronDown className="w-4 h-4 sm:w-4.5 sm:h-4.5 stroke-[2.5]" />
      </button>
    </nav>
  );
};
