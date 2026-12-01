import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { TrustBar } from './components/TrustBar';
import { ProblemSection } from './components/ProblemSection';
import { SolutionPillars } from './components/SolutionPillars';
import { AccountantCollaboration } from './components/AccountantCollaboration';
import { VideoSection } from './components/VideoSection';
import { ProductDashboardShowcase } from './components/ProductDashboardShowcase';
import { HowItWorks } from './components/HowItWorks';
import { FeaturesGrid } from './components/FeaturesGrid';
import { AfricanMsmeFocus } from './components/AfricanMsmeFocus';
import { ImpactDashboard } from './components/ImpactDashboard';
import { FinancialHealthScore } from './components/FinancialHealthScore';
import { BusinessGrowthMap } from './components/BusinessGrowthMap';
import { BusinessGrowthMilestones } from './components/BusinessGrowthMilestones';
import { RegulatoryComplianceDashboard } from './components/RegulatoryComplianceDashboard';
import { InvoiceCreator } from './components/InvoiceCreator';
import { RegionalTaxCalendar } from './components/RegionalTaxCalendar';
import { SecuritySection } from './components/SecuritySection';
import { RegionalSuccessStoriesCarousel } from './components/RegionalSuccessStoriesCarousel';
import { TestimonialsSection } from './components/TestimonialsSection';
import { PricingSection } from './components/PricingSection';
import { CtaSection } from './components/CtaSection';
import { FaqSection } from './components/FaqSection';
import { Footer } from './components/Footer';

