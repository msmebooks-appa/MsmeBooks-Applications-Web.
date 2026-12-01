import React, { useState, useEffect, useCallback } from 'react';
import { INDUSTRY_SOLUTIONS } from '../data/marketplaceData';
import { DynamicIcon } from './DynamicIcon';
import { ArrowRight, AlertCircle, ChevronLeft, ChevronRight } from 'lucide-react';

interface IndustrySolutionsSectionProps {
  onSelectIndustry: (industryTitle: string) => void;
}

function getVisibleIndustryCards(): number {
  if (typeof window === 'undefined') return 4;
  if (window.innerWidth >= 1024) return 4;
  if (window.innerWidth >= 768) return 2;
  return 1;
}

export const IndustrySolutionsSection: React.FC<IndustrySolutionsSectionProps> = ({
  onSelectIndustry,
}) => {
  const [visibleCount, setVisibleCount] = useState<number>(getVisibleIndustryCards);
  const [slideIndex, setSlideIndex] = useState<number>(0);

  useEffect(() => {
    const handleResize = () => {
      setVisibleCount(getVisibleIndustryCards());
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const maxIndex = Math.max(0, INDUSTRY_SOLUTIONS.length - visibleCount);

  useEffect(() => {
    setSlideIndex((prev) => Math.min(prev, maxIndex));
  }, [maxIndex]);

  const handlePrev = useCallback(() => {
    setSlideIndex((prev) => (prev <= 0 ? maxIndex : prev - 1));
  }, [maxIndex]);

  const handleNext = useCallback(() => {
    setSlideIndex((prev) => (prev >= maxIndex ? 0 : prev + 1));
  }, [maxIndex]);

  const gapPx = 24;

  return (
    <section
      id="industry-solutions"
      className="py-16 bg-slate-50/70 dark:bg-[#080E20] border-b border-slate-200/80 dark:border-slate-800 transition-colors duration-200"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#0A58CA] dark:text-[#84CC16] mb-1">
              <span>SPECIALIZED SECTOR PACKAGES</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              Solutions Built Around Your Industry.
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-1 max-w-2xl">
              Find tools that help your business manage its unique operations without losing visibility of your
              finances and performance.
            </p>
          </div>
        </div>

        {/* Horizontal Left/Right Slider for Industry Cards */}
        <div className="relative">
          {maxIndex > 0 && (
            <>
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Slide industry solutions left"
                className="absolute -left-2 sm:-left-4 lg:-left-5 top-1/2 -translate-y-1/2 z-10 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white dark:bg-[#0F1B33] border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-[#0A58CA] hover:text-[#0A58CA] dark:hover:border-[#84CC16] dark:hover:text-[#84CC16] shadow-lg flex items-center justify-center transition-all cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>

              <button
                type="button"
                onClick={handleNext}
                aria-label="Slide industry solutions right"
                className="absolute -right-2 sm:-right-4 lg:-right-5 top-1/2 -translate-y-1/2 z-10 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white dark:bg-[#0F1B33] border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-[#0A58CA] hover:text-[#0A58CA] dark:hover:border-[#84CC16] dark:hover:text-[#84CC16] shadow-lg flex items-center justify-center transition-all cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </>
          )}

          <div className="overflow-hidden py-1">
            <div
              className="flex transition-transform duration-500 ease-out"
              style={{
                gap: `${gapPx}px`,
                transform: `translateX(calc(-${slideIndex} * (100% + ${gapPx}px) / ${visibleCount}))`,
              }}
            >
              {INDUSTRY_SOLUTIONS.map((ind) => (
                <div
                  key={ind.id}
                  style={{
                    flex: `0 0 calc((100% - ${(visibleCount - 1) * gapPx}px) / ${visibleCount})`,
                  }}
                  className="bg-white dark:bg-[#0F1B33] rounded-2xl border border-slate-200/90 dark:border-slate-800 p-5 hover:border-[#0A58CA]/60 dark:hover:border-[#0A58CA] hover:shadow-lg hover:shadow-blue-500/5 transition-all flex flex-col justify-between group min-w-0"
                >
                  <div>
                    <div className="w-12 h-12 rounded-xl bg-blue-50 dark:bg-[#132345] text-[#0A58CA] dark:text-blue-400 flex items-center justify-center mb-4 group-hover:scale-105 transition-transform">
                      <DynamicIcon name={ind.iconName} className="w-6 h-6" />
                    </div>

                    <h3 className="text-base font-bold text-slate-900 dark:text-white group-hover:text-[#0A58CA] dark:group-hover:text-[#84CC16] transition-colors mb-2">
                      {ind.title}
                    </h3>

                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
                      {ind.description}
                    </p>

                    {/* Business Challenge Solved */}
                    <div className="p-3 bg-slate-50 dark:bg-[#121F3D] rounded-xl border border-slate-100 dark:border-slate-800 mb-4 space-y-1">
                      <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        <AlertCircle className="w-3 h-3 text-[#0A58CA] dark:text-[#84CC16]" />
                        <span>Challenges Solved</span>
                      </div>
                      <p className="text-[11px] text-slate-600 dark:text-slate-300 line-clamp-2">
                        {ind.businessProblem}
                      </p>
                    </div>

                    {/* Relevant Modules */}
                    <div className="mb-4">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 block mb-1.5">
                        Pre-Configured Modules
                      </span>
                      <div className="flex flex-wrap gap-1 text-[11px] text-slate-600 dark:text-slate-300">
                        {ind.relevantModules.map((mod, i) => (
                          <span key={i} className="bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded text-[10px]">
                            {mod}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Action */}
                  <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
                    <button
                      onClick={() => onSelectIndustry(ind.title)}
                      className="w-full inline-flex items-center justify-between text-xs font-bold text-[#0A58CA] dark:text-[#84CC16] hover:text-[#07419A] dark:hover:text-[#9AE61C] group-hover:translate-x-0.5 transition-all py-1 cursor-pointer"
                    >
                      <span>Explore {ind.title.split(' ')[0]} Tools</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Slider Indicator Dots */}
          {maxIndex > 0 && (
            <div className="mt-6 flex items-center justify-center gap-2">
              {Array.from({ length: maxIndex + 1 }, (_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setSlideIndex(idx)}
                  aria-label={`Go to industry slide ${idx + 1}`}
                  className={`h-2 rounded-full transition-all cursor-pointer ${
                    slideIndex === idx
                      ? 'w-7 bg-[#0A58CA] dark:bg-[#84CC16]'
                      : 'w-2 bg-slate-300 dark:bg-slate-700 hover:bg-slate-400 dark:hover:bg-slate-600'
                  }`}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
