import React, { useState, useEffect, useCallback } from 'react';
import { ChevronUp, ChevronDown } from 'lucide-react';

export const ScrollButtons: React.FC = () => {
  const [canScrollUp, setCanScrollUp] = useState(false);
  const [canScrollDown, setCanScrollDown] = useState(false);

  const updateScrollState = useCallback(() => {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const windowHeight = window.innerHeight;
    const docHeight = document.documentElement.scrollHeight;

    setCanScrollUp(scrollTop > 16);
    setCanScrollDown(scrollTop + windowHeight < docHeight - 16);
  }, []);

  useEffect(() => {
    updateScrollState();

    window.addEventListener('scroll', updateScrollState, { passive: true });
    window.addEventListener('resize', updateScrollState, { passive: true });

    const resizeObserver = new ResizeObserver(() => {
      updateScrollState();
    });
    resizeObserver.observe(document.body);

    return () => {
      window.removeEventListener('scroll', updateScrollState);
      window.removeEventListener('resize', updateScrollState);
      resizeObserver.disconnect();
    };
  }, [updateScrollState]);

  const handleScrollUp = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  };

  const handleScrollDown = () => {
    window.scrollTo({
      top: document.documentElement.scrollHeight,
      behavior: 'smooth',
    });
  };

  return (
    <div
      aria-label="Page scroll controls"
      className="hidden lg:flex fixed left-3 sm:left-5 bottom-5 sm:bottom-6 z-40 flex-col bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border border-slate-200 dark:border-slate-700/80 rounded-2xl shadow-lg overflow-hidden transition-colors"
    >
      <button
        type="button"
        onClick={handleScrollUp}
        disabled={!canScrollUp}
        aria-label="Scroll to top"
        title="Scroll up"
        className="p-2.5 text-[#0F4C81] dark:text-blue-400 hover:bg-slate-100 dark:hover:bg-slate-800 active:scale-95 transition-all disabled:opacity-35 disabled:pointer-events-none cursor-pointer"
      >
        <ChevronUp className="w-5 h-5" />
      </button>

      <div className="h-px bg-slate-200 dark:bg-slate-700/80" />

      <button
        type="button"
        onClick={handleScrollDown}
        disabled={!canScrollDown}
        aria-label="Scroll to bottom"
        title="Scroll down"
        className="p-2.5 text-[#0F4C81] dark:text-blue-400 hover:bg-slate-100 dark:hover:bg-slate-800 active:scale-95 transition-all disabled:opacity-35 disabled:pointer-events-none cursor-pointer"
      >
        <ChevronDown className="w-5 h-5" />
      </button>
    </div>
  );
};
