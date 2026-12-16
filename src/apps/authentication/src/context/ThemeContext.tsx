import React, { createContext, useContext, useEffect, useState, useMemo, useCallback } from 'react';
import { useGlobalThemeSync } from '../../../../shell/useGlobalThemeSync';

export type Theme = 'light' | 'dark' | 'system' | 'schedule';
export type ResolvedTheme = 'light' | 'dark';

export interface AutoDarkSchedule {
  sunsetTime: string; // HH:mm 24-hour format (when dark mode begins)
  sunriseTime: string; // HH:mm 24-hour format (when light mode resumes)
}

export const DEFAULT_AUTO_DARK_SCHEDULE: AutoDarkSchedule = {
  sunsetTime: '18:30',
  sunriseTime: '06:30',
};

export interface ThemeContextValue {
  theme: Theme;
  resolvedTheme: ResolvedTheme;
  isDark: boolean;
  systemIsDark: boolean;
  schedule: AutoDarkSchedule;
  scheduleIsDark: boolean;
  nextScheduleTransition: string;
  setTheme: (theme: Theme) => void;
  setSchedule: (schedule: AutoDarkSchedule) => void;
  toggleTheme: () => void;
}

const THEME_STORAGE_KEY = 'msmebooks_theme';
const SCHEDULE_STORAGE_KEY = 'msmebooks_dark_schedule';

const parseTimeToMinutes = (timeStr: string, fallbackMinutes: number): number => {
  const match = /^([01]?\d|2[0-3]):([0-5]\d)$/.exec(timeStr.trim());
  if (!match) return fallbackMinutes;
  return Number(match[1]) * 60 + Number(match[2]);
};

export const isTimeInDarkSchedule = (
  now: Date,
  schedule: AutoDarkSchedule
): boolean => {
  const currentMinutes = now.getHours() * 60 + now.getMinutes();
  const sunsetMinutes = parseTimeToMinutes(schedule.sunsetTime, 18 * 60 + 30);
  const sunriseMinutes = parseTimeToMinutes(schedule.sunriseTime, 6 * 60 + 30);

  if (sunsetMinutes === sunriseMinutes) {
    return false;
  }

  // Overnight window (standard Sunset -> Sunrise, e.g. 18:30 -> 06:30)
  if (sunsetMinutes > sunriseMinutes) {
    return currentMinutes >= sunsetMinutes || currentMinutes < sunriseMinutes;
  }

  // Same-day window (if user configures e.g. 09:00 -> 17:00)
  return currentMinutes >= sunsetMinutes && currentMinutes < sunriseMinutes;
};

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

interface ThemeProviderProps {
  children: React.ReactNode;
  defaultTheme?: Theme;
  storageKey?: string;
}

