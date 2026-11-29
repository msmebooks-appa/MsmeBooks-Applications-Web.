import React, { useState, useEffect, useCallback } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { ChevronUp, ChevronDown } from 'lucide-react';

const PAGE_SECTIONS = [
  { id: 'hero', label: 'Hero' },
  { id: 'bulk-tiers', label: 'Tiers' },
  { id: 'marketplace', label: 'Catalog' },
  { id: 'package-builder', label: 'Builder' },
  { id: 'calculator', label: 'Calculator' },
  { id: 'faqs', label: 'FAQs' },
];

export const ScrollNavigationController: React.FC = () => {
  const { t } = useLanguage();
  const [isAtTop, setIsAtTop] = useState(true);
  const [isAtBottom, setIsAtBottom] = useState(false);
  const [activeSectionId, setActiveSectionId] = useState<string>('hero');

  const updateScrollBounds = useCallback(() => {
    const scrollY = window.scrollY;
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    setIsAtTop(scrollY <= 24);
    setIsAtBottom(maxScroll > 0 && scrollY >= maxScroll - 24);

    const probeY = scrollY + window.innerHeight * 0.35;
    let current = 'hero';
    for (const sec of PAGE_SECTIONS) {
      const el = document.getElementById(sec.id);
      if (el && el.offsetTop <= probeY) {
        current = sec.id;
      }
    }
    setActiveSectionId(current);
  }, []);

  useEffect(() => {
    window.addEventListener('scroll', updateScrollBounds, { passive: true });
    window.addEventListener('resize', updateScrollBounds, { passive: true });
    updateScrollBounds();
    return () => {
      window.removeEventListener('scroll', updateScrollBounds);
      window.removeEventListener('resize', updateScrollBounds);
    };
  }, [updateScrollBounds]);

  const handleScrollUp = () => {
    const step = Math.round(window.innerHeight * 0.78);
    const target = Math.max(0, window.scrollY - step);
    window.scrollTo({ top: target, behavior: 'smooth' });
  };

  const handleScrollDown = () => {
    const step = Math.round(window.innerHeight * 0.78);
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const target = Math.min(maxScroll, window.scrollY + step);
    window.scrollTo({ top: target, behavior: 'smooth' });
  };

  const jumpToSection = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <nav
      aria-label={t('scrollGuide.controllerTitle')}
      className="hidden lg:flex fixed left-3 sm:left-4 top-1/2 -translate-y-1/2 z-40 flex-col items-center select-none"
    >
      <div className="bg-white/95 dark:bg-slate-900/95 backdrop-blur-md rounded-2xl p-1.5 border border-slate-200 dark:border-slate-750 shadow-xl flex flex-col items-center gap-1 transition-colors duration-200">
        <button
          type="button"
          onClick={handleScrollUp}
          disabled={isAtTop}
          title={t('scrollGuide.scrollUp')}
          aria-label={t('scrollGuide.scrollUp')}
          className="w-9 h-9 rounded-xl flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-blue-50 dark:hover:bg-slate-800 hover:text-blue-700 dark:hover:text-lime-400 disabled:opacity-30 disabled:pointer-events-none transition-all cursor-pointer group focus:outline-hidden focus:ring-2 focus:ring-blue-600 dark:focus:ring-lime-400"
        >
          <ChevronUp className="w-5 h-5 group-hover:-translate-y-0.5 transition-transform" />
        </button>

        {/* Smart-Sticky Section Quick-Jump Indicators */}
        <div className="hidden md:flex flex-col items-center gap-1.5 py-1.5 px-0.5 border-y border-slate-200 dark:border-slate-750">
          {PAGE_SECTIONS.map((sec) => {
            const isActive = activeSectionId === sec.id;
            return (
              <button
                key={sec.id}
                type="button"
                onClick={() => jumpToSection(sec.id)}
                title={`Jump to ${sec.label}`}
                aria-label={`Jump to ${sec.label}`}
                className="group relative flex items-center justify-center p-1 cursor-pointer"
              >
                <span
                  className={`rounded-full transition-all ${
                    isActive
                      ? 'w-2.5 h-2.5 bg-blue-700 dark:bg-lime-400 ring-2 ring-blue-200 dark:ring-lime-400/30'
                      : 'w-1.5 h-1.5 bg-slate-300 dark:bg-slate-600 group-hover:bg-blue-500 dark:group-hover:bg-lime-300'
                  }`}
                />
                <span className="pointer-events-none opacity-0 group-hover:opacity-100 absolute left-8 px-2 py-0.5 rounded-md bg-slate-900 dark:bg-slate-800 text-white text-[10px] font-bold whitespace-nowrap shadow-md transition-opacity">
                  {sec.label}
                </span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={handleScrollDown}
          disabled={isAtBottom}
          title={t('scrollGuide.scrollDown')}
          aria-label={t('scrollGuide.scrollDown')}
          className="w-9 h-9 rounded-xl flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-blue-50 dark:hover:bg-slate-800 hover:text-blue-700 dark:hover:text-lime-400 disabled:opacity-30 disabled:pointer-events-none transition-all cursor-pointer group focus:outline-hidden focus:ring-2 focus:ring-blue-600 dark:focus:ring-lime-400"
        >
          <ChevronDown className="w-5 h-5 group-hover:translate-y-0.5 transition-transform" />
        </button>
      </div>
    </nav>
  );
};
