import React, { createContext, useCallback, useContext, useEffect, useMemo, useState, ReactNode } from 'react';
import { LanguageCode, LanguageOption } from '../types';
import { SUPPORTED_LANGUAGES, translations } from '../data/translations';
import { PREFERENCE_STORAGE_KEYS, readStorage, writeStorage } from '../utils/storage';

interface LanguageContextType {
  currentLanguage: LanguageCode;
  setLanguage: (code: LanguageCode) => void;
  languages: LanguageOption[];
  currentLanguageOption: LanguageOption;
  t: (path: string, fallback?: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

const STORAGE_KEY = PREFERENCE_STORAGE_KEYS.language;

const isValidLanguageCode = (value: string | null): value is LanguageCode =>
  Boolean(value && SUPPORTED_LANGUAGES.some((l) => l.code === value));

export const LanguageProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [currentLanguage, setCurrentLanguageState] = useState<LanguageCode>(() => {
    const globalSaved = typeof window !== 'undefined' ? localStorage.getItem('msmebooks-language')?.toLowerCase() ?? null : null;
    if (globalSaved) {
      return isValidLanguageCode(globalSaved) ? globalSaved : 'en';
    }
    const saved = readStorage(STORAGE_KEY);
    if (isValidLanguageCode(saved)) {
      return saved;
    }
    try {
      // Check browser language against supported Pan-African & global codes
      const browserLang = navigator.language?.toLowerCase() || '';
      const primarySubtag = browserLang.split(/[-_]/)[0];
      const matched = SUPPORTED_LANGUAGES.find(
        (l) => l.code === primarySubtag || browserLang.startsWith(l.code)
      );
      if (matched) return matched.code;
    } catch {
      // ignore navigator errors
    }
    return 'en';
  });

  useEffect(() => {
    writeStorage(STORAGE_KEY, currentLanguage);
    document.documentElement.lang = currentLanguage;
  }, [currentLanguage]);

  // Keep language synchronized across browser tabs/windows
  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY && isValidLanguageCode(event.newValue)) {
        setCurrentLanguageState(event.newValue);
      }
    };
    const onGlobal = (e: Event) => {
      const code = String((e as CustomEvent<string>).detail || '').toLowerCase();
      setCurrentLanguageState(isValidLanguageCode(code) ? code : 'en');
    };
    window.addEventListener('storage', handleStorage);
    window.addEventListener('msme:language', onGlobal);
    return () => {
      window.removeEventListener('storage', handleStorage);
      window.removeEventListener('msme:language', onGlobal);
    };
  }, []);

  const setLanguage = useCallback((code: LanguageCode) => {
    if (isValidLanguageCode(code)) {
      setCurrentLanguageState(code);
      writeStorage(STORAGE_KEY, code);
    }
  }, []);

  const currentLanguageOption = useMemo(
    () =>
      SUPPORTED_LANGUAGES.find((l) => l.code === currentLanguage) || SUPPORTED_LANGUAGES[0],
    [currentLanguage]
  );

  const t = useCallback(
    (path: string, fallback?: string): string => {
      const keys = path.split('.');

      // 1. Try to find in currentLanguage
      let value: any = translations[currentLanguage];
      for (const key of keys) {
        if (value && typeof value === 'object' && key in value) {
          value = value[key];
        } else {
          value = undefined;
          break;
        }
      }

      if (typeof value === 'string') {
        return value;
      }

      // 2. Fallback to English
      if (currentLanguage !== 'en') {
        let enValue: any = translations.en;
        for (const key of keys) {
          if (enValue && typeof enValue === 'object' && key in enValue) {
            enValue = enValue[key];
          } else {
            enValue = undefined;
            break;
          }
        }
        if (typeof enValue === 'string') {
          return enValue;
        }
      }

      // 3. Fallback parameter or path
      return fallback !== undefined ? fallback : path;
    },
    [currentLanguage]
  );

  const value = useMemo(
    () => ({
      currentLanguage,
      setLanguage,
      languages: SUPPORTED_LANGUAGES,
      currentLanguageOption,
      t,
    }),
    [currentLanguage, setLanguage, currentLanguageOption, t]
  );

  return (
    <LanguageContext.Provider value={value}>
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
