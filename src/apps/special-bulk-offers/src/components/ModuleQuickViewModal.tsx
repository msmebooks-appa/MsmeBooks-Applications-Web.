import React, { useEffect } from 'react';
import { BusinessModule } from '../types';
import { useMsmeBooks } from '../context/MsmeBooksContext';
import { useLanguage } from '../context/LanguageContext';
import { ModuleIcon, isCustomLogoIcon } from './ModuleIcon';
import { isCoreModule } from '../utils/moduleTierHelper';
import { formatCurrency, convertFromNGN, getTierForCount, getPaidAddonCount, isPaidAddonModule } from '../utils/pricingEngine';
import { getModuleTechnicalRequirements } from '../utils/moduleTechnicalSpecs';
import { buildModuleDependencySubgraph } from '../utils/moduleDependencies';
import { getPrimaryModuleBenefit } from '../utils/moduleBenefits';
import { resolveSelectedTaxPlan, formatPerInvoiceRate } from '../data/taxComplianceModules';
import {
  X,
  ShoppingCart,
  Check,
  CheckCircle2,
  Wifi,
  WifiOff,
  MonitorSmartphone,
  GitBranch,
  Building2,
  PlugZap,
  ArrowUpRight,
  AlertCircle,
  MapPin,
  Coins,
  Sparkles,
  ShieldAlert,
  Zap,
} from 'lucide-react';

interface ModuleQuickViewModalProps {
  module: BusinessModule | null;
  onClose: () => void;
  onOpenFullDetails: (module: BusinessModule) => void;
}

