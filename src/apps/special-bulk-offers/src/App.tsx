import React, { Suspense, lazy } from 'react';
import { LanguageProvider } from './context/LanguageContext';
import { MsmeBooksProvider, useMsmeBooks } from './context/MsmeBooksContext';
import { CountdownBanner } from './components/CountdownBanner';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { SpecialBulkOfferBanner } from './components/SpecialBulkOfferBanner';
import { DynamicModuleSelectorBar } from './components/DynamicModuleSelectorBar';
import { ConnectionStatusIndicator } from './components/ConnectionStatusIndicator';
import { ThemeToggle } from './components/ThemeToggle';
import { CompareDockBar } from './components/CompareDockBar';
import { RewardToastManager } from './components/RewardToastManager';
import { LazySection } from '../../../shell/LazySection';

// Below-the-fold heavy sections (marketplace, builder, calculators, charts, videos)
const RecommendedForYouSection = lazy(() => import('./components/RecommendedForYouSection').then((m) => ({ default: m.RecommendedForYouSection })));
const AddOnMarketplace = lazy(() => import('./components/AddOnMarketplace').then((m) => ({ default: m.AddOnMarketplace })));
const PackageBuilderSection = lazy(() => import('./components/PackageBuilderSection').then((m) => ({ default: m.PackageBuilderSection })));
const SavingsCalculatorSection = lazy(() => import('./components/SavingsCalculatorSection').then((m) => ({ default: m.SavingsCalculatorSection })));
const MultiBranchSection = lazy(() => import('./components/MultiBranchSection').then((m) => ({ default: m.MultiBranchSection })));
const AfricaGlobalPricingSection = lazy(() => import('./components/AfricaGlobalPricingSection').then((m) => ({ default: m.AfricaGlobalPricingSection })));
const VideoTestimonialsSection = lazy(() => import('./components/VideoTestimonialsSection').then((m) => ({ default: m.VideoTestimonialsSection })));
const CustomerSuccessStoriesSection = lazy(() => import('./components/CustomerSuccessStoriesSection').then((m) => ({ default: m.CustomerSuccessStoriesSection })));
const ReferBusinessSection = lazy(() => import('./components/ReferBusinessSection').then((m) => ({ default: m.ReferBusinessSection })));
const TrustFaqFooterSection = lazy(() => import('./components/TrustFaqFooterSection').then((m) => ({ default: m.TrustFaqFooterSection })));

// Heavy modals & widgets loaded on demand (keeps vendor-pdf & modal JS off initial load!)
const ModuleDetailModal = lazy(() => import('./components/ModuleDetailModal').then((m) => ({ default: m.ModuleDetailModal })));
const ModuleDemoSandbox = lazy(() => import('./components/ModuleDemoSandbox').then((m) => ({ default: m.ModuleDemoSandbox })));
const CheckoutModal = lazy(() => import('./components/CheckoutModal').then((m) => ({ default: m.CheckoutModal })));
const CustomQuoteModal = lazy(() => import('./components/CustomQuoteModal').then((m) => ({ default: m.CustomQuoteModal })));
const AdminPanelModal = lazy(() => import('./components/AdminPanelModal').then((m) => ({ default: m.AdminPanelModal })));
const BrochureModal = lazy(() => import('./components/BrochureModal').then((m) => ({ default: m.BrochureModal })));
const RequestDemoModal = lazy(() => import('./components/RequestDemoModal').then((m) => ({ default: m.RequestDemoModal })));
const OnboardingWizardModal = lazy(() => import('./components/OnboardingWizardModal').then((m) => ({ default: m.OnboardingWizardModal })));
const SubmitFeedbackModal = lazy(() => import('./components/SubmitFeedbackModal').then((m) => ({ default: m.SubmitFeedbackModal })));
const BillingHistoryModal = lazy(() => import('./components/BillingHistoryModal').then((m) => ({ default: m.BillingHistoryModal })));
const QuickStartWizardModal = lazy(() => import('./components/QuickStartWizardModal').then((m) => ({ default: m.QuickStartWizardModal })));
const SyncStatusDashboardModal = lazy(() => import('./components/SyncStatusDashboardModal').then((m) => ({ default: m.SyncStatusDashboardModal })));
const OnboardingTourOverlay = lazy(() => import('./components/OnboardingTourOverlay').then((m) => ({ default: m.OnboardingTourOverlay })));
const FavoriteModulesSidebar = lazy(() => import('./components/FavoriteModulesSidebar').then((m) => ({ default: m.FavoriteModulesSidebar })));
const ModuleCompareModal = lazy(() => import('./components/ModuleCompareModal').then((m) => ({ default: m.ModuleCompareModal })));
const ChatWithSalesWidget = lazy(() => import('./components/ChatWithSalesWidget').then((m) => ({ default: m.ChatWithSalesWidget })));

function ConditionalModals() {
  const ctx = useMsmeBooks();
  return (
    <Suspense fallback={null}>
      {ctx.inspectingModule && <ModuleDetailModal />}
      {ctx.sandboxModule && <ModuleDemoSandbox />}
      {ctx.isCheckoutOpen && <CheckoutModal />}
      {ctx.isQuoteModalOpen && <CustomQuoteModal />}
      {ctx.isAdminOpen && <AdminPanelModal />}
      {ctx.isBrochureOpen && <BrochureModal />}
      {ctx.isDemoModalOpen && <RequestDemoModal />}
      {ctx.isOnboardingOpen && <OnboardingWizardModal />}
      {ctx.isFeedbackOpen && <SubmitFeedbackModal />}
      {ctx.isBillingHistoryOpen && <BillingHistoryModal />}
      {ctx.isQuickStartOpen && <QuickStartWizardModal />}
      {ctx.isSyncDashboardOpen && <SyncStatusDashboardModal />}
      {ctx.isOnboardingTourActive && <OnboardingTourOverlay />}
      {ctx.isCompareModalOpen && <ModuleCompareModal />}
      <FavoriteModulesSidebar />
      <ChatWithSalesWidget />
    </Suspense>
  );
}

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

          {/* Above-the-Fold Hero & Offer Controls (Immediate Paint) */}
          <HeroSection />
          <SpecialBulkOfferBanner />
          <DynamicModuleSelectorBar />

          {/* Below-the-Fold Sections (Streamed smoothly as viewport approaches) */}
          <LazySection minHeight={360}>
            <RecommendedForYouSection />
          </LazySection>

          <LazySection id="marketplace" minHeight={720}>
            <AddOnMarketplace />
          </LazySection>

          <LazySection id="package-builder" minHeight={800}>
            <PackageBuilderSection />
          </LazySection>

          <LazySection minHeight={520}>
            <SavingsCalculatorSection />
          </LazySection>

          <LazySection minHeight={480}>
            <MultiBranchSection />
          </LazySection>

          <LazySection minHeight={480}>
            <AfricaGlobalPricingSection />
          </LazySection>

          <LazySection id="video-testimonials" minHeight={640}>
            <VideoTestimonialsSection />
          </LazySection>

          <LazySection minHeight={480}>
            <CustomerSuccessStoriesSection />
          </LazySection>

          <LazySection minHeight={400}>
            <ReferBusinessSection />
          </LazySection>

          <LazySection minHeight={480}>
            <TrustFaqFooterSection />
          </LazySection>

          {/* On-Demand Modals & Sidebars */}
          <ConditionalModals />

          {/* Lightweight Floating UI Controls */}
          <RewardToastManager />
          <CompareDockBar />
          <ThemeToggle variant="floating" />
        </div>
      </MsmeBooksProvider>
    </LanguageProvider>
  );
}
