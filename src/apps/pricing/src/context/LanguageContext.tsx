import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Language, LanguageInfo } from '../types';
import { SUPPORTED_LANGUAGES, TRANSLATIONS, TranslationDictionary } from '../i18n/translations';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: TranslationDictionary;
  languages: LanguageInfo[];
  currentLanguageInfo: LanguageInfo;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

interface LanguageProviderProps {
  children: ReactNode;
  initialLanguage?: Language;
}

export const LanguageProvider: React.FC<LanguageProviderProps> = ({
  children,
  initialLanguage,
}) => {
  const [language, setLanguageState] = useState<Language>(() => {
    if (initialLanguage) return initialLanguage;
    try {
      const saved = localStorage.getItem('msmebooks-language') as Language | null;
      if (saved && (saved === 'en' || saved === 'fr' || saved === 'pt' || saved === 'es')) {
        return saved;
      }
      // Check browser language
      const browserLang = navigator.language?.toLowerCase() || '';
      if (browserLang.startsWith('fr')) return 'fr';
      if (browserLang.startsWith('pt')) return 'pt';
      if (browserLang.startsWith('es')) return 'es';
    } catch {
      // Safe fallback for restricted environments
    }
    return 'en';
  });

  const setLanguage = (newLang: Language) => {
    setLanguageState(newLang);
    try {
      const prev = localStorage.getItem('msmebooks-language');
      localStorage.setItem('msmebooks-language', newLang);
      document.documentElement.lang = newLang;
      if (prev !== newLang) {
        window.dispatchEvent(new CustomEvent('msme:language', { detail: newLang }));
      }
    } catch {
      // Ignore
    }
  };

  useEffect(() => {
    const onGlobal = (e: Event) => {
      const code = String((e as CustomEvent<string>).detail || '').toLowerCase();
      if (code === 'en' || code === 'fr' || code === 'pt' || code === 'es') {
        setLanguageState(code);
      }
    };
    window.addEventListener('msme:language', onGlobal);
    return () => window.removeEventListener('msme:language', onGlobal);
  }, []);

  useEffect(() => {
    try {
      document.documentElement.lang = language;
    } catch {
      // Ignore
    }
  }, [language]);

  const t = TRANSLATIONS[language] || TRANSLATIONS.en;
  const currentLanguageInfo =
    SUPPORTED_LANGUAGES.find((l) => l.code === language) || SUPPORTED_LANGUAGES[0];

  return (
    <LanguageContext.Provider
      value={{
        language,
        setLanguage,
        t,
        languages: SUPPORTED_LANGUAGES,
        currentLanguageInfo,
      }}
    >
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
