import React, { useState, useRef, useEffect } from 'react';
import {
  Search,
  Menu,
  X,
  ArrowUpRight,
  CheckCircle2,
  ChevronDown,
  Clock,
  Trash2,
  ChevronRight,
  Sun,
  Moon,
  Sparkles,
  ShoppingCart,
} from 'lucide-react';
import { MsmeBooksLogo } from './Icons';
import { WorkspaceProfile, MarketplaceApp } from '../types/marketplace';
import { DynamicIcon } from './DynamicIcon';
import { GlobalCurrencySwitcher } from './GlobalCurrencySwitcher';
import { LanguageSelector } from './LanguageSelector';
import { ConnectionStatus } from './ConnectionStatus';
import { BillingCycleSwitcher } from './BillingCycleSwitcher';
import { useCurrency } from '../context/CurrencyContext';
import { useLanguage } from '../context/LanguageContext';

interface HeaderProps {
  onOpenSearch: () => void;
  onOpenPartnerModal: () => void;
  onOpenWorkspaceModal: () => void;
  onNavigateSection: (sectionId: string) => void;
  workspace: WorkspaceProfile;
  recentlyViewedApps: MarketplaceApp[];
  onSelectApp: (app: MarketplaceApp) => void;
  onClearRecentlyViewed: () => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onOpenAiAssistant?: () => void;
  cartCount?: number;
  onOpenCart?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  onOpenSearch,
  onOpenPartnerModal,
  onOpenWorkspaceModal,
  onNavigateSection,
  workspace,
  recentlyViewedApps,
  onSelectApp,
  onClearRecentlyViewed,
  theme,
  onToggleTheme,
  onOpenAiAssistant,
  cartCount = 0,
  onOpenCart,
}) => {
  // Unified GlobalHeader rendered in src/App.tsx
  return null;

  const { formatAppPrice } = useCurrency();
  const { t } = useLanguage();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [dropdownActive, setDropdownActive] = useState<string | null>(null);
  const [recentDropdownOpen, setRecentDropdownOpen] = useState(false);
  const recentDropdownRef = useRef<HTMLDivElement>(null);

  const handleNavClick = (sectionId: string) => {
    onNavigateSection(sectionId);
    setMobileMenuOpen(false);
    setDropdownActive(null);
    setRecentDropdownOpen(false);
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (recentDropdownRef.current && !recentDropdownRef.current.contains(event.target as Node)) {
        setRecentDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="sticky top-0 z-40 bg-white/95 dark:bg-[#070D1D]/95 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800/80 transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-18 gap-3">
          {/* Left Zone: Brand Logo */}
          <div className="flex items-center gap-6">
            <a
              href="#top"
              onClick={(e) => {
                e.preventDefault();
                handleNavClick('top');
              }}
              className="outline-none focus-visible:ring-2 focus-visible:ring-[#0A58CA] rounded-lg"
              title="MsmeBooks Marketplace Home"
            >
              <MsmeBooksLogo size="md" />
            </a>
          </div>

          {/* Center Zone: Main Navigation */}
          <nav className="hidden lg:flex items-center gap-1 xl:gap-2">
            <button
              onClick={() => handleNavClick('top')}
              className="px-3 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 hover:text-[#0A58CA] dark:hover:text-[#84CC16] transition-colors rounded-md"
            >
              {t('nav.home')}
            </button>

            {/* Products Dropdown */}
            <div className="relative group">
              <button
                onClick={() => setDropdownActive(dropdownActive === 'products' ? null : 'products')}
                onMouseEnter={() => setDropdownActive('products')}
                className="px-3 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 hover:text-[#0A58CA] dark:hover:text-[#84CC16] transition-colors rounded-md flex items-center gap-1"
              >
                {t('nav.products')}
                <ChevronDown className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#0A58CA] transition-transform group-hover:rotate-180" />
              </button>
              <div className="absolute top-full left-0 w-64 pt-2 hidden group-hover:block transition-all">
                <div className="bg-white dark:bg-[#0F1B33] rounded-xl shadow-xl border border-slate-200/80 dark:border-slate-700/80 p-2 space-y-1">
                  <a
                    href="https://www.msmebooks.org"
                    target="_blank"
                    rel="noreferrer"
                    className="block px-3 py-2 text-xs font-semibold text-slate-900 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800/60 rounded-lg"
                  >
                    {t('prod.accountingTitle')}
                    <span className="block text-[11px] font-normal text-slate-500 dark:text-slate-400">
                      {t('prod.accountingDesc')}
                    </span>
                  </a>
                  <a
                    href="https://www.msmebooks.org"
                    target="_blank"
                    rel="noreferrer"
                    className="block px-3 py-2 text-xs font-semibold text-slate-900 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800/60 rounded-lg"
                  >
                    {t('prod.posTitle')}
                    <span className="block text-[11px] font-normal text-slate-500 dark:text-slate-400">
                      {t('prod.posDesc')}
                    </span>
                  </a>
                  <a
                    href="https://www.msmebooks.org"
                    target="_blank"
                    rel="noreferrer"
                    className="block px-3 py-2 text-xs font-semibold text-slate-900 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800/60 rounded-lg"
                  >
                    {t('prod.inventoryTitle')}
                    <span className="block text-[11px] font-normal text-slate-500 dark:text-slate-400">
                      {t('prod.inventoryDesc')}
                    </span>
                  </a>
                </div>
              </div>
            </div>

            {/* Solutions Dropdown */}
            <button
              onClick={() => handleNavClick('industry-solutions')}
              className="px-3 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 hover:text-[#0A58CA] dark:hover:text-[#84CC16] transition-colors rounded-md"
            >
              {t('nav.solutions')}
            </button>

            {/* Marketplace: Visibly Active */}
            <button
              onClick={() => handleNavClick('browse-catalogue')}
              className="relative px-3 py-2 text-sm font-semibold text-[#0A58CA] dark:text-[#84CC16] bg-blue-50/70 dark:bg-blue-950/40 rounded-lg"
            >
              {t('nav.marketplace')}
              <span className="absolute bottom-1 left-3 right-3 h-0.5 bg-[#84CC16] rounded-full" />
            </button>

            <button
              onClick={() => handleNavClick('addons-section')}
              className="px-3 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 hover:text-[#0A58CA] dark:hover:text-[#84CC16] transition-colors rounded-md"
            >
              {t('nav.addons')}
            </button>

            <button
              onClick={() => handleNavClick('integrations-section')}
              className="px-3 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 hover:text-[#0A58CA] dark:hover:text-[#84CC16] transition-colors rounded-md"
            >
              {t('nav.integrations')}
            </button>

            <button
              onClick={onOpenPartnerModal}
              className="px-3 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 hover:text-[#0A58CA] dark:hover:text-[#84CC16] transition-colors rounded-md"
            >
              {t('nav.partners')}
            </button>

            <button
              onClick={() => handleNavClick('faqs-section')}
              className="px-3 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 hover:text-[#0A58CA] dark:hover:text-[#84CC16] transition-colors rounded-md"
            >
              {t('nav.faqs')}
            </button>

            <a
              href="https://www.msmebooks.org/contact"
              target="_blank"
              rel="noreferrer"
              className="px-3 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 hover:text-[#0A58CA] dark:hover:text-[#84CC16] transition-colors rounded-md"
            >
              {t('nav.contactUs')}
            </a>
          </nav>

          {/* Right Zone: Connection Status, Currency Switcher, Language Selector, Search, Theme Toggle, Recently Viewed, Workspace & CTAs */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* Visual Network Connection Status Indicator */}
            <ConnectionStatus />

            {/* Global Currency Switcher Dropdown */}
            <GlobalCurrencySwitcher />

            {/* Monthly / Yearly Billing Cycle Switcher with 20% Discount */}
            <div className="hidden xl:flex items-center">
              <BillingCycleSwitcher size="sm" variant="segmented" />
            </div>

            {/* Global Language Selector Dropdown */}
            <LanguageSelector />

            {/* Theme Toggle Button */}
            <button
              onClick={onToggleTheme}
              className="p-2 text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-amber-400 bg-slate-100/80 hover:bg-slate-200/60 dark:bg-[#0F1B33] dark:hover:bg-[#152342] rounded-lg border border-slate-200/60 dark:border-slate-700/60 transition-colors"
              title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              aria-label="Toggle dark mode theme"
            >
              {theme === 'dark' ? (
                <Sun className="w-4 h-4 text-amber-400" />
              ) : (
                <Moon className="w-4 h-4 text-slate-700" />
              )}
            </button>

            {/* Search Trigger Button */}
            <button
              onClick={onOpenSearch}
              className="flex items-center gap-2 px-2.5 sm:px-3 py-2 text-xs text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white bg-slate-100/80 hover:bg-slate-200/60 dark:bg-[#0F1B33] dark:hover:bg-[#152342] rounded-lg border border-slate-200/60 dark:border-slate-700/60 transition-colors"
              title="Search marketplace (Ctrl+K)"
            >
              <Search className="w-3.5 h-3.5 text-slate-400" />
              <span className="hidden sm:inline">Search apps...</span>
              <kbd className="hidden md:inline text-[10px] bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded px-1.5 py-0.5 text-slate-400 font-mono">
                ⌘K
              </kbd>
            </button>

            {/* AI Advisor Trigger Button */}
            {onOpenAiAssistant && (
              <button
                onClick={onOpenAiAssistant}
                className="hidden md:inline-flex items-center gap-1.5 px-3 py-2 text-xs font-bold text-[#0A58CA] dark:text-[#84CC16] bg-blue-50/70 hover:bg-blue-100 dark:bg-[#0F1B33] dark:hover:bg-[#152342] rounded-lg border border-blue-200/80 dark:border-slate-700/80 transition-colors shadow-2xs group"
                title="Ask AI Marketplace Consultant"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#0A58CA] dark:text-[#84CC16] group-hover:rotate-12 transition-transform" />
                <span>AI Advisor</span>
              </button>
            )}

            {/* Recently Viewed Header Dropdown Button */}
            <div ref={recentDropdownRef} className="relative">
              <button
                onClick={() => setRecentDropdownOpen(!recentDropdownOpen)}
                className={`flex items-center gap-1.5 px-2.5 py-2 text-xs font-semibold rounded-lg border transition-all ${
                  recentDropdownOpen
                    ? 'bg-blue-50 dark:bg-blue-950/60 text-[#0A58CA] dark:text-[#84CC16] border-[#0A58CA]/40 shadow-xs'
                    : 'bg-white dark:bg-[#0F1B33] text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-[#152342] hover:text-[#0A58CA]'
                }`}
                title="View recently inspected apps"
              >
                <Clock className="w-3.5 h-3.5 text-[#0A58CA] dark:text-[#84CC16]" />
                <span className="hidden xl:inline">Recently Viewed</span>
                <span className="text-[10px] bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-mono font-bold px-1.5 py-0.2 rounded-md">
                  {recentlyViewedApps.length}
                </span>
                <ChevronDown
                  className={`w-3 h-3 text-slate-400 transition-transform ${
                    recentDropdownOpen ? 'rotate-180 text-[#0A58CA]' : ''
                  }`}
                />
              </button>

              {/* Floating Popover Menu */}
              {recentDropdownOpen && (
                <div className="absolute right-0 top-full mt-2 w-80 sm:w-96 bg-white dark:bg-[#0F1B33] rounded-2xl shadow-xl border border-slate-200 dark:border-slate-700 divide-y divide-slate-100 dark:divide-slate-800 z-50 animate-in fade-in slide-in-from-top-2 duration-150 overflow-hidden">
                  <div className="p-3 bg-slate-50 dark:bg-[#0D182E] flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-[#0A58CA] dark:text-[#84CC16]" />
                      <span className="text-xs font-bold text-slate-900 dark:text-white">
                        Recently Inspected Apps
                      </span>
                    </div>
                    {recentlyViewedApps.length > 0 && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onClearRecentlyViewed();
                        }}
                        className="text-[11px] text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 font-medium flex items-center gap-1 transition-colors"
                      >
                        <Trash2 className="w-3 h-3" /> Clear
                      </button>
                    )}
                  </div>

                  <div className="max-h-80 overflow-y-auto p-2 space-y-1">
                    {recentlyViewedApps.length === 0 ? (
                      <div className="py-6 text-center text-slate-400 text-xs px-4">
                        <Clock className="w-6 h-6 mx-auto mb-1.5 text-slate-300 dark:text-slate-600" />
                        <p className="font-semibold text-slate-700 dark:text-slate-300">
                          No recently viewed apps yet
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                          Click any app card in the marketplace to inspect its features.
                        </p>
                      </div>
                    ) : (
                      recentlyViewedApps.map((app) => (
                        <button
                          key={app.id}
                          onClick={() => {
                            onSelectApp(app);
                            setRecentDropdownOpen(false);
                          }}
                          className="w-full text-left p-2.5 rounded-xl hover:bg-blue-50/60 dark:hover:bg-slate-800/60 transition-all flex items-center justify-between gap-3 group"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div className="w-9 h-9 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-1 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                              <DynamicIcon name={app.iconName} className="w-6 h-6" />
                            </div>
                            <div className="min-w-0">
                              <p className="text-xs font-bold text-slate-900 dark:text-white group-hover:text-[#0A58CA] dark:group-hover:text-[#84CC16] truncate transition-colors">
                                {app.name}
                              </p>
                              <div className="text-[10px] text-slate-500 dark:text-slate-400 flex items-center gap-1.5 truncate mt-0.5">
                                <span>{app.category}</span>
                                <span>·</span>
                                <span className="font-semibold text-slate-700 dark:text-slate-300">
                                  {formatAppPrice(app.pricing)}
                                </span>
                              </div>
                            </div>
                          </div>
                          <ChevronRight className="w-3.5 h-3.5 text-slate-300 dark:text-slate-600 group-hover:text-[#0A58CA] dark:group-hover:text-[#84CC16] group-hover:translate-x-0.5 transition-all shrink-0" />
                        </button>
                      ))
                    )}
                  </div>

                  {recentlyViewedApps.length > 0 && (
                    <div className="p-2.5 bg-slate-50/70 dark:bg-[#0D182E] text-center">
                      <button
                        onClick={() => {
                          handleNavClick('browse-catalogue');
                          setRecentDropdownOpen(false);
                        }}
                        className="text-[11px] font-semibold text-[#0A58CA] dark:text-[#84CC16] hover:underline"
                      >
                        Explore all marketplace apps &rarr;
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Cart & Regional Checkout Button */}
            {onOpenCart && (
              <button
                type="button"
                onClick={onOpenCart}
                className="relative flex items-center gap-1.5 px-2.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:text-[#0A58CA] dark:hover:text-[#84CC16] bg-white dark:bg-[#0F1B33] hover:bg-slate-50 dark:hover:bg-[#152342] border border-slate-200 dark:border-slate-700 rounded-lg transition-colors shadow-2xs"
                title="Open Cart & Regional Payment Checkout"
              >
                <ShoppingCart className="w-3.5 h-3.5 text-[#0A58CA] dark:text-[#84CC16]" />
                <span className="hidden xl:inline">Cart</span>
                <span
                  className={`text-[10px] font-mono font-bold px-1.5 py-0.2 rounded-md ${
                    cartCount > 0
                      ? 'bg-[#0A58CA] dark:bg-[#84CC16] text-white dark:text-slate-950'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {cartCount}
                </span>
              </button>
            )}

            {/* Workspace / Active Account Indicator */}
            <button
              onClick={onOpenWorkspaceModal}
              className="hidden md:flex items-center gap-2 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:text-[#0A58CA] dark:hover:text-[#84CC16] bg-white dark:bg-[#0F1B33] hover:bg-slate-50 dark:hover:bg-[#152342] border border-slate-200 dark:border-slate-700 rounded-lg transition-colors"
              title="View your connected workspace"
            >
              <span className="w-2 h-2 rounded-full bg-[#84CC16]" />
              <span className="truncate max-w-[120px]">{workspace.companyName}</span>
              <span className="text-[10px] text-slate-400">({workspace.installedAppIds.length} connected)</span>
            </button>

            {/* Primary Action Button */}
            <a
              href="https://www.msmebooks.org"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-[#0A58CA] hover:bg-[#07419A] active:bg-[#053275] rounded-lg shadow-sm transition-all whitespace-nowrap"
            >
              <span>Get Started</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>

            {/* Mobile Hamburger Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white lg:hidden rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
              aria-label="Toggle Navigation Drawer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#070D1D] px-4 pt-3 pb-6 space-y-2 animate-in fade-in slide-in-from-top-2 duration-150">
          <div className="p-3 bg-slate-50 dark:bg-[#0F1B33] rounded-lg mb-3 flex items-center justify-between border border-slate-200 dark:border-slate-800">
            <div>
              <p className="text-xs font-semibold text-slate-900 dark:text-white">{workspace.companyName}</p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {workspace.plan} · {workspace.installedAppIds.length} apps installed
              </p>
            </div>
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenWorkspaceModal();
              }}
              className="px-2.5 py-1 text-xs font-medium text-[#0A58CA] dark:text-[#84CC16] bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-md"
            >
              Manage Apps
            </button>
          </div>

          {/* Mobile AI Advisor Button */}
          {onOpenAiAssistant && (
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenAiAssistant();
              }}
              className="w-full flex items-center justify-between p-3 bg-gradient-to-r from-blue-50 via-white to-blue-50 dark:from-[#0F1B33] dark:via-[#132345] dark:to-[#0F1B33] rounded-lg border border-blue-200 dark:border-slate-700 text-xs font-bold text-[#0A58CA] dark:text-[#84CC16]"
            >
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#0A58CA] dark:text-[#84CC16]" />
                <span>Ask AI Advisor (Needs, Budget & Location)</span>
              </div>
              <span>→</span>
            </button>
          )}

          {/* Mobile Connection Status Row */}
          <div className="flex items-center justify-between px-3 py-2 bg-slate-50 dark:bg-[#0F1B33] rounded-lg border border-slate-200 dark:border-slate-800 text-xs">
            <span className="font-semibold text-slate-700 dark:text-slate-200">Network Status</span>
            <ConnectionStatus isCompactMobile />
          </div>

          {/* Mobile Billing Cadence Row */}
          <div className="flex items-center justify-between px-3 py-2 bg-slate-50 dark:bg-[#0F1B33] rounded-lg border border-slate-200 dark:border-slate-800 text-xs">
            <span className="font-semibold text-slate-700 dark:text-slate-200">{t('billing.cadence')}</span>
            <BillingCycleSwitcher size="sm" variant="segmented" />
          </div>

          {/* Mobile Language & Currency Row */}
          <div className="grid grid-cols-2 gap-2">
            <div className="flex items-center justify-between px-3 py-2 bg-slate-50 dark:bg-[#0F1B33] rounded-lg border border-slate-200 dark:border-slate-800 text-xs">
              <span className="font-semibold text-slate-700 dark:text-slate-200">{t('lang.title')}</span>
              <LanguageSelector />
            </div>
            <div className="flex items-center justify-between px-3 py-2 bg-slate-50 dark:bg-[#0F1B33] rounded-lg border border-slate-200 dark:border-slate-800 text-xs">
              <span className="font-semibold text-slate-700 dark:text-slate-200">Currency</span>
              <GlobalCurrencySwitcher isCompact />
            </div>
          </div>

          {/* Mobile Theme Toggle Row */}
          <div className="flex items-center justify-between px-3 py-2 bg-slate-50 dark:bg-[#0F1B33] rounded-lg border border-slate-200 dark:border-slate-800 text-xs">
            <span className="font-semibold text-slate-700 dark:text-slate-200">Theme</span>
            <button
              onClick={onToggleTheme}
              className="flex items-center gap-1.5 px-2.5 py-1 bg-white dark:bg-slate-800 rounded-md border border-slate-200 dark:border-slate-700 font-medium"
            >
              {theme === 'dark' ? (
                <>
                  <Sun className="w-3.5 h-3.5 text-amber-400" />
                  <span>Light</span>
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5 text-slate-600" />
                  <span>Dark</span>
                </>
              )}
            </button>
          </div>

          {/* Mobile Recently Viewed Quick Strip */}
          {recentlyViewedApps.length > 0 && (
            <div className="p-3 bg-blue-50/50 dark:bg-[#0F1B33]/80 rounded-xl border border-blue-100 dark:border-slate-800 mb-2">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-bold text-[#0A58CA] dark:text-[#84CC16] flex items-center gap-1">
                  <Clock className="w-3 h-3" /> {t('nav.recentlyViewed')} ({recentlyViewedApps.length})
                </span>
                <button
                  onClick={onClearRecentlyViewed}
                  className="text-[10px] text-slate-400 hover:text-rose-600"
                >
                  {t('nav.clearAll')}
                </button>
              </div>
              <div className="flex gap-2 overflow-x-auto pb-1">
                {recentlyViewedApps.map((app) => (
                  <button
                    key={app.id}
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onSelectApp(app);
                    }}
                    className="p-2 bg-white dark:bg-[#132242] rounded-lg border border-slate-200 dark:border-slate-700 text-left shrink-0 w-36 hover:border-[#0A58CA]"
                  >
                    <p className="text-xs font-bold text-slate-900 dark:text-white truncate">{app.name}</p>
                    <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate">{formatAppPrice(app.pricing)}</p>
                  </button>
                ))}
              </div>
            </div>
          )}

          <button
            onClick={() => handleNavClick('top')}
            className="w-full text-left px-3 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg"
          >
            {t('nav.home')}
          </button>
          <button
            onClick={() => handleNavClick('browse-catalogue')}
            className="w-full text-left px-3 py-2 text-sm font-semibold text-[#0A58CA] dark:text-[#84CC16] bg-blue-50/60 dark:bg-blue-950/40 rounded-lg"
          >
            {t('nav.marketplace')}
          </button>
          <button
            onClick={() => handleNavClick('addons-section')}
            className="w-full text-left px-3 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg"
          >
            {t('nav.addons')}
          </button>
          <button
            onClick={() => handleNavClick('industry-solutions')}
            className="w-full text-left px-3 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg"
          >
            {t('nav.solutions')}
          </button>
          <button
            onClick={() => handleNavClick('integrations-section')}
            className="w-full text-left px-3 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg"
          >
            {t('nav.integrations')}
          </button>
          <button
            onClick={() => {
              setMobileMenuOpen(false);
              onOpenPartnerModal();
            }}
            className="w-full text-left px-3 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg"
          >
            {t('nav.partners')}
          </button>
          <button
            onClick={() => handleNavClick('faqs-section')}
            className="w-full text-left px-3 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg"
          >
            {t('nav.faqs')}
          </button>
          <a
            href="https://www.msmebooks.org/contact"
            target="_blank"
            rel="noreferrer"
            className="block px-3 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg"
          >
            {t('nav.contactUs')}
          </a>
        </div>
      )}
    </header>
  );
};
