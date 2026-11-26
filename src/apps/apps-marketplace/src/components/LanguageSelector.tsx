import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, Check, Globe } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { LanguageDefinition } from '../translations/translations';

export const LanguageSelector: React.FC = () => {
  const { language, setLanguage, languageInfo, supportedLanguages, t } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const handleSelectLanguage = (lang: LanguageDefinition) => {
    setLanguage(lang.code);
    setIsOpen(false);
  };

  return (
    <div ref={dropdownRef} className="relative">
      {/* Trigger Button */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center gap-1.5 px-2 sm:px-2.5 py-1.5 sm:py-2 text-xs font-semibold rounded-lg border transition-all ${
          isOpen
            ? 'bg-blue-50 dark:bg-blue-950/60 text-[#0A58CA] dark:text-[#84CC16] border-[#0A58CA]/40 shadow-xs ring-2 ring-[#0A58CA]/20'
            : 'bg-white dark:bg-[#0F1B33] text-slate-700 dark:text-slate-200 border-slate-200/80 dark:border-slate-700/80 hover:bg-slate-50 dark:hover:bg-[#152342] hover:text-[#0A58CA]'
        }`}
        title={`${t('lang.title')}: ${languageInfo.nativeName} (${languageInfo.region})`}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
      >
        <span className="text-sm leading-none" role="img" aria-label={languageInfo.name}>
          {languageInfo.flag}
        </span>
        <span className="font-mono text-[11px] font-bold tracking-wider uppercase">
          {languageInfo.code}
        </span>
        <ChevronDown
          className={`w-3 h-3 text-slate-400 dark:text-slate-500 transition-transform duration-150 ${
            isOpen ? 'rotate-180 text-[#0A58CA] dark:text-[#84CC16]' : ''
          }`}
        />
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div className="absolute right-0 mt-2 w-72 sm:w-80 bg-white dark:bg-[#0E1A34] rounded-xl shadow-2xl border border-slate-200 dark:border-slate-700/80 p-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
          {/* Header */}
          <div className="px-3 py-2 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <Globe className="w-4 h-4 text-[#0A58CA] dark:text-[#84CC16]" />
              <span className="text-xs font-bold text-slate-900 dark:text-white">
                {t('lang.title')}
              </span>
            </div>
            <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">
              {t('lang.subtitle')}
            </p>
          </div>

          {/* Languages List */}
          <div className="py-1 space-y-1" role="listbox">
            {supportedLanguages.map((lang) => {
              const isSelected = lang.code === language;
              return (
                <button
                  key={lang.code}
                  type="button"
                  onClick={() => handleSelectLanguage(lang)}
                  role="option"
                  aria-selected={isSelected}
                  className={`w-full text-left px-3 py-2 rounded-lg flex items-center justify-between transition-colors ${
                    isSelected
                      ? 'bg-blue-50 dark:bg-blue-950/70 text-[#0A58CA] dark:text-white font-semibold'
                      : 'hover:bg-slate-50 dark:hover:bg-[#142447] text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <div className="flex items-start gap-2.5 min-w-0">
                    <span className="text-xl leading-none shrink-0 mt-0.5" role="img" aria-label={lang.name}>
                      {lang.flag}
                    </span>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-bold text-slate-900 dark:text-white">
                          {lang.nativeName}
                        </span>
                        <span className="text-[10px] uppercase font-mono px-1 py-0.2 bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 rounded">
                          {lang.code}
                        </span>
                      </div>
                      <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                        {lang.region}
                      </p>
                    </div>
                  </div>

                  {isSelected && (
                    <div className="w-5 h-5 rounded-full bg-[#0A58CA] dark:bg-[#84CC16] text-white dark:text-slate-950 flex items-center justify-center shrink-0 ml-2">
                      <Check className="w-3 h-3 stroke-[3]" />
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          {/* Footer note */}
          <div className="pt-2 mt-1 border-t border-slate-100 dark:border-slate-800 px-3 pb-1 text-center">
            <span className="text-[10px] text-slate-400 dark:text-slate-500">
              MsmeBooks Pan-African Multi-Lingual Architecture
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
