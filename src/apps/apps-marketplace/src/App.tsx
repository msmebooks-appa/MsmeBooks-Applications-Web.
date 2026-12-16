/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { MARKETPLACE_APPS, CATEGORIES, INDUSTRY_SOLUTIONS, INITIAL_APP_REVIEWS } from './data/marketplaceData';
import { MarketplaceApp, WorkspaceProfile, PartnerFormSubmission, AppReview } from './types/marketplace';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { SearchAndDiscovery } from './components/SearchAndDiscovery';
import { CategoryNavigation } from './components/CategoryNavigation';
import { MarketplaceCatalogue } from './components/MarketplaceCatalogue';
import { AddonsSection } from './components/AddonsSection';
import { IndustrySolutionsSection } from './components/IndustrySolutionsSection';
import { IntegrationsSection } from './components/IntegrationsSection';
import { AiToolsSection } from './components/AiToolsSection';
import { HowItWorksSection } from './components/HowItWorksSection';
import { TrustAndQualitySection } from './components/TrustAndQualitySection';
import { BenefitsSection } from './components/BenefitsSection';
import { PartnerDeveloperSection } from './components/PartnerDeveloperSection';
import { FaqSection } from './components/FaqSection';
import { FinalConversionSection } from './components/FinalConversionSection';
import { Footer } from './components/Footer';
import { AppDetailModal } from './components/AppDetailModal';
import { PartnerApplicationModal } from './components/PartnerApplicationModal';
import { PartnerOnboardingModal } from '../../partner-reseller-portal/src/components/PartnerOnboardingModal';
import { INITIAL_CATEGORY_GROUPS } from '../../partner-reseller-portal/src/data/categoriesData';
import type { SignedAgreementRecord } from '../../partner-reseller-portal/src/types/partner';
import { WorkspaceDrawer } from './components/WorkspaceDrawer';
import { NotificationToast, ToastMessage } from './components/NotificationToast';
import { LiveChatWidget } from './components/LiveChatWidget';
import { MarketplaceAiAssistant } from './components/MarketplaceAiAssistant';
import { NotifyMeModal } from './components/NotifyMeModal';
import { PaymentGatewayModal } from './components/PaymentGatewayModal';
import { useCurrency } from './context/CurrencyContext';
import { useGlobalThemeSync } from '../../../shell/useGlobalThemeSync';

