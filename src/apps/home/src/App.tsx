import React, { Suspense, lazy, useState, useEffect } from 'react';
import { ThemeProvider } from './context/ThemeContext';
import { LanguageProvider } from './context/LanguageContext';
import { CurrencyProvider, useCurrency } from './context/CurrencyContext';
import { NotificationProvider, useNotification } from './context/NotificationContext';
import { Navbar } from './components/Navbar';
import { OfflineGlobalBanner } from './components/ConnectionStatusIndicator';
import { Hero } from './components/Hero';
import { TrustBar } from './components/TrustBar';
import { openBookDemoModal } from '../../../shell/demoModalBus';
import { LazySection } from '../../../shell/LazySection';

// Below-the-fold sections & modals are code-split so Hero paints immediately
const Ecosystem = lazy(() => import('./components/Ecosystem').then((m) => ({ default: m.Ecosystem })));
const HeroVideo = lazy(() => import('./components/HeroVideo').then((m) => ({ default: m.HeroVideo })));
const FeatureShowcase = lazy(() => import('./components/FeatureShowcase').then((m) => ({ default: m.FeatureShowcase })));
const AfricanStorytelling = lazy(() => import('./components/AfricanStorytelling').then((m) => ({ default: m.AfricanStorytelling })));
const Industries = lazy(() => import('./components/Industries').then((m) => ({ default: m.Industries })));
const MultiBranch = lazy(() => import('./components/MultiBranch').then((m) => ({ default: m.MultiBranch })));
const EcommerceSection = lazy(() => import('./components/EcommerceSection').then((m) => ({ default: m.EcommerceSection })));
const AiAssistant = lazy(() => import('./components/AiAssistant').then((m) => ({ default: m.AiAssistant })));
const BusinessIntelligence = lazy(() => import('./components/BusinessIntelligence').then((m) => ({ default: m.BusinessIntelligence })));
const MobileExperience = lazy(() => import('./components/MobileExperience').then((m) => ({ default: m.MobileExperience })));
const VideoStorySection = lazy(() => import('./components/VideoStorySection').then((m) => ({ default: m.VideoStorySection })));
const Testimonials = lazy(() => import('./components/Testimonials').then((m) => ({ default: m.Testimonials })));
const SecuritySection = lazy(() => import('./components/SecuritySection').then((m) => ({ default: m.SecuritySection })));
const IntegrationsSection = lazy(() => import('./components/IntegrationsSection').then((m) => ({ default: m.IntegrationsSection })));
const FinalCta = lazy(() => import('./components/FinalCta').then((m) => ({ default: m.FinalCta })));
const Footer = lazy(() => import('./components/Footer').then((m) => ({ default: m.Footer })));
const Modals = lazy(() => import('./components/Modals').then((m) => ({ default: m.Modals })));
const LiveChatWidget = lazy(() => import('./components/LiveChatWidget').then((m) => ({ default: m.LiveChatWidget })));
const UserProfileModal = lazy(() => import('./components/UserProfileModal').then((m) => ({ default: m.UserProfileModal })));

