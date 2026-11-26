import React, { useState, useRef, useEffect } from 'react';
import { Accessibility, Contrast, PauseCircle, Type, RotateCcw, ChevronDown } from 'lucide-react';
import { useAccessibility } from '../context/AccessibilityContext';

interface AccessibilityMenuProps {
  compact?: boolean;
}

interface ToggleOption {
  id: 'highContrast' | 'reduceMotion' | 'largeText';
  label: string;
  description: string;
  checked: boolean;
  onToggle: () => void;
  icon: React.ReactNode;
}

export const AccessibilityMenu: React.FC<AccessibilityMenuProps> = ({ compact = false }) => {
  const {
    settings,
    activeCount,
    toggleHighContrast,
    toggleReduceMotion,
    toggleLargeText,
    resetSettings,
  } = useAccessibility();

  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const options: ToggleOption[] = [
    {
      id: 'highContrast',
      label: 'High Contrast Mode',
      description: 'Boost text, border, and focus outline contrast',
      checked: settings.highContrast,
      onToggle: toggleHighContrast,
      icon: <Contrast className="w-4 h-4 shrink-0" />,
    },
    {
      id: 'reduceMotion',
      label: 'Reduce Motion',
      description: 'Disable transitions, pulses, and animations',
      checked: settings.reduceMotion,
      onToggle: toggleReduceMotion,
      icon: <PauseCircle className="w-4 h-4 shrink-0" />,
    },
    {
      id: 'largeText',
      label: 'Large Text',
      description: 'Scale interface font sizes for easier reading',
      checked: settings.largeText,
      onToggle: toggleLargeText,
      icon: <Type className="w-4 h-4 shrink-0" />,
    },
  ];

  const renderSwitchRow = (opt: ToggleOption) => (
    <button
      key={opt.id}
      type="button"
      role="switch"
      aria-checked={opt.checked}
      onClick={opt.onToggle}
      className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl text-left transition-colors cursor-pointer ${
        opt.checked
          ? 'bg-blue-50/90 dark:bg-blue-950/60 border border-[#0066CC]/30 dark:border-[#38BDF8]/40'
          : 'hover:bg-slate-100/80 dark:hover:bg-[#1A284A] border border-transparent'
      }`}
    >
      <div className="flex items-start gap-2.5 min-w-0">
        <div
          className={`mt-0.5 p-1.5 rounded-lg ${
            opt.checked
              ? 'bg-[#0066CC] text-white dark:bg-[#38BDF8] dark:text-[#0B1120]'
              : 'bg-slate-100 dark:bg-[#1A284A] text-slate-600 dark:text-slate-300'
          }`}
        >
          {opt.icon}
        </div>
        <div className="min-w-0">
          <div className="text-xs font-bold text-[#14243A] dark:text-white leading-snug">
            {opt.label}
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug mt-0.5">
            {opt.description}
          </div>
        </div>
      </div>

      {/* Visual Toggle Track */}
      <span
        aria-hidden="true"
        className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors ${
          opt.checked
            ? 'bg-[#0066CC] dark:bg-[#38BDF8]'
            : 'bg-slate-300 dark:bg-slate-600'
        }`}
      >
        <span
          className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white dark:bg-[#0B1120] shadow-xs transition-transform ${
            opt.checked ? 'translate-x-4.5' : 'translate-x-1'
          }`}
        />
      </span>
    </button>
  );

  if (compact) {
    return (
      <div
        className="p-2.5 bg-slate-50 dark:bg-[#131D35] rounded-xl border border-slate-200 dark:border-slate-800 space-y-2"
        role="region"
        aria-label="Accessibility settings"
      >
        <div className="flex items-center justify-between px-1">
          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800 dark:text-slate-100">
            <Accessibility className="w-4 h-4 text-[#0066CC] dark:text-[#38BDF8]" />
            <span>Accessibility</span>
            {activeCount > 0 && (
              <span className="ml-1 px-1.5 py-0.5 text-[10px] font-extrabold tabular-nums rounded-md bg-[#0066CC]/10 dark:bg-[#38BDF8]/15 text-[#0066CC] dark:text-[#38BDF8]">
                {activeCount} on
              </span>
            )}
          </div>
          {activeCount > 0 && (
            <button
              type="button"
              onClick={resetSettings}
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#0066CC] dark:text-[#38BDF8] hover:underline cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset</span>
            </button>
          )}
        </div>
        <div className="space-y-1">{options.map(renderSwitchRow)}</div>
      </div>
    );
  }

  return (
    <div className="relative" ref={containerRef}>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-label={
          activeCount > 0
            ? `Accessibility settings (${activeCount} active)`
            : 'Accessibility settings'
        }
        title="Accessibility Settings (High Contrast, Reduce Motion, Large Text)"
        className={`relative inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-xs font-semibold transition-all cursor-pointer select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0066CC] ${
          isOpen || activeCount > 0
            ? 'bg-blue-50 dark:bg-[#15223E] text-[#0066CC] dark:text-[#38BDF8] border-[#0066CC]/40 dark:border-[#38BDF8]/50 shadow-2xs'
            : 'bg-slate-50 dark:bg-[#15223E] hover:bg-slate-100 dark:hover:bg-[#1B2C50] text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 shadow-2xs'
        }`}
      >
        <Accessibility className="w-4 h-4 shrink-0" />
        <span className="hidden 2xl:inline text-[11px] font-bold">Accessibility</span>
        {activeCount > 0 && (
          <span
            className="inline-flex items-center justify-center min-w-[16px] h-4 px-1 rounded-full bg-[#0066CC] dark:bg-[#38BDF8] text-white dark:text-[#0B1120] text-[10px] font-extrabold tabular-nums"
            aria-hidden="true"
          >
            {activeCount}
          </span>
        )}
        <ChevronDown
          className={`w-3 h-3 opacity-70 transition-transform duration-200 ${
            isOpen ? 'rotate-180' : ''
          }`}
        />
      </button>

      {isOpen && (
        <div
          role="menu"
          aria-label="Accessibility settings"
          className="absolute right-0 mt-1.5 w-80 bg-white dark:bg-[#131D35] rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-700/80 z-50 overflow-hidden"
        >
          {/* Header */}
          <div className="px-4 py-3 bg-slate-50 dark:bg-[#0D1527] border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-[#0066CC]/10 dark:bg-[#38BDF8]/15 flex items-center justify-center text-[#0066CC] dark:text-[#38BDF8]">
                <Accessibility className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-xs font-extrabold text-[#14243A] dark:text-white leading-tight">
                  Accessibility Settings
                </h3>
                <p className="text-[10px] text-slate-500 dark:text-slate-400">
                  Applies across the entire platform
                </p>
              </div>
            </div>
            <span className="text-[10px] font-bold tabular-nums px-2 py-0.5 rounded-md bg-slate-200/70 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
              {activeCount > 0 ? `${activeCount} active` : 'Default'}
            </span>
          </div>

          {/* Toggles */}
          <div className="p-2 space-y-1">{options.map(renderSwitchRow)}</div>

          {/* Footer */}
          <div className="px-3.5 py-2.5 bg-slate-50/80 dark:bg-[#0D1527]/70 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
            <span className="text-[10px] text-slate-500 dark:text-slate-400">
              Saved automatically on this device
            </span>
            <button
              type="button"
              onClick={resetSettings}
              disabled={activeCount === 0}
              className={`inline-flex items-center gap-1 text-[11px] font-bold px-2 py-1 rounded-lg transition-colors ${
                activeCount > 0
                  ? 'text-[#0066CC] dark:text-[#38BDF8] hover:bg-blue-50 dark:hover:bg-blue-950/60 cursor-pointer'
                  : 'text-slate-400 dark:text-slate-600 cursor-not-allowed'
              }`}
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
