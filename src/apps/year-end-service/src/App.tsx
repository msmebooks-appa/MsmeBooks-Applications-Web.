import React, { useState, useEffect, Suspense, lazy } from 'react';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { TrustBar } from './components/TrustBar';
import { INITIAL_CATEGORY_GROUPS } from '../../partner-reseller-portal/src/data/categoriesData';
import { openBookDemoModal } from '../../../shell/demoModalBus';
import { ScrollFadeSection } from './components/ScrollFadeSection';
import { LazySection } from '../../../shell/LazySection';

// Below-the-fold sections (deferred until viewport approaches)
const ProblemSection = lazy(() => import('./components/ProblemSection').then((m) => ({ default: m.ProblemSection })));
const SolutionPillars = lazy(() => import('./components/SolutionPillars').then((m) => ({ default: m.SolutionPillars })));
const AccountantCollaboration = lazy(() => import('./components/AccountantCollaboration').then((m) => ({ default: m.AccountantCollaboration })));
const VideoSection = lazy(() => import('./components/VideoSection').then((m) => ({ default: m.VideoSection })));
const ProductDashboardShowcase = lazy(() => import('./components/ProductDashboardShowcase').then((m) => ({ default: m.ProductDashboardShowcase })));
const HowItWorks = lazy(() => import('./components/HowItWorks').then((m) => ({ default: m.HowItWorks })));
const FeaturesGrid = lazy(() => import('./components/FeaturesGrid').then((m) => ({ default: m.FeaturesGrid })));
const AfricanMsmeFocus = lazy(() => import('./components/AfricanMsmeFocus').then((m) => ({ default: m.AfricanMsmeFocus })));
const ImpactDashboard = lazy(() => import('./components/ImpactDashboard').then((m) => ({ default: m.ImpactDashboard })));
const FinancialHealthScore = lazy(() => import('./components/FinancialHealthScore').then((m) => ({ default: m.FinancialHealthScore })));
const BusinessGrowthMap = lazy(() => import('./components/BusinessGrowthMap').then((m) => ({ default: m.BusinessGrowthMap })));
const BusinessGrowthMilestones = lazy(() => import('./components/BusinessGrowthMilestones').then((m) => ({ default: m.BusinessGrowthMilestones })));
const RegulatoryComplianceDashboard = lazy(() => import('./components/RegulatoryComplianceDashboard').then((m) => ({ default: m.RegulatoryComplianceDashboard })));
const InvoiceCreator = lazy(() => import('./components/InvoiceCreator').then((m) => ({ default: m.InvoiceCreator })));
const RegionalTaxCalendar = lazy(() => import('./components/RegionalTaxCalendar').then((m) => ({ default: m.RegionalTaxCalendar })));
const SecuritySection = lazy(() => import('./components/SecuritySection').then((m) => ({ default: m.SecuritySection })));
const RegionalSuccessStoriesCarousel = lazy(() => import('./components/RegionalSuccessStoriesCarousel').then((m) => ({ default: m.RegionalSuccessStoriesCarousel })));
const TestimonialsSection = lazy(() => import('./components/TestimonialsSection').then((m) => ({ default: m.TestimonialsSection })));
const PricingSection = lazy(() => import('./components/PricingSection').then((m) => ({ default: m.PricingSection })));
const CtaSection = lazy(() => import('./components/CtaSection').then((m) => ({ default: m.CtaSection })));
const FaqSection = lazy(() => import('./components/FaqSection').then((m) => ({ default: m.FaqSection })));
const Footer = lazy(() => import('./components/Footer').then((m) => ({ default: m.Footer })));

// Modals & widgets loaded on demand
const VideoModal = lazy(() => import('./components/VideoModal').then((m) => ({ default: m.VideoModal })));
const PartnerOnboardingModal = lazy(() => import('../../partner-reseller-portal/src/components/PartnerOnboardingModal').then((m) => ({ default: m.PartnerOnboardingModal })));
const SupportAssistant = lazy(() => import('./components/SupportAssistant').then((m) => ({ default: m.SupportAssistant })));
const ComplianceAlertBanners = lazy(() => import('./components/ComplianceAlertBanners').then((m) => ({ default: m.ComplianceAlertBanners })));

