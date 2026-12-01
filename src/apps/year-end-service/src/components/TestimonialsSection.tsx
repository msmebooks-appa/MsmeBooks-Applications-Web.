import React, { useState, useEffect, useCallback } from 'react';
import { TESTIMONIALS } from '../data/testimonials';
import { useLanguage } from '../context/LanguageContext';
import { Quote, CheckCircle2, ShieldCheck, Star, TrendingUp, ChevronLeft, ChevronRight } from 'lucide-react';

function getInitials(fullName: string): string {
  const cleanName = fullName.split(',')[0].trim();
  const parts = cleanName.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'MB';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function getVisibleTestimonials(): number {
  if (typeof window === 'undefined') return 3;
  if (window.innerWidth >= 1024) return 3;
  if (window.innerWidth >= 768) return 2;
  return 1;
}

const INITIAL_BG_PALETTE = [
  'bg-[#0866FF] text-white',
  'bg-[#0652CC] text-white',
  'bg-emerald-600 text-white',
  'bg-indigo-600 text-white',
  'bg-[#0046B8] text-white',
];

export const TestimonialsSection: React.FC = () => {
  const { t } = useLanguage();
  const [visibleCount, setVisibleCount] = useState<number>(getVisibleTestimonials);
  const [slideIndex, setSlideIndex] = useState<number>(0);

  useEffect(() => {
    const onResize = () => setVisibleCount(getVisibleTestimonials());
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const maxIndex = Math.max(0, TESTIMONIALS.length - visibleCount);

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
      id="testimonials-section"
      className="py-20 bg-slate-50 dark:bg-[#071322] border-t border-slate-200/80 dark:border-slate-800 transition-colors duration-200"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-14">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-lime-100 dark:bg-lime-950/60 text-lime-800 dark:text-lime-300 border border-lime-300 dark:border-lime-700/60 uppercase tracking-wider mb-3">
            <ShieldCheck className="w-3.5 h-3.5" />
            {t('testimonials.badge', 'Verified Success Stories')}
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight font-display">
            {t('testimonials.heading', 'Loved by business owners and certified accountants across Africa.')}
          </h2>
          <p className="mt-3 text-base text-slate-600 dark:text-slate-400">
            {t('testimonials.subtitle', 'See how enterprises cut reconciliation time by 85% and eliminate year-end closing stress.')}
          </p>
        </div>

        {/* Horizontal Left/Right Testimonials Slider */}
        <div className="relative">
          {maxIndex > 0 && (
            <>
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Slide testimonials left"
                className="absolute -left-2 sm:-left-4 lg:-left-5 top-1/2 -translate-y-1/2 z-10 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white dark:bg-[#0A1B30] border border-slate-200 dark:border-slate-700 text-[#0866FF] dark:text-[#84cc16] hover:bg-[#0866FF] hover:text-white dark:hover:bg-[#84cc16] dark:hover:text-[#0b1528] shadow-lg flex items-center justify-center transition-all cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>

              <button
                type="button"
                onClick={handleNext}
                aria-label="Slide testimonials right"
                className="absolute -right-2 sm:-right-4 lg:-right-5 top-1/2 -translate-y-1/2 z-10 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white dark:bg-[#0A1B30] border border-slate-200 dark:border-slate-700 text-[#0866FF] dark:text-[#84cc16] hover:bg-[#0866FF] hover:text-white dark:hover:bg-[#84cc16] dark:hover:text-[#0b1528] shadow-lg flex items-center justify-center transition-all cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </>
          )}

          <div className="overflow-hidden py-2">
            <div
              className="flex transition-transform duration-500 ease-out"
              style={{
                gap: `${gapPx}px`,
                transform: `translateX(calc(-${slideIndex} * (100% + ${gapPx}px) / ${visibleCount}))`,
              }}
            >
              {TESTIMONIALS.map((item, idx) => (
                <div
                  key={item.id}
                  style={{
                    flex: `0 0 calc((100% - ${(visibleCount - 1) * gapPx}px) / ${visibleCount})`,
                  }}
                  className="p-6 rounded-2xl bg-white dark:bg-[#0A1B30] border border-slate-200/80 dark:border-slate-800 shadow-sm hover:shadow-md hover:border-[#0866FF]/40 transition-all flex flex-col justify-between min-w-0"
                >
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-0.5 text-[#84cc16]">
                        {[0, 1, 2, 3, 4].map((s) => (
                          <Star key={s} className="w-4 h-4 fill-[#84cc16] text-[#84cc16]" />
                        ))}
                      </div>
                      <Quote className="w-6 h-6 text-slate-300 dark:text-slate-600" />
                    </div>
                    <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed italic">
                      &ldquo;{item.quote}&rdquo;
                    </p>
                    {item.metricsHighlight && (
                      <div className="mt-4 px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-[#081526] border border-slate-200/80 dark:border-slate-700/80 text-xs font-bold text-[#0b1528] dark:text-lime-300 flex items-center gap-2">
                        <TrendingUp className="w-3.5 h-3.5 text-[#84cc16] shrink-0" />
                        <span>{item.metricsHighlight}</span>
                      </div>
                    )}
                  </div>

                  {/* Name Initials Avatar (No small photo thumbnails) */}
                  <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center gap-3">
                    <div
                      aria-hidden="true"
                      className={`w-11 h-11 rounded-full flex items-center justify-center font-extrabold text-sm tracking-wide shadow-xs shrink-0 ${
                        INITIAL_BG_PALETTE[idx % INITIAL_BG_PALETTE.length]
                      }`}
                    >
                      {getInitials(item.name)}
                    </div>
                    <div className="min-w-0">
                      <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5 truncate">
                        <span className="truncate">{item.name}</span>
                        {item.verified && (
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#84cc16] shrink-0" />
                        )}
                      </h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                        {item.role} • {item.company}
                      </p>
                      <p className="text-[11px] font-semibold text-[#0866FF] dark:text-blue-400 mt-0.5 truncate">
                        {item.countryFlag} {item.location}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Indicator Dots */}
          {maxIndex > 0 && (
            <div className="mt-6 flex items-center justify-center gap-2">
              {Array.from({ length: maxIndex + 1 }, (_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setSlideIndex(idx)}
                  aria-label={`Go to testimonial slide ${idx + 1}`}
                  className={`h-2 rounded-full transition-all cursor-pointer ${
                    slideIndex === idx
                      ? 'w-7 bg-[#0866FF] dark:bg-[#84cc16]'
                      : 'w-2 bg-slate-300 dark:bg-slate-700 hover:bg-slate-400'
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