export const ThemeProvider: React.FC<ThemeProviderProps> = ({
  children,
  defaultTheme = 'light',
  storageKey = THEME_STORAGE_KEY,
}) => {
  // Read stored preference safely (handles private browsing/storage quotas)
  const [theme, setThemeState] = useState<Theme>(() => {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        const stored = window.localStorage.getItem(storageKey);
        if (
          stored === 'light' ||
          stored === 'dark' ||
          stored === 'system' ||
          stored === 'schedule'
        ) {
          return stored;
        }
      }
    } catch {
      // Fallback if localStorage access is blocked
    }
    return defaultTheme;
  });
  useGlobalThemeSync((t) => setThemeState(t));

  // Read stored Sunset-to-Sunrise schedule
  const [schedule, setScheduleState] = useState<AutoDarkSchedule>(() => {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        const raw = window.localStorage.getItem(SCHEDULE_STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as Partial<AutoDarkSchedule>;
          if (
            typeof parsed.sunsetTime === 'string' &&
            typeof parsed.sunriseTime === 'string'
          ) {
            return {
              sunsetTime: parsed.sunsetTime,
              sunriseTime: parsed.sunriseTime,
            };
          }
        }
      }
    } catch {
      // Fallback to default schedule
    }
    return DEFAULT_AUTO_DARK_SCHEDULE;
  });

  // Track system preference matchMedia
  const [systemIsDark, setSystemIsDark] = useState<boolean>(() => {
    if (typeof window !== 'undefined' && window.matchMedia) {
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
    return false;
  });

  // Track current time tick for Sunset-to-Sunrise schedule evaluation
  const [currentTime, setCurrentTime] = useState<Date>(() => new Date());

  // Keep system preference updated in real-time
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;

    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const updateSystemPreference = (e: MediaQueryListEvent) => {
      setSystemIsDark(e.matches);
    };

    if (mediaQuery.addEventListener) {
      mediaQuery.addEventListener('change', updateSystemPreference);
      return () => mediaQuery.removeEventListener('change', updateSystemPreference);
    } else {
      // Compatibility for older browsers
      mediaQuery.addListener(updateSystemPreference);
      return () => mediaQuery.removeListener(updateSystemPreference);
    }
  }, []);

  // Re-evaluate Sunset-to-Sunrise clock every 30s and when tab regains visibility
  useEffect(() => {
    setCurrentTime(new Date());

    const intervalId = window.setInterval(() => {
      setCurrentTime(new Date());
    }, 30000);

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        setCurrentTime(new Date());
      }
    };

    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [theme, schedule]);

  const scheduleIsDark = useMemo(
    () => isTimeInDarkSchedule(currentTime, schedule),
    [currentTime, schedule]
  );

  const nextScheduleTransition = useMemo(() => {
    return scheduleIsDark
      ? `Switches to Light at ${schedule.sunriseTime}`
      : `Switches to Dark at ${schedule.sunsetTime}`;
  }, [scheduleIsDark, schedule.sunriseTime, schedule.sunsetTime]);

  // Compute resolved active theme ('light' or 'dark')
  const resolvedTheme: ResolvedTheme = useMemo(() => {
    if (theme === 'system') {
      return systemIsDark ? 'dark' : 'light';
    }
    if (theme === 'schedule') {
      return scheduleIsDark ? 'dark' : 'light';
    }
    return theme;
  }, [theme, systemIsDark, scheduleIsDark]);

  const isDark = resolvedTheme === 'dark';

  // Synchronize DOM root class with active theme
  useEffect(() => {
    if (typeof document === 'undefined') return;

    const root = document.documentElement;

    if (isDark) {
      root.classList.add('dark');
      root.style.colorScheme = 'dark';
    } else {
      root.classList.remove('dark');
      root.style.colorScheme = 'light';
    }
  }, [isDark]);

  // Persist theme to localStorage
  const setTheme = useCallback(
    (newTheme: Theme) => {
      setThemeState(newTheme);
      setCurrentTime(new Date());
      try {
        if (typeof window !== 'undefined' && window.localStorage) {
          window.localStorage.setItem(storageKey, newTheme);
        }
      } catch (err) {
        console.warn('Unable to persist theme to localStorage:', err);
      }
    },
    [storageKey]
  );

  // Persist Sunset-to-Sunrise schedule
  const setSchedule = useCallback((nextSchedule: AutoDarkSchedule) => {
    setScheduleState(nextSchedule);
    setCurrentTime(new Date());
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.setItem(SCHEDULE_STORAGE_KEY, JSON.stringify(nextSchedule));
      }
    } catch (err) {
      console.warn('Unable to persist dark schedule to localStorage:', err);
    }
  }, []);

  // Quick toggle between light and dark
  const toggleTheme = useCallback(() => {
    setTheme(resolvedTheme === 'dark' ? 'light' : 'dark');
  }, [resolvedTheme, setTheme]);

  // Synchronize across open browser tabs via storage event
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === storageKey && e.newValue) {
        if (
          e.newValue === 'light' ||
          e.newValue === 'dark' ||
          e.newValue === 'system' ||
          e.newValue === 'schedule'
        ) {
          setThemeState(e.newValue);
        }
      }
      if (e.key === SCHEDULE_STORAGE_KEY && e.newValue) {
        try {
          const parsed = JSON.parse(e.newValue) as Partial<AutoDarkSchedule>;
          if (
            typeof parsed.sunsetTime === 'string' &&
            typeof parsed.sunriseTime === 'string'
          ) {
            setScheduleState({
              sunsetTime: parsed.sunsetTime,
              sunriseTime: parsed.sunriseTime,
            });
          }
        } catch {
          // Ignore malformed storage updates
        }
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, [storageKey]);

  const contextValue = useMemo<ThemeContextValue>(
    () => ({
      theme,
      resolvedTheme,
      isDark,
      systemIsDark,
      schedule,
      scheduleIsDark,
      nextScheduleTransition,
      setTheme,
      setSchedule,
      toggleTheme,
    }),
    [
      theme,
      resolvedTheme,
      isDark,
      systemIsDark,
      schedule,
      scheduleIsDark,
      nextScheduleTransition,
      setTheme,
      setSchedule,
      toggleTheme,
    ]
  );

  return <ThemeContext.Provider value={contextValue}>{children}</ThemeContext.Provider>;
};

export const useTheme = (): ThemeContextValue => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};
