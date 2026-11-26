import React from 'react';
import { Sun, Moon } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

interface ThemeToggleProps {
  className?: string;
  variant?: 'compact' | 'full';
  id?: string;
}

export const ThemeToggle: React.FC<ThemeToggleProps> = ({
  className = '',
  variant = 'compact',
  id = 'theme-toggle-btn',
}) => {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';

  if (variant === 'full') {
    return (
      <button
        id={id}
        type="button"
        onClick={toggleTheme}
        aria-pressed={isDark}
        aria-label={`Switch to ${isDark ? 'light' : 'dark'} mode`}
        className={`w-full flex items-center justify-between p-3 rounded-xl transition-all duration-200 ${
          isDark
            ? 'bg-slate-800/80 text-slate-100 hover:bg-slate-800 border border-slate-700'
            : 'bg-slate-100 text-slate-800 hover:bg-slate-200 border border-slate-200'
        } ${className}`}
      >
        <div className="flex items-center gap-2.5">
          <div
            className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${
              isDark
                ? 'bg-amber-400/10 text-amber-400'
                : 'bg-blue-600/10 text-blue-700'
            }`}
          >
            {isDark ? (
              <Moon className="w-4 h-4 text-[#84cc16]" />
            ) : (
              <Sun className="w-4 h-4 text-amber-500" />
            )}
          </div>
          <div className="text-left">
            <div className="text-sm font-semibold">
              {isDark ? 'Dark Mode Active' : 'Light Mode Active'}
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400">
              {isDark
                ? 'Tap to switch to daylight crisp theme'
                : 'Tap to switch to charcoal dark theme'}
            </div>
          </div>
        </div>

        <div
          className={`w-12 h-6 rounded-full p-0.5 transition-colors duration-200 flex items-center ${
            isDark
              ? 'bg-[#84cc16] justify-end'
              : 'bg-slate-300 dark:bg-slate-700 justify-start'
          }`}
        >
          <div className="w-5 h-5 rounded-full bg-white shadow-sm flex items-center justify-center">
            {isDark ? (
              <Moon className="w-3 h-3 text-[#0f2b5c]" />
            ) : (
              <Sun className="w-3 h-3 text-amber-500" />
            )}
          </div>
        </div>
      </button>
    );
  }

  return (
    <button
      id={id}
      type="button"
      onClick={toggleTheme}
      role="switch"
      aria-checked={isDark}
      aria-label={`Toggle theme (currently ${isDark ? 'dark' : 'light'} mode)`}
      title={`Switch to ${isDark ? 'light' : 'dark'} mode`}
      className={`inline-flex items-center gap-0.5 p-1 rounded-full border backdrop-blur-md transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-[#84cc16]/60 bg-slate-100/90 dark:bg-[#11192b]/95 border-slate-200 dark:border-slate-700 shadow-xs hover:border-[#0f2b5c]/40 dark:hover:border-[#84cc16]/60 active:scale-95 ${className}`}
    >
      <span
        className={`flex items-center gap-1 px-1.5 py-1 rounded-full text-[10px] font-bold transition-all duration-200 ${
          !isDark
            ? 'bg-white text-amber-500 shadow-xs'
            : 'text-slate-400 hover:text-slate-200'
        }`}
      >
        <Sun className="w-3.5 h-3.5" />
        <span className="hidden xl:inline text-slate-800 dark:text-slate-300">
          Light
        </span>
      </span>

      <span
        className={`flex items-center gap-1 px-1.5 py-1 rounded-full text-[10px] font-bold transition-all duration-200 ${
          isDark
            ? 'bg-[#0f2b5c] text-[#84cc16] shadow-xs ring-1 ring-[#84cc16]/40'
            : 'text-slate-400 hover:text-slate-600'
        }`}
      >
        <Moon className="w-3.5 h-3.5" />
        <span className="hidden xl:inline text-slate-600 dark:text-white">
          Dark
        </span>
      </span>
    </button>
  );
};
