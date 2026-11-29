/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { PartnerConsoleShowcase } from './components/PartnerConsoleShowcase';
import { PartnerActivityTicker } from './components/PartnerActivityTicker';
import { BadgeShowcaseSection } from './components/BadgeShowcaseSection';
import { WhyPartnerSection } from './components/WhyPartnerSection';
import { HowItWorksSection } from './components/HowItWorksSection';
import { PartnerCategoriesSection } from './components/PartnerCategoriesSection';
import { AuditSoftwareSliderSection } from './components/AuditSoftwareSliderSection';
import { ComparisonTableSection } from './components/ComparisonTableSection';
import { PartnerDirectorySection } from './components/PartnerDirectorySection';
import { CommissionCalculatorSection } from './components/CommissionCalculatorSection';
import { TrainingAcademySection } from './components/TrainingAcademySection';
import { PartnerImpactSection } from './components/PartnerImpactSection';
import { SuccessStoriesSection } from './components/SuccessStoriesSection';
import { TestimonialScroll } from './components/TestimonialScroll';
import { PartnerReferralRewardsSection } from './components/PartnerReferralRewardsSection';
import { PartnerSocialWallSection } from './components/PartnerSocialWallSection';
import { LeftScrollControls } from './components/LeftScrollControls';
import { PartnerAIAssistant } from './components/PartnerAIAssistant';
import { StickyBottomCtaBar } from './components/StickyBottomCtaBar';
import { SEOHead } from './components/SEOHead';
import { ResourcesSection } from './components/ResourcesSection';
import { FAQSection } from './components/FAQSection';
import { FinalConversionSection } from './components/FinalConversionSection';
import { Footer } from './components/Footer';

// Merged Sections & Modals from partner-page
import { CommissionTiers } from '../../partner-page/src/components/CommissionTiers';
import { EventsCommunity } from '../../partner-page/src/components/EventsCommunity';
import { VideoSection } from '../../partner-page/src/components/VideoSection';
import { SuccessStories as PartnerCaseStudiesSection } from '../../partner-page/src/components/SuccessStories';
import { PartnerCta } from '../../partner-page/src/components/PartnerCta';
import {
  VideoModal,
  ContactModal,
  CaseStudyModal
} from '../../partner-page/src/components/Modals';
import type { VideoItem, CaseStudy, EventItem } from '../../partner-page/src/types';

// Modals
import { ApplicationModal } from './components/ApplicationModal';
import { PartnerVerificationModal } from './components/PartnerVerificationModal';
import { PartnerPortalModal } from './components/PartnerPortalModal';
import { AdminConsoleModal } from './components/AdminConsoleModal';
import { PartnerTierId } from './types';

function mapExternalTierToPartnerTier(tierId?: string): PartnerTierId {
  if (tierId === 'bronze' || tierId === 'silver' || tierId === 'gold' || tierId === 'platinum') {
    return tierId;
  }
  if (tierId === 'partner') return 'gold';
  return 'gold';
}

