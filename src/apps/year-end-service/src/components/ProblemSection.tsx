import React, { useState, useEffect, useCallback } from 'react';
import { 
  AlertCircle, 
  XCircle, 
  CheckCircle, 
  TrendingDown, 
  ShieldAlert, 
  Sparkles,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Landmark,
  FileWarning,
  ShieldCheck
} from 'lucide-react';
import { AFRICAN_BUSINESS_CHALLENGES, COMPLIANCE_REALITIES } from '../data/features';
import { useLanguage } from '../context/LanguageContext';
import unclosedBooksImg from '../assets/images/pain_unclosed_books_audit_1795469241628.jpg';
import taxPenaltiesImg from '../assets/images/pain_tax_authority_penalties_1795469241986.jpg';
import closedAuditImg from '../assets/images/solution_msmebooks_closed_audit_1795469242403.jpg';

interface ProblemSectionProps {
  onOpenGetStarted: () => void;
}

const REALITY_IMAGES: Record<string, { src: string; alt: string }> = {
  'unclosed-books': {
    src: unclosedBooksImg,
    alt: 'Finance manager working late surrounded by unclosed accounting binders, loose receipts, and mismatched spreadsheets',
  },
  'authority-penalties': {
    src: taxPenaltiesImg,
    alt: 'Overdue government tax compliance assessment notice, statutory audit folder, and bank account restriction warning on a desk',
  },
  'closed-audit-clarity': {
    src: closedAuditImg,
    alt: 'African business founder and chartered accountant reviewing clean balanced financial closing reports on a laptop',
  },
};

function getVisibleBottlenecks(): number {
  if (typeof window === 'undefined') return 3;
  if (window.innerWidth >= 1024) return 3;
  if (window.innerWidth >= 768) return 2;
  return 1;
}

