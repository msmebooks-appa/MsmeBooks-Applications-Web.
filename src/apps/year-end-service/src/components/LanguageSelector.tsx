import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, Globe, Check } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { LanguageCode } from '../types';

interface LanguageSelectorProps {
  variant?: 'header' | 'compact' | 'mobile-drawer' | 'footer';
  className?: string;
  id?: string;
}

export const LanguageSelector: React.FC<LanguageSelectorProps> = ({
  variant = 'header',
  className = '',
  id = 'global-language-selector',
}) => {
  const { currentLanguage, setLanguage, languages, currentLanguageOption, t } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close on outside click
  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleOutsideClick);
    }
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
    };
  }, [isOpen]);

  // Close on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  const handleSelect = (code: LanguageCode) => {
    setLanguage(code);
    setIsOpen(false);
  };

  // FOOTER SELECTOR VARIANT (Standard Select)
  if (variant === 'footer') {
    return (
      <div className={`relative flex items-center gap-2 ${className}`}>
        <span className="text-slate-400 flex items-center gap-1.5 text-xs">
          <Globe className="w-3.5 h-3.5 text-[#84cc16]" />
          <span>{t('footer.languageSelector', 'Language:')}</span>
        </span>
        <select
          id={id}
          value={currentLanguage}
          onChange={(e) => setLanguage(e.target.value as LanguageCode)}
          aria-label="Select display language"
          className="bg-slate-900 border border-slate-700 text-white rounded-lg px-2.5 py-1 text-xs focus:outline-none focus:border-[#84cc16] cursor-pointer hover:border-slate-600 transition-colors"
        >
          {languages.map((l) => (
            <option key={l.code} value={l.code} className="bg-[#0b1528] text-white">
              {l.flag} {l.nativeName} ({l.name})
            </option>
          ))}
        </select>
      </div>
    );
  }

  // MOBILE DRAWER FULL ROW VARIANT
  if (variant === 'mobile-drawer') {
    return (
      <div className={`relative ${className}`} ref={dropdownRef}>
        <button
          type="button"
          id={id}
          onClick={() => setIsOpen(!isOpen)}
          className="w-full flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700 text-left transition-all hover:border-[#84cc16]/50"
          aria-label={`Select platform language (${currentLanguageOption.nativeName})`}
          aria-expanded={isOpen}
        >
          <div className="flex items-center gap-2.5">
            <span className="text-xl" role="img" aria-hidden="true">
              {currentLanguageOption.flag}
            </span>
            <div className="flex flex-col">
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-bold text-slate-900 dark:text-slate-100">
                  {currentLanguageOption.nativeName}
                </span>
                <span className="text-[10px] uppercase font-bold text-[#0652CC] dark:text-[#38bdf8] bg-blue-50 dark:bg-blue-950/60 px-1.5 py-0.5 rounded">
                  {currentLanguageOption.code.toUpperCase()}
                </span>
              </div>
              <span className="text-[10px] text-slate-500 dark:text-slate-400">
                {currentLanguageOption.region}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-1 text-slate-400">
            <Globe className="w-3.5 h-3.5" />
            <ChevronDown
              className={`w-4 h-4 transition-transform duration-200 ${
                isOpen ? 'rotate-180 text-[#84cc16]' : ''
              }`}
            />
          </div>
        </button>

        {isOpen && (
          <div
            role="menu"
            aria-label="Available languages"
            className="mt-2 w-full bg-white dark:bg-[#0c1626] rounded-2xl shadow-xl border border-slate-200 dark:border-slate-800 p-2 z-50 animate-in fade-in slide-in-from-top-1 duration-150"
          >
            <div className="px-2 py-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 flex items-center justify-between">
              <span>African & Global Languages</span>
              <span className="text-[#84cc16] font-semibold">
                {languages.length} Languages
              </span>
            </div>
            <div className="space-y-1 mt-1 max-h-64 overflow-y-auto pr-0.5">
              {languages.map((l) => {
                const isSelected = l.code === currentLanguage;
                return (
                  <button
                    key={l.code}
                    type="button"
                    role="menuitemradio"
                    aria-checked={isSelected}
                    onClick={() => handleSelect(l.code)}
                    className={`w-full flex items-center justify-between p-2.5 rounded-xl text-left text-xs transition-colors ${
                      isSelected
                        ? 'bg-blue-50/80 dark:bg-blue-950/50 text-[#0866FF] dark:text-blue-300 font-semibold'
                        : 'hover:bg-slate-50 dark:hover:bg-slate-800/60 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="text-xl" role="img" aria-hidden="true">
                        {l.flag}
                      </span>
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="font-bold text-slate-900 dark:text-slate-100">
                            {l.nativeName}
                          </span>
                          <span className="text-[10px] text-slate-400">({l.name})</span>
                        </div>
                        <div className="text-[10px] text-slate-500 dark:text-slate-400">
                          {l.region}
                        </div>
                      </div>
                    </div>
                    {isSelected && (
                      <Check className="w-4 h-4 text-[#84cc16] stroke-[2.5] shrink-0" />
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

  const isCompact = variant === 'compact';

  // DESKTOP & COMPACT HEADER DROPDOWN
  return (
    <div className={`relative ${className}`} ref={dropdownRef}>
      <button
        type="button"
        id={id}
        onClick={() => setIsOpen(!isOpen)}
        aria-label={`${t('nav.languageSelect', 'Language')}: ${currentLanguageOption.nativeName}`}
        aria-expanded={isOpen}
        aria-haspopup="menu"
        title={`${t('nav.languageSelect', 'Language')}: ${currentLanguageOption.nativeName} (${currentLanguageOption.name})`}
        className={`flex items-center rounded-xl bg-slate-50/90 dark:bg-slate-800/80 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200/80 dark:border-slate-700/80 hover:border-slate-300 dark:hover:border-slate-600 transition-all font-semibold shadow-xs ${
          isCompact ? 'gap-1 px-1.5 py-1 text-[11px]' : 'gap-1.5 px-2.5 py-1.5 text-xs'
        }`}
      >
        {!isCompact && (
          <Globe className="w-3.5 h-3.5 text-[#0652CC] dark:text-[#38bdf8] shrink-0" />
        )}
        <span className={isCompact ? 'text-sm leading-none' : 'text-base leading-none'} role="img" aria-hidden="true">
          {currentLanguageOption.flag}
        </span>
        <span className="text-[11px] sm:text-xs uppercase font-bold tracking-wide text-slate-800 dark:text-slate-100">
          {currentLanguageOption.code}
        </span>
        <ChevronDown
          className={`w-3 h-3 sm:w-3.5 sm:h-3.5 text-slate-400 dark:text-slate-400 transition-transform duration-200 ${
            isOpen ? 'rotate-180 text-[#84cc16]' : ''
          }`}
        />
      </button>

      {isOpen && (
        <div
          id={`${id}-menu`}
          role="menu"
          aria-label="Pan-African and global languages"
          className="absolute top-full right-0 mt-2 w-72 max-w-[calc(100vw-1.5rem)] bg-white dark:bg-[#0c1626] rounded-2xl shadow-xl dark:shadow-2xl dark:shadow-black/60 border border-slate-200 dark:border-slate-800 p-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150"
        >
          <div className="px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 border-b border-slate-100 dark:border-slate-800/80 mb-1 flex items-center justify-between">
            <span>African & Global Languages</span>
            <span className="inline-flex items-center gap-1 text-[#65a30d] dark:text-[#84cc16] font-semibold">
              <Globe className="w-3 h-3" />
              {languages.length}
            </span>
          </div>

          <div className="space-y-1 max-h-80 overflow-y-auto pr-0.5">
            {languages.map((l) => {
              const isSelected = l.code === currentLanguage;
              return (
                <button
                  key={l.code}
                  type="button"
                  role="menuitemradio"
                  aria-checked={isSelected}
                  onClick={() => handleSelect(l.code)}
                  className={`w-full flex items-center justify-between px-2.5 py-2 rounded-xl text-left text-xs transition-colors group ${
                    isSelected
                      ? 'bg-blue-50/80 dark:bg-blue-950/50 text-[#0866FF] dark:text-blue-300 font-semibold'
                      : 'hover:bg-slate-50 dark:hover:bg-slate-800/60 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="text-lg shrink-0" role="img" aria-hidden="true">
                      {l.flag}
                    </span>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-slate-900 dark:text-slate-100 group-hover:text-[#0866FF] dark:group-hover:text-[#84cc16] truncate">
                          {l.nativeName}
                        </span>
                        <span className="text-[10px] text-slate-400 shrink-0">
                          {l.name !== l.nativeName ? `· ${l.name}` : l.code.toUpperCase()}
                        </span>
                      </div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                        {l.region}
                      </div>
                    </div>
                  </div>
                  {isSelected && (
                    <Check className="w-4 h-4 text-[#84cc16] stroke-[2.5] shrink-0 ml-2" />
                  )}
                </button>
              );
            })}
          </div>

          <div className="mt-2 pt-2 border-t border-slate-100 dark:border-slate-800/80 px-2 py-1 text-[10px] text-slate-400 dark:text-slate-500 text-center">
            Instant UI & regional terminology translation
          </div>
        </div>
      )}
    </div>
  );
};
