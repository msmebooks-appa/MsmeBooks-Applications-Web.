import React, { useState, useRef, useEffect, useMemo } from 'react';
import { useLanguage, LanguageCode, LanguageConfig, RegionalGroup } from '../context/LanguageContext';
import {
  ChevronDown,
  Check,
  Globe,
  Search,
  Sparkles,
  X,
  Compass,
  ArrowRight,
} from 'lucide-react';

interface LanguageSelectorProps {
  variant?: 'dropdown' | 'compact' | 'segmented';
  className?: string;
}

export const LanguageSelector: React.FC<LanguageSelectorProps> = ({
  variant = 'dropdown',
  className = '',
}) => {
  const { language, activeLanguage, setLanguage, languages, t } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<RegionalGroup>('all');
  const dropdownRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Focus search input when open
  useEffect(() => {
    if (isOpen && searchInputRef.current) {
      const timer = setTimeout(() => searchInputRef.current?.focus(), 60);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  // Close dropdown on outside click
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

  // Filtered languages based on search query and regional tab
  const filteredLanguages = useMemo(() => {
    let list = languages;

    // Filter by regional tab
    if (activeTab === 'african') {
      list = list.filter((l) => l.regionalGroup === 'african');
    } else if (activeTab === 'global') {
      list = list.filter((l) => l.regionalGroup === 'global');
    } else if (activeTab === 'asia') {
      list = list.filter((l) => l.regionalGroup === 'asia');
    } else if (activeTab === 'middle_east') {
      list = list.filter((l) => l.regionalGroup === 'middle_east');
    }

    // Filter by search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (l) =>
          l.name.toLowerCase().includes(q) ||
          l.nativeName.toLowerCase().includes(q) ||
          l.code.toLowerCase().includes(q) ||
          l.region.toLowerCase().includes(q)
      );
    }

    return list;
  }, [languages, searchQuery, activeTab]);

  // Quick switch top 6 commercial corridor languages
  const quickSwitchCodes: LanguageCode[] = ['en', 'fr', 'ha', 'yo', 'sw', 'ar', 'zh'];
  const quickSwitchLangs = languages.filter((l) => quickSwitchCodes.includes(l.code));

  // SEGMENTED VARIANT
  if (variant === 'segmented') {
    return (
      <div
        className={`inline-flex items-center p-1 rounded-xl bg-slate-100 dark:bg-[#0E1B34] border border-slate-200 dark:border-blue-900/50 ${className}`}
      >
        {quickSwitchLangs.map((item) => {
          const isSelected = item.code === language;
          return (
            <button
              key={item.code}
              onClick={() => setLanguage(item.code)}
              className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all flex items-center space-x-1 cursor-pointer ${
                isSelected
                  ? 'bg-[#0F4C81] text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
              title={`${item.nativeName} (${item.name})`}
            >
              <span>{item.flag}</span>
              <span className="uppercase">{item.code}</span>
            </button>
          );
        })}
      </div>
    );
  }

  // COMPACT VARIANT (for POS terminal status bar & mobile navigation drawer)
  if (variant === 'compact') {
    return (
      <div className="relative inline-block" ref={dropdownRef}>
        <button
          onClick={() => setIsOpen(!isOpen)}
          className={`flex items-center space-x-1 px-2 py-1 rounded-lg text-xs font-bold bg-white dark:bg-[#0E1B34] border border-slate-200 dark:border-blue-900/50 hover:border-[#84CC16] text-slate-800 dark:text-slate-200 transition-colors cursor-pointer shadow-2xs ${className}`}
          title="Select language"
        >
          <span className="text-sm">{activeLanguage.flag}</span>
          <span className="font-semibold">{activeLanguage.code.toUpperCase()}</span>
          <ChevronDown className="w-3 h-3 text-slate-400" />
        </button>

        {isOpen && (
          <div className="absolute right-0 mt-1.5 w-64 rounded-2xl bg-white dark:bg-[#0B1528] border border-slate-200 dark:border-blue-900/60 shadow-xl z-50 py-1.5 text-xs animate-in fade-in zoom-in-95 duration-150 max-h-80 overflow-y-auto">
            <div className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400 border-b border-slate-100 dark:border-blue-900/40 flex items-center justify-between">
              <span>{languages.length} Languages</span>
              <span className="text-[#84CC16]">Active: {activeLanguage.code.toUpperCase()}</span>
            </div>
            {languages.map((l) => (
              <button
                key={l.code}
                onClick={() => {
                  setLanguage(l.code);
                  setIsOpen(false);
                }}
                className={`w-full px-3 py-2 text-left flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors cursor-pointer ${
                  l.code === language
                    ? 'bg-blue-50 dark:bg-blue-950/60 text-[#0F4C81] dark:text-blue-300 font-bold'
                    : 'text-slate-700 dark:text-slate-200'
                }`}
              >
                <div className="flex items-center space-x-2">
                  <span className="text-base">{l.flag}</span>
                  <div>
                    <span className="font-semibold">{l.nativeName}</span>
                    <span className="text-[10px] text-slate-400 block -mt-0.5">{l.name}</span>
                  </div>
                </div>
                {l.code === language && <Check className="w-3.5 h-3.5 text-[#84CC16]" />}
              </button>
            ))}
          </div>
        )}
      </div>
    );
  }

  // STANDARD DROPDOWN VARIANT (for Main Header)
  return (
    <>
      <div className="relative inline-block" ref={dropdownRef}>
        <button
          id="language-selector-btn"
          onClick={() => setIsOpen(!isOpen)}
          className={`flex items-center space-x-1.5 px-2.5 py-1.5 rounded-full bg-slate-100 dark:bg-[#0E1B34] border border-slate-200 dark:border-blue-900/50 hover:border-[#84CC16]/60 dark:hover:border-[#84CC16]/60 text-slate-800 dark:text-slate-200 transition-all duration-200 text-xs font-bold cursor-pointer group shadow-2xs ${className}`}
          aria-label="Select display language"
        >
          <span className="text-sm">{activeLanguage.flag}</span>
          <span className="hidden sm:inline font-semibold">{activeLanguage.code.toUpperCase()}</span>
          <span className="hidden md:inline text-[11px] text-slate-500 dark:text-slate-400 font-normal">
            • {activeLanguage.nativeName}
          </span>
          <ChevronDown
            className={`w-3 h-3 text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-200 transition-transform ${
              isOpen ? 'rotate-180' : ''
            }`}
          />
        </button>

        {isOpen && (
          <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl bg-white dark:bg-[#0B1528] border border-slate-200 dark:border-blue-900/80 shadow-2xl z-50 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            {/* Header */}
            <div className="p-3 bg-slate-50 dark:bg-[#0E1B34] border-b border-slate-200 dark:border-blue-900/50">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-slate-900 dark:text-white flex items-center space-x-1.5">
                  <Globe className="w-3.5 h-3.5 text-[#0F4C81] dark:text-blue-400" />
                  <span>Choose Display Language</span>
                </span>
                <span className="text-[10px] font-bold text-[#84CC16] bg-[#84CC16]/10 px-2 py-0.5 rounded-full">
                  {languages.length} Available
                </span>
              </div>

              {/* Search Bar */}
              <div className="relative mt-2">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search Hausa, Yoruba, Swahili, Français, Chinese..."
                  className="w-full pl-8 pr-8 py-1.5 text-xs rounded-xl bg-white dark:bg-[#070D1E] border border-slate-200 dark:border-blue-900/50 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-hidden focus:border-[#0F4C81] dark:focus:border-blue-400"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                  >
                    <X className="w-3 h-3" />
                  </button>
                )}
              </div>

              {/* Regional Category Filter Tabs */}
              <div className="flex items-center space-x-1 mt-2.5 pt-2 border-t border-slate-200/60 dark:border-blue-900/40 text-[10px] overflow-x-auto pb-0.5">
                {[
                  { id: 'all', label: 'All (15)' },
                  { id: 'african', label: '🌍 African Corridors' },
                  { id: 'global', label: '🌐 Global Trade' },
                  { id: 'asia', label: '🏮 Asia / Sino' },
                  { id: 'middle_east', label: '🕌 Middle East' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as RegionalGroup)}
                    className={`px-2 py-0.5 rounded-md font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                      activeTab === tab.id
                        ? 'bg-[#0F4C81] text-white shadow-2xs'
                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Quick Corridor Selection Bar */}
            <div className="px-3 py-1.5 bg-slate-100/70 dark:bg-[#070D1E]/70 border-b border-slate-100 dark:border-blue-900/30 flex items-center justify-between text-[11px]">
              <span className="text-slate-500 dark:text-slate-400 font-semibold text-[10px] uppercase tracking-wider flex items-center space-x-1">
                <Sparkles className="w-2.5 h-2.5 text-[#84CC16]" />
                <span>Quick Corridor:</span>
              </span>
              <div className="flex items-center space-x-1">
                {quickSwitchLangs.map((item) => (
                  <button
                    key={item.code}
                    onClick={() => {
                      setLanguage(item.code);
                      setIsOpen(false);
                    }}
                    className={`px-1.5 py-0.5 rounded-md text-[10px] font-bold transition-all cursor-pointer ${
                      item.code === language
                        ? 'bg-[#0F4C81] text-white shadow-2xs'
                        : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                    }`}
                    title={`${item.nativeName} (${item.name})`}
                  >
                    {item.flag} {item.code.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>

            {/* Language Items List */}
            <div className="max-h-72 overflow-y-auto divide-y divide-slate-100 dark:divide-blue-950/40 p-1">
              {filteredLanguages.length === 0 ? (
                <div className="p-6 text-center text-xs text-slate-400">
                  <Globe className="w-6 h-6 mx-auto mb-1.5 text-slate-300 dark:text-slate-600" />
                  No languages matching "{searchQuery}"
                </div>
              ) : (
                filteredLanguages.map((l) => {
                  const isSelected = l.code === language;
                  return (
                    <button
                      key={l.code}
                      onClick={() => {
                        setLanguage(l.code);
                        setIsOpen(false);
                      }}
                      className={`w-full px-3 py-2 text-left rounded-xl flex items-center justify-between transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-blue-50 dark:bg-blue-950/70 text-[#0F4C81] dark:text-blue-300'
                          : 'hover:bg-slate-50 dark:hover:bg-[#0E1B34] text-slate-700 dark:text-slate-200'
                      }`}
                    >
                      <div className="flex items-center space-x-2.5">
                        <span className="text-xl shrink-0">{l.flag}</span>
                        <div>
                          <div className="flex items-center space-x-1.5">
                            <span className="font-bold text-xs">{l.nativeName}</span>
                            <span className="text-[10px] font-medium text-slate-400">
                              ({l.name})
                            </span>
                            {l.dir === 'rtl' && (
                              <span className="text-[9px] px-1 bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300 rounded font-bold">
                                RTL
                              </span>
                            )}
                          </div>
                          <p className="text-[10px] text-slate-400 dark:text-slate-500 truncate max-w-[220px]">
                            {l.region}
                          </p>
                        </div>
                      </div>

                      {isSelected && (
                        <div className="w-5 h-5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                          <Check className="w-3.5 h-3.5" />
                        </div>
                      )}
                    </button>
                  );
                })
              )}
            </div>

            {/* Footer with Full Matrix Button */}
            <div className="p-2.5 bg-slate-50 dark:bg-[#070D1E] border-t border-slate-200 dark:border-blue-900/50 flex items-center justify-between text-[11px]">
              <div className="text-[10px] text-slate-500 dark:text-slate-400">
                Active:{' '}
                <span className="font-bold text-slate-800 dark:text-slate-200">
                  {activeLanguage.flag} {activeLanguage.nativeName}
                </span>
              </div>
              <button
                onClick={() => {
                  setIsOpen(false);
                  setIsModalOpen(true);
                }}
                className="text-[10px] font-bold text-[#0F4C81] dark:text-blue-400 hover:underline flex items-center space-x-1 cursor-pointer"
              >
                <span>Grid View</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* FULL SCREEN / MODAL EXPANDED GRID FOR TRADE SHOWS & MULTI-LINGUAL KIOSKS */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-white dark:bg-[#0B1528] rounded-3xl border border-slate-200 dark:border-blue-900/80 shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-hidden flex flex-col">
            {/* Modal Header */}
            <div className="p-5 bg-slate-50 dark:bg-[#0E1B34] border-b border-slate-200 dark:border-blue-900/50 flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#0F4C81] to-[#0A2540] flex items-center justify-center text-white shadow-md">
                  <Globe className="w-5 h-5 text-[#84CC16]" />
                </div>
                <div>
                  <h3 className="font-extrabold text-base text-slate-900 dark:text-white">
                    Select Terminal & Dashboard Language
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Supports 15 native African trade corridors, official commercial languages, and global trade partners
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-200/50 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Filter Toolbar */}
            <div className="p-4 border-b border-slate-100 dark:border-blue-900/40 flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="relative w-full sm:w-80">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search any language, country, or corridor..."
                  className="w-full pl-9 pr-8 py-2 text-xs rounded-xl bg-slate-50 dark:bg-[#070D1E] border border-slate-200 dark:border-blue-900/50 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-hidden focus:border-[#0F4C81]"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <div className="flex items-center space-x-1.5 overflow-x-auto w-full sm:w-auto">
                {[
                  { id: 'all', label: 'All (15)' },
                  { id: 'african', label: 'African Corridors' },
                  { id: 'global', label: 'Global Trade' },
                  { id: 'asia', label: 'Asia' },
                  { id: 'middle_east', label: 'Middle East' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as RegionalGroup)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                      activeTab === tab.id
                        ? 'bg-[#0F4C81] text-white shadow-xs'
                        : 'bg-slate-100 dark:bg-[#0E1B34] text-slate-600 dark:text-slate-300 hover:bg-slate-200'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Modal Grid of Cards */}
            <div className="p-5 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 flex-1">
              {filteredLanguages.map((l) => {
                const isSelected = l.code === language;
                return (
                  <div
                    key={l.code}
                    onClick={() => {
                      setLanguage(l.code);
                      setIsModalOpen(false);
                    }}
                    className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between ${
                      isSelected
                        ? 'bg-blue-50/80 dark:bg-blue-950/60 border-[#0F4C81] dark:border-blue-500 shadow-sm'
                        : 'bg-white dark:bg-[#070D1E] border-slate-200 dark:border-blue-900/40 hover:border-[#84CC16] hover:shadow-xs'
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-center space-x-2.5">
                        <span className="text-3xl">{l.flag}</span>
                        <div>
                          <div className="flex items-center space-x-1.5">
                            <span className="font-extrabold text-sm text-slate-900 dark:text-white">
                              {l.nativeName}
                            </span>
                            {l.dir === 'rtl' && (
                              <span className="text-[9px] px-1 bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300 rounded font-bold">
                                RTL
                              </span>
                            )}
                          </div>
                          <span className="text-xs text-slate-500 dark:text-slate-400">
                            {l.name} ({l.code.toUpperCase()})
                          </span>
                        </div>
                      </div>

                      {isSelected && (
                        <span className="w-5 h-5 rounded-full bg-[#84CC16] text-[#0F172A] flex items-center justify-center">
                          <Check className="w-3.5 h-3.5" />
                        </span>
                      )}
                    </div>

                    <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-2 line-clamp-2">
                      {l.region}
                    </p>
                  </div>
                );
              })}
            </div>

            {/* Modal Footer */}
            <div className="p-4 bg-slate-50 dark:bg-[#0E1B34] border-t border-slate-200 dark:border-blue-900/50 flex items-center justify-between text-xs">
              <span className="text-slate-500 dark:text-slate-400">
                Selected Language: <strong className="text-slate-900 dark:text-white">{activeLanguage.name} ({activeLanguage.nativeName})</strong>
              </span>
              <button
                onClick={() => setIsModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-[#0F4C81] text-white font-bold hover:bg-[#0A2540] transition-colors cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
