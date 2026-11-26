import React, { useMemo, useState } from 'react';
import { X, Wand2, Sparkles, CheckCircle2, ArrowRight, Clock, Layers } from 'lucide-react';
import { useMsmeBooks } from '../context/MsmeBooksContext';
import {
  getQuickStartRecommendation,
  QuickStartGoal,
  QuickStartIndustry,
  QuickStartTeamSize,
} from '../utils/industryRecommendations';
import { fireTierUnlockedConfetti } from '../utils/confettiRewards';
import { getTierForCount, getPaidAddonCount } from '../utils/pricingEngine';

const TEAM_SIZES: Array<{ id: QuickStartTeamSize; label: string; sub: string }> = [
  { id: 'solo', label: '1–5 Staff', sub: 'Micro / Solo' },
  { id: 'growing', label: '6–25 Staff', sub: 'Growing SME' },
  { id: 'midmarket', label: '26–100 Staff', sub: 'Multi-Branch' },
  { id: 'enterprise', label: '100+ Staff', sub: 'Enterprise Group' },
];

const INDUSTRIES: Array<{ id: QuickStartIndustry; label: string }> = [
  { id: 'retail_pos', label: 'Retail & Supermarket' },
  { id: 'wholesale_dist', label: 'Wholesale & Distribution' },
  { id: 'pharmacy_health', label: 'Pharmacy & Healthcare' },
  { id: 'hospitality_food', label: 'Restaurant & Hospitality' },
  { id: 'services_agency', label: 'Services & Agency' },
  { id: 'ecommerce_brand', label: 'E-Commerce Store' },
];

const GOALS: Array<{ id: QuickStartGoal; label: string }> = [
  { id: 'automate_tax_books', label: 'Automate Books & Tax Compliance' },
  { id: 'control_inventory', label: 'Stop Stockouts & Shrinkage' },
  { id: 'scale_sales_crm', label: 'Grow Sales Pipeline & Loyalty' },
  { id: 'hr_payroll_security', label: 'Streamline Payroll & Permissions' },
];

