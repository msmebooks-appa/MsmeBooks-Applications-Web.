import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { SolutionItem } from '../modals/SolutionDetailModal';
import {
  Calculator,
  ShoppingBag,
  Boxes,
  BarChart3,
  GitFork,
  Hotel,
  Blocks,
  Users,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

interface WhatWeDoSectionProps {
  onSelectSolution: (sol: SolutionItem) => void;
}

export const WhatWeDoSection: React.FC<WhatWeDoSectionProps> = ({ onSelectSolution }) => {
  const { t } = useLanguage();
  const [perView, setPerView] = useState<number>(() => {
    if (typeof window === 'undefined') return 4;
    if (window.innerWidth < 640) return 1;
    if (window.innerWidth < 1024) return 2;
    return 4;
  });
  const [pageIndex, setPageIndex] = useState<number>(0);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    const updatePerView = () => {
      const next = window.innerWidth < 640 ? 1 : window.innerWidth < 1024 ? 2 : 4;
      setPerView((prev) => {
        if (prev !== next) {
          setPageIndex(0);
        }
        return next;
      });
    };
    updatePerView();
    window.addEventListener('resize', updatePerView);
    return () => window.removeEventListener('resize', updatePerView);
  }, []);

  // Group solutions into full pages (4 boxes per slide on desktop, 2 on tablet, 1 on mobile)
  const pages = useMemo(() => {
    const grouped: Array<Array<{ solution: SolutionItem; globalIdx: number }>> = [];
    for (let i = 0; i < t.wwd_solutions.length; i += perView) {
      grouped.push(
        t.wwd_solutions.slice(i, i + perView).map((solution, offset) => ({
          solution,
          globalIdx: i + offset,
        }))
      );
    }
    return grouped;
  }, [t.wwd_solutions, perView]);

  const totalPages = pages.length;
  const safePage = Math.min(pageIndex, Math.max(0, totalPages - 1));

  useEffect(() => {
    if (isPaused || totalPages <= 1) return;
    const timer = window.setInterval(() => {
      setPageIndex((prev) => (prev + 1 >= totalPages ? 0 : prev + 1));
    }, 5000);
    return () => window.clearInterval(timer);
  }, [isPaused, totalPages]);

  const handlePrev = () => {
    setPageIndex((prev) => (prev <= 0 ? totalPages - 1 : prev - 1));
  };

  const handleNext = () => {
    setPageIndex((prev) => (prev + 1 >= totalPages ? 0 : prev + 1));
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null || totalPages <= 1) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const delta = touchStartX.current - endX;
    touchStartX.current = null;
    if (Math.abs(delta) > 40) {
      if (delta > 0) handleNext();
      else handlePrev();
    }
  };

  const getIcon = (name: string) => {
    switch (name) {
      case 'Calculator': return <Calculator className="w-5 h-5" />;
      case 'ShoppingBag': return <ShoppingBag className="w-5 h-5" />;
      case 'Boxes': return <Boxes className="w-5 h-5" />;
      case 'BarChart3': return <BarChart3 className="w-5 h-5" />;
      case 'GitFork': return <GitFork className="w-5 h-5" />;
      case 'Hotel': return <Hotel className="w-5 h-5" />;
      case 'Blocks': return <Blocks className="w-5 h-5" />;
      case 'Users': return <Users className="w-5 h-5" />;
      default: return <Calculator className="w-5 h-5" />;
    }
  };

  return (
    <section
      id="what-we-do"
      className="py-16 md:py-24 bg-white dark:bg-black transition-colors duration-200"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocusCapture={() => setIsPaused(true)}
      onBlurCapture={() => setIsPaused(false)}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-14">
          <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider text-[#0B4EA2] dark:text-[#38BDF8] uppercase mb-2">
            <span className="w-2 h-2 rounded-full bg-[#84CC16]"></span>
            <span>{t.wwd_eyebrow}</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white tracking-tight text-balance">
            {t.wwd_title_1}{' '}
            <span className="text-[#0B4EA2] dark:text-[#38BDF8]">{t.wwd_title_2}</span>
          </h2>
          <p className="mt-3 text-base text-slate-600 dark:text-slate-300">
            {t.wwd_desc}
          </p>
        </div>

        {/* Paged 4-Card Sliding Capabilities Track (slides full groups of 4 on desktop, 2 on tablet, 1 on mobile) */}
        <div
          className="overflow-hidden py-2"
          dir="ltr"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          <div
            className="flex transition-transform duration-700 ease-in-out will-change-transform"
            style={{
              transform: `translateX(-${safePage * 100}%)`,
            }}
          >
            {pages.map((pageItems, pIdx) => (
              <div
                key={pIdx}
                className="w-full shrink-0 px-1"
                aria-hidden={safePage !== pIdx}
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  {pageItems.map(({ solution, globalIdx }) => (
                    <div
                      key={solution.id}
                      className="h-full bg-white dark:bg-zinc-950 rounded-2xl p-6 border border-slate-200/90 dark:border-zinc-800 shadow-xs hover:border-[#0B4EA2]/50 dark:hover:border-[#38BDF8]/50 hover:shadow-md transition-all duration-200 flex flex-col justify-between group"
                    >
                      <div>
                        {/* Icon & Counter Header */}
                        <div className="flex items-center justify-between mb-5">
                          <div className="w-11 h-11 rounded-xl bg-blue-50 dark:bg-blue-900/30 text-[#0B4EA2] dark:text-[#38BDF8] flex items-center justify-center group-hover:bg-[#0B4EA2] group-hover:text-white transition-colors duration-200">
                            {getIcon(solution.iconName)}
                          </div>
                          <span
                            className="text-xs font-mono font-semibold text-slate-400 dark:text-slate-500"
                            data-no-translate="true"
                            data-no-currency-convert="true"
                          >
                            {String(globalIdx + 1).padStart(2, '0')}
                          </span>
                        </div>

                        {/* Title */}
                        <h3 className="text-base font-bold text-slate-900 dark:text-white group-hover:text-[#0B4EA2] dark:group-hover:text-[#38BDF8] transition-colors mb-2">
                          {solution.title}
                        </h3>

                        {/* Description */}
                        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
                          {solution.description}
                        </p>
                      </div>

                      {/* Action Button: Opens Detail Modal */}
                      <button
                        type="button"
                        onClick={() => onSelectSolution(solution)}
                        tabIndex={safePage === pIdx ? 0 : -1}
                        className="pt-3 border-t border-slate-100 dark:border-zinc-800 flex items-center justify-between text-xs font-semibold text-[#0B4EA2] dark:text-[#38BDF8] group-hover:text-[#083770] dark:group-hover:text-white cursor-pointer"
                      >
                        <span>{t.wwd_btn_explore}</span>
                        <ArrowRight className="w-3.5 h-3.5 text-[#84CC16] group-hover:translate-x-0.5 transition-transform" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom Slider Controls & Pagination */}
        {totalPages > 1 && (
          <div className="mt-8 flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous capabilities group"
              className="p-2.5 rounded-xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-zinc-800 hover:border-[#0B4EA2] dark:hover:border-[#38BDF8] transition-all shadow-xs cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-2 px-2">
              {Array.from({ length: totalPages }).map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setPageIndex(idx)}
                  aria-label={`Slide ${idx + 1} of ${totalPages}`}
                  aria-current={safePage === idx ? 'true' : undefined}
                  className={`h-2.5 rounded-full transition-all duration-300 cursor-pointer ${
                    safePage === idx
                      ? 'w-8 bg-[#0B4EA2] dark:bg-[#84CC16]'
                      : 'w-2.5 bg-slate-300 dark:bg-zinc-700 hover:bg-slate-400 dark:hover:bg-zinc-500'
                  }`}
                />
              ))}
            </div>

            <button
              type="button"
              onClick={handleNext}
              aria-label="Next capabilities group"
              className="p-2.5 rounded-xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-zinc-800 hover:border-[#0B4EA2] dark:hover:border-[#38BDF8] transition-all shadow-xs cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}

      </div>
    </section>
  );
};