export default function App() {
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      return document.documentElement.classList.contains('dark');
    }
    return false;
  });

  // Synchronize with GlobalHeader's msme:theme events without clobbering the shell theme
  useEffect(() => {
    const syncTheme = () => {
      setDarkMode(document.documentElement.classList.contains('dark'));
    };
    const onMsmeTheme = (e: Event) => {
      const detail = (e as CustomEvent<'light' | 'dark'>).detail;
      if (detail === 'dark' || detail === 'light') {
        setDarkMode(detail === 'dark');
      } else {
        syncTheme();
      }
    };
    window.addEventListener('msme:theme', onMsmeTheme);
    return () => window.removeEventListener('msme:theme', onMsmeTheme);
  }, []);

  const handleToggleDarkMode = () => {
    const next = !darkMode;
    setDarkMode(next);
    document.documentElement.classList.toggle('dark', next);
    try {
      localStorage.setItem('msmebooks-theme', next ? 'dark' : 'light');
    } catch {
      // Ignore storage errors
    }
    window.dispatchEvent(new CustomEvent('msme:theme', { detail: next ? 'dark' : 'light' }));
  };

  // Unified Partner Application Modal state
  const [isApplyOpen, setIsApplyOpen] = useState(false);
  const [applyInitialCategory, setApplyInitialCategory] = useState<string | undefined>(undefined);
  const [applyInitialTier, setApplyInitialTier] = useState<PartnerTierId>('gold');

  // Partner Verification, Portal & Admin Modals
  const [isVerifyOpen, setIsVerifyOpen] = useState(false);
  const [verifyInitialCode, setVerifyInitialCode] = useState<string>('MSME-PT-8421');
  const [isPortalOpen, setIsPortalOpen] = useState(false);
  const [isAdminOpen, setIsAdminOpen] = useState(false);

  // Merged partner-page Modals (Contact Director, Video Player, Case Study Deep Dive)
  const [isContactOpen, setIsContactOpen] = useState(false);
  const [activeVideo, setActiveVideo] = useState<VideoItem | null>(null);
  const [isVideoOpen, setIsVideoOpen] = useState(false);
  const [activeCaseStudy, setActiveCaseStudy] = useState<CaseStudy | null>(null);
  const [isCaseStudyOpen, setIsCaseStudyOpen] = useState(false);

  const handleOpenApply = React.useCallback((tier?: PartnerTierId, category?: string) => {
    setApplyInitialTier(tier || 'gold');
    setApplyInitialCategory(category);
    setIsApplyOpen(true);
  }, []);

  const handleOpenApplyFromTierString = React.useCallback((tierOrCategory?: string) => {
    const mapped = mapExternalTierToPartnerTier(tierOrCategory);
    setApplyInitialTier(mapped);
    setApplyInitialCategory(undefined);
    setIsApplyOpen(true);
  }, []);

  const handleOpenVerify = React.useCallback((code?: string) => {
    if (code) setVerifyInitialCode(code);
    setIsVerifyOpen(true);
  }, []);

  const handlePlayVideo = React.useCallback((video: VideoItem) => {
    setActiveVideo(video);
    setIsVideoOpen(true);
  }, []);

  const handleOpenCaseStudy = React.useCallback((study: CaseStudy) => {
    setActiveCaseStudy(study);
    setIsCaseStudyOpen(true);
  }, []);

  const handleRegisterEvent = React.useCallback((_event: EventItem) => {
    handleOpenApply('gold');
  }, [handleOpenApply]);

  return (
    <div className="min-h-screen w-full max-w-[100vw] overflow-x-hidden bg-white dark:bg-[#061F4A] text-slate-900 dark:text-slate-100 flex flex-col font-sans transition-colors duration-200">
      {/* Dynamic SEO Meta & JSON-LD Structured Data */}
      <SEOHead />

      {/* Internal Navbar (disabled when GlobalHeader is active) */}
      <Navbar
        onOpenApply={() => handleOpenApply('gold')}
        onOpenVerify={() => handleOpenVerify('MSME-PT-8421')}
        onOpenPortal={() => setIsPortalOpen(true)}
        onOpenAdmin={() => setIsAdminOpen(true)}
        darkMode={darkMode}
        onToggleDarkMode={handleToggleDarkMode}
      />

      {/* Unified Partner Page — Exact 25-Section Layout Order */}
      <main className="flex-1">
        {/* 1. Hero Section + Trust Statement + 6 Real-Time Ecosystem Statistics */}
        <HeroSection
          onOpenApply={() => handleOpenApply('gold')}
          onOpenVerify={() => handleOpenVerify('MSME-PT-8421')}
        />

        {/* 2. 4 Value Badges + Interactive Partner Console Overview Showcase */}
        <PartnerConsoleShowcase
          onOpenApply={() => handleOpenApply('gold')}
          onOpenPortal={() => setIsPortalOpen(true)}
        />

        {/* 3. Real-Time Partner Activity Ticker */}
        <PartnerActivityTicker />

        {/* 4. Official Metallic Partner Badges & Cryptographic Credential Architecture */}
        <BadgeShowcaseSection
          onSelectTierToApply={(tier) => handleOpenApply(tier)}
          onOpenVerify={handleOpenVerify}
        />

        {/* 5. Earn More as You Grow With MsmeBooks + Interactive Partner Revenue Calculator */}
        <CommissionTiers onOpenApplyModal={handleOpenApplyFromTierString} />

        {/* 6. Why Partner with MsmeBooks? (Horizontal Slider with Bottom Controls) */}
        <WhyPartnerSection onOpenApply={() => handleOpenApply('gold')} />

        {/* 7. How the Partner Programme Works (Merged Dark-Navy 5-Step Journey) */}
        <HowItWorksSection onOpenApply={() => handleOpenApply('gold')} />

        {/* 8. Partner Categories — 15 Tracks Slider + Multi-Tenant Architecture Banner */}
        <PartnerCategoriesSection
          onSelectCategoryToApply={(category) => handleOpenApply('gold', category)}
          onOpenContact={() => setIsContactOpen(true)}
        />

        {/* 9. Audit Software Integration Ecosystem (25 Platforms + API Workspace) */}
        <AuditSoftwareSliderSection onOpenApply={() => handleOpenApply('gold')} />

        {/* 10. Pan-African Partner Community & Upcoming Tour / Meetup Dates */}
        <EventsCommunity onOpenEventRegister={handleRegisterEvent} />

        {/* 11. Video Showcase — See MsmeBooks in Action */}
        <VideoSection onPlayVideoModal={handlePlayVideo} />

        {/* 12. Compare Partner Membership Benefits (Unified Application CTA) */}
        <ComparisonTableSection
          onSelectTierToApply={(tier) => handleOpenApply(tier)}
        />

        {/* 13. Find a Certified Partner (D3 Map + Aligned Badges + Pagination + Global Registry Box) */}
        <PartnerDirectorySection
          onVerifyPartnerCode={handleOpenVerify}
          onOpenApply={() => handleOpenApply('gold')}
        />

        {/* 14. Multi-Currency Recurring Revenue Earnings Estimator & 12-Month Projection */}
        <CommissionCalculatorSection
          onOpenApplyWithTier={(tier) => handleOpenApply(tier)}
        />

        {/* 15. Partner Training & Certification Academy (Countdown + Certificate Studio + 6-Module Slider) */}
        <TrainingAcademySection onOpenApply={() => handleOpenApply('gold')} />

        {/* 16. Measurable Partner Economic Impact Visualizer (D3 Analytics) */}
        <PartnerImpactSection />

        {/* 17a. Partner Success Stories Across Africa (Country Filter + Horizontal Slider) */}
        <SuccessStoriesSection />

        {/* 17b. Featured Transformation Case Studies (Before / Solution / Outcome from Partner Ecosystem) */}
        <PartnerCaseStudiesSection
          onOpenCaseStudyModal={handleOpenCaseStudy}
          compact
        />

        {/* 18. What Top African Partners Say About MsmeBooks (Bottom-Controlled Carousel) */}
        <TestimonialScroll />

        {/* 19. Your Network Is Your Opportunity (Gradient Partner CTA) */}
        <PartnerCta
          onOpenApplyModal={() => handleOpenApply('gold')}
          onOpenContactModal={() => setIsContactOpen(true)}
        />

        {/* 20. Structured Partner Referral Rewards ($150 Bonus + 5% Lifetime Override) */}
        <PartnerReferralRewardsSection onOpenApply={() => handleOpenApply('gold')} />

        {/* 21. Partner Community Social Wall (#MsmeBooksPartner — Horizontal Slider) */}
        <PartnerSocialWallSection />

        {/* 22. Partner Resources Centre (ZIP Pack + Resource Slider + Co-Branded Generator + Refer-a-Peer) */}
        <ResourcesSection onOpenApply={() => handleOpenApply('gold')} />

        {/* 23. Merged Partner FAQ (Category Filters + Search + Channel Director Inquiry) */}
        <FAQSection onOpenContact={() => setIsContactOpen(true)} />

        {/* 24. Ready to Grow with MsmeBooks? (Single-Row 3-Button CTA Bar + Verify a Partner Modal Trigger) */}
        <FinalConversionSection
          onOpenApply={() => handleOpenApply('gold')}
          onOpenVerify={() => handleOpenVerify('MSME-PT-8421')}
        />
      </main>

      {/* Footer */}
      <Footer
        onOpenApply={() => handleOpenApply('gold')}
        onOpenVerify={() => handleOpenVerify('MSME-PT-8421')}
      />

      {/* Unified Partner Application Modal */}
      <ApplicationModal
        isOpen={isApplyOpen}
        onClose={() => setIsApplyOpen(false)}
        initialCategory={applyInitialCategory}
        initialTier={applyInitialTier}
      />

      {/* Official Partner Verification Modal */}
      <PartnerVerificationModal
        isOpen={isVerifyOpen}
        onClose={() => setIsVerifyOpen(false)}
        initialCode={verifyInitialCode}
      />

      {/* Partner Portal & Admin Console Modals */}
      <PartnerPortalModal
        isOpen={isPortalOpen}
        onClose={() => setIsPortalOpen(false)}
      />

      <AdminConsoleModal
        isOpen={isAdminOpen}
        onClose={() => setIsAdminOpen(false)}
      />

      {/* Direct Channel Advisory Contact Modal */}
      <ContactModal
        isOpen={isContactOpen}
        onClose={() => setIsContactOpen(false)}
      />

      {/* Fullscreen Video Showcase Player Modal */}
      <VideoModal
        video={activeVideo}
        isOpen={isVideoOpen}
        onClose={() => setIsVideoOpen(false)}
      />

      {/* Partner Transformation Case Study Deep Dive Modal */}
      <CaseStudyModal
        caseStudy={activeCaseStudy}
        isOpen={isCaseStudyOpen}
        onClose={() => setIsCaseStudyOpen(false)}
        onApply={() => handleOpenApply('gold')}
      />

      {/* Floating Scroll Controls on Left Side of Page */}
      <LeftScrollControls />

      {/* Floating Live AI Assistant for Partner Onboarding and Questions */}
      <PartnerAIAssistant
        onOpenApply={(tier) => handleOpenApply(tier || 'gold')}
        onOpenVerify={() => handleOpenVerify('MSME-PT-8421')}
        onOpenPortal={() => setIsPortalOpen(true)}
      />

      {/* Subtle Bottom Sticky CTA Bar (triggers past Hero section) */}
      <StickyBottomCtaBar
        onOpenApply={() => handleOpenApply('gold')}
        onOpenVerify={() => handleOpenVerify('MSME-PT-8421')}
      />
    </div>
  );
}
