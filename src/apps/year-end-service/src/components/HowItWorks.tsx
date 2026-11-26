import React from 'react';
import { 
  Link2, 
  FileEdit, 
  CheckCheck, 
  Award, 
  ArrowRight, 
  Sparkles,
  ChevronRight
} from 'lucide-react';
import { HOW_IT_WORKS_STEPS } from '../data/features';
import { useLanguage } from '../context/LanguageContext';

interface HowItWorksProps {
  onOpenGetStarted: () => void;
}

export const HowItWorks: React.FC<HowItWorksProps> = ({ onOpenGetStarted }) => {
  const { t } = useLanguage();
  const iconMap: Record<string, React.ReactNode> = {
    Link2: <Link2 className="w-6 h-6 text-[#84cc16]" />,
    FileEdit: <FileEdit className="w-6 h-6 text-[#84cc16]" />,
    CheckCheck: <CheckCheck className="w-6 h-6 text-[#84cc16]" />,
    Award: <Award className="w-6 h-6 text-[#84cc16]" />,
  };

  return (
    <section 
      id="how-it-works"
      className="py-16 lg:py-24 bg-white dark:bg-[#060c18] border-b border-slate-200 dark:border-slate-800 relative overflow-hidden transition-colors duration-200"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 text-[#0f2b5c] dark:text-blue-300 text-xs font-bold mb-4 uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5 text-[#84cc16]" />
            <span>{t('howItWorks.badge')}</span>
          </div>

          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#0b1528] dark:text-white tracking-tight leading-tight mb-5 font-display">
            {t('howItWorks.heading')}
          </h2>

          <p className="text-base sm:text-lg text-slate-600 dark:text-slate-400 leading-relaxed">
            {t('howItWorks.subtitle')}
          </p>
        </div>

        {/* Desktop Horizontal Timeline & Mobile Vertical Cards */}
        <div className="relative mb-14">
          
          {/* Connecting line on desktop */}
          <div className="hidden lg:block absolute top-12 left-16 right-16 h-1 bg-gradient-to-r from-[#0f2b5c] via-[#1e40af] to-[#84cc16] -z-0 opacity-40 dark:opacity-20" />

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 relative z-10">
            {HOW_IT_WORKS_STEPS.map((step, idx) => (
              <div
                key={step.step}
                className="group rounded-3xl bg-slate-50 dark:bg-[#0b1424] hover:bg-white dark:hover:bg-[#0f1b30] p-6 border border-slate-200/90 dark:border-slate-800 hover:border-blue-300 dark:hover:border-blue-700 hover:shadow-xl transition-all duration-300 flex flex-col justify-between"
              >
                <div>
                  {/* Step indicator circle */}
                  <div className="flex items-center justify-between mb-6">
                    <div className="w-14 h-14 rounded-2xl bg-[#0f2b5c] dark:bg-blue-950/80 border border-transparent dark:border-blue-800 text-white flex items-center justify-center shadow-md group-hover:scale-110 transition-transform">
                      {iconMap[step.icon]}
                    </div>
                    <span className="text-3xl font-extrabold text-slate-300 dark:text-slate-700 group-hover:text-[#0f2b5c] dark:group-hover:text-[#84cc16] font-display transition-colors">
                      {step.step}
                    </span>
                  </div>

                  <div className="inline-block text-[10px] font-bold uppercase tracking-wider text-[#0f2b5c] dark:text-[#84cc16] bg-white dark:bg-slate-800 px-2.5 py-1 rounded-full border border-slate-200 dark:border-slate-700 mb-2 shadow-2xs">
                    {step.badge}
                  </div>

                  <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2 font-display">
                    {step.name}
                  </h3>

                  <div className="text-xs sm:text-sm font-semibold text-[#0f2b5c] dark:text-[#84cc16] mb-3 leading-snug">
                    {step.tagline}
                  </div>

                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    {step.details}
                  </p>
                </div>

                <div className="pt-4 mt-4 border-t border-slate-200/70 dark:border-slate-800 flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-slate-400">
                  <span>Phase {idx + 1} of 4</span>
                  <ChevronRight className="w-4 h-4 text-[#84cc16] group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            ))}
          </div>

        </div>

        {/* Bottom Conversion Prompt */}
        <div className="text-center">
          <button
            type="button"
            onClick={onOpenGetStarted}
            className="inline-flex items-center gap-2.5 px-8 py-4 rounded-xl bg-[#0f2b5c] dark:bg-[#84cc16] hover:bg-[#153e85] dark:hover:bg-[#9ae620] text-white dark:text-[#0b1528] text-sm font-bold shadow-lg shadow-[#0f2b5c]/25 dark:shadow-[#84cc16]/20 hover:shadow-xl transition-all"
          >
            <span>Start Your 4-Step Setup Today</span>
            <ArrowRight className="w-4 h-4 text-[#84cc16] dark:text-[#0b1528]" />
          </button>
        </div>

      </div>
    </section>
  );
};
