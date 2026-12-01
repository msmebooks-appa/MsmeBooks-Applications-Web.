import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, 
  ChevronDown, 
  Menu, 
  X, 
  ArrowRight, 
  Sparkles,
  BookOpen,
  Landmark,
  FileCheck2,
  CalendarCheck
} from 'lucide-react';
import { CurrencyCode } from '../types';
import { CURRENCIES } from '../data/currencies';
import { ThemeToggle } from './ThemeToggle';
import { CurrencySelector } from './CurrencySelector';
import { LanguageSelector } from './LanguageSelector';
import {
  ComplianceNotificationBell,
  ComplianceToast,
  useComplianceNotifications,
} from './ComplianceNotificationBell';
import {
  ConnectivityStatusBadge,
  ConnectivityStatusBanner,
  useConnectivityStatus,
} from './ConnectivityStatusIndicator';
import { useLanguage } from '../context/LanguageContext';
import { useComplianceAlerts } from '../context/ComplianceAlertContext';

interface NavbarProps {
  selectedCurrency?: CurrencyCode;
  onSelectCurrency?: (code: CurrencyCode) => void;
  onOpenGetStarted: () => void;
  onOpenConsultation: () => void;
  onOpenVideoDemo?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  selectedCurrency,
  onSelectCurrency,
  onOpenGetStarted,
  onOpenConsultation,
  onOpenVideoDemo,
}) => {
  // Unified GlobalHeader rendered in src/App.tsx
  return null;

  const { t } = useLanguage();
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [solutionsDropdownOpen, setSolutionsDropdownOpen] = useState(false);
  const [currencyDropdownOpen, setCurrencyDropdownOpen] = useState(false);

  const {
    alerts,
    unreadIds,
    unreadCount,
    activeToast,
    dismissToast,
    markAsRead,
    markAllRead,
    alertsPaused,
    setAlertsPaused,
  } = useComplianceNotifications();

  const {
    status: connectivityStatus,
    bannerDismissed: connectivityBannerDismissed,
    dismissBanner: dismissConnectivityBanner,
  } = useConnectivityStatus();

  const {
    complianceAlertingEnabled,
    activePushAlerts,
    previewAlert,
  } = useComplianceAlerts();
  const hasCriticalPushBanners =
    complianceAlertingEnabled &&
    (activePushAlerts.length > 0 || previewAlert !== null);

  const handleOpenTaxAssistant = () => {
    document.getElementById('floating-support-button')?.click();
  };

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <>
    <header
      id="main-navbar"
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled
          ? 'bg-white/95 dark:bg-[#070e1a]/95 backdrop-blur-md shadow-sm dark:shadow-black/20 border-b border-slate-200/80 dark:border-slate-800/80 py-3.5'
          : 'bg-white/80 dark:bg-[#070e1a]/80 backdrop-blur-sm py-5 border-b border-slate-100 dark:border-slate-800/60'
      }`}
    >
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-2">
          {/* Logo */}
          <a
            href="#"
            id="brand-logo-link"
            className="flex items-center gap-2 sm:gap-2.5 group focus:outline-none min-w-0 shrink"
          >
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-br from-[#0866FF] to-[#0652CC] dark:from-[#0652CC] dark:to-[#0866FF] flex items-center justify-center shadow-md shadow-[#0866FF]/20 group-hover:scale-105 transition-transform duration-200 border border-white/10 shrink-0">
              <div className="relative">
                <div className="w-4 h-4 sm:w-5 sm:h-5 border-2 border-white rounded-md flex items-center justify-center">
                  <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-[#84cc16]"></div>
                </div>
                <div className="absolute -bottom-1 -right-1 w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full bg-[#84cc16] ring-2 ring-[#0866FF]" />
              </div>
            </div>
            <div className="flex flex-col min-w-0">
              <div className="flex items-center">
                <span className="text-base sm:text-2xl font-bold tracking-tight text-[#0866FF] dark:text-white font-display truncate">
                  Msme<span className="text-[#0652CC] dark:text-[#38bdf8]">Books</span>
                </span>
                <span className="ml-1 w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-[#84cc16] inline-block animate-pulse shrink-0" />
              </div>
              <span className="hidden sm:block text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 -mt-1">
                African Business Platform
              </span>
            </div>
          </a>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-1 xl:gap-2" aria-label="Main Navigation">
            {/* Solutions Dropdown */}
            <div className="relative">
              <button
                type="button"
                id="solutions-dropdown-btn"
                onClick={() => setSolutionsDropdownOpen(!solutionsDropdownOpen)}
                onMouseEnter={() => setSolutionsDropdownOpen(true)}
                className="flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 hover:text-[#0866FF] dark:hover:text-[#84cc16] rounded-lg hover:bg-slate-100/70 dark:hover:bg-slate-800/60 transition-colors"
              >
                <span>{t('nav.solutions')}</span>
                <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${solutionsDropdownOpen ? 'rotate-180 text-[#84cc16]' : 'text-slate-400'}`} />
              </button>

              {solutionsDropdownOpen && (
                <div
                  id="solutions-dropdown-menu"
                  onMouseLeave={() => setSolutionsDropdownOpen(false)}
                  className="absolute top-full left-0 mt-2 w-80 bg-white dark:bg-[#0d1728] rounded-2xl shadow-xl dark:shadow-2xl dark:shadow-black/50 border border-slate-150 dark:border-slate-800 p-3 z-50 animate-in fade-in slide-in-from-top-2 duration-150"
                >
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 px-3 py-1.5">
                    {t('nav.coreSolutions')}
                  </div>
                  <a
                    href="#solution-bookkeeping"
                    onClick={() => setSolutionsDropdownOpen(false)}
                    className="flex items-start gap-3 p-2.5 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors group"
                  >
                    <div className="w-9 h-9 rounded-lg bg-blue-50 dark:bg-blue-950/50 text-[#0652CC] dark:text-blue-400 flex items-center justify-center shrink-0 group-hover:bg-[#0866FF] group-hover:text-white transition-colors">
                      <BookOpen className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-slate-900 dark:text-slate-100 group-hover:text-[#0866FF] dark:group-hover:text-[#84cc16]">
                        {t('nav.bookkeeping')}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        {t('nav.bookkeepingDesc')}
                      </div>
                    </div>
                  </a>

                  <a
                    href="#solution-reconciliation"
                    onClick={() => setSolutionsDropdownOpen(false)}
                    className="flex items-start gap-3 p-2.5 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors group"
                  >
                    <div className="w-9 h-9 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-400 flex items-center justify-center shrink-0 group-hover:bg-[#84cc16] group-hover:text-slate-950 transition-colors">
                      <Landmark className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-slate-900 dark:text-slate-100 group-hover:text-[#0866FF] dark:group-hover:text-[#84cc16]">
                        {t('nav.bankRecon')}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        {t('nav.bankReconDesc')}
                      </div>
                    </div>
                  </a>

                  <a
                    href="#solution-tax"
                    onClick={() => setSolutionsDropdownOpen(false)}
                    className="flex items-start gap-3 p-2.5 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors group"
                  >
                    <div className="w-9 h-9 rounded-lg bg-lime-50 dark:bg-lime-950/50 text-lime-800 dark:text-lime-400 flex items-center justify-center shrink-0 group-hover:bg-[#84cc16] group-hover:text-slate-950 transition-colors">
                      <FileCheck2 className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-slate-900 dark:text-slate-100 group-hover:text-[#0866FF] dark:group-hover:text-[#84cc16]">
                        {t('nav.taxCompliance')}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        {t('nav.taxComplianceDesc')}
                      </div>
                    </div>
                  </a>

                  <a
                    href="#solution-year-end"
                    onClick={() => setSolutionsDropdownOpen(false)}
                    className="flex items-start gap-3 p-2.5 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors group"
                  >
                    <div className="w-9 h-9 rounded-lg bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-400 flex items-center justify-center shrink-0 group-hover:bg-[#0866FF] group-hover:text-white transition-colors">
                      <CalendarCheck className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-slate-900 dark:text-slate-100 group-hover:text-[#0866FF] dark:group-hover:text-[#84cc16]">
                        {t('nav.yearEnd')}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        {t('nav.yearEndDesc')}
                      </div>
                    </div>
                  </a>
                </div>
              )}
            </div>

            <a
              href="#for-accountants"
              className="px-3 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 hover:text-[#0866FF] dark:hover:text-[#84cc16] rounded-lg hover:bg-slate-100/70 dark:hover:bg-slate-800/60 transition-colors"
            >
              {t('nav.forAccountants')}
            </a>

            <a
              href="#dashboard-showcase"
              className="px-3 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 hover:text-[#0866FF] dark:hover:text-[#84cc16] rounded-lg hover:bg-slate-100/70 dark:hover:bg-slate-800/60 transition-colors"
            >
              {t('nav.platformTour')}
            </a>

            <a
              href="#how-it-works"
              className="px-3 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 hover:text-[#0866FF] dark:hover:text-[#84cc16] rounded-lg hover:bg-slate-100/70 dark:hover:bg-slate-800/60 transition-colors"
            >
              {t('nav.howItWorks')}
            </a>

            <a
              href="#african-focus"
              className="px-3 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 hover:text-[#0866FF] dark:hover:text-[#84cc16] rounded-lg hover:bg-slate-100/70 dark:hover:bg-slate-800/60 transition-colors"
            >
              {t('nav.africanMsmes')}
            </a>

            <a
              href="#growth-map"
              className="px-3 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 hover:text-[#0866FF] dark:hover:text-[#84cc16] rounded-lg hover:bg-slate-100/70 dark:hover:bg-slate-800/60 transition-colors flex items-center gap-1.5"
            >
              <span>{t('nav.growthMap')}</span>
              <span className="w-1.5 h-1.5 rounded-full bg-[#84cc16] animate-pulse" />
            </a>

            <a
              href="#pricing"
              className="px-3 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 hover:text-[#0866FF] dark:hover:text-[#84cc16] rounded-lg hover:bg-slate-100/70 dark:hover:bg-slate-800/60 transition-colors"
            >
              {t('nav.pricing')}
            </a>

            <a
              href="#faqs"
              className="px-3 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 hover:text-[#0866FF] dark:hover:text-[#84cc16] rounded-lg hover:bg-slate-100/70 dark:hover:bg-slate-800/60 transition-colors"
            >
              {t('nav.faq')}
            </a>
          </nav>

          {/* Right Action Area */}
          <div className="hidden lg:flex items-center gap-2">
            {/* Global Language Selector */}
            <LanguageSelector id="navbar-desktop-language-selector" />

            {/* Global Currency Selector */}
            <CurrencySelector id="navbar-desktop-currency-selector" />

            {/* Theme Toggle Button */}
            <ThemeToggle id="navbar-desktop-theme-toggle" />

            {/* Subtle Connectivity & Sync Status Indicator */}
            <ConnectivityStatusBadge
              status={connectivityStatus}
              id="navbar-desktop-connectivity-indicator"
            />

            {/* Subtle Compliance Notification Bell */}
            <ComplianceNotificationBell
              id="navbar-desktop-notification-bell"
              alerts={alerts}
              unreadIds={unreadIds}
              unreadCount={unreadCount}
              onMarkAsRead={markAsRead}
              onMarkAllRead={markAllRead}
              alertsPaused={alertsPaused}
              onTogglePause={() => setAlertsPaused((prev) => !prev)}
              onOpenTaxAssistant={handleOpenTaxAssistant}
            />

            {/* Secondary CTA: Book Consultation */}
            <button
              type="button"
              id="nav-consultation-btn"
              onClick={onOpenConsultation}
              className="text-xs font-semibold text-[#0866FF] dark:text-slate-200 hover:text-[#0652CC] dark:hover:text-white px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-[#0866FF]/30 dark:hover:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-800/80 transition-all duration-150"
            >
              {t('nav.bookConsultation')}
            </button>

            {/* Primary CTA: Get Started Free */}
            <button
              type="button"
              id="nav-get-started-btn"
              onClick={onOpenGetStarted}
              className="relative group overflow-hidden flex items-center gap-2 text-xs font-bold text-white bg-[#0866FF] dark:bg-[#0652CC] hover:bg-[#0652CC] dark:hover:bg-[#2563eb] px-3.5 py-2 rounded-xl shadow-md shadow-[#0866FF]/20 hover:shadow-lg dark:shadow-blue-900/30 transition-all duration-200 active:scale-95"
            >
              <span>{t('nav.getStartedFree')}</span>
              <div className="w-5 h-5 rounded-full bg-[#84cc16] text-[#0866FF] flex items-center justify-center text-xs group-hover:translate-x-0.5 transition-transform">
                <ArrowRight className="w-3 h-3 stroke-[3]" />
              </div>
            </button>
          </div>

          {/* Mobile Menu Actions */}
          <div className="flex items-center gap-1 sm:gap-1.5 shrink-0 lg:hidden">
            {connectivityStatus !== 'online' && (
              <ConnectivityStatusBadge
                status={connectivityStatus}
                id="navbar-mobile-connectivity-indicator"
              />
            )}

            {/* Compact Language Switcher directly visible on mobile phones */}
            <LanguageSelector
              variant="compact"
              id="navbar-xs-language-selector"
              className="sm:hidden"
            />

            {/* Language & Currency on tablet/sm+ (also available inside mobile drawer on phones) */}
            <div className="hidden sm:flex items-center gap-1.5">
              <LanguageSelector id="navbar-mobile-language-selector" />
              <CurrencySelector id="navbar-mobile-currency-selector" />
            </div>

            {/* Light & Dark Mode Toggle (Always visible on mobile & tablet) */}
            <ThemeToggle id="navbar-mobile-theme-toggle" />

            {/* Subtle Compliance Notification Bell (Mobile) */}
            <ComplianceNotificationBell
              id="navbar-mobile-notification-bell"
              alerts={alerts}
              unreadIds={unreadIds}
              unreadCount={unreadCount}
              onMarkAsRead={markAsRead}
              onMarkAllRead={markAllRead}
              alertsPaused={alertsPaused}
              onTogglePause={() => setAlertsPaused((prev) => !prev)}
              onOpenTaxAssistant={handleOpenTaxAssistant}
            />

            <button
              type="button"
              id="mobile-menu-toggle-btn"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-1.5 sm:p-2 rounded-xl text-slate-700 dark:text-slate-200 hover:text-[#0866FF] dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 focus:outline-none"
              aria-label="Toggle Navigation Menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5 sm:w-6 sm:h-6" /> : <Menu className="w-5 h-5 sm:w-6 sm:h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div
          id="mobile-drawer-menu"
          className="lg:hidden fixed inset-x-0 top-[65px] bg-white dark:bg-[#070e1a] border-b border-slate-200 dark:border-slate-800 shadow-2xl p-6 max-h-[85vh] overflow-y-auto animate-in slide-in-from-top-4 duration-200"
        >
          <div className="flex flex-col gap-3">
            {/* Connectivity, Language, Currency & Theme in Mobile Drawer */}
            <div className="pb-2 space-y-2.5">
              <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700/70">
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                  Connection Status
                </span>
                <ConnectivityStatusBadge
                  status={connectivityStatus}
                  id="drawer-connectivity-indicator"
                />
              </div>
              <LanguageSelector variant="mobile-drawer" id="drawer-language-selector" />
              <CurrencySelector variant="mobile-drawer" id="drawer-currency-selector" />
              <ThemeToggle variant="full" id="drawer-theme-toggle-full" />
            </div>

            <div className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              {t('nav.navigation')}
            </div>
            <a
              href="#solution-bookkeeping"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 text-sm font-medium text-slate-800 dark:text-slate-200"
            >
              <span>{t('nav.bookkeeping')}</span>
              <BookOpen className="w-4 h-4 text-[#0652CC] dark:text-[#38bdf8]" />
            </a>
            <a
              href="#solution-reconciliation"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 text-sm font-medium text-slate-800 dark:text-slate-200"
            >
              <span>{t('nav.bankRecon')}</span>
              <Landmark className="w-4 h-4 text-[#84cc16]" />
            </a>
            <a
              href="#solution-tax"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 text-sm font-medium text-slate-800 dark:text-slate-200"
            >
              <span>{t('nav.taxCompliance')}</span>
              <FileCheck2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            </a>
            <a
              href="#solution-year-end"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 text-sm font-medium text-slate-800 dark:text-slate-200"
            >
              <span>{t('nav.yearEnd')}</span>
              <CalendarCheck className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            </a>
            <a
              href="#for-accountants"
              onClick={() => setMobileMenuOpen(false)}
              className="p-3 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/60 text-sm font-medium text-slate-700 dark:text-slate-300"
            >
              {t('nav.forAccountants')}
            </a>
            <a
              href="#how-it-works"
              onClick={() => setMobileMenuOpen(false)}
              className="p-3 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/60 text-sm font-medium text-slate-700 dark:text-slate-300"
            >
              {t('nav.howItWorks')}
            </a>
            <a
              href="#african-focus"
              onClick={() => setMobileMenuOpen(false)}
              className="p-3 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/60 text-sm font-medium text-slate-700 dark:text-slate-300"
            >
              {t('nav.africanMsmes')}
            </a>
            <a
              href="#growth-map"
              onClick={() => setMobileMenuOpen(false)}
              className="p-3 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/60 text-sm font-medium text-[#0866FF] dark:text-[#84cc16] flex items-center justify-between"
            >
              <span>{t('nav.growthMap')}</span>
              <span className="text-xs bg-[#84cc16]/20 text-[#65a30d] dark:text-[#84cc16] font-bold px-2 py-0.5 rounded-full">
                {t('nav.newBadge')}
              </span>
            </a>
            <a
              href="#pricing"
              onClick={() => setMobileMenuOpen(false)}
              className="p-3 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/60 text-sm font-medium text-slate-700 dark:text-slate-300"
            >
              {t('nav.pricing')}
            </a>
            <a
              href="#faqs"
              onClick={() => setMobileMenuOpen(false)}
              className="p-3 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/60 text-sm font-medium text-slate-700 dark:text-slate-300"
            >
              {t('nav.faq')}
            </a>

            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                document.getElementById('floating-support-button')?.click();
              }}
              className="p-3 rounded-xl bg-blue-50/70 dark:bg-blue-950/40 text-sm font-semibold text-[#0866FF] dark:text-blue-300 flex items-center justify-between"
            >
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span>{t('nav.supportAi')}</span>
              </div>
              <span className="text-xs bg-[#84cc16]/20 text-[#65a30d] dark:text-[#84cc16] font-bold px-2 py-0.5 rounded-full">
                {t('nav.liveBadge')}
              </span>
            </button>

            <div className="pt-4 border-t border-slate-150 dark:border-slate-800 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenConsultation();
                }}
                className="w-full py-3 text-center text-sm font-semibold text-[#0866FF] dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl"
              >
                {t('nav.bookConsultation')}
              </button>

              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenGetStarted();
                }}
                className="w-full py-3.5 text-center text-sm font-bold text-white bg-[#0866FF] dark:bg-blue-600 hover:bg-[#0652CC] dark:hover:bg-blue-500 rounded-xl shadow-lg shadow-[#0866FF]/25 flex items-center justify-center gap-2"
              >
                <span>{t('nav.getStartedFree')}</span>
                <ArrowRight className="w-4 h-4 text-[#84cc16]" />
              </button>
            </div>
          </div>
        </div>
      )}
    </header>

    {/* Non-Intrusive Periodic Regulatory & Compliance Toast */}
    <ComplianceToast
      toast={hasCriticalPushBanners ? null : activeToast}
      onDismiss={dismissToast}
      onAction={(item) => markAsRead(item.id)}
    />

    {/* Subtle Offline / Reconnection Sync Notice */}
    <ConnectivityStatusBanner
      status={connectivityStatus}
      dismissed={connectivityBannerDismissed}
      onDismiss={dismissConnectivityBanner}
    />
    </>
  );
};
