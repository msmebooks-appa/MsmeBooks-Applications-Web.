import React, { useState, useEffect, useCallback } from 'react';
import {
  ShieldCheck,
  Lock,
  KeyRound,
  UserCheck,
  History,
  HardDriveDownload,
  FileLock2,
  Server,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

function getVisibleSecurityCards(): number {
  if (typeof window === 'undefined') return 3;
  if (window.innerWidth >= 1024) return 3;
  if (window.innerWidth >= 768) return 2;
  return 1;
}

export const SecuritySection: React.FC = () => {
  const { t } = useLanguage();
  const [visibleCount, setVisibleCount] = useState<number>(getVisibleSecurityCards);
  const [slideIndex, setSlideIndex] = useState<number>(0);

  const SECURITY_PILLARS = [
    {
      title: 'Secure Cloud Infrastructure',
      desc: 'Hosted in tier-4 ISO/IEC 27001 certified data centers with 99.99% uptime and DDoS mitigation.',
      icon: Server,
      badge: 'Enterprise Guard Active',
      highlighted: false,
    },
    {
      title: 'Role-Based Access Control',
      desc: 'Segregate permissions for cashiers, managers, owners, and external auditors with strict privileges.',
      icon: Lock,
      badge: 'Enterprise Guard Active',
      highlighted: false,
    },
    {
      title: 'Data Protection & Encryption',
      desc: '256-bit TLS encryption in transit and AES-256 encryption at rest protecting every financial record.',
      icon: ShieldCheck,
      badge: 'Enterprise Guard Active',
      highlighted: false,
    },
    {
      title: 'Controlled Accountant Access',
      desc: 'Invite chartered advisors with read-and-adjust permissions without giving banking transaction rights.',
      icon: UserCheck,
      badge: 'Enterprise Guard Active',
      highlighted: false,
    },
    {
      title: 'Immutable Activity History',
      desc: 'Comprehensive tamper-proof audit trails record who entered, updated, or approved every voucher.',
      icon: History,
      badge: 'Enterprise Guard Active',
      highlighted: false,
    },
    {
      title: 'Automated Secure Backups',
      desc: 'Automated hourly offsite snapshots with multi-region redundancy to ensure zero business data loss.',
      icon: HardDriveDownload,
      badge: 'Enterprise Guard Active',
      highlighted: false,
    },
    {
      title: 'Permission Management',
      desc: 'Granular controls over who can view bank statements, export P&L reports, or lock year-end periods.',
      icon: KeyRound,
      badge: 'Enterprise Guard Active',
      highlighted: false,
    },
    {
      title: 'African Regulatory Compliance',
      desc: 'Full compliance with Nigeria Data Protection Act (NDPA 2023), South Africa POPIA, and Kenyan Data Protection Act.',
      icon: FileLock2,
      badge: 'Statutory Legal Conformity',
      highlighted: true,
    },
  ];

  useEffect(() => {
    const onResize = () => setVisibleCount(getVisibleSecurityCards());
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const maxIndex = Math.max(0, SECURITY_PILLARS.length - visibleCount);

  useEffect(() => {
    setSlideIndex((prev) => Math.min(prev, maxIndex));
  }, [maxIndex]);

  const handlePrev = useCallback(() => {
    setSlideIndex((prev) => (prev <= 0 ? maxIndex : prev - 1));
  }, [maxIndex]);

  const handleNext = useCallback(() => {
    setSlideIndex((prev) => (prev >= maxIndex ? 0 : prev + 1));
  }, [maxIndex]);

  const gapPx = 24;

  return (
    <section
      id="security-trust-section"
      className="py-16 lg:py-24 bg-gradient-to-br from-[#0645AD] via-[#0866FF] to-[#053B94] dark:from-[#04245C] dark:via-[#063A8F] dark:to-[#041E4C] text-white relative overflow-hidden"
    >
      {/* Background ambient lighting */}
      <div className="absolute -top-40 right-10 w-96 h-96 bg-white/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-40 left-10 w-96 h-96 bg-[#B7F000]/15 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-14">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/15 border border-white/25 text-[#B7F000] text-xs font-bold mb-4 uppercase tracking-wider">
            <ShieldCheck className="w-3.5 h-3.5 text-[#B7F000]" />
            <span>{t('security.badge')}</span>
          </div>

          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-tight mb-5 font-display">
            {t('security.heading')}
          </h2>

          {/* Professional Trust Statement */}
          <p className="text-base sm:text-lg text-blue-100 leading-relaxed font-medium">
            {t('security.subtitle')}
          </p>
        </div>

        {/* Horizontal Left/Right Slider for Security Features */}
        <div className="relative mb-12">
          {maxIndex > 0 && (
            <>
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Slide security cards left"
                className="absolute -left-2 sm:-left-4 lg:-left-5 top-1/2 -translate-y-1/2 z-10 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white text-[#0866FF] hover:bg-[#B7F000] hover:text-slate-950 shadow-lg flex items-center justify-center transition-all cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>

              <button
                type="button"
                onClick={handleNext}
                aria-label="Slide security cards right"
                className="absolute -right-2 sm:-right-4 lg:-right-5 top-1/2 -translate-y-1/2 z-10 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white text-[#0866FF] hover:bg-[#B7F000] hover:text-slate-950 shadow-lg flex items-center justify-center transition-all cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </>
          )}

          <div className="overflow-hidden py-1">
            <div
              className="flex transition-transform duration-500 ease-out"
              style={{
                gap: `${gapPx}px`,
                transform: `translateX(calc(-${slideIndex} * (100% + ${gapPx}px) / ${visibleCount}))`,
              }}
            >
              {SECURITY_PILLARS.map((sec, idx) => {
                const Icon = sec.icon;
                return (
                  <div
                    key={idx}
                    style={{
                      flex: `0 0 calc((100% - ${(visibleCount - 1) * gapPx}px) / ${visibleCount})`,
                    }}
                    className={`rounded-2xl p-6 transition-all duration-200 flex flex-col justify-between min-w-0 ${
                      sec.highlighted
                        ? 'bg-white/18 border border-[#B7F000]/50 shadow-lg'
                        : 'bg-white/10 border border-white/20 hover:bg-white/15 hover:border-white/30'
                    }`}
                  >
                    <div>
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center mb-4 ${
                          sec.highlighted
                            ? 'bg-white text-[#0866FF]'
                            : 'bg-[#B7F000]/20 border border-[#B7F000]/45 text-[#B7F000]'
                        }`}
                      >
                        <Icon className="w-5 h-5" />
                      </div>
                      <h3 className="text-base font-bold text-white mb-2 font-display">
                        {sec.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-blue-100 leading-relaxed">
                        {sec.desc}
                      </p>
                    </div>

                    <div className="pt-4 mt-4 border-t border-white/15 flex items-center gap-1.5 text-[11px] font-bold text-[#B7F000]">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>{sec.badge}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Indicator Dots */}
          {maxIndex > 0 && (
            <div className="mt-6 flex items-center justify-center gap-2">
              {Array.from({ length: maxIndex + 1 }, (_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setSlideIndex(idx)}
                  aria-label={`Go to security slide ${idx + 1}`}
                  className={`h-2 rounded-full transition-all cursor-pointer ${
                    slideIndex === idx
                      ? 'w-7 bg-[#B7F000]'
                      : 'w-2 bg-white/35 hover:bg-white/60'
                  }`}
                />
              ))}
            </div>
          )}
        </div>

        {/* Security badges banner */}
        <div className="p-6 rounded-2xl bg-[#042B6E]/60 border border-white/15 flex flex-wrap items-center justify-around gap-6 text-xs text-blue-100 text-center">
          <div>
            <div className="text-sm font-bold text-white">AES-256 Bit</div>
            <span>At-Rest Storage Encryption</span>
          </div>
          <div className="w-px h-6 bg-white/20 hidden sm:block" />
          <div>
            <div className="text-sm font-bold text-white">TLS 1.3 Strict</div>
            <span>In-Transit SSL Protocol</span>
          </div>
          <div className="w-px h-6 bg-white/20 hidden sm:block" />
          <div>
            <div className="text-sm font-bold text-white">NDPA & POPIA</div>
            <span>Data Sovereignty Assured</span>
          </div>
          <div className="w-px h-6 bg-white/20 hidden sm:block" />
          <div>
            <div className="text-sm font-bold text-white">99.99% Cloud SLA</div>
            <span>Disaster Recovery Ready</span>
          </div>
        </div>
      </div>
    </section>
  );
};
