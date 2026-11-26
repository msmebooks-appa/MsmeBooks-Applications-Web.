import React, { useState } from 'react';
import {
  Search,
  ShoppingCart,
  User,
  Sparkles,
  Layers,
  Palette,
  Store,
  ShieldCheck,
  Globe,
  ChevronDown,
  Menu,
  X,
  Check,
  Tag,
  Heart,
  Sun,
  Moon,
  Wifi,
  WifiOff,
  Languages,
  PackagePlus,
} from 'lucide-react';
import { CurrencyCode, LanguageCode, MarketplaceCategory } from '../types/marketplace';
import { CURRENCIES } from '../data/mockData';
import { getTranslations, LANGUAGE_OPTIONS } from '../i18n/translations';

interface HeaderProps {
  currentCategory: MarketplaceCategory;
  onSelectCategory: (category: MarketplaceCategory) => void;
  selectedCurrency: CurrencyCode;
  onSelectCurrency: (currency: CurrencyCode) => void;
  language: LanguageCode;
  onSelectLanguage: (lang: LanguageCode) => void;
  isLanguageAutoDetected?: boolean;
  detectedBrowserLocale?: string;
  onResetLanguageToAuto?: () => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  isOnline: boolean;
  onToggleOfflinePreview?: () => void;
  cartCount: number;
  onOpenCart: () => void;
  onOpenBundleBuilder: () => void;
  wishlistCount?: number;
  onOpenWishlist?: () => void;
  onOpenAiAssistant: () => void;
  onOpenCustomizer: () => void;
  onOpenDashboard: () => void;
  onOpenVendorPortal: () => void;
  onOpenPartnerOnboarding?: () => void;
  onOpenAdminPanel: () => void;
  onOpenSupport: () => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  onSearchSubmit: (query: string) => void;
  onFreeOnlyToggle: () => void;
  isFreeOnly: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  currentCategory,
  onSelectCategory,
  selectedCurrency,
  onSelectCurrency,
  language,
  onSelectLanguage,
  isLanguageAutoDetected = false,
  detectedBrowserLocale = 'en-US',
  onResetLanguageToAuto,
  theme,
  onToggleTheme,
  isOnline,
  onToggleOfflinePreview,
  cartCount,
  onOpenCart,
  onOpenBundleBuilder,
  wishlistCount = 0,
  onOpenWishlist,
  onOpenAiAssistant,
  onOpenCustomizer,
  onOpenDashboard,
  onOpenVendorPortal,
  onOpenPartnerOnboarding,
  onOpenAdminPanel,
  onOpenSupport,
  searchQuery,
  onSearchChange,
  onSearchSubmit,
  onFreeOnlyToggle,
  isFreeOnly,
}) => {
  // Unified GlobalHeader rendered in src/App.tsx
  return null;

  const [currencyDropdownOpen, setCurrencyDropdownOpen] = useState(false);
  const [langDropdownOpen, setLangDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const t = getTranslations(language);
  const activeLangOption =
    LANGUAGE_OPTIONS.find((l) => l.code === language) || LANGUAGE_OPTIONS[0];

  const currencyRegions = [
    {
      region: 'West Africa',
      items: [
        { code: 'NGN', label: 'Nigeria (NGN ₦)', flag: '🇳🇬' },
        { code: 'GHS', label: 'Ghana (GHS GH₵)', flag: '🇬🇭' },
      ],
    },
    {
      region: 'East Africa',
      items: [
        { code: 'KES', label: 'Kenya (KES KSh)', flag: '🇰🇪' },
        { code: 'UGX', label: 'Uganda (UGX USh)', flag: '🇺🇬' },
        { code: 'TZS', label: 'Tanzania (TZS TSh)', flag: '🇹🇿' },
        { code: 'RWF', label: 'Rwanda (RWF FRw)', flag: '🇷🇼' },
      ],
    },
    {
      region: 'South Africa',
      items: [{ code: 'ZAR', label: 'South Africa (ZAR R)', flag: '🇿🇦' }],
    },
    {
      region: 'North Africa & Others',
      items: [
        { code: 'EGP', label: 'Egypt (EGP E£)', flag: '🇪🇬' },
        { code: 'MAD', label: 'Morocco (MAD DH)', flag: '🇲🇦' },
      ],
    },
    {
      region: 'Global Currencies',
      items: [
        { code: 'USD', label: 'US Dollar (USD $)', flag: '🌐' },
        { code: 'GBP', label: 'British Pound (GBP £)', flag: '🇬🇧' },
        { code: 'EUR', label: 'Euro (EUR €)', flag: '🇪🇺' },
      ],
    },
  ];

  const handleSearchKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      onSearchSubmit(searchQuery);
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 dark:bg-[#0B1120]/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 shadow-xs transition-colors">
      {/* Top Utility Announcement Bar */}
      <div className="bg-[#0A3D91] dark:bg-slate-950 text-white text-xs py-1.5 px-4 sm:px-6 border-b border-blue-900/40 dark:border-slate-800/80">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="bg-[#84CC16] text-[#0A3D91] font-bold px-2 py-0.5 rounded text-[11px] uppercase tracking-wider">
              {t.nav.announcementNew}
            </span>
            <span className="font-medium text-slate-100 hidden sm:inline">
              {t.nav.announcementText}
            </span>
            <span className="font-medium text-slate-100 sm:hidden">
              MsmeBooks Marketplace
            </span>
          </div>

          <div className="flex items-center gap-3 sm:gap-4 text-slate-200">
            {/* Connection Status Indicator Badge */}
            <button
              type="button"
              onClick={onToggleOfflinePreview}
              title={
                isOnline
                  ? 'Connection online — click to preview offline browsing indicator'
                  : t.nav.offlineHint
              }
              aria-label={isOnline ? t.nav.onlineLabel : t.nav.offlineLabel}
              className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-bold border transition-all cursor-pointer ${
                isOnline
                  ? 'bg-emerald-500/20 text-emerald-200 border-emerald-400/40 hover:bg-emerald-500/30'
                  : 'bg-amber-500 text-slate-950 border-amber-300 shadow-xs animate-pulse'
              }`}
            >
              {isOnline ? (
                <>
                  <Wifi className="w-3 h-3 text-[#84CC16]" />
                  <span>{t.nav.onlineLabel}</span>
                </>
              ) : (
                <>
                  <WifiOff className="w-3 h-3 text-slate-950" />
                  <span>{t.nav.offlineLabel}</span>
                </>
              )}
            </button>

            <span className="text-blue-300/40 hidden sm:inline">|</span>

            <button
              type="button"
              onClick={onOpenPartnerOnboarding || onOpenVendorPortal}
              className="hover:text-white transition-colors flex items-center gap-1 text-xs cursor-pointer"
            >
              <Store className="w-3.5 h-3.5 text-[#84CC16]" />
              <span className="hidden md:inline">{t.nav.becomeVendor}</span>
              <span className="md:hidden">Partner</span>
            </button>
            {onOpenPartnerOnboarding && (
              <>
                <span className="text-blue-300/40 hidden lg:inline">|</span>
                <button
                  type="button"
                  onClick={onOpenVendorPortal}
                  className="hover:text-white transition-colors text-xs hidden lg:inline cursor-pointer"
                >
                  Vendor Portal
                </button>
              </>
            )}
            <span className="text-blue-300/40">|</span>
            <button
              onClick={onOpenAdminPanel}
              className="hover:text-white transition-colors flex items-center gap-1 text-xs cursor-pointer"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-blue-300" />
              <span>{t.nav.admin}</span>
            </button>
            <span className="text-blue-300/40 hidden sm:inline">|</span>
            <button
              onClick={onOpenSupport}
              className="hover:text-white transition-colors text-xs hidden sm:inline cursor-pointer"
            >
              {t.nav.docsSupport}
            </button>
          </div>
        </div>
      </div>

      {/* Offline Mode Info Banner when Disconnected */}
      {!isOnline && (
        <div className="bg-amber-50 dark:bg-amber-950/60 border-b border-amber-200 dark:border-amber-800/80 px-4 py-1.5 text-center text-[11px] font-semibold text-amber-900 dark:text-amber-200 flex items-center justify-center gap-2">
          <WifiOff className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
          <span>{t.nav.offlineHint}</span>
        </div>
      )}

      {/* Main Header Navigation */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20 gap-3">
          {/* Logo & Ecosystem Branding */}
          <div className="flex items-center gap-4 shrink-0">
            <button
              onClick={() => {
                onSelectCategory('all');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="flex items-center gap-2.5 text-left group cursor-pointer focus:outline-hidden"
            >
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#0A3D91] to-[#0F52BA] flex items-center justify-center text-white shadow-md shadow-blue-900/20 group-hover:scale-105 transition-transform">
                <Layers className="w-6 h-6 text-white" />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="text-xl font-extrabold tracking-tight text-[#0A3D91] dark:text-white">
                    Msme<span className="text-[#0F52BA] dark:text-[#84CC16]">Books</span>
                  </span>
                  <span className="text-[11px] font-bold px-1.5 py-0.5 rounded bg-lime-100 dark:bg-lime-950/80 text-lime-800 dark:text-[#84CC16] border border-lime-300 dark:border-lime-700/60 uppercase tracking-wide hidden sm:inline">
                    Marketplace
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium tracking-wide hidden sm:block">
                  Themes, POS & Templates
                </p>
              </div>
            </button>
          </div>

          {/* Central Live Search Bar */}
          <div className="hidden lg:flex flex-1 max-w-md xl:max-w-lg mx-2">
            <div className="relative w-full">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                <Search className="h-4 w-4 text-slate-400" />
              </div>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                onKeyDown={handleSearchKeyPress}
                placeholder={t.nav.searchPlaceholder}
                className="w-full pl-10 pr-24 py-2.5 bg-slate-50 dark:bg-slate-900 hover:bg-white dark:hover:bg-slate-800 focus:bg-white dark:focus:bg-slate-800 text-sm text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 rounded-xl border border-slate-200 dark:border-slate-700 focus:outline-hidden focus:ring-2 focus:ring-[#0F52BA] focus:border-transparent transition-all shadow-inner"
              />
              <div className="absolute inset-y-0 right-1.5 flex items-center gap-1">
                <button
                  onClick={() => onSearchSubmit(searchQuery)}
                  className="px-3 py-1 bg-[#0F52BA] hover:bg-[#0A3D91] text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer"
                >
                  {t.nav.searchBtn}
                </button>
              </div>
            </div>
          </div>

          {/* Right Action Icons & Controls */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Multilingual Selector Dropdown (EN / FR / PT / ES) */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setLangDropdownOpen(!langDropdownOpen)}
                className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg border border-slate-200 dark:border-slate-700 transition-colors cursor-pointer"
                title="Switch marketplace language (EN, FR, PT, ES)"
                aria-label="Language selector"
              >
                <Languages className="w-3.5 h-3.5 text-[#0F52BA] dark:text-[#84CC16]" />
                <span>{activeLangOption.label}</span>
                {isLanguageAutoDetected && (
                  <span className="hidden xl:inline text-[9px] font-bold uppercase px-1 py-0.2 rounded bg-blue-100 dark:bg-blue-950/80 text-[#0F52BA] dark:text-[#84CC16]">
                    Auto
                  </span>
                )}
                <ChevronDown className="w-3 h-3 text-slate-500 dark:text-slate-400" />
              </button>

              {langDropdownOpen && (
                <>
                  <div
                    className="fixed inset-0 z-50"
                    onClick={() => setLangDropdownOpen(false)}
                  />
                  <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-slate-900 rounded-xl shadow-xl border border-slate-200 dark:border-slate-700 py-1.5 z-50">
                    <div className="px-3 py-1.5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                      <p className="text-[11px] font-bold text-slate-800 dark:text-slate-200">
                        Marketplace Language
                      </p>
                      <span
                        className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${
                          isLanguageAutoDetected
                            ? 'bg-emerald-100 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        {isLanguageAutoDetected ? `Auto (${detectedBrowserLocale})` : 'Manual'}
                      </span>
                    </div>
                    {LANGUAGE_OPTIONS.map((langItem) => (
                      <button
                        key={langItem.code}
                        type="button"
                        onClick={() => {
                          onSelectLanguage(langItem.code);
                          setLangDropdownOpen(false);
                        }}
                        className={`w-full text-left px-3 py-2 text-xs flex items-center justify-between hover:bg-blue-50 dark:hover:bg-slate-800 transition-colors cursor-pointer ${
                          language === langItem.code
                            ? 'bg-blue-50 dark:bg-blue-950/60 text-[#0F52BA] dark:text-[#84CC16] font-bold'
                            : 'text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        <span className="flex items-center gap-2">
                          <span>{langItem.flag}</span>
                          <span>{langItem.nativeName}</span>
                        </span>
                        {language === langItem.code && (
                          <Check className="w-3.5 h-3.5 text-[#0F52BA] dark:text-[#84CC16]" />
                        )}
                      </button>
                    ))}
                    {onResetLanguageToAuto && !isLanguageAutoDetected && (
                      <div className="mt-1 pt-1 border-t border-slate-100 dark:border-slate-800 px-2 pb-1">
                        <button
                          type="button"
                          onClick={() => {
                            onResetLanguageToAuto();
                            setLangDropdownOpen(false);
                          }}
                          className="w-full py-1.5 px-2 rounded-lg text-[11px] font-bold text-[#0F52BA] dark:text-[#84CC16] hover:bg-blue-50 dark:hover:bg-slate-800 text-left transition-colors cursor-pointer"
                        >
                          Use browser default ({detectedBrowserLocale})
                        </button>
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>

            {/* Regional Currency Selector Dropdown */}
            <div className="relative">
              <button
                onClick={() => setCurrencyDropdownOpen(!currencyDropdownOpen)}
                className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg border border-slate-200 dark:border-slate-700 transition-colors cursor-pointer"
                title="Select regional currency & payment gateway"
              >
                <Globe className="w-3.5 h-3.5 text-slate-600 dark:text-slate-300" />
                <span>{selectedCurrency}</span>
                <span className="text-slate-400 hidden sm:inline">
                  ({CURRENCIES[selectedCurrency]?.symbol})
                </span>
                <ChevronDown className="w-3 h-3 text-slate-500 dark:text-slate-400" />
              </button>

              {currencyDropdownOpen && (
                <>
                  <div
                    className="fixed inset-0 z-50"
                    onClick={() => setCurrencyDropdownOpen(false)}
                  />
                  <div className="absolute right-0 mt-2 w-72 bg-white dark:bg-slate-900 rounded-xl shadow-xl border border-slate-200 dark:border-slate-700 py-2 z-50 max-h-96 overflow-y-auto">
                    <div className="px-3 py-1.5 border-b border-slate-100 dark:border-slate-800">
                      <p className="text-xs font-bold text-slate-800 dark:text-slate-100">
                        Regional African & Global Currencies
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        Auto-routes to deployed local payment gateways
                      </p>
                    </div>

                    {currencyRegions.map((group) => (
                      <div key={group.region} className="py-1">
                        <div className="px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                          {group.region}
                        </div>
                        {group.items.map((item) => (
                          <button
                            key={item.code}
                            onClick={() => {
                              onSelectCurrency(item.code as CurrencyCode);
                              setCurrencyDropdownOpen(false);
                            }}
                            className={`w-full text-left px-3 py-1.5 text-xs flex items-center justify-between hover:bg-blue-50 dark:hover:bg-slate-800 transition-colors cursor-pointer ${
                              selectedCurrency === item.code
                                ? 'bg-blue-50 dark:bg-blue-950/60 text-[#0F52BA] dark:text-[#84CC16] font-bold'
                                : 'text-slate-700 dark:text-slate-300'
                            }`}
                          >
                            <span className="flex items-center gap-2">
                              <span>{item.flag}</span>
                              <span>{item.label}</span>
                            </span>
                            {selectedCurrency === item.code && (
                              <Check className="w-3.5 h-3.5 text-[#0F52BA] dark:text-[#84CC16]" />
                            )}
                          </button>
                        ))}
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>

            {/* Dark / Light Theme Toggle */}
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? t.nav.lightModeLabel : t.nav.darkModeLabel}
              title={theme === 'dark' ? t.nav.lightModeLabel : t.nav.darkModeLabel}
              className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-[#84CC16] border border-slate-200 dark:border-slate-700 transition-colors cursor-pointer"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            {/* Bundle Builder Button */}
            <button
              type="button"
              onClick={onOpenBundleBuilder}
              className="hidden xl:flex items-center gap-1.5 px-2.5 py-2 text-xs font-bold text-[#0A3D91] dark:text-[#84CC16] bg-lime-100 dark:bg-lime-950/60 hover:bg-lime-200 dark:hover:bg-lime-900/60 border border-lime-300 dark:border-lime-700/60 rounded-xl transition-all shadow-xs cursor-pointer"
              title="Open Custom Bundle Builder (Save up to 20%)"
            >
              <PackagePlus className="w-3.5 h-3.5" />
              <span>{t.nav.bundleBuilder}</span>
            </button>

            {/* AI Assistant Quick Tool */}
            <button
              onClick={onOpenAiAssistant}
              className="hidden md:flex items-center gap-1.5 px-2.5 py-2 text-xs font-bold text-indigo-900 dark:text-indigo-200 bg-indigo-50 dark:bg-indigo-950/60 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 border border-indigo-200 dark:border-indigo-800 rounded-xl transition-all shadow-xs group cursor-pointer"
              title="AI Template Finder & Website Starter"
            >
              <Sparkles className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 group-hover:rotate-12 transition-transform" />
              <span>{t.nav.aiFinder}</span>
            </button>

            {/* Theme Customizer Studio */}
            <button
              onClick={onOpenCustomizer}
              className="hidden sm:flex items-center gap-1.5 px-2.5 py-2 text-xs font-bold text-emerald-900 dark:text-emerald-200 bg-emerald-50 dark:bg-emerald-950/60 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 border border-emerald-200 dark:border-emerald-800 rounded-xl transition-all shadow-xs cursor-pointer"
              title="Launch Visual Theme Customizer Studio"
            >
              <Palette className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              <span className="hidden md:inline">{t.nav.studio}</span>
            </button>

            {/* Wishlist Heart Button */}
            <button
              onClick={onOpenWishlist || onOpenDashboard}
              className="relative p-2 text-slate-700 dark:text-slate-200 hover:text-rose-600 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
              title="My Wishlist (Saved Templates)"
            >
              <Heart
                className={`w-5 h-5 ${wishlistCount > 0 ? 'text-rose-500 fill-rose-500' : ''}`}
              />
              {wishlistCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-rose-500 text-white font-black text-[10px] w-4.5 h-4.5 rounded-full flex items-center justify-center border-2 border-white dark:border-slate-900 shadow-2xs">
                  {wishlistCount}
                </span>
              )}
            </button>

            {/* Customer Account Dashboard */}
            <button
              onClick={onOpenDashboard}
              className="p-2 text-slate-700 dark:text-slate-200 hover:text-[#0F52BA] dark:hover:text-[#84CC16] hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
              title="Customer Account, Purchases & Downloads"
            >
              <User className="w-5 h-5" />
            </button>

            {/* Shopping Cart Button */}
            <button
              onClick={onOpenCart}
              className="relative p-2 text-slate-700 dark:text-slate-200 hover:text-[#0F52BA] dark:hover:text-[#84CC16] hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
              title="Shopping Cart"
            >
              <ShoppingCart className="w-5 h-5" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-[#84CC16] text-[#0A3D91] font-black text-[11px] w-5 h-5 rounded-full flex items-center justify-center border-2 border-white dark:border-slate-900 shadow-xs animate-pulse">
                  {cartCount}
                </span>
              )}
            </button>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 text-slate-700 dark:text-slate-200 hover:text-[#0F52BA] hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Categories Bar Navigation */}
        <div className="hidden lg:flex items-center justify-between border-t border-slate-100 dark:border-slate-800 py-2.5 text-xs font-semibold text-slate-600 dark:text-slate-300">
          <div className="flex items-center gap-5 xl:gap-6">
            <button
              onClick={() => onSelectCategory('all')}
              className={`hover:text-[#0F52BA] dark:hover:text-[#84CC16] transition-colors pb-1 border-b-2 cursor-pointer ${
                currentCategory === 'all' && !isFreeOnly
                  ? 'text-[#0F52BA] dark:text-[#84CC16] border-[#0F52BA] dark:border-[#84CC16] font-bold'
                  : 'border-transparent'
              }`}
            >
              {t.nav.allMarketplace}
            </button>

            <button
              onClick={() => onSelectCategory('website-themes')}
              className={`hover:text-[#0F52BA] dark:hover:text-[#84CC16] transition-colors pb-1 border-b-2 cursor-pointer ${
                currentCategory === 'website-themes'
                  ? 'text-[#0F52BA] dark:text-[#84CC16] border-[#0F52BA] dark:border-[#84CC16] font-bold'
                  : 'border-transparent'
              }`}
            >
              {t.nav.websiteThemes}
            </button>

            <button
              onClick={() => onSelectCategory('ecommerce-templates')}
              className={`hover:text-[#0F52BA] dark:hover:text-[#84CC16] transition-colors pb-1 border-b-2 cursor-pointer ${
                currentCategory === 'ecommerce-templates'
                  ? 'text-[#0F52BA] dark:text-[#84CC16] border-[#0F52BA] dark:border-[#84CC16] font-bold'
                  : 'border-transparent'
              }`}
            >
              {t.nav.ecommercePos}
            </button>

            <button
              onClick={() => onSelectCategory('booking-templates')}
              className={`hover:text-[#0F52BA] dark:hover:text-[#84CC16] transition-colors pb-1 border-b-2 cursor-pointer ${
                currentCategory === 'booking-templates'
                  ? 'text-[#0F52BA] dark:text-[#84CC16] border-[#0F52BA] dark:border-[#84CC16] font-bold'
                  : 'border-transparent'
              }`}
            >
              {t.nav.bookingHospitality}
            </button>

            <button
              onClick={() => onSelectCategory('business-templates')}
              className={`hover:text-[#0F52BA] dark:hover:text-[#84CC16] transition-colors pb-1 border-b-2 cursor-pointer ${
                currentCategory === 'business-templates'
                  ? 'text-[#0F52BA] dark:text-[#84CC16] border-[#0F52BA] dark:border-[#84CC16] font-bold'
                  : 'border-transparent'
              }`}
            >
              {t.nav.businessVat}
            </button>

            <button
              onClick={() => onSelectCategory('digital-assets')}
              className={`hover:text-[#0F52BA] dark:hover:text-[#84CC16] transition-colors pb-1 border-b-2 cursor-pointer ${
                currentCategory === 'digital-assets'
                  ? 'text-[#0F52BA] dark:text-[#84CC16] border-[#0F52BA] dark:border-[#84CC16] font-bold'
                  : 'border-transparent'
              }`}
            >
              {t.nav.digitalAssets}
            </button>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={onFreeOnlyToggle}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold transition-all cursor-pointer ${
                isFreeOnly
                  ? 'bg-lime-500 text-slate-900 shadow-xs'
                  : 'bg-lime-100 dark:bg-lime-950/70 text-lime-900 dark:text-[#84CC16] hover:bg-lime-200 dark:hover:bg-lime-900/70'
              }`}
            >
              <Tag className="w-3 h-3" />
              <span>{t.nav.freeTemplates}</span>
            </button>

            <span className="text-slate-300 dark:text-slate-700">|</span>

            <button
              type="button"
              onClick={onOpenBundleBuilder}
              className="text-[11px] font-bold text-[#0F52BA] dark:text-sky-400 hover:underline cursor-pointer"
            >
              Bundle 3+ Save 20%
            </button>
          </div>
        </div>

        {/* Mobile Search & Menu Panel */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-slate-200 dark:border-slate-800 py-3 space-y-3">
            <div className="relative">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                onKeyDown={handleSearchKeyPress}
                placeholder={t.nav.searchPlaceholder}
                className="w-full pl-9 pr-16 py-2 bg-slate-50 dark:bg-slate-900 text-sm text-slate-900 dark:text-slate-100 rounded-lg border border-slate-200 dark:border-slate-700"
              />
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <button
                onClick={() => onSearchSubmit(searchQuery)}
                className="absolute right-1 top-1 px-2.5 py-1 bg-[#0F52BA] text-white text-xs rounded"
              >
                Go
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs font-semibold">
              <button
                onClick={() => {
                  onSelectCategory('all');
                  setMobileMenuOpen(false);
                }}
                className="p-2 text-left rounded bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-200 hover:bg-blue-50 dark:hover:bg-slate-700"
              >
                {t.nav.allMarketplace}
              </button>
              <button
                onClick={() => {
                  onSelectCategory('ecommerce-templates');
                  setMobileMenuOpen(false);
                }}
                className="p-2 text-left rounded bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-200 hover:bg-blue-50 dark:hover:bg-slate-700"
              >
                {t.nav.ecommercePos}
              </button>
              <button
                onClick={() => {
                  onSelectCategory('booking-templates');
                  setMobileMenuOpen(false);
                }}
                className="p-2 text-left rounded bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-200 hover:bg-blue-50 dark:hover:bg-slate-700"
              >
                {t.nav.bookingHospitality}
              </button>
              <button
                onClick={() => {
                  onOpenBundleBuilder();
                  setMobileMenuOpen(false);
                }}
                className="p-2 text-left rounded bg-lime-100 dark:bg-lime-950/70 text-lime-900 dark:text-[#84CC16] font-bold flex items-center gap-1"
              >
                <PackagePlus className="w-3.5 h-3.5" />
                <span>{t.nav.bundleBuilder} (-20%)</span>
              </button>
              <button
                onClick={() => {
                  onFreeOnlyToggle();
                  setMobileMenuOpen(false);
                }}
                className="p-2 text-left rounded bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 font-bold"
              >
                ★ {t.nav.freeTemplates}
              </button>
              <button
                onClick={() => {
                  onOpenAiAssistant();
                  setMobileMenuOpen(false);
                }}
                className="p-2 text-left rounded bg-indigo-50 dark:bg-indigo-950/70 text-indigo-900 dark:text-indigo-200 font-bold flex items-center gap-1"
              >
                <Sparkles className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                <span>{t.nav.aiFinder}</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </header>
  );
};