// Modals
import { VideoModal } from './components/VideoModal';
import { PartnerOnboardingModal } from '../../partner-reseller-portal/src/components/PartnerOnboardingModal';
import { INITIAL_CATEGORY_GROUPS } from '../../partner-reseller-portal/src/data/categoriesData';
import { openBookDemoModal } from '../../../shell/demoModalBus';
import { SupportAssistant } from './components/SupportAssistant';
import { BackToTopButton } from './components/BackToTopButton';
import { LeftSideScrollControls } from './components/LeftSideScrollControls';
import { ScrollFadeSection } from './components/ScrollFadeSection';
import { ComplianceAlertBanners } from './components/ComplianceAlertBanners';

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
        <ScrollFadeSection>
          <ProblemSection onOpenGetStarted={() => handleOpenGetStarted()} />
        </ScrollFadeSection>

        {/* 4. Solution Pillars: 4 Core Capabilities */}
        <ScrollFadeSection>
          <SolutionPillars
            selectedCurrency={selectedCurrency}
            onOpenGetStarted={() => handleOpenGetStarted()}
            onOpenConsultation={handleOpenConsultation}
          />
        </ScrollFadeSection>

        {/* 5. Accountant & Consultant Collaboration */}
        <ScrollFadeSection>
          <AccountantCollaboration
            onOpenPartnerOnboarding={handleOpenPartnerOnboarding}
            onOpenGetStarted={() => handleOpenGetStarted('Accountant Practice Program')}
          />
        </ScrollFadeSection>

        {/* 6. Cinematic Video Walkthrough Section */}
        <ScrollFadeSection>
          <VideoSection
            onOpenVideoModal={handleOpenVideoModal}
          />
        </ScrollFadeSection>

        {/* 7. Product Dashboard Showcase */}
        <ScrollFadeSection>
          <ProductDashboardShowcase
            selectedCurrency={selectedCurrency}
            onOpenGetStarted={() => handleOpenGetStarted()}
          />
        </ScrollFadeSection>

        {/* 8. 4-Step How It Works Section */}
        <ScrollFadeSection>
          <HowItWorks
            onOpenGetStarted={() => handleOpenGetStarted()}
          />
        </ScrollFadeSection>

        {/* 9. Comprehensive 16-Features Grid */}
        <ScrollFadeSection>
          <FeaturesGrid
            onOpenGetStarted={handleOpenGetStarted}
          />
        </ScrollFadeSection>

        {/* 10. African MSME Focus & Multi-Industry Selector */}
        <ScrollFadeSection>
          <AfricanMsmeFocus
            onOpenGetStarted={handleOpenGetStarted}
          />
        </ScrollFadeSection>

        {/* 11. Recharts MSME Time & Financial Impact Dashboard */}
        <ScrollFadeSection>
          <ImpactDashboard
            onOpenGetStarted={handleOpenGetStarted}
          />
        </ScrollFadeSection>

        {/* 12. Interactive Financial Health Score Gauge & Diagnostic */}
        <ScrollFadeSection>
          <FinancialHealthScore
            onOpenGetStarted={handleOpenGetStarted}
          />
        </ScrollFadeSection>

        {/* 13. Interactive Pan-African Business Growth Map & Timeline */}
        <ScrollFadeSection>
          <BusinessGrowthMap
            onOpenGetStarted={handleOpenGetStarted}
            onOpenConsultation={handleOpenConsultation}
          />
        </ScrollFadeSection>

        {/* 13. Interactive Business Growth Milestones & Badges */}
        <ScrollFadeSection>
          <BusinessGrowthMilestones
            onOpenGetStarted={handleOpenGetStarted}
          />
        </ScrollFadeSection>

        {/* 15. Regulatory Compliance Dashboard & Readiness Meter */}
        <ScrollFadeSection>
          <RegulatoryComplianceDashboard />
        </ScrollFadeSection>

        {/* 16. Tax-Compliant African Invoice Creator & PDF Exporter */}
        <ScrollFadeSection>
          <InvoiceCreator />
        </ScrollFadeSection>

        {/* 17. Regional Tax Calendar & Google Calendar Reminders */}
        <ScrollFadeSection>
          <RegionalTaxCalendar />
        </ScrollFadeSection>

        {/* 15. Security & Trust Section */}
        <ScrollFadeSection>
          <SecuritySection />
        </ScrollFadeSection>

        {/* 15. Regional Success Stories Interview Carousel */}
        <ScrollFadeSection>
          <RegionalSuccessStoriesCarousel
            onOpenGetStarted={handleOpenGetStarted}
          />
        </ScrollFadeSection>

        {/* 16. Testimonials Section */}
        <ScrollFadeSection>
          <TestimonialsSection />
        </ScrollFadeSection>

        {/* 17. Transparent Regional Pricing Section */}
        <ScrollFadeSection>
          <PricingSection
            selectedCurrency={selectedCurrency}
            onSelectCurrency={setSelectedCurrency}
            onOpenGetStarted={handleOpenGetStarted}
            onOpenConsultation={handleOpenConsultation}
          />
        </ScrollFadeSection>

        {/* 18. Primary Conversion CTA Section */}
        <ScrollFadeSection>
          <CtaSection
            onOpenGetStarted={() => handleOpenGetStarted()}
            onOpenConsultation={handleOpenConsultation}
          />
        </ScrollFadeSection>

        {/* 19. FAQ Section */}
        <ScrollFadeSection>
          <FaqSection
            onOpenConsultation={handleOpenConsultation}
          />
        </ScrollFadeSection>
      </main>

      {/* 20. Comprehensive Footer */}
      <ScrollFadeSection>
        <Footer
          selectedCurrency={selectedCurrency}
          onSelectCurrency={setSelectedCurrency}
          onOpenGetStarted={() => handleOpenGetStarted()}
          onOpenConsultation={handleOpenConsultation}
          onOpenPartnerOnboarding={handleOpenPartnerOnboarding}
        />
      </ScrollFadeSection>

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

      {/* Interactive Modals */}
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

      <VideoModal
        isOpen={isVideoModalOpen}
        onClose={() => setIsVideoModalOpen(false)}
        initialChapterIndex={activeVideoChapter}
        onOpenGetStarted={() => handleOpenGetStarted('Video Walkthrough')}
      />

      {/* Real-Time Push-Like 7-Day Tax Compliance Alert Banners */}
      <ComplianceAlertBanners />

      {/* Simple Left-Side Scroll Up & Down Controls */}
      <LeftSideScrollControls />

      {/* Floating Back to Top Button (appears past 600px scroll) */}
      <BackToTopButton />

      {/* Persistent 'Support & AI Assistant' Floating Widget */}
      <SupportAssistant
        onOpenGetStarted={handleOpenGetStarted}
        onOpenConsultation={handleOpenConsultation}
      />

    </div>
  );
}