export default function App() {
  const { currency, currencyInfo } = useCurrency();
  // Theme State (light vs dark mode)
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    try {
      const saved = localStorage.getItem('msmebooks_theme');
      if (saved === 'dark' || saved === 'light') return saved;
      if (window.matchMedia('(prefers-color-scheme: dark)').matches) return 'dark';
    } catch {}
    return 'light';
  });
  useGlobalThemeSync((t) => setTheme(t));

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem('msmebooks_theme', theme);
    } catch {}
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  // Search & Filtering State
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  // Modal & Drawer States
  const [selectedAppModal, setSelectedAppModal] = useState<MarketplaceApp | null>(null);
  const [isPartnerModalOpen, setIsPartnerModalOpen] = useState(false);
  const [isPartnerOnboardingOpen, setIsPartnerOnboardingOpen] = useState(false);
  const [isWorkspaceDrawerOpen, setIsWorkspaceDrawerOpen] = useState(false);
  const [isAiAssistantOpen, setIsAiAssistantOpen] = useState(false);
  const [notifyModalApp, setNotifyModalApp] = useState<MarketplaceApp | null>(null);
  const [isCheckoutModalOpen, setIsCheckoutModalOpen] = useState(false);

  // Shopping Cart State (persisted in localStorage)
  const [cartAppIds, setCartAppIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('msmebooks_cart_apps');
      if (saved !== null) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {}
    return ['firs-nrs-einvoicing', 'barcode-batch-expiry'];
  });

  useEffect(() => {
    try {
      localStorage.setItem('msmebooks_cart_apps', JSON.stringify(cartAppIds));
    } catch {}
  }, [cartAppIds]);

  // Coming Soon Waitlist Signups (persisted in localStorage)
  const [notifiedApps, setNotifiedApps] = useState<Record<string, string>>(() => {
    try {
      const saved = localStorage.getItem('msmebooks_notified_apps');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === 'object') return parsed;
      }
    } catch {}
    return {};
  });

  const notifiedAppIds = useMemo(() => Object.keys(notifiedApps), [notifiedApps]);

  // Recently Viewed Apps Tracking (Last 5 apps inspected, persisted in localStorage)
  const [recentlyViewedIds, setRecentlyViewedIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('msmebooks_recently_viewed');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed.slice(0, 5);
      }
    } catch {}
    // Initial default inspected apps for quick user exploration
    return ['paystack-payments', 'whatsapp-business-connector', 'ai-business-analyst'];
  });

  const recentlyViewedApps = useMemo(() => {
    return recentlyViewedIds
      .map((id) => MARKETPLACE_APPS.find((app) => app.id === id))
      .filter((app): app is MarketplaceApp => app !== undefined);
  }, [recentlyViewedIds]);

  // Track app inspection
  const handleOpenAppDetails = (app: MarketplaceApp) => {
    setSelectedAppModal(app);
    setRecentlyViewedIds((prev) => {
      const next = [app.id, ...prev.filter((id) => id !== app.id)].slice(0, 5);
      try {
        localStorage.setItem('msmebooks_recently_viewed', JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const handleClearRecentlyViewed = () => {
    setRecentlyViewedIds([]);
    try {
      localStorage.removeItem('msmebooks_recently_viewed');
    } catch {}
    addToast('info', 'History Cleared', 'Recently viewed marketplace apps cleared.');
  };

  // Simulated User Workspace Profile
  const [workspace, setWorkspace] = useState<WorkspaceProfile>({
    companyName: 'Adanma Foods & Supermarkets Ltd',
    plan: 'Growth',
    currency: currency,
    installedAppIds: [
      'paystack-payments',
      'whatsapp-business-connector',
      'multi-warehouse-operations',
      'ai-business-analyst',
    ],
    activeBranch: 'Lagos Ikeja Main Depot',
    industry: 'Retail and Supermarkets',
    industryTags: ['Retail and Supermarkets', 'Wholesale and Distribution', 'Point of Sale (POS)'],
  });

  // Sync workspace currency when global currency is changed
  useEffect(() => {
    setWorkspace((prev) => {
      if (prev.currency === currency) return prev;
      return { ...prev, currency };
    });
  }, [currency]);

  // App Reviews State (persisted in localStorage)
  const [reviews, setReviews] = useState<AppReview[]>(() => {
    try {
      const saved = localStorage.getItem('msmebooks_app_reviews');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {}
    return INITIAL_APP_REVIEWS;
  });

  const handleAddReview = (newReviewData: Omit<AppReview, 'id' | 'createdAt' | 'helpfulCount'>) => {
    const newReview: AppReview = {
      ...newReviewData,
      id: `rev-${Date.now()}`,
      createdAt: new Date().toISOString().split('T')[0],
      helpfulCount: 0,
    };

    setReviews((prev) => {
      const updated = [newReview, ...prev];
      try {
        localStorage.setItem('msmebooks_app_reviews', JSON.stringify(updated));
      } catch {}
      return updated;
    });

    addToast(
      'success',
      'Review Published',
      `Your verified rating (${newReview.rating}★) and review have been added.`
    );
  };

  const handleHelpfulVote = (reviewId: string) => {
    setReviews((prev) => {
      const updated = prev.map((r) =>
        r.id === reviewId ? { ...r, helpfulCount: r.helpfulCount + 1 } : r
      );
      try {
        localStorage.setItem('msmebooks_app_reviews', JSON.stringify(updated));
      } catch {}
      return updated;
    });
  };

  // Toast Notifications
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const addToast = (type: 'success' | 'info', title: string, message: string) => {
    const id = `${Date.now()}-${Math.random()}`;
    setToasts((prev) => [...prev, { id, type, title, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  };

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Keyboard shortcut Cmd+K for Search
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        const searchInput = document.querySelector('input[placeholder*="Search apps"]') as HTMLInputElement;
        if (searchInput) {
          searchInput.focus();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Filtered Apps for Search result count
  const searchResultsCount = useMemo(() => {
    if (!searchQuery.trim()) return MARKETPLACE_APPS.length;
    const q = searchQuery.toLowerCase();
    return MARKETPLACE_APPS.filter(
      (a) =>
        a.name.toLowerCase().includes(q) ||
        a.category.toLowerCase().includes(q) ||
        a.tagline.toLowerCase().includes(q) ||
        a.industryTags.some((t) => t.toLowerCase().includes(q)) ||
        a.developer.name.toLowerCase().includes(q)
    ).length;
  }, [searchQuery]);

  // Specific groups
  const addonsList = useMemo(() => {
    return MARKETPLACE_APPS.filter((a) => a.productType === 'addon');
  }, []);

  const integrationsList = useMemo(() => {
    return MARKETPLACE_APPS.filter((a) => a.productType === 'integration');
  }, []);

  const aiToolsList = useMemo(() => {
    return MARKETPLACE_APPS.filter((a) => a.productType === 'ai_tool');
  }, []);

  const installedAppsList = useMemo(() => {
    return MARKETPLACE_APPS.filter((a) => workspace.installedAppIds.includes(a.id));
  }, [workspace.installedAppIds]);

  const cartApps = useMemo(() => {
    return cartAppIds
      .filter((id) => !workspace.installedAppIds.includes(id))
      .map((id) => MARKETPLACE_APPS.find((a) => a.id === id))
      .filter((app): app is MarketplaceApp => app !== undefined);
  }, [cartAppIds, workspace.installedAppIds]);

  // Actions
  const handleToggleInstall = (app: MarketplaceApp) => {
    const isCurrentlyInstalled = workspace.installedAppIds.includes(app.id);

    if (isCurrentlyInstalled) {
      setWorkspace((prev) => ({
        ...prev,
        installedAppIds: prev.installedAppIds.filter((id) => id !== app.id),
      }));
      addToast(
        'info',
        'Integration Disconnected',
        `${app.name} has been disconnected from ${workspace.companyName}. API access revoked.`
      );
    } else {
      setWorkspace((prev) => ({
        ...prev,
        installedAppIds: [...prev.installedAppIds, app.id],
      }));
      setCartAppIds((prev) => prev.filter((id) => id !== app.id));
      addToast(
        'success',
        'Connected Successfully',
        `${app.name} is now connected to your MsmeBooks workspace. Data sync initiated.`
      );
    }
  };

  const handleBulkInstall = (appsToInstall: MarketplaceApp[]) => {
    const newIds = appsToInstall
      .map((a) => a.id)
      .filter((id) => !workspace.installedAppIds.includes(id));

    if (newIds.length === 0) return;

    setWorkspace((prev) => ({
      ...prev,
      installedAppIds: [...prev.installedAppIds, ...newIds],
    }));
    setCartAppIds((prev) => prev.filter((id) => !newIds.includes(id)));

    const appNames = appsToInstall.map((a) => a.name).slice(0, 3).join(', ');
    const overflow = appsToInstall.length > 3 ? ` +${appsToInstall.length - 3} more` : '';
    addToast(
      'success',
      `Connected ${newIds.length} App${newIds.length > 1 ? 's' : ''}`,
      `${appNames}${overflow} connected to ${workspace.companyName}. Sync initiated.`
    );
  };

  const handleToggleCart = (app: MarketplaceApp) => {
    if (workspace.installedAppIds.includes(app.id)) return;
    const exists = cartAppIds.includes(app.id);
    if (exists) {
      setCartAppIds((prev) => prev.filter((id) => id !== app.id));
      addToast('info', 'Removed from Cart', `${app.name} was removed from your checkout cart.`);
    } else {
      setCartAppIds((prev) => [...prev, app.id]);
      addToast('success', 'Added to Cart', `${app.name} added to your regional checkout cart.`);
    }
  };

  const handleRemoveFromCart = (appId: string) => {
    const app = MARKETPLACE_APPS.find((a) => a.id === appId);
    setCartAppIds((prev) => prev.filter((id) => id !== appId));
    if (app) {
      addToast('info', 'Selection Deleted', `${app.name} was removed from checkout.`);
    }
  };

  const handleClearCart = () => {
    setCartAppIds([]);
    addToast('info', 'Cart Cleared', 'All selections have been removed from your cart.');
  };

  const handleBulkAddToCart = (appsToAdd: MarketplaceApp[]) => {
    const eligibleIds = appsToAdd
      .filter((a) => !workspace.installedAppIds.includes(a.id) && a.availabilityStatus !== 'coming_soon' && a.availabilityStatus !== 'in_development')
      .map((a) => a.id);
    if (eligibleIds.length === 0) return;
    setCartAppIds((prev) => Array.from(new Set([...prev, ...eligibleIds])));
    setIsCheckoutModalOpen(true);
    addToast(
      'success',
      'Added to Checkout Cart',
      `${eligibleIds.length} app${eligibleIds.length > 1 ? 's' : ''} added. Choose your payment region to complete checkout.`
    );
  };

  const handlePaymentComplete = (
    paidApps: MarketplaceApp[],
    summary: { reference: string; regionName: string; gatewayName: string; totalFormatted: string }
  ) => {
    const paidIds = paidApps.map((a) => a.id);
    setWorkspace((prev) => ({
      ...prev,
      installedAppIds: Array.from(new Set([...prev.installedAppIds, ...paidIds])),
    }));
    setCartAppIds((prev) => prev.filter((id) => !paidIds.includes(id)));
    addToast(
      'success',
      `Payment Verified (${summary.reference})`,
      `${paidApps.length} app${paidApps.length > 1 ? 's' : ''} activated via ${summary.gatewayName} (${summary.regionName}) · ${summary.totalFormatted}.`
    );
  };

  const handleNotifySuccess = (app: MarketplaceApp, email: string) => {
    setNotifiedApps((prev) => {
      const next = { ...prev, [app.id]: email };
      try {
        localStorage.setItem('msmebooks_notified_apps', JSON.stringify(next));
      } catch {}
      return next;
    });
    addToast(
      'success',
      'Launch Alert Activated',
      `We will email ${email} as soon as ${app.name} launches.`
    );
  };

  const handleSelectIndustry = (industryTitle: string) => {
    setSearchQuery(industryTitle);
    const browseElem = document.getElementById('browse-catalogue');
    if (browseElem) {
      browseElem.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handlePartnerSubmitSuccess = (submission: PartnerFormSubmission) => {
    addToast(
      'success',
      'Partner Application Submitted',
      `Application for "${submission.productName}" received. Our developer team will review it within 48 hours.`
    );
  };

  const handlePartnerOnboardingCompleted = (record: SignedAgreementRecord) => {
    addToast(
      'success',
      `Partner Agreement Executed (${record.applicationId})`,
      `${record.businessName} is now registered under ${record.primaryCategory} (${record.assignedTier} Tier).`
    );
  };

  const handleNavigateSection = (sectionId: string) => {
    if (sectionId === 'top') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const elem = document.getElementById(sectionId);
    if (elem) {
      elem.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleSearchFocus = () => {
    const searchInput = document.querySelector('input[placeholder*="Search apps"]') as HTMLInputElement;
    if (searchInput) {
      searchInput.scrollIntoView({ behavior: 'smooth', block: 'center' });
      searchInput.focus();
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-[#070D1D] text-slate-900 dark:text-slate-100 transition-colors duration-200 selection:bg-[#84CC16]/30 selection:text-[#0A58CA]">
      {/* Sticky Top Navigation with Theme Toggle and Recently Viewed menu */}
      <Header
        onOpenSearch={handleSearchFocus}
        onOpenPartnerModal={() => setIsPartnerModalOpen(true)}
        onOpenWorkspaceModal={() => setIsWorkspaceDrawerOpen(true)}
        onNavigateSection={handleNavigateSection}
        workspace={workspace}
        recentlyViewedApps={recentlyViewedApps}
        onSelectApp={handleOpenAppDetails}
        onClearRecentlyViewed={handleClearRecentlyViewed}
        theme={theme}
        onToggleTheme={toggleTheme}
        onOpenAiAssistant={() => setIsAiAssistantOpen(true)}
        cartCount={cartApps.length}
        onOpenCart={() => setIsCheckoutModalOpen(true)}
      />

      <main className="flex-1">
        {/* Hero Section with Official Copy & Interactive Mockup */}
        <HeroSection
          onExploreClick={() => handleNavigateSection('browse-catalogue')}
          onPartnerClick={() => setIsPartnerOnboardingOpen(true)}
          onSignInClick={() => setIsWorkspaceDrawerOpen(true)}
        />

        {/* Prominent Search & Discovery Section */}
        <SearchAndDiscovery
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onSelectSuggestion={(term) => {
            setSearchQuery(term);
            handleNavigateSection('browse-catalogue');
          }}
          onSelectCategory={(catName) => {
            setSelectedCategory(catName);
            handleNavigateSection('browse-catalogue');
          }}
          apps={MARKETPLACE_APPS}
          activeCategory={selectedCategory}
          resultsCount={searchResultsCount}
          onOpenAiAssistant={() => setIsAiAssistantOpen(true)}
        />

        {/* Category Navigation Bar (22 Categories) */}
        <CategoryNavigation
          selectedCategory={selectedCategory}
          onSelectCategory={(catName) => {
            setSelectedCategory(catName);
            handleNavigateSection('browse-catalogue');
          }}
        />

        {/* Featured Catalogue with Multi-Filter & Recently Viewed Sidebar */}
        <MarketplaceCatalogue
          apps={MARKETPLACE_APPS}
          installedAppIds={workspace.installedAppIds}
          workspace={workspace}
          searchQuery={searchQuery}
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
          onViewDetails={handleOpenAppDetails}
          onToggleInstall={handleToggleInstall}
          onBulkInstall={handleBulkInstall}
          notifiedAppIds={notifiedAppIds}
          onNotifyMe={(app) => setNotifyModalApp(app)}
          recentlyViewedApps={recentlyViewedApps}
          onClearRecentlyViewed={handleClearRecentlyViewed}
          cartAppIds={cartAppIds}
          onToggleCart={handleToggleCart}
          onBulkAddToCart={handleBulkAddToCart}
        />

        {/* Modular Add-ons & Modules (MsmeBooks Apps. Architecture) */}
        <AddonsSection
          addons={addonsList}
          installedAppIds={workspace.installedAppIds}
          onViewDetails={handleOpenAppDetails}
          onToggleInstall={handleToggleInstall}
        />

        {/* Industry Solutions (Retail, Restaurant, Hotel PMS, etc.) */}
        <IndustrySolutionsSection onSelectIndustry={handleSelectIndustry} />

        {/* Third-Party Integrations (Paystack, Flutterwave, Stripe, WhatsApp, etc.) */}
        <IntegrationsSection
          integrations={integrationsList}
          installedAppIds={workspace.installedAppIds}
          onViewDetails={handleOpenAppDetails}
          onToggleInstall={handleToggleInstall}
        />

        {/* AI-Powered Business Tools */}
        <AiToolsSection
          aiApps={aiToolsList}
          onViewDetails={handleOpenAppDetails}
        />

        {/* How It Works 3-Step Process */}
        <HowItWorksSection onExploreClick={() => handleNavigateSection('browse-catalogue')} />

        {/* Trust, Security & Code Quality Standards */}
        <TrustAndQualitySection />

        {/* Operational Outcomes / Business Benefits */}
        <BenefitsSection />

        {/* Partner & Developer Recruitment with API Webhook Preview */}
        <PartnerDeveloperSection
          onOpenPartnerOnboardingModal={() => setIsPartnerOnboardingOpen(true)}
          onOpenAppSubmitModal={() => setIsPartnerModalOpen(true)}
        />

        {/* Comprehensive 15-Question FAQ Accordion */}
        <FaqSection />

        {/* Final Conversion Section */}
        <FinalConversionSection
          onExploreClick={() => handleNavigateSection('browse-catalogue')}
          onPartnerClick={() => setIsPartnerOnboardingOpen(true)}
        />
      </main>

      {/* 5-Column Official Footer */}
      <Footer
        onNavigateSection={handleNavigateSection}
        onOpenPartnerModal={() => setIsPartnerOnboardingOpen(true)}
        onOpenPartnerOnboardingModal={() => setIsPartnerOnboardingOpen(true)}
      />

      {/* App Detail Modal */}
      {selectedAppModal && (
        <AppDetailModal
          app={selectedAppModal}
          isInstalled={workspace.installedAppIds.includes(selectedAppModal.id)}
          onClose={() => setSelectedAppModal(null)}
          onToggleInstall={handleToggleInstall}
          workspace={workspace}
          allApps={MARKETPLACE_APPS}
          onSwitchApp={(app) => handleOpenAppDetails(app)}
          onQuickInstallApp={(reqApp) => {
            if (!workspace.installedAppIds.includes(reqApp.id)) {
              handleToggleInstall(reqApp);
            }
          }}
          onUpgradePlan={(plan) => {
            setWorkspace((prev) => ({ ...prev, plan }));
            addToast('success', 'Workspace Plan Updated', `Workspace switched to ${plan} Plan.`);
          }}
          reviews={reviews}
          onAddReview={handleAddReview}
          onHelpfulVote={handleHelpfulVote}
          isNotified={notifiedAppIds.includes(selectedAppModal.id)}
          onNotifyMe={(app) => setNotifyModalApp(app)}
          isInCart={cartAppIds.includes(selectedAppModal.id)}
          onToggleCart={handleToggleCart}
        />
      )}

      {/* Coming Soon Launch Alert Modal */}
      <NotifyMeModal
        isOpen={Boolean(notifyModalApp)}
        app={notifyModalApp}
        onClose={() => setNotifyModalApp(null)}
        onSuccess={handleNotifySuccess}
        initialEmail={notifyModalApp && notifiedApps[notifyModalApp.id] ? notifiedApps[notifyModalApp.id] : 'francis.erikefe@gmail.com'}
        isAlreadyNotified={Boolean(notifyModalApp && notifiedAppIds.includes(notifyModalApp.id))}
      />

      {/* Partner Application Form Modal (Submit an App or Integration) */}
      {isPartnerModalOpen && (
        <PartnerApplicationModal
          onClose={() => setIsPartnerModalOpen(false)}
          onSubmitSuccess={handlePartnerSubmitSuccess}
        />
      )}

      {/* 7-Step Partner Programme Onboarding & Electronic Execution Modal */}
      {isPartnerOnboardingOpen && (
        <PartnerOnboardingModal
          isOpen={true}
          onClose={() => setIsPartnerOnboardingOpen(false)}
          categoryGroups={INITIAL_CATEGORY_GROUPS}
          prefilledCategory="Professional Accountants"
          prefilledGroupTitle="Accounting & Financial Professionals"
          onApplicationCompleted={handlePartnerOnboardingCompleted}
        />
      )}

      {/* Connected Workspace Drawer */}
      <WorkspaceDrawer
        isOpen={isWorkspaceDrawerOpen}
        onClose={() => setIsWorkspaceDrawerOpen(false)}
        workspace={workspace}
        installedApps={installedAppsList}
        onDisconnectApp={handleToggleInstall}
        onChangePlan={(plan) => {
          setWorkspace((prev) => ({ ...prev, plan }));
          addToast('info', 'Workspace Plan Updated', `Workspace switched to ${plan} Plan.`);
        }}
        onChangeIndustry={(industry) => {
          setWorkspace((prev) => ({
            ...prev,
            industry,
            industryTags: [industry],
          }));
          addToast('info', 'Industry Profile Updated', `Recommendations calibrated for ${industry}.`);
        }}
        cartCount={cartApps.length}
        onOpenCart={() => {
          setIsWorkspaceDrawerOpen(false);
          setIsCheckoutModalOpen(true);
        }}
      />

      {/* Multi-Region Cart & VAT-Exclusive Payment Gateway Modal */}
      <PaymentGatewayModal
        isOpen={isCheckoutModalOpen}
        onClose={() => setIsCheckoutModalOpen(false)}
        cartApps={cartApps}
        workspace={workspace}
        onRemoveFromCart={handleRemoveFromCart}
        onClearCart={handleClearCart}
        onPaymentComplete={handlePaymentComplete}
        onBrowseCatalogue={() => handleNavigateSection('browse-catalogue')}
      />

      {/* Floating Live Chat Support Desk (Left) */}

      <LiveChatWidget workspace={workspace} />

      {/* Floating AI Chat Assistant (Right) - Business Needs, Budget & Location */}
      <MarketplaceAiAssistant
        allApps={MARKETPLACE_APPS}
        installedAppIds={workspace.installedAppIds}
        workspace={workspace}
        onViewDetails={handleOpenAppDetails}
        onToggleInstall={handleToggleInstall}
        isOpenExternal={isAiAssistantOpen}
        onCloseExternal={() => setIsAiAssistantOpen(false)}
      />

      {/* Notification Toasts */}
      <NotificationToast toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
