import React from 'react';
import { useLanguage } from '../context/LanguageContext';
import { ArrowRight, Calendar, ShieldCheck, CheckCircle2, Sparkles } from 'lucide-react';

interface CtaSectionProps {
  onOpenGetStarted: (planName?: string) => void;
  onOpenConsultation: () => void;
}

export const CtaSection: React.FC<CtaSectionProps> = ({
  onOpenGetStarted,
  onOpenConsultation,
}) => {
  const { t } = useLanguage();

  return (
    <section className="py-20 bg-gradient-to-br from-[#0f2b5c] via-[#102a54] to-[#071322] text-white relative overflow-hidden">
      {/* Decorative background glow */}
      <div className="absolute top-0 right-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-1/4 w-96 h-96 bg-lime-400/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 relative text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-lime-400 border border-white/15 text-xs font-bold uppercase tracking-wider mb-6">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Pan-African Financial Peace of Mind</span>
        </div>

        <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-tight">
          {t('cta.heading', 'Ready to bring clarity, calm, and compliance to your business finances?')}
        </h2>

        <p className="mt-5 text-base sm:text-lg text-slate-300 max-w-2xl mx-auto leading-relaxed">
          {t('cta.subtitle', 'Join over 18,500 African enterprises that close their books on time, avoid tax penalties, and make confident business decisions.')}
        </p>

        {/* Action Buttons */}
        <div className="mt-9 flex flex-col sm:flex-row items-center justify-center gap-4">
          <button
            type="button"
            onClick={() => onOpenGetStarted('Growth')}
            className="w-full sm:w-auto px-8 py-4 rounded-xl bg-gradient-to-r from-lime-400 to-lime-500 hover:from-lime-300 hover:to-lime-400 text-slate-950 font-black text-sm shadow-xl shadow-lime-500/20 hover:scale-105 active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>{t('cta.primaryBtn', 'Start Your 14-Day Free Trial')}</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onOpenConsultation}
            className="w-full sm:w-auto px-7 py-4 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white font-bold text-sm transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <Calendar className="w-4 h-4 text-lime-400" />
            <span>{t('cta.secondaryBtn', 'Schedule 1-on-1 Consultation')}</span>
          </button>
        </div>

        {/* Trust bullet points */}
        <div className="mt-8 pt-6 border-t border-white/10 flex flex-wrap items-center justify-center gap-6 text-xs text-slate-300">
          <span className="flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-lime-400" />
            {t('cta.noCreditCard', 'No credit card required')}
          </span>
          <span className="flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-lime-400" />
            {t('cta.setupTime', 'Setup takes under 3 minutes')}
          </span>
          <span className="flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-lime-400" />
            {t('cta.cancelAnytime', 'Cancel anytime')}
          </span>
        </div>
      </div>
    </section>
  );
};