export const QuickStartWizardModal: React.FC = () => {
  const {
    isQuickStartOpen,
    setIsQuickStartOpen,
    modules,
    bulkTiers,
    selectMultipleModules,
    setPackageBuilder,
    formatPrice,
    billingCycle,
  } = useMsmeBooks();

  const [teamSize, setTeamSize] = useState<QuickStartTeamSize>('growing');
  const [industry, setIndustry] = useState<QuickStartIndustry>('retail_pos');
  const [goal, setGoal] = useState<QuickStartGoal>('automate_tax_books');
  const [applied, setApplied] = useState(false);

  const recommendation = useMemo(
    () => getQuickStartRecommendation(teamSize, industry, goal, modules),
    [teamSize, industry, goal, modules]
  );

  const recommendedModules = useMemo(
    () => modules.filter((m) => recommendation.recommendedModuleIds.includes(m.id)),
    [modules, recommendation.recommendedModuleIds]
  );

  const estimatedTier = useMemo(
    () => getTierForCount(getPaidAddonCount(recommendedModules), bulkTiers),
    [recommendedModules, bulkTiers]
  );

  const rawTotalNGN = useMemo(
    () =>
      recommendedModules.reduce((acc, mod) => {
        if (mod.isCore) return acc;
        return acc + (billingCycle === 'annual' ? mod.regularPriceAnnual : mod.regularPriceMonthly);
      }, 0),
    [recommendedModules, billingCycle]
  );

  if (!isQuickStartOpen) return null;

  const handleApplyStack = () => {
    selectMultipleModules(recommendation.recommendedModuleIds);
    setPackageBuilder((prev) => ({
      ...prev,
      ...recommendation.recommendedScale,
    }));
    fireTierUnlockedConfetti();
    setApplied(true);
    setTimeout(() => {
      setApplied(false);
      setIsQuickStartOpen(false);
      document.getElementById('package-builder')?.scrollIntoView({ behavior: 'smooth' });
    }, 900);
  };

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-sm animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="quickstart-wizard-title"
    >
      <div className="relative w-full max-w-3xl rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-slate-900 text-white border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center shadow-sm">
              <Wand2 className="w-5 h-5 text-lime-300" />
            </div>
            <div>
              <h3 id="quickstart-wizard-title" className="text-base font-black tracking-tight">
                Quick Start Stack Launcher
              </h3>
              <p className="text-xs text-slate-300">
                3 rapid inputs to auto-configure your optimal MsmeBooks ERP bundle
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setIsQuickStartOpen(false)}
            aria-label="Close quick start wizard"
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Configurator */}
          <div className="lg:col-span-7 space-y-5">
            <div>
              <p className="text-xs font-black uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                1. Team Size & Scale
              </p>
              <div className="grid grid-cols-2 gap-2">
                {TEAM_SIZES.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setTeamSize(item.id)}
                    className={`p-3 rounded-xl border text-left transition-all ${
                      teamSize === item.id
                        ? 'border-blue-600 bg-blue-50 dark:bg-blue-950/50 text-blue-900 dark:text-blue-100 ring-1 ring-blue-600'
                        : 'border-slate-200 dark:border-slate-700 hover:border-blue-400 text-slate-700 dark:text-slate-200'
                    }`}
                  >
                    <div className="text-xs font-black">{item.label}</div>
                    <div className="text-[11px] opacity-75">{item.sub}</div>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="text-xs font-black uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                2. Primary Industry
              </p>
              <div className="grid grid-cols-2 gap-2">
                {INDUSTRIES.map((ind) => (
                  <button
                    key={ind.id}
                    type="button"
                    onClick={() => setIndustry(ind.id)}
                    className={`px-3 py-2.5 rounded-xl border text-left text-xs font-bold transition-all ${
                      industry === ind.id
                        ? 'border-blue-600 bg-blue-600 text-white shadow-sm'
                        : 'border-slate-200 dark:border-slate-700 hover:border-blue-400 text-slate-700 dark:text-slate-200'
                    }`}
                  >
                    {ind.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="text-xs font-black uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                3. Top Operational Priority
              </p>
              <div className="space-y-2">
                {GOALS.map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => setGoal(g.id)}
                    className={`w-full px-3.5 py-2.5 rounded-xl border text-left text-xs font-bold flex items-center justify-between transition-all ${
                      goal === g.id
                        ? 'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-900 dark:text-emerald-100'
                        : 'border-slate-200 dark:border-slate-700 hover:border-emerald-400 text-slate-700 dark:text-slate-200'
                    }`}
                  >
                    <span>{g.label}</span>
                    {goal === g.id && <CheckCircle2 className="w-4 h-4 text-emerald-600" />}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right Live Preview */}
          <div className="lg:col-span-5 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 p-5 flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-lime-100 dark:bg-lime-950/60 text-lime-800 dark:text-lime-300 text-[11px] font-black">
                <Sparkles className="w-3.5 h-3.5" />
                {estimatedTier.discountPercentage}% Bulk Discount Unlocked
              </div>
              <div>
                <h4 className="text-base font-black text-slate-900 dark:text-white">
                  {recommendation.planName}
                </h4>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                  {recommendation.summary}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
                  <div className="text-[10px] text-slate-500 flex items-center gap-1">
                    <Clock className="w-3 h-3 text-blue-500" /> Weekly Saved
                  </div>
                  <div className="font-black text-slate-900 dark:text-white mt-0.5">
                    ~{recommendation.estimatedHoursSavedWeekly} hrs/wk
                  </div>
                </div>
                <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
                  <div className="text-[10px] text-slate-500 flex items-center gap-1">
                    <Layers className="w-3 h-3 text-emerald-500" /> Footprint
                  </div>
                  <div className="font-black text-slate-900 dark:text-white mt-0.5">
                    {recommendation.recommendedScale.users}U / {recommendation.recommendedScale.branches}B
                  </div>
                </div>
              </div>

              <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
                {recommendedModules.map((mod) => (
                  <div
                    key={mod.id}
                    className="flex items-center justify-between text-xs px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200/70 dark:border-slate-700/70"
                  >
                    <span className="font-bold text-slate-800 dark:text-slate-100 truncate pr-2">
                      {mod.name}
                    </span>
                    <span className="text-[11px] font-bold text-slate-500 shrink-0">
                      {mod.isCore
                        ? 'Core'
                        : formatPrice(
                            billingCycle === 'annual'
                              ? mod.regularPriceAnnual
                              : mod.regularPriceMonthly
                          )}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-3 border-t border-slate-200 dark:border-slate-700 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-500 dark:text-slate-400 font-semibold">
                  Add-on Subtotal (before {estimatedTier.discountPercentage}% off)
                </span>
                <span className="font-black text-slate-900 dark:text-white tabular-nums">
                  {formatPrice(rawTotalNGN)}
                </span>
              </div>
              <button
                type="button"
                onClick={handleApplyStack}
                className="w-full py-3 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-black flex items-center justify-center gap-2 shadow-md transition-all"
              >
                {applied ? (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    Applied! Opening Builder...
                  </>
                ) : (
                  <>
                    Apply {recommendedModules.length}-Module Stack to Builder
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
