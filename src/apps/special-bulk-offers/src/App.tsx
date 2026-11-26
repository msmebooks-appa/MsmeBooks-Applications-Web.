import React from 'react';
import { LanguageProvider } from './context/LanguageContext';
import { MsmeBooksProvider } from './context/MsmeBooksContext';
import { CountdownBanner } from './components/CountdownBanner';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { SpecialBulkOfferBanner } from './components/SpecialBulkOfferBanner';
import { DynamicModuleSelectorBar } from './components/DynamicModuleSelectorBar';
import { RecommendedForYouSection } from './components/RecommendedForYouSection';
import { AddOnMarketplace } from './components/AddOnMarketplace';
import { PackageBuilderSection } from './components/PackageBuilderSection';
import { SavingsCalculatorSection } from './components/SavingsCalculatorSection';
import { MultiBranchSection } from './components/MultiBranchSection';
import { AfricaGlobalPricingSection } from './components/AfricaGlobalPricingSection';
import { VideoTestimonialsSection } from './components/VideoTestimonialsSection';
import { CustomerSuccessStoriesSection } from './components/CustomerSuccessStoriesSection';
import { ReferBusinessSection } from './components/ReferBusinessSection';
import { TrustFaqFooterSection } from './components/TrustFaqFooterSection';
import { ModuleDetailModal } from './components/ModuleDetailModal';
import { ModuleDemoSandbox } from './components/ModuleDemoSandbox';
import { CheckoutModal } from './components/CheckoutModal';
import { CustomQuoteModal } from './components/CustomQuoteModal';
import { AdminPanelModal } from './components/AdminPanelModal';
import { BrochureModal } from './components/BrochureModal';
import { RequestDemoModal } from './components/RequestDemoModal';
import { OnboardingWizardModal } from './components/OnboardingWizardModal';
import { ChatWithSalesWidget } from './components/ChatWithSalesWidget';
import { RewardToastManager } from './components/RewardToastManager';
import { ModuleCompareModal } from './components/ModuleCompareModal';
import { CompareDockBar } from './components/CompareDockBar';
import { ThemeToggle } from './components/ThemeToggle';
import { ConnectionStatusIndicator } from './components/ConnectionStatusIndicator';
import { ScrollNavigationController } from './components/ScrollNavigationController';
import { SubmitFeedbackModal } from './components/SubmitFeedbackModal';
import { BillingHistoryModal } from './components/BillingHistoryModal';
import { QuickStartWizardModal } from './components/QuickStartWizardModal';
import { SyncStatusDashboardModal } from './components/SyncStatusDashboardModal';
import { OnboardingTourOverlay } from './components/OnboardingTourOverlay';
import { FavoriteModulesSidebar } from './components/FavoriteModulesSidebar';

export default function App() {
  return (
    <LanguageProvider>
      <MsmeBooksProvider>
        <div className="min-h-screen overflow-x-clip bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-sans antialiased selection:bg-lime-300 selection:text-slate-950 transition-colors duration-200">
        {/* Top Countdown Banner */}
        <CountdownBanner />

        {/* Global Navigation */}
        <Navbar />

        {/* Dynamic Offline Resilience Banner */}
        <ConnectionStatusIndicator variant="banner" />

        {/* Hero Section */}
        <HeroSection />

        {/* Bulk Offer Discount Structure Banner */}
        <SpecialBulkOfferBanner />

        {/* Sticky Dynamic Module Selector Bar */}
        <DynamicModuleSelectorBar />

        {/* Personalized Recommendations Based on Cart Categories */}
        <RecommendedForYouSection />

        {/* Full Module Marketplace */}
        <AddOnMarketplace />

        {/* Interactive Custom Package Builder */}
        <PackageBuilderSection />

        {/* ROI & Savings Calculator */}
        <SavingsCalculatorSection />

        {/* Multi-Entity / Multi-Branch Capabilities */}
        <MultiBranchSection />

        {/* Africa & Global Pricing with Gateways */}
        <AfricaGlobalPricingSection />

        {/* Owner Video Testimonials */}
        <VideoTestimonialsSection />

        {/* Customer Success Stories Carousel */}
        <CustomerSuccessStoriesSection />

        {/* Refer a Business Community Program */}
        <ReferBusinessSection />

        {/* Trust, Reliability, FAQs & Official Footer */}
        <TrustFaqFooterSection />

        {/* Dynamic Modals */}
        <ModuleDetailModal />
        <ModuleDemoSandbox />
        <CheckoutModal />
        <CustomQuoteModal />
        <AdminPanelModal />
        <BrochureModal />
        <RequestDemoModal />
        <OnboardingWizardModal />
        <SubmitFeedbackModal />
        <BillingHistoryModal />
        <QuickStartWizardModal />
        <SyncStatusDashboardModal />
        <OnboardingTourOverlay />
        <FavoriteModulesSidebar />

        {/* Floating Chat with Sales Widget */}
        <ChatWithSalesWidget />

        {/* Micro-Interaction & Celebration Reward Toast Manager */}
        <RewardToastManager />

        {/* Floating Module Comparison Dock Bar & Comparison Matrix Modal */}
        <CompareDockBar />
        <ModuleCompareModal />

        {/* Global Floating Quick Theme Switcher */}
        <ThemeToggle variant="floating" />

        {/* Floating Interactive Scroll Controller & In-Page Discovery Guide */}
        <ScrollNavigationController />
      </div>
      </MsmeBooksProvider>
    </LanguageProvider>
  );
}
