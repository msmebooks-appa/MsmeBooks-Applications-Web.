import React from 'react';
import { TESTIMONIALS } from '../data/testimonials';
import { useLanguage } from '../context/LanguageContext';
import { Quote, CheckCircle2, ShieldCheck } from 'lucide-react';

export const TestimonialsSection: React.FC = () => {
  const { t } = useLanguage();

  return (
    <section className="py-20 bg-slate-50 dark:bg-[#071322] border-t border-slate-200/80 dark:border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-14">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-lime-100 dark:bg-lime-950/60 text-lime-800 dark:text-lime-300 border border-lime-300 dark:border-lime-700/60 uppercase tracking-wider mb-3">
            <ShieldCheck className="w-3.5 h-3.5" />
            {t('testimonials.badge', 'Verified Success Stories')}
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            {t('testimonials.heading', 'Loved by business owners and certified accountants across Africa.')}
          </h2>
          <p className="mt-3 text-base text-slate-600 dark:text-slate-400">
            {t('testimonials.subtitle', 'See how enterprises cut reconciliation time by 85% and eliminate year-end closing stress.')}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {TESTIMONIALS.map((item) => (
            <div
              key={item.id}
              className="p-6 rounded-2xl bg-white dark:bg-[#0A1B30] border border-slate-200/80 dark:border-slate-800 shadow-sm flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-2xl">{item.countryFlag}</span>
                  <Quote className="w-6 h-6 text-lime-500 opacity-60" />
                </div>
                <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed italic">
                  "{item.quote}"
                </p>
                {item.metricsHighlight && (
                  <div className="mt-4 p-2.5 rounded-xl bg-lime-50 dark:bg-lime-950/40 border border-lime-200 dark:border-lime-900 text-xs font-semibold text-lime-900 dark:text-lime-300">
                    ⭐ {item.metricsHighlight}
                  </div>
                )}
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center gap-3">
                {item.avatar && (
                  <img
                    src={item.avatar}
                    alt={item.name}
                    className="w-10 h-10 rounded-full object-cover border border-slate-200 dark:border-slate-700"
                  />
                )}
                <div>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                    {item.name}
                    {item.verified && (
                      <CheckCircle2 className="w-3.5 h-3.5 text-blue-500" />
                    )}
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {item.role} • {item.company}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
