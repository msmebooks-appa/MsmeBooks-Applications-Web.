import React, { useState } from 'react';
import { 
  BookOpen, 
  Landmark, 
  FileCheck2, 
  CalendarCheck, 
  CheckCircle2, 
  ArrowRight, 
  TrendingUp, 
  ShieldCheck, 
  AlertTriangle, 
  Receipt, 
  FileText, 
  Layers, 
  ArrowUpRight,
  Sparkles,
  Percent,
  Clock,
  ChevronRight
} from 'lucide-react';
import { useCurrency } from '../context/CurrencyContext';
import { useLanguage } from '../context/LanguageContext';

interface SolutionPillarsProps {
  selectedCurrency?: string;
  onOpenGetStarted: (context?: string) => void;
  onOpenConsultation: () => void;
}

export const SolutionPillars: React.FC<SolutionPillarsProps> = ({
  onOpenGetStarted,
  onOpenConsultation,
}) => {
  const { formatFromNGN, symbol } = useCurrency();
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState<'bookkeeping' | 'reconciliation' | 'tax' | 'year-end'>('bookkeeping');
  const [suggestionAccepted, setSuggestionAccepted] = useState(false);

  return (
    <section 
      id="solution-pillars-section"
      className="py-16 lg:py-24 bg-white dark:bg-[#060c18] border-b border-slate-200/80 dark:border-slate-800 relative transition-colors duration-200"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#0f2b5c]/5 dark:bg-blue-950/60 border border-[#0f2b5c]/15 dark:border-blue-800 text-[#0f2b5c] dark:text-blue-300 text-xs font-bold mb-4 uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5 text-[#84cc16]" />
            <span>{t('solutions.badge')}</span>
          </div>

          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#0b1528] dark:text-white tracking-tight leading-tight mb-5 font-display">
            {t('solutions.heading')}
          </h2>

          <p className="text-base sm:text-lg text-slate-600 dark:text-slate-400 leading-relaxed">
            {t('solutions.subtitle')}
          </p>
        </div>

        {/* Pillar Selector Buttons */}
        <div className="flex overflow-x-auto pb-4 sm:pb-0 sm:justify-center gap-2 sm:gap-3 mb-12 no-scrollbar">
          <button
            type="button"
            onClick={() => setActiveTab('bookkeeping')}
            className={`flex items-center gap-2.5 px-5 py-3 rounded-2xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all duration-200 border ${
              activeTab === 'bookkeeping'
                ? 'bg-[#0f2b5c] dark:bg-blue-600 text-white border-[#0f2b5c] dark:border-blue-500 shadow-lg shadow-[#0f2b5c]/20'
                : 'bg-slate-50 dark:bg-[#0b1424] text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#101d36] border-slate-200 dark:border-slate-800'
            }`}
          >
            <BookOpen className={`w-4 h-4 ${activeTab === 'bookkeeping' ? 'text-[#84cc16]' : 'text-slate-500 dark:text-slate-400'}`} />
            <span>1. {t('nav.bookkeeping', 'Bookkeeping & Accountancy')}</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('year-end')}
            className={`flex items-center gap-2.5 px-5 py-3 rounded-2xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all duration-200 border ${
              activeTab === 'year-end'
                ? 'bg-[#0f2b5c] dark:bg-blue-600 text-white border-[#0f2b5c] dark:border-blue-500 shadow-lg shadow-[#0f2b5c]/20'
                : 'bg-slate-50 dark:bg-[#0b1424] text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#101d36] border-slate-200 dark:border-slate-800'
            }`}
          >
            <CalendarCheck className={`w-4 h-4 ${activeTab === 'year-end' ? 'text-[#84cc16]' : 'text-slate-500 dark:text-slate-400'}`} />
            <span>2. {t('nav.yearEnd', 'Year-End Accounts Closure')}</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('tax')}
            className={`flex items-center gap-2.5 px-5 py-3 rounded-2xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all duration-200 border ${
              activeTab === 'tax'
                ? 'bg-[#0f2b5c] dark:bg-blue-600 text-white border-[#0f2b5c] dark:border-blue-500 shadow-lg shadow-[#0f2b5c]/20'
                : 'bg-slate-50 dark:bg-[#0b1424] text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#101d36] border-slate-200 dark:border-slate-800'
            }`}
          >
            <FileCheck2 className={`w-4 h-4 ${activeTab === 'tax' ? 'text-[#84cc16]' : 'text-slate-500 dark:text-slate-400'}`} />
            <span>3. {t('nav.taxCompliance', 'Tax & Compliance')}</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('reconciliation')}
            className={`flex items-center gap-2.5 px-5 py-3 rounded-2xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all duration-200 border ${
              activeTab === 'reconciliation'
                ? 'bg-[#0f2b5c] dark:bg-blue-600 text-white border-[#0f2b5c] dark:border-blue-500 shadow-lg shadow-[#0f2b5c]/20'
                : 'bg-slate-50 dark:bg-[#0b1424] text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#101d36] border-slate-200 dark:border-slate-800'
            }`}
          >
            <Landmark className={`w-4 h-4 ${activeTab === 'reconciliation' ? 'text-[#84cc16]' : 'text-slate-500 dark:text-slate-400'}`} />
            <span>4. {t('nav.bankRecon', 'Bank Reconciliation')}</span>
          </button>
        </div>

        {/* Active Pillar Card Container */}
        <div className="relative">

          {/* ================= PILLAR 1: BOOKKEEPING & ACCOUNTANCY ================= */}
          {activeTab === 'bookkeeping' && (
            <div 
              id="solution-bookkeeping"
              className="rounded-3xl bg-slate-50/70 dark:bg-[#08101e] border border-slate-200/90 dark:border-slate-800 p-6 sm:p-10 shadow-sm animate-in fade-in duration-200"
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                
                {/* Left side: Copy & Feature List */}
                <div className="lg:col-span-6 space-y-6">
                  <div className="w-12 h-12 rounded-2xl bg-[#0f2b5c] dark:bg-blue-950/80 text-white flex items-center justify-center shadow-md">
                    <BookOpen className="w-6 h-6 text-[#84cc16]" />
                  </div>

                  <h3 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white font-display">
                    Bookkeeping & Accountancy
                  </h3>

                  <p className="text-slate-600 dark:text-slate-400 text-sm sm:text-base leading-relaxed">
                    Help businesses maintain accurate and organized financial records with automated double-entry ledger logic. 
                    Capture sales, track expenses, manage payables, and generate financial reports without complex jargon.
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                    {[
                      'Income and expense tracking',
                      'Sales and purchase records',
                      'General ledger',
                      'Accounts receivable',
                      'Accounts payable',
                      'Financial reports',
                      'Expense categorization',
                      'Digital transaction records',
                      'Accountant collaboration',
                    ].map((feature, i) => (
                      <div key={i} className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-200">
                        <CheckCircle2 className="w-4 h-4 text-[#84cc16] shrink-0" />
                        <span>{feature}</span>
                      </div>
                    ))}
                  </div>

                  <div className="pt-4">
                    <button
                      type="button"
                      id="pillar-bookkeeping-cta"
                      onClick={() => onOpenGetStarted('Bookkeeping')}
                      className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#0f2b5c] dark:bg-[#84cc16] hover:bg-[#153e85] dark:hover:bg-[#9ae620] text-white dark:text-[#0b1528] text-sm font-bold shadow-md shadow-[#0f2b5c]/20 hover:shadow-lg transition-all"
                    >
                      <span>Manage Your Books</span>
                      <ArrowRight className="w-4 h-4 text-[#84cc16] dark:text-[#0b1528]" />
                    </button>
                  </div>
                </div>

                {/* Right side: Mock Bookkeeping & General Ledger Dashboard Preview */}
                <div className="lg:col-span-6">
                  <div className="rounded-2xl bg-white dark:bg-[#0b1424] border border-slate-200/90 dark:border-slate-800 shadow-xl overflow-hidden">
                    {/* Header bar */}
                    <div className="bg-[#0f2b5c] dark:bg-[#0d1a33] text-white p-4 flex items-center justify-between border-b border-transparent dark:border-slate-800">
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-[#84cc16]" />
                        <span className="text-xs font-bold uppercase tracking-wider">General Ledger • FY2025</span>
                      </div>
                      <span className="text-xs bg-white/10 dark:bg-white/5 px-2.5 py-1 rounded-md text-slate-200 dark:text-slate-300 font-mono">
                        Balanced: {formatFromNGN(64820000)}
                      </span>
                    </div>

                    {/* Ledger entries mock */}
                    <div className="p-4 sm:p-5 space-y-3 text-xs">
                      <div className="flex items-center justify-between pb-2 border-b border-slate-150 dark:border-slate-800 font-bold text-slate-500 dark:text-slate-400">
                        <span>Account Title / Voucher</span>
                        <div className="flex gap-6">
                          <span>Debit ({symbol.trim()})</span>
                          <span>Credit ({symbol.trim()})</span>
                        </div>
                      </div>

                      <div className="flex items-center justify-between py-1.5 border-b border-slate-100 dark:border-slate-800/60">
                        <div>
                          <div className="font-bold text-slate-800 dark:text-slate-200">Sales Revenue — Ikeja Branch POS</div>
                          <span className="text-[10px] text-slate-400">Account 4001 • Ref #POS-8821</span>
                        </div>
                        <div className="flex gap-8 font-mono">
                          <span className="text-slate-300 dark:text-slate-600">—</span>
                          <span className="font-bold text-emerald-700 dark:text-emerald-400">{formatFromNGN(4250000)}</span>
                        </div>
                      </div>

                      <div className="flex items-center justify-between py-1.5 border-b border-slate-100 dark:border-slate-800/60">
                        <div>
                          <div className="font-bold text-slate-800 dark:text-slate-200">Bank Account — Zenith Commercial</div>
                          <span className="text-[10px] text-slate-400">Account 1010 • Ref #BNK-9901</span>
                        </div>
                        <div className="flex gap-8 font-mono">
                          <span className="font-bold text-[#0f2b5c] dark:text-[#84cc16]">{formatFromNGN(4250000)}</span>
                          <span className="text-slate-300 dark:text-slate-600">—</span>
                        </div>
                      </div>

                      <div className="flex items-center justify-between py-1.5 border-b border-slate-100 dark:border-slate-800/60">
                        <div>
                          <div className="font-bold text-slate-800 dark:text-slate-200">Cost of Goods Sold — Packaging</div>
                          <span className="text-[10px] text-slate-400">Account 5002 • Ref #PUR-3410</span>
                        </div>
                        <div className="flex gap-8 font-mono">
                          <span className="font-bold text-[#0f2b5c] dark:text-[#84cc16]">{formatFromNGN(680000)}</span>
                          <span className="text-slate-300 dark:text-slate-600">—</span>
                        </div>
                      </div>

                      <div className="flex items-center justify-between py-1.5">
                        <div>
                          <div className="font-bold text-slate-800 dark:text-slate-200">Accounts Payable — Golden Mills Ltd</div>
                          <span className="text-[10px] text-slate-400">Account 2001 • Ref #VND-102</span>
                        </div>
                        <div className="flex gap-8 font-mono">
                          <span className="text-slate-300 dark:text-slate-600">—</span>
                          <span className="font-bold text-emerald-700 dark:text-emerald-400">{formatFromNGN(680000)}</span>
                        </div>
                      </div>

                      {/* Quick trial balance pill */}
                      <div className="mt-4 p-3 bg-blue-50/70 dark:bg-blue-950/40 border border-blue-100 dark:border-blue-900/60 rounded-xl flex items-center justify-between text-xs">
                        <div className="flex items-center gap-2">
                          <CheckCircle2 className="w-4 h-4 text-[#84cc16]" />
                          <span className="font-semibold text-slate-800 dark:text-slate-200">Trial Balance is 100% in equilibrium</span>
                        </div>
                        <span className="font-bold text-[#0f2b5c] dark:text-[#84cc16]">Ready to Report</span>
                      </div>
                    </div>
                  </div>
                </div>

              </div>
            </div>
          )}

          {/* ================= PILLAR 2: YEAR-END ACCOUNTS CLOSURE ================= */}
          {activeTab === 'year-end' && (
            <div 
              id="solution-year-end"
              className="rounded-3xl bg-slate-50/70 dark:bg-[#08101e] border border-slate-200/90 dark:border-slate-800 p-6 sm:p-10 shadow-sm animate-in fade-in duration-200"
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                
                {/* Left side: Copy & 5-Step Visual Workflow */}
                <div className="lg:col-span-6 space-y-6">
                  <div className="w-12 h-12 rounded-2xl bg-[#0f2b5c] dark:bg-blue-950/80 text-white flex items-center justify-center shadow-md">
                    <CalendarCheck className="w-6 h-6 text-[#84cc16]" />
                  </div>

                  <h3 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white font-display">
                    Year-End Accounts Closure
                  </h3>

                  <p className="text-slate-600 dark:text-slate-400 text-sm sm:text-base leading-relaxed">
                    Make year-end financial closing faster and stress-free. Eliminate December panics with a 
                    structured, step-by-step closing pipeline that prepares audit-ready records in minutes.
                  </p>

                  {/* Explicit Visual Workflow from prompt */}
                  <div className="p-4 rounded-2xl bg-white dark:bg-[#0b1424] border border-slate-200/80 dark:border-slate-800 shadow-2xs">
                    <div className="text-xs font-bold uppercase tracking-wider text-[#0f2b5c] dark:text-[#84cc16] mb-3 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-[#84cc16]" />
                      <span>5-Step Year-End Closing Workflow</span>
                    </div>

                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-1.5 text-[11px] font-bold text-slate-700 dark:text-slate-300">
                      <div className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800/80 text-center flex-1">
                        1. Review Transactions
                      </div>
                      <span className="text-slate-300 dark:text-slate-600 hidden sm:inline">→</span>
                      <div className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800/80 text-center flex-1">
                        2. Reconcile Accounts
                      </div>
                      <span className="text-slate-300 dark:text-slate-600 hidden sm:inline">→</span>
                      <div className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800/80 text-center flex-1">
                        3. Adjust Entries
                      </div>
                      <span className="text-slate-300 dark:text-slate-600 hidden sm:inline">→</span>
                      <div className="p-2 rounded-lg bg-blue-100/70 dark:bg-blue-950/80 text-[#0f2b5c] dark:text-blue-300 text-center flex-1">
                        4. Generate Reports
                      </div>
                      <span className="text-slate-300 dark:text-slate-600 hidden sm:inline">→</span>
                      <div className="p-2 rounded-lg bg-[#84cc16]/20 text-[#3f6212] dark:text-[#84cc16] text-center flex-1 border border-[#84cc16]/40">
                        5. Close Financial Year
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                    {[
                      'Year-end checklist',
                      'Account review',
                      'Closing adjustments',
                      'Financial statement preparation',
                      'Outstanding transaction identification',
                      'Audit-ready records',
                      'Year-end reporting',
                    ].map((feature, i) => (
                      <div key={i} className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-200">
                        <CheckCircle2 className="w-4 h-4 text-[#84cc16] shrink-0" />
                        <span>{feature}</span>
                      </div>
                    ))}
                  </div>

                  <div className="pt-4">
                    <button
                      type="button"
                      id="pillar-year-end-cta"
                      onClick={() => onOpenGetStarted('Year-End Accounts')}
                      className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#0f2b5c] dark:bg-[#84cc16] hover:bg-[#153e85] dark:hover:bg-[#9ae620] text-white dark:text-[#0b1528] text-sm font-bold shadow-md shadow-[#0f2b5c]/20 hover:shadow-lg transition-all"
                    >
                      <span>Close Your Accounts</span>
                      <ArrowRight className="w-4 h-4 text-[#84cc16] dark:text-[#0b1528]" />
                    </button>
                  </div>
                </div>

                {/* Right side: Year-End Accounts Closure Dashboard Preview */}
                <div className="lg:col-span-6">
                  <div className="rounded-2xl bg-white dark:bg-[#0b1424] border border-slate-200/90 dark:border-slate-800 shadow-xl p-5 space-y-4">
                    <div className="flex items-center justify-between pb-3 border-b border-slate-150 dark:border-slate-800">
                      <div>
                        <h4 className="text-sm font-bold text-slate-900 dark:text-white">FY2024–2025 Closing Pipeline</h4>
                        <span className="text-xs text-slate-500 dark:text-slate-400">Period: 01 Jan 2024 — 31 Dec 2024</span>
                      </div>
                      <span className="text-xs font-bold px-3 py-1 rounded-full bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                        86% Completed
                      </span>
                    </div>

                    {/* Interactive Checklist Items */}
                    <div className="space-y-2.5 text-xs">
                      <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#08101e] border border-slate-200 dark:border-slate-800 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <CheckCircle2 className="w-4 h-4 text-[#84cc16]" />
                          <div>
                            <span className="font-bold text-slate-800 dark:text-slate-200">1. Bank & Cash Reconciled</span>
                            <span className="text-[10px] text-slate-400 block">4 bank accounts + 2 POS floats certified</span>
                          </div>
                        </div>
                        <span className="text-[10px] font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded">Completed</span>
                      </div>

                      <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#08101e] border border-slate-200 dark:border-slate-800 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <CheckCircle2 className="w-4 h-4 text-[#84cc16]" />
                          <div>
                            <span className="font-bold text-slate-800 dark:text-slate-200">2. Trade Receivables & Bad Debt Provision</span>
                            <span className="text-[10px] text-slate-400 block">{formatFromNGN(4200000, { compact: true })} debtors aged, {formatFromNGN(150000, { compact: true })} bad debt reserve posted</span>
                          </div>
                        </div>
                        <span className="text-[10px] font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded">Completed</span>
                      </div>

                      <div className="p-3 rounded-xl bg-blue-50/50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900/60 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <Clock className="w-4 h-4 text-[#1e40af] dark:text-blue-400" />
                          <div>
                            <span className="font-bold text-[#0f2b5c] dark:text-blue-300">3. Fixed Asset Depreciation & Accruals</span>
                            <span className="text-[10px] text-slate-500 dark:text-slate-400 block">Generator & vehicle depreciation schedules calculated</span>
                          </div>
                        </div>
                        <span className="text-[10px] font-bold text-[#0f2b5c] dark:text-white bg-white dark:bg-slate-800 px-2 py-0.5 rounded border border-blue-200 dark:border-slate-700">
                          In Review
                        </span>
                      </div>

                      <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#08101e] border border-slate-200 dark:border-slate-800 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-4 h-4 rounded-full border-2 border-slate-300 dark:border-slate-600" />
                          <div>
                            <span className="font-bold text-slate-600 dark:text-slate-400">4. Final Lock Period & Audit Binder Export</span>
                            <span className="text-[10px] text-slate-400 block">Generate IFRS for SMEs Balance Sheet & P&L</span>
                          </div>
                        </div>
                        <span className="text-[10px] font-bold text-slate-400">Step 5</span>
                      </div>
                    </div>

                    <div className="p-3 bg-gradient-to-r from-[#0f2b5c] to-[#1e40af] text-white rounded-xl flex items-center justify-between text-xs">
                      <div>
                        <div className="font-bold">External Auditor Package</div>
                        <div className="text-[10px] text-slate-200">Trial Balance, Schedules, and Vouchers in one zip</div>
                      </div>
                      <span className="px-2.5 py-1 bg-[#84cc16] text-[#0f2b5c] font-bold rounded-lg text-[11px]">
                        Export Binder
                      </span>
                    </div>
                  </div>
                </div>

              </div>
            </div>
          )}

          {/* ================= PILLAR 3: TAX & COMPLIANCE RECONCILIATION ================= */}
          {activeTab === 'tax' && (
            <div 
              id="solution-tax"
              className="rounded-3xl bg-slate-50/70 dark:bg-[#08101e] border border-slate-200/90 dark:border-slate-800 p-6 sm:p-10 shadow-sm animate-in fade-in duration-200"
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                
                {/* Left side: Copy & Feature List */}
                <div className="lg:col-span-6 space-y-6">
                  <div className="w-12 h-12 rounded-2xl bg-[#0f2b5c] dark:bg-blue-950/80 text-white flex items-center justify-center shadow-md">
                    <FileCheck2 className="w-6 h-6 text-[#84cc16]" />
                  </div>

                  <h3 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white font-display">
                    Tax & Compliance Reconciliation
                  </h3>

                  <p className="text-slate-600 dark:text-slate-400 text-sm sm:text-base leading-relaxed">
                    Help businesses prepare accurate financial information for tax and statutory compliance requirements. 
                    Avoid penalties with pre-calculated schedules aligned with African tax authorities.
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                    {[
                      'Tax transaction review',
                      'Tax reconciliation',
                      'Compliance tracking',
                      'Financial records organization',
                      'Tax-ready reports',
                      'Exception identification',
                      'Documentation management',
                      'Accountant / tax consultant collaboration',
                    ].map((feature, i) => (
                      <div key={i} className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-200">
                        <CheckCircle2 className="w-4 h-4 text-[#84cc16] shrink-0" />
                        <span>{feature}</span>
                      </div>
                    ))}
                  </div>

                  <div className="pt-4">
                    <button
                      type="button"
                      id="pillar-tax-cta"
                      onClick={() => onOpenGetStarted('Tax & Compliance')}
                      className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#0f2b5c] dark:bg-[#84cc16] hover:bg-[#153e85] dark:hover:bg-[#9ae620] text-white dark:text-[#0b1528] text-sm font-bold shadow-md shadow-[#0f2b5c]/20 hover:shadow-lg transition-all"
                    >
                      <span>Stay Compliant</span>
                      <ArrowRight className="w-4 h-4 text-[#84cc16] dark:text-[#0b1528]" />
                    </button>
                  </div>
                </div>

                {/* Right side: Visual Compliance Dashboard with Compliance Status: 94% (Required) */}
                <div className="lg:col-span-6">
                  <div 
                    id="visual-compliance-dashboard"
                    className="rounded-2xl bg-white dark:bg-[#0b1424] border border-slate-200/90 dark:border-slate-800 shadow-xl p-5 space-y-4"
                  >
                    {/* Compliance Status Gauge Banner */}
                    <div className="p-4 rounded-2xl bg-gradient-to-br from-emerald-50 to-lime-50 dark:from-emerald-950/40 dark:to-lime-950/30 border border-emerald-200/80 dark:border-emerald-800/60 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-xl bg-[#84cc16] text-[#0f2b5c] flex items-center justify-center font-extrabold text-xl shadow-xs">
                          94%
                        </div>
                        <div>
                          <div className="text-xs font-bold uppercase tracking-wider text-emerald-900 dark:text-emerald-300">
                            Overall Compliance Readiness
                          </div>
                          <div className="text-base font-extrabold text-[#0f2b5c] dark:text-white">
                            Compliance Status: 94%
                          </div>
                        </div>
                      </div>
                      <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-emerald-600 text-white flex items-center gap-1">
                        <ShieldCheck className="w-3.5 h-3.5" /> High Readiness
                      </span>
                    </div>

                    {/* Statutory Tax Registers */}
                    <div className="space-y-2.5 text-xs">
                      {/* VAT Breakdown */}
                      <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center justify-between">
                        <div>
                          <div className="font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                            <span className="w-2 h-2 rounded-full bg-[#84cc16]" />
                            <span>Value Added Tax (VAT 7.5%)</span>
                          </div>
                          <span className="text-[10px] text-slate-500 dark:text-slate-400 font-mono">
                            Input VAT: {formatFromNGN(420000)} | Output VAT: {formatFromNGN(1280000)}
                          </span>
                        </div>
                        <div className="text-right">
                          <div className="font-bold text-[#0f2b5c] dark:text-[#84cc16] font-mono">Net: {formatFromNGN(860000)}</div>
                          <span className="text-[10px] text-emerald-700 dark:text-emerald-400 font-semibold">100% Reconciled</span>
                        </div>
                      </div>

                      {/* Withholding Tax (WHT) */}
                      <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center justify-between">
                        <div>
                          <div className="font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                            <span className="w-2 h-2 rounded-full bg-[#84cc16]" />
                            <span>Withholding Tax (WHT Credit Notes)</span>
                          </div>
                          <span className="text-[10px] text-slate-500 dark:text-slate-400">14 certificates matched • 1 pending from corporate client</span>
                        </div>
                        <div className="text-right">
                          <div className="font-bold text-slate-800 dark:text-slate-200 font-mono">{formatFromNGN(620000)}</div>
                          <span className="text-[10px] text-amber-700 dark:text-amber-400 font-semibold">93% Matched</span>
                        </div>
                      </div>

                      {/* State PAYE */}
                      <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center justify-between">
                        <div>
                          <div className="font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                            <span className="w-2 h-2 rounded-full bg-[#84cc16]" />
                            <span>State Revenue PAYE Payroll</span>
                          </div>
                          <span className="text-[10px] text-slate-500 dark:text-slate-400">18 Employees payroll schedule verified</span>
                        </div>
                        <div className="text-right">
                          <div className="font-bold text-slate-800 dark:text-slate-200 font-mono">{formatFromNGN(340500)}</div>
                          <span className="text-[10px] text-emerald-700 dark:text-emerald-400 font-semibold">Ready to Remit</span>
                        </div>
                      </div>
                    </div>

                    {/* Regional tax authorities badge */}
                    <div className="pt-2 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 border-t border-slate-150 dark:border-slate-800">
                      <span>Certified format templates:</span>
                      <div className="flex gap-2 font-bold text-slate-700 dark:text-slate-300">
                        <span className="bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded">FIRS (Nigeria)</span>
                        <span className="bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded">KRA eTIMS (Kenya)</span>
                        <span className="bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded">GRA (Ghana)</span>
                      </div>
                    </div>
                  </div>
                </div>

              </div>
            </div>
          )}

          {/* ================= PILLAR 4: BANK RECONCILIATION ================= */}
          {activeTab === 'reconciliation' && (
            <div 
              id="solution-reconciliation"
              className="rounded-3xl bg-slate-50/70 dark:bg-[#08101e] border border-slate-200/90 dark:border-slate-800 p-6 sm:p-10 shadow-sm animate-in fade-in duration-200"
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                
                {/* Left side: Headline & Features */}
                <div className="lg:col-span-6 space-y-6">
                  <div className="w-12 h-12 rounded-2xl bg-[#0f2b5c] dark:bg-blue-950/80 text-white flex items-center justify-center shadow-md">
                    <Landmark className="w-6 h-6 text-[#84cc16]" />
                  </div>

                  <div className="text-xs font-bold uppercase tracking-wider text-[#0f2b5c] dark:text-[#84cc16]">
                    Automated Bank Feed Matching
                  </div>

                  <h3 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#0b1528] dark:text-white font-display">
                    “Know exactly where your money went.”
                  </h3>

                  <p className="text-slate-600 dark:text-slate-400 text-sm sm:text-base leading-relaxed">
                    Show how MsmeBooks simplifies matching business transactions with bank records. 
                    Connect direct bank feeds or drag and drop PDF/CSV bank statements. 
                    Our reconciliation algorithms match 98.6% of entries automatically.
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                    {[
                      'Bank transaction matching',
                      'Automated reconciliation workflows',
                      'Duplicate transaction detection',
                      'Unmatched transaction alerts',
                      'Reconciliation history',
                      'Exception management',
                      'Financial accuracy monitoring',
                    ].map((feature, i) => (
                      <div key={i} className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-200">
                        <CheckCircle2 className="w-4 h-4 text-[#84cc16] shrink-0" />
                        <span>{feature}</span>
                      </div>
                    ))}
                  </div>

                  <div className="pt-4">
                    <button
                      type="button"
                      id="pillar-reconciliation-cta"
                      onClick={() => onOpenGetStarted('Bank Reconciliation')}
                      className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#0f2b5c] dark:bg-[#84cc16] hover:bg-[#153e85] dark:hover:bg-[#9ae620] text-white dark:text-[#0b1528] text-sm font-bold shadow-md shadow-[#0f2b5c]/20 hover:shadow-lg transition-all"
                    >
                      <span>Reconcile Your Bank</span>
                      <ArrowRight className="w-4 h-4 text-[#84cc16] dark:text-[#0b1528]" />
                    </button>
                  </div>
                </div>

                {/* Right side: Bank Transactions Dashboard with exact requested figures */}
                <div className="lg:col-span-6">
                  <div 
                    id="visual-reconciliation-dashboard"
                    className="rounded-2xl bg-white dark:bg-[#0b1424] border border-slate-200/90 dark:border-slate-800 shadow-xl overflow-hidden"
                  >
                    {/* Top Stat Ribbon with exact numbers from prompt */}
                    <div className="bg-[#0f2b5c] dark:bg-[#0d1a33] text-white p-4 border-b border-transparent dark:border-slate-800">
                      <div className="flex items-center justify-between mb-3">
                        <div className="text-xs uppercase font-bold tracking-wider text-[#84cc16]">
                          Live Bank Reconciliation Dashboard
                        </div>
                        <span className="text-[10px] bg-white/10 px-2 py-0.5 rounded text-slate-200 font-mono">
                          Updated 2 mins ago
                        </span>
                      </div>

                      <div className="grid grid-cols-4 gap-2 text-center">
                        <div className="bg-white/10 dark:bg-white/5 p-2 rounded-xl">
                          <div className="text-[10px] text-slate-300">Bank Transactions</div>
                          <div className="text-base sm:text-lg font-extrabold text-white">1,542</div>
                        </div>
                        <div className="bg-[#84cc16]/20 border border-[#84cc16]/40 p-2 rounded-xl">
                          <div className="text-[10px] text-[#84cc16]">Matched</div>
                          <div className="text-base sm:text-lg font-extrabold text-[#84cc16]">1,486</div>
                        </div>
                        <div className="bg-amber-500/20 border border-amber-400/40 p-2 rounded-xl">
                          <div className="text-[10px] text-amber-300">Needs Review</div>
                          <div className="text-base sm:text-lg font-extrabold text-amber-200">38</div>
                        </div>
                        <div className="bg-rose-500/20 border border-rose-400/40 p-2 rounded-xl">
                          <div className="text-[10px] text-rose-300">Unmatched</div>
                          <div className="text-base sm:text-lg font-extrabold text-rose-200">18</div>
                        </div>
                      </div>
                    </div>

                    {/* Interactive Matching visual demonstration */}
                    <div className="p-4 space-y-3 text-xs">
                      <div className="text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider text-[10px]">
                        Side-by-Side Verification (Bank Feed vs Internal Ledger)
                      </div>

                      {/* Transaction 1: Perfect Match */}
                      <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-[#08101e] border border-slate-200 dark:border-slate-800 hover:border-emerald-300 dark:hover:border-emerald-700 flex items-center justify-between">
                        <div className="space-y-0.5">
                          <div className="font-bold text-slate-800 dark:text-slate-200">Access Bank: Direct Transfer from Jumia NG</div>
                          <span className="text-[10px] text-slate-400">Date: Today • Ref #FT90219482</span>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="font-mono font-bold text-emerald-700 dark:text-emerald-400">+{formatFromNGN(350000)}</span>
                          <span className="text-[10px] font-bold bg-[#84cc16]/20 text-[#3f6212] dark:text-[#a3e635] px-2 py-0.5 rounded-full border border-[#84cc16]/30">
                            Auto-Matched (99.8%)
                          </span>
                        </div>
                      </div>

                      {/* Transaction 2: Needs Review (Bank Charge / Fee) */}
                      <div className="p-2.5 rounded-xl bg-amber-50/50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 flex items-center justify-between">
                        <div className="space-y-0.5">
                          <div className="font-bold text-slate-800 dark:text-slate-200">GTBank: POS Terminal Monthly Maintenance Fee</div>
                          <span className="text-[10px] text-amber-700 dark:text-amber-300">
                            {suggestionAccepted ? '✓ Auto-posted to Bank Charges voucher #VCH-409' : 'Suggestion: Post to Account 6200 (Bank Charges)'}
                          </span>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="font-mono font-bold text-slate-800 dark:text-slate-200">-{formatFromNGN(4500)}</span>
                          <button 
                            type="button"
                            onClick={() => setSuggestionAccepted(!suggestionAccepted)}
                            className={`text-[10px] font-bold px-2 py-0.5 rounded shadow-2xs transition-colors ${
                              suggestionAccepted 
                                ? 'bg-emerald-600 text-white' 
                                : 'bg-amber-500 text-white hover:bg-amber-600'
                            }`}
                          >
                            {suggestionAccepted ? 'Accepted' : 'Accept Suggestion'}
                          </button>
                        </div>
                      </div>

                      {/* Transaction 3: Cash Deposit matched */}
                      <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-[#08101e] border border-slate-200 dark:border-slate-800 flex items-center justify-between">
                        <div className="space-y-0.5">
                          <div className="font-bold text-slate-800 dark:text-slate-200">KCB / M-Pesa: Till Cash Sweep to Main Account</div>
                          <span className="text-[10px] text-slate-400">Matched with Internal Till Daily Cash-Up Log</span>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="font-mono font-bold text-emerald-700 dark:text-emerald-400">+{formatFromNGN(1200000)}</span>
                          <span className="text-[10px] font-bold bg-[#84cc16]/20 text-[#3f6212] dark:text-[#a3e635] px-2 py-0.5 rounded-full border border-[#84cc16]/30">
                            Auto-Matched
                          </span>
                        </div>
                      </div>

                      {/* Reconciliation accuracy summary */}
                      <div className="mt-3 pt-3 border-t border-slate-150 dark:border-slate-800 flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
                        <div className="flex items-center gap-1.5 font-semibold">
                          <span className="w-2 h-2 rounded-full bg-[#84cc16]" />
                          <span>Reconciliation Speed: 1.2 seconds / batch</span>
                        </div>
                        <span className="font-bold text-[#0f2b5c] dark:text-[#84cc16]">18 items left to review</span>
                      </div>
                    </div>

                  </div>
                </div>

              </div>
            </div>
          )}

        </div>

      </div>
    </section>
  );
};
