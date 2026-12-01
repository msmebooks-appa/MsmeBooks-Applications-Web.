import React, { useState, useEffect, useCallback } from 'react';
import { MarketplaceApp } from '../types/marketplace';
import { DynamicIcon } from './DynamicIcon';
import { Check, ChevronLeft, ChevronRight, Layers } from 'lucide-react';
import { useCurrency } from '../context/CurrencyContext';
import { useLanguage } from '../context/LanguageContext';
import { BillingCycleSwitcher } from './BillingCycleSwitcher';

interface AddonsSectionProps {
  addons: MarketplaceApp[];
  installedAppIds: string[];
  onViewDetails: (app: MarketplaceApp) => void;
  onToggleInstall: (app: MarketplaceApp) => void;
}

function getVisibleCards(): number {
  if (typeof window === 'undefined') return 3;
  if (window.innerWidth >= 1024) return 3;
  if (window.innerWidth >= 768) return 2;
  return 1;
}

export const AddonsSection: React.FC<AddonsSectionProps> = ({
  addons,
  installedAppIds,
  onViewDetails,
  onToggleInstall,
}) => {
  const { getSubscriptionPricing } = useCurrency();
  const { t } = useLanguage();
  const [visibleCount, setVisibleCount] = useState<number>(getVisibleCards);
  const [slideIndex, setSlideIndex] = useState<number>(0);

  useEffect(() => {
    const handleResize = () => {
      setVisibleCount(getVisibleCards());
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const maxIndex = Math.max(0, addons.length - visibleCount);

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
      id="addons-section"
      className="py-16 bg-white dark:bg-[#070D1D] border-b border-slate-200/80 dark:border-slate-800 transition-colors duration-200"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#0A58CA] dark:text-[#84CC16] mb-1">
              <span>{t('addons.badge')}</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              {t('addons.title')}
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-1 max-w-2xl">
              {t('addons.subtitle')}
            </p>
          </div>

          <BillingCycleSwitcher size="sm" variant="segmented" />
        </div>

        {/* Horizontal Left/Right Slider for Modular Business Add-ons */}
        <div className="relative">
          {maxIndex > 0 && (
            <>
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Slide add-ons left"
                className="absolute -left-2 sm:-left-4 lg:-left-5 top-1/2 -translate-y-1/2 z-10 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white dark:bg-[#0F1B33] border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-[#0A58CA] hover:text-[#0A58CA] dark:hover:border-[#84CC16] dark:hover:text-[#84CC16] shadow-lg flex items-center justify-center transition-all cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>

              <button
                type="button"
                onClick={handleNext}
                aria-label="Slide add-ons right"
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
              {addons.map((addon) => {
                const isInstalled = installedAppIds.includes(addon.id);

                return (
                  <div
                    key={addon.id}
                    style={{
                      flex: `0 0 calc((100% - ${(visibleCount - 1) * gapPx}px) / ${visibleCount})`,
                    }}
                    className="bg-white dark:bg-[#0F1B33] rounded-2xl border border-slate-200/90 dark:border-slate-800 hover:border-[#0A58CA]/60 dark:hover:border-[#0A58CA] p-6 flex flex-col justify-between shadow-xs hover:shadow-md transition-all group min-w-0"
                  >
                    <div>
                      {/* Top Module Extended Header */}
                      <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 mb-3 pb-2.5 border-b border-slate-100 dark:border-slate-800 gap-2">
                        <span className="flex items-center gap-1.5 text-[#0A58CA] dark:text-[#84CC16] font-semibold">
                          <Layers className="w-3.5 h-3.5 shrink-0" />
                          <span>Extends: {addon.compatibility.extendedModule || 'Core Platform'}</span>
                        </span>
                        <span className="text-slate-400 dark:text-slate-500 shrink-0">
                          {addon.compatibility.requiredPlan}
                        </span>
                      </div>

                      <div className="flex items-start gap-3.5 mb-3">
                        <div className="w-11 h-11 rounded-xl bg-blue-50/70 dark:bg-[#132345] border border-blue-100 dark:border-slate-700 p-2 flex items-center justify-center shrink-0">
                          <DynamicIcon name={addon.iconName} className="w-6 h-6 text-[#0A58CA] dark:text-blue-400" />
                        </div>
                        <div>
                          <h3 className="text-base font-bold text-slate-900 dark:text-white group-hover:text-[#0A58CA] dark:group-hover:text-[#84CC16] transition-colors">
                            {addon.name}
                          </h3>
                          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                            {addon.developer.name} · v{addon.version}
                          </p>
                        </div>
                      </div>

                      <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-3 leading-relaxed mb-4">
                        {addon.fullDescription}
                      </p>

                      {/* Bullet features */}
                      <div className="space-y-1.5 mb-4">
                        {addon.features.slice(0, 3).map((feat, i) => (
                          <div key={i} className="flex items-start gap-2 text-[11px] text-slate-600 dark:text-slate-300">
                            <Check className="w-3 h-3 text-[#84CC16] shrink-0 mt-0.5" />
                            <span className="line-clamp-1">{feat}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Footer Bar */}
                    <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                      {(() => {
                        const pricingDetails = getSubscriptionPricing(addon.pricing);
                        return (
                          <div>
                            <div className="flex items-center gap-1.5">
                              <span className="text-[10px] uppercase font-bold text-slate-400 dark:text-slate-500 block">
                                {t('card.pricing')}
                              </span>
                              {pricingDetails.isDiscounted && (
                                <span className="text-[9px] font-black uppercase text-emerald-700 dark:text-[#84CC16] bg-emerald-50 dark:bg-emerald-950/70 border border-emerald-200 dark:border-emerald-800/80 px-1 py-0.2 rounded">
                                  -20%
                                </span>
                              )}
                            </div>
                            <div className="flex items-baseline gap-1.5 flex-wrap">
                              <span className="text-xs sm:text-sm font-extrabold text-slate-900 dark:text-white">
                                {pricingDetails.displayPrice}
                              </span>
                              {pricingDetails.isDiscounted && pricingDetails.strikeThroughPrice && (
                                <span className="text-[10px] text-slate-400 dark:text-slate-500 line-through">
                                  {pricingDetails.strikeThroughPrice}
                                </span>
                              )}
                            </div>
                          </div>
                        );
                      })()}

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => onViewDetails(addon)}
                          className="px-2.5 py-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
                        >
                          {t('addons.specs')}
                        </button>

                        <button
                          onClick={() => onToggleInstall(addon)}
                          className={`inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                            isInstalled
                              ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 hover:bg-rose-50 dark:hover:bg-rose-950/50 hover:text-rose-700 dark:hover:text-rose-300'
                              : 'bg-[#0A58CA] text-white hover:bg-[#07419A]'
                          }`}
                        >
                          {isInstalled ? (
                            <>
                              <Check className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                              <span>{t('addons.active')}</span>
                            </>
                          ) : (
                            <span>{t('addons.activate')}</span>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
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
                  aria-label={`Go to add-ons slide ${idx + 1}`}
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
