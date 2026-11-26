import React, { useState, useRef, useEffect } from 'react';
import { Sun, Moon, Monitor, Sunset, Check } from 'lucide-react';
import { useTheme, Theme } from '../../context/ThemeContext';

interface ThemeToggleProps {
  variant?: 'icon' | 'segmented' | 'dropdown';
  className?: string;
  showLabels?: boolean;
}

export const ThemeToggle: React.FC<ThemeToggleProps> = ({
  variant = 'icon',
  className = '',
  showLabels = false,
}) => {
  const {
    theme,
    isDark,
    systemIsDark,
    schedule,
    nextScheduleTransition,
    setTheme,
    toggleTheme,
  } = useTheme();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (variant !== 'dropdown') return;

    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [variant]);

  if (variant === 'segmented') {
    const options: { value: Theme; label: string; shortLabel: string; icon: React.ReactNode }[] = [
      { value: 'light', label: 'Light', shortLabel: 'Light', icon: <Sun className="w-3.5 h-3.5" /> },
      { value: 'dark', label: 'Dark', shortLabel: 'Dark', icon: <Moon className="w-3.5 h-3.5" /> },
      { value: 'system', label: 'System', shortLabel: 'System', icon: <Monitor className="w-3.5 h-3.5" /> },
      {
        value: 'schedule',
        label: 'Sunset–Sunrise',
        shortLabel: 'Auto Schedule',
        icon: <Sunset className="w-3.5 h-3.5" />,
      },
    ];

    return (
      <div
        className={`grid grid-cols-2 sm:inline-flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/60 ${className}`}
        role="group"
        aria-label="Select color theme"
      >
        {options.map((opt) => {
          const isActive = theme === opt.value;
          return (
            <button
              key={opt.value}
              type="button"
              id={`btn-theme-mode-${opt.value}`}
              onClick={() => setTheme(opt.value)}
              className={`
                min-h-[38px] flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap shrink-0
                ${
                  isActive
                    ? 'bg-white dark:bg-[#0F4C81] text-[#072644] dark:text-white shadow-xs font-bold'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-white/50 dark:hover:bg-slate-700/40'
                }
              `}
              title={`Switch to ${opt.label} mode`}
            >
              {opt.icon}
              {showLabels && <span>{opt.label}</span>}
            </button>
          );
        })}
      </div>
    );
  }

  if (variant === 'dropdown') {
    const modeChoices: {
      value: Theme;
      label: string;
      hint: string;
      icon: React.ReactNode;
    }[] = [
      {
        value: 'light',
        label: 'Light Mode',
        hint: 'Always bright daylight canvas',
        icon: <Sun className="w-4 h-4 text-amber-500" />,
      },
      {
        value: 'dark',
        label: 'Dark Mode',
        hint: 'Always deep midnight palette',
        icon: <Moon className="w-4 h-4 text-sky-400" />,
      },
      {
        value: 'system',
        label: 'Auto: System Preference',
        hint: `OS currently prefers ${systemIsDark ? 'Dark' : 'Light'}`,
        icon: <Monitor className="w-4 h-4 text-[#0F4C81] dark:text-[#9AE61C]" />,
      },
      {
        value: 'schedule',
        label: 'Auto: Sunset to Sunrise',
        hint: `${schedule.sunsetTime} – ${schedule.sunriseTime} · ${nextScheduleTransition}`,
        icon: <Sunset className="w-4 h-4 text-[#65A30D] dark:text-[#84CC16]" />,
      },
    ];

    const activeTriggerIcon =
      theme === 'schedule' ? (
        <Sunset className="w-4 h-4 text-[#4D7C0F] dark:text-[#84CC16]" />
      ) : theme === 'system' ? (
        <Monitor className="w-4 h-4 text-[#0F4C81] dark:text-[#9AE61C]" />
      ) : isDark ? (
        <Sun className="w-4 h-4 text-amber-500 dark:text-amber-400" />
      ) : (
        <Moon className="w-4 h-4 text-[#072644] dark:text-amber-300" />
      );

    return (
      <div className={`relative ${className}`} ref={dropdownRef}>
        <button
          type="button"
          id="btn-theme-dropdown-trigger"
          onClick={() => setDropdownOpen((prev) => !prev)}
          aria-expanded={dropdownOpen}
          aria-haspopup="menu"
          aria-label="Theme & Auto-Dark Mode options"
          title={`Theme: ${theme === 'schedule' ? 'Sunset–Sunrise Auto' : theme === 'system' ? 'System Auto' : isDark ? 'Dark' : 'Light'}`}
          className="relative inline-flex items-center justify-center min-h-[38px] min-w-[38px] p-2 rounded-xl transition-colors cursor-pointer bg-slate-100 hover:bg-slate-200 text-slate-700 dark:bg-white/10 dark:hover:bg-white/15 border border-slate-200/80 dark:border-white/10"
        >
          {activeTriggerIcon}
          {showLabels && (
            <span className="ml-2 text-xs font-medium text-slate-700 dark:text-slate-200">
              {theme === 'schedule'
                ? 'Schedule'
                : theme === 'system'
                ? 'System'
                : isDark
                ? 'Dark'
                : 'Light'}
            </span>
          )}
        </button>

        {dropdownOpen && (
          <div
            role="menu"
            aria-label="Theme mode selection"
            className="absolute right-0 mt-2 w-72 bg-white dark:bg-[#0A1F36] rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-700 overflow-hidden z-50 text-left"
          >
            <div className="px-3.5 py-2.5 border-b border-slate-100 dark:border-slate-800 bg-slate-50/80 dark:bg-[#071626]/80">
              <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#072644] dark:text-white">
                Appearance &amp; Auto-Dark Mode
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Active: {isDark ? 'Dark' : 'Light'} ·{' '}
                {theme === 'schedule'
                  ? 'Sunset–Sunrise'
                  : theme === 'system'
                  ? 'System'
                  : 'Manual'}
              </p>
            </div>

            <div className="py-1 divide-y divide-slate-100 dark:divide-slate-800/80">
              {modeChoices.map((choice) => {
                const isActive = theme === choice.value;
                return (
                  <button
                    key={choice.value}
                    type="button"
                    role="menuitemradio"
                    aria-checked={isActive}
                    onClick={() => {
                      setTheme(choice.value);
                      setDropdownOpen(false);
                    }}
                    className={`w-full px-3.5 py-2.5 text-left flex items-center justify-between gap-2.5 transition-colors cursor-pointer min-h-[48px] ${
                      isActive
                        ? 'bg-[#0F4C81]/[0.06] dark:bg-[#84CC16]/12 text-[#072644] dark:text-white'
                        : 'hover:bg-slate-50 dark:hover:bg-slate-800/60 text-slate-700 dark:text-slate-200'
                    }`}
                  >
                    <div className="flex items-start gap-2.5 min-w-0">
                      <div className="mt-0.5 shrink-0">{choice.icon}</div>
                      <div className="min-w-0">
                        <div className="text-xs font-bold truncate">{choice.label}</div>
                        <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                          {choice.hint}
                        </div>
                      </div>
                    </div>
                    {isActive && (
                      <Check className="w-4 h-4 text-[#65A30D] dark:text-[#84CC16] shrink-0 stroke-[3]" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    );
  }

  // Default: Icon toggle button
  return (
    <button
      type="button"
      onClick={toggleTheme}
      className={`
        relative inline-flex items-center justify-center p-2 rounded-xl transition-colors cursor-pointer
        bg-slate-100 hover:bg-slate-200 text-slate-700
        dark:bg-white/10 dark:hover:bg-white/15 dark:text-amber-300
        border border-slate-200/80 dark:border-white/10
        ${className}
      `}
      title={
        theme === 'schedule'
          ? `Auto (Sunset–Sunrise): ${isDark ? 'Dark' : 'Light'} · Click to toggle`
          : theme === 'system'
          ? `Auto (System): ${isDark ? 'Dark' : 'Light'} · Click to toggle`
          : isDark
          ? 'Switch to Light mode'
          : 'Switch to Dark mode'
      }
      aria-label={isDark ? 'Switch to Light mode' : 'Switch to Dark mode'}
    >
      {isDark ? (
        <Sun className="w-4 h-4 text-amber-400 transition-transform rotate-0" />
      ) : (
        <Moon className="w-4 h-4 text-[#072644] transition-transform -rotate-12" />
      )}
      {showLabels && (
        <span className="ml-2 text-xs font-medium text-slate-700 dark:text-slate-200">
          {isDark ? 'Dark' : 'Light'}
        </span>
      )}
    </button>
  );
};
