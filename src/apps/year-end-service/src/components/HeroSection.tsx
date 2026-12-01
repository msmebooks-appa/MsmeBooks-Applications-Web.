import React from 'react';
import { 
  ArrowRight, 
  Calendar, 
  CheckCircle2, 
  TrendingUp, 
  Shield, 
  Sparkles, 
  Landmark, 
  FileSpreadsheet, 
  Play, 
  Percent, 
  Users,
  Building2
} from 'lucide-react';
import { useCurrency } from '../context/CurrencyContext';
import { useLanguage } from '../context/LanguageContext';
import heroAdvisorImg from '../assets/images/hero_african_american_male_advisor_1795469240470.jpg';

interface HeroSectionProps {
  selectedCurrency?: string;
  onOpenGetStarted: () => void;
  onOpenConsultation: () => void;
  onOpenVideoDemo: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  onOpenGetStarted,
  onOpenConsultation,
  onOpenVideoDemo,
}) => {
  const { formatFromNGN } = useCurrency();
  const { t } = useLanguage();
  return (
    <section 
      id="hero-section"
      className="relative pt-28 pb-16 lg:pt-36 lg:pb-24 overflow-hidden bg-gradient-to-b from-[#f8fafc] via-white to-[#f1f5f9]/60 dark:from-[#060c18] dark:via-[#091122] dark:to-[#060c18] transition-colors duration-200"
    >
      {/* Subtle background ambient mesh */}
      <div className="absolute top-0 inset-x-0 h-96 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-blue-100/40 dark:from-blue-900/20 via-transparent to-transparent pointer-events-none" />
      <div className="absolute -top-24 right-10 w-96 h-96 bg-[#84cc16]/10 dark:bg-[#84cc16]/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-1/2 -left-20 w-80 h-80 bg-[#0866FF]/5 dark:bg-blue-600/5 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          
          {/* Left Hero Column: Value Proposition & CTAs */}
          <div className="lg:col-span-7 flex flex-col items-start text-left">
            
            {/* Tag / Pre-heading badge */}
            <div 
              id="hero-category-badge"
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 dark:bg-blue-950/60 border border-blue-200/80 dark:border-blue-800/80 text-[#0866FF] dark:text-blue-300 text-xs font-semibold mb-6 shadow-xs"
            >
              <span className="w-2 h-2 rounded-full bg-[#84cc16] animate-ping" />
              <span className="text-[#0866FF] dark:text-blue-200">{t('hero.badge')}</span>
              <span className="text-slate-300 dark:text-slate-600">|</span>
              <span className="text-slate-600 dark:text-slate-400 font-normal">{t('hero.badgeSubtitle')}</span>
            </div>

            {/* Main Headline */}
            <h1 
              id="hero-main-headline"
              className="text-4xl sm:text-5xl lg:text-[56px] font-extrabold tracking-tight text-[#0b1528] dark:text-white leading-[1.12] mb-6 font-display"
            >
              {t('hero.headlinePart1')}{' '}
              <span className="text-[#0866FF] dark:text-blue-400 block sm:inline">{t('hero.headlinePart2')}</span>{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#0866FF] via-[#0652CC] to-[#65a30d] dark:from-blue-300 dark:via-[#60a5fa] dark:to-[#84cc16]">
                {t('hero.headlinePart3')}
              </span>
            </h1>

            {/* Supporting Copy */}
            <p 
              id="hero-supporting-copy"
              className="text-lg sm:text-xl text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl mb-8 font-normal"
            >
              {t('hero.supportingCopy')}
            </p>

            {/* Action CTAs */}
            <div className="w-full sm:w-auto flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 mb-6">
              <button
                type="button"
                id="hero-primary-cta"
                onClick={onOpenGetStarted}
                className="group relative inline-flex items-center justify-center gap-3 px-7 py-4 text-base font-bold text-white bg-[#0866FF] dark:bg-blue-600 hover:bg-[#0652CC] dark:hover:bg-blue-500 rounded-xl shadow-lg shadow-[#0866FF]/25 dark:shadow-blue-900/30 hover:shadow-xl hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200"
              >
                <span>{t('hero.getStartedFree')}</span>
                <div className="w-6 h-6 rounded-full bg-[#84cc16] text-[#0866FF] flex items-center justify-center text-xs group-hover:translate-x-1 transition-transform">
                  <ArrowRight className="w-3.5 h-3.5 stroke-[3]" />
                </div>
              </button>

              <button
                type="button"
                id="hero-secondary-cta"
                onClick={onOpenConsultation}
                className="inline-flex items-center justify-center gap-2.5 px-6 py-4 text-base font-semibold text-[#0866FF] dark:text-slate-100 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700/80 border-2 border-slate-200 dark:border-slate-700 hover:border-[#0866FF]/40 dark:hover:border-slate-600 rounded-xl shadow-xs transition-all duration-200"
              >
                <Calendar className="w-4 h-4 text-[#0652CC] dark:text-[#84cc16]" />
                <span>{t('hero.bookConsultation')}</span>
              </button>

              <button
                type="button"
                id="hero-video-cta"
                onClick={onOpenVideoDemo}
                className="inline-flex items-center justify-center gap-2 px-4 py-4 text-sm font-semibold text-slate-600 dark:text-slate-300 hover:text-[#0866FF] dark:hover:text-[#84cc16] transition-colors"
                title="Watch 2-minute walkthrough"
              >
                <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-[#0866FF] dark:text-[#84cc16]">
                  <Play className="w-3.5 h-3.5 fill-[#0866FF] dark:fill-[#84cc16] ml-0.5" />
                </div>
                <span>{t('hero.watchDemo')}</span>
              </button>
            </div>

            {/* Subtle Trust Statement */}
            <div 
              id="hero-trust-statement"
              className="flex items-center gap-2 text-xs sm:text-sm font-medium text-slate-500 dark:text-slate-400 pt-2 border-t border-slate-200/80 dark:border-slate-800 w-full"
            >
              <div className="w-2 h-2 rounded-full bg-[#84cc16]" />
              <span>{t('hero.noCreditCard')}</span>
            </div>

            {/* Key feature pills */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mt-6 w-full pt-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-800/80 p-2.5 rounded-lg border border-slate-200/70 dark:border-slate-700/80 shadow-2xs">
                <CheckCircle2 className="w-4 h-4 text-[#84cc16] shrink-0" />
                <span>No spreadsheet chaos</span>
              </div>
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-800/80 p-2.5 rounded-lg border border-slate-200/70 dark:border-slate-700/80 shadow-2xs">
                <CheckCircle2 className="w-4 h-4 text-[#84cc16] shrink-0" />
                <span>45+ African Banks Live</span>
              </div>
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-800/80 p-2.5 rounded-lg border border-slate-200/70 dark:border-slate-700/80 shadow-2xs col-span-2 sm:col-span-1">
                <CheckCircle2 className="w-4 h-4 text-[#84cc16] shrink-0" />
                <span>1-Click Year-End Close</span>
              </div>
            </div>

          </div>

          {/* Right Hero Column: Premium African Business Environment + Live Dashboard Mockup */}
          <div className="lg:col-span-5 relative">
            <div className="relative mx-auto max-w-lg lg:max-w-none">
              
              {/* Outer decorative ambient glow */}
              <div className="absolute -inset-1 bg-gradient-to-tr from-[#0866FF]/20 via-[#84cc16]/20 to-[#0652CC]/20 rounded-3xl blur-xl opacity-70" />

              {/* Main Card Container */}
              <div 
                id="hero-visual-card"
                className="relative rounded-3xl overflow-hidden border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#0c1527] shadow-2xl transition-colors duration-200"
              >
                {/* Visual Header / Photography Section */}
                <div className="relative h-64 sm:h-72 w-full overflow-hidden bg-gradient-to-br from-[#0866FF] to-[#0b1528]">
                  <img
                    src={heroAdvisorImg}
                    alt="African American professional male financial advisor reviewing company accounts"
                    className="w-full h-full object-cover object-top transform hover:scale-102 transition-transform duration-700"
                    referrerPolicy="no-referrer"
                  />
                  {/* Subtle gradient overlay to tie into royal blue & lemon green */}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0866FF] via-[#0866FF]/40 to-transparent opacity-85" />
                  
                  {/* Overlay Title & Status Badge */}
                  <div className="absolute top-4 left-4 right-4 flex items-center justify-between">
                    <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-white/90 dark:bg-slate-900/90 backdrop-blur-md text-[11px] font-bold text-[#0866FF] dark:text-blue-300">
                      <span className="w-2 h-2 rounded-full bg-[#84cc16] animate-pulse" />
                      <span>Live Ledger Sync</span>
                    </div>
                    <div className="px-2.5 py-1 rounded-full bg-slate-900/80 backdrop-blur-md text-[11px] font-semibold text-slate-200 border border-white/10">
                      FY2025 Audit Ready
                    </div>
                  </div>

                  <div className="absolute bottom-4 left-4 right-4 text-white">
                    <div className="text-xs uppercase tracking-wider font-semibold text-[#84cc16] mb-1">
                      Advisory Session in Progress
                    </div>
                    <div className="text-sm font-bold text-white/95 flex items-center gap-1.5">
                      <span>Apex Consulting Ltd × Adeleke Retail Ventures</span>
                    </div>
                  </div>
                </div>

                {/* Dashboard Screen simulation directly below */}
                <div className="p-4 sm:p-5 bg-white dark:bg-[#0c1527] space-y-4">
                  {/* Mini metrics ribbon */}
                  <div className="grid grid-cols-3 gap-2.5 pt-1">
                    <div className="bg-slate-50 dark:bg-slate-800/80 p-2.5 rounded-xl border border-slate-150 dark:border-slate-700">
                      <div className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400">Gross Sales</div>
                      <div className="text-sm sm:text-base font-bold text-[#0866FF] dark:text-blue-300 font-mono">
                        {formatFromNGN(48600000, { compact: true })}
                      </div>
                      <div className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-0.5">
                        <TrendingUp className="w-2.5 h-2.5" /> +24.8%
                      </div>
                    </div>
                    <div className="bg-slate-50 dark:bg-slate-800/80 p-2.5 rounded-xl border border-slate-150 dark:border-slate-700">
                      <div className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400">Tax Provision</div>
                      <div className="text-sm sm:text-base font-bold text-slate-800 dark:text-slate-200 font-mono">
                        {formatFromNGN(3650000, { compact: true })}
                      </div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">94% reconciled</div>
                    </div>
                    <div className="bg-blue-50/70 dark:bg-blue-950/40 p-2.5 rounded-xl border border-blue-100 dark:border-blue-900/60">
                      <div className="text-[10px] uppercase font-bold text-[#0866FF] dark:text-blue-300">Closing Progress</div>
                      <div className="text-sm sm:text-base font-bold text-[#0652CC] dark:text-blue-400">Step 4 / 5</div>
                      <div className="text-[10px] text-[#84cc16] font-bold">Audit Pack Ready</div>
                    </div>
                  </div>

                  {/* Visual simulated ledger records */}
                  <div className="border border-slate-150 dark:border-slate-700/80 rounded-xl overflow-hidden text-xs">
                    <div className="bg-slate-100/70 dark:bg-slate-800/90 px-3 py-2 flex items-center justify-between font-bold text-slate-600 dark:text-slate-300 border-b border-slate-150 dark:border-slate-700">
                      <span>Recent Bank Feeds & POS</span>
                      <span className="text-[10px] font-semibold text-[#0652CC] dark:text-[#84cc16]">Auto-Categorized</span>
                    </div>
                    <div className="divide-y divide-slate-100 dark:divide-slate-800">
                      <div className="px-3 py-2 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-800/50">
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 rounded-full bg-[#84cc16]" />
                          <div>
                            <span className="font-semibold text-slate-800 dark:text-slate-200">Access Bank POS Settlement</span>
                            <span className="text-[10px] text-slate-400 dark:text-slate-400 block">Batch #TX-9042 • Branch Victoria Island</span>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="font-bold text-emerald-700 dark:text-emerald-400 font-mono">
                            +{formatFromNGN(1420500)}
                          </div>
                          <span className="text-[10px] bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 font-bold px-1.5 py-0.5 rounded">Matched</span>
                        </div>
                      </div>

                      <div className="px-3 py-2 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-800/50">
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 rounded-full bg-[#84cc16]" />
                          <div>
                            <span className="font-semibold text-slate-800 dark:text-slate-200">GTBank Supplier Wire</span>
                            <span className="text-[10px] text-slate-400 dark:text-slate-400 block">Dangote Sugar Refinery Invoice #412</span>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="font-bold text-slate-800 dark:text-slate-200 font-mono">
                            -{formatFromNGN(850000)}
                          </div>
                          <span className="text-[10px] bg-blue-100 dark:bg-blue-950/60 text-[#0866FF] dark:text-blue-300 font-bold px-1.5 py-0.5 rounded">Reconciled</span>
                        </div>
                      </div>
                    </div>
                  </div>

                </div>
              </div>

              {/* Floating Dashboard Card: Bank Reconciliation */}
              <div 
                id="floating-bank-reconciliation-card"
                className="absolute -bottom-6 -left-4 sm:-left-8 sm:-bottom-8 w-64 sm:w-72 bg-white/95 dark:bg-[#0c1527]/95 backdrop-blur-md rounded-2xl p-4 border border-slate-200/90 dark:border-slate-700 shadow-2xl shadow-blue-900/15 dark:shadow-black/50 animate-in fade-in slide-in-from-bottom-3 duration-500"
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-lg bg-[#0866FF] dark:bg-blue-600 text-white flex items-center justify-center">
                      <Landmark className="w-4 h-4 text-[#84cc16]" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100">Bank Reconciliation</h4>
                      <span className="text-[10px] text-slate-400 dark:text-slate-400">All Accounts Live</span>
                    </div>
                  </div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#84cc16]/20 text-[#3f6212] dark:text-[#84cc16] border border-[#84cc16]/40">
                    Active
                  </span>
                </div>

                <div className="space-y-1.5 text-xs">
                  <div className="flex items-center justify-between py-1 border-b border-slate-100 dark:border-slate-800">
                    <span className="text-slate-500 dark:text-slate-400 font-medium">Transactions matched:</span>
                    <span className="font-bold text-slate-900 dark:text-slate-100">1,248</span>
                  </div>
                  <div className="flex items-center justify-between py-1 border-b border-slate-100 dark:border-slate-800">
                    <span className="text-slate-500 dark:text-slate-400 font-medium">Unmatched:</span>
                    <span className="font-bold text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40 px-1.5 py-0.5 rounded">18</span>
                  </div>
                  <div className="flex items-center justify-between pt-1">
                    <span className="text-slate-600 dark:text-slate-300 font-semibold">Reconciliation status:</span>
                    <span className="font-extrabold text-[#0866FF] dark:text-blue-400 text-sm">98.6%</span>
                  </div>
                </div>

                {/* Progress bar with royal blue and lemon green */}
                <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full mt-3 overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-[#0866FF] via-[#0652CC] to-[#84cc16] rounded-full" 
                    style={{ width: '98.6%' }}
                  />
                </div>
              </div>

              {/* Small floating badge on top right */}
              <div className="hidden sm:flex absolute -top-4 -right-4 items-center gap-2 bg-white/95 dark:bg-[#0c1527]/95 backdrop-blur-md px-3.5 py-2 rounded-xl border border-slate-200/80 dark:border-slate-700 shadow-lg text-xs font-bold text-[#0866FF] dark:text-blue-300">
                <Shield className="w-4 h-4 text-[#84cc16]" />
                <span>Auditor Certified 2025</span>
              </div>

            </div>
          </div>

        </div>
      </div>
    </section>
  );
};
