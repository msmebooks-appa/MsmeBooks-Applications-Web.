import React, { useState } from 'react';
import { MarketplaceApp } from '../types/marketplace';
import { Sparkles, CheckCircle2, ArrowRight } from 'lucide-react';
import { DynamicIcon } from './DynamicIcon';
import { useCurrency } from '../context/CurrencyContext';
import { useLanguage } from '../context/LanguageContext';
import { PaginationControls } from './PaginationControls';

interface AiToolsSectionProps {
  aiApps: MarketplaceApp[];
  onViewDetails: (app: MarketplaceApp) => void;
}

const AI_TOOLS_PER_PAGE = 3;

export const AiToolsSection: React.FC<AiToolsSectionProps> = ({ aiApps, onViewDetails }) => {
  const { formatAppPrice } = useCurrency();
  const { t } = useLanguage();
  const [startPage, setStartPage] = useState(1);
  const [endPage, setEndPage] = useState(1);

  const totalPages = Math.max(1, Math.ceil(aiApps.length / AI_TOOLS_PER_PAGE));
  const visibleAiApps = aiApps.slice(
    (startPage - 1) * AI_TOOLS_PER_PAGE,
    endPage * AI_TOOLS_PER_PAGE
  );

  return (
    <section id="ai-tools-section" className="py-16 bg-gradient-to-b from-slate-50 dark:from-[#080E20] to-white dark:to-[#070D1D] border-b border-slate-200/80 dark:border-slate-800 transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#0A58CA] dark:text-[#84CC16] mb-1">
              <Sparkles className="w-3.5 h-3.5 text-[#84CC16]" />
              <span>{t('ai.badge')}</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              {t('ai.title')}
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-1 max-w-2xl">
              {t('ai.subtitle')}
            </p>
          </div>
        </div>

        {/* AI Capabilities Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {visibleAiApps.map((tool) => {
            const isAvailable = tool.availabilityStatus === 'available';

            return (
              <div
                key={tool.id}
                className="bg-white dark:bg-[#0F1B33] rounded-2xl border border-slate-200/90 dark:border-slate-800 p-6 flex flex-col justify-between hover:border-[#0A58CA]/60 dark:hover:border-[#0A58CA] hover:shadow-lg hover:shadow-blue-500/5 transition-all group"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-12 h-12 rounded-xl bg-blue-50 dark:bg-[#132345] text-[#0A58CA] dark:text-blue-400 flex items-center justify-center group-hover:scale-105 transition-transform">
                      <DynamicIcon name={tool.iconName} className="w-6 h-6 text-[#0A58CA] dark:text-blue-400" />
                    </div>

                    <span
                      className={`text-[11px] font-bold px-2.5 py-1 rounded-md ${
                        isAvailable
                          ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                          : 'bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800'
                      }`}
                    >
                      {isAvailable ? 'Available Now' : 'Planned / Closed Beta'}
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-slate-900 dark:text-white group-hover:text-[#0A58CA] dark:group-hover:text-[#84CC16] transition-colors mb-2">
                    {tool.name}
                  </h3>

                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
                    {tool.fullDescription}
                  </p>

                  <div className="space-y-2 mb-4">
                    <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 dark:text-slate-500 block">
                      Core Intelligence
                    </span>
                    {tool.features.slice(0, 3).map((f, i) => (
                      <div key={i} className="flex items-start gap-2 text-xs text-slate-700 dark:text-slate-300">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#84CC16] shrink-0 mt-0.5" />
                        <span>{f}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                  <span className="text-xs font-extrabold text-slate-900 dark:text-white">{formatAppPrice(tool.pricing)}</span>

                  <button
                    onClick={() => onViewDetails(tool)}
                    className="inline-flex items-center gap-1 text-xs font-bold text-[#0A58CA] dark:text-[#84CC16] hover:text-[#07419A] dark:hover:text-[#9AE61C] cursor-pointer"
                  >
                    <span>{t('ai.viewSpecs')}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Load More & Page Number Pagination */}
        <PaginationControls
          startPage={startPage}
          endPage={endPage}
          totalPages={totalPages}
          loadMoreLabel="Load More AI Tools"
          onLoadMore={() => setEndPage((prev) => Math.min(totalPages, prev + 1))}
          onGoToPage={(page) => {
            setStartPage(page);
            setEndPage(page);
          }}
        />
      </div>
    </section>
  );
};
