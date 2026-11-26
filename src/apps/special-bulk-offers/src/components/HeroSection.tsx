import React from 'react';
import { useMsmeBooks } from '../context/MsmeBooksContext';
import { useLanguage } from '../context/LanguageContext';
import { formatCurrencyFromNGN } from '../utils/pricingEngine';
import {
  Sparkles, ArrowRight, CheckCircle2, ShieldCheck,
  TrendingUp, RefreshCw, ChevronRight, Calendar, Rocket
} from 'lucide-react';
import heroBusinessImg from '../assets/images/hero_african_entrepreneur_1794684841555.jpg';

export const HeroSection: React.FC = () => {
  const { t } = useLanguage();
  const { selectedCurrency, setIsQuoteModalOpen, setIsDemoModalOpen, setIsChatOpen, setIsOnboardingOpen, setIsQuickStartOpen } = useMsmeBooks();

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <section id="hero" className="relative overflow-hidden bg-gradient-to-b from-blue-950 via-blue-900 to-slate-900 text-white pt-12 pb-20 lg:pt-18 lg:pb-28">
      {/* Subtle Background Glows & Architectural Grids */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-blue-600/20 rounded-full blur-3xl" />
        <div className="absolute top-1/2 -left-20 w-80 h-80 bg-lime-500/15 rounded-full blur-3xl" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e3a8a15_1px,transparent_1px),linear-gradient(to_bottom,#1e3a8a15_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)]" />
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
          
          {/* Left Column: Headlines, Value Prop, CTAs */}
          <div className="lg:col-span-6 flex flex-col items-start text-left space-y-6 min-w-0">
            
            {/* Special Bulk Offer Badge */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-800/80 border border-blue-600/60 shadow-inner">
              <span className="flex h-2 w-2 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-lime-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-lime-400"></span>
              </span>
              <span className="text-xs font-bold uppercase tracking-wider text-lime-300">
                {t('hero.badge')}
              </span>
              <span className="text-slate-400 text-xs">•</span>
              <span className="text-xs font-semibold text-white">{t('hero.saveUpTo')}</span>
            </div>

            {/* Main Headline */}
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.12] text-white">
              {t('hero.titlePart1')}{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-300 via-lime-300 to-lime-400">
                {t('hero.titleHighlight')}
              </span>
            </h1>

            {/* Supporting Copy */}
            <p className="text-lg sm:text-xl text-blue-100/90 max-w-2xl font-normal leading-relaxed">
              {t('hero.subtitle')}
            </p>

            {/* CTA Buttons */}
            <div className="w-full sm:w-auto flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 pt-2">
              <button
                onClick={() => scrollToSection('marketplace')}
                className="inline-flex items-center justify-center gap-2 px-7 py-4 rounded-xl bg-lime-400 hover:bg-lime-300 text-slate-950 font-bold text-base shadow-lg shadow-lime-400/20 hover:shadow-lime-400/30 transition-all transform hover:-translate-y-0.5 cursor-pointer"
              >
                <span>{t('hero.exploreModules')}</span>
                <ArrowRight className="w-5 h-5" />
              </button>

              <button
                onClick={() => scrollToSection('package-builder')}
                className="inline-flex items-center justify-center gap-2 px-6 py-4 rounded-xl bg-blue-800/80 hover:bg-blue-700 text-white font-semibold text-base border border-blue-600/70 shadow-sm hover:shadow-md transition-all cursor-pointer"
              >
                <span>{t('hero.buildPackage')}</span>
                <ChevronRight className="w-5 h-5 text-lime-300" />
              </button>

              <button
                onClick={() => setIsDemoModalOpen(true)}
                className="inline-flex items-center justify-center gap-2 px-6 py-4 rounded-xl bg-slate-900/80 hover:bg-slate-800 text-white font-semibold text-base border border-slate-700 hover:border-lime-400/80 shadow-sm hover:shadow-md transition-all cursor-pointer group"
              >
                <Calendar className="w-5 h-5 text-lime-400 group-hover:scale-110 transition-transform" />
                <span>{t('hero.requestDemo')}</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <button
                type="button"
                onClick={() => setIsOnboardingOpen(true)}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-white bg-blue-800/80 hover:bg-blue-700 border border-blue-500/60 px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5 text-lime-400" />
                <span>Guided Setup Wizard</span>
                <ArrowRight className="w-3.5 h-3.5 text-lime-300" />
              </button>

              <button
                type="button"
                onClick={() => setIsQuickStartOpen(true)}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-950 bg-lime-400 hover:bg-lime-300 px-3 py-1.5 rounded-lg transition-colors cursor-pointer shadow-xs"
              >
                <Rocket className="w-3.5 h-3.5" />
                <span>Quick Start Wizard</span>
              </button>

              <button
                type="button"
                onClick={() => setIsChatOpen(true)}
                className="inline-flex items-center gap-2 text-xs font-bold text-lime-300 hover:text-lime-200 underline-offset-4 hover:underline transition-colors cursor-pointer"
              >
                <span>Or chat with our AI Sales Assistant</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Trust Pill / Micro Message */}
            <div className="pt-3 flex flex-wrap items-center gap-y-2 gap-x-5 text-xs text-blue-200/90 font-medium">
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-lime-400" />
                <span>{t('hero.moreModules')}</span>
              </div>
              <span className="text-blue-500">•</span>
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-lime-400" />
                <span>{t('hero.moreProductivity')}</span>
              </div>
              <span className="text-blue-500">•</span>
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-lime-400" />
                <span>{t('hero.moreSavings')}</span>
              </div>
            </div>

            {/* Quick Metrics Bar */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-5 pt-4 border-t border-blue-800/80 w-full max-w-2xl">
              <div>
                <div className="text-2xl font-extrabold text-white">{t('hero.statAddonsVal')}</div>
                <div className="text-xs text-blue-200">{t('hero.statAddonsLabel')}</div>
              </div>
              <div>
                <div className="text-2xl font-extrabold text-lime-400">{t('hero.statSavingsVal')}</div>
                <div className="text-xs text-blue-200">{t('hero.statSavingsLabel')}</div>
              </div>
              <div>
                <div className="text-2xl font-extrabold text-white">{t('hero.statMarketsVal')}</div>
                <div className="text-xs text-blue-200">{t('hero.statMarketsLabel')}</div>
              </div>
              <div>
                <div className="text-2xl font-extrabold text-lime-300">{t('hero.statAppsVal')}</div>
                <div className="text-xs text-blue-200">{t('hero.statAppsLabel')}</div>
              </div>
            </div>

          </div>

          {/* Right Column: Aligned Professional Image + African Business Digital Workspace Box */}
          <div className="lg:col-span-6 relative min-w-0">
            <div className="relative w-full">
              <div className="grid grid-cols-12 gap-2.5 sm:gap-4 items-stretch">
                {/* Left Side of Box: Professional Business Owner Image */}
                <div className="col-span-4 sm:col-span-5 relative rounded-2xl overflow-hidden border border-blue-500/40 shadow-2xl shadow-blue-950/70 bg-slate-900 min-w-0">
                  <img
                    src={heroBusinessImg}
                    alt="African business leader managing multi-branch operations with MsmeBooks"
                    className="w-full h-full object-cover object-top"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950 via-slate-950/80 to-transparent p-2.5 sm:p-3.5">
                    <div className="text-[10px] sm:text-xs font-extrabold text-white leading-tight">
                      Built for Growing Teams
                    </div>
                    <div className="text-[9px] sm:text-[11px] text-lime-300 font-semibold mt-0.5 truncate">
                      12,000+ African SMEs
                    </div>
                  </div>
                </div>

                {/* Right Side: Main Software Canvas Frame */}
                <div className="col-span-8 sm:col-span-7 relative rounded-2xl bg-slate-900/90 border border-blue-600/50 shadow-2xl shadow-blue-950/80 overflow-hidden backdrop-blur-sm flex flex-col justify-between min-w-0">
                  {/* Header bar of simulated app */}
                  <div className="bg-slate-950 px-2.5 sm:px-4 py-2.5 sm:py-3 border-b border-slate-800 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <div className="hidden sm:block w-2.5 h-2.5 rounded-full bg-slate-700 shrink-0" />
                      <div className="hidden sm:block w-2.5 h-2.5 rounded-full bg-slate-700 shrink-0" />
                      <div className="hidden sm:block w-2.5 h-2.5 rounded-full bg-slate-700 shrink-0" />
                      <span className="text-[10px] sm:text-[11px] font-mono text-slate-400 truncate sm:ml-1.5">
                        msmebooks.org/portal
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className="w-2 h-2 rounded-full bg-lime-400 animate-pulse" />
                      <span className="text-[9px] sm:text-[10px] font-semibold text-lime-400">
                        Live
                      </span>
                    </div>
                  </div>

                  {/* Dashboard Interface Preview */}
                  <div className="p-3 sm:p-4 space-y-2.5 sm:space-y-3 text-xs flex-1 flex flex-col justify-between">
                    {/* Top Header Card inside preview */}
                    <div className="flex items-center justify-between gap-2 p-2 sm:p-2.5 rounded-xl bg-blue-950/70 border border-blue-800/60">
                      <div className="flex items-center gap-2 min-w-0">
                        <div className="hidden sm:flex w-8 h-8 rounded-lg bg-blue-700 items-center justify-center text-white font-bold text-xs shrink-0">
                          MB
                        </div>
                        <div className="min-w-0">
                          <div className="text-white font-bold text-[11px] sm:text-xs truncate">
                            Kano &amp; Lagos Distribution
                          </div>
                          <div className="text-[9px] sm:text-[10px] text-blue-200 truncate">
                            3 Branches · 18 Cashiers
                          </div>
                        </div>
                      </div>
                      <span className="px-1.5 sm:px-2 py-0.5 rounded bg-lime-400/20 text-lime-300 border border-lime-400/30 text-[9px] sm:text-[10px] font-bold shrink-0">
                        Enterprise
                      </span>
                    </div>

                    {/* Operational Metrics Cards */}
                    <div className="grid grid-cols-2 gap-2">
                      <div className="p-2 sm:p-2.5 rounded-xl bg-slate-800/80 border border-slate-700/60 min-w-0">
                        <div className="text-slate-400 text-[9px] sm:text-[10px] flex items-center justify-between gap-1">
                          <span className="truncate">POS Gross</span>
                          <TrendingUp className="w-3 h-3 text-lime-400 shrink-0" />
                        </div>
                        <div className="text-xs sm:text-sm font-bold text-white mt-1 truncate">
                          {formatCurrencyFromNGN(3420000, selectedCurrency)}
                        </div>
                        <div className="text-[9px] sm:text-[10px] text-lime-400 mt-0.5 truncate">
                          ↑ 18.4% vs last wk
                        </div>
                      </div>

                      <div className="p-2 sm:p-2.5 rounded-xl bg-slate-800/80 border border-slate-700/60 min-w-0">
                        <div className="text-slate-400 text-[9px] sm:text-[10px] flex items-center justify-between gap-1">
                          <span className="truncate">Stock Sync</span>
                          <RefreshCw className="w-3 h-3 text-blue-400 shrink-0" />
                        </div>
                        <div className="text-xs sm:text-sm font-bold text-white mt-1 truncate">
                          42,150 Units
                        </div>
                        <div className="text-[9px] sm:text-[10px] text-blue-300 mt-0.5 truncate">
                          4 Warehouses live
                        </div>
                      </div>
                    </div>

                    {/* Active Modules Stack Showcase */}
                    <div className="p-2 sm:p-2.5 rounded-xl bg-slate-800/50 border border-slate-700/50">
                      <div className="text-[10px] sm:text-[11px] font-semibold text-slate-300 mb-1.5 flex items-center justify-between">
                        <span>Activated Modules</span>
                        <span className="text-[9px] sm:text-[10px] text-lime-400 font-bold">7 Active</span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                        <div className="flex items-center gap-1.5 p-1.5 rounded bg-slate-900/80 border border-slate-800 text-[10px] text-slate-200 min-w-0">
                          <CheckCircle2 className="w-3 h-3 text-lime-400 shrink-0" />
                          <span className="truncate">Multi-Warehouse</span>
                        </div>
                        <div className="flex items-center gap-1.5 p-1.5 rounded bg-slate-900/80 border border-slate-800 text-[10px] text-slate-200 min-w-0">
                          <CheckCircle2 className="w-3 h-3 text-lime-400 shrink-0" />
                          <span className="truncate">Touch POS Register</span>
                        </div>
                        <div className="flex items-center gap-1.5 p-1.5 rounded bg-slate-900/80 border border-slate-800 text-[10px] text-slate-200 min-w-0">
                          <CheckCircle2 className="w-3 h-3 text-lime-400 shrink-0" />
                          <span className="truncate">FIRS Tax &amp; WHT</span>
                        </div>
                        <div className="flex items-center gap-1.5 p-1.5 rounded bg-slate-900/80 border border-slate-800 text-[10px] text-slate-200 min-w-0">
                          <CheckCircle2 className="w-3 h-3 text-lime-400 shrink-0" />
                          <span className="truncate">Automated Payroll</span>
                        </div>
                      </div>
                    </div>

                    {/* African Business Environment User Card */}
                    <div className="p-2.5 rounded-xl bg-gradient-to-r from-blue-900/60 to-slate-900 border border-blue-700/40 flex items-center gap-2.5">
                      <div className="relative shrink-0">
                        <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center font-bold text-white text-xs ring-2 ring-lime-400">
                          AO
                        </div>
                        <span className="absolute bottom-0 right-0 w-2 h-2 rounded-full bg-lime-400 ring-2 ring-slate-900" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-white font-semibold text-[11px] truncate">
                          Adewale O. · Managing Director
                        </div>
                        <div className="text-[9px] sm:text-[10px] text-slate-300 line-clamp-2">
                          &ldquo;Consolidating 4 branches on MsmeBooks saved us ₦420,000 monthly.&rdquo;
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Floating Lemon-Green Badge: Real-Time Savings Notification */}
              <div className="mt-3 sm:mt-0 sm:absolute sm:-bottom-5 sm:left-4 p-2.5 sm:p-3 rounded-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xl border border-slate-200 dark:border-slate-750 inline-flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-lime-400 text-slate-950 flex items-center justify-center font-black text-sm shrink-0">
                  %
                </div>
                <div>
                  <div className="text-[10px] font-bold uppercase tracking-wider text-lime-700 dark:text-lime-400">
                    Bulk Bundle Unlocked
                  </div>
                  <div className="text-xs font-bold text-slate-900 dark:text-white">
                    35% Extra Savings Applied
                  </div>
                </div>
              </div>

              {/* Floating Top-Right Cloud Tag */}
              <div className="hidden sm:flex absolute -top-3.5 right-2 p-2 rounded-xl bg-blue-700 text-white shadow-lg border border-blue-500 items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-lime-300" />
                <span className="text-[10px] font-bold">Bank-Grade Cloud Security</span>
              </div>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
};