export const ProblemSection: React.FC<ProblemSectionProps> = ({ onOpenGetStarted }) => {
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState<'challenges' | 'comparison'>('challenges');
  const [visibleCount, setVisibleCount] = useState<number>(getVisibleBottlenecks);
  const [slideIndex, setSlideIndex] = useState<number>(0);

  useEffect(() => {
    const onResize = () => setVisibleCount(getVisibleBottlenecks());
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const maxSlideIndex = Math.max(0, AFRICAN_BUSINESS_CHALLENGES.length - visibleCount);

  useEffect(() => {
    setSlideIndex((prev) => Math.min(prev, maxSlideIndex));
  }, [maxSlideIndex]);

  const handlePrevSlide = useCallback(() => {
    setSlideIndex((prev) => (prev <= 0 ? maxSlideIndex : prev - 1));
  }, [maxSlideIndex]);

  const handleNextSlide = useCallback(() => {
    setSlideIndex((prev) => (prev >= maxSlideIndex ? 0 : prev + 1));
  }, [maxSlideIndex]);

  const sliderGapPx = 24;

  return (
    <section 
      id="problem-section"
      className="py-16 lg:py-24 bg-[#f8fafc] dark:bg-[#070e1b] border-b border-slate-200 dark:border-slate-800 relative overflow-hidden transition-colors duration-200"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Heading */}
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-300 text-xs font-bold mb-4 uppercase tracking-wider">
            <AlertCircle className="w-3.5 h-3.5" />
            <span>{t('problem.badge')}</span>
          </div>

          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#0b1528] dark:text-white tracking-tight leading-tight mb-5 font-display text-balance">
            {t('problem.heading')}
          </h2>

          <p className="text-base sm:text-lg text-slate-600 dark:text-slate-400 leading-relaxed">
            {t('problem.subtitle')}
          </p>
        </div>

        {/* Realistic Pains, Government Authority Penalties & MsmeBooks Resolution Visual Showcase */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-14 items-stretch">
          {COMPLIANCE_REALITIES.map((item) => {
            const media = REALITY_IMAGES[item.id];
            const isSolution = item.variant === 'solution';
            const isPenalty = item.variant === 'penalty';

            return (
              <article
                key={item.id}
                className={`rounded-3xl overflow-hidden flex flex-col justify-between transition-all duration-300 border ${
                  isSolution
                    ? 'bg-[#0866FF] text-white border-[#0652CC] dark:bg-[#0d1930] dark:border-[#84cc16]/40 shadow-xl'
                    : 'bg-white dark:bg-[#0b1424] text-slate-900 dark:text-slate-100 border-slate-200/90 dark:border-slate-800 shadow-sm hover:shadow-lg'
                }`}
              >
                <div>
                  {/* Editorial Photo Header with Fallback Container & Measured Scrim */}
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-gradient-to-br from-slate-800 to-slate-950">
                    <img
                      src={media.src}
                      alt={media.alt}
                      className="w-full h-full object-cover object-center transition-transform duration-500 hover:scale-103"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/35 to-transparent" />

                    <div className="absolute bottom-3.5 left-4 right-4 flex items-end justify-between gap-3">
                      <div>
                        <div className={`text-[11px] font-bold tracking-wide mb-1 ${
                          isSolution ? 'text-[#84cc16]' : isPenalty ? 'text-rose-300' : 'text-amber-300'
                        }`}>
                          {item.kicker}
                        </div>
                        <div className="text-xs font-semibold text-white/95 tabular-nums flex items-center gap-1.5">
                          {isSolution ? (
                            <ShieldCheck className="w-3.5 h-3.5 text-[#84cc16] shrink-0" />
                          ) : isPenalty ? (
                            <Landmark className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                          ) : (
                            <FileWarning className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                          )}
                          <span>{item.outcomeMetric}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Card Body */}
                  <div className="p-6 space-y-4">
                    <h3 className={`text-lg font-bold leading-snug font-display ${
                      isSolution ? 'text-white' : 'text-slate-900 dark:text-white'
                    }`}>
                      {item.title}
                    </h3>

                    <p className={`text-xs sm:text-sm leading-relaxed ${
                      isSolution ? 'text-slate-200' : 'text-slate-600 dark:text-slate-400'
                    }`}>
                      {item.painSummary}
                    </p>

                    {/* Authority / Fallout Bullets */}
                    <div className={`p-3.5 rounded-2xl border text-xs space-y-2 ${
                      isSolution
                        ? 'bg-white/10 border-white/15 text-slate-100'
                        : isPenalty
                        ? 'bg-rose-50/70 dark:bg-rose-950/30 border-rose-200/80 dark:border-rose-900/60 text-slate-700 dark:text-slate-300'
                        : 'bg-amber-50/70 dark:bg-amber-950/30 border-amber-200/80 dark:border-amber-900/60 text-slate-700 dark:text-slate-300'
                    }`}>
                      <div className={`font-bold flex items-center gap-1.5 ${
                        isSolution
                          ? 'text-[#84cc16]'
                          : isPenalty
                          ? 'text-rose-800 dark:text-rose-300'
                          : 'text-amber-900 dark:text-amber-300'
                      }`}>
                        {isSolution ? (
                          <CheckCircle className="w-3.5 h-3.5 shrink-0" />
                        ) : (
                          <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
                        )}
                        <span>
                          {isSolution ? 'Continuous Compliance Proof' : 'Government & Operational Exposure'}
                        </span>
                      </div>

                      <ul className="space-y-1.5">
                        {item.authorityBullets.map((bullet, bIdx) => (
                          <li key={bIdx} className="flex items-start gap-2 leading-snug">
                            <span className={`mt-1 w-1.5 h-1.5 rounded-full shrink-0 ${
                              isSolution ? 'bg-[#84cc16]' : isPenalty ? 'bg-rose-500' : 'bg-amber-500'
                            }`} />
                            <span>{bullet}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* How MsmeBooks Helps Block */}
                    <div className={`pt-2 space-y-2 text-xs ${
                      isSolution ? 'text-slate-100' : 'text-slate-700 dark:text-slate-300'
                    }`}>
                      <div className={`font-bold ${
                        isSolution ? 'text-[#84cc16]' : 'text-[#0866FF] dark:text-[#84cc16]'
                      }`}>
                        {item.msmeBooksHelpTitle}
                      </div>
                      <ul className="space-y-1.5">
                        {item.msmeBooksHelpPoints.map((fix, fIdx) => (
                          <li key={fIdx} className="flex items-start gap-2 leading-snug">
                            <CheckCircle className="w-3.5 h-3.5 text-[#84cc16] shrink-0 mt-0.5" />
                            <span>{fix}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>

                {/* Card Footer Summary */}
                <div className={`px-6 py-3.5 border-t text-[11px] font-semibold flex items-center justify-between gap-2 ${
                  isSolution
                    ? 'border-white/15 bg-white/5 text-[#a3e635]'
                    : 'border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0e192e] text-slate-600 dark:text-slate-300'
                }`}>
                  <span className="truncate">{item.penaltyHighlight}</span>
                  <button
                    type="button"
                    onClick={onOpenGetStarted}
                    className={`shrink-0 inline-flex items-center gap-1 font-bold hover:underline whitespace-nowrap ${
                      isSolution ? 'text-white' : 'text-[#0866FF] dark:text-[#84cc16]'
                    }`}
                  >
                    <span>Fix Now</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>

        {/* View Switcher: Grid View vs Interactive Comparison */}
        <div className="flex justify-center mb-10">
          <div className="inline-flex p-1 rounded-xl bg-slate-200/80 dark:bg-slate-800 border border-slate-300/60 dark:border-slate-700">
            <button
              type="button"
              onClick={() => setActiveTab('challenges')}
              className={`px-4 py-2 text-xs font-bold rounded-lg transition-all whitespace-nowrap ${
                activeTab === 'challenges'
                  ? 'bg-white dark:bg-[#0866FF] text-[#0866FF] dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              6 Compliance & Closing Bottlenecks
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('comparison')}
              className={`px-4 py-2 text-xs font-bold rounded-lg transition-all whitespace-nowrap ${
                activeTab === 'comparison'
                  ? 'bg-[#0866FF] dark:bg-blue-600 text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Manual Chaos vs. MsmeBooks
            </button>
          </div>
        </div>

        {/* Mode 1: The 6 Common African Business Challenges (Horizontal Left/Right Slider) */}
        {activeTab === 'challenges' && (
          <div className="relative mb-12 animate-in fade-in duration-300">
            {maxSlideIndex > 0 && (
              <>
                <button
                  type="button"
                  onClick={handlePrevSlide}
                  aria-label="Slide bottlenecks left"
                  className="absolute -left-2 sm:-left-4 lg:-left-5 top-1/2 -translate-y-1/2 z-10 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white dark:bg-[#0b1424] border border-slate-200 dark:border-slate-700 text-[#0866FF] dark:text-[#84cc16] hover:bg-[#0866FF] hover:text-white dark:hover:bg-[#84cc16] dark:hover:text-[#0b1528] shadow-lg flex items-center justify-center transition-all cursor-pointer"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={handleNextSlide}
                  aria-label="Slide bottlenecks right"
                  className="absolute -right-2 sm:-right-4 lg:-right-5 top-1/2 -translate-y-1/2 z-10 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white dark:bg-[#0b1424] border border-slate-200 dark:border-slate-700 text-[#0866FF] dark:text-[#84cc16] hover:bg-[#0866FF] hover:text-white dark:hover:bg-[#84cc16] dark:hover:text-[#0b1528] shadow-lg flex items-center justify-center transition-all cursor-pointer"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </>
            )}

            <div className="overflow-hidden py-2">
              <div
                className="flex transition-transform duration-500 ease-out"
                style={{
                  gap: `${sliderGapPx}px`,
                  transform: `translateX(calc(-${slideIndex} * (100% + ${sliderGapPx}px) / ${visibleCount}))`,
                }}
              >
                {AFRICAN_BUSINESS_CHALLENGES.map((item, index) => (
                  <div
                    key={index}
                    style={{
                      flex: `0 0 calc((100% - ${(visibleCount - 1) * sliderGapPx}px) / ${visibleCount})`,
                    }}
                    className="group relative rounded-2xl bg-white dark:bg-[#0b1424] p-6 border border-slate-200/80 dark:border-slate-800 hover:border-[#0866FF]/60 dark:hover:border-blue-600 hover:shadow-xl transition-all duration-300 flex flex-col justify-between min-w-0"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-4">
                        <div className="w-10 h-10 rounded-xl bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 group-hover:bg-[#0866FF] group-hover:text-white flex items-center justify-center transition-colors">
                          <XCircle className="w-5 h-5" />
                        </div>
                        <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 text-right">
                          {item.authorityTrigger}
                        </span>
                      </div>

                      <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2 font-display">
                        {item.title}
                      </h3>

                      <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mb-4 leading-relaxed">
                        {item.problem}
                      </p>

                      <div className="p-3 rounded-xl bg-rose-50/70 dark:bg-rose-950/35 border border-rose-200/70 dark:border-rose-900/60 mb-3 text-xs">
                        <div className="font-bold text-rose-900 dark:text-rose-300 flex items-center gap-1.5 mb-1">
                          <TrendingDown className="w-3.5 h-3.5 text-rose-700 dark:text-rose-400 shrink-0" />
                          <span>Regulatory & Business Penalty:</span>
                        </div>
                        <p className="text-rose-900/85 dark:text-rose-200/90 leading-normal">
                          {item.consequence}
                        </p>
                        <div className="mt-1.5 pt-1.5 border-t border-rose-200/60 dark:border-rose-800/50 text-[11px] font-bold text-rose-800 dark:text-rose-300">
                          {item.penaltyImpact}
                        </div>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-slate-100 dark:border-slate-800 text-xs space-y-1">
                      <div className="font-bold text-[#0866FF] dark:text-[#84cc16] flex items-center gap-1.5">
                        <CheckCircle className="w-3.5 h-3.5 text-[#84cc16] shrink-0" />
                        <span>How MsmeBooks Helps</span>
                      </div>
                      <p className="text-slate-600 dark:text-slate-300 leading-snug">
                        {item.solution}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {maxSlideIndex > 0 && (
              <div className="mt-5 flex items-center justify-center gap-2">
                {Array.from({ length: maxSlideIndex + 1 }, (_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setSlideIndex(idx)}
                    aria-label={`Go to bottleneck slide ${idx + 1}`}
                    className={`h-2 rounded-full transition-all cursor-pointer ${
                      slideIndex === idx
                        ? 'w-7 bg-[#0866FF] dark:bg-[#84cc16]'
                        : 'w-2 bg-slate-300 dark:bg-slate-700 hover:bg-slate-400'
                    }`}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {/* Mode 2: Interactive Before vs After Comparison */}
        {activeTab === 'comparison' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12 animate-in fade-in duration-300">
            
            {/* The Old Manual Way */}
            <div className="rounded-3xl bg-white dark:bg-[#0b1424] border border-rose-200 dark:border-rose-900/60 p-6 sm:p-8 shadow-xs">
              <div className="flex items-center justify-between pb-4 border-b border-rose-100 dark:border-rose-900/60 mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-rose-100 dark:bg-rose-950/80 text-rose-700 dark:text-rose-400 flex items-center justify-center">
                    <XCircle className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white">Unclosed Books & Penalty Exposure</h3>
                    <p className="text-xs text-rose-600 dark:text-rose-400 font-semibold">Delayed Filings, Disallowed Credits & Bank Liens</p>
                  </div>
                </div>
                <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-rose-50 dark:bg-rose-950/80 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800">
                  High Penalty Risk
                </span>
              </div>

              <div className="space-y-4 text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                <div className="flex items-start gap-3 p-3 rounded-xl bg-rose-50/40 dark:bg-rose-950/30 border border-rose-100 dark:border-rose-900/50">
                  <XCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-slate-800 dark:text-slate-200 block">Open prior-year ledgers block growth capital:</strong>
                    Banks and institutional tenders turn down credit applications because fiscal accounts remain unclosed and unaudited.
                  </div>
                </div>

                <div className="flex items-start gap-3 p-3 rounded-xl bg-rose-50/40 dark:bg-rose-950/30 border border-rose-100 dark:border-rose-900/50">
                  <XCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-slate-800 dark:text-slate-200 block">Disallowed VAT & missing eTIMS / tax invoices:</strong>
                    Lost thermal receipts and unverified supplier TINs result in rejected input tax credits and retroactive tax bills.
                  </div>
                </div>

                <div className="flex items-start gap-3 p-3 rounded-xl bg-rose-50/40 dark:bg-rose-950/30 border border-rose-100 dark:border-rose-900/50">
                  <XCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-slate-800 dark:text-slate-200 block">Compounding FIRS / KRA / GRA / SARS penalties:</strong>
                    Missed monthly VAT, WHT, and PAYE remittance dates incur 10% flat fines, daily default interest, and TCC blocks.
                  </div>
                </div>

                <div className="flex items-start gap-3 p-3 rounded-xl bg-rose-50/40 dark:bg-rose-950/30 border border-rose-100 dark:border-rose-900/50">
                  <XCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-slate-800 dark:text-slate-200 block">Emergency audit clean-up surcharges:</strong>
                    External accountants bill steep rush fees to untangle 12 months of spreadsheet errors and bank discrepancies.
                  </div>
                </div>
              </div>
            </div>

            {/* The MsmeBooks Way */}
            <div className="rounded-3xl bg-gradient-to-br from-[#0866FF] to-[#0652CC] text-white p-6 sm:p-8 shadow-xl relative overflow-hidden">
              <div className="absolute top-0 right-0 w-64 h-64 bg-[#84cc16]/10 rounded-full blur-3xl pointer-events-none" />

              <div className="flex items-center justify-between pb-4 border-b border-white/15 mb-6 relative z-10">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#84cc16] text-[#0866FF] flex items-center justify-center font-bold">
                    <CheckCircle className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-white">The MsmeBooks Way</h3>
                    <p className="text-xs text-[#84cc16] font-semibold">Closed On Time, Verified & Penalty-Free</p>
                  </div>
                </div>
                <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-[#84cc16]/20 text-[#a3e635] border border-[#84cc16]/30">
                  99.4% Filing Ready
                </span>
              </div>

              <div className="space-y-4 text-xs sm:text-sm text-slate-200 relative z-10">
                <div className="flex items-start gap-3 p-3 rounded-xl bg-white/10 border border-white/10">
                  <CheckCircle className="w-4 h-4 text-[#84cc16] shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-white block">Guided 5-Step Year-End Account Closure:</strong>
                    Review accruals, lock historical fiscal periods, and export IFRS-ready financial statements in under 4 days.
                  </div>
                </div>

                <div className="flex items-start gap-3 p-3 rounded-xl bg-white/10 border border-white/10">
                  <CheckCircle className="w-4 h-4 text-[#84cc16] shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-white block">Audit-proof digital receipt & TIN archive:</strong>
                    Every expense receipt, invoice, and vendor tax ID links directly to immutable double-entry ledger vouchers.
                  </div>
                </div>

                <div className="flex items-start gap-3 p-3 rounded-xl bg-white/10 border border-white/10">
                  <CheckCircle className="w-4 h-4 text-[#84cc16] shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-white block">Proactive statutory deadline & tax alerts:</strong>
                    Automated VAT, WHT, and PAYE schedules prevent late filings, account garnishments, and TCC holds.
                  </div>
                </div>

                <div className="flex items-start gap-3 p-3 rounded-xl bg-white/10 border border-white/10">
                  <CheckCircle className="w-4 h-4 text-[#84cc16] shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-white block">Live external CPA & auditor collaboration:</strong>
                    Accountants sign off adjustment journals directly inside MsmeBooks—zero spreadsheet confusion.
                  </div>
                </div>
              </div>
            </div>

          </div>
        )}

        {/* Transition Visual Callout */}
        <div className="rounded-2xl bg-white dark:bg-[#0c1628] p-6 sm:p-8 border border-slate-200/80 dark:border-slate-800 shadow-sm flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-[#0866FF] dark:bg-blue-900/60 text-[#84cc16] flex items-center justify-center shrink-0">
              <Sparkles className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                Close your books before regulators or auditors come knocking.
              </h4>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                Join 18,500+ African businesses avoiding tax penalties and maintaining audit-ready ledgers with MsmeBooks.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenGetStarted}
            className="shrink-0 inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#0866FF] dark:bg-[#84cc16] hover:bg-[#0652CC] dark:hover:bg-[#9ae620] text-white dark:text-[#0b1528] text-xs sm:text-sm font-bold shadow-md hover:shadow-lg transition-all whitespace-nowrap"
          >
            <span>Close Your Books Today</span>
            <ArrowRight className="w-4 h-4 text-[#84cc16] dark:text-[#0b1528]" />
          </button>
        </div>

      </div>
    </section>
  );
};
