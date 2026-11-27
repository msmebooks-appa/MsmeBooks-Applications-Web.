import React, { useState } from 'react';
import { useMsmeBooks } from '../context/MsmeBooksContext';
import { useLanguage } from '../context/LanguageContext';
import { getTierForCount } from '../utils/pricingEngine';
import {
  Calculator, TrendingDown, Sparkles, CheckCircle2,
  DollarSign, ArrowRight, ShieldAlert, Cpu, FileText
} from 'lucide-react';

export const SavingsCalculatorSection: React.FC = () => {
  const { bulkTiers, selectedCurrency, formatPrice, setIsCheckoutOpen, setIsBrochureOpen } = useMsmeBooks();
  const { t } = useLanguage();

  const [calcModules, setCalcModules] = useState<number>(5);
  const [calcUsers, setCalcUsers] = useState<number>(8);
  const [calcBranches, setCalcBranches] = useState<number>(3);
  const [calcPeriod, setCalcPeriod] = useState<'monthly' | 'annual'>('annual');

  // Baseline average pricing estimates for simulation
  const avgModulePriceNGN = 10000; // ~10k NGN/month average
  const avgUserPriceNGN = 2500;
  const avgBranchPriceNGN = 7500;
  const baseMonthlyNGN = 15000;

  const isAnnual = calcPeriod === 'annual';
  const multiplier = isAnnual ? 12 : 1;

  // Standalone competitor fragmented cost (buying 5 different tools separately with no bundle discounts)
  const standaloneCompetitorMonthly = (calcModules * 18000) + (calcUsers * 4000) + (calcBranches * 15000) + 25000;
  const standaloneCompetitorTotalNGN = standaloneCompetitorMonthly * multiplier;

  // Regular MsmeBooks price before bulk discounts
  const rawModulesCostNGN = calcModules * avgModulePriceNGN * multiplier;
  const rawUsersCostNGN = Math.max(0, calcUsers - 2) * avgUserPriceNGN * multiplier;
  const rawBranchesCostNGN = Math.max(0, calcBranches - 1) * avgBranchPriceNGN * multiplier;
  const rawBaseCostNGN = baseMonthlyNGN * multiplier;
  const regularTotalNGN = rawModulesCostNGN + rawUsersCostNGN + rawBranchesCostNGN + rawBaseCostNGN;

  // Tier bulk savings
  const tier = getTierForCount(calcModules, bulkTiers);
  const bulkPercent = tier.discountPercentage;
  const bulkSavingsNGN = (rawModulesCostNGN * bulkPercent) / 100;

  // Extra annual savings (20%)
  const annualSavingsNGN = isAnnual ? (regularTotalNGN * 0.20) : 0;
  const totalSavingsNGN = bulkSavingsNGN + annualSavingsNGN;

  const finalTotalNGN = Math.max(0, regularTotalNGN - totalSavingsNGN);

  // Overall savings compared to fragmented standalone software
  const totalVsCompetitorSavingsNGN = Math.max(0, standaloneCompetitorTotalNGN - finalTotalNGN);

  return (
    <section id="calculator" className="py-20 bg-slate-900 dark:bg-slate-950 text-white relative overflow-hidden transition-colors">
      {/* Visual background accents */}
      <div className="absolute top-0 right-1/4 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-1/4 w-96 h-96 bg-lime-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-14">
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-blue-800/80 dark:bg-blue-900/50 text-lime-300 border border-blue-600 dark:border-blue-700 text-xs font-bold mb-3">
            <Calculator className="w-3.5 h-3.5" />
            <span>{t('calculator.badge')}</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
            {t('calculator.title')}
          </h2>
          <p className="mt-3 text-base text-slate-300 dark:text-slate-300">
            {t('calculator.subtitle')}
          </p>
          <div className="mt-4 flex items-center justify-center gap-2 text-xs">
            <span className="px-3 py-1 rounded-full bg-slate-800 dark:bg-slate-900 text-slate-300 border border-slate-700 dark:border-slate-800 flex items-center gap-1.5 font-medium">
              <span>Prices converted in real-time to:</span>
              <span className="text-lime-400 font-bold font-mono flex items-center gap-1">
                <span>{selectedCurrency.flagEmoji}</span>
                <span>{selectedCurrency.code} ({selectedCurrency.symbol})</span>
              </span>
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          
          {/* Sliders Input Panel (Left) - Equal height & perfectly aligned with right box */}
          <div className="lg:col-span-6 bg-slate-800/80 dark:bg-slate-900/90 rounded-2xl p-6 sm:p-8 border border-slate-700 dark:border-slate-800 flex flex-col justify-between backdrop-blur-xs h-full space-y-6">
            
            {/* 1. Modules count */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-bold text-white">Number of Add-On Modules</span>
                <span className="text-base font-extrabold text-lime-400 bg-slate-900 dark:bg-slate-950 px-3 py-0.5 rounded-lg border border-slate-700 dark:border-slate-800 font-mono">
                  {calcModules} Modules ({bulkPercent}% Bulk Off)
                </span>
              </div>
              <input
                type="range"
                min="1"
                max="40"
                value={calcModules}
                onChange={(e) => setCalcModules(parseInt(e.target.value) || 1)}
                className="w-full accent-lime-400 h-2.5 bg-slate-700 dark:bg-slate-800 rounded-lg cursor-pointer"
              />
              <div className="flex justify-between text-[11px] text-slate-400 mt-1">
                <span>1 Module</span>
                <span>10 Modules</span>
                <span>25 Modules</span>
                <span>40 Modules</span>
              </div>
            </div>

            {/* 2. Users count */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-bold text-white">Staff Users & Operators</span>
                <span className="text-base font-extrabold text-white bg-slate-900 dark:bg-slate-950 px-3 py-0.5 rounded-lg border border-slate-700 dark:border-slate-800 font-mono">
                  {calcUsers} Users
                </span>
              </div>
              <input
                type="range"
                min="1"
                max="50"
                value={calcUsers}
                onChange={(e) => setCalcUsers(parseInt(e.target.value) || 1)}
                className="w-full accent-blue-500 h-2.5 bg-slate-700 dark:bg-slate-800 rounded-lg cursor-pointer"
              />
              <div className="flex justify-between text-[11px] text-slate-400 mt-1">
                <span>1</span>
                <span>15</span>
                <span>30</span>
                <span>50 Users</span>
              </div>
            </div>

            {/* 3. Branches count */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-bold text-white">Operating Store Branches</span>
                <span className="text-base font-extrabold text-white bg-slate-900 dark:bg-slate-950 px-3 py-0.5 rounded-lg border border-slate-700 dark:border-slate-800 font-mono">
                  {calcBranches} {calcBranches === 1 ? 'Branch' : 'Branches'}
                </span>
              </div>
              <input
                type="range"
                min="1"
                max="15"
                value={calcBranches}
                onChange={(e) => setCalcBranches(parseInt(e.target.value) || 1)}
                className="w-full accent-blue-500 h-2.5 bg-slate-700 dark:bg-slate-800 rounded-lg cursor-pointer"
              />
              <div className="flex justify-between text-[11px] text-slate-400 mt-1">
                <span>1</span>
                <span>5</span>
                <span>10</span>
                <span>15 Branches</span>
              </div>
            </div>

            {/* 4. Billing Period Toggle */}
            <div className="pt-4 border-t border-slate-700 dark:border-slate-800 flex items-center justify-between">
              <span className="text-sm font-bold text-slate-300">{t('calculator.billingCycleLabel')}</span>
              <div className="flex bg-slate-900 dark:bg-slate-950 p-1 rounded-xl border border-slate-700 dark:border-slate-800">
                <button
                  onClick={() => setCalcPeriod('monthly')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    calcPeriod === 'monthly' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {t('selectorBar.monthlyBilling')}
                </button>
                <button
                  onClick={() => setCalcPeriod('annual')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1 ${
                    calcPeriod === 'annual' ? 'bg-lime-400 text-slate-950 font-black' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <span>{t('selectorBar.annualBilling')}</span>
                  <span className="text-[10px] px-1 bg-slate-950 text-lime-300 rounded font-bold">
                    -20%
                  </span>
                </button>
              </div>
            </div>

          </div>

          {/* Results Display Panel (Right) - Equal height & perfectly aligned with left box */}
          <div className="lg:col-span-6 bg-gradient-to-b from-blue-950 to-slate-950 dark:from-slate-900 dark:to-slate-950 rounded-2xl p-6 sm:p-8 border border-blue-700/80 dark:border-slate-800 shadow-2xl relative h-full flex flex-col justify-between">
            
            {/* Big Lemon-Green Highlight Pill */}
            <div className="p-6 rounded-2xl bg-slate-900 dark:bg-slate-950 border border-lime-400/40 text-center mb-6 shadow-inner relative overflow-hidden">
              <div className="absolute top-0 right-0 transform translate-x-3 -translate-y-3 w-16 h-16 bg-lime-400/10 rounded-full blur-xl pointer-events-none" />
              
              <span className="block text-xs font-bold uppercase tracking-wider text-lime-400 mb-1">
                {t('calculator.estimatedSavings')}
              </span>

              {/* Lemon Green Highlight Number */}
              <div className="text-4xl sm:text-5xl font-black text-lime-400 font-mono tracking-tight my-2">
                {formatPrice(totalVsCompetitorSavingsNGN)}
              </div>

              <div className="text-xs text-slate-300">
                {t('calculator.annualBenefit')}
              </div>
            </div>

            {/* Breakdown List */}
            <div className="space-y-3.5 text-xs text-slate-300 mb-6">
              <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                <span>{t('calculator.fragmentedCost')}</span>
                <span className="font-mono text-slate-400 line-through">
                  {formatPrice(standaloneCompetitorTotalNGN)}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span>{t('calculator.msmeCost')}</span>
                <span className="font-mono text-white">
                  {formatPrice(regularTotalNGN)}
                </span>
              </div>

              <div className="flex items-center justify-between text-lime-300 font-semibold">
                <span className="flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-lime-400" />
                  <span>{t('bulkBanner.discountLabel')} ({bulkPercent}%)</span>
                </span>
                <span className="font-mono">
                  -{formatPrice(bulkSavingsNGN)}
                </span>
              </div>

              {isAnnual && (
                <div className="flex items-center justify-between text-lime-300 font-semibold">
                  <span className="flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-lime-400" />
                    <span>{t('bulkBanner.annualBonus')} (20%)</span>
                  </span>
                  <span className="font-mono">
                    -{formatPrice(annualSavingsNGN)}
                  </span>
                </div>
              )}

              <div className="pt-3 border-t border-slate-800 flex items-center justify-between">
                <span className="text-sm font-bold text-white">{t('selectorBar.totalPerPeriod')}</span>
                <span className="text-2xl font-extrabold text-blue-300 dark:text-lime-300 font-mono">
                  {formatPrice(finalTotalNGN)}
                  <span className="text-xs text-slate-400 font-normal ml-1">
                    /{isAnnual ? 'yr' : 'mo'}
                  </span>
                </span>
              </div>
            </div>

            {/* CTA */}
            <div className="space-y-2">
              <button
                onClick={() => {
                  const el = document.getElementById('marketplace');
                  if (el) el.scrollIntoView({ behavior: 'smooth' });
                }}
                className="w-full py-4 rounded-xl bg-lime-400 hover:bg-lime-300 text-slate-950 font-extrabold text-sm shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>{t('hero.exploreModules')}</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => setIsBrochureOpen(true)}
                className="w-full py-2.5 rounded-xl border border-slate-700 dark:border-slate-800 bg-slate-800/80 dark:bg-slate-900/80 hover:bg-slate-750 dark:hover:bg-slate-850 text-slate-200 font-bold text-xs transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <FileText className="w-3.5 h-3.5 text-lime-400" />
                <span>{t('nav.pdfBrochure')}</span>
              </button>
            </div>

          </div>

        </div>

      </div>
    </section>
  );
};
