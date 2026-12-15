import React, { useEffect, useState } from 'react';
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
  const [perView, setPerView] = useState<number>(4);
  const [slideIndex, setSlideIndex] = useState<number>(0);
  const [isPaused, setIsPaused] = useState<boolean>(false);

  useEffect(() => {
    const updatePerView = () => {
      if (window.innerWidth < 640) setPerView(1);
      else if (window.innerWidth < 1024) setPerView(2);
      else setPerView(4);
    };
    updatePerView();
    window.addEventListener('resize', updatePerView);
    return () => window.removeEventListener('resize', updatePerView);
  }, []);

  const totalItems = t.wwd_solutions.length;
  const maxIndex = Math.max(0, totalItems - perView);
  const totalPositions = maxIndex + 1;
  const safeIndex = Math.min(slideIndex, maxIndex);

  useEffect(() => {
    if (isPaused || totalPositions <= 1) return;
    const timer = window.setInterval(() => {
      setSlideIndex((prev) => (prev >= maxIndex ? 0 : prev + 1));
    }, 4500);
    return () => window.clearInterval(timer);
  }, [isPaused, maxIndex, totalPositions]);

  const handlePrev = () => {
    setSlideIndex((prev) => (prev <= 0 ? maxIndex : prev - 1));
  };

  const handleNext = () => {
    setSlideIndex((prev) => (prev >= maxIndex ? 0 : prev + 1));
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

        {/* Sliding Capabilities Track */}
        <div className="overflow-hidden -mx-3 px-1 py-2">
          <div
            className="flex transition-transform duration-500 ease-out"
            style={{
              transform: `translateX(-${(safeIndex * 100) / perView}%)`,
            }}
          >
            {t.wwd_solutions.map((solution, idx) => (
              <div
                key={solution.id}
                className="shrink-0 px-3"
                style={{ width: `${100 / perView}%` }}
              >
                <div className="h-full bg-white dark:bg-zinc-950 rounded-2xl p-6 border border-slate-200/90 dark:border-zinc-800 shadow-xs hover:border-[#0B4EA2]/50 dark:hover:border-[#38BDF8]/50 hover:shadow-md transition-all duration-200 flex flex-col justify-between group">
                  <div>
                    {/* Icon & Counter Header */}
                    <div className="flex items-center justify-between mb-5">
                      <div className="w-11 h-11 rounded-xl bg-blue-50 dark:bg-blue-900/30 text-[#0B4EA2] dark:text-[#38BDF8] flex items-center justify-center group-hover:bg-[#0B4EA2] group-hover:text-white transition-colors duration-200">
                        {getIcon(solution.iconName)}
                      </div>
                      <span className="text-xs font-mono font-semibold text-slate-400 dark:text-slate-500">
                        0{idx + 1}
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
                    className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-semibold text-[#0B4EA2] dark:text-[#38BDF8] group-hover:text-[#083770] dark:group-hover:text-white cursor-pointer"
                  >
                    <span>{t.wwd_btn_explore}</span>
                    <ArrowRight className="w-3.5 h-3.5 text-[#84CC16] group-hover:translate-x-0.5 transition-transform" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom Slider Controls & Pagination */}
        {totalPositions > 1 && (
          <div className="mt-8 flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous capabilities slide"
              className="p-2.5 rounded-xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-zinc-800 hover:border-[#0B4EA2] transition-all shadow-xs cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-1.5 px-2">
              {Array.from({ length: totalPositions }).map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setSlideIndex(idx)}
                  aria-label={`Slide ${idx + 1} of ${totalPositions}`}
                  className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                    safeIndex === idx
                      ? 'w-7 bg-[#0B4EA2] dark:bg-[#84CC16]'
                      : 'w-2 bg-slate-300 dark:bg-zinc-700 hover:bg-slate-400'
                  }`}
                />
              ))}
            </div>

            <button
              type="button"
              onClick={handleNext}
              aria-label="Next capabilities slide"
              className="p-2.5 rounded-xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-zinc-800 hover:border-[#0B4EA2] transition-all shadow-xs cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}

      </div>
    </section>
  );
};
