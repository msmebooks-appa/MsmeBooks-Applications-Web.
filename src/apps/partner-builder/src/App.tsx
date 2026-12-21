/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { Suspense, lazy, useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { PartnerConsoleShowcase } from './components/PartnerConsoleShowcase';
import { PartnerActivityTicker } from './components/PartnerActivityTicker';
import { StickyBottomCtaBar } from './components/StickyBottomCtaBar';
import { SEOHead } from './components/SEOHead';
import { LazySection } from '../../../shell/LazySection';
import type { VideoItem, CaseStudy, EventItem } from '../../partner-page/src/types';
import { PartnerTierId } from './types';

// Below-the-fold sections code-split so Partner Hero mounts instantaneously
const BadgeShowcaseSection = lazy(() => import('./components/BadgeShowcaseSection').then((m) => ({ default: m.BadgeShowcaseSection })));
const CommissionTiers = lazy(() => import('../../partner-page/src/components/CommissionTiers').then((m) => ({ default: m.CommissionTiers })));
const WhyPartnerSection = lazy(() => import('./components/WhyPartnerSection').then((m) => ({ default: m.WhyPartnerSection })));
const HowItWorksSection = lazy(() => import('./components/HowItWorksSection').then((m) => ({ default: m.HowItWorksSection })));
const PartnerCategoriesSection = lazy(() => import('./components/PartnerCategoriesSection').then((m) => ({ default: m.PartnerCategoriesSection })));
const AuditSoftwareSliderSection = lazy(() => import('./components/AuditSoftwareSliderSection').then((m) => ({ default: m.AuditSoftwareSliderSection })));
const EventsCommunity = lazy(() => import('../../partner-page/src/components/EventsCommunity').then((m) => ({ default: m.EventsCommunity })));
const VideoSection = lazy(() => import('../../partner-page/src/components/VideoSection').then((m) => ({ default: m.VideoSection })));
const ComparisonTableSection = lazy(() => import('./components/ComparisonTableSection').then((m) => ({ default: m.ComparisonTableSection })));
const PartnerDirectorySection = lazy(() => import('./components/PartnerDirectorySection').then((m) => ({ default: m.PartnerDirectorySection })));
const CommissionCalculatorSection = lazy(() => import('./components/CommissionCalculatorSection').then((m) => ({ default: m.CommissionCalculatorSection })));
const TrainingAcademySection = lazy(() => import('./components/TrainingAcademySection').then((m) => ({ default: m.TrainingAcademySection })));
const PartnerImpactSection = lazy(() => import('./components/PartnerImpactSection').then((m) => ({ default: m.PartnerImpactSection })));
const SuccessStoriesSection = lazy(() => import('./components/SuccessStoriesSection').then((m) => ({ default: m.SuccessStoriesSection })));
const PartnerCaseStudiesSection = lazy(() => import('../../partner-page/src/components/SuccessStories').then((m) => ({ default: m.SuccessStories })));
const TestimonialScroll = lazy(() => import('./components/TestimonialScroll').then((m) => ({ default: m.TestimonialScroll })));
const PartnerCta = lazy(() => import('../../partner-page/src/components/PartnerCta').then((m) => ({ default: m.PartnerCta })));
const PartnerReferralRewardsSection = lazy(() => import('./components/PartnerReferralRewardsSection').then((m) => ({ default: m.PartnerReferralRewardsSection })));
const PartnerSocialWallSection = lazy(() => import('./components/PartnerSocialWallSection').then((m) => ({ default: m.PartnerSocialWallSection })));
const ResourcesSection = lazy(() => import('./components/ResourcesSection').then((m) => ({ default: m.ResourcesSection })));
const FAQSection = lazy(() => import('./components/FAQSection').then((m) => ({ default: m.FAQSection })));
const FinalConversionSection = lazy(() => import('./components/FinalConversionSection').then((m) => ({ default: m.FinalConversionSection })));
const Footer = lazy(() => import('./components/Footer').then((m) => ({ default: m.Footer })));

// Modals & AI assistant loaded on demand
const ApplicationModal = lazy(() => import('./components/ApplicationModal').then((m) => ({ default: m.ApplicationModal })));
const PartnerVerificationModal = lazy(() => import('./components/PartnerVerificationModal').then((m) => ({ default: m.PartnerVerificationModal })));
const PartnerPortalModal = lazy(() => import('./components/PartnerPortalModal').then((m) => ({ default: m.PartnerPortalModal })));
const AdminConsoleModal = lazy(() => import('./components/AdminConsoleModal').then((m) => ({ default: m.AdminConsoleModal })));
const VideoModal = lazy(() => import('../../partner-page/src/components/Modals').then((m) => ({ default: m.VideoModal })));
const ContactModal = lazy(() => import('../../partner-page/src/components/Modals').then((m) => ({ default: m.ContactModal })));
const CaseStudyModal = lazy(() => import('../../partner-page/src/components/Modals').then((m) => ({ default: m.CaseStudyModal })));
const PartnerAIAssistant = lazy(() => import('./components/PartnerAIAssistant').then((m) => ({ default: m.PartnerAIAssistant })));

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
      <SEOHead />

      <Navbar
        onOpenApply={() => handleOpenApply('gold')}
        onOpenVerify={() => handleOpenVerify('MSME-PT-8421')}
        onOpenPortal={() => setIsPortalOpen(true)}
        onOpenAdmin={() => setIsAdminOpen(true)}
        darkMode={darkMode}
        onToggleDarkMode={handleToggleDarkMode}
      />

      <main className="flex-1">
        {/* 1–3. Above-the-Fold Hero & Console Overview (Immediate Paint) */}
        <HeroSection
          onOpenApply={() => handleOpenApply('gold')}
          onOpenVerify={() => handleOpenVerify('MSME-PT-8421')}
        />

        <PartnerConsoleShowcase
          onOpenApply={() => handleOpenApply('gold')}
          onOpenPortal={() => setIsPortalOpen(true)}
        />

        <PartnerActivityTicker />

        {/* 4–24. Deferred Below-the-Fold Sections */}
        <LazySection id="tiers" minHeight={520}>
          <BadgeShowcaseSection
            onSelectTierToApply={(tier) => handleOpenApply(tier)}
            onOpenVerify={handleOpenVerify}
          />
        </LazySection>

        <LazySection minHeight={600}>
          <CommissionTiers onOpenApplyModal={handleOpenApplyFromTierString} />
        </LazySection>

        <LazySection minHeight={480}>
          <WhyPartnerSection onOpenApply={() => handleOpenApply('gold')} />
        </LazySection>

        <LazySection minHeight={520}>
          <HowItWorksSection onOpenApply={() => handleOpenApply('gold')} />
        </LazySection>

        <LazySection id="categories" minHeight={520}>
          <PartnerCategoriesSection
            onSelectCategoryToApply={(category) => handleOpenApply('gold', category)}
            onOpenContact={() => setIsContactOpen(true)}
          />
        </LazySection>

        <LazySection minHeight={480}>
          <AuditSoftwareSliderSection onOpenApply={() => handleOpenApply('gold')} />
        </LazySection>

        <LazySection id="community" minHeight={560}>
          <EventsCommunity onOpenEventRegister={handleRegisterEvent} />
        </LazySection>

        <LazySection id="videos" minHeight={560}>
          <VideoSection onPlayVideoModal={handlePlayVideo} />
        </LazySection>

        <LazySection minHeight={520}>
          <ComparisonTableSection
            onSelectTierToApply={(tier) => handleOpenApply(tier)}
          />
        </LazySection>

        <LazySection id="directory" minHeight={640}>
          <PartnerDirectorySection
            onVerifyPartnerCode={handleOpenVerify}
            onOpenApply={() => handleOpenApply('gold')}
          />
        </LazySection>

        <LazySection id="calculator" minHeight={560}>
          <CommissionCalculatorSection
            onOpenApplyWithTier={(tier) => handleOpenApply(tier)}
          />
        </LazySection>

        <LazySection id="academy" minHeight={640}>
          <TrainingAcademySection onOpenApply={() => handleOpenApply('gold')} />
        </LazySection>

        <LazySection id="impact" minHeight={520}>
          <PartnerImpactSection />
        </LazySection>

        <LazySection minHeight={480}>
          <SuccessStoriesSection />
        </LazySection>

        <LazySection id="partner-case-studies" minHeight={520}>
          <PartnerCaseStudiesSection
            onOpenCaseStudyModal={handleOpenCaseStudy}
            compact
          />
        </LazySection>

        <LazySection minHeight={420}>
          <TestimonialScroll />
        </LazySection>

        <LazySection id="partner-cta" minHeight={400}>
          <PartnerCta
            onOpenApplyModal={() => handleOpenApply('gold')}
            onOpenContactModal={() => setIsContactOpen(true)}
          />
        </LazySection>

        <LazySection id="partner-rewards" minHeight={440}>
          <PartnerReferralRewardsSection onOpenApply={() => handleOpenApply('gold')} />
        </LazySection>

        <LazySection minHeight={420}>
          <PartnerSocialWallSection />
        </LazySection>

        <LazySection minHeight={520}>
          <ResourcesSection onOpenApply={() => handleOpenApply('gold')} />
        </LazySection>

        <LazySection id="faq" minHeight={480}>
          <FAQSection onOpenContact={() => setIsContactOpen(true)} />
        </LazySection>

        <LazySection minHeight={340}>
          <FinalConversionSection
            onOpenApply={() => handleOpenApply('gold')}
            onOpenVerify={() => handleOpenVerify('MSME-PT-8421')}
          />
        </LazySection>
      </main>

      <LazySection minHeight={320}>
        <Footer
          onOpenApply={() => handleOpenApply('gold')}
          onOpenVerify={() => handleOpenVerify('MSME-PT-8421')}
        />
      </LazySection>

      {/* Modals (Only mounted & fetched when opened) */}
      {isApplyOpen && (
        <Suspense fallback={null}>
          <ApplicationModal
            isOpen={isApplyOpen}
            onClose={() => setIsApplyOpen(false)}
            initialCategory={applyInitialCategory}
            initialTier={applyInitialTier}
          />
        </Suspense>
      )}

      {isVerifyOpen && (
        <Suspense fallback={null}>
          <PartnerVerificationModal
            isOpen={isVerifyOpen}
            onClose={() => setIsVerifyOpen(false)}
            initialCode={verifyInitialCode}
          />
        </Suspense>
      )}

      {isPortalOpen && (
        <Suspense fallback={null}>
          <PartnerPortalModal
            isOpen={isPortalOpen}
            onClose={() => setIsPortalOpen(false)}
          />
        </Suspense>
      )}

      {isAdminOpen && (
        <Suspense fallback={null}>
          <AdminConsoleModal
            isOpen={isAdminOpen}
            onClose={() => setIsAdminOpen(false)}
          />
        </Suspense>
      )}

      {isContactOpen && (
        <Suspense fallback={null}>
          <ContactModal
            isOpen={isContactOpen}
            onClose={() => setIsContactOpen(false)}
          />
        </Suspense>
      )}

      {isVideoOpen && (
        <Suspense fallback={null}>
          <VideoModal
            video={activeVideo}
            isOpen={isVideoOpen}
            onClose={() => setIsVideoOpen(false)}
          />
        </Suspense>
      )}

      {isCaseStudyOpen && (
        <Suspense fallback={null}>
          <CaseStudyModal
            caseStudy={activeCaseStudy}
            isOpen={isCaseStudyOpen}
            onClose={() => setIsCaseStudyOpen(false)}
            onApply={() => handleOpenApply('gold')}
          />
        </Suspense>
      )}


      <Suspense fallback={null}>
        <PartnerAIAssistant
          onOpenApply={(tier) => handleOpenApply(tier || 'gold')}
          onOpenVerify={() => handleOpenVerify('MSME-PT-8421')}
          onOpenPortal={() => setIsPortalOpen(true)}
        />
      </Suspense>

      <StickyBottomCtaBar
        onOpenApply={() => handleOpenApply('gold')}
        onOpenVerify={() => handleOpenVerify('MSME-PT-8421')}
      />
    </div>
  );
}
