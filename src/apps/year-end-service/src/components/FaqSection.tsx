import React, { useState } from 'react';
import { 
  ChevronDown, 
  HelpCircle, 
  Sparkles, 
  MessageSquare, 
  PhoneCall, 
  ArrowRight 
} from 'lucide-react';
import { FAQS_DATA } from '../data/faqs';
import { useLanguage } from '../context/LanguageContext';

interface FaqSectionProps {
  onOpenConsultation: () => void;
}

export const FaqSection: React.FC<FaqSectionProps> = ({ onOpenConsultation }) => {
  const { t } = useLanguage();
  const [openIndex, setOpenIndex] = useState<number | null>(0); // First open by default

  const toggleFaq = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <section 
      id="faq-section"
      className="py-16 lg:py-24 bg-white dark:bg-[#060c18] border-b border-slate-200 dark:border-slate-800 relative transition-colors duration-200"
    >
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center mb-14">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 text-[#0f2b5c] dark:text-blue-300 text-xs font-bold mb-4 uppercase tracking-wider">
            <HelpCircle className="w-3.5 h-3.5 text-[#84cc16]" />
            <span>{t('faq.badge')}</span>
          </div>

          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#0b1528] dark:text-white tracking-tight leading-tight mb-5 font-display">
            {t('faq.heading')}
          </h2>

          <p className="text-base sm:text-lg text-slate-600 dark:text-slate-400 leading-relaxed">
            {t('faq.subtitle')}
          </p>
        </div>

        {/* Accordion list */}
        <div className="space-y-4 mb-14">
          {FAQS_DATA.map((faq, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={faq.id}
                className={`rounded-2xl border transition-all duration-200 overflow-hidden ${
                  isOpen
                    ? 'border-[#0f2b5c] dark:border-[#84cc16] bg-slate-50/70 dark:bg-[#0b1424] shadow-sm'
                    : 'border-slate-200/90 dark:border-slate-800 bg-white dark:bg-[#091120] hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <button
                  type="button"
                  onClick={() => toggleFaq(idx)}
                  className="w-full text-left px-6 py-5 flex items-center justify-between gap-4 font-display font-bold text-base sm:text-lg text-slate-900 dark:text-white focus:outline-none"
                  aria-expanded={isOpen}
                >
                  <span className="leading-snug">{faq.question}</span>
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-transform duration-200 ${
                      isOpen 
                        ? 'bg-[#0f2b5c] dark:bg-[#84cc16] text-[#84cc16] dark:text-[#0b1528] rotate-180' 
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    <ChevronDown className="w-4 h-4" />
                  </div>
                </button>

                {isOpen && (
                  <div className="px-6 pb-6 pt-1 text-sm text-slate-600 dark:text-slate-300 leading-relaxed border-t border-slate-200/50 dark:border-slate-800">
                    <p>{faq.answer}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Help box */}
        <div className="rounded-3xl bg-slate-50 dark:bg-[#0b1424] p-6 sm:p-8 border border-slate-200/90 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="space-y-1 text-center sm:text-left">
            <h4 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white font-display">
              Have specific accounting or country-specific questions?
            </h4>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              Our accounting specialists are on hand to evaluate your chart of accounts and local tax structure.
            </p>
          </div>

          <button
            type="button"
            onClick={onOpenConsultation}
            className="shrink-0 inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#0f2b5c] dark:bg-[#84cc16] hover:bg-[#153e85] dark:hover:bg-[#9ae620] text-white dark:text-[#0b1528] text-xs sm:text-sm font-bold shadow-sm transition-all"
          >
            <MessageSquare className="w-4 h-4 text-[#84cc16] dark:text-[#0b1528]" />
            <span>Speak With an Advisor</span>
          </button>
        </div>

      </div>
    </section>
  );
};