import { ArrowRight, Calendar } from 'lucide-react';
import { useCurrency } from './context/CurrencyContext';
import { useLanguage } from './context/LanguageContext';

export default function App() {
  const { selectedCurrency, setSelectedCurrency } = useCurrency();
  const { t } = useLanguage();
  
  // Modal states
  const [isPartnerOnboardingOpen, setIsPartnerOnboardingOpen] = useState(false);
  const [isVideoModalOpen, setIsVideoModalOpen] = useState(false);
  const [activeVideoChapter, setActiveVideoChapter] = useState(0);

  // Show sticky mobile CTA after user scrolls past hero
  const [showMobileStickyCta, setShowMobileStickyCta] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 500) {
        setShowMobileStickyCta(true);
      } else {
        setShowMobileStickyCta(false);
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleOpenGetStarted = (_planName?: string) => {
    window.history.pushState({}, '', '/get-started');
    window.dispatchEvent(new PopStateEvent('popstate'));
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
  };

  const handleOpenConsultation = () => {
    openBookDemoModal({
      source: 'year-end-service',
      industry: 'Year-End Accounts & Tax Compliance',
    });
  };

  const handleOpenPartnerOnboarding = () => {
    setIsPartnerOnboardingOpen(true);
  };

  const handleOpenVideoModal = (chapterIndex = 0) => {
    setActiveVideoChapter(chapterIndex);
    setIsVideoModalOpen(true);
  };

  return (
    <div className="min-h-screen bg-white dark:bg-[#060c18] text-slate-900 dark:text-slate-100 font-sans selection:bg-[#84cc16]/30 selection:text-[#0866FF] transition-colors duration-200">
      
      {/* Top Navigation Bar */}
      <Navbar
        selectedCurrency={selectedCurrency}
        onSelectCurrency={setSelectedCurrency}
        onOpenGetStarted={() => handleOpenGetStarted()}
        onOpenConsultation={handleOpenConsultation}
      />

      {/* Main Landing Page Flow */}
      <main>
        {/* 1. Above-the-fold Hero Section */}
        <ScrollFadeSection immediate>
          <HeroSection
            selectedCurrency={selectedCurrency}
            onOpenGetStarted={() => handleOpenGetStarted()}
            onOpenConsultation={handleOpenConsultation}
            onOpenVideoDemo={() => handleOpenVideoModal(0)}
          />
        </ScrollFadeSection>

        {/* 2. Trust Bar: Metrics & Audience Personas */}
        <ScrollFadeSection>
          <TrustBar />
        </ScrollFadeSection>

        {/* 3. Problem Section: The Reality of Business Finances in Africa */}
        <LazySection minHeight={480}>
          <ScrollFadeSection>
            <ProblemSection onOpenGetStarted={() => handleOpenGetStarted()} />
          </ScrollFadeSection>
        </LazySection>

        {/* 4. Solution Pillars: 4 Core Capabilities */}
        <LazySection minHeight={520}>
          <ScrollFadeSection>
            <SolutionPillars
              selectedCurrency={selectedCurrency}
              onOpenGetStarted={() => handleOpenGetStarted()}
              onOpenConsultation={handleOpenConsultation}
            />
          </ScrollFadeSection>
        </LazySection>

        {/* 5. Accountant & Consultant Collaboration */}
        <LazySection minHeight={480}>
          <ScrollFadeSection>
            <AccountantCollaboration
              onOpenPartnerOnboarding={handleOpenPartnerOnboarding}
              onOpenGetStarted={() => handleOpenGetStarted('Accountant Practice Program')}
            />
          </ScrollFadeSection>
        </LazySection>

        {/* 6. Cinematic Video Walkthrough Section */}
        <LazySection minHeight={520}>
          <ScrollFadeSection>
            <VideoSection
              onOpenVideoModal={handleOpenVideoModal}
            />
          </ScrollFadeSection>
        </LazySection>

        {/* 7. Product Dashboard Showcase */}
        <LazySection minHeight={560}>
          <ScrollFadeSection>
            <ProductDashboardShowcase
              selectedCurrency={selectedCurrency}
              onOpenGetStarted={() => handleOpenGetStarted()}
            />
          </ScrollFadeSection>
        </LazySection>

        {/* 8. 4-Step How It Works Section */}
        <LazySection minHeight={480}>
          <ScrollFadeSection>
            <HowItWorks
              onOpenGetStarted={() => handleOpenGetStarted()}
            />
          </ScrollFadeSection>
        </LazySection>

        {/* 9. Comprehensive 16-Features Grid */}
        <LazySection minHeight={560}>
          <ScrollFadeSection>
            <FeaturesGrid
              onOpenGetStarted={handleOpenGetStarted}
            />
          </ScrollFadeSection>
        </LazySection>

        {/* 10. African MSME Focus & Multi-Industry Selector */}
        <LazySection minHeight={520}>
          <ScrollFadeSection>
            <AfricanMsmeFocus
              onOpenGetStarted={handleOpenGetStarted}
            />
          </ScrollFadeSection>
        </LazySection>

        {/* 11. Recharts MSME Time & Financial Impact Dashboard */}
        <LazySection minHeight={540}>
          <ScrollFadeSection>
            <ImpactDashboard
              onOpenGetStarted={handleOpenGetStarted}
            />
          </ScrollFadeSection>
        </LazySection>

        {/* 12. Interactive Financial Health Score Gauge & Diagnostic */}
        <LazySection minHeight={520}>
          <ScrollFadeSection>
            <FinancialHealthScore
              onOpenGetStarted={handleOpenGetStarted}
            />
          </ScrollFadeSection>
        </LazySection>

        {/* 13. Interactive Pan-African Business Growth Map & Timeline */}
        <LazySection minHeight={540}>
          <ScrollFadeSection>
            <BusinessGrowthMap
              onOpenGetStarted={handleOpenGetStarted}
              onOpenConsultation={handleOpenConsultation}
            />
          </ScrollFadeSection>
        </LazySection>

        {/* 13. Interactive Business Growth Milestones & Badges */}
        <LazySection minHeight={480}>
          <ScrollFadeSection>
            <BusinessGrowthMilestones
              onOpenGetStarted={handleOpenGetStarted}
            />
          </ScrollFadeSection>
        </LazySection>

        {/* 15. Regulatory Compliance Dashboard & Readiness Meter */}
        <LazySection minHeight={520}>
          <ScrollFadeSection>
            <RegulatoryComplianceDashboard />
          </ScrollFadeSection>
        </LazySection>

        {/* 16. Tax-Compliant African Invoice Creator & PDF Exporter */}
        <LazySection minHeight={560}>
          <ScrollFadeSection>
            <InvoiceCreator />
          </ScrollFadeSection>
        </LazySection>

        {/* 17. Regional Tax Calendar & Google Calendar Reminders */}
        <LazySection minHeight={480}>
          <ScrollFadeSection>
            <RegionalTaxCalendar />
          </ScrollFadeSection>
        </LazySection>

        {/* 15. Security & Trust Section */}
        <LazySection minHeight={420}>
          <ScrollFadeSection>
            <SecuritySection />
          </ScrollFadeSection>
        </LazySection>

        {/* 15. Regional Success Stories Interview Carousel */}
        <LazySection minHeight={520}>
          <ScrollFadeSection>
            <RegionalSuccessStoriesCarousel
              onOpenGetStarted={handleOpenGetStarted}
            />
          </ScrollFadeSection>
        </LazySection>

        {/* 16. Testimonials Section */}
        <LazySection minHeight={480}>
          <ScrollFadeSection>
            <TestimonialsSection />
          </ScrollFadeSection>
        </LazySection>

        {/* 17. Transparent Regional Pricing Section */}
        <LazySection id="pricing" minHeight={620}>
          <ScrollFadeSection>
            <PricingSection
              selectedCurrency={selectedCurrency}
              onSelectCurrency={setSelectedCurrency}
              onOpenGetStarted={handleOpenGetStarted}
              onOpenConsultation={handleOpenConsultation}
            />
          </ScrollFadeSection>
        </LazySection>

        {/* 18. Primary Conversion CTA Section */}
        <LazySection minHeight={360}>
          <ScrollFadeSection>
            <CtaSection
              onOpenGetStarted={() => handleOpenGetStarted()}
              onOpenConsultation={handleOpenConsultation}
            />
          </ScrollFadeSection>
        </LazySection>

        {/* 19. FAQ Section */}
        <LazySection minHeight={480}>
          <ScrollFadeSection>
            <FaqSection
              onOpenConsultation={handleOpenConsultation}
            />
          </ScrollFadeSection>
        </LazySection>
      </main>

      {/* 20. Comprehensive Footer */}
      <LazySection minHeight={360}>
        <ScrollFadeSection>
          <Footer
            selectedCurrency={selectedCurrency}
            onSelectCurrency={setSelectedCurrency}
            onOpenGetStarted={() => handleOpenGetStarted()}
            onOpenConsultation={handleOpenConsultation}
            onOpenPartnerOnboarding={handleOpenPartnerOnboarding}
          />
        </ScrollFadeSection>
      </LazySection>

      {/* Floating Sticky Mobile Conversion Bar (Visible on mobile screens upon scroll) */}
      <div 
        className={`lg:hidden fixed bottom-0 inset-x-0 z-40 bg-[#0866FF]/95 backdrop-blur-md border-t border-white/15 p-3 px-4 transition-transform duration-300 shadow-2xl flex items-center justify-between gap-3 ${
          showMobileStickyCta ? 'translate-y-0' : 'translate-y-full'
        }`}
      >
        <div className="flex-1">
          <div className="text-white font-bold text-xs truncate">
            MsmeBooks Free Trial
          </div>
          <div className="text-[#84cc16] text-[10px] font-medium">
            14 days free • No card required
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleOpenConsultation}
            className="p-2.5 rounded-xl bg-white/15 text-white hover:bg-white/20 text-xs font-bold"
            title="Book Consultation"
          >
            <Calendar className="w-4 h-4 text-[#84cc16]" />
          </button>
          
          <button
            type="button"
            onClick={() => handleOpenGetStarted()}
            className="px-4 py-2.5 rounded-xl bg-[#84cc16] text-[#0866FF] text-xs font-extrabold shadow-md flex items-center gap-1.5"
          >
            <span>{t('nav.getStartedFree', 'Get Started')}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Interactive Modals & Floating Assistants */}
      <Suspense fallback={null}>
        {isPartnerOnboardingOpen && (
          <PartnerOnboardingModal
            isOpen={true}
            onClose={() => setIsPartnerOnboardingOpen(false)}
            categoryGroups={INITIAL_CATEGORY_GROUPS}
            prefilledCategory="Professional Accountants"
            prefilledGroupTitle="Accounting & Financial Professionals"
            onApplicationCompleted={() => {}}
          />
        )}

        {isVideoModalOpen && (
          <VideoModal
            isOpen={isVideoModalOpen}
            onClose={() => setIsVideoModalOpen(false)}
            initialChapterIndex={activeVideoChapter}
            onOpenGetStarted={() => handleOpenGetStarted('Video Walkthrough')}
          />
        )}

        {/* Real-Time Push-Like 7-Day Tax Compliance Alert Banners */}
        <ComplianceAlertBanners />

        {/* Persistent 'Support & AI Assistant' Floating Widget */}
        <SupportAssistant
          onOpenGetStarted={handleOpenGetStarted}
          onOpenConsultation={handleOpenConsultation}
        />
      </Suspense>



    </div>
  );
}
