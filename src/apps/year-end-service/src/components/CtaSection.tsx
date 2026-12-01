import React from 'react';
import { useLanguage } from '../context/LanguageContext';
import { ArrowRight, Calendar, CheckCircle2, Sparkles } from 'lucide-react';

interface CtaSectionProps {
  onOpenGetStarted: (planName?: string) => void;
  onOpenConsultation: () => void;
}

export const CtaSection: React.FC<CtaSectionProps> = ({
  onOpenConsultation,
}) => {
  const { t } = useLanguage();

  return (
    <section className="py-20 bg-gradient-to-br from-[#0866FF] via-[#0652CC] to-[#0046B8] text-white relative overflow-hidden">
      {/* Decorative background glow */}
      <div className="absolute top-0 right-1/4 w-96 h-96 bg-white/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-1/4 w-96 h-96 bg-[#B7F000]/15 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 relative text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 text-[#B7F000] border border-white/20 text-xs font-bold uppercase tracking-wider mb-6">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Pan-African Financial Peace of Mind</span>
        </div>

        <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-tight font-display">
          {t('cta.heading', 'Ready to bring clarity, calm, and compliance to your business finances?')}
        </h2>

        <p className="mt-5 text-base sm:text-lg text-blue-100 max-w-2xl mx-auto leading-relaxed">
          {t('cta.subtitle', 'Join over 18,500 African enterprises that close their books on time, avoid tax penalties, and make confident business decisions.')}
        </p>

        {/* Action Buttons (Linked to updated Sign Up/Sign In & Unified Consultation Form) */}
        <div className="mt-9 flex flex-col sm:flex-row items-center justify-center gap-4">
          <a
            href="/get-started"
            className="w-full sm:w-auto px-8 py-4 rounded-xl bg-gradient-to-r from-[#84cc16] to-[#a3e635] hover:from-[#9ae620] hover:to-[#b7f000] text-slate-950 font-black text-sm shadow-xl shadow-black/15 hover:scale-105 active:scale-95 transition-all flex items-center justify-center gap-2"
          >
            <span>{t('cta.primaryBtn', 'Start Your 14-Day Free Trial')}</span>
            <ArrowRight className="w-4 h-4" />
          </a>

          <button
            type="button"
            onClick={onOpenConsultation}
            className="w-full sm:w-auto px-7 py-4 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 text-white font-bold text-sm transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <Calendar className="w-4 h-4 text-[#B7F000]" />
            <span>{t('cta.secondaryBtn', 'Schedule 1-on-1 Consultation')}</span>
          </button>
        </div>

        {/* Trust bullet points */}
        <div className="mt-8 pt-6 border-t border-white/15 flex flex-wrap items-center justify-center gap-6 text-xs text-blue-100">
          <span className="flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-[#B7F000]" />
            No complicated setup
          </span>
          <span className="flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-[#B7F000]" />
            Cloud-based
          </span>
          <span className="flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-[#B7F000]" />
            Built for growing businesses
          </span>
        </div>
      </div>
    </section>
  );
};
