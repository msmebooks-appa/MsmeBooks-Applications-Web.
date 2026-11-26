import React, { useState, useRef, useEffect } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { Globe, Check, ChevronDown } from 'lucide-react';
import { LanguageCode } from '../i18n/translations';

interface LanguageSelectorProps {
  variant?: 'topbar' | 'navbar' | 'mobile' | 'footer';
  className?: string;
}

export const LanguageSelector: React.FC<LanguageSelectorProps> = ({
  variant = 'navbar',
  className = ''
}) => {
  const { currentLanguage, setLanguage, languageInfo, languages } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  if (variant === 'mobile') {
    return (
      <div className={`space-y-1.5 ${className}`}>
        <div className="text-[10px] font-bold text-slate-400 dark:text-slate-400 uppercase tracking-wider flex items-center justify-between">
          <span className="flex items-center gap-1.5">
            <Globe className="w-3 h-3 text-blue-500 dark:text-lime-400" />
            <span>Select Language / Langue / Idioma</span>
          </span>
          <span className="text-blue-700 dark:text-lime-400 font-bold">
            {languageInfo.flagEmoji} {languageInfo.nativeName}
          </span>
        </div>
        <div className="grid grid-cols-2 gap-1.5">
          {languages.map((lang) => {
            const isSelected = lang.code === currentLanguage;
            return (
              <button
                key={lang.code}
                onClick={() => setLanguage(lang.code as LanguageCode)}
                className={`flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-blue-700 text-white shadow-xs'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className="text-sm">{lang.flagEmoji}</span>
                  <div className="text-left">
                    <span className="font-bold uppercase tracking-wide text-[11px] block">{lang.code}</span>
                    <span className="text-[10px] opacity-90 block leading-tight">{lang.nativeName}</span>
                  </div>
                </div>
                {isSelected && <Check className="w-3.5 h-3.5 text-lime-400" />}
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  if (variant === 'topbar') {
    return (
      <div className={`relative ${className}`} ref={dropdownRef}>
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className="flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] font-medium text-slate-300 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
          title="Change language / Changer de langue / Mudar idioma"
        >
          <span className="text-sm">{languageInfo.flagEmoji}</span>
          <span className="font-bold tracking-wide uppercase">{languageInfo.code}</span>
          <span className="hidden sm:inline text-slate-400 font-normal">({languageInfo.nativeName})</span>
          <ChevronDown className={`w-3 h-3 text-slate-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
        </button>

        {isOpen && (
          <div className="absolute right-0 mt-1.5 w-64 bg-slate-900 border border-slate-750 text-white rounded-xl shadow-2xl py-1.5 z-50 animate-in fade-in zoom-in-95 duration-100">
            <div className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400 border-b border-slate-800 flex items-center justify-between">
              <span>Pan-African & Global Languages</span>
              <Globe className="w-3 h-3 text-lime-400" />
            </div>
            <div className="py-1">
              {languages.map((lang) => {
                const isSelected = lang.code === currentLanguage;
                return (
                  <button
                    key={lang.code}
                    onClick={() => {
                      setLanguage(lang.code as LanguageCode);
                      setIsOpen(false);
                    }}
                    className={`w-full flex items-center justify-between px-3 py-2 text-xs text-left transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-blue-600/30 text-lime-300 font-semibold'
                        : 'text-slate-200 hover:bg-slate-800 hover:text-white'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="text-base">{lang.flagEmoji}</span>
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="font-bold">{lang.nativeName}</span>
                          <span className="text-[10px] font-mono uppercase text-slate-400">[{lang.code}]</span>
                        </div>
                        <div className="text-[10px] text-slate-400 line-clamp-1">{lang.region}</div>
                      </div>
                    </div>
                    {isSelected && <Check className="w-4 h-4 text-lime-400 shrink-0 ml-2" />}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    );
  }

  if (variant === 'footer') {
    return (
      <div className={`flex flex-wrap items-center gap-2 ${className}`}>
        <span className="text-xs text-slate-400 flex items-center gap-1">
          <Globe className="w-3.5 h-3.5 text-lime-400" />
          <span>Language:</span>
        </span>
        <div className="inline-flex items-center bg-slate-900 p-0.5 rounded-lg border border-slate-800">
          {languages.map((lang) => {
            const isSelected = lang.code === currentLanguage;
            return (
              <button
                key={lang.code}
                onClick={() => setLanguage(lang.code as LanguageCode)}
                className={`px-2 py-1 rounded text-xs font-semibold flex items-center gap-1 transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-blue-700 text-white shadow-xs font-bold'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800'
                }`}
                title={`${lang.name} (${lang.region})`}
              >
                <span>{lang.flagEmoji}</span>
                <span className="uppercase text-[11px]">{lang.code}</span>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  // Default: navbar variant
  return (
    <div className={`relative ${className}`} ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="p-1.5 sm:px-2.5 sm:py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-850 text-slate-700 dark:text-slate-200 hover:text-blue-700 dark:hover:text-lime-300 hover:bg-slate-200/70 dark:hover:bg-slate-750 transition-all cursor-pointer shadow-2xs flex items-center gap-1.5 group"
        title="Switch language / Changer de langue / Mudar idioma"
      >
        <span className="text-sm">{languageInfo.flagEmoji}</span>
        <span className="hidden sm:inline font-bold text-xs uppercase tracking-wider">{languageInfo.code}</span>
        <ChevronDown className={`w-3 h-3 text-slate-500 dark:text-slate-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-64 bg-white dark:bg-slate-900 rounded-xl shadow-xl border border-slate-200 dark:border-slate-700 py-1.5 z-50 animate-in fade-in zoom-in-95 duration-100">
          <div className="px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-400 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
            <span>Select Language</span>
            <Globe className="w-3.5 h-3.5 text-blue-600 dark:text-lime-400" />
          </div>
          <div className="py-1">
            {languages.map((lang) => {
              const isSelected = lang.code === currentLanguage;
              return (
                <button
                  key={lang.code}
                  onClick={() => {
                    setLanguage(lang.code as LanguageCode);
                    setIsOpen(false);
                  }}
                  className={`w-full flex items-center justify-between px-3 py-2 text-xs text-left transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-blue-50/80 dark:bg-blue-950/60 font-semibold text-blue-900 dark:text-lime-300'
                      : 'text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <span className="text-base">{lang.flagEmoji}</span>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold">{lang.nativeName}</span>
                        <span className="text-[10px] text-slate-400 uppercase font-mono">({lang.code})</span>
                      </div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400 leading-tight">
                        {lang.region}
                      </div>
                    </div>
                  </div>
                  {isSelected && <Check className="w-3.5 h-3.5 text-blue-700 dark:text-lime-400 shrink-0 ml-2" />}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
