import React, { useMemo, useState } from 'react';
import { useMsmeBooks } from '../context/MsmeBooksContext';
import { PaymentGatewayRegion } from '../types';
import {
  PAYMENT_GATEWAY_REGIONS,
  PAYMENT_GATEWAY_REGION_META,
  PAYMENT_GATEWAYS_CATEGORY_ID,
  ONE_TIME_GATEWAY_PRICE_NGN,
  getRegionForCurrency,
} from '../data/paymentGateways';
import { formatCurrency } from '../utils/pricingEngine';
import { ModuleIcon } from './ModuleIcon';
import {
  Globe,
  Check,
  Plus,
  Search,
  Eye,
  CreditCard,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';

export const AfricaGlobalPricingSection: React.FC = () => {
  const {
    currencies,
    selectedCurrency,
    setSelectedCurrencyCode,
    modules,
    selectedModuleIds,
    toggleModule,
    setInspectingModule,
    convertPrice,
  } = useMsmeBooks();

  const [activeRegion, setActiveRegion] = useState<PaymentGatewayRegion>(() =>
    getRegionForCurrency(selectedCurrency.code)
  );
  const [gatewaySearch, setGatewaySearch] = useState('');
  const [showAllGlobal, setShowAllGlobal] = useState(false);

  const gatewayModules = useMemo(
    () =>
      modules.filter(
        (m) => m.active && m.categoryId === PAYMENT_GATEWAYS_CATEGORY_ID
      ),
    [modules]
  );

  const regionCounts = useMemo(() => {
    const counts: Record<PaymentGatewayRegion, number> = {
      'West Africa': 0,
      'Southern Africa': 0,
      'Eastern Africa': 0,
      'North Africa': 0,
      Global: 0,
    };
    gatewayModules.forEach((m) => {
      if (m.region && m.region in counts) {
        counts[m.region] += 1;
      }
    });
    return counts;
  }, [gatewayModules]);

  const filteredRegionGateways = useMemo(() => {
    const q = gatewaySearch.trim().toLowerCase();
    const list = gatewayModules.filter((m) => m.region === activeRegion);
    if (!q) return list;
    return list.filter(
      (m) =>
        m.name.toLowerCase().includes(q) ||
        m.shortDescription.toLowerCase().includes(q) ||
        (m.supportedCountries || []).some((c) => c.toLowerCase().includes(q)) ||
        (m.supportedCurrencies || []).some((c) => c.toLowerCase().includes(q))
    );
  }, [gatewayModules, activeRegion, gatewaySearch]);

  const visibleGateways = useMemo(() => {
    if (
      activeRegion === 'Global' &&
      !gatewaySearch.trim() &&
      !showAllGlobal &&
      filteredRegionGateways.length > 9
    ) {
      return filteredRegionGateways.slice(0, 9);
    }
    return filteredRegionGateways;
  }, [activeRegion, gatewaySearch, showAllGlobal, filteredRegionGateways]);

  const activeMeta = PAYMENT_GATEWAY_REGION_META[activeRegion];
  const integrationFeeLabel = formatCurrency(
    convertPrice(ONE_TIME_GATEWAY_PRICE_NGN),
    selectedCurrency
  );

  const handleSelectCurrency = (code: string) => {
    setSelectedCurrencyCode(code);
    setActiveRegion(getRegionForCurrency(code));
    setGatewaySearch('');
  };

  return (
    <section
      id="africa-pricing"
      className="py-20 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 relative transition-colors duration-200"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-14">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-950/80 text-blue-800 dark:text-blue-200 border border-blue-200 dark:border-blue-800 text-xs font-bold mb-3">
            <Globe className="w-3.5 h-3.5 text-lime-600 dark:text-lime-400" />
            <span>Pan-African & Global Coverage</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Localized African Pricing with Worldwide Gateway Support
          </h2>
          <p className="mt-3 text-base text-slate-600 dark:text-slate-400">
            Transact in your home currency with built-in statutory tax computations (VAT, WHT, PAYE) and regional payment gateways across West Africa, South Africa, East Africa, North Africa, and globally.
          </p>
        </div>

        {/* Currency Cards Selector Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3.5 mb-12">
          {currencies.map((curr) => {
            const isSelected = curr.code === selectedCurrency.code;
            return (
              <button
                key={curr.code}
                type="button"
                onClick={() => handleSelectCurrency(curr.code)}
                className={`p-4 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                  isSelected
                    ? 'bg-blue-50 dark:bg-blue-950/70 border-blue-600 dark:border-lime-400 ring-2 ring-blue-600/30 dark:ring-lime-400/30 shadow-md'
                    : 'bg-white dark:bg-slate-850 border-slate-200 dark:border-slate-750 hover:border-blue-300 dark:hover:border-blue-500 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-2xl">{curr.flagEmoji}</span>
                    <span
                      className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${
                        isSelected
                          ? 'bg-blue-700 dark:bg-lime-400 text-white dark:text-slate-950 font-black'
                          : 'bg-slate-100 dark:bg-slate-750 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {curr.code}
                    </span>
                  </div>
                  <div className="font-bold text-sm text-slate-900 dark:text-white">
                    {curr.country}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                    {curr.name}
                  </div>
                </div>

                <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-750 flex items-center justify-between text-[10px] tabular-nums">
                  <span className="text-slate-400 dark:text-slate-500">VAT:</span>
                  <span className="font-bold text-slate-700 dark:text-slate-200">
                    {curr.vatPercentage}%
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Regional Payment Gateways Showcase (5 Regions) */}
        <div
          id="regional-payment-gateways"
          className="bg-slate-50 dark:bg-slate-950 rounded-2xl p-5 sm:p-8 border border-slate-200 dark:border-slate-800 space-y-6"
        >
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-blue-700 dark:text-lime-400 mb-1">
                <CreditCard className="w-3.5 h-3.5" />
                <span>Payment Gateways by Region</span>
              </div>
              <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                Regional & Global Payment Processors
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                Select a region to browse supported cards, mobile money, and instant bank-transfer gateways ready to connect to your invoices &amp; POS.
              </p>
            </div>

            <div className="text-left lg:text-right shrink-0">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Gateway Connector Setup
              </div>
              <div className="text-sm font-extrabold font-mono text-blue-800 dark:text-lime-400 tabular-nums">
                {integrationFeeLabel}{' '}
                <span className="text-xs font-sans font-normal text-slate-500 dark:text-slate-400">
                  one-time integration
                </span>
              </div>
            </div>
          </div>

          {/* 5 Region Tabs */}
          <div
            role="tablist"
            aria-label="Payment gateway regions"
            className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5"
          >
            {PAYMENT_GATEWAY_REGIONS.map((region) => {
              const meta = PAYMENT_GATEWAY_REGION_META[region];
              const isActive = activeRegion === region;
              return (
                <button
                  key={region}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => {
                    setActiveRegion(region);
                    setGatewaySearch('');
                  }}
                  className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                    isActive
                      ? 'bg-blue-700 dark:bg-blue-900 text-white border-blue-700 dark:border-lime-400 shadow-sm'
                      : 'bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 border-slate-200 dark:border-slate-800 hover:border-blue-400 dark:hover:border-blue-600'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-extrabold tracking-tight">
                      {meta.label}
                    </span>
                    <span
                      className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded-md tabular-nums ${
                        isActive
                          ? 'bg-lime-400 text-slate-950'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {regionCounts[region]}
                    </span>
                  </div>
                  <div
                    className={`text-[10px] mt-1 truncate ${
                      isActive
                        ? 'text-blue-100 dark:text-blue-200'
                        : 'text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    {meta.currencies}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Active Region Summary & Search Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 px-4 py-3">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-extrabold text-slate-900 dark:text-white">
                  {activeMeta.label}
                </span>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  · {activeMeta.sublabel}
                </span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                {activeMeta.summary}
              </p>
            </div>

            <div className="relative w-full sm:w-64 shrink-0">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={gatewaySearch}
                onChange={(e) => setGatewaySearch(e.target.value)}
                placeholder={`Filter ${activeMeta.label} gateways...`}
                aria-label={`Search gateways in ${activeMeta.label}`}
                className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-hidden focus:border-blue-600"
              />
            </div>
          </div>

          {/* Gateway Cards Grid */}
          {visibleGateways.length === 0 ? (
            <div className="text-center py-8 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
              No gateways matched "{gatewaySearch}" in {activeMeta.label}.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {visibleGateways.map((gw) => {
                const isSelected = selectedModuleIds.includes(gw.id);
                const countries = gw.supportedCountries || [];
                const currenciesList = gw.supportedCurrencies || [];
                return (
                  <div
                    key={gw.id}
                    className={`rounded-xl border p-4 flex flex-col justify-between transition-all ${
                      isSelected
                        ? 'bg-blue-50/70 dark:bg-blue-950/40 border-blue-600 dark:border-lime-400 ring-1 ring-blue-600/30 dark:ring-lime-400/30'
                        : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-blue-300 dark:hover:border-blue-600'
                    }`}
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3 mb-2.5">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="w-9 h-9 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center shrink-0 p-1">
                            <ModuleIcon name={gw.iconName} className="w-6 h-6" />
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <h4 className="text-sm font-extrabold text-slate-900 dark:text-white truncate">
                                {gw.name}
                              </h4>
                              {gw.isPopular && (
                                <span className="text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded bg-lime-100 dark:bg-lime-950/70 text-lime-800 dark:text-lime-300 border border-lime-300 dark:border-lime-700 shrink-0">
                                  Popular
                                </span>
                              )}
                            </div>
                            <div className="text-[10px] font-medium text-slate-500 dark:text-slate-400 truncate">
                              {countries.slice(0, 3).join(', ')}
                              {countries.length > 3 ? ` +${countries.length - 3}` : ''}
                            </div>
                          </div>
                        </div>

                        <span className="text-[11px] font-mono font-bold text-slate-700 dark:text-slate-300 shrink-0 tabular-nums">
                          {integrationFeeLabel}
                        </span>
                      </div>

                      <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-2 mb-3">
                        {gw.shortDescription}
                      </p>

                      {currenciesList.length > 0 && (
                        <div className="flex flex-wrap gap-1 mb-3">
                          {currenciesList.slice(0, 4).map((currCode) => (
                            <span
                              key={currCode}
                              className="text-[10px] font-mono font-semibold px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200/70 dark:border-slate-700"
                            >
                              {currCode}
                            </span>
                          ))}
                          {currenciesList.length > 4 && (
                            <span className="text-[10px] font-mono text-slate-400 dark:text-slate-500 px-1 py-0.5">
                              +{currenciesList.length - 4}
                            </span>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="pt-2.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => setInspectingModule(gw)}
                        className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-600 dark:text-slate-300 hover:text-blue-700 dark:hover:text-lime-400 cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Inspect</span>
                      </button>

                      <button
                        type="button"
                        onClick={(e) =>
                          toggleModule(gw.id, { x: e.clientX, y: e.clientY })
                        }
                        className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-blue-700 dark:bg-lime-400 text-white dark:text-slate-950'
                            : 'bg-slate-100 dark:bg-slate-800 hover:bg-blue-700 hover:text-white dark:hover:bg-lime-400 dark:hover:text-slate-950 text-slate-800 dark:text-slate-200'
                        }`}
                      >
                        {isSelected ? (
                          <>
                            <Check className="w-3 h-3 stroke-[3]" />
                            <span>Added</span>
                          </>
                        ) : (
                          <>
                            <Plus className="w-3 h-3" />
                            <span>Add Gateway</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Global Expand/Collapse Toggle */}
          {activeRegion === 'Global' &&
            !gatewaySearch.trim() &&
            filteredRegionGateways.length > 9 && (
              <div className="flex justify-center pt-1">
                <button
                  type="button"
                  onClick={() => setShowAllGlobal((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-blue-500 text-xs font-bold text-slate-800 dark:text-slate-200 cursor-pointer transition-colors"
                >
                  {showAllGlobal ? (
                    <>
                      <ChevronUp className="w-3.5 h-3.5" />
                      <span>Show Top 9 Global Gateways</span>
                    </>
                  ) : (
                    <>
                      <ChevronDown className="w-3.5 h-3.5" />
                      <span>
                        Show All {filteredRegionGateways.length} Global Gateways
                      </span>
                    </>
                  )}
                </button>
              </div>
            )}
        </div>
      </div>
    </section>
  );
};
