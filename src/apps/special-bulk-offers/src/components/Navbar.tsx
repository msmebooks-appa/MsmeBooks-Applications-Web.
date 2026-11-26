import React, { useState, useEffect, useRef } from 'react';
import { useMsmeBooks } from '../context/MsmeBooksContext';
import { useLanguage } from '../context/LanguageContext';
import { LanguageSelector } from './LanguageSelector';
import { ThemeToggle } from './ThemeToggle';
import { ConnectionStatusIndicator } from './ConnectionStatusIndicator';
import { GlobalSearchBar } from './GlobalSearchBar';
import { UpdateNotificationBell } from './UpdateNotificationBell';
import { LoyaltyPointsTracker } from './LoyaltyPointsTracker';
import { formatCurrencyFromNGN } from '../utils/pricingEngine';
import {
  Phone, Globe, ShoppingBag,
  ChevronDown, ArrowRight, Settings, Check,
  FileText, MessageCircle, Calendar,
  Heart, RefreshCw, MessageSquarePlus, Rocket, Compass, Star, RotateCcw
} from 'lucide-react';

export const Navbar: React.FC = () => {
  // Unified GlobalHeader rendered in src/App.tsx
  return null;

  const { t } = useLanguage();
  const {
    currencies,
    selectedCurrency,
    setSelectedCurrencyCode,
    resetCurrencyToAuto,
    isCurrencyManuallySelected,
    autoDetectedCurrencyCode,
    autoDetectedCountry,
    selectedModuleIds,
    setIsCheckoutOpen,
    setIsAdminOpen,
    setIsQuoteModalOpen,
    setIsBrochureOpen,
    setIsDemoModalOpen,
    setIsChatOpen,
    modules,
    billingCycle,
    cartBounceTrigger,
    tierHighlightActive,
    setIsBillingHistoryOpen,
    setIsSyncDashboardOpen,
    syncConnections,
    wishlistModuleIds,
    favoriteModuleIds,
    setIsFavoritesSidebarOpen,
    setIsFeedbackOpen,
    setIsOnboardingTourActive,
    setIsQuickStartOpen
  } = useMsmeBooks();

  const [isCurrencyDropdownOpen, setIsCurrencyDropdownOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isMoreMenuOpen, setIsMoreMenuOpen] = useState(false);
  const [isCartWiggling, setIsCartWiggling] = useState(false);
  const [showPlusOne, setShowPlusOne] = useState(false);
  const moreMenuRef = useRef<HTMLDivElement>(null);
  const currencyMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (moreMenuRef.current && !moreMenuRef.current.contains(event.target as Node)) {
        setIsMoreMenuOpen(false);
      }
      if (currencyMenuRef.current && !currencyMenuRef.current.contains(event.target as Node)) {
        setIsCurrencyDropdownOpen(false);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsMoreMenuOpen(false);
        setIsCurrencyDropdownOpen(false);
      }
    };
    if (isMoreMenuOpen || isCurrencyDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('keydown', handleEscape);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [isMoreMenuOpen, isCurrencyDropdownOpen]);

  useEffect(() => {
    if (cartBounceTrigger > 0) {
      setIsCartWiggling(true);
      setShowPlusOne(true);
      const wiggleTimer = setTimeout(() => setIsCartWiggling(false), 650);
      const plusOneTimer = setTimeout(() => setShowPlusOne(false), 1200);
      return () => {
        clearTimeout(wiggleTimer);
        clearTimeout(plusOneTimer);
      };
    }
  }, [cartBounceTrigger]);

  const activeModulesCount = modules.filter(m => m.active).length;
  const selectedModules = modules.filter(m => selectedModuleIds.includes(m.id));
  const cartSubtotalNGN = selectedModules.reduce((acc, m) => {
    return acc + (billingCycle === 'annual' ? m.regularPriceAnnual : m.regularPriceMonthly);
  }, 0);

  const scrollToSection = (id: string) => {
    setIsMobileMenuOpen(false);
    setIsMoreMenuOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 dark:bg-slate-950/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 shadow-xs transition-colors duration-200">
      {/* Top micro-bar */}
      <div className="bg-slate-900 text-white text-xs py-1.5 px-4 sm:px-8 border-b border-slate-800">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-lime-400 text-slate-950">
              <span className="w-1.5 h-1.5 rounded-full bg-slate-950 animate-pulse"></span>
              {t('nav.specialBulkOfferMicro')}
            </span>
            <span className="hidden sm:inline text-slate-300">
              {t('nav.topOfferText')}
            </span>
          </div>

          <div className="flex items-center gap-3 sm:gap-4 text-slate-300 ml-auto">
            {/* Topbar Language Selector */}
            <LanguageSelector variant="topbar" />

            <span className="text-slate-700">•</span>

            <a
              href="tel:+2349158482622"
              className="flex items-center gap-1.5 hover:text-lime-300 transition-colors"
            >
              <Phone className="w-3.5 h-3.5 text-lime-400" />
              <span className="font-medium">+234 915 848 2622</span>
            </a>
            <span className="hidden md:inline text-slate-600">•</span>
            <a
              href="https://www.msmebooks.org"
              target="_blank"
              rel="noreferrer"
              className="hidden md:flex items-center gap-1 hover:text-lime-300 transition-colors"
            >
              <Globe className="w-3.5 h-3.5 text-blue-400" />
              <span>www.msmebooks.org</span>
            </a>
            <button
              onClick={() => setIsAdminOpen(true)}
              className="inline-flex items-center gap-1 text-[11px] text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 px-2 py-0.5 rounded transition-colors cursor-pointer"
              title="Admin Back-Office to configure modules, tiers, pricing and view orders"
            >
              <Settings className="w-3 h-3 text-lime-400" />
              <span>{t('nav.adminConsole')}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main navigation bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-18 flex items-center justify-between gap-3">
        {/* Brand Logo */}
        <div className="flex items-center gap-3 shrink-0">
          <a
            href="#hero"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="group flex items-center gap-2.5 cursor-pointer"
          >
            {/* Custom MsmeBooks Logo Symbol */}
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-blue-700 flex items-center justify-center shadow-md shadow-blue-700/20 group-hover:scale-105 transition-transform">
              <div className="relative flex items-center justify-center">
                <span className="text-white font-extrabold text-lg sm:text-xl tracking-tighter">M</span>
                <span className="absolute -bottom-1 -right-1 w-2.5 h-2.5 rounded-full bg-lime-400 ring-2 ring-blue-700"></span>
              </div>
            </div>
            <div className="flex flex-col">
              <div className="flex items-center gap-1">
                <span className="text-lg sm:text-xl font-bold tracking-tight text-blue-900 dark:text-blue-400">Msme</span>
                <span className="text-lg sm:text-xl font-extrabold tracking-tight text-slate-900 dark:text-white">Books</span>
                <span className="hidden xl:inline-block text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded bg-blue-50 dark:bg-blue-950/70 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                  Bulk Portal
                </span>
              </div>
              <span className="hidden sm:block text-[10px] text-slate-500 dark:text-slate-400 font-medium -mt-0.5">
                Accounting • POS • Inventory • ERP
              </span>
            </div>
          </a>
        </div>

        {/* Global Search Bar (Tablet & Desktop) */}
        <div className="hidden md:block flex-1 max-w-xs lg:max-w-[230px] xl:max-w-[270px]">
          <GlobalSearchBar variant="desktop" />
        </div>

        {/* Desktop Nav Links */}
        <nav className="hidden lg:flex items-center gap-3.5 xl:gap-5 text-xs xl:text-[13px] font-medium text-slate-700 dark:text-slate-200 whitespace-nowrap">
          <button
            onClick={() => scrollToSection('bulk-tiers')}
            className="hover:text-blue-700 dark:hover:text-lime-400 transition-colors cursor-pointer"
          >
            {t('nav.bulkDiscounts')}
          </button>
          <button
            onClick={() => scrollToSection('marketplace')}
            className="hover:text-blue-700 dark:hover:text-lime-400 transition-colors cursor-pointer flex items-center gap-1"
          >
            <span>{t('nav.marketplace')}</span>
            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-lime-100 dark:bg-lime-950/60 text-lime-800 dark:text-lime-300 border border-lime-300 dark:border-lime-700">
              {activeModulesCount}+
            </span>
          </button>
          <button
            onClick={() => scrollToSection('package-builder')}
            className="hover:text-blue-700 dark:hover:text-lime-400 transition-colors cursor-pointer"
          >
            {t('nav.packageBuilder')}
          </button>
          <button
            onClick={() => scrollToSection('calculator')}
            className="hover:text-blue-700 dark:hover:text-lime-400 transition-colors cursor-pointer"
          >
            {t('nav.calculator')}
          </button>

          {/* More Navigation Dropdown */}
          <div className="relative" ref={moreMenuRef}>
            <button
              type="button"
              onClick={() => setIsMoreMenuOpen(!isMoreMenuOpen)}
              className={`inline-flex items-center gap-1 hover:text-blue-700 dark:hover:text-lime-400 transition-colors cursor-pointer ${
                isMoreMenuOpen ? 'text-blue-700 dark:text-lime-400 font-semibold' : ''
              }`}
            >
              <span>{t('globalSearch.moreNav')}</span>
              <ChevronDown className={`w-3.5 h-3.5 transition-transform ${isMoreMenuOpen ? 'rotate-180' : ''}`} />
            </button>

            {isMoreMenuOpen && (
              <div className="absolute right-0 mt-2.5 w-52 bg-white dark:bg-slate-900 rounded-xl shadow-xl border border-slate-200 dark:border-slate-700 py-1.5 z-50 animate-in fade-in zoom-in-95 duration-100">
                <button
                  onClick={() => scrollToSection('video-testimonials')}
                  className="w-full text-left px-3.5 py-2 text-xs text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-blue-700 dark:hover:text-lime-400 cursor-pointer"
                >
                  {t('globalSearch.videoTestimonials')}
                </button>
                <button
                  onClick={() => scrollToSection('customer-stories')}
                  className="w-full text-left px-3.5 py-2 text-xs text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-blue-700 dark:hover:text-lime-400 cursor-pointer"
                >
                  {t('nav.stories')}
                </button>
                <button
                  onClick={() => scrollToSection('multi-branch')}
                  className="w-full text-left px-3.5 py-2 text-xs text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-blue-700 dark:hover:text-lime-400 cursor-pointer"
                >
                  {t('nav.multiBranch')}
                </button>
                <button
                  onClick={() => scrollToSection('faqs')}
                  className="w-full text-left px-3.5 py-2 text-xs text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-blue-700 dark:hover:text-lime-400 cursor-pointer"
                >
                  {t('nav.faqs')}
                </button>
                <div className="my-1 border-t border-slate-100 dark:border-slate-800" />
                <button
                  onClick={() => {
                    setIsMoreMenuOpen(false);
                    setIsQuickStartOpen(true);
                  }}
                  className="w-full text-left px-3.5 py-2 text-xs font-semibold text-blue-700 dark:text-blue-300 hover:bg-blue-50 dark:hover:bg-blue-950/40 cursor-pointer flex items-center gap-2"
                >
                  <Rocket className="w-3.5 h-3.5" />
                  <span>Quick Start Wizard</span>
                </button>
                <button
                  onClick={() => {
                    setIsMoreMenuOpen(false);
                    setIsOnboardingTourActive(true);
                  }}
                  className="w-full text-left px-3.5 py-2 text-xs text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer flex items-center gap-2"
                >
                  <Compass className="w-3.5 h-3.5 text-indigo-500" />
                  <span>Guided Tour</span>
                </button>
                <button
                  onClick={() => {
                    setIsMoreMenuOpen(false);
                    setIsFeedbackOpen(true);
                  }}
                  className="w-full text-left px-3.5 py-2 text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 cursor-pointer flex items-center gap-2"
                >
                  <MessageSquarePlus className="w-3.5 h-3.5" />
                  <span>Submit Feedback</span>
                </button>
                <div className="my-1 border-t border-slate-100 dark:border-slate-800" />
                <button
                  onClick={() => scrollToSection('refer-business')}
                  className="w-full text-left px-3.5 py-2 text-xs font-bold text-lime-700 dark:text-lime-400 hover:bg-lime-50 dark:hover:bg-lime-950/40 cursor-pointer"
                >
                  {t('nav.referProgram')}
                </button>
              </div>
            )}
          </div>
        </nav>

        {/* Right Action Bar: Global Currency Switcher + Dark Mode Toggle + Cart Trigger + Custom Quote */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {/* Global Manual Currency Switcher & Auto-Detect Override */}
          <div className="flex items-center relative" ref={currencyMenuRef}>
            {/* Wide Desktop Segmented Currency Bar + Override Dropdown */}
            <div className="hidden xl:flex items-center bg-slate-100 dark:bg-slate-850 p-0.5 rounded-xl border border-slate-200/80 dark:border-slate-700 shadow-2xs">
              {(['NGN', 'USD', 'EUR', 'GBP'] as const).map(code => {
                const isSelected = selectedCurrency.code === code;
                const currency = currencies.find(c => c.code === code);
                return (
                  <button
                    key={code}
                    type="button"
                    onClick={() => setSelectedCurrencyCode(code, { isManual: true })}
                    title={`Switch all prices to ${currency?.name || code}`}
                    aria-pressed={isSelected}
                    className={`px-2 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1 cursor-pointer ${
                      isSelected
                        ? 'bg-blue-700 text-white shadow-xs'
                        : 'text-slate-600 dark:text-slate-300 hover:text-blue-900 dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-slate-750'
                    }`}
                  >
                    <span>{currency?.symbol || code}</span>
                    <span>{code}</span>
                  </button>
                );
              })}

              {/* Full Currency & Auto/Manual Override Popover Trigger */}
              <button
                type="button"
                onClick={() => setIsCurrencyDropdownOpen((prev) => !prev)}
                aria-label="Open manual currency switcher"
                aria-expanded={isCurrencyDropdownOpen}
                title={
                  isCurrencyManuallySelected
                    ? `Manual currency override (${selectedCurrency.code}). Auto-detected: ${autoDetectedCurrencyCode}`
                    : `Auto-detected currency (${selectedCurrency.code}). Click to override.`
                }
                className={`px-2 py-1 rounded-lg text-[11px] font-bold transition-colors flex items-center gap-1 cursor-pointer ${
                  !['NGN', 'USD', 'EUR', 'GBP'].includes(selectedCurrency.code)
                    ? 'bg-blue-700 text-white'
                    : isCurrencyManuallySelected
                      ? 'text-amber-700 dark:text-amber-300 hover:bg-slate-200/60 dark:hover:bg-slate-750'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-slate-750'
                }`}
              >
                {!['NGN', 'USD', 'EUR', 'GBP'].includes(selectedCurrency.code) ? (
                  <>
                    <span>{selectedCurrency.flagEmoji}</span>
                    <span>{selectedCurrency.code}</span>
                  </>
                ) : (
                  <Globe className="w-3.5 h-3.5" />
                )}
                <span
                  className={`text-[9px] font-extrabold uppercase px-1 py-0.2 rounded ${
                    isCurrencyManuallySelected
                      ? 'bg-amber-100 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300'
                      : 'bg-emerald-100 dark:bg-emerald-950/70 text-emerald-700 dark:text-lime-300'
                  }`}
                >
                  {isCurrencyManuallySelected ? 'Manual' : 'Auto'}
                </span>
                <ChevronDown className={`w-3 h-3 transition-transform ${isCurrencyDropdownOpen ? 'rotate-180' : ''}`} />
              </button>
            </div>

            {/* Compact currency trigger for mobile & md/lg */}
            <button
              type="button"
              onClick={() => setIsCurrencyDropdownOpen((prev) => !prev)}
              aria-label="Switch currency"
              aria-expanded={isCurrencyDropdownOpen}
              title={
                isCurrencyManuallySelected
                  ? `Manual currency (${selectedCurrency.code}) · Detected: ${autoDetectedCurrencyCode}`
                  : `Auto-detected currency (${selectedCurrency.code}) · Click to override`
              }
              className="xl:hidden flex items-center gap-1 px-2 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 text-xs font-bold cursor-pointer hover:border-blue-400 dark:hover:border-lime-400 transition-colors"
            >
              <span>{selectedCurrency.flagEmoji}</span>
              <span>{selectedCurrency.code}</span>
              <span
                aria-hidden="true"
                className={`w-1.5 h-1.5 rounded-full ${
                  isCurrencyManuallySelected ? 'bg-amber-500' : 'bg-emerald-500'
                }`}
              />
              <ChevronDown className={`w-3 h-3 text-slate-500 dark:text-slate-400 transition-transform ${isCurrencyDropdownOpen ? 'rotate-180' : ''}`} />
            </button>

            {/* Shared Currency Switcher Dropdown Popover */}
            {isCurrencyDropdownOpen && (
              <div className="absolute right-0 top-full mt-2 w-72 bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-700 overflow-hidden z-50 animate-in fade-in zoom-in-95 duration-100">
                {/* Auto vs Manual Status Banner */}
                <div className="px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800/80 border-b border-slate-100 dark:border-slate-800 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10.5px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Currency Display
                    </span>
                    <span
                      className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md border ${
                        isCurrencyManuallySelected
                          ? 'bg-amber-50 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-800'
                          : 'bg-emerald-50 dark:bg-emerald-950/70 text-emerald-700 dark:text-lime-300 border-emerald-200 dark:border-emerald-800'
                      }`}
                    >
                      {isCurrencyManuallySelected ? 'Manual Override' : 'Auto-Detected'}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <span className="text-slate-600 dark:text-slate-300 truncate">
                      Detected: <strong className="font-mono text-slate-900 dark:text-white">{autoDetectedCurrencyCode}</strong> ({autoDetectedCountry})
                    </span>
                    {isCurrencyManuallySelected && (
                      <button
                        type="button"
                        onClick={() => {
                          resetCurrencyToAuto();
                          setIsCurrencyDropdownOpen(false);
                        }}
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-blue-400 dark:hover:border-lime-400 text-[10px] font-bold text-blue-700 dark:text-lime-300 cursor-pointer shrink-0 transition-colors"
                      >
                        <RotateCcw className="w-2.5 h-2.5" />
                        <span>Reset</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* Primary Quick-Pick Grid */}
                <div className="p-2 grid grid-cols-4 gap-1 border-b border-slate-100 dark:border-slate-800">
                  {(['NGN', 'USD', 'EUR', 'GBP'] as const).map(code => {
                    const curr = currencies.find(c => c.code === code);
                    const isSelected = selectedCurrency.code === code;
                    return (
                      <button
                        key={code}
                        type="button"
                        onClick={() => {
                          setSelectedCurrencyCode(code, { isManual: true });
                          setIsCurrencyDropdownOpen(false);
                        }}
                        className={`py-1.5 px-1.5 rounded-lg text-[11px] font-bold text-center transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-blue-700 text-white shadow-2xs'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700'
                        }`}
                      >
                        <div>{curr?.symbol || code}</div>
                        <div className="text-[10px] font-mono">{code}</div>
                      </button>
                    );
                  })}
                </div>

                {/* Full Regional & African Currencies List */}
                <div className="max-h-60 overflow-y-auto py-1">
                  {currencies.map(curr => {
                    const isSelected = curr.code === selectedCurrency.code;
                    return (
                      <button
                        key={curr.code}
                        type="button"
                        onClick={() => {
                          setSelectedCurrencyCode(curr.code, { isManual: true });
                          setIsCurrencyDropdownOpen(false);
                        }}
                        className={`w-full flex items-center justify-between px-3.5 py-2 text-xs text-left hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-blue-50/80 dark:bg-blue-950/60 font-semibold text-blue-900 dark:text-lime-300'
                            : 'text-slate-700 dark:text-slate-200'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className="text-base shrink-0">{curr.flagEmoji}</span>
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span className="font-bold font-mono">{curr.code}</span>
                              <span className="text-slate-400 text-[11px]">({curr.symbol})</span>
                              {curr.code === autoDetectedCurrencyCode && (
                                <span className="text-[9px] font-bold px-1 rounded bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400">
                                  Detected
                                </span>
                              )}
                            </div>
                            <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                              {curr.name} · {curr.vatPercentage > 0 ? `${curr.vatPercentage}% VAT` : '0% Export VAT'}
                            </div>
                          </div>
                        </div>
                        {isSelected && (
                          <Check className="w-3.5 h-3.5 text-blue-700 dark:text-lime-400 shrink-0 ml-2" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Real-time Connection Status Indicator (Online / Offline Resilience) */}
          <ConnectionStatusIndicator variant="navbar" />

          {/* Global Language Selector (Navbar) */}
          <LanguageSelector variant="navbar" />

          {/* Dark Mode Theme Toggle Component */}
          <ThemeToggle variant="navbar" />

          {/* Purchased Module Updates & Security Alerts Bell */}
          <UpdateNotificationBell />

          {/* Loyalty Points & Marketplace Rewards Tracker */}
          <LoyaltyPointsTracker variant="navbar" />

          {/* Sync Connections Status Button */}
          <button
            type="button"
            onClick={() => setIsSyncDashboardOpen(true)}
            title="Integration Sync Monitor"
            aria-label="Open Sync Status Dashboard"
            className="hidden sm:inline-flex relative items-center justify-center p-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-850 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 ${syncConnections.some(c => c.status !== 'synced') ? 'text-amber-500' : 'text-emerald-600 dark:text-lime-400'}`} />
            {syncConnections.some(c => c.status !== 'synced') && (
              <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-amber-500 ring-2 ring-white dark:ring-slate-950 animate-pulse" />
            )}
          </button>

          {/* Orders & Wishlist Button */}
          <button
            type="button"
            onClick={() => setIsBillingHistoryOpen(true)}
            title="Billing History & Saved Wishlist"
            aria-label="Open Billing History and Wishlist"
            className="hidden sm:inline-flex relative items-center justify-center p-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-850 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
          >
            <Heart className={`w-4 h-4 ${wishlistModuleIds.length > 0 ? 'text-rose-500 fill-rose-500' : 'text-slate-600 dark:text-slate-300'}`} />
            {wishlistModuleIds.length > 0 && (
              <span className="absolute -top-1.5 -right-1.5 min-w-[16px] h-4 px-1 rounded-full bg-rose-500 text-white text-[9px] font-black flex items-center justify-center">
                {wishlistModuleIds.length}
              </span>
            )}
          </button>

          {/* Favorite Modules Sidebar Button */}
          <button
            type="button"
            onClick={() => setIsFavoritesSidebarOpen(true)}
            title="Open Starred Favorite Modules Sidebar"
            aria-label="Open Favorite Modules Sidebar"
            className="hidden sm:inline-flex relative items-center justify-center p-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-850 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
          >
            <Star className={`w-4 h-4 ${favoriteModuleIds.length > 0 ? 'text-amber-500 fill-amber-400' : 'text-slate-600 dark:text-slate-300'}`} />
            {favoriteModuleIds.length > 0 && (
              <span className="absolute -top-1.5 -right-1.5 min-w-[16px] h-4 px-1 rounded-full bg-amber-400 text-slate-950 text-[9px] font-black flex items-center justify-center tabular-nums">
                {favoriteModuleIds.length}
              </span>
            )}
          </button>

          {/* PDF Brochure Trigger */}
          <button
            type="button"
            onClick={() => setIsBrochureOpen(true)}
            title="Download Executive PDF Brochure for Finance/Management"
            className="hidden md:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-850 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs font-semibold transition-all cursor-pointer shadow-2xs"
          >
            <FileText className="w-3.5 h-3.5 text-blue-700 dark:text-lime-400" />
            <span>{t('nav.pdfBrochure')}</span>
          </button>

          {/* Cart / Selected Modules Button */}
          <button
            onClick={() => setIsCheckoutOpen(true)}
            className={`relative flex items-center gap-2 px-3 py-2 rounded-xl transition-all cursor-pointer group ${
              tierHighlightActive
                ? 'bg-lime-100 dark:bg-lime-950/80 border-2 border-lime-400 text-lime-950 dark:text-lime-200 animate-tier-glow shadow-md shadow-lime-400/20'
                : isCartWiggling
                ? 'bg-blue-100 dark:bg-blue-950/80 border-blue-400 dark:border-blue-500 text-blue-950 dark:text-white shadow-md'
                : 'bg-blue-50 dark:bg-slate-850 hover:bg-blue-100 dark:hover:bg-slate-800 text-blue-900 dark:text-blue-200 border border-blue-200 dark:border-slate-700'
            } ${isCartWiggling ? 'animate-cart-wiggle' : ''} text-xs font-semibold`}
          >
            <ShoppingBag className={`w-4 h-4 text-blue-700 dark:text-blue-400 group-hover:scale-110 transition-transform ${
              isCartWiggling ? 'scale-125 text-lime-500 dark:text-lime-400' : ''
            }`} />
            <span className="hidden sm:inline">{t('nav.selectedCount')}</span>
            <span className={`px-1.5 py-0.5 rounded-full text-[11px] font-bold transition-transform ${
              isCartWiggling ? 'bg-lime-400 text-slate-950 scale-125 shadow-xs' : 'bg-lime-400 text-slate-950'
            }`}>
              {selectedModuleIds.length}
            </span>
            {selectedModuleIds.length > 0 && (
              <span className="hidden md:inline font-mono text-[11px] text-blue-800 dark:text-blue-300">
                {formatCurrencyFromNGN(cartSubtotalNGN, selectedCurrency)}
              </span>
            )}

            {/* Micro-interaction: Animated "+1" float-up particle */}
            {showPlusOne && (
              <span className="absolute -top-3 right-1 bg-lime-400 text-slate-950 text-[10px] font-black px-1.5 py-0.2 rounded-full shadow-md animate-in slide-in-from-bottom-2 fade-in duration-300 pointer-events-none">
                +1
              </span>
            )}
          </button>

          {/* Request Custom Quote CTA */}
          <button
            onClick={() => setIsQuoteModalOpen(true)}
            className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold shadow-xs hover:shadow-md transition-all cursor-pointer"
          >
            <span>{t('nav.customQuote')}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>

          {/* Mobile hamburger menu button */}
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="lg:hidden p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            aria-label="Toggle Navigation Menu"
          >
            <div className="w-5 h-4 flex flex-col justify-between">
              <span className={`h-0.5 w-full bg-current rounded transition-all ${isMobileMenuOpen ? 'rotate-45 translate-y-1.5' : ''}`} />
              <span className={`h-0.5 w-full bg-current rounded transition-all ${isMobileMenuOpen ? 'opacity-0' : ''}`} />
              <span className={`h-0.5 w-full bg-current rounded transition-all ${isMobileMenuOpen ? '-rotate-45 -translate-y-2' : ''}`} />
            </div>
          </button>
        </div>
      </div>

      {/* Mobile Global Search Strip (Always accessible in navigation area on <md) */}
      <div className="md:hidden px-4 pb-2.5 pt-0.5">
        <GlobalSearchBar variant="mobile" />
      </div>

      {/* Mobile Menu Dropdown */}
      {isMobileMenuOpen && (
        <div className="lg:hidden bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-4 py-3 space-y-3 text-sm font-medium animate-in slide-in-from-top duration-150">
          {/* Mobile Connection Status Indicator */}
          <div className="pb-2.5 border-b border-slate-100 dark:border-slate-800">
            <ConnectionStatusIndicator variant="mobile" />
          </div>

          {/* Mobile Loyalty Points Tracker */}
          <div className="pb-2.5 border-b border-slate-100 dark:border-slate-800">
            <LoyaltyPointsTracker
              variant="mobile"
              onNavigate={() => setIsMobileMenuOpen(false)}
            />
          </div>

          {/* Mobile Language Selector */}
          <div className="pb-2.5 border-b border-slate-100 dark:border-slate-800">
            <LanguageSelector variant="mobile" />
          </div>

          {/* Mobile Theme Toggle Row */}
          <div className="pb-2.5 border-b border-slate-100 dark:border-slate-800">
            <ThemeToggle variant="mobile" />
          </div>

          {/* Mobile Global Currency Row */}
          <div className="pb-2.5 border-b border-slate-100 dark:border-slate-800 space-y-2">
            <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center justify-between gap-2">
              <span>{t('nav.selectCurrency')}</span>
              <div className="flex items-center gap-1.5">
                <span
                  className={`text-[9.5px] font-bold px-1.5 py-0.5 rounded ${
                    isCurrencyManuallySelected
                      ? 'bg-amber-100 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300'
                      : 'bg-emerald-100 dark:bg-emerald-950/70 text-emerald-700 dark:text-lime-300'
                  }`}
                >
                  {isCurrencyManuallySelected ? 'Manual' : 'Auto'}
                </span>
                <span className="text-blue-700 dark:text-blue-400 font-mono">
                  {selectedCurrency.code}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-4 gap-1.5">
              {(['NGN', 'USD', 'EUR', 'GBP'] as const).map(code => (
                <button
                  key={code}
                  type="button"
                  onClick={() => setSelectedCurrencyCode(code, { isManual: true })}
                  className={`py-1.5 px-2 rounded-lg text-xs font-bold text-center transition-all cursor-pointer ${
                    selectedCurrency.code === code
                      ? 'bg-blue-700 text-white shadow-xs'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  {code}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <select
                aria-label="Override currency manually"
                value={selectedCurrency.code}
                onChange={(e) => setSelectedCurrencyCode(e.target.value, { isManual: true })}
                className="flex-1 px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-100"
              >
                {currencies.map((curr) => (
                  <option key={curr.code} value={curr.code}>
                    {curr.flagEmoji} {curr.code} ({curr.symbol}) — {curr.name}
                  </option>
                ))}
              </select>

              {isCurrencyManuallySelected && (
                <button
                  type="button"
                  onClick={resetCurrencyToAuto}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[11px] font-bold text-blue-700 dark:text-lime-300 shrink-0 cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Auto ({autoDetectedCurrencyCode})</span>
                </button>
              )}
            </div>
          </div>

          <button
            onClick={() => scrollToSection('bulk-tiers')}
            className="block w-full text-left py-2 text-slate-800 dark:text-slate-200 hover:text-blue-700 dark:hover:text-lime-400"
          >
            {t('nav.bulkDiscounts')}
          </button>
          <button
            onClick={() => scrollToSection('marketplace')}
            className="block w-full text-left py-2 text-slate-800 dark:text-slate-200 hover:text-blue-700 dark:hover:text-lime-400 flex items-center justify-between"
          >
            <span>{t('nav.marketplace')}</span>
            <span className="text-xs px-2 py-0.5 rounded-full bg-lime-100 dark:bg-lime-950/60 text-lime-800 dark:text-lime-300 border border-lime-300 dark:border-lime-700 font-bold">{activeModulesCount}+</span>
          </button>
          <button
            onClick={() => scrollToSection('package-builder')}
            className="block w-full text-left py-2 text-slate-800 dark:text-slate-200 hover:text-blue-700 dark:hover:text-lime-400"
          >
            {t('nav.packageBuilder')}
          </button>
          <button
            onClick={() => scrollToSection('calculator')}
            className="block w-full text-left py-2 text-slate-800 dark:text-slate-200 hover:text-blue-700 dark:hover:text-lime-400"
          >
            {t('nav.calculator')}
          </button>
          <button
            onClick={() => scrollToSection('customer-stories')}
            className="block w-full text-left py-2 text-slate-800 dark:text-slate-200 hover:text-blue-700 dark:hover:text-lime-400"
          >
            {t('nav.stories')}
          </button>
          <button
            onClick={() => scrollToSection('multi-branch')}
            className="block w-full text-left py-2 text-slate-800 dark:text-slate-200 hover:text-blue-700 dark:hover:text-lime-400"
          >
            {t('nav.multiBranch')}
          </button>
          <button
            onClick={() => scrollToSection('refer-business')}
            className="block w-full text-left py-2 text-lime-600 dark:text-lime-400 font-bold"
          >
            {t('nav.referProgram')}
          </button>
          <button
            onClick={() => scrollToSection('faqs')}
            className="block w-full text-left py-2 text-slate-800 dark:text-slate-200 hover:text-blue-700 dark:hover:text-lime-400"
          >
            {t('nav.faqs')}
          </button>
          <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex flex-col gap-2">
            <div className="grid grid-cols-3 gap-2">
              <button
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  setIsBillingHistoryOpen(true);
                }}
                className="py-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 font-bold text-xs flex items-center justify-center gap-1 cursor-pointer"
              >
                <Heart className="w-3.5 h-3.5 text-rose-500" />
                <span>Wishlist ({wishlistModuleIds.length})</span>
              </button>
              <button
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  setIsFavoritesSidebarOpen(true);
                }}
                className="py-2 rounded-lg bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-300 font-bold text-xs flex items-center justify-center gap-1 cursor-pointer"
              >
                <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-400" />
                <span>Stars ({favoriteModuleIds.length})</span>
              </button>
              <button
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  setIsSyncDashboardOpen(true);
                }}
                className="py-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 font-bold text-xs flex items-center justify-center gap-1 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5 text-amber-500" />
                <span>Sync</span>
              </button>
            </div>
            <button
              onClick={() => {
                setIsMobileMenuOpen(false);
                setIsFeedbackOpen(true);
              }}
              className="w-full py-2 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 font-bold text-xs text-center flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <MessageSquarePlus className="w-3.5 h-3.5" />
              <span>Submit Marketplace Feedback</span>
            </button>
            <button
              onClick={() => {
                setIsMobileMenuOpen(false);
                setIsChatOpen(true);
              }}
              className="w-full py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs text-center flex items-center justify-center gap-2 cursor-pointer shadow-xs"
            >
              <MessageCircle className="w-4 h-4 text-white" />
              <span>{t('nav.chatSales')}</span>
            </button>
            <button
              onClick={() => {
                setIsMobileMenuOpen(false);
                setIsDemoModalOpen(true);
              }}
              className="w-full py-2.5 rounded-lg bg-blue-900/90 hover:bg-blue-800 text-white font-bold text-xs text-center flex items-center justify-center gap-2 cursor-pointer shadow-xs border border-blue-700"
            >
              <Calendar className="w-4 h-4 text-lime-400" />
              <span>{t('nav.scheduleDemo')}</span>
            </button>
            <button
              onClick={() => {
                setIsMobileMenuOpen(false);
                setIsBrochureOpen(true);
              }}
              className="w-full py-2.5 rounded-lg bg-lime-400 hover:bg-lime-300 text-slate-950 font-bold text-xs text-center flex items-center justify-center gap-2 cursor-pointer shadow-xs"
            >
              <FileText className="w-4 h-4 text-slate-950" />
              <span>{t('nav.pdfBrochure')}</span>
            </button>
            <button
              onClick={() => {
                setIsMobileMenuOpen(false);
                setIsQuoteModalOpen(true);
              }}
              className="w-full py-2.5 rounded-lg bg-blue-700 hover:bg-blue-800 text-white font-semibold text-center"
            >
              {t('nav.customQuote')}
            </button>
            <button
              onClick={() => {
                setIsMobileMenuOpen(false);
                setIsAdminOpen(true);
              }}
              className="w-full py-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 font-medium text-xs text-center flex items-center justify-center gap-1.5"
            >
              <Settings className="w-3.5 h-3.5 text-lime-600 dark:text-lime-400" />
              {t('nav.adminConsole')}
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
