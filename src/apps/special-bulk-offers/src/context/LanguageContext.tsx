import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import {
  LanguageCode,
  LanguageInfo,
  SUPPORTED_LANGUAGES,
  TRANSLATIONS,
  TranslationDictionary
} from '../i18n/translations';

interface LanguageContextType {
  currentLanguage: LanguageCode;
  setLanguage: (lang: LanguageCode) => void;
  languageInfo: LanguageInfo;
  languages: LanguageInfo[];
  t: (keyPath: string, fallback?: string) => string;
  translations: TranslationDictionary;
  getCategoryTranslation: (categoryId: string) => { name: string; description: string };
}

const STORAGE_KEY = 'msmebooks_language_v1';

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentLanguage, setCurrentLanguageState] = useState<LanguageCode>(() => {
    try {
      const saved = (localStorage.getItem('msmebooks-language') || localStorage.getItem(STORAGE_KEY))?.toLowerCase() as LanguageCode | null;
      if (saved && ['en', 'fr', 'pt', 'es', 'ar'].includes(saved)) {
        return saved;
      }
      // Check browser language
      const browserLang = navigator.language.slice(0, 2).toLowerCase();
      if (browserLang === 'fr') return 'fr';
      if (browserLang === 'pt') return 'pt';
      if (browserLang === 'es') return 'es';
      if (browserLang === 'ar') return 'ar';
    } catch {
      // fallback
    }
    return 'en';
  });

  const setLanguage = useCallback((lang: LanguageCode) => {
    setCurrentLanguageState(lang);
    try {
      localStorage.setItem(STORAGE_KEY, lang);
      document.documentElement.lang = lang;
      document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    try {
      document.documentElement.lang = currentLanguage;
      document.documentElement.dir = currentLanguage === 'ar' ? 'rtl' : 'ltr';
    } catch {
      // ignore
    }
  }, [currentLanguage]);

  useEffect(() => {
    const onGlobal = (e: Event) => {
      const code = String((e as CustomEvent<string>).detail || '').toLowerCase();
      if (['en', 'fr', 'pt', 'es', 'ar'].includes(code)) {
        setCurrentLanguageState(code as LanguageCode);
      }
    };
    window.addEventListener('msme:language', onGlobal);
    return () => window.removeEventListener('msme:language', onGlobal);
  }, []);

  const languageInfo = useMemo(() => {
    return SUPPORTED_LANGUAGES.find(l => l.code === currentLanguage) || SUPPORTED_LANGUAGES[0];
  }, [currentLanguage]);

  const translations = useMemo(() => {
    return TRANSLATIONS[currentLanguage] || TRANSLATIONS.en;
  }, [currentLanguage]);

  const t = useCallback(
    (keyPath: string, fallback?: string): string => {
      const keys = keyPath.split('.');
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      let current: any = translations;
      for (const k of keys) {
        if (current && typeof current === 'object' && k in current) {
          current = current[k];
        } else {
          // Fallback to English
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          let enCurrent: any = TRANSLATIONS.en;
          for (const ek of keys) {
            if (enCurrent && typeof enCurrent === 'object' && ek in enCurrent) {
              enCurrent = enCurrent[ek];
            } else {
              return fallback || keyPath;
            }
          }
          return typeof enCurrent === 'string' ? enCurrent : (fallback || keyPath);
        }
      }
      return typeof current === 'string' ? current : (fallback || keyPath);
    },
    [translations]
  );

  const getCategoryTranslation = useCallback(
    (categoryId: string): { name: string; description: string } => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const catDict = (translations.categories as any)?.[categoryId];
      if (catDict && catDict.name) {
        return catDict;
      }
      // Fallback to English
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const enDict = (TRANSLATIONS.en.categories as any)?.[categoryId];
      if (enDict) {
        return enDict;
      }
      return { name: categoryId, description: '' };
    },
    [translations]
  );

  return (
    <LanguageContext.Provider
      value={{
        currentLanguage,
        setLanguage,
        languageInfo,
        languages: SUPPORTED_LANGUAGES,
        t,
        translations,
        getCategoryTranslation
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
