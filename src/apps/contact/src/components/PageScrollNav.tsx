import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { ChevronUp, ChevronDown, ChevronsUp, ChevronsDown } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

interface SectionTarget {
  id: string;
  labelKey: string;
  fallbackLabel: string;
}

export const PageScrollNav: React.FC = () => {
  const { language } = useLanguage();
  const [activeSectionId, setActiveSectionId] = useState<string>('hero');
  const [scrollProgress, setScrollProgress] = useState<number>(0);
  const [isAtTop, setIsAtTop] = useState<boolean>(true);
  const [isAtBottom, setIsAtBottom] = useState<boolean>(false);
  const [hoveredSection, setHoveredSection] = useState<string | null>(null);

  const sections: SectionTarget[] = useMemo(
    () => [
      { id: 'hero', labelKey: 'hero', fallbackLabel: 'Overview' },
      { id: 'quick-options', labelKey: 'quick', fallbackLabel: 'Quick Contact' },
      { id: 'security-compliance', labelKey: 'security', fallbackLabel: 'Security & Compliance' },
      { id: 'contact-form', labelKey: 'form', fallbackLabel: 'Send Message' },
      { id: 'direct-contact', labelKey: 'direct', fallbackLabel: 'Direct Channels' },
      { id: 'pan-africa', labelKey: 'presence', fallbackLabel: 'Pan-African Hubs' },
      { id: 'success-stories', labelKey: 'stories', fallbackLabel: 'Client Stories' },
      { id: 'partnerships', labelKey: 'partnerships', fallbackLabel: 'Partnerships' },
      { id: 'help-centre', labelKey: 'resources', fallbackLabel: 'Help Centre' },
      { id: 'faqs', labelKey: 'faq', fallbackLabel: 'FAQs' },
      { id: 'final-cta', labelKey: 'cta', fallbackLabel: 'Get Started' },
      { id: 'footer', labelKey: 'footer', fallbackLabel: 'Footer' },
    ],
    []
  );

  // Localized section labels
  const getSectionLabel = useCallback((id: string, fallback: string) => {
    const labels: Record<string, Record<string, string>> = {
      hero: { en: 'Overview', fr: 'Aperçu', pt: 'Visão Geral', es: 'Inicio' },
      'quick-options': { en: 'Quick Contact', fr: 'Contact Rapide', pt: 'Contacto Rápido', es: 'Contacto Rápido' },
      'security-compliance': { en: 'Security & Compliance', fr: 'Sécurité & Conformité', pt: 'Segurança & Conformidade', es: 'Seguridad y Cumplimiento' },
      'contact-form': { en: 'Send Message', fr: 'Envoyer Message', pt: 'Enviar Mensagem', es: 'Enviar Mensaje' },
      'direct-contact': { en: 'Direct Touchpoints', fr: 'Canaux Directs', pt: 'Canais Diretos', es: 'Canales Directos' },
      'pan-africa': { en: 'Pan-Africa', fr: 'Panafricain', pt: 'Pan-Africano', es: 'Panafricano' },
      'success-stories': { en: 'Client Stories', fr: 'Témoignages', pt: 'Casos Sucesso', es: 'Casos Éxito' },
      partnerships: { en: 'Partnerships', fr: 'Partenariats', pt: 'Parcerias', es: 'Alianzas' },
      'help-centre': { en: 'Help Centre', fr: 'Centre d\'Aide', pt: 'Central de Ajuda', es: 'Centro de Ayuda' },
      faqs: { en: 'FAQs', fr: 'FAQ', pt: 'Perguntas', es: 'Preguntas' },
      'final-cta': { en: 'Get Started', fr: 'Commencer', pt: 'Começar', es: 'Comenzar' },
      footer: { en: 'Footer', fr: 'Pied de page', pt: 'Rodapé', es: 'Pie de página' },
    };
    return labels[id]?.[language] || fallback;
  }, [language]);

  // Track active section and scroll metrics
  useEffect(() => {
    let ticking = false;

    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          const scrollY = window.scrollY;
          const windowHeight = window.innerHeight;
          const docHeight = document.documentElement.scrollHeight;
          const maxScroll = docHeight - windowHeight;

          // Progress calculation
          const progress = maxScroll > 0 ? Math.min(100, Math.max(0, (scrollY / maxScroll) * 100)) : 0;
          setScrollProgress(Math.round(progress));

          setIsAtTop(scrollY <= 40);
          setIsAtBottom(scrollY >= maxScroll - 40);

          // Find current section in viewport
          const viewportMid = scrollY + windowHeight * 0.35;
          let currentId = sections[0].id;

          for (const section of sections) {
            const el = document.getElementById(section.id);
            if (el) {
              const rect = el.getBoundingClientRect();
              const elTop = rect.top + scrollY;
              if (elTop <= viewportMid) {
                currentId = section.id;
              }
            }
          }

          setActiveSectionId(currentId);
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    return () => window.removeEventListener('scroll', handleScroll);
  }, [sections]);

  // Scroll to a specific section by ID with header offset
  const scrollToSection = (id: string) => {
    if (id === 'hero') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const el = document.getElementById(id);
    if (el) {
      const navOffset = 70; // approximate navbar height
      const targetPosition = el.getBoundingClientRect().top + window.scrollY - navOffset;
      window.scrollTo({ top: targetPosition, behavior: 'smooth' });
    }
  };

  // Up Button handler: navigate to previous section or top
  const handleScrollUp = () => {
    const currentIndex = sections.findIndex((s) => s.id === activeSectionId);
    if (currentIndex > 0) {
      const prevSection = sections[currentIndex - 1];
      scrollToSection(prevSection.id);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  // Down Button handler: navigate to next section or bottom
  const handleScrollDown = () => {
    const currentIndex = sections.findIndex((s) => s.id === activeSectionId);
    if (currentIndex >= 0 && currentIndex < sections.length - 1) {
      const nextSection = sections[currentIndex + 1];
      scrollToSection(nextSection.id);
    } else {
      window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'smooth' });
    }
  };

  const activeIndex = sections.findIndex((s) => s.id === activeSectionId);
  const prevSectionName = activeIndex > 0 ? getSectionLabel(sections[activeIndex - 1].id, sections[activeIndex - 1].fallbackLabel) : 'Top of page';
  const nextSectionName = activeIndex < sections.length - 1 ? getSectionLabel(sections[activeIndex + 1].id, sections[activeIndex + 1].fallbackLabel) : 'Bottom of page';

  return (
    <>
      {/* Compact Desktop/Tablet Left-Side Scroll Up/Down Bar */}
      <aside
        aria-label="Page navigation"
        className="fixed left-2.5 sm:left-3.5 top-1/2 -translate-y-1/2 z-40 select-none hidden lg:flex flex-col items-center"
      >
        <div className="bg-white/95 dark:bg-[#0F172A]/95 backdrop-blur-md rounded-xl p-1 border border-slate-200/90 dark:border-slate-800 shadow-lg shadow-slate-900/10 flex flex-col items-center gap-1 transition-all duration-200">
          {/* Up Button */}
          <button
            type="button"
            onClick={handleScrollUp}
            disabled={isAtTop}
            aria-label={`Scroll up to ${prevSectionName}`}
            title={isAtTop ? 'Top of page' : `Up: ${prevSectionName}`}
            className={`w-7 h-7 rounded-lg flex items-center justify-center transition-all cursor-pointer ${
              isAtTop
                ? 'text-slate-300 dark:text-slate-700 cursor-not-allowed opacity-40'
                : 'text-slate-700 dark:text-slate-200 hover:text-white bg-slate-100/80 dark:bg-slate-800 hover:bg-[#0B3B82] dark:hover:bg-[#1D4ED8] active:scale-95'
            }`}
          >
            <ChevronUp className="w-4 h-4 stroke-[2.4]" />
          </button>

          {/* Compact Scroll Progress Bar */}
          <div className="my-0.5 w-1 h-7 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
            <div
              className="w-full bg-gradient-to-b from-[#0B3B82] to-[#70C038] rounded-full transition-all duration-150"
              style={{ height: `${Math.min(100, Math.max(12, scrollProgress))}%` }}
            />
          </div>

          {/* Down Button */}
          <button
            type="button"
            onClick={handleScrollDown}
            disabled={isAtBottom}
            aria-label={`Scroll down to ${nextSectionName}`}
            title={isAtBottom ? 'Bottom of page' : `Down: ${nextSectionName}`}
            className={`w-7 h-7 rounded-lg flex items-center justify-center transition-all cursor-pointer ${
              isAtBottom
                ? 'text-slate-300 dark:text-slate-700 cursor-not-allowed opacity-40'
                : 'text-slate-700 dark:text-slate-200 hover:text-white bg-slate-100/80 dark:bg-slate-800 hover:bg-[#0B3B82] dark:hover:bg-[#1D4ED8] active:scale-95'
            }`}
          >
            <ChevronDown className="w-4 h-4 stroke-[2.4]" />
          </button>

          {/* Compact percentage readout */}
          <div className="pt-0.5 border-t border-slate-100 dark:border-slate-800/80 text-[8px] font-mono font-bold text-slate-400 dark:text-slate-500 text-center w-full leading-tight">
            {scrollProgress}%
          </div>
        </div>
      </aside>
    </>
  );
};
