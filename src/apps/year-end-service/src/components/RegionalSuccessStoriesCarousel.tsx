import React, { useState, useEffect, useRef } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  CheckCircle2,
  Quote,
  Globe2,
  ShieldCheck,
} from 'lucide-react';
import {
  REGIONAL_INTERVIEW_STORIES,
  StoryRegionFilter,
} from '../data/regionalStories';
import { useLanguage } from '../context/LanguageContext';

interface RegionalSuccessStoriesCarouselProps {
  onOpenGetStarted: (planName?: string) => void;
}

const REGION_FILTERS: StoryRegionFilter[] = [
  'All',
  'West Africa',
  'East Africa',
  'Southern Africa',
  'Francophone',
];

export const RegionalSuccessStoriesCarousel: React.FC<
  RegionalSuccessStoriesCarouselProps
> = ({ onOpenGetStarted }) => {
  const { t } = useLanguage();
  const [selectedRegion, setSelectedRegion] = useState<StoryRegionFilter>('All');
  const [activeIndex, setActiveIndex] = useState(0);
  const [cardsPerView, setCardsPerView] = useState(2);
  const [hasEnteredView, setHasEnteredView] = useState(false);
  const [cardsRevealed, setCardsRevealed] = useState(false);
  const carouselViewportRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const updateCardsPerView = () => {
      if (window.innerWidth >= 1024) {
        setCardsPerView(2);
      } else {
        setCardsPerView(1);
      }
    };
    updateCardsPerView();
    window.addEventListener('resize', updateCardsPerView);
    return () => window.removeEventListener('resize', updateCardsPerView);
  }, []);

  useEffect(() => {
    const el = carouselViewportRef.current;
    if (!el) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion || typeof IntersectionObserver === 'undefined') {
      setHasEnteredView(true);
      setCardsRevealed(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setHasEnteredView(true);
            setCardsRevealed(true);
            observer.disconnect();
            break;
          }
        }
      },
      { threshold: 0.1, rootMargin: '0px 0px -24px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const filteredStories =
    selectedRegion === 'All'
      ? REGIONAL_INTERVIEW_STORIES
      : REGIONAL_INTERVIEW_STORIES.filter((s) => s.region === selectedRegion);

  const maxIndex = Math.max(0, filteredStories.length - cardsPerView);
  const safeIndex = Math.min(activeIndex, maxIndex);

  const handleSelectRegion = (region: StoryRegionFilter) => {
    if (region === selectedRegion) return;
    setSelectedRegion(region);
    setActiveIndex(0);

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (hasEnteredView && !prefersReducedMotion) {
      setCardsRevealed(false);
      window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => {
          setCardsRevealed(true);
        });
      });
    }
  };

  const handlePrev = () => {
    setActiveIndex((prev) => (prev <= 0 ? maxIndex : prev - 1));
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev >= maxIndex ? 0 : prev + 1));
  };

  return (
    <section
      id="regional-success-stories"
      className="py-16 lg:py-24 bg-[#f8fafc] dark:bg-[#070e1b] border-b border-slate-200 dark:border-slate-800 relative overflow-hidden transition-colors duration-200"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Header & Region Controls */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-10">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#0f2b5c] dark:text-[#84cc16] mb-3 tracking-wide">
              <Globe2 className="w-4 h-4 text-[#84cc16]" />
              <span>
                {t('regionalStories.badge', 'Regional Success Stories')}
              </span>
              <span aria-hidden="true">·</span>
              <span className="text-slate-500 dark:text-slate-400">
                {t(
                  'regionalStories.kickerSub',
                  'Founder Interviews Across Africa'
                )}
              </span>
            </div>

            <h2 className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold text-[#0b1528] dark:text-white tracking-tight leading-tight mb-4 font-display text-balance">
              {t(
                'regionalStories.heading',
                'From Manual Bookkeeping Chaos to Automated Regional Scale.'
              )}
            </h2>

            <p className="text-base sm:text-lg text-slate-600 dark:text-slate-400 leading-relaxed">
              {t(
                'regionalStories.subtitle',
                'Short interviews with African business owners who eliminated compliance penalties, unlocked commercial financing, and closed fiscal books on time using MsmeBooks.'
              )}
            </p>
          </div>

          {/* Interactive Carousel Arrows */}
          <div className="flex items-center gap-3 self-start lg:self-end shrink-0">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 tabular-nums mr-1">
              {safeIndex + 1} / {maxIndex + 1}
            </span>
            <button
              type="button"
              onClick={handlePrev}
              disabled={filteredStories.length <= cardsPerView && maxIndex === 0}
              aria-label="Previous regional story"
              className="w-11 h-11 rounded-full bg-white dark:bg-[#0b1424] border border-slate-200 dark:border-slate-700 text-[#0f2b5c] dark:text-slate-100 hover:border-[#0f2b5c] dark:hover:border-[#84cc16] hover:bg-slate-50 dark:hover:bg-[#111e35] flex items-center justify-center transition-colors shadow-xs disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#84cc16]"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              disabled={filteredStories.length <= cardsPerView && maxIndex === 0}
              aria-label="Next regional story"
              className="w-11 h-11 rounded-full bg-[#0f2b5c] dark:bg-[#84cc16] text-white dark:text-[#0b1528] hover:bg-[#153e85] dark:hover:bg-[#9ae620] flex items-center justify-center transition-colors shadow-md disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#84cc16]"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Interactive Region Filter Tabs */}
        <div
          className="flex flex-wrap items-center gap-2 mb-8"
          role="tablist"
          aria-label="Filter regional success stories"
        >
          {REGION_FILTERS.map((region) => {
            const isActive = selectedRegion === region;
            return (
              <button
                key={region}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => handleSelectRegion(region)}
                className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 transition-all duration-150 border ${
                  isActive
                    ? 'bg-[#0f2b5c] dark:bg-blue-600 text-white border-[#0f2b5c] dark:border-blue-500 shadow-sm'
                    : 'bg-white dark:bg-[#0b1424] text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:text-[#0f2b5c] dark:hover:text-white hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                {region === 'All'
                  ? t('regionalStories.allRegions', 'All Regions')
                  : region}
              </button>
            );
          })}
        </div>

        {/* Carousel Viewport */}
        <div ref={carouselViewportRef} className="overflow-hidden -mx-3 py-3 -my-3">
          <div
            className="flex transition-transform duration-300 ease-out"
            style={{
              transform: `translateX(-${(safeIndex * 100) / cardsPerView}%)`,
            }}
          >
            {filteredStories.map((story, idx) => {
              const visibleOffset = Math.max(0, idx - safeIndex);
              const staggerDelayClass =
                visibleOffset === 0
                  ? 'delay-0'
                  : visibleOffset === 1
                    ? 'delay-100'
                    : 'delay-150';

              return (
              <div
                key={story.id}
                className="w-full lg:w-1/2 shrink-0 px-3"
              >
                <div
                  className={`h-full transition-[transform,opacity] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none motion-reduce:opacity-100 motion-reduce:translate-y-0 motion-reduce:scale-100 ${staggerDelayClass} ${
                    cardsRevealed
                      ? 'opacity-100 translate-y-0 scale-100'
                      : 'opacity-0 translate-y-6 scale-[0.985]'
                  }`}
                >
                  <article className="h-full rounded-3xl bg-white dark:bg-[#0b1424] border border-slate-200/90 dark:border-slate-800 overflow-hidden shadow-sm hover:shadow-xl hover:-translate-y-1 transition-[transform,box-shadow] duration-200 flex flex-col justify-between">
                  <div>
                    {/* Top Portrait + Interviewee Header */}
                    <div className="relative aspect-[16/10] w-full overflow-hidden bg-gradient-to-br from-[#0f2b5c] to-[#0b1528]">
                      <img
                        src={story.portrait}
                        alt={story.portraitAlt}
                        className="w-full h-full object-cover object-top"
                        referrerPolicy="no-referrer"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/35 to-transparent" />

                      {/* Unboxed Top Metadata Strip */}
                      <div className="absolute top-4 left-5 right-5 flex items-center justify-between gap-3 text-[11px] font-semibold text-white/90">
                        <span className="truncate">
                          {story.countryFlag} {story.city}, {story.country}{' '}
                          <span aria-hidden="true">·</span> {story.region}
                        </span>
                        <span className="shrink-0 text-[#a3e635] flex items-center gap-1">
                          <ShieldCheck className="w-3.5 h-3.5" />
                          <span>{story.authorityBadge}</span>
                        </span>
                      </div>

                      {/* Founder Title & Headline Metric over Scrim */}
                      <div className="absolute bottom-4 left-5 right-5 flex items-end justify-between gap-4">
                        <div className="min-w-0">
                          <div className="text-xs font-medium text-slate-300 truncate">
                            {story.industry} <span aria-hidden="true">·</span>{' '}
                            {story.teamSize}
                          </div>
                          <h3 className="text-xl font-extrabold text-white font-display truncate">
                            {story.founderName}
                          </h3>
                          <div className="text-xs text-[#84cc16] font-semibold truncate">
                            {story.role}, {story.company}
                          </div>
                        </div>

                        <div className="text-right shrink-0">
                          <div className="text-2xl font-extrabold text-[#84cc16] font-display tabular-nums leading-none">
                            {story.headlineMetric}
                          </div>
                          <div className="text-[11px] text-slate-200 max-w-[140px] leading-tight mt-1">
                            {story.headlineLabel}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Short Card-Based Interview Q&A */}
                    <div className="p-6 space-y-4">
                      {/* Q1: Manual Bookkeeping Pain */}
                      <div className="space-y-1.5">
                        <div className="flex items-center gap-1.5 text-xs font-bold text-rose-700 dark:text-rose-400">
                          <Quote className="w-3.5 h-3.5 shrink-0" />
                          <span>{story.interview.beforeQuestion}</span>
                        </div>
                        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                          “{story.interview.beforeAnswer}”
                        </p>
                      </div>

                      <div className="border-t border-slate-100 dark:border-slate-800/90" />

                      {/* Q2: Automated Compliance Journey */}
                      <div className="space-y-1.5">
                        <div className="flex items-center gap-1.5 text-xs font-bold text-[#0f2b5c] dark:text-[#84cc16]">
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#84cc16] shrink-0" />
                          <span>{story.interview.afterQuestion}</span>
                        </div>
                        <p className="text-xs sm:text-sm text-slate-800 dark:text-slate-100 leading-relaxed font-medium">
                          “{story.interview.afterAnswer}”
                        </p>
                      </div>

                      {/* Before -> After Quantitative Transformation Strip */}
                      <div className="grid grid-cols-3 gap-2.5 pt-2">
                        {story.journeyStats.map((stat, sIdx) => (
                          <div
                            key={sIdx}
                            className="p-3 rounded-2xl bg-slate-50 dark:bg-[#081020] border border-slate-200/80 dark:border-slate-800"
                          >
                            <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 truncate">
                              {stat.label}
                            </div>
                            <div className="text-[11px] text-slate-400 dark:text-slate-500 line-through tabular-nums mt-0.5">
                              {stat.before}
                            </div>
                            <div className="text-xs sm:text-sm font-extrabold text-[#0f2b5c] dark:text-[#84cc16] tabular-nums">
                              {stat.after}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Card Action Footer */}
                  <div className="px-6 py-4 bg-slate-50/80 dark:bg-[#0e192e] border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
                    <span className="text-xs font-medium text-slate-500 dark:text-slate-400 truncate">
                      {t(
                        'regionalStories.verifiedCase',
                        'Verified Customer Interview'
                      )}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        onOpenGetStarted(`${story.company} Playbook`)
                      }
                      className="shrink-0 inline-flex items-center gap-1.5 text-xs font-bold text-[#0f2b5c] dark:text-[#84cc16] hover:underline whitespace-nowrap"
                    >
                      <span>
                        {t('regionalStories.ctaBtn', 'Automate Your Books')}
                      </span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </article>
                </div>
              </div>
              );
            })}
          </div>
        </div>

        {/* Bottom Carousel Pagination Indicators */}
        {maxIndex > 0 && (
          <div className="flex items-center justify-center gap-2 mt-8">
            {Array.from({ length: maxIndex + 1 }).map((_, idx) => {
              const isCurrent = idx === safeIndex;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  aria-label={`View interview slide ${idx + 1}`}
                  aria-current={isCurrent ? 'true' : undefined}
                  className={`h-2.5 rounded-full transition-all duration-200 ${
                    isCurrent
                      ? 'w-8 bg-[#0f2b5c] dark:bg-[#84cc16]'
                      : 'w-2.5 bg-slate-300 dark:bg-slate-700 hover:bg-slate-400 dark:hover:bg-slate-600'
                  }`}
                />
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};
