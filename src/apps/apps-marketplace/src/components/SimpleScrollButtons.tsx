import React, { useEffect, useState } from 'react';
import { ChevronUp, ChevronDown } from 'lucide-react';

/**
 * Simple left-side page scroll control: up, progress, down.
 * Shown on laptop/desktop widths only so it never covers content on phones/tablets.
 */
export const SimpleScrollButtons: React.FC = () => {
  const [progress, setProgress] = useState(0);
  const [atTop, setAtTop] = useState(true);
  const [atBottom, setAtBottom] = useState(false);

  useEffect(() => {
    const update = () => {
      const scrollY = window.scrollY;
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(maxScroll > 0 ? Math.min(100, Math.round((scrollY / maxScroll) * 100)) : 0);
      setAtTop(scrollY < 40);
      setAtBottom(maxScroll - scrollY < 40);
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, []);

  const scrollStep = (direction: 1 | -1) => {
    window.scrollBy({ top: direction * window.innerHeight * 0.8, behavior: 'smooth' });
  };

  const btn =
    'w-9 h-9 rounded-xl flex items-center justify-center transition-all cursor-pointer ' +
    'text-slate-700 hover:bg-[#0B5CFF] hover:text-white dark:text-slate-200 dark:hover:bg-[#84CC16] dark:hover:text-slate-950 ' +
    'disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:bg-transparent disabled:hover:text-slate-700 dark:disabled:hover:text-slate-200';

  return (
    <div
      aria-label="Page scroll controls"
      role="group"
      className="hidden lg:flex fixed left-3 xl:left-5 top-1/2 -translate-y-1/2 z-40 flex-col items-center gap-1 p-1 rounded-2xl bg-white/90 dark:bg-[#0B152B]/90 backdrop-blur-md border border-slate-200 dark:border-slate-700/80 shadow-lg select-none"
    >
      <button
        type="button"
        onClick={() => scrollStep(-1)}
        disabled={atTop}
        className={btn}
        aria-label="Scroll up"
        title="Scroll up"
      >
        <ChevronUp className="w-5 h-5" />
      </button>

      <span
        className="text-[10px] font-bold tabular-nums text-slate-500 dark:text-slate-400 py-0.5"
        data-no-translate="true"
        data-no-currency-convert="true"
        aria-hidden="true"
      >
        {progress}%
      </span>

      <button
        type="button"
        onClick={() => scrollStep(1)}
        disabled={atBottom}
        className={btn}
        aria-label="Scroll down"
        title="Scroll down"
      >
        <ChevronDown className="w-5 h-5" />
      </button>
    </div>
  );
};
