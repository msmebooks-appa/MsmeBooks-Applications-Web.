import React from 'react';
import { useMsmeBooks } from '../context/MsmeBooksContext';
import { useLanguage } from '../context/LanguageContext';
import {
  TrendingDown, Sparkles, CheckCircle, ArrowRight,
  ShieldCheck, HelpCircle, Layers, Star
} from 'lucide-react';

import { getPaidAddonCount, getTierForCount } from '../utils/pricingEngine';

export const SpecialBulkOfferBanner: React.FC = () => {
  const { t } = useLanguage();
  const { bulkTiers, selectedModuleIds, modules, setIsQuoteModalOpen } = useMsmeBooks();

  const selectedModules = modules.filter(m => selectedModuleIds.includes(m.id));
  const selectedCount = getPaidAddonCount(selectedModules);
  const freeSelectedCount = Math.max(0, selectedModules.length - selectedCount);
  const activeTier = getTierForCount(selectedCount, bulkTiers);
  const activeModulesCount = modules.filter(m => m.active).length;

  const scrollToMarketplace = () => {
    const el = document.getElementById('marketplace');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section id="bulk-tiers" className="py-16 bg-white dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 relative transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-950/80 text-blue-800 dark:text-blue-200 border border-blue-200 dark:border-blue-800 text-xs font-bold mb-3">
            <Sparkles className="w-3.5 h-3.5 text-lime-600 dark:text-lime-400" />
            <span>{t('bulkBanner.badge')}</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            {t('bulkBanner.title')}
          </h2>
          <p className="mt-3 text-base text-slate-600 dark:text-slate-400">
            {t('bulkBanner.subtitle')}
          </p>
        </div>

        {/* Dynamic Bulk Discount Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {bulkTiers.map((tier) => {
            const isCurrentlyActive =
              selectedCount >= tier.minModules &&
              (tier.maxModules === 999 ? selectedCount >= tier.minModules : selectedCount <= tier.maxModules);

            const isEnterprise = tier.isCustomQuote || tier.minModules >= 31;

            return (
              <div
                key={tier.id}
                className={`relative rounded-2xl p-5 transition-all duration-200 flex flex-col justify-between border ${
                  isCurrentlyActive
                    ? 'bg-gradient-to-b from-blue-900 to-slate-900 text-white border-lime-400 ring-2 ring-lime-400 shadow-xl shadow-blue-900/20 transform -translate-y-1'
                    : isEnterprise
                    ? 'bg-blue-50/70 dark:bg-blue-950/40 border-blue-200 dark:border-blue-800 text-slate-900 dark:text-white hover:border-blue-400 dark:hover:border-blue-500'
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white hover:border-blue-300 dark:hover:border-blue-500 hover:shadow-md'
                }`}
              >
                {/* Active Indicator Badge */}
                {isCurrentlyActive && (
                  <div className="absolute -top-3 left-1/2 transform -translate-x-1/2 px-3 py-0.5 rounded-full bg-lime-400 text-slate-950 font-bold text-[10px] uppercase tracking-wider shadow-sm flex items-center gap-1">
                    <CheckCircle className="w-3 h-3 text-slate-950" />
                    <span>{t('bulkBanner.currentTier')}</span>
                  </div>
                )}

                <div>
                  {/* Tier Range */}
                  <div className="flex items-center justify-between gap-1 mb-2">
                    <span className={`text-xs font-bold uppercase tracking-wider ${
                      isCurrentlyActive ? 'text-lime-300' : 'text-blue-700 dark:text-blue-400'
                    }`}>
                      {tier.minModules === tier.maxModules
                        ? `${tier.minModules} Module`
                        : tier.maxModules >= 999
                        ? `${tier.minModules}+ Modules`
                        : `${tier.minModules}–${tier.maxModules} Modules`}
                    </span>
                    {tier.discountPercentage > 0 && (
                      <span className={`text-[11px] font-extrabold px-2 py-0.5 rounded-full ${
                        isCurrentlyActive
                          ? 'bg-lime-400 text-slate-950'
                          : 'bg-lime-100 dark:bg-lime-950/60 text-lime-800 dark:text-lime-300 border border-lime-300 dark:border-lime-700'
                      }`}>
                        {tier.discountPercentage}% OFF
                      </span>
                    )}
                  </div>

                  {/* Title & Description */}
                  <h3 className={`text-lg font-bold tracking-tight mb-2 ${
                    isCurrentlyActive ? 'text-white' : 'text-slate-900 dark:text-white'
                  }`}>
                    {tier.tierName}
                  </h3>

                  <div className={`text-xs mb-4 min-h-[36px] ${
                    isCurrentlyActive ? 'text-blue-100' : 'text-slate-500 dark:text-slate-400'
                  }`}>
                    {tier.badgeText}
                  </div>

                  {/* Highlights list */}
                  <ul className="space-y-2 mb-6 text-xs">
                    <li className="flex items-center gap-2">
                      <CheckCircle className={`w-3.5 h-3.5 shrink-0 ${
                        isCurrentlyActive ? 'text-lime-400' : 'text-blue-600 dark:text-lime-400'
                      }`} />
                      <span className={isCurrentlyActive ? 'text-slate-200' : 'text-slate-700 dark:text-slate-300'}>
                        {tier.discountPercentage === 0
                          ? 'Standard retail pricing'
                          : `${tier.discountPercentage}% instant bundle discount`}
                      </span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle className={`w-3.5 h-3.5 shrink-0 ${
                        isCurrentlyActive ? 'text-lime-400' : 'text-blue-600 dark:text-lime-400'
                      }`} />
                      <span className={isCurrentlyActive ? 'text-slate-200' : 'text-slate-700 dark:text-slate-300'}>
                        Instant multi-branch sync
                      </span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle className={`w-3.5 h-3.5 shrink-0 ${
                        isCurrentlyActive ? 'text-lime-400' : 'text-blue-600 dark:text-lime-400'
                      }`} />
                      <span className={isCurrentlyActive ? 'text-slate-200' : 'text-slate-700 dark:text-slate-300'}>
                        {isEnterprise ? 'Dedicated Account Director' : 'Continuous cloud backups'}
                      </span>
                    </li>
                  </ul>
                </div>

                {/* Bottom CTA on card */}
                {isEnterprise ? (
                  <button
                    onClick={() => setIsQuoteModalOpen(true)}
                    className="w-full py-2.5 px-3 rounded-xl bg-blue-700 hover:bg-blue-800 text-white font-bold text-xs text-center transition-colors cursor-pointer"
                  >
                    Request Custom Quote
                  </button>
                ) : (
                  <button
                    onClick={scrollToMarketplace}
                    className={`w-full py-2.5 px-3 rounded-xl font-bold text-xs text-center transition-all cursor-pointer ${
                      isCurrentlyActive
                        ? 'bg-lime-400 hover:bg-lime-300 text-slate-950 shadow-sm'
                        : 'bg-slate-100 dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 hover:text-blue-700 dark:hover:text-lime-300 border border-transparent dark:border-slate-700'
                    }`}
                  >
                    {isCurrentlyActive ? 'Review Modules' : 'Select Modules'}
                  </button>
                )}
              </div>
            );
          })}
        </div>

        {/* Real-time Savings Banner Bar */}
        <div className="mt-8 rounded-2xl bg-gradient-to-r from-blue-900 via-blue-800 to-slate-900 text-white p-4 sm:p-5 flex flex-col sm:flex-row items-center justify-between gap-4 border border-blue-700">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-lime-400 text-slate-950 flex items-center justify-center font-bold">
              <TrendingDown className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm font-bold text-white flex flex-wrap items-center gap-2">
                <span>
                  {selectedCount} Paid {selectedCount === 1 ? 'Add-On' : 'Add-Ons'} Qualifying for Tiers
                </span>
                <span className="text-xs px-2 py-0.5 rounded-full bg-lime-400 text-slate-950 font-extrabold">
                  {selectedCount === 0 ? 'Pick Paid Add-Ons Below' : `${activeTier.discountPercentage}% Savings Active`}
                </span>
              </div>
              <p className="text-xs text-blue-200 mt-0.5">
                {(() => {
                  const nextTier = bulkTiers.find(
                    t => t.minModules > selectedCount && t.discountPercentage > activeTier.discountPercentage
                  ) || bulkTiers.find(t => selectedCount < t.minModules);
                  const tierMsg = nextTier
                    ? `Add ${Math.max(1, nextTier.minModules - selectedCount)} more paid add-on module(s) to unlock ${nextTier.discountPercentage}% OFF!`
                    : 'Maximum 40% Enterprise Bulk Discount tier unlocked!';
                  return freeSelectedCount > 0
                    ? `${tierMsg} (${freeSelectedCount} free core ${freeSelectedCount === 1 ? 'module' : 'modules'} excluded from discount tiers)`
                    : `${tierMsg} Free bundled core modules do not count toward discount tiers.`;
                })()}
              </p>
            </div>
          </div>

          <button
            onClick={scrollToMarketplace}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-white text-blue-900 font-bold text-xs hover:bg-blue-50 transition-colors shadow-sm"
          >
            <span>Browse {activeModulesCount}+ Modules</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

      </div>
    </section>
  );
};
