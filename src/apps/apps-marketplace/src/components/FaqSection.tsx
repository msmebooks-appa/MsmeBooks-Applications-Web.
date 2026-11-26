import React, { useState } from 'react';
import { MARKETPLACE_FAQS } from '../data/marketplaceData';
import { ChevronDown, HelpCircle } from 'lucide-react';

export const FaqSection: React.FC = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const toggleFaq = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <section id="faqs-section" className="py-16 bg-white dark:bg-[#070D1D] border-b border-slate-200/80 dark:border-slate-800 transition-colors duration-200">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#0A58CA] dark:text-[#84CC16] mb-2">
            <HelpCircle className="w-3.5 h-3.5 text-[#84CC16]" />
            <span>CLARITY & ASSISTANCE</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Frequently Asked Questions
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-2">
            Everything you need to know about discovering, activating, and managing applications in the MsmeBooks ecosystem.
          </p>
        </div>

        {/* Accordion List */}
        <div className="space-y-3">
          {MARKETPLACE_FAQS.map((faq, idx) => {
            const isOpen = openIndex === idx;

            return (
              <div
                key={idx}
                className="rounded-2xl border border-slate-200/90 dark:border-slate-800 overflow-hidden transition-all bg-white dark:bg-[#0F1B33]"
              >
                <button
                  type="button"
                  onClick={() => toggleFaq(idx)}
                  className="w-full p-5 text-left flex items-center justify-between gap-4 hover:bg-slate-50/70 dark:hover:bg-[#142344] transition-colors cursor-pointer"
                  aria-expanded={isOpen}
                >
                  <span className="text-sm sm:text-base font-bold text-slate-900 dark:text-white leading-snug">
                    {faq.question}
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-slate-400 dark:text-slate-500 shrink-0 transition-transform duration-200 ${
                      isOpen ? 'rotate-180 text-[#0A58CA] dark:text-[#84CC16]' : ''
                    }`}
                  />
                </button>

                {isOpen && (
                  <div className="px-5 pb-5 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed border-t border-slate-100 dark:border-slate-800/80 pt-3">
                    {faq.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="mt-8 p-4 bg-slate-50 dark:bg-[#0F1B33] rounded-2xl border border-slate-200 dark:border-slate-800 text-center text-xs text-slate-600 dark:text-slate-300">
          <span>Still have questions about integrations? </span>
          <a
            href="https://www.msmebooks.org/contact"
            target="_blank"
            rel="noreferrer"
            className="font-bold text-[#0A58CA] dark:text-[#84CC16] hover:underline ml-1"
          >
            Contact our Customer Success & Integration Specialists
          </a>
        </div>
      </div>
    </section>
  );
};
