import React, { useState, useMemo } from 'react';
import { useMsmeBooks } from '../context/MsmeBooksContext';
import { useLanguage } from '../context/LanguageContext';
import { ModuleIcon, isCustomLogoIcon } from './ModuleIcon';
import { ModuleTierBadge } from './ModuleTierBadge';
import { isCoreModule } from '../utils/moduleTierHelper';
import { getModuleTechnicalRequirements } from '../utils/moduleTechnicalSpecs';
import { formatCurrency, getPaidAddonCount, getTierForCount } from '../utils/pricingEngine';
import { resolveSelectedTaxPlan, formatPerInvoiceRate } from '../data/taxComplianceModules';
import {
  X, Check, Plus, Minus, ArrowRight, ShieldCheck,
  Wifi, WifiOff, Cpu, Laptop, HardDrive, Download,
  Layers, Lock, Database, SlidersHorizontal, Scale,
  Trash2, AlertCircle, Sparkles, CheckCircle2
} from 'lucide-react';

export const ModuleCompareModal: React.FC = () => {
  const { t } = useLanguage();
  const {
    isCompareModalOpen,
    setIsCompareModalOpen,
    comparingModuleIds,
    toggleCompareModule,
    clearComparingModules,
    modules,
    selectedModuleIds,
    toggleModule,
    selectedCurrency,
    billingCycle,
    bulkTiers,
    convertPrice,
    selectedTaxPlanByModule
  } = useMsmeBooks();

  const [showOnlyDifferences, setShowOnlyDifferences] = useState<boolean>(false);

  // Get selected modules for comparison
  const comparedModules = useMemo(() => {
    return modules.filter(m => comparingModuleIds.includes(m.id));
  }, [modules, comparingModuleIds]);

  // Bulk discount percentage (applies strictly to paid add-on modules)
  const currentBulkDiscount = useMemo(() => {
    const paidCount = getPaidAddonCount(modules.filter((m) => selectedModuleIds.includes(m.id)));
    return getTierForCount(paidCount, bulkTiers).discountPercentage;
  }, [bulkTiers, modules, selectedModuleIds]);

  if (!isCompareModalOpen || comparedModules.length === 0) return null;

  // Build technical requirement matrix
  const specs = comparedModules.map(mod => ({
    module: mod,
    req: getModuleTechnicalRequirements(mod)
  }));

  // Aggregate all unique key features across compared modules
  const allFeatures = Array.from(
    new Set(comparedModules.flatMap(m => m.keyFeatures || []))
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Module Side-by-Side Comparison"
      className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-200"
    >
      <div className="relative w-full max-w-6xl bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col max-h-[92vh]">
        
        {/* Modal Header */}
        <div className="px-6 py-5 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4 bg-slate-50/80 dark:bg-slate-925/80 shrink-0">
          <div>
            <div className="flex items-center gap-2">
              <span className="p-1.5 rounded-lg bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-lime-400">
                <Scale className="w-4 h-4" />
              </span>
              <h3 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white">
                {t('modals.compare.title')}
              </h3>
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                ({comparedModules.length} of 8 selected)
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              {t('modals.compare.subtitle')}
            </p>
          </div>

          <div className="flex items-center gap-3">
            {/* Show Only Differences Toggle */}
            <button
              onClick={() => setShowOnlyDifferences(prev => !prev)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold cursor-pointer transition-all ${
                showOnlyDifferences
                  ? 'bg-blue-700 text-white border-blue-700 shadow-xs'
                  : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-50'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>{showOnlyDifferences ? 'Showing Differences' : 'Highlight Differences'}</span>
            </button>

            <button
              onClick={clearComparingModules}
              className="text-xs text-rose-600 hover:text-rose-700 dark:text-rose-400 font-semibold flex items-center gap-1 p-1.5 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
              title="Clear all compared modules"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{t('common.cancel')}</span>
            </button>

            <button
              onClick={() => setIsCompareModalOpen(false)}
              className="p-2 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              aria-label="Close comparison modal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Comparison Content */}
        <div className="overflow-y-auto overflow-x-auto flex-1 p-6 space-y-8">
          
          {/* Top Comparison Cards Grid */}
          <div className={`grid gap-4 ${
            comparedModules.length === 1 ? 'grid-cols-1 max-w-md mx-auto' :
            comparedModules.length === 2 ? 'grid-cols-1 md:grid-cols-2' :
            comparedModules.length === 3 ? 'grid-cols-1 md:grid-cols-3' :
            'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'
          }`}>
            {comparedModules.map((module) => {
              const isInCart = selectedModuleIds.includes(module.id);
              const isCore = isCoreModule(module);
              const activeTaxPlan = resolveSelectedTaxPlan(module, selectedTaxPlanByModule);
              const rawPriceNGN = module.isOneTime
                ? module.regularPriceMonthly
                : billingCycle === 'annual'
                  ? module.regularPriceAnnual
                  : module.regularPriceMonthly;
              const convertedRegular = convertPrice(rawPriceNGN);
              const discountedPrice = convertedRegular * (1 - currentBulkDiscount / 100);

              return (
                <div
                  key={module.id}
                  className="rounded-2xl border border-slate-200 dark:border-slate-800 p-5 bg-white dark:bg-slate-850 shadow-sm flex flex-col justify-between relative group"
                >
                  {/* Remove pill button */}
                  <button
                    onClick={() => toggleCompareModule(module.id)}
                    className="absolute top-3 right-3 text-slate-400 hover:text-rose-500 p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                    title="Remove from comparison"
                  >
                    <X className="w-4 h-4" />
                  </button>

                  <div>
                    {/* Category & Badge */}
                    <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400 mb-2">
                      <ModuleTierBadge isCore={isCore} size="xs" variant="pill" />
                      {module.region && (
                        <>
                          <span>•</span>
                          <span className="text-blue-700 dark:text-lime-400 font-semibold">{module.region}</span>
                        </>
                      )}
                      <span>•</span>
                      <span>{module.category}</span>
                      {module.industry && (
                        <>
                          <span>•</span>
                          <span className="text-blue-700 dark:text-lime-400 font-semibold">{module.industry}</span>
                        </>
                      )}
                    </div>

                    {/* Icon & Title */}
                    <div className="flex items-center gap-3 mb-3">
                      {isCustomLogoIcon(module.iconName) ? (
                        <div className="w-12 h-12 rounded-xl overflow-hidden flex items-center justify-center shrink-0">
                          <ModuleIcon name={module.iconName} className="w-12 h-12" />
                        </div>
                      ) : (
                        <div className="w-12 h-12 rounded-xl bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-lime-400 flex items-center justify-center shrink-0">
                          <ModuleIcon name={module.iconName} className="w-6 h-6" />
                        </div>
                      )}
                      <div>
                        <h4 className="text-base font-extrabold text-slate-900 dark:text-white leading-tight">
                          {module.name}
                        </h4>
                        {module.badge && (
                          <span className="text-[10px] font-bold text-amber-700 dark:text-amber-400 uppercase tracking-wide">
                            {module.badge}
                          </span>
                        )}
                      </div>
                    </div>

                    <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed line-clamp-2 mb-4">
                      {module.shortDescription}
                    </p>

                    {/* Pricing Display */}
                    <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800 mb-4">
                      {isCore ? (
                        <div>
                          <div className="flex items-baseline gap-1.5">
                            <span className="text-xl font-black text-lime-600 dark:text-lime-400 font-mono">
                              FREE
                            </span>
                            <span className="text-xs text-slate-400 line-through font-mono">
                              {formatCurrency(convertedRegular, selectedCurrency)}
                            </span>
                            <span className="text-[11px] text-slate-500">/{billingCycle === 'annual' ? 'yr' : 'mo'}</span>
                          </div>
                          <div className="text-[10px] font-bold text-lime-700 dark:text-lime-400 mt-0.5 flex items-center gap-1">
                            <CheckCircle2 className="w-3 h-3 text-lime-600 dark:text-lime-400" />
                            <span>Bundled in Base Plan (₦0 Extra)</span>
                          </div>
                        </div>
                      ) : module.isOneTime ? (
                        <div>
                          <div className="flex items-baseline gap-1.5">
                            <span className="text-xl font-black text-slate-900 dark:text-white font-mono">
                              {formatCurrency(convertedRegular, selectedCurrency)}
                            </span>
                            <span className="text-[11px] text-slate-500">one-time</span>
                          </div>
                          <div className="text-[10px] font-bold text-blue-700 dark:text-lime-400 mt-0.5">
                            One-time integration cost ($50 USD)
                          </div>
                        </div>
                      ) : (
                        <div>
                          <div className="flex items-baseline gap-1.5">
                            <span className="text-xl font-black text-slate-900 dark:text-white font-mono">
                              {formatCurrency(currentBulkDiscount > 0 ? discountedPrice : convertedRegular, selectedCurrency)}
                            </span>
                            {currentBulkDiscount > 0 && (
                              <span className="text-xs text-slate-400 line-through font-mono">
                                {formatCurrency(convertedRegular, selectedCurrency)}
                              </span>
                            )}
                            <span className="text-[11px] text-slate-500">/{billingCycle === 'annual' ? 'yr' : 'mo'}</span>
                          </div>
                          {activeTaxPlan && (
                            <div className="text-[10px] font-semibold text-blue-700 dark:text-lime-400 mt-0.5 font-mono tabular-nums">
                              {activeTaxPlan.tierName} · {formatPerInvoiceRate(activeTaxPlan, billingCycle, selectedCurrency, currentBulkDiscount)}
                            </div>
                          )}
                          {currentBulkDiscount > 0 && (
                            <div className="text-[10px] font-bold text-lime-700 dark:text-lime-400 mt-0.5">
                              {currentBulkDiscount}% Bulk Savings Applied
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Add to Package Button */}
                  <button
                    onClick={(e) => toggleModule(module.id, { x: e.clientX, y: e.clientY })}
                    className={`w-full py-2.5 px-4 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all duration-150 active:scale-95 cursor-pointer ${
                      isInCart
                        ? 'bg-lime-400 hover:bg-lime-500 text-slate-950 shadow-xs'
                        : 'bg-blue-700 hover:bg-blue-800 text-white shadow-xs'
                    }`}
                  >
                    {isInCart ? (
                      <>
                        <Check className="w-4 h-4 stroke-[3]" />
                        <span>In Your Package</span>
                      </>
                    ) : (
                      <>
                        <Plus className="w-4 h-4" />
                        <span>Add to Package</span>
                      </>
                    )}
                  </button>
                </div>
              );
            })}

            {/* Empty Comparison Slot Placeholder (if fewer than 8 are selected) */}
            {comparedModules.length < 8 && (
              <div className="rounded-2xl border-2 border-dashed border-slate-200 dark:border-slate-800 p-6 flex flex-col items-center justify-center text-center text-slate-400 dark:text-slate-600 min-h-[260px]">
                <div className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center mb-2">
                  <Plus className="w-5 h-5 text-slate-400" />
                </div>
                <p className="text-xs font-bold text-slate-600 dark:text-slate-400">
                  Compare Another Module
                </p>
                <p className="text-[11px] text-slate-400 mt-0.5 max-w-[200px]">
                  Check "Select to Compare" on any other module in the marketplace.
                </p>
              </div>
            )}
          </div>

          {/* Section 1: Technical & Architectural Requirements */}
          <div>
            <div className="flex items-center gap-2 mb-3 pb-2 border-b border-slate-200 dark:border-slate-800">
              <Cpu className="w-4 h-4 text-blue-700 dark:text-lime-400" />
              <h4 className="text-sm font-extrabold uppercase tracking-wider text-slate-900 dark:text-white">
                Technical Requirements & Architecture
              </h4>
            </div>

            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 overflow-x-auto bg-white dark:bg-slate-850">
              <div
                className="divide-y divide-slate-100 dark:divide-slate-800"
                style={{ minWidth: comparedModules.length > 3 ? `${220 + comparedModules.length * 195}px` : undefined }}
              >
                
                {/* 1. Offline Mode Capability */}
                <div
                  className="grid p-4 text-xs items-center gap-3"
                  style={{ gridTemplateColumns: `200px repeat(${comparedModules.length}, minmax(180px, 1fr))` }}
                >
                  <div className="font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                    <WifiOff className="w-3.5 h-3.5 text-blue-600 dark:text-lime-400" />
                    <span>Offline Resilience</span>
                  </div>
                  {specs.map(({ module, req }) => (
                    <div key={module.id}>
                      {req.offlineCapable ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300 font-bold text-[11px]">
                          <Check className="w-3.5 h-3.5" />
                          <span>Full Offline Capable</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-amber-100 dark:bg-amber-950/80 text-amber-800 dark:text-amber-300 font-bold text-[11px]">
                          <Wifi className="w-3.5 h-3.5" />
                          <span>Cloud-Connected Required</span>
                        </span>
                      )}
                    </div>
                  ))}
                </div>

                {/* 2. Hardware & Peripherals */}
                <div
                  className="grid p-4 text-xs items-start gap-3 bg-slate-50/50 dark:bg-slate-900/40"
                  style={{ gridTemplateColumns: `200px repeat(${comparedModules.length}, minmax(180px, 1fr))` }}
                >
                  <div className="font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                    <HardDrive className="w-3.5 h-3.5 text-blue-600 dark:text-lime-400" />
                    <span>Hardware / Peripherals</span>
                  </div>
                  {specs.map(({ module, req }) => (
                    <div key={module.id} className="text-slate-600 dark:text-slate-300 leading-relaxed text-[11px]">
                      {req.hardwareRequired}
                    </div>
                  ))}
                </div>

                {/* 3. Platform & OS Support */}
                <div
                  className="grid p-4 text-xs items-start gap-3"
                  style={{ gridTemplateColumns: `200px repeat(${comparedModules.length}, minmax(180px, 1fr))` }}
                >
                  <div className="font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                    <Laptop className="w-3.5 h-3.5 text-blue-600 dark:text-lime-400" />
                    <span>Platform Support</span>
                  </div>
                  {specs.map(({ module, req }) => (
                    <div key={module.id} className="space-y-1">
                      {req.platformSupport.map((platform, idx) => (
                        <div key={idx} className="flex items-center gap-1 text-[11px] text-slate-700 dark:text-slate-300">
                          <span className="w-1.5 h-1.5 rounded-full bg-blue-600 dark:bg-lime-400" />
                          <span>{platform}</span>
                        </div>
                      ))}
                    </div>
                  ))}
                </div>

                {/* 4. Network & Bandwidth Requirement */}
                <div
                  className="grid p-4 text-xs items-center gap-3 bg-slate-50/50 dark:bg-slate-900/40"
                  style={{ gridTemplateColumns: `200px repeat(${comparedModules.length}, minmax(180px, 1fr))` }}
                >
                  <div className="font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                    <Wifi className="w-3.5 h-3.5 text-blue-600 dark:text-lime-400" />
                    <span>Bandwidth / Data Speed</span>
                  </div>
                  {specs.map(({ module, req }) => (
                    <div key={module.id} className="text-slate-700 dark:text-slate-300 text-[11px] font-medium">
                      {req.minBandwidth}
                    </div>
                  ))}
                </div>

                {/* 5. Synchronization & Queueing */}
                <div
                  className="grid p-4 text-xs items-start gap-3"
                  style={{ gridTemplateColumns: `200px repeat(${comparedModules.length}, minmax(180px, 1fr))` }}
                >
                  <div className="font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                    <Database className="w-3.5 h-3.5 text-blue-600 dark:text-lime-400" />
                    <span>Sync & Concurrency</span>
                  </div>
                  {specs.map(({ module, req }) => (
                    <div key={module.id} className="text-slate-600 dark:text-slate-300 text-[11px] leading-relaxed">
                      {req.syncFrequency}
                    </div>
                  ))}
                </div>

                {/* 6. Export & Reporting Formats */}
                <div
                  className="grid p-4 text-xs items-center gap-3 bg-slate-50/50 dark:bg-slate-900/40"
                  style={{ gridTemplateColumns: `200px repeat(${comparedModules.length}, minmax(180px, 1fr))` }}
                >
                  <div className="font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                    <Download className="w-3.5 h-3.5 text-blue-600 dark:text-lime-400" />
                    <span>Export Formats</span>
                  </div>
                  {specs.map(({ module, req }) => (
                    <div key={module.id} className="flex flex-wrap gap-1">
                      {req.exportFormats.map((fmt, idx) => (
                        <span key={idx} className="px-2 py-0.5 rounded-md bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-[10px] font-semibold">
                          {fmt}
                        </span>
                      ))}
                    </div>
                  ))}
                </div>

                {/* 7. Audit Trail & Statutory Retention */}
                <div
                  className="grid p-4 text-xs items-start gap-3"
                  style={{ gridTemplateColumns: `200px repeat(${comparedModules.length}, minmax(180px, 1fr))` }}
                >
                  <div className="font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-blue-600 dark:text-lime-400" />
                    <span>Audit Trail & Retention</span>
                  </div>
                  {specs.map(({ module, req }) => (
                    <div key={module.id} className="text-slate-600 dark:text-slate-300 text-[11px]">
                      {req.dataRetention}
                    </div>
                  ))}
                </div>

                {/* 8. Role Permissions & Access */}
                <div
                  className="grid p-4 text-xs items-start gap-3 bg-slate-50/50 dark:bg-slate-900/40"
                  style={{ gridTemplateColumns: `200px repeat(${comparedModules.length}, minmax(180px, 1fr))` }}
                >
                  <div className="font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                    <Lock className="w-3.5 h-3.5 text-blue-600 dark:text-lime-400" />
                    <span>Role Access Tiers</span>
                  </div>
                  {specs.map(({ module, req }) => (
                    <div key={module.id} className="text-slate-600 dark:text-slate-300 text-[11px]">
                      {req.rolePermissions}
                    </div>
                  ))}
                </div>

              </div>
            </div>
          </div>

          {/* Section 2: Core Key Features Comparison */}
          <div>
            <div className="flex items-center gap-2 mb-3 pb-2 border-b border-slate-200 dark:border-slate-800">
              <Layers className="w-4 h-4 text-blue-700 dark:text-lime-400" />
              <h4 className="text-sm font-extrabold uppercase tracking-wider text-slate-900 dark:text-white">
                Specific Feature Capabilities
              </h4>
            </div>

            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 overflow-x-auto bg-white dark:bg-slate-850">
              <div
                className="divide-y divide-slate-100 dark:divide-slate-800"
                style={{ minWidth: comparedModules.length > 3 ? `${220 + comparedModules.length * 195}px` : undefined }}
              >
                {allFeatures.map((featureName, fIdx) => {
                  const presence = comparedModules.map(m => (m.keyFeatures || []).includes(featureName));
                  const isDiffering = presence.some(p => p !== presence[0]);

                  if (showOnlyDifferences && !isDiffering) {
                    return null;
                  }

                  return (
                    <div
                      key={fIdx}
                      className={`grid p-3 text-xs items-center gap-3 transition-colors ${
                        isDiffering ? 'bg-blue-50/30 dark:bg-blue-950/20 font-semibold' : ''
                      }`}
                      style={{ gridTemplateColumns: `200px repeat(${comparedModules.length}, minmax(180px, 1fr))` }}
                    >
                      <div className="text-slate-800 dark:text-slate-200 text-xs flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-slate-400" />
                        <span>{featureName}</span>
                      </div>

                      {comparedModules.map((module) => {
                        const hasFeature = (module.keyFeatures || []).includes(featureName);
                        return (
                          <div key={module.id}>
                            {hasFeature ? (
                              <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-lime-400 font-bold text-xs">
                                <Check className="w-4 h-4 stroke-[3]" />
                                <span className="sr-only">Included</span>
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-slate-400 dark:text-slate-600 text-xs">
                                <Minus className="w-4 h-4" />
                                <span className="sr-only">Not included</span>
                              </span>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

        </div>

        {/* Modal Footer Bar */}
        <div className="p-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-925 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="text-xs text-slate-500 dark:text-slate-400">
            Tip: All modules integrate natively with MsmeBooks Core. Add multiple modules to unlock up to <strong>40% bulk discount</strong>.
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                // Add all compared modules to package
                comparedModules.forEach(m => {
                  if (!selectedModuleIds.includes(m.id)) {
                    toggleModule(m.id);
                  }
                });
                setIsCompareModalOpen(false);
              }}
              className="px-5 py-2.5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold transition-colors shadow-xs flex items-center gap-1.5 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Add All Compared to Package</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
