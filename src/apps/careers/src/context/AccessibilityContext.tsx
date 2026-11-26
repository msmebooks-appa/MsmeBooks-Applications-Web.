import React, { createContext, useContext, useEffect, useState, useCallback, useMemo } from 'react';
import { MotionConfig } from 'motion/react';

export interface AccessibilitySettings {
  highContrast: boolean;
  reduceMotion: boolean;
  largeText: boolean;
}

const DEFAULT_SETTINGS: AccessibilitySettings = {
  highContrast: false,
  reduceMotion: false,
  largeText: false,
};

const STORAGE_KEY = 'msmebooks_accessibility_prefs';

interface AccessibilityContextType {
  settings: AccessibilitySettings;
  activeCount: number;
  toggleHighContrast: () => void;
  toggleReduceMotion: () => void;
  toggleLargeText: () => void;
  setSetting: <K extends keyof AccessibilitySettings>(key: K, value: AccessibilitySettings[K]) => void;
  resetSettings: () => void;
}

const AccessibilityContext = createContext<AccessibilityContextType | undefined>(undefined);

function readInitialSettings(): AccessibilitySettings {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<AccessibilitySettings>;
    return {
      highContrast: Boolean(parsed.highContrast),
      reduceMotion: Boolean(parsed.reduceMotion),
      largeText: Boolean(parsed.largeText),
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export const AccessibilityProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [settings, setSettings] = useState<AccessibilitySettings>(readInitialSettings);

  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.toggle('a11y-high-contrast', settings.highContrast);
    root.classList.toggle('a11y-reduce-motion', settings.reduceMotion);
    root.classList.toggle('a11y-large-text', settings.largeText);

    root.setAttribute('data-high-contrast', String(settings.highContrast));
    root.setAttribute('data-reduce-motion', String(settings.reduceMotion));
    root.setAttribute('data-large-text', String(settings.largeText));

    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    } catch {
      // Ignore storage quota or private browsing errors
    }
  }, [settings]);

  const toggleHighContrast = useCallback(() => {
    setSettings((prev) => ({ ...prev, highContrast: !prev.highContrast }));
  }, []);

  const toggleReduceMotion = useCallback(() => {
    setSettings((prev) => ({ ...prev, reduceMotion: !prev.reduceMotion }));
  }, []);

  const toggleLargeText = useCallback(() => {
    setSettings((prev) => ({ ...prev, largeText: !prev.largeText }));
  }, []);

  const setSetting = useCallback(
    <K extends keyof AccessibilitySettings>(key: K, value: AccessibilitySettings[K]) => {
      setSettings((prev) => ({ ...prev, [key]: value }));
    },
    []
  );

  const resetSettings = useCallback(() => {
    setSettings(DEFAULT_SETTINGS);
  }, []);

  const activeCount = useMemo(
    () =>
      Number(settings.highContrast) +
      Number(settings.reduceMotion) +
      Number(settings.largeText),
    [settings]
  );

  const value = useMemo(
    () => ({
      settings,
      activeCount,
      toggleHighContrast,
      toggleReduceMotion,
      toggleLargeText,
      setSetting,
      resetSettings,
    }),
    [
      settings,
      activeCount,
      toggleHighContrast,
      toggleReduceMotion,
      toggleLargeText,
      setSetting,
      resetSettings,
    ]
  );

  return (
    <AccessibilityContext.Provider value={value}>
      <MotionConfig reducedMotion={settings.reduceMotion ? 'always' : 'user'}>
        {children}
      </MotionConfig>
    </AccessibilityContext.Provider>
  );
};

export const useAccessibility = (): AccessibilityContextType => {
  const ctx = useContext(AccessibilityContext);
  if (!ctx) {
    throw new Error('useAccessibility must be used within an AccessibilityProvider');
  }
  return ctx;
};
