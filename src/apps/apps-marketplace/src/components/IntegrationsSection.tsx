import React, { useState, useEffect } from 'react';
import { MarketplaceApp } from '../types/marketplace';
import { DynamicIcon } from './DynamicIcon';
import { Check, ExternalLink, ShieldCheck } from 'lucide-react';
import { useCurrency } from '../context/CurrencyContext';
import { useLanguage } from '../context/LanguageContext';
import { PaginationControls } from './PaginationControls';

interface IntegrationsSectionProps {
  integrations: MarketplaceApp[];
  installedAppIds: string[];
  onViewDetails: (app: MarketplaceApp) => void;
  onToggleInstall: (app: MarketplaceApp) => void;
}

const INTEGRATIONS_PER_PAGE = 3;

export const IntegrationsSection: React.FC<IntegrationsSectionProps> = ({
  integrations,
  installedAppIds,
  onViewDetails,
  onToggleInstall,
}) => {
  const { formatAppPrice } = useCurrency();
  const { t } = useLanguage();
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [startPage, setStartPage] = useState(1);
  const [endPage, setEndPage] = useState(1);

  useEffect(() => {
    setStartPage(1);
    setEndPage(1);
  }, [activeCategory]);

  const categories = [
    { id: 'all', label: 'All Integrations' },
    { id: 'Payment Gateways', label: 'Payment Processing' },
    { id: 'E-commerce and Online Stores', label: 'E-commerce Platforms' },
    { id: 'Tax and E-invoicing', label: 'Tax & Compliance' },
    { id: 'Banking and Financial Services', label: 'Banking Feeds' },
    { id: 'Logistics and Delivery', label: 'Logistics & Dispatch' },
  ];

  const filtered = activeCategory === 'all'
    ? integrations
    : integrations.filter((item) => item.category === activeCategory);

  const totalPages = Math.max(1, Math.ceil(filtered.length / INTEGRATIONS_PER_PAGE));
  const visibleIntegrations = filtered.slice(
    (startPage - 1) * INTEGRATIONS_PER_PAGE,
    endPage * INTEGRATIONS_PER_PAGE
  );

  return (
    <section id="integrations-section" className="py-16 bg-white dark:bg-[#070D1D] border-b border-slate-200/80 dark:border-slate-800 transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#0A58CA] dark:text-[#84CC16] mb-1">
              <span>{t('integ.badge')}</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              {t('integ.title')}
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-1 max-w-2xl">
              {t('integ.subtitle')}
            </p>
          </div>

          {/* Category Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 max-w-full">
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all whitespace-nowrap ${
                  activeCategory === cat.id
                    ? 'bg-[#0A58CA] text-white shadow-xs'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-slate-700/60'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {/* Integrations Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {visibleIntegrations.map((item) => {
            const isInstalled = installedAppIds.includes(item.id);

            return (
              <div
                key={item.id}
                className="bg-white dark:bg-[#0F1B33] rounded-2xl border border-slate-200/90 dark:border-slate-800 hover:border-[#0A58CA]/60 dark:hover:border-[#0A58CA] p-5 flex flex-col justify-between shadow-xs hover:shadow-md transition-all group"
              >
                <div>
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div className="w-12 h-12 rounded-xl bg-slate-50 dark:bg-[#132345] border border-slate-200 dark:border-slate-700 p-2 flex items-center justify-center shrink-0">
                      <DynamicIcon name={item.iconName} className="w-8 h-8" />
                    </div>

                    <div className="text-right">
                      <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">Method</span>
                      <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">{item.integrationMethod}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <h3 className="text-base font-bold text-slate-900 dark:text-white group-hover:text-[#0A58CA] dark:group-hover:text-[#84CC16] transition-colors">
                      {item.name}
                    </h3>
                    {item.developer.verified && (
                      <span title="Verified Provider">
                        <ShieldCheck className="w-4 h-4 text-[#84CC16]" />
                      </span>
                    )}
                  </div>

                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 line-clamp-2 leading-relaxed">
                    {item.tagline}
                  </p>

                  {/* Regional & Currency Badges */}
                  <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 space-y-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400 dark:text-slate-500">Supported Currencies</span>
                      <span className="font-mono font-medium text-slate-800 dark:text-slate-200">
                        {item.supportedCurrencies.slice(0, 4).join(', ')}
                        {item.supportedCurrencies.length > 4 ? '...' : ''}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400 dark:text-slate-500">Regional Coverage</span>
                      <span className="font-medium text-slate-700 dark:text-slate-200 truncate max-w-[150px]">
                        {item.supportedRegions.join(', ')}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Footer Controls */}
                <div className="mt-5 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <span className="text-[10px] uppercase font-bold text-slate-400 dark:text-slate-500 block">{t('card.pricing')}</span>
                    <span className="text-xs font-bold text-slate-900 dark:text-white truncate block">
                      {formatAppPrice(item.pricing)}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      onClick={() => onViewDetails(item)}
                      className="text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-[#0A58CA] dark:hover:text-[#84CC16] flex items-center gap-1 p-1"
                      title="View setup guide & docs"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </button>

                  <button
                    onClick={() => onToggleInstall(item)}
                    className={`inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                      isInstalled
                        ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 hover:bg-rose-50 dark:hover:bg-rose-950/50 hover:text-rose-700 dark:hover:text-rose-300'
                        : 'bg-[#0A58CA] text-white hover:bg-[#07419A]'
                    }`}
                  >
                    {isInstalled ? (
                      <>
                        <Check className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                        <span>{t('card.connected')}</span>
                      </>
                    ) : (
                      <span>{t('card.connect')}</span>
                    )}
                  </button>
                </div>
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
          loadMoreLabel="Load More Integrations"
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
