import React, { useState } from 'react';
import { MsmeIcon } from '@brand';
import { 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  ArrowUpRight, 
  ArrowDownLeft, 
  CheckCircle2, 
  Landmark, 
  CreditCard, 
  FileText, 
  Calendar, 
  AlertCircle, 
  Search, 
  Filter, 
  Download, 
  ShieldCheck, 
  BarChart3, 
  Sparkles,
  RefreshCw
} from 'lucide-react';
import { CurrencyCode } from '../types';
import { CURRENCIES } from '../data/currencies';

import { useCurrency } from '../context/CurrencyContext';
import { useLanguage } from '../context/LanguageContext';

interface ProductDashboardShowcaseProps {
  selectedCurrency?: CurrencyCode;
  onOpenGetStarted: () => void;
}

export const ProductDashboardShowcase: React.FC<ProductDashboardShowcaseProps> = ({
  onOpenGetStarted,
}) => {
  const { currencyConfig } = useCurrency();
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState<'overview' | 'reconciliation' | 'invoices' | 'tax'>('overview');
  const [timeframe, setTimeframe] = useState<'this-month' | 'this-quarter' | 'fy2025'>('this-month');

  const curr = currencyConfig;

  // Helper to format with currency rate
  const fmt = (baseUSD: number) => {
    const val = baseUSD * curr.rateAgainstUSD;
    return curr.format(Math.round(val));
  };

  return (
    <section 
      id="dashboard-showcase"
      className="py-16 lg:py-24 bg-[#f8fafc] dark:bg-[#070e1b] border-b border-slate-200 dark:border-slate-800 relative overflow-hidden transition-colors duration-200"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Headline */}
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#0866FF]/5 dark:bg-blue-950/60 border border-[#0866FF]/15 dark:border-blue-800 text-[#0866FF] dark:text-blue-300 text-xs font-bold mb-4 uppercase tracking-wider">
            <BarChart3 className="w-3.5 h-3.5 text-[#84cc16]" />
            <span>{t('dashboard.badge')}</span>
          </div>

          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#0b1528] dark:text-white tracking-tight leading-tight mb-5 font-display">
            {t('dashboard.heading')}
          </h2>

          <p className="text-base sm:text-lg text-slate-600 dark:text-slate-400 leading-relaxed">
            {t('dashboard.subtitle')}
          </p>
        </div>

        {/* Dashboard Frame Container */}
        <div className="relative rounded-3xl bg-white dark:bg-[#0a1322] border border-slate-200/90 dark:border-slate-800 shadow-2xl overflow-hidden">
          
          {/* Top App Header Bar */}
          <div className="bg-[#0866FF] dark:bg-[#0b1830] text-white px-5 py-4 flex flex-wrap items-center justify-between gap-4 border-b border-white/10 dark:border-slate-800">
            <div className="flex items-center gap-3">
              <MsmeIcon className="w-9 h-9 rounded-xl shadow-xs" />
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-white">Adeleke FMCG Enterprises Ltd</span>
                  <span className="text-[10px] bg-[#84cc16]/20 text-[#84cc16] border border-[#84cc16]/40 px-2 py-0.5 rounded-full font-bold">
                    HQ Consolidated
                  </span>
                  <span className="text-[10px] bg-white/10 text-slate-200 border border-white/20 px-2 py-0.5 rounded-full font-mono flex items-center gap-1">
                    <span>{curr.flag}</span>
                    <span>{curr.code}</span>
                  </span>
                </div>
                <div className="text-xs text-slate-300">
                  Branches: Victoria Island • Ikeja • Lekki Outlet
                </div>
              </div>
            </div>

            {/* Timeframe selector */}
            <div className="flex items-center gap-2 bg-white/10 dark:bg-slate-800/80 p-1 rounded-xl border border-white/10 dark:border-slate-700 text-xs">
              <button
                type="button"
                onClick={() => setTimeframe('this-month')}
                className={`px-3 py-1.5 rounded-lg font-semibold transition-colors ${timeframe === 'this-month' ? 'bg-white text-[#0866FF]' : 'text-slate-200 hover:text-white'}`}
              >
                This Month
              </button>
              <button
                type="button"
                onClick={() => setTimeframe('this-quarter')}
                className={`px-3 py-1.5 rounded-lg font-semibold transition-colors ${timeframe === 'this-quarter' ? 'bg-white text-[#0866FF]' : 'text-slate-200 hover:text-white'}`}
              >
                Q3 2025
              </button>
              <button
                type="button"
                onClick={() => setTimeframe('fy2025')}
                className={`px-3 py-1.5 rounded-lg font-semibold transition-colors ${timeframe === 'fy2025' ? 'bg-white text-[#0866FF]' : 'text-slate-200 hover:text-white'}`}
              >
                FY2025 Full Year
              </button>
            </div>
          </div>

          {/* Sub Navigation Bar inside Dashboard */}
          <div className="bg-slate-100/80 dark:bg-[#070e1b] px-4 sm:px-5 py-2.5 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto max-w-full pb-0.5 sm:pb-0">
              <button
                type="button"
                onClick={() => setActiveTab('overview')}
                className={`px-3 py-1.5 rounded-lg font-bold transition-all whitespace-nowrap shrink-0 ${
                  activeTab === 'overview'
                    ? 'bg-white dark:bg-[#0866FF] text-[#0866FF] dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Overview & P&L
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('reconciliation')}
                className={`px-3 py-1.5 rounded-lg font-bold transition-all whitespace-nowrap shrink-0 ${
                  activeTab === 'reconciliation'
                    ? 'bg-white dark:bg-[#0866FF] text-[#0866FF] dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Bank Reconciliation (98.6%)
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('invoices')}
                className={`px-3 py-1.5 rounded-lg font-bold transition-all whitespace-nowrap shrink-0 ${
                  activeTab === 'invoices'
                    ? 'bg-white dark:bg-[#0866FF] text-[#0866FF] dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Outstanding Invoices
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('tax')}
                className={`px-3 py-1.5 rounded-lg font-bold transition-all whitespace-nowrap shrink-0 ${
                  activeTab === 'tax'
                    ? 'bg-white dark:bg-[#0866FF] text-[#0866FF] dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Tax & Year-End Close (86%)
              </button>
            </div>

            <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
              <span className="inline-block w-2 h-2 rounded-full bg-[#84cc16]" />
              <span>45 bank feeds synchronized</span>
            </div>
          </div>

          {/* Dashboard Body Area */}
          <div className="p-6 space-y-6">
            
            {/* Primary KPI Metric Cards (Revenue, Expenses, Profit & Loss, Cash flow, Bank balances) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              
              {/* 1. Revenue */}
              <div className="p-4 rounded-2xl bg-white dark:bg-[#0b1424] border border-slate-200/80 dark:border-slate-800 shadow-2xs hover:border-blue-200 dark:hover:border-slate-700 transition-colors">
                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-1 font-semibold">
                  <span>Gross Revenue</span>
                  <div className="w-6 h-6 rounded-md bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </div>
                </div>
                <div className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white font-display">
                  {fmt(38500)}
                </div>
                <div className="text-[11px] font-bold text-emerald-700 dark:text-emerald-400 mt-1 flex items-center gap-1">
                  <TrendingUp className="w-3 h-3" /> +18.4% vs last month
                </div>
              </div>

              {/* 2. Expenses */}
              <div className="p-4 rounded-2xl bg-white dark:bg-[#0b1424] border border-slate-200/80 dark:border-slate-800 shadow-2xs hover:border-blue-200 dark:hover:border-slate-700 transition-colors">
                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-1 font-semibold">
                  <span>Operating Expenses</span>
                  <div className="w-6 h-6 rounded-md bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 flex items-center justify-center">
                    <ArrowDownLeft className="w-3.5 h-3.5" />
                  </div>
                </div>
                <div className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white font-display">
                  {fmt(19200)}
                </div>
                <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400 mt-1">
                  Cost of goods & branch utilities
                </div>
              </div>

              {/* 3. Net Profit & Loss */}
              <div className="p-4 rounded-2xl bg-gradient-to-br from-[#0866FF] to-[#0652CC] text-white shadow-md">
                <div className="flex items-center justify-between text-xs text-slate-200 mb-1 font-semibold">
                  <span>Net Profit (P&L)</span>
                  <div className="w-6 h-6 rounded-md bg-white/20 text-[#84cc16] flex items-center justify-center font-bold text-xs">
                    %
                  </div>
                </div>
                <div className="text-xl sm:text-2xl font-extrabold text-[#84cc16] font-display">
                  {fmt(19300)}
                </div>
                <div className="text-[11px] font-bold text-slate-200 mt-1">
                  Net Margin: 50.1% (Healthy)
                </div>
              </div>

              {/* 4. Bank Balances */}
              <div className="p-4 rounded-2xl bg-white dark:bg-[#0b1424] border border-slate-200/80 dark:border-slate-800 shadow-2xs hover:border-blue-200 dark:hover:border-slate-700 transition-colors">
                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-1 font-semibold">
                  <span>Liquid Bank Balances</span>
                  <div className="w-6 h-6 rounded-md bg-blue-50 dark:bg-blue-950/60 text-[#0866FF] dark:text-blue-300 flex items-center justify-center">
                    <Landmark className="w-3.5 h-3.5" />
                  </div>
                </div>
                <div className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white font-display">
                  {fmt(27450)}
                </div>
                <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mt-1">
                  Across 3 commercial accounts
                </div>
              </div>

              {/* 5. Year-End Closing Progress */}
              <div className="p-4 rounded-2xl bg-white dark:bg-[#0b1424] border border-slate-200/80 dark:border-slate-800 shadow-2xs hover:border-blue-200 dark:hover:border-slate-700 transition-colors">
                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-1 font-semibold">
                  <span>Year-End Close</span>
                  <div className="w-6 h-6 rounded-md bg-[#84cc16]/20 text-[#3f6212] dark:text-[#84cc16] flex items-center justify-center font-bold text-[10px]">
                    FY
                  </div>
                </div>
                <div className="text-xl sm:text-2xl font-extrabold text-[#0866FF] dark:text-[#84cc16] font-display">
                  86% Complete
                </div>
                <div className="w-full bg-slate-100 dark:bg-slate-800 h-1.5 rounded-full mt-2 overflow-hidden">
                  <div className="bg-[#84cc16] h-full w-[86%]" />
                </div>
              </div>

            </div>

            {/* Middle Section: Visual Charts & Cash Flow Breakdown */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              
              {/* Chart simulation: Monthly Cash Flow vs Expenses */}
              <div className="lg:col-span-8 rounded-2xl bg-slate-50/70 dark:bg-[#0c1628] p-5 border border-slate-200/80 dark:border-slate-800">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white">Cash Flow & Sales Trajectory</h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400">Weekly sales receipts vs operational outflows</p>
                  </div>
                  <div className="flex items-center gap-4 text-xs font-semibold">
                    <div className="flex items-center gap-1.5">
                      <span className="w-3 h-3 rounded-sm bg-[#0866FF] dark:bg-blue-500" />
                      <span className="dark:text-slate-300">Revenue</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="w-3 h-3 rounded-sm bg-[#84cc16]" />
                      <span className="dark:text-slate-300">Net Cash Surplus</span>
                    </div>
                  </div>
                </div>

                {/* SVG Visual Bars */}
                <div className="h-44 w-full flex items-end justify-between gap-3 pt-6 pb-2 px-2">
                  {[
                    { label: 'Week 1', rev: 60, exp: 30 },
                    { label: 'Week 2', rev: 80, exp: 40 },
                    { label: 'Week 3', rev: 72, exp: 35 },
                    { label: 'Week 4', rev: 95, exp: 45 },
                    { label: 'Week 5', rev: 88, exp: 38 },
                    { label: 'Week 6', rev: 100, exp: 48 },
                  ].map((bar, i) => (
                    <div key={i} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
                      <div className="w-full max-w-[40px] flex items-end gap-1 h-full justify-center">
                        <div 
                          className="w-1/2 bg-[#0866FF] dark:bg-blue-600 rounded-t-sm transition-all duration-500 hover:opacity-85" 
                          style={{ height: `${bar.rev}%` }}
                          title={`Gross: ${bar.rev}%`}
                        />
                        <div 
                          className="w-1/2 bg-[#84cc16] rounded-t-sm transition-all duration-500 hover:opacity-85" 
                          style={{ height: `${bar.exp}%` }}
                          title={`Net Surplus: ${bar.exp}%`}
                        />
                      </div>
                      <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">{bar.label}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Status & Compliance Quick Box */}
              <div className="lg:col-span-4 rounded-2xl bg-slate-50/70 dark:bg-[#0c1628] p-5 border border-slate-200/80 dark:border-slate-800 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white">Tax & Compliance Status</h4>
                    <span className="text-xs font-bold text-emerald-800 dark:text-emerald-300 bg-emerald-100 dark:bg-emerald-950/80 px-2 py-0.5 rounded-full">
                      94% Ready
                    </span>
                  </div>

                  <div className="space-y-3 text-xs">
                    <div className="flex items-center justify-between pb-2 border-b border-slate-200/80 dark:border-slate-800">
                      <span className="text-slate-600 dark:text-slate-400">VAT Reconciliation</span>
                      <span className="font-bold text-[#0866FF] dark:text-[#84cc16]">Ready for Filing</span>
                    </div>
                    <div className="flex items-center justify-between pb-2 border-b border-slate-200/80 dark:border-slate-800">
                      <span className="text-slate-600 dark:text-slate-400">WHT Credit Certificates</span>
                      <span className="font-bold text-slate-800 dark:text-slate-200">14 / 15 Matched</span>
                    </div>
                    <div className="flex items-center justify-between pb-2 border-b border-slate-200/80 dark:border-slate-800">
                      <span className="text-slate-600 dark:text-slate-400">State PAYE Employee Tax</span>
                      <span className="font-bold text-emerald-700 dark:text-emerald-400">Remittance Generated</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-600 dark:text-slate-400">Bank Reconciliation</span>
                      <span className="font-bold text-[#0866FF] dark:text-[#84cc16]">98.6% (18 Pending)</span>
                    </div>
                  </div>
                </div>

                <div className="pt-4 mt-4 border-t border-slate-200 dark:border-slate-800">
                  <a
                    href="/get-started"
                    className="w-full py-2.5 rounded-xl bg-[#0866FF] dark:bg-[#84cc16] text-white dark:text-[#0b1528] text-xs font-bold hover:bg-[#0652CC] dark:hover:bg-[#9ae620] transition-colors inline-flex items-center justify-center"
                  >
                    View Statutory Tax Binder
                  </a>
                </div>
              </div>

            </div>

            {/* Bottom Floating Notification Cards */}
            <div className="pt-2">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-400 mb-3">
                Live System Notifications & Audit Milestones:
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {/* Notification 1 */}
                <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200/80 dark:border-emerald-800/60 flex items-center gap-3 shadow-2xs">
                  <div className="w-8 h-8 rounded-lg bg-emerald-600 text-white flex items-center justify-center font-bold text-xs shrink-0">
                    ✓
                  </div>
                  <div>
                    <div className="text-xs font-bold text-emerald-950 dark:text-emerald-200">
                      Bank reconciliation completed
                    </div>
                    <div className="text-[10px] text-emerald-800 dark:text-emerald-400 font-medium">
                      All 3 commercial accounts balanced
                    </div>
                  </div>
                </div>

                {/* Notification 2 */}
                <div className="p-3 rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200/80 dark:border-blue-800/60 flex items-center gap-3 shadow-2xs">
                  <div className="w-8 h-8 rounded-lg bg-[#0866FF] dark:bg-blue-600 text-white flex items-center justify-center font-bold text-xs shrink-0">
                    ✓
                  </div>
                  <div>
                    <div className="text-xs font-bold text-[#0866FF] dark:text-blue-200">
                      42 transactions matched
                    </div>
                    <div className="text-[10px] text-slate-600 dark:text-slate-400 font-medium">
                      POS Batch synced via API feed
                    </div>
                  </div>
                </div>

                {/* Notification 3 */}
                <div className="p-3 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200/80 dark:border-indigo-800/60 flex items-center gap-3 shadow-2xs">
                  <div className="w-8 h-8 rounded-lg bg-indigo-700 text-white flex items-center justify-center font-bold text-xs shrink-0">
                    ✓
                  </div>
                  <div>
                    <div className="text-xs font-bold text-indigo-950 dark:text-indigo-200">
                      Year-end accounts 86% complete
                    </div>
                    <div className="text-[10px] text-indigo-800 dark:text-indigo-400 font-medium">
                      Adjusting journal entries confirmed
                    </div>
                  </div>
                </div>

                {/* Notification 4 */}
                <div className="p-3 rounded-xl bg-lime-50 dark:bg-lime-950/40 border border-lime-200/80 dark:border-lime-800/60 flex items-center gap-3 shadow-2xs">
                  <div className="w-8 h-8 rounded-lg bg-[#84cc16] text-[#0866FF] flex items-center justify-center font-bold text-xs shrink-0">
                    ✓
                  </div>
                  <div>
                    <div className="text-xs font-bold text-lime-950 dark:text-lime-200">
                      Tax reconciliation ready for review
                    </div>
                    <div className="text-[10px] text-lime-800 dark:text-lime-400 font-medium">
                      FIRS / KRA schedules generated
                    </div>
                  </div>
                </div>
              </div>
            </div>

          </div>

          {/* Bottom Bar: Action Strip */}
          <div className="bg-slate-50 dark:bg-[#070e1b] px-6 py-4 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="text-xs text-slate-600 dark:text-slate-400">
              <strong className="text-slate-900 dark:text-white">Live Interactive Preview:</strong> Real accounting data synchronized across web and mobile.
            </div>
            <a
              href="/get-started"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0866FF] dark:bg-[#84cc16] hover:bg-[#0652CC] dark:hover:bg-[#9ae620] text-white dark:text-[#0b1528] text-xs font-bold shadow-sm transition-all"
            >
              <span>Explore Complete Dashboard</span>
              <ArrowUpRight className="w-4 h-4 text-[#84cc16] dark:text-[#0b1528]" />
            </a>
          </div>

        </div>

      </div>
    </section>
  );
};
