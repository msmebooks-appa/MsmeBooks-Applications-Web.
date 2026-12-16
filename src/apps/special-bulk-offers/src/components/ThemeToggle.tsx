import React, { useState, useRef, useEffect } from 'react';
import { useMsmeBooks } from '../context/MsmeBooksContext';
import { useLanguage } from '../context/LanguageContext';
import {
  Sun,
  Moon,
  Clock,
  Sunrise,
  Sunset,
  MapPin,
  Loader2,
  Check,
  ChevronDown,
} from 'lucide-react';

interface ThemeToggleProps {
  variant?: 'navbar' | 'pill' | 'footer' | 'mobile' | 'floating';
  className?: string;
  showLabels?: boolean;
}

export const ThemeToggle: React.FC<ThemeToggleProps> = ({
  variant = 'navbar',
  className = '',
  showLabels = false,
}) => {
  const {
    isDarkMode,
    themePreference,
    setThemePreference,
    autoThemeSource,
    setAutoThemeSource,
    autoThemeResolution,
    solarLocation,
    isLocatingSolar,
    solarLocationError,
    requestSolarGeolocation,
  } = useMsmeBooks();
  const { t } = useLanguage();

  const [isOpen, setIsOpen] = useState(false);
  const popoverRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [isOpen]);

  const isAuto = themePreference === 'auto';

  const renderAutoBadgeIcon = (iconSize = 'w-3.5 h-3.5') =>
    autoThemeSource === 'solar' ? (
      <Sunrise className={`${iconSize} text-amber-500 dark:text-lime-400`} />
    ) : (
      <Clock className={`${iconSize} text-blue-600 dark:text-lime-400`} />
    );

  const renderSchedulePopoverBody = () => (
    <div className="space-y-3">
      {/* Header */}
      <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-100 dark:border-slate-800">
        <div>
          <p className="text-xs font-extrabold text-slate-900 dark:text-white">
            Appearance Mode
          </p>
          <p className="text-[10.5px] text-slate-500 dark:text-slate-400">
            Manual or automatic schedule
          </p>
        </div>
        <span
          className={`px-2 py-0.5 rounded-md text-[10px] font-bold border ${
            isAuto
              ? 'bg-emerald-50 dark:bg-emerald-950/70 text-emerald-700 dark:text-lime-300 border-emerald-200 dark:border-emerald-800'
              : isDarkMode
                ? 'bg-slate-800 text-lime-300 border-slate-700'
                : 'bg-amber-50 text-amber-800 border-amber-200'
          }`}
        >
          {isAuto
            ? `Auto · ${isDarkMode ? 'Dark' : 'Light'}`
            : isDarkMode
              ? 'Dark'
              : 'Light'}
        </span>
      </div>

      {/* 3-Mode Segmented Control */}
      <div
        role="radiogroup"
        aria-label={t('nav.themeToggle')}
        className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
      >
        <button
          type="button"
          onClick={() => setThemePreference('light')}
          aria-pressed={themePreference === 'light'}
          className={`flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
            themePreference === 'light'
              ? 'bg-white text-blue-900 shadow-xs ring-1 ring-slate-200'
              : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <Sun className="w-3.5 h-3.5 text-amber-500" />
          <span>Light</span>
        </button>

        <button
          type="button"
          onClick={() => setThemePreference('dark')}
          aria-pressed={themePreference === 'dark'}
          className={`flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
            themePreference === 'dark'
              ? 'bg-slate-900 text-lime-300 shadow-xs ring-1 ring-slate-700'
              : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <Moon className="w-3.5 h-3.5 text-lime-400" />
          <span>Dark</span>
        </button>

        <button
          type="button"
          onClick={() => setThemePreference('auto')}
          aria-pressed={isAuto}
          className={`flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
            isAuto
              ? 'bg-blue-700 text-white shadow-xs'
              : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          {autoThemeSource === 'solar' ? (
            <Sunrise className={`w-3.5 h-3.5 ${isAuto ? 'text-lime-300' : 'text-amber-500'}`} />
          ) : (
            <Clock className={`w-3.5 h-3.5 ${isAuto ? 'text-lime-300' : 'text-blue-600 dark:text-blue-400'}`} />
          )}
          <span>Auto</span>
        </button>
      </div>

      {/* Automatic Switching Schedule Options */}
      <div className="space-y-1.5">
        <div className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 dark:text-slate-500">
          Auto-Switch Trigger
        </div>

        {/* Option A: Local Sunrise & Sunset */}
        <button
          type="button"
          onClick={() => setAutoThemeSource('solar')}
          className={`w-full text-left p-2.5 rounded-xl border transition-all cursor-pointer ${
            isAuto && autoThemeSource === 'solar'
              ? 'bg-amber-50/70 dark:bg-blue-950/50 border-amber-300 dark:border-lime-400/60'
              : 'bg-slate-50/70 dark:bg-slate-800/50 border-slate-200/80 dark:border-slate-700/80 hover:border-blue-300 dark:hover:border-blue-500'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <Sunrise className="w-4 h-4 text-amber-500 dark:text-lime-400 shrink-0" />
              <div className="min-w-0">
                <div className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <span>Local Sunrise &amp; Sunset</span>
                </div>
                <div className="text-[10.5px] text-slate-500 dark:text-slate-400 truncate">
                  {solarLocation.label}
                </div>
              </div>
            </div>
            {isAuto && autoThemeSource === 'solar' && (
              <Check className="w-4 h-4 text-emerald-600 dark:text-lime-400 shrink-0" />
            )}
          </div>
        </button>

        {/* Option B: System Time */}
        <button
          type="button"
          onClick={() => setAutoThemeSource('system-time')}
          className={`w-full text-left p-2.5 rounded-xl border transition-all cursor-pointer ${
            isAuto && autoThemeSource === 'system-time'
              ? 'bg-blue-50/80 dark:bg-blue-950/50 border-blue-400 dark:border-lime-400/60'
              : 'bg-slate-50/70 dark:bg-slate-800/50 border-slate-200/80 dark:border-slate-700/80 hover:border-blue-300 dark:hover:border-blue-500'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <Clock className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
              <div className="min-w-0">
                <div className="text-xs font-bold text-slate-900 dark:text-white">
                  System Time Schedule
                </div>
                <div className="text-[10.5px] text-slate-500 dark:text-slate-400">
                  Light 06:00 – 19:00 · Dark 19:00 – 06:00
                </div>
              </div>
            </div>
            {isAuto && autoThemeSource === 'system-time' && (
              <Check className="w-4 h-4 text-emerald-600 dark:text-lime-400 shrink-0" />
            )}
          </div>
        </button>
      </div>

      {/* Live Schedule Status Card */}
      <div className="rounded-xl bg-slate-100/80 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700/80 p-2.5 space-y-2">
        <div className="flex items-center justify-between text-[11px] font-semibold text-slate-700 dark:text-slate-200 tabular-nums">
          <span className="flex items-center gap-1">
            <Sunrise className="w-3.5 h-3.5 text-amber-500" />
            <span>{autoThemeSource === 'solar' ? 'Rise' : 'Day'}:</span>
            <strong className="font-mono">{autoThemeResolution.sunriseLabel}</strong>
          </span>
          <span className="flex items-center gap-1">
            <Sunset className="w-3.5 h-3.5 text-indigo-500 dark:text-indigo-400" />
            <span>{autoThemeSource === 'solar' ? 'Set' : 'Night'}:</span>
            <strong className="font-mono">{autoThemeResolution.sunsetLabel}</strong>
          </span>
        </div>

        <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-slate-200/80 dark:border-slate-700/80">
          <span className="text-[10.5px] font-medium text-slate-600 dark:text-slate-300 truncate">
            {isAuto
              ? `Next: ${autoThemeResolution.nextTransitionLabel}`
              : 'Enable Auto to follow schedule'}
          </span>

          {autoThemeSource === 'solar' && (
            <button
              type="button"
              onClick={requestSolarGeolocation}
              disabled={isLocatingSolar}
              title="Use browser geolocation for exact local sunrise & sunset"
              className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-blue-400 dark:hover:border-lime-400 text-[10px] font-bold text-blue-700 dark:text-lime-300 transition-colors cursor-pointer shrink-0 disabled:opacity-60"
            >
              {isLocatingSolar ? (
                <Loader2 className="w-3 h-3 animate-spin" />
              ) : (
                <MapPin className="w-3 h-3" />
              )}
              <span>{solarLocation.isGps ? 'Refresh GPS' : 'Use GPS'}</span>
            </button>
          )}
        </div>

        {solarLocationError && (
          <p className="text-[10px] text-amber-700 dark:text-amber-300 leading-snug">
            {solarLocationError}
          </p>
        )}
      </div>
    </div>
  );

  // Variant 1: Navbar Icon Button with Schedule Popover
  if (variant === 'navbar') {
    return (
      <div className={`relative ${className}`} ref={popoverRef}>
        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          title={
            isAuto
              ? `Auto Theme (${autoThemeSource === 'solar' ? 'Sunrise/Sunset' : 'System Time'}) · ${autoThemeResolution.nextTransitionLabel}`
              : isDarkMode
                ? `${t('nav.themeLight')} (Switch or enable Auto)`
                : `${t('nav.themeDark')} (Switch or enable Auto)`
          }
          aria-label={t('nav.themeToggle')}
          aria-expanded={isOpen}
          className={`relative p-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-850 text-slate-700 dark:text-amber-300 hover:text-blue-700 dark:hover:text-amber-200 hover:bg-slate-200/70 dark:hover:bg-slate-750 transition-all cursor-pointer shadow-2xs flex items-center justify-center gap-1 group focus:outline-hidden focus:ring-2 focus:ring-lime-400/60`}
        >
          {isAuto ? (
            renderAutoBadgeIcon('w-4 h-4')
          ) : isDarkMode ? (
            <Sun className="w-4 h-4 text-amber-400 transition-transform duration-300 group-hover:rotate-90 group-hover:scale-110" />
          ) : (
            <Moon className="w-4 h-4 text-slate-700 transition-transform duration-300 group-hover:-rotate-12 group-hover:scale-110" />
          )}
          <ChevronDown
            className={`w-3 h-3 text-slate-400 transition-transform duration-150 ${
              isOpen ? 'rotate-180' : ''
            }`}
          />
          {isAuto && (
            <span
              aria-hidden="true"
              className="absolute -top-1 -right-1 px-1 rounded-xs bg-blue-700 dark:bg-lime-400 text-white dark:text-slate-950 text-[8px] font-black leading-tight tracking-tight"
            >
              AUTO
            </span>
          )}
        </button>

        {isOpen && (
          <div className="absolute right-0 mt-2 w-72 sm:w-80 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-2xl p-3.5 z-50 animate-in fade-in zoom-in-95 duration-100">
            {renderSchedulePopoverBody()}
          </div>
        )}
      </div>
    );
  }

  // Variant 2: Segmented Pill Switch with Auto option (for Headers / Settings)
  if (variant === 'pill') {
    return (
      <div className={`inline-flex flex-wrap items-center gap-2 ${className}`}>
        <div
          className="inline-flex items-center p-1 rounded-xl bg-slate-100 dark:bg-slate-850 border border-slate-200/90 dark:border-slate-750 shadow-2xs"
          role="group"
          aria-label={t('nav.themeToggle')}
        >
          <button
            type="button"
            onClick={() => setThemePreference('light')}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              themePreference === 'light'
                ? 'bg-white text-blue-900 shadow-xs ring-1 ring-slate-200/80'
                : 'text-slate-500 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
            aria-pressed={themePreference === 'light'}
          >
            <Sun className="w-3.5 h-3.5 text-amber-500" />
            <span>{t('nav.themeLight')}</span>
          </button>

          <button
            type="button"
            onClick={() => setThemePreference('dark')}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              themePreference === 'dark'
                ? 'bg-slate-900 text-lime-300 shadow-xs ring-1 ring-slate-700'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
            aria-pressed={themePreference === 'dark'}
          >
            <Moon className="w-3.5 h-3.5 text-lime-400" />
            <span>{t('nav.themeDark')}</span>
          </button>

          <button
            type="button"
            onClick={() => setThemePreference('auto')}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              isAuto
                ? 'bg-blue-700 text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
            aria-pressed={isAuto}
          >
            {renderAutoBadgeIcon('w-3.5 h-3.5')}
            <span>Auto</span>
          </button>
        </div>

        {isAuto && (
          <button
            type="button"
            onClick={() =>
              setAutoThemeSource(autoThemeSource === 'solar' ? 'system-time' : 'solar')
            }
            title="Switch Auto source between Sunrise/Sunset and System Time"
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[11px] font-bold text-slate-700 dark:text-slate-200 hover:border-blue-400 cursor-pointer transition-colors"
          >
            {autoThemeSource === 'solar' ? (
              <>
                <Sunrise className="w-3 h-3 text-amber-500" />
                <span>Solar ({autoThemeResolution.scheduleWindowLabel})</span>
              </>
            ) : (
              <>
                <Clock className="w-3 h-3 text-blue-500" />
                <span>Clock (06:00–19:00)</span>
              </>
            )}
          </button>
        )}
      </div>
    );
  }

  // Variant 3: Footer Theme Switcher
  if (variant === 'footer') {
    return (
      <div className={`flex flex-wrap items-center gap-2 ${className}`}>
        <span className="text-[11px] text-slate-400 font-medium hidden sm:inline">
          {t('nav.themeToggle')}:
        </span>
        <div className="inline-flex items-center p-0.5 rounded-lg bg-slate-900 border border-slate-800">
          <button
            type="button"
            onClick={() => setThemePreference('light')}
            title="Switch to Light Theme"
            className={`flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-semibold transition-all cursor-pointer ${
              themePreference === 'light'
                ? 'bg-slate-800 text-amber-300 shadow-2xs'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Sun className="w-3 h-3 text-amber-400" />
            <span className={showLabels ? 'inline' : 'hidden md:inline'}>
              {t('nav.themeLight')}
            </span>
          </button>
          <button
            type="button"
            onClick={() => setThemePreference('dark')}
            title="Switch to Deep Navy / Charcoal Dark Theme"
            className={`flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-semibold transition-all cursor-pointer ${
              themePreference === 'dark'
                ? 'bg-slate-800 text-lime-400 shadow-2xs font-bold'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Moon className="w-3 h-3 text-lime-400" />
            <span className={showLabels ? 'inline' : 'hidden md:inline'}>
              {t('nav.themeDark')}
            </span>
          </button>
          <button
            type="button"
            onClick={() => setThemePreference('auto')}
            title={`Auto switch by ${autoThemeSource === 'solar' ? 'local sunrise/sunset' : 'system time'} (${autoThemeResolution.scheduleWindowLabel})`}
            className={`flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-semibold transition-all cursor-pointer ${
              isAuto
                ? 'bg-blue-700 text-white shadow-2xs font-bold'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            {autoThemeSource === 'solar' ? (
              <Sunrise className="w-3 h-3 text-amber-300" />
            ) : (
              <Clock className="w-3 h-3 text-blue-300" />
            )}
            <span>Auto</span>
          </button>
        </div>

        {isAuto && (
          <button
            type="button"
            onClick={() =>
              setAutoThemeSource(autoThemeSource === 'solar' ? 'system-time' : 'solar')
            }
            title="Toggle Auto schedule between Sunrise/Sunset and System Time"
            className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-slate-900 border border-slate-800 hover:border-slate-600 text-[10.5px] font-semibold text-slate-300 cursor-pointer transition-colors"
          >
            <span>
              {autoThemeSource === 'solar'
                ? `Solar ${autoThemeResolution.sunriseLabel}–${autoThemeResolution.sunsetLabel}`
                : 'Clock 06:00–19:00'}
            </span>
          </button>
        )}
      </div>
    );
  }

  // Variant 4: Mobile Menu Drawer Toggle
  if (variant === 'mobile') {
    return (
      <div className={`space-y-2 ${className}`}>
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-2">
            {isAuto ? (
              renderAutoBadgeIcon('w-4 h-4')
            ) : isDarkMode ? (
              <Moon className="w-4 h-4 text-lime-400" />
            ) : (
              <Sun className="w-4 h-4 text-amber-500" />
            )}
            <span>{t('nav.themeToggle')}</span>
          </span>

          <div className="inline-flex items-center p-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
            <button
              type="button"
              onClick={() => setThemePreference('light')}
              className={`flex items-center gap-1 px-2 py-1 rounded-md text-xs font-bold transition-all cursor-pointer ${
                themePreference === 'light'
                  ? 'bg-white text-blue-900 shadow-xs'
                  : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Sun className="w-3.5 h-3.5 text-amber-500" />
              <span>Light</span>
            </button>
            <button
              type="button"
              onClick={() => setThemePreference('dark')}
              className={`flex items-center gap-1 px-2 py-1 rounded-md text-xs font-bold transition-all cursor-pointer ${
                themePreference === 'dark'
                  ? 'bg-slate-900 text-lime-400 shadow-xs'
                  : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Moon className="w-3.5 h-3.5 text-lime-400" />
              <span>Dark</span>
            </button>
            <button
              type="button"
              onClick={() => setThemePreference('auto')}
              className={`flex items-center gap-1 px-2 py-1 rounded-md text-xs font-bold transition-all cursor-pointer ${
                isAuto
                  ? 'bg-blue-700 text-white shadow-xs'
                  : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Sunrise className="w-3.5 h-3.5 text-amber-300" />
              <span>Auto</span>
            </button>
          </div>
        </div>

        {isAuto && (
          <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700/80 p-2.5 space-y-2">
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => setAutoThemeSource('solar')}
                className={`flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg text-[11px] font-bold border transition-colors cursor-pointer ${
                  autoThemeSource === 'solar'
                    ? 'bg-amber-50 dark:bg-blue-950/70 text-amber-900 dark:text-lime-300 border-amber-300 dark:border-lime-400/60'
                    : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                }`}
              >
                <Sunrise className="w-3.5 h-3.5 text-amber-500" />
                <span>Sunrise / Sunset</span>
              </button>
              <button
                type="button"
                onClick={() => setAutoThemeSource('system-time')}
                className={`flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg text-[11px] font-bold border transition-colors cursor-pointer ${
                  autoThemeSource === 'system-time'
                    ? 'bg-blue-50 dark:bg-blue-950/70 text-blue-900 dark:text-lime-300 border-blue-300 dark:border-lime-400/60'
                    : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                }`}
              >
                <Clock className="w-3.5 h-3.5 text-blue-500" />
                <span>System Time</span>
              </button>
            </div>

            <div className="flex items-center justify-between gap-2 text-[10.5px] text-slate-600 dark:text-slate-300">
              <span className="truncate font-medium">
                {autoThemeSource === 'solar'
                  ? `${solarLocation.label} · ${autoThemeResolution.sunriseLabel}–${autoThemeResolution.sunsetLabel}`
                  : `06:00–19:00 · ${autoThemeResolution.nextTransitionLabel}`}
              </span>
              {autoThemeSource === 'solar' && (
                <button
                  type="button"
                  onClick={requestSolarGeolocation}
                  disabled={isLocatingSolar}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-[10px] font-bold text-blue-700 dark:text-lime-300 shrink-0 cursor-pointer"
                >
                  {isLocatingSolar ? (
                    <Loader2 className="w-3 h-3 animate-spin" />
                  ) : (
                    <MapPin className="w-3 h-3" />
                  )}
                  <span>GPS</span>
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    );
  }

  // Variant 5: Floating Quick-Toggle Button with Popover
  // Fixed on bottom-left, never interfering with WhatsApp widget on bottom-right
  return (
    <div className={`fixed bottom-20 left-4 sm:bottom-24 sm:left-5 z-40 group ${className}`} ref={popoverRef}>
      {isOpen && (
        <div className="absolute bottom-full left-0 mb-2.5 w-72 sm:w-80 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-2xl p-3.5 animate-in fade-in slide-in-from-bottom-2 duration-150">
          {renderSchedulePopoverBody()}
        </div>
      )}

      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label={t('nav.themeToggle')}
        aria-expanded={isOpen}
        title={
          isAuto
            ? `Auto Theme (${autoThemeSource === 'solar' ? 'Sunrise/Sunset' : 'System Time'}) · ${autoThemeResolution.nextTransitionLabel}`
            : isDarkMode
              ? `${t('nav.themeLight')} (Click for Auto & Theme Options)`
              : `${t('nav.themeDark')} (Click for Auto & Theme Options)`
        }
        className="flex items-center gap-2 px-3 py-2.5 rounded-2xl bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border border-slate-200/90 dark:border-slate-750 text-slate-800 dark:text-white shadow-xl hover:shadow-2xl hover:border-lime-400/80 dark:hover:border-lime-400/80 transition-all duration-200 cursor-pointer transform hover:-translate-y-0.5 focus:outline-hidden focus:ring-2 focus:ring-lime-400"
      >
        <div className="relative flex items-center justify-center w-6 h-6 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-lime-300">
          {isAuto ? (
            renderAutoBadgeIcon('w-3.5 h-3.5')
          ) : isDarkMode ? (
            <Sun className="w-3.5 h-3.5 text-amber-400 group-hover:rotate-90 transition-transform duration-300" />
          ) : (
            <Moon className="w-3.5 h-3.5 text-blue-700 group-hover:-rotate-12 transition-transform duration-300" />
          )}
        </div>
        <span className="text-[11px] font-bold text-slate-700 dark:text-slate-200 hidden sm:inline group-hover:text-blue-700 dark:group-hover:text-lime-400 transition-colors">
          {isAuto
            ? `Auto · ${isDarkMode ? 'Dark' : 'Light'}`
            : isDarkMode
              ? t('nav.themeLight')
              : t('nav.themeDark')}
        </span>
        <span className="flex h-1.5 w-1.5 relative">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-lime-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-lime-400"></span>
        </span>
      </button>
    </div>
  );
};
