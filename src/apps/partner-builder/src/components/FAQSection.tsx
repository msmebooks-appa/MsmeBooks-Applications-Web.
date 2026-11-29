import React, { useState } from 'react';
import { FAQ_ITEMS, FaqCategory } from '../data/partnersData';
import { ChevronDown, Search, MessageSquare, ArrowRight } from 'lucide-react';

interface FAQSectionProps {
  onOpenContact?: () => void;
}

const CATEGORIES: ('All' | FaqCategory)[] = [
  'All',
  'General',
  'Commissions',
  'Support & Tools',
  'Requirements'
];

export const FAQSection: React.FC<FAQSectionProps> = ({ onOpenContact }) => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<'All' | FaqCategory>('All');

  const filteredFaqs = FAQ_ITEMS.filter((item) => {
    const matchesCat = activeCategory === 'All' || item.category === activeCategory;
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q || item.q.toLowerCase().includes(q) || item.a.toLowerCase().includes(q);
    return matchesCat && matchesSearch;
  });

  return (
    <section
      id="faq"
      className="py-20 lg:py-28 bg-white dark:bg-[#061F4A] border-b border-slate-200 dark:border-blue-900/60 transition-colors"
    >
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 dark:bg-blue-950/80 text-[#0A3981] dark:text-sky-300 border border-blue-200 dark:border-blue-800 text-xs font-bold uppercase tracking-wider mb-4">
            Knowledge Base &amp; Answers
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-[#0A3981] dark:text-white tracking-tight mb-4">
            Frequently Asked Questions
          </h2>
          <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 font-normal">
            Everything you need to know about partner eligibility, membership tiers, commission payouts, badge accreditations, and multi-tenant support.
          </p>
        </div>

        {/* Category Filter Pills */}
        <div className="flex flex-wrap items-center justify-center gap-2 mb-6">
          {CATEGORIES.map((cat) => {
            const isActive = activeCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setActiveCategory(cat);
                  setOpenIndex(0);
                }}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all border cursor-pointer ${
                  isActive
                    ? 'bg-[#0A3981] dark:bg-[#8CE600] text-white dark:text-[#061F4A] border-transparent shadow-sm'
                    : 'bg-slate-50 dark:bg-[#0A2552] text-slate-600 dark:text-slate-300 border-slate-200 dark:border-blue-800 hover:bg-slate-100 dark:hover:bg-blue-900/40'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* Search bar inside FAQ */}
        <div className="relative max-w-xl mx-auto mb-10">
          <Search className="w-4 h-4 text-slate-400 dark:text-sky-400 absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search questions (e.g. commission payout, badges, POS agents, certification)..."
            className="w-full pl-11 pr-4 py-3 text-xs sm:text-sm bg-slate-50 dark:bg-[#0A2552] border border-slate-300 dark:border-blue-800 rounded-xl text-slate-800 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0A3981] dark:focus:ring-[#8CE600]"
          />
        </div>

        {/* Accordion List */}
        <div className="space-y-3">
          {filteredFaqs.map((faq, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={`${faq.q}-${idx}`}
                className="bg-white dark:bg-[#0A2552] rounded-2xl border border-slate-200 dark:border-blue-800/80 overflow-hidden shadow-sm transition-colors"
              >
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  className="w-full flex items-center justify-between p-5 text-left gap-4 hover:bg-slate-50 dark:hover:bg-[#0c2e64] transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="hidden sm:inline-block px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-blue-50 dark:bg-[#061F4A] text-[#0A3981] dark:text-[#8CE600] border border-blue-100 dark:border-blue-800 shrink-0">
                      {faq.category}
                    </span>
                    <span className="text-sm sm:text-base font-bold text-slate-900 dark:text-white leading-snug">
                      {faq.q}
                    </span>
                  </div>
                  <ChevronDown
                    className={`w-5 h-5 text-[#0A3981] dark:text-[#8CE600] shrink-0 transition-transform duration-200 ${
                      isOpen ? 'transform rotate-180' : ''
                    }`}
                  />
                </button>

                {isOpen && (
                  <div className="px-5 pb-5 pt-3 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed border-t border-slate-100 dark:border-blue-900/60 bg-slate-50/50 dark:bg-[#072147]/80">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}

          {filteredFaqs.length === 0 && (
            <div className="text-center py-10 bg-slate-50 dark:bg-[#0A2552] rounded-2xl border border-slate-200 dark:border-blue-800 text-slate-500 dark:text-slate-400 text-xs sm:text-sm">
              No matching questions found for &quot;{searchQuery}&quot;.
            </div>
          )}
        </div>

        {/* Specialized Partner Inquiry Banner -> Direct Channel Director Modal */}
        <div className="mt-12 rounded-2xl bg-blue-50/80 dark:bg-[#0A2552] border border-blue-200/80 dark:border-blue-800 p-5 sm:p-6 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-sm">
          <div className="flex items-center gap-4 text-center sm:text-left">
            <div className="w-12 h-12 rounded-xl bg-[#0F4C81] dark:bg-[#061F4A] text-white dark:text-[#8CE600] flex items-center justify-center shrink-0 shadow-sm border border-blue-700/30">
              <MessageSquare className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-extrabold text-[#0A192F] dark:text-white">
                Have a specialized partner inquiry?
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-0.5">
                Our partner solutions team can structure bespoke multi-tenant or national distribution agreements.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onOpenContact && onOpenContact()}
            className="w-full sm:w-auto whitespace-nowrap inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#0F4C81] hover:bg-[#0A3861] dark:bg-[#8CE600] dark:hover:bg-[#9be81c] text-white dark:text-[#061F4A] font-bold text-xs sm:text-sm shadow-md transition-all cursor-pointer shrink-0"
          >
            <span>Speak to Channel Director</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </section>
  );
};
