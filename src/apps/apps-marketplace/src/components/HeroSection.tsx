import React, { useState } from 'react';
import {
  ArrowRight,
  Sparkles,
  CheckCircle2,
  Boxes,
  CreditCard,
  MessageSquare,
  ShieldCheck,
  TrendingUp,
  RefreshCw,
  Zap,
  Store,
  DollarSign,
  ArrowUpRight,
} from 'lucide-react';
import { PaystackIcon, WhatsAppIcon } from './Icons';
import { useCurrency } from '../context/CurrencyContext';
import { useLanguage } from '../context/LanguageContext';

interface HeroSectionProps {
  onExploreClick: () => void;
  onPartnerClick: () => void;
  onSignInClick: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  onExploreClick,
  onPartnerClick,
  onSignInClick,
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'payments' | 'retail'>('overview');
  const { formatMoney, currencyInfo } = useCurrency();
  const { t } = useLanguage();

  return (
    <section className="relative overflow-hidden pt-10 pb-16 lg:pt-14 lg:pb-20 bg-gradient-to-b from-slate-50 dark:from-[#091124] via-white dark:via-[#070D1D] to-white dark:to-[#070D1D] border-b border-slate-200/60 dark:border-slate-800 transition-colors duration-200">
      {/* Background Architectural Accent Grids */}
      <div
        className="absolute inset-0 pointer-events-none opacity-[0.035] dark:opacity-[0.06]"
        style={{
          backgroundImage: `radial-gradient(#0A58CA 1px, transparent 1px)`,
          backgroundSize: '24px 24px',
        }}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          {/* Left Column: Value Proposition & Copy */}
          <div className="lg:col-span-6 space-y-6">
            {/* Small Introductory Label */}
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-blue-50 dark:bg-blue-950/40 border border-blue-200/70 dark:border-blue-900/60 rounded-md">
              <span className="w-1.5 h-1.5 rounded-full bg-[#84CC16]" />
              <span className="text-[11px] font-bold tracking-wider uppercase text-[#0A58CA] dark:text-[#84CC16]">
                {t('hero.badge')}
              </span>
            </div>

            {/* Main Headline */}
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-[1.12]">
              {t('hero.headlineStart')}{' '}
              <span className="text-[#0A58CA] dark:text-blue-400 relative whitespace-nowrap">
                {t('hero.headlineHighlight')}
                <svg
                  className="absolute left-0 -bottom-1 w-full h-2 text-[#84CC16] overflow-visible"
                  viewBox="0 0 100 12"
                  preserveAspectRatio="none"
                  fill="none"
                >
                  <path d="M0 10 Q 50 0, 100 8" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
                </svg>
              </span>
              .
            </h1>

            {/* Supporting Text */}
            <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-xl">
              {t('hero.subtitle')}
            </p>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2">
              <button
                onClick={onExploreClick}
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-semibold text-white bg-[#0A58CA] hover:bg-[#07419A] active:bg-[#053275] rounded-xl shadow-sm hover:shadow transition-all"
              >
                <span>{t('hero.exploreBtn')}</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                onClick={onPartnerClick}
                className="inline-flex items-center justify-center gap-2 px-5 py-3.5 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:text-[#0A58CA] dark:hover:text-[#84CC16] bg-white dark:bg-[#0F1B33] hover:bg-slate-50 dark:hover:bg-[#152342] border border-slate-300 dark:border-slate-700 rounded-xl transition-all"
              >
                <span>{t('hero.partnerBtn')}</span>
              </button>
            </div>

            {/* Tertiary Link */}
            <div className="pt-1">
              <button
                onClick={onSignInClick}
                className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 hover:text-[#0A58CA] dark:hover:text-[#84CC16] transition-colors underline underline-offset-4 decoration-slate-300 dark:decoration-slate-700 hover:decoration-[#0A58CA]"
              >
                {t('hero.signInPrompt')} {t('hero.signInLink')}
              </button>
            </div>

            {/* Ecosystem Trust Markers */}
            <div className="pt-4 border-t border-slate-200/80 dark:border-slate-800 flex flex-wrap items-center gap-6 text-xs text-slate-500 dark:text-slate-400">
              <div className="flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-[#84CC16]" />
                <span>Verified Code Audits</span>
              </div>
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[#84CC16]" />
                <span>Zero Duplicate Entries</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Zap className="w-4 h-4 text-[#84CC16]" />
                <span>Multi-Currency FX Engine</span>
              </div>
            </div>
          </div>

          {/* Right Column: High-Fidelity Interactive SaaS Marketplace Interface Mockup */}
          <div className="lg:col-span-6">
            <div className="relative rounded-2xl bg-slate-900/5 dark:bg-white/5 p-2 lg:p-3 border border-slate-200/90 dark:border-slate-700/60 shadow-xl shadow-slate-200/50 dark:shadow-none">
              {/* Product Frame Header */}
              <div className="rounded-xl bg-white dark:bg-[#0B152B] border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
                {/* Simulated App Header Bar */}
                <div className="px-3 sm:px-4 py-3 bg-slate-50 dark:bg-[#0E1B36] border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <div className="flex gap-1.5 shrink-0">
                      <span className="w-2.5 h-2.5 rounded-full bg-rose-400" />
                      <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                      <span className="w-2.5 h-2.5 rounded-full bg-[#84CC16]" />
                    </div>
                    <span className="text-xs font-semibold text-slate-700 dark:text-slate-200 ml-1 sm:ml-2 truncate">
                      {t('hero.connectedWorkspace')}
                    </span>
                    <span className="text-[10px] font-mono font-bold text-slate-500 dark:text-slate-400 bg-slate-200/60 dark:bg-slate-800 px-1.5 py-0.5 rounded shrink-0">
                      {currencyInfo.code} ({currencyInfo.symbol})
                    </span>
                  </div>

                  {/* Mock Switcher */}
                  <div className="flex items-center gap-1 bg-slate-200/60 dark:bg-slate-800/80 p-0.5 rounded-lg text-[11px] font-medium text-slate-600 dark:text-slate-300 max-w-full overflow-x-auto">
                    <button
                      onClick={() => setActiveTab('overview')}
                      className={`px-2 py-0.5 rounded-md transition-all ${
                        activeTab === 'overview'
                          ? 'bg-white dark:bg-[#1A2C54] text-[#0A58CA] dark:text-[#84CC16] shadow-xs'
                          : 'hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      {t('hero.tabEcosystem')}
                    </button>
                    <button
                      onClick={() => setActiveTab('payments')}
                      className={`px-2 py-0.5 rounded-md transition-all ${
                        activeTab === 'payments'
                          ? 'bg-white dark:bg-[#1A2C54] text-[#0A58CA] dark:text-[#84CC16] shadow-xs'
                          : 'hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      {t('hero.tabSettlements')}
                    </button>
                    <button
                      onClick={() => setActiveTab('retail')}
                      className={`px-2 py-0.5 rounded-md transition-all ${
                        activeTab === 'retail'
                          ? 'bg-white dark:bg-[#1A2C54] text-[#0A58CA] dark:text-[#84CC16] shadow-xs'
                          : 'hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      {t('hero.tabRetail')}
                    </button>
                  </div>
                </div>

                {/* Simulated Content Screen */}
                <div className="p-4 sm:p-5 space-y-4">
                  {/* Top Metric Bar - Dynamically Converted */}
                  {activeTab === 'overview' && (
                    <div className="grid grid-cols-3 gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
                      <div className="p-2.5 bg-slate-50 dark:bg-[#11203F] rounded-lg">
                        <p className="text-[10px] uppercase font-bold text-slate-400 dark:text-slate-500">{t('hero.netRevenue')}</p>
                        <p className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white mt-0.5 tabular-nums">
                          {formatMoney(18450200)}
                        </p>
                        <p className="text-[10px] text-emerald-600 dark:text-emerald-400 font-medium flex items-center gap-0.5 mt-0.5">
                          <TrendingUp className="w-3 h-3" /> +14.8% vs last mo
                        </p>
                      </div>
                      <div className="p-2.5 bg-slate-50 dark:bg-[#11203F] rounded-lg">
                        <p className="text-[10px] uppercase font-bold text-slate-400 dark:text-slate-500">{t('hero.connectedApps')}</p>
                        <p className="text-sm sm:text-base font-extrabold text-[#0A58CA] dark:text-blue-400 mt-0.5 tabular-nums">
                          8 Active
                        </p>
                        <p className="text-[10px] text-[#84CC16] font-semibold flex items-center gap-0.5 mt-0.5">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#84CC16]" /> {t('hero.allSystemsSync')}
                        </p>
                      </div>
                      <div className="p-2.5 bg-slate-50 dark:bg-[#11203F] rounded-lg">
                        <p className="text-[10px] uppercase font-bold text-slate-400 dark:text-slate-500">{t('hero.reconAccuracy')}</p>
                        <p className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white mt-0.5 tabular-nums">
                          99.98%
                        </p>
                        <p className="text-[10px] text-slate-500 dark:text-slate-400 font-medium mt-0.5">{t('hero.automatedLedger')}</p>
                      </div>
                    </div>
                  )}

                  {activeTab === 'payments' && (
                    <div className="grid grid-cols-3 gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
                      <div className="p-2.5 bg-slate-50 dark:bg-[#11203F] rounded-lg">
                        <p className="text-[10px] uppercase font-bold text-slate-400 dark:text-slate-500">{t('hero.totalSettled')}</p>
                        <p className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white mt-0.5 tabular-nums">
                          {formatMoney(24800000)}
                        </p>
                        <p className="text-[10px] text-emerald-600 dark:text-emerald-400 font-medium flex items-center gap-0.5 mt-0.5">
                          <CheckCircle2 className="w-3 h-3" /> Auto-cleared
                        </p>
                      </div>
                      <div className="p-2.5 bg-slate-50 dark:bg-[#11203F] rounded-lg">
                        <p className="text-[10px] uppercase font-bold text-slate-400 dark:text-slate-500">{t('hero.pendingPayout')}</p>
                        <p className="text-sm sm:text-base font-extrabold text-amber-600 dark:text-amber-400 mt-0.5 tabular-nums">
                          {formatMoney(3650000)}
                        </p>
                        <p className="text-[10px] text-slate-500 dark:text-slate-400 font-medium mt-0.5">Due today at 16:00</p>
                      </div>
                      <div className="p-2.5 bg-slate-50 dark:bg-[#11203F] rounded-lg">
                        <p className="text-[10px] uppercase font-bold text-slate-400 dark:text-slate-500">{t('hero.fxSaved')}</p>
                        <p className="text-sm sm:text-base font-extrabold text-[#84CC16] mt-0.5 tabular-nums">
                          {formatMoney(420000)}
                        </p>
                        <p className="text-[10px] text-slate-500 dark:text-slate-400 font-medium mt-0.5">Zero double conversion</p>
                      </div>
                    </div>
                  )}

                  {activeTab === 'retail' && (
                    <div className="grid grid-cols-3 gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
                      <div className="p-2.5 bg-slate-50 dark:bg-[#11203F] rounded-lg">
                        <p className="text-[10px] uppercase font-bold text-slate-400 dark:text-slate-500">{t('hero.todaySales')}</p>
                        <p className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white mt-0.5 tabular-nums">
                          {formatMoney(6840000)}
                        </p>
                        <p className="text-[10px] text-emerald-600 dark:text-emerald-400 font-medium flex items-center gap-0.5 mt-0.5">
                          <TrendingUp className="w-3 h-3" /> 142 tickets
                        </p>
                      </div>
                      <div className="p-2.5 bg-slate-50 dark:bg-[#11203F] rounded-lg">
                        <p className="text-[10px] uppercase font-bold text-slate-400 dark:text-slate-500">{t('hero.averageBasket')}</p>
                        <p className="text-sm sm:text-base font-extrabold text-[#0A58CA] dark:text-blue-400 mt-0.5 tabular-nums">
                          {formatMoney(16400)}
                        </p>
                        <p className="text-[10px] text-slate-500 dark:text-slate-400 font-medium mt-0.5">Across 4 registers</p>
                      </div>
                      <div className="p-2.5 bg-slate-50 dark:bg-[#11203F] rounded-lg">
                        <p className="text-[10px] uppercase font-bold text-slate-400 dark:text-slate-500">{t('hero.inventoryVal')}</p>
                        <p className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white mt-0.5 tabular-nums">
                          {formatMoney(42800000)}
                        </p>
                        <p className="text-[10px] text-slate-500 dark:text-slate-400 font-medium mt-0.5">FIFO Depot balance</p>
                      </div>
                    </div>
                  )}

                  {/* Connected Integrations Live Stream Cards */}
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500 dark:text-slate-400 px-1">
                      <span>{t('hero.liveSyncedStreams')}</span>
                      <span className="flex items-center gap-1 text-[10px] text-[#0A58CA] dark:text-blue-400">
                        <RefreshCw className="w-2.5 h-2.5 animate-spin" /> {t('hero.realTime')}
                      </span>
                    </div>

                    {/* Node 1: Paystack */}
                    <div className="p-3 rounded-xl border border-slate-200/90 dark:border-slate-700/70 bg-white dark:bg-[#132345] hover:border-[#0A58CA]/40 transition-colors flex items-center justify-between gap-3 shadow-xs">
                      <div className="flex items-center gap-3">
                        <PaystackIcon className="w-8 h-8 rounded-lg" />
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-slate-900 dark:text-white">Paystack Auto-Settlement</span>
                            <span className="text-[9px] font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/50 px-1.5 py-0.5 rounded border border-emerald-200 dark:border-emerald-800">
                              Connected
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400">
                            {formatMoney(4230000)} collected today · 48 invoices auto-cleared
                          </p>
                        </div>
                      </div>
                      <span className="text-[11px] font-bold text-slate-700 dark:text-slate-300 tabular-nums">14s ago</span>
                    </div>

                    {/* Node 2: WhatsApp Cloud API */}
                    <div className="p-3 rounded-xl border border-slate-200/90 dark:border-slate-700/70 bg-white dark:bg-[#132345] hover:border-[#0A58CA]/40 transition-colors flex items-center justify-between gap-3 shadow-xs">
                      <div className="flex items-center gap-3">
                        <WhatsAppIcon className="w-8 h-8 rounded-lg" />
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-slate-900 dark:text-white">WhatsApp Business Automation</span>
                            <span className="text-[9px] font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/50 px-1.5 py-0.5 rounded border border-emerald-200 dark:border-emerald-800">
                              Active
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400">
                            1,240 PDF receipts & payment links dispatched
                          </p>
                        </div>
                      </div>
                      <span className="text-[11px] font-bold text-slate-700 dark:text-slate-300 tabular-nums">1m ago</span>
                    </div>

                    {/* Node 3: AI Business Analyst Alert */}
                    <div className="p-3 rounded-xl border border-blue-200 dark:border-blue-900/60 bg-blue-50/50 dark:bg-blue-950/30 flex items-center justify-between gap-3 shadow-xs">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-[#0A58CA] flex items-center justify-center text-white">
                          <Sparkles className="w-4 h-4 text-[#84CC16]" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-slate-900 dark:text-white">MsmeBooks AI Insight</span>
                            <span className="text-[9px] font-semibold text-blue-700 dark:text-blue-300 bg-blue-100 dark:bg-blue-900/60 px-1.5 py-0.5 rounded">
                              Insight
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-600 dark:text-slate-300">
                            Branch Ikeja sales velocity up +22%; suggested reorder for 4 items
                          </p>
                        </div>
                      </div>
                      <span className="text-[10px] font-semibold text-[#0A58CA] dark:text-[#84CC16]">Actionable</span>
                    </div>
                  </div>

                  {/* Footnote inside mock */}
                  <div className="pt-2 flex items-center justify-between text-[11px] text-slate-400 dark:text-slate-500">
                    <span>MsmeBooks Multi-Tenant Enterprise Bus</span>
                    <span>AES-256 Scoped Tokens</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
