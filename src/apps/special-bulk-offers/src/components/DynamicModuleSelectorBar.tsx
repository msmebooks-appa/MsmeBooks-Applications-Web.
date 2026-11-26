import React from 'react';
import { useMsmeBooks } from '../context/MsmeBooksContext';
import { useLanguage } from '../context/LanguageContext';
import { calculateModulesCart, formatCurrency } from '../utils/pricingEngine';
import {
  ShoppingBag, Sparkles, ArrowRight, Trash2, CheckCircle2,
  Calendar, ShieldCheck, Tag, FileText
} from 'lucide-react';

export const DynamicModuleSelectorBar: React.FC = () => {
  const { t } = useLanguage();
  const {
    modules,
    selectedModuleIds,
    clearSelectedModules,
    billingCycle,
    setBillingCycle,
    bulkTiers,
    selectedCurrency,
    setIsCheckoutOpen,
    setIsBrochureOpen,
    activeCoupon,
    tierHighlightActive,
    selectedTaxJurisdiction
  } = useMsmeBooks();

  const selectedModules = modules.filter(m => selectedModuleIds.includes(m.id));
  const couponDiscount = activeCoupon?.discountPercentage || 0;

  const calculation = calculateModulesCart(
    selectedModules,
    billingCycle,
    bulkTiers,
    selectedCurrency,
    couponDiscount,
    selectedTaxJurisdiction.vatPercentage
  );

  if (selectedModuleIds.length === 0) {
    return (
      <div className="bg-slate-100 dark:bg-slate-900 border-y border-slate-200 dark:border-slate-800 py-3.5 px-4 text-center">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-600 dark:text-slate-300">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-4 h-4 text-blue-700 dark:text-lime-400" />
            <span className="font-semibold text-slate-800 dark:text-white">{t('selectorBar.noModulesSelected')}</span>
            <span>{t('selectorBar.clickToAdd')}</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-blue-700 dark:text-lime-400 font-medium hidden md:inline">
              {t('selectorBar.bundleTip')}
            </span>
            <button
              onClick={() => setIsBrochureOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 font-bold text-xs cursor-pointer shadow-2xs"
            >
              <FileText className="w-3.5 h-3.5 text-blue-700 dark:text-lime-400" />
              <span>{t('selectorBar.previewBrochure')}</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="sticky top-18 z-30 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-y border-blue-200 dark:border-slate-800 shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5">
        <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
          
          {/* Left: Module Counter + Billing Toggle + Tier pill */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 bg-blue-50 dark:bg-blue-950/60 text-blue-950 dark:text-blue-200 px-3 py-1.5 rounded-xl border border-blue-200 dark:border-blue-800">
              <ShoppingBag className="w-4 h-4 text-blue-700 dark:text-lime-400" />
              <span className="font-extrabold text-sm text-blue-900 dark:text-white">
                {calculation.moduleCount} {calculation.moduleCount === 1 ? 'Module' : 'Modules'} Selected
              </span>
              {calculation.freeModuleCount > 0 && (
                <span className="text-[11px] font-semibold text-blue-700 dark:text-blue-300 hidden sm:inline">
                  ({calculation.paidModuleCount} paid · {calculation.freeModuleCount} free)
                </span>
              )}
            </div>

            {/* Discount Badge with celebration micro-animation */}
            {calculation.discountPercentage > 0 && (
              <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold border transition-all ${
                tierHighlightActive
                  ? 'bg-lime-300 dark:bg-lime-900 text-slate-950 dark:text-lime-100 border-lime-400 animate-tier-glow scale-105 shadow-md shadow-lime-400/30'
                  : 'bg-lime-100 dark:bg-lime-950/60 text-lime-900 dark:text-lime-300 border-lime-300 dark:border-lime-700'
              }`}>
                <Sparkles className={`w-3.5 h-3.5 ${tierHighlightActive ? 'text-slate-950 dark:text-lime-300 animate-spin' : 'text-lime-700 dark:text-lime-400'}`} />
                <span>{calculation.discountPercentage}% Bulk Savings Active</span>
              </div>
            )}

            {/* Billing Toggle */}
            <div className="flex items-center bg-slate-100 dark:bg-slate-800 p-0.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold">
              <button
                onClick={() => setBillingCycle('monthly')}
                className={`px-2.5 py-1 rounded-md transition-all cursor-pointer ${
                  billingCycle === 'monthly'
                    ? 'bg-white dark:bg-slate-900 text-blue-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {t('selectorBar.monthlyBilling')}
              </button>
              <button
                onClick={() => setBillingCycle('annual')}
                className={`px-2.5 py-1 rounded-md transition-all cursor-pointer flex items-center gap-1 ${
                  billingCycle === 'annual'
                    ? 'bg-blue-700 text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <span>{t('selectorBar.annualBilling')}</span>
              </button>
            </div>

            {/* Clear All */}
            <button
              onClick={clearSelectedModules}
              className="text-xs text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 flex items-center gap-1 hover:underline cursor-pointer"
              title="Clear selected modules"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>{t('selectorBar.clearSelection')}</span>
            </button>
          </div>

          {/* Right: Live Numbers Display & Continue CTA */}
          <div className="flex flex-wrap items-center justify-between lg:justify-end gap-x-5 gap-y-2">
            
            {/* Regular Price */}
            <div className="text-left sm:text-right">
              <span className="block text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                {t('modals.checkout.subtotal')} (Excl. VAT)
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400 line-through font-mono font-medium">
                {formatCurrency(calculation.regularPrice, selectedCurrency)}
              </span>
            </div>

            {/* You Save */}
            {calculation.savings > 0 && (
              <div className="text-left sm:text-right">
                <span className="block text-[10px] uppercase font-bold text-lime-700 dark:text-lime-400 tracking-wider">
                  {t('calculator.estimatedSavings')}
                </span>
                <span className="text-sm font-extrabold text-lime-600 dark:text-lime-400 font-mono">
                  -{formatCurrency(calculation.savings, selectedCurrency)}
                </span>
              </div>
            )}

            {/* Exclusive VAT across paid modules */}
            {calculation.taxAmount > 0 && (
              <div className="text-left sm:text-right">
                <span className="block text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400 tracking-wider">
                  Excl. VAT ({calculation.vatPercentage}%)
                </span>
                <span className="text-xs font-bold text-slate-700 dark:text-slate-200 font-mono tabular-nums">
                  +{formatCurrency(calculation.taxAmount, selectedCurrency)}
                </span>
              </div>
            )}

            {/* Final Special Price (Incl. Exclusive VAT) */}
            <div className="text-left sm:text-right pl-2 sm:border-l sm:border-slate-200 dark:sm:border-slate-700">
              <span className="block text-[10px] uppercase font-extrabold text-blue-900 dark:text-blue-300 tracking-wider">
                {t('selectorBar.totalPerPeriod')} {calculation.vatPercentage > 0 ? '(Incl. VAT)' : '(Excl. VAT)'}
              </span>
              <span className="text-xl font-extrabold text-blue-800 dark:text-lime-400 font-mono tracking-tight tabular-nums">
                {formatCurrency(calculation.finalPrice, selectedCurrency)}
                <span className="text-xs font-normal text-slate-500 dark:text-slate-400 ml-1">
                  /{billingCycle === 'annual' ? 'year' : 'mo'}
                </span>
              </span>
            </div>

            {/* AI Bundle Optimizer Quick Jump */}
            <button
              type="button"
              onClick={() => {
                const el = document.getElementById('ai-bundle-assistant');
                if (el) {
                  el.scrollIntoView({ behavior: 'smooth', block: 'center' });
                }
              }}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl border border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950/70 hover:bg-blue-100 dark:hover:bg-blue-900/70 text-blue-800 dark:text-lime-300 font-bold text-xs shadow-2xs transition-all cursor-pointer shrink-0 whitespace-nowrap"
              title="Open AI Bundle Optimizer to calculate your compatibility upgrade path"
            >
              <Sparkles className="w-3.5 h-3.5 text-blue-700 dark:text-lime-400" />
              <span>AI Bundle Optimizer</span>
            </button>

            {/* PDF Brochure Trigger */}
            <button
              onClick={() => setIsBrochureOpen(true)}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-bold text-xs shadow-2xs transition-all cursor-pointer shrink-0"
              title="Download official PDF brochure for your finance or management board"
            >
              <FileText className="w-4 h-4 text-blue-700 dark:text-lime-400" />
              <span>{t('nav.pdfBrochure')}</span>
            </button>

            {/* Checkout CTA */}
            <button
              onClick={() => setIsCheckoutOpen(true)}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-lime-400 hover:bg-lime-300 text-slate-950 font-extrabold text-sm shadow-md shadow-lime-400/20 hover:shadow-lime-400/30 transition-all transform hover:-translate-y-0.5 cursor-pointer shrink-0"
            >
              <span>{t('selectorBar.proceedCheckout')}</span>
              <ArrowRight className="w-4 h-4" />
            </button>

          </div>

        </div>
      </div>
    </div>
  );
};
