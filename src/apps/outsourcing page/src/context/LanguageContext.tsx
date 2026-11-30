import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Language, LANGUAGES, TRANSLATIONS } from '../i18n/translations';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: typeof TRANSLATIONS['en'];
  availableLanguages: typeof LANGUAGES;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

const STORAGE_KEY = 'msmebooks_preferred_language';

export const LanguageProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<Language>(() => {
    // 1. Check local storage
    if (typeof window !== 'undefined') {
      const globalSaved = localStorage.getItem('msmebooks-language')?.toLowerCase();
      if (globalSaved) {
        return globalSaved === 'fr' ? 'fr' : 'en';
      }
      const saved = localStorage.getItem(STORAGE_KEY) as Language;
      if (saved && (saved === 'en' || saved === 'fr')) {
        return saved;
      }
      // 2. Check browser language (French detection)
      const browserLang = navigator.language.toLowerCase();
      if (browserLang.startsWith('fr')) {
        return 'fr';
      }
    }
    return 'en';
  });

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    if (typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_KEY, lang);
    }
  };

  useEffect(() => {
    const onGlobal = (e: Event) => {
      const code = String((e as CustomEvent<string>).detail || '').toLowerCase();
      setLanguageState(code === 'fr' ? 'fr' : 'en');
    };
    window.addEventListener('msme:language', onGlobal);
    return () => window.removeEventListener('msme:language', onGlobal);
  }, []);

  const t = TRANSLATIONS[language] || TRANSLATIONS['en'];

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t, availableLanguages: LANGUAGES }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = (): LanguageContextType => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