function AppContent() {
  const { currentCurrency, setCurrency } = useCurrency();
  const { isProfileOpen, closeProfile, profileInitialTab } = useNotification();
  const [isStartFreeOpen, setIsStartFreeOpen] = useState(false);
  const [isBookDemoOpen, setIsBookDemoOpen] = useState(false);
  const [isVideoOpen, setIsVideoOpen] = useState(false);

  const navigateTo = (path: string) => {
    window.history.pushState({}, '', path);
    window.dispatchEvent(new PopStateEvent('popstate'));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenStartFree = () => {
    navigateTo('/get-started?screen=signup-personal');
  };

  const handleOpenExploreDemo = () => {
    navigateTo('/get-started?screen=select-company');
  };

  const handleOpenBookDemo = () => {
    openBookDemoModal({ source: 'home' });
  };

  const handleOpenSignIn = () => {
    navigateTo('/get-started?screen=signin');
  };

  // Close modals on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsStartFreeOpen(false);
        setIsBookDemoOpen(false);
        setIsVideoOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <div className="min-h-screen bg-white dark:bg-[#090E1A] text-slate-900 dark:text-slate-100 selection:bg-[#B7F000] selection:text-slate-950 font-sans antialiased transition-colors duration-200">
      {/* 1. Navbar with Theme Toggle, Language & Global Currency Selector */}
      <Navbar
        currentCurrency={currentCurrency}
        onSelectCurrency={setCurrency}
        onOpenStartFree={handleOpenStartFree}
        onOpenBookDemo={handleOpenBookDemo}
        onOpenSignIn={handleOpenSignIn}
      />

      {/* Floating Offline Notification Banner */}
      <OfflineGlobalBanner />

      {/* Main Page Sections */}
      <main id="main-content">
        {/* 2. Hero Section (Immediate Paint) */}
        <Hero
          currentCurrency={currentCurrency}
          onOpenStartFree={handleOpenStartFree}
          onOpenBookDemo={handleOpenExploreDemo}
          onOpenVideo={() => setIsVideoOpen(true)}
        />

        {/* 3. Trust Bar & Pan-African Metrics (Immediate Paint) */}
        <TrustBar />

        {/* 4–18. Deferred Below-the-Fold Sections */}
        <LazySection id="ecosystem-wrap" minHeight={640}>
          <Ecosystem
            currentCurrency={currentCurrency}
            onOpenStartFree={handleOpenStartFree}
            onOpenBookDemo={handleOpenStartFree}
          />
        </LazySection>

        <LazySection minHeight={480}>
          <HeroVideo
            onOpenStartFree={handleOpenStartFree}
            onOpenBookDemo={handleOpenStartFree}
          />
        </LazySection>

        <LazySection minHeight={520}>
          <FeatureShowcase
            currentCurrency={currentCurrency}
            onOpenStartFree={handleOpenStartFree}
            onOpenBookDemo={handleOpenStartFree}
          />
        </LazySection>

        <LazySection minHeight={520}>
          <AfricanStorytelling />
        </LazySection>

        <LazySection minHeight={520}>
          <Industries
            onOpenStartFree={handleOpenStartFree}
            onOpenBookDemo={handleOpenStartFree}
          />
        </LazySection>

        <LazySection minHeight={480}>
          <MultiBranch
            currentCurrency={currentCurrency}
            onOpenStartFree={handleOpenStartFree}
          />
        </LazySection>

        <LazySection minHeight={480}>
          <EcommerceSection
            currentCurrency={currentCurrency}
            onOpenStartFree={handleOpenStartFree}
          />
        </LazySection>

        <LazySection minHeight={480}>
          <AiAssistant onOpenStartFree={handleOpenStartFree} />
        </LazySection>

        <LazySection minHeight={560}>
          <BusinessIntelligence
            currentCurrency={currentCurrency}
            onOpenStartFree={handleOpenStartFree}
            onOpenBookDemo={handleOpenStartFree}
          />
        </LazySection>

        <LazySection minHeight={460}>
          <MobileExperience onOpenStartFree={handleOpenStartFree} />
        </LazySection>

        <LazySection minHeight={460}>
          <VideoStorySection
            onOpenVideo={() => setIsVideoOpen(true)}
            onOpenStartFree={handleOpenStartFree}
          />
        </LazySection>

        <LazySection minHeight={420}>
          <Testimonials />
        </LazySection>

        <LazySection minHeight={420}>
          <SecuritySection />
        </LazySection>

        <LazySection minHeight={380}>
          <IntegrationsSection />
        </LazySection>

        <LazySection minHeight={340}>
          <FinalCta
            onOpenStartFree={handleOpenStartFree}
            onOpenBookDemo={handleOpenStartFree}
          />
        </LazySection>
      </main>

      {/* 21. Pan-African Global Footer */}
      <LazySection minHeight={320}>
        <Footer
          currentCurrency={currentCurrency}
          onSelectCurrency={setCurrency}
        />
      </LazySection>

      {/* Modal Overlays (Only mounted when opened) */}
      {(isStartFreeOpen || isBookDemoOpen || isVideoOpen) && (
        <Suspense fallback={null}>
          <Modals
            isStartFreeOpen={isStartFreeOpen}
            isBookDemoOpen={isBookDemoOpen}
            isVideoOpen={isVideoOpen}
            onCloseStartFree={() => setIsStartFreeOpen(false)}
            onCloseBookDemo={() => setIsBookDemoOpen(false)}
            onCloseVideo={() => setIsVideoOpen(false)}
          />
        </Suspense>
      )}

      {/* Floating Live Chat & Help Desk Widget */}
      <Suspense fallback={null}>
        <LiveChatWidget />
      </Suspense>


      {/* User Profile & Alert Notification Settings Modal (Only mounted when opened) */}
      {isProfileOpen && (
        <Suspense fallback={null}>
          <UserProfileModal
            isOpen={isProfileOpen}
            onClose={closeProfile}
            initialTab={profileInitialTab}
          />
        </Suspense>
      )}
    </div>
  );
}

export function App() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <CurrencyProvider>
          <NotificationProvider>
            <AppContent />
          </NotificationProvider>
        </CurrencyProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
}

export default App;