export const ModuleQuickViewModal: React.FC<ModuleQuickViewModalProps> = ({
  module,
  onClose,
  onOpenFullDetails,
}) => {
  const { t } = useLanguage();
  const {
    modules,
    selectedModuleIds,
    toggleModule,
    billingCycle,
    setBillingCycle,
    selectedCurrency,
    bulkTiers,
    selectedTaxPlanByModule,
    setTaxPlanForModule,
    isQuickBuyMode,
    quickBuyModule,
  } = useMsmeBooks();

  useEffect(() => {
    if (!module) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [module, onClose]);

  if (!module) return null;

  const isSelected = selectedModuleIds.includes(module.id);
  const isCore = isCoreModule(module);
  const isOneTime = Boolean(module.isOneTime);
  const hasGatewayLogo = isCustomLogoIcon(module.iconName);

  const activePaidCount = getPaidAddonCount(modules.filter((m) => selectedModuleIds.includes(m.id)));
  const currentTier = getTierForCount(activePaidCount, bulkTiers);
  const projectedCount = isSelected
    ? activePaidCount
    : isPaidAddonModule(module)
      ? activePaidCount + 1
      : activePaidCount;
  const projectedTier = getTierForCount(projectedCount, bulkTiers);

  const effectiveDiscount =
    isOneTime || isCore
      ? 0
      : isSelected
        ? currentTier.discountPercentage
        : projectedTier.discountPercentage;

  const activeTaxPlan = resolveSelectedTaxPlan(module, selectedTaxPlanByModule);
  const taxPlans = module.taxCompliancePlans || [];
  const hasTaxPlans = !isCore && !isOneTime && taxPlans.length > 0 && Boolean(activeTaxPlan);
  const smeTaxPlans = taxPlans.filter((p) => p.segment === 'sme');
  const entTaxPlans = taxPlans.filter((p) => p.segment === 'enterprise');
  const activeTaxSegment = activeTaxPlan?.segment || 'sme';
  const visibleTaxPlans = activeTaxSegment === 'enterprise' ? entTaxPlans : smeTaxPlans;

  const rawRegularNGN = isOneTime
    ? module.regularPriceMonthly
    : activeTaxPlan
      ? (billingCycle === 'annual' ? activeTaxPlan.annualPriceNGN : activeTaxPlan.monthlyPriceNGN)
      : (billingCycle === 'annual' ? module.regularPriceAnnual : module.regularPriceMonthly);
  const convertedRegular = convertFromNGN(rawRegularNGN, selectedCurrency);
  const effectivePrice = convertedRegular * (1 - effectiveDiscount / 100);
  const savingsAmount = convertedRegular - effectivePrice;

  const primaryBenefit = getPrimaryModuleBenefit(module);
  const techReq = getModuleTechnicalRequirements(module);
  const dependencyGraph = buildModuleDependencySubgraph(module, modules, selectedModuleIds);

  const prerequisiteModules = dependencyGraph.directPrerequisiteIds
    .map((id) => modules.find((m) => m.id === id))
    .filter((m): m is BusinessModule => Boolean(m));

  const missingPaidCount = dependencyGraph.missingPaidPrerequisiteIds.length;

  const handleAddToCart = (e: React.MouseEvent<HTMLButtonElement>) => {
    toggleModule(module.id, { x: e.clientX, y: e.clientY });
    onClose();
  };

  const handleAddWithPrerequisites = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (!isSelected) {
      toggleModule(module.id, { x: e.clientX, y: e.clientY });
    }
    dependencyGraph.missingPaidPrerequisiteIds.forEach((depId) => {
      if (!selectedModuleIds.includes(depId)) {
        toggleModule(depId);
      }
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/65 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby={`quick-view-title-${module.id}`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-xl w-full shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden transition-colors">
        {/* Top Header */}
        <div className="px-6 pt-6 pb-5 border-b border-slate-100 dark:border-slate-800 flex items-start justify-between gap-4">
          <div className="flex items-start gap-3.5 min-w-0">
            {hasGatewayLogo ? (
              <div className="w-12 h-12 rounded-xl overflow-hidden flex items-center justify-center shrink-0">
                <ModuleIcon name={module.iconName} className="w-12 h-12" />
              </div>
            ) : (
              <div className="w-12 h-12 rounded-xl bg-blue-50 dark:bg-blue-950/70 text-blue-700 dark:text-lime-400 flex items-center justify-center shrink-0 border border-blue-100 dark:border-blue-900/70">
                <ModuleIcon name={module.iconName} className="w-6 h-6" />
              </div>
            )}

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 mb-1">
                <span className="font-semibold text-blue-700 dark:text-lime-400">
                  {isCore ? 'Core Plan Included' : isOneTime ? 'One-Time Integration' : 'Paid Add-On'}
                </span>
                {module.region && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="font-semibold text-slate-700 dark:text-slate-200">{module.region}</span>
                  </>
                )}
                <span aria-hidden="true">·</span>
                <span className="truncate">{module.category}</span>
                {module.industry && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="truncate">{module.industry}</span>
                  </>
                )}
              </div>

              <h3
                id={`quick-view-title-${module.id}`}
                className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white tracking-tight leading-snug"
              >
                {module.name}
              </h3>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close Quick View"
            className="p-2 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Condensed Content */}
        <div className="p-6 space-y-5 max-h-[75vh] overflow-y-auto">
          {/* Primary Benefit */}
          <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
            {primaryBenefit}
          </p>

          {/* Latest Feature / Security Update Note */}
          {module.latestUpdate && (
            <div
              className={`rounded-xl border p-3 text-xs space-y-1 ${
                module.latestUpdate.updateType === 'security'
                  ? 'bg-amber-50/70 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800/70'
                  : 'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800/70'
              }`}
            >
              <div className="flex items-center justify-between gap-2 font-bold">
                <span
                  className={`inline-flex items-center gap-1.5 ${
                    module.latestUpdate.updateType === 'security'
                      ? 'text-amber-900 dark:text-amber-300'
                      : 'text-emerald-800 dark:text-lime-300'
                  }`}
                >
                  {module.latestUpdate.updateType === 'security' ? (
                    <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
                  ) : (
                    <Sparkles className="w-3.5 h-3.5 shrink-0" />
                  )}
                  <span>
                    New Update ·{' '}
                    {module.latestUpdate.updateType === 'security'
                      ? 'Security Update'
                      : 'New Feature'}
                  </span>
                </span>
                <span className="font-mono tabular-nums text-[11px] text-slate-500 dark:text-slate-400">
                  {module.latestUpdate.releasedAt}
                </span>
              </div>
              <div className="font-semibold text-slate-900 dark:text-white">
                {module.latestUpdate.title}
              </div>
            </div>
          )}

          {/* Pricing Block */}
          <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700/80 p-4 space-y-3">
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
                Pricing Summary
              </span>

              {isOneTime ? (
                <span className="text-[11px] font-bold text-blue-700 dark:text-lime-400">
                  One-Off Integration Fee
                </span>
              ) : (
                <div className="inline-flex items-center p-0.5 rounded-lg bg-slate-200/80 dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
                  <button
                    type="button"
                    onClick={() => setBillingCycle('monthly')}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      billingCycle === 'monthly'
                        ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-2xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    Monthly
                  </button>
                  <button
                    type="button"
                    onClick={() => setBillingCycle('annual')}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      billingCycle === 'annual'
                        ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-2xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    Annual (-20%)
                  </button>
                </div>
              )}
            </div>

            {isCore ? (
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div className="flex items-baseline gap-2.5">
                  <span className="text-2xl font-black text-lime-600 dark:text-lime-400 font-mono tabular-nums">
                    {t('marketplace.bundledFreePrice')}
                  </span>
                  <span className="text-xs text-slate-400 line-through font-mono tabular-nums">
                    {formatCurrency(convertedRegular, selectedCurrency)}
                  </span>
                </div>
                <span className="text-xs font-semibold text-lime-700 dark:text-lime-400 flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                  <span>{t('marketplace.bundledInPlan')}</span>
                </span>
              </div>
            ) : isOneTime ? (
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <div className="flex items-baseline gap-2">
                    <span className="text-2xl font-extrabold text-blue-900 dark:text-white font-mono tabular-nums">
                      {formatCurrency(convertedRegular, selectedCurrency)}
                    </span>
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      one-time
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-1">
                    One-time ${(Math.round(rawRegularNGN / 1500)).toFixed(2)} USD integration setup fee (no recurring subscription).
                  </p>
                  {selectedCurrency.vatPercentage > 0 && (
                    <p className="text-[11px] font-mono font-semibold text-blue-700 dark:text-lime-400 mt-1">
                      Excl. {selectedCurrency.vatPercentage}% VAT: +{formatCurrency(Math.round((convertedRegular * selectedCurrency.vatPercentage) / 100 * 100) / 100, selectedCurrency)} · Total Incl. VAT: {formatCurrency(Math.round(convertedRegular * (1 + selectedCurrency.vatPercentage / 100) * 100) / 100, selectedCurrency)}
                    </p>
                  )}
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                {hasTaxPlans && activeTaxPlan && (
                  <div className="space-y-2 pb-2.5 border-b border-slate-200/80 dark:border-slate-700/80">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold text-slate-600 dark:text-slate-300">
                        Business Segment & Invoice Volume
                      </span>
                      <div className="inline-flex items-center p-0.5 rounded-lg bg-slate-200/80 dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
                        <button
                          type="button"
                          onClick={() => {
                            if (smeTaxPlans[0]) setTaxPlanForModule(module.id, smeTaxPlans[0].id);
                          }}
                          className={`px-2 py-0.5 rounded-md text-[10px] font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            activeTaxSegment === 'sme'
                              ? 'bg-blue-700 text-white'
                              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                          }`}
                        >
                          SME Business
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (entTaxPlans[0]) setTaxPlanForModule(module.id, entTaxPlans[0].id);
                          }}
                          className={`px-2 py-0.5 rounded-md text-[10px] font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            activeTaxSegment === 'enterprise'
                              ? 'bg-blue-700 text-white'
                              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                          }`}
                        >
                          Enterprise Bulk
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-1.5">
                      {visibleTaxPlans.map((plan) => {
                        const isPlanActive = activeTaxPlan.id === plan.id;
                        const planNGN = billingCycle === 'annual' ? plan.annualPriceNGN : plan.monthlyPriceNGN;
                        return (
                          <button
                            key={plan.id}
                            type="button"
                            onClick={() => setTaxPlanForModule(module.id, plan.id)}
                            className={`px-2 py-1.5 rounded-lg border text-left transition-all cursor-pointer ${
                              isPlanActive
                                ? 'bg-blue-50 dark:bg-blue-950/70 border-blue-600 dark:border-lime-400 text-blue-900 dark:text-white'
                                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-blue-300'
                            }`}
                          >
                            <div className="text-[11px] font-extrabold font-mono tabular-nums whitespace-nowrap">
                              {plan.shortVolumeLabel}
                            </div>
                            <div className="text-[10px] text-slate-500 dark:text-slate-400 font-mono tabular-nums truncate">
                              {formatCurrency(convertFromNGN(planNGN, selectedCurrency), selectedCurrency)}
                            </div>
                          </button>
                        );
                      })}
                    </div>

                    <div className="flex items-center justify-between text-[11px] text-slate-600 dark:text-slate-300">
                      <span>{activeTaxPlan.invoiceVolume}</span>
                      <span className="font-mono tabular-nums font-bold text-blue-700 dark:text-lime-400">
                        {formatPerInvoiceRate(activeTaxPlan, billingCycle, selectedCurrency, effectiveDiscount)}
                      </span>
                    </div>
                  </div>
                )}

                <div className="flex flex-wrap items-end justify-between gap-3">
                  <div>
                    <div className="flex items-baseline gap-2">
                      <span className="text-2xl font-extrabold text-blue-900 dark:text-white font-mono tabular-nums">
                        {formatCurrency(
                          effectiveDiscount > 0 ? effectivePrice : convertedRegular,
                          selectedCurrency
                        )}
                      </span>
                      {effectiveDiscount > 0 && (
                        <span className="text-xs text-slate-400 line-through font-mono tabular-nums">
                          {formatCurrency(convertedRegular, selectedCurrency)}
                        </span>
                      )}
                      <span className="text-xs text-slate-500 dark:text-slate-400">
                        {billingCycle === 'annual'
                          ? t('marketplace.perYear')
                          : t('marketplace.perMonth')}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-1">
                      {effectiveDiscount > 0
                        ? `${isSelected ? 'Active' : 'Projected'} ${effectiveDiscount}% bulk discount (${projectedTier.tierName})`
                        : hasTaxPlans && activeTaxPlan
                          ? `${activeTaxPlan.tierName} · Switch Monthly / Annual or bundle 2+ modules for extra savings`
                          : 'Bundle 2+ add-on modules to unlock 15%–40% bulk savings'}
                    </p>
                    {selectedCurrency.vatPercentage > 0 && (
                      <p className="text-[11px] font-mono font-semibold text-blue-700 dark:text-lime-400 mt-1">
                        Excl. {selectedCurrency.vatPercentage}% VAT: +{formatCurrency(Math.round((((effectiveDiscount > 0 ? effectivePrice : convertedRegular) * selectedCurrency.vatPercentage) / 100) * 100) / 100, selectedCurrency)} · Total Incl. VAT: {formatCurrency(Math.round((effectiveDiscount > 0 ? effectivePrice : convertedRegular) * (1 + selectedCurrency.vatPercentage / 100) * 100) / 100, selectedCurrency)}
                      </p>
                    )}
                  </div>

                  {effectiveDiscount > 0 && savingsAmount > 0 && (
                    <div className="text-right text-xs font-bold text-lime-700 dark:text-lime-400 font-mono tabular-nums">
                      Save {formatCurrency(savingsAmount, selectedCurrency)}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Compatibility & Requirements */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200">
              Compatibility & Readiness
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="flex items-start gap-2.5 p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60">
                <MonitorSmartphone className="w-4 h-4 text-blue-600 dark:text-lime-400 shrink-0 mt-0.5" />
                <div>
                  <div className="font-semibold text-slate-900 dark:text-white">
                    Supported Platforms
                  </div>
                  <div className="text-slate-600 dark:text-slate-300 mt-0.5 leading-snug">
                    {techReq.platformSupport.slice(0, 3).join(' · ')}
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-2.5 p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60">
                {techReq.offlineCapable ? (
                  <WifiOff className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                ) : (
                  <Wifi className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                )}
                <div>
                  <div className="font-semibold text-slate-900 dark:text-white">
                    {techReq.offlineCapable ? 'Offline Capable' : 'Cloud Synced'}
                  </div>
                  <div className="text-slate-600 dark:text-slate-300 mt-0.5 leading-snug">
                    {techReq.minBandwidth}
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-2.5 p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60">
                <Building2 className="w-4 h-4 text-blue-600 dark:text-lime-400 shrink-0 mt-0.5" />
                <div>
                  <div className="font-semibold text-slate-900 dark:text-white">
                    Deployment Scope
                  </div>
                  <div className="text-slate-600 dark:text-slate-300 mt-0.5 leading-snug">
                    {techReq.multiBranchReady ? 'Multi-branch & HQ ready' : 'Single-entity ready'}
                    {' · '}
                    {techReq.apiAccess ? 'API enabled' : 'Web & mobile native'}
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-2.5 p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60">
                <PlugZap className="w-4 h-4 text-blue-600 dark:text-lime-400 shrink-0 mt-0.5" />
                <div>
                  <div className="font-semibold text-slate-900 dark:text-white">
                    Hardware Support
                  </div>
                  <div className="text-slate-600 dark:text-slate-300 mt-0.5 leading-snug line-clamp-2">
                    {techReq.hardwareRequired}
                  </div>
                </div>
              </div>
            </div>

            {/* Supported Countries & Currencies (when defined) */}
            {Boolean(module.supportedCountries?.length || module.supportedCurrencies?.length) && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                {module.supportedCountries && module.supportedCountries.length > 0 && (
                  <div className="flex items-start gap-2.5 p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60">
                    <MapPin className="w-4 h-4 text-blue-600 dark:text-lime-400 shrink-0 mt-0.5" />
                    <div>
                      <div className="font-semibold text-slate-900 dark:text-white">
                        Countries Supported
                      </div>
                      <div className="text-slate-600 dark:text-slate-300 mt-0.5 leading-snug">
                        {module.supportedCountries.join(' · ')}
                      </div>
                    </div>
                  </div>
                )}

                {module.supportedCurrencies && module.supportedCurrencies.length > 0 && (
                  <div className="flex items-start gap-2.5 p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60">
                    <Coins className="w-4 h-4 text-blue-600 dark:text-lime-400 shrink-0 mt-0.5" />
                    <div>
                      <div className="font-semibold text-slate-900 dark:text-white">
                        Currencies Supported
                      </div>
                      <div className="text-slate-600 dark:text-slate-300 mt-0.5 leading-snug font-mono tabular-nums text-[11px]">
                        {module.supportedCurrencies.join(' · ')}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Module Dependencies / Compatibility Note */}
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-3.5 text-xs space-y-2 bg-slate-50/60 dark:bg-slate-800/40">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 font-semibold text-slate-900 dark:text-white">
                  <GitBranch className="w-3.5 h-3.5 text-blue-600 dark:text-lime-400" />
                  <span>Module Compatibility & Prerequisites</span>
                </div>
                {prerequisiteModules.length === 0 ? (
                  <span className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                    Standalone Ready
                  </span>
                ) : missingPaidCount === 0 ? (
                  <span className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                    All Prerequisites Met
                  </span>
                ) : (
                  <span className="text-[11px] font-semibold text-amber-700 dark:text-amber-400 flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" />
                    <span>{missingPaidCount} recommended</span>
                  </span>
                )}
              </div>

              {prerequisiteModules.length > 0 ? (
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-600 dark:text-slate-300">
                  {prerequisiteModules.map((dep) => {
                    const satisfied = isCoreModule(dep) || selectedModuleIds.includes(dep.id);
                    return (
                      <span key={dep.id} className="inline-flex items-center gap-1">
                        {satisfied ? (
                          <CheckCircle2 className="w-3 h-3 text-emerald-600 dark:text-emerald-400 shrink-0" />
                        ) : (
                          <AlertCircle className="w-3 h-3 text-amber-600 dark:text-amber-400 shrink-0" />
                        )}
                        <span className={satisfied ? '' : 'font-semibold text-slate-800 dark:text-slate-100'}>
                          {dep.name}
                        </span>
                      </span>
                    );
                  })}
                </div>
              ) : (
                <p className="text-[11px] text-slate-600 dark:text-slate-400">
                  Works immediately with your core MsmeBooks workspace without extra prerequisite add-ons.
                </p>
              )}
            </div>
          </div>

          {/* Top Highlighted Features (Compact 3-item summary) */}
          {module.keyFeatures.length > 0 && (
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-600 dark:text-slate-300 pt-1">
              {module.keyFeatures.slice(0, 3).map((feat, idx) => (
                <span key={idx} className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-lime-600 dark:text-lime-400 shrink-0" />
                  <span>{feat}</span>
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Direct Action Footer */}
        <div className="px-6 py-4 bg-slate-50 dark:bg-slate-950/70 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenFullDetails(module);
            }}
            className="py-2.5 px-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Full Specs & Graph</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
            {!isSelected && missingPaidCount > 0 && (
              <button
                type="button"
                onClick={handleAddWithPrerequisites}
                className="py-2.5 px-4 rounded-xl border border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950/60 hover:bg-blue-100 dark:hover:bg-blue-900/60 text-blue-800 dark:text-lime-300 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <ShoppingCart className="w-3.5 h-3.5" />
                <span>Add + Prerequisites ({missingPaidCount})</span>
              </button>
            )}

            <button
              type="button"
              onClick={(e) => {
                if (isQuickBuyMode) {
                  onClose();
                  quickBuyModule(module.id);
                  return;
                }
                handleAddToCart(e);
              }}
              className={`py-2.5 px-5 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-all active:scale-95 whitespace-nowrap shrink-0 cursor-pointer ${
                isQuickBuyMode
                  ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-sm shadow-emerald-600/20'
                  : isSelected
                  ? 'bg-lime-400 hover:bg-lime-500 text-slate-950 shadow-xs'
                  : 'bg-blue-700 hover:bg-blue-800 text-white shadow-sm shadow-blue-700/20'
              }`}
            >
              {isQuickBuyMode ? (
                <>
                  <Zap className="w-4 h-4 text-lime-300 fill-lime-300" />
                  <span>Quick Buy Now</span>
                </>
              ) : isSelected ? (
                <>
                  <Check className="w-4 h-4 text-slate-950 stroke-[3]" />
                  <span>Added to Cart (Click to Remove)</span>
                </>
              ) : (
                <>
                  <ShoppingCart className="w-4 h-4 text-white" />
                  <span>Add to Cart</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
