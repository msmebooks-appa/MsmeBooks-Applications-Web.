import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import i18n, {
  SUPPORTED_LANGUAGES,
  SupportedLanguage,
  changeAppLanguage,
  getInitialLanguage,
} from '../i18n/config';

interface LanguageContextType {
  currentLanguage: string;
  currentLanguageInfo: SupportedLanguage;
  setLanguage: (code: string) => void;
  languages: SupportedLanguage[];
  t: (key: string, options?: Record<string, unknown>) => string;
  direction: 'ltr' | 'rtl';
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { t } = useTranslation();
  const [currentLanguage, setCurrentLanguageState] = useState<string>(() => getInitialLanguage());

  const currentLanguageInfo =
    SUPPORTED_LANGUAGES.find((l) => l.code === currentLanguage) || SUPPORTED_LANGUAGES[0];

  const setLanguage = useCallback((code: string) => {
    const selected = SUPPORTED_LANGUAGES.find((l) => l.code === code) || SUPPORTED_LANGUAGES[0];
    setCurrentLanguageState(selected.code);
    changeAppLanguage(selected.code);
  }, []);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = currentLanguageInfo.code;
      document.documentElement.dir = currentLanguageInfo.dir || 'ltr';
    }
  }, [currentLanguageInfo.code, currentLanguageInfo.dir]);

  useEffect(() => {
    const handleLanguageChanged = (lng: string) => {
      setCurrentLanguageState(lng);
    };

    const onGlobal = (e: Event) => {
      const code = String((e as CustomEvent<string>).detail || '').toLowerCase();
      const matched = SUPPORTED_LANGUAGES.find((l) => l.code === code);
      const nextCode = matched ? matched.code : 'en';
      setCurrentLanguageState(nextCode);
      changeAppLanguage(nextCode);
    };
    // Initialize from global language if already set
    try {
      const globalSaved = localStorage.getItem('msmebooks-language')?.toLowerCase();
      if (globalSaved) {
        const matched = SUPPORTED_LANGUAGES.find((l) => l.code === globalSaved);
        const initCode = matched ? matched.code : 'en';
        setCurrentLanguageState(initCode);
        changeAppLanguage(initCode);
      }
    } catch {}

    i18n.on('languageChanged', handleLanguageChanged);
    window.addEventListener('msme:language', onGlobal);
    return () => {
      i18n.off('languageChanged', handleLanguageChanged);
      window.removeEventListener('msme:language', onGlobal);
    };
  }, []);

  return (
    <LanguageContext.Provider
      value={{
        currentLanguage,
        currentLanguageInfo,
        setLanguage,
        languages: SUPPORTED_LANGUAGES,
        t: t as (key: string, options?: Record<string, unknown>) => string,
        direction: currentLanguageInfo.dir || 'ltr',
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
