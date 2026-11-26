import React, { useState, useEffect } from 'react';
import { ArrowUp } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export const BackToTopButton: React.FC = () => {
  const { t } = useLanguage();
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsVisible(window.scrollY > 600);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  };

  return (
    <button
      id="floating-back-to-top-button"
      type="button"
      onClick={scrollToTop}
      aria-label={t('backToTop.ariaLabel', 'Scroll back to top of page')}
      title={t('backToTop.label', 'Back to Top')}
      className={`fixed bottom-[148px] sm:bottom-[92px] right-4 sm:right-6 z-40 group flex items-center gap-2 px-3.5 py-2.5 rounded-full border backdrop-blur-md shadow-xl transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-[#84cc16]/60 bg-white/95 dark:bg-[#111827]/95 text-[#0f2b5c] dark:text-[#84cc16] border-slate-200/90 dark:border-slate-700/80 hover:border-[#0f2b5c]/40 dark:hover:border-[#84cc16]/60 hover:bg-slate-50 dark:hover:bg-[#182235] hover:-translate-y-1 active:scale-95 ${
        isVisible
          ? 'opacity-100 translate-y-0 pointer-events-auto'
          : 'opacity-0 translate-y-4 pointer-events-none'
      }`}
    >
      <div className="w-6 h-6 rounded-full bg-[#0f2b5c]/10 dark:bg-[#84cc16]/15 flex items-center justify-center group-hover:bg-[#0f2b5c] dark:group-hover:bg-[#84cc16] group-hover:text-white dark:group-hover:text-[#0b1528] transition-colors">
        <ArrowUp className="w-3.5 h-3.5 stroke-[2.5] group-hover:-translate-y-0.5 transition-transform" />
      </div>
      <span className="hidden sm:inline text-xs font-bold tracking-tight text-slate-800 dark:text-slate-100 pr-0.5">
        {t('backToTop.label', 'Back to Top')}
      </span>
    </button>
  );
};
