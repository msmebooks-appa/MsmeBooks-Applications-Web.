import React, { useState, useEffect, useMemo, useCallback, Suspense, lazy } from 'react';
import { FilterState, Partner, SuccessStoryScale } from './types';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { TrustStats } from './components/TrustStats';
import { INITIAL_CATEGORY_GROUPS } from '../../partner-reseller-portal/src/data/categoriesData';
import { PARTNERS_DATA } from './data/partnersData';
import { ThemeProvider } from './context/ThemeContext';
import { CurrencyProvider } from './context/CurrencyContext';
import { LanguageProvider, useLanguage } from './context/LanguageContext';
import { LiveSchedulingProvider } from './context/LiveSchedulingContext';
import { OfflineStatusIndicator } from './components/OfflineStatusIndicator';
import { recordPartnerInteraction, recordCategoryFilter } from './utils/browsingHistory';
import type { AnnouncementLogEntry } from './components/AccessibilityDevTreeSidebar';
import { filterAndSortPartners } from './utils/partnerFiltering';
import { LazySection } from '../../../shell/LazySection';

// Below-the-fold sections (lazy-loaded as viewport approaches)
const GlobalMapSection = lazy(() => import('./components/GlobalMapSection').then((m) => ({ default: m.GlobalMapSection })));
const AuditSoftwareIntegrationSection = lazy(() => import('./components/AuditSoftwareIntegrationSection').then((m) => ({ default: m.AuditSoftwareIntegrationSection })));
const DirectorySection = lazy(() => import('./components/DirectorySection').then((m) => ({ default: m.DirectorySection })));
const SmartMatchSection = lazy(() => import('./components/SmartMatchSection').then((m) => ({ default: m.SmartMatchSection })));
const IndustryDirectorySection = lazy(() => import('./components/IndustryDirectorySection').then((m) => ({ default: m.IndustryDirectorySection })));
const CountryDirectorySection = lazy(() => import('./components/CountryDirectorySection').then((m) => ({ default: m.CountryDirectorySection })));
const ClientSpotlight = lazy(() => import('./components/ClientSpotlight').then((m) => ({ default: m.ClientSpotlight })));
const ReviewsAndStoriesSection = lazy(() => import('./components/ReviewsAndStoriesSection').then((m) => ({ default: m.ReviewsAndStoriesSection })));
const WhyWorkWithPartnerSection = lazy(() => import('./components/WhyWorkWithPartnerSection').then((m) => ({ default: m.WhyWorkWithPartnerSection })));
const BecomePartnerSection = lazy(() => import('./components/BecomePartnerSection').then((m) => ({ default: m.BecomePartnerSection })));
const PartnerDashboardPreview = lazy(() => import('./components/PartnerDashboardPreview').then((m) => ({ default: m.PartnerDashboardPreview })));
const PartnerReferralSection = lazy(() => import('./components/PartnerReferralSection').then((m) => ({ default: m.PartnerReferralSection })));
const VideoAndAfricanDesignSection = lazy(() => import('./components/VideoAndAfricanDesignSection').then((m) => ({ default: m.VideoAndAfricanDesignSection })));
const CtaAndFaqSection = lazy(() => import('./components/CtaAndFaqSection').then((m) => ({ default: m.CtaAndFaqSection })));
const Footer = lazy(() => import('./components/Footer').then((m) => ({ default: m.Footer })));

// On-demand modals & floating tools (zero cost until clicked/opened)
const PartnerProfileModal = lazy(() => import('./components/PartnerProfileModal').then((m) => ({ default: m.PartnerProfileModal })));
const ContactPartnerModal = lazy(() => import('./components/InteractiveModals').then((m) => ({ default: m.ContactPartnerModal })));
const RequestConsultationModal = lazy(() => import('./components/InteractiveModals').then((m) => ({ default: m.RequestConsultationModal })));
const PartnerOnboardingModal = lazy(() => import('../../partner-reseller-portal/src/components/PartnerOnboardingModal').then((m) => ({ default: m.PartnerOnboardingModal })));
const PartnerInquiryChatModal = lazy(() => import('./components/PartnerInquiryChatModal').then((m) => ({ default: m.PartnerInquiryChatModal })));
const PartnerComparisonModal = lazy(() => import('./components/PartnerComparisonModal').then((m) => ({ default: m.PartnerComparisonModal })));
const PartnerComparisonDock = lazy(() => import('./components/PartnerComparisonDock').then((m) => ({ default: m.PartnerComparisonDock })));
const PartnerQRScannerModal = lazy(() => import('./components/PartnerQRScannerModal').then((m) => ({ default: m.PartnerQRScannerModal })));
const PartnerQRBadgeModal = lazy(() => import('./components/PartnerQRBadgeModal').then((m) => ({ default: m.PartnerQRBadgeModal })));
const FloatingAiChatAssistant = lazy(() => import('./components/FloatingAiChatAssistant').then((m) => ({ default: m.FloatingAiChatAssistant })));
const LiveSupportChat = lazy(() => import('./components/LiveSupportChat').then((m) => ({ default: m.LiveSupportChat })));
const AccessibilityDevTreeSidebar = lazy(() => import('./components/AccessibilityDevTreeSidebar').then((m) => ({ default: m.AccessibilityDevTreeSidebar })));

function DirectoryApp() {
  // Global filter state for partner discovery
  const initialFilters: FilterState = {
    search: '',
    country: '',
    city: '',
    partnerType: '',
    industry: '',
    service: '',
    level: '',
    language: '',
    businessSize: '',
    remoteOnly: false,
    verifiedOnly: false,
    availability: '',
    sortBy: 'recommended',
    quickFilters: [],
    successStoryScale: '',
    skill: '',
  };

  const [filters, setFilters] = useState<FilterState>(initialFilters);
  const [directoryFilteredSync, setDirectoryFilteredSync] = useState<{
    partners: Partner[];
    isFiltered: boolean;
  } | null>(null);

  const handleDirectoryFilteredChange = useCallback((partners: Partner[], isFiltered: boolean) => {
    setDirectoryFilteredSync({ partners, isFiltered });
  }, []);

  const activeFilteredPartners = useMemo(() => {
    return directoryFilteredSync?.partners ?? filterAndSortPartners(PARTNERS_DATA, filters);
  }, [directoryFilteredSync, filters]);

  const isDirectoryFiltered = useMemo(() => {
    if (directoryFilteredSync) return directoryFilteredSync.isFiltered;
    return Boolean(
      filters.search?.trim() ||
        filters.country ||
        filters.city ||
        filters.partnerType ||
        filters.industry ||
        filters.service ||
        filters.level ||
        filters.language ||
        filters.businessSize ||
        filters.remoteOnly ||
        filters.verifiedOnly ||
        filters.availability ||
        filters.successStoryScale ||
        filters.skill ||
        (filters.quickFilters && filters.quickFilters.length > 0)
    );
  }, [directoryFilteredSync, filters]);

  // Modal states
  const [selectedPartnerForProfile, setSelectedPartnerForProfile] = useState<Partner | null>(null);
  const [selectedPartnerForContact, setSelectedPartnerForContact] = useState<Partner | null>(null);
  const [selectedPartnerForConsultation, setSelectedPartnerForConsultation] = useState<Partner | null>(null);
  const [selectedPartnerForChat, setSelectedPartnerForChat] = useState<Partner | null>(null);
  const [becomePartnerModalOpen, setBecomePartnerModalOpen] = useState<boolean>(false);
  const [isQrScannerOpen, setIsQrScannerOpen] = useState<boolean>(false);
  const [qrBadgePartner, setQrBadgePartner] = useState<Partner | null>(null);

  // Side-by-side comparison state (up to 3 partners)
  const [selectedComparePartners, setSelectedComparePartners] = useState<Partner[]>([]);
  const [isComparisonModalOpen, setIsComparisonModalOpen] = useState<boolean>(false);

  // Deep-link from shared URL (?partner=slug-or-id or ?p=id)
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const partnerKey = params.get('partner') || params.get('p');
      if (partnerKey) {
        const target = PARTNERS_DATA.find(
          (p) => p.id.toLowerCase() === partnerKey.toLowerCase() || p.slug.toLowerCase() === partnerKey.toLowerCase()
        );
        if (target) {
          setSelectedPartnerForProfile(target);
          recordPartnerInteraction(target, 'view');
        }
      }
    }
  }, []);

  // Accessible Keyboard Navigation & Internal Dev Inspector State
  const [focusedMarkerId, setFocusedMarkerId] = useState<string | null>(null);
  const [announcementLogs, setAnnouncementLogs] = useState<AnnouncementLogEntry[]>([
    {
      id: 'init-1',
      timestamp: new Date().toLocaleTimeString(),
      message: 'System loaded: 20 partner pins ready for keyboard arrow navigation.',
      type: 'assertive',
    },
  ]);

  const handleLogAnnouncement = (msg: string) => {
    setAnnouncementLogs((prev) => [
      ...prev,
      {
        id: `ann-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        timestamp: new Date().toLocaleTimeString(),
        message: msg,
        type: 'assertive',
      },
    ]);
  };

  const handleToggleComparePartner = (partner: Partner) => {
    recordPartnerInteraction(partner, 'compare');
    setSelectedComparePartners((prev) => {
      const exists = prev.some((p) => p.id === partner.id);
      if (exists) {
        return prev.filter((p) => p.id !== partner.id);
      }
      if (prev.length >= 3) {
        return prev;
      }
      return [...prev, partner];
    });
  };

  const handleRemoveComparePartner = (partnerId: string) => {
    setSelectedComparePartners((prev) => prev.filter((p) => p.id !== partnerId));
  };

  const handleAddComparePartner = (partner: Partner) => {
    recordPartnerInteraction(partner, 'compare');
    setSelectedComparePartners((prev) => {
      if (prev.some((p) => p.id === partner.id)) return prev;
      if (prev.length >= 3) return prev;
      return [...prev, partner];
    });
  };

  const handleClearComparison = () => {
    setSelectedComparePartners([]);
  };

  const handleSelectPartnerForProfile = (partner: Partner) => {
    recordPartnerInteraction(partner, 'view');
    setSelectedPartnerForProfile(partner);
  };

  const handleSelectPartnerForContact = (partner: Partner) => {
    recordPartnerInteraction(partner, 'contact');
    setSelectedPartnerForContact(partner);
  };

  const handleSelectPartnerForConsultation = (partner: Partner) => {
    recordPartnerInteraction(partner, 'consultation');
    setSelectedPartnerForConsultation(partner);
  };

  const handleSelectPartnerForChat = (partner: Partner) => {
    recordPartnerInteraction(partner, 'contact');
    setSelectedPartnerForChat(partner);
  };

  // Filter handlers
  const handleUpdateFilters = (newFilters: Partial<FilterState>) => {
    if (newFilters.partnerType) {
      recordCategoryFilter(newFilters.partnerType);
    }
    setFilters(prev => ({ ...prev, ...newFilters }));
  };

  const handleResetFilters = () => {
    setFilters(initialFilters);
  };

  const scrollToDirectory = () => {
    const el = document.getElementById('directory');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleSelectCountry = (countryName: string) => {
    setFilters(prev => ({ ...prev, country: countryName }));
    scrollToDirectory();
  };

  const handleSelectIndustry = (industryName: string) => {
    setFilters(prev => ({ ...prev, industry: industryName }));
    scrollToDirectory();
  };

  const handleFilterBySuccessScale = (scale: SuccessStoryScale) => {
    setFilters(prev => ({ ...prev, successStoryScale: scale }));
    scrollToDirectory();
  };

  const handleSelectPartnerByName = (partnerName: string) => {
    const matched = PARTNERS_DATA.find((p) => 
      p.name.toLowerCase().includes(partnerName.toLowerCase()) || 
      partnerName.toLowerCase().includes(p.name.toLowerCase())
    );
    if (matched) {
      handleSelectPartnerForProfile(matched);
    } else {
      setFilters((prev) => ({ ...prev, search: partnerName }));
      scrollToDirectory();
    }
  };

  const { currentLanguage, setLanguage } = useLanguage();

  const scrollToSection = (sectionId: string) => {
    let el = document.getElementById(sectionId);
    if (!el && sectionId === 'partner-referrals') {
      el = document.getElementById('partner-referral');
    }
    if (!el && sectionId === 'partner-referral') {
      el = document.getElementById('partner-referrals');
    }
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleHeroSearchSubmit = (searchParams: {
    query: string;
    country: string;
    city: string;
    industry: string;
  }) => {
    setFilters(prev => ({
      ...prev,
      search: searchParams.query,
      country: searchParams.country || prev.country,
      city: searchParams.city || prev.city,
      industry: searchParams.industry || prev.industry,
    }));
    scrollToDirectory();
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#07162b] text-slate-900 dark:text-slate-100 font-sans selection:bg-lime-400 selection:text-slate-950 flex flex-col antialiased transition-colors duration-300">
      
      {/* 1. Header / Sticky Navbar */}
      <Navbar 
        onOpenBecomePartner={() => setBecomePartnerModalOpen(true)}
        onNavigateSection={scrollToSection}
        currentLanguage={currentLanguage}
        onChangeLanguage={setLanguage}
        onOpenQRScanner={() => setIsQrScannerOpen(true)}
      />

      {/* 2. Hero Section with Search Panel & Autocomplete */}
      <HeroSection
        onSearchSubmit={handleHeroSearchSubmit}
        onOpenSmartMatch={() => scrollToSection('smart-match')}
        activeCountry={filters.country}
        activeCity={filters.city}
        onLocateNearMe={(country, city) => {
          setFilters((prev) => ({
            ...prev,
            country,
            city,
          }));
          scrollToDirectory();
        }}
      />

      {/* 3. Trust Statistics Strip */}
      <TrustStats />

      {/* 4. Global Partner Interactive Map */}
      <LazySection id="map-section" minHeight={640}>
        <GlobalMapSection
          filteredPartners={activeFilteredPartners}
          isDirectoryFiltered={isDirectoryFiltered}
          onResetDirectoryFilters={handleResetFilters}
          onSelectCountry={handleSelectCountry}
          onSelectPartner={handleSelectPartnerForProfile}
          onContactPartner={handleSelectPartnerForContact}
          onOpenBecomePartner={() => setBecomePartnerModalOpen(true)}
          focusedPartnerId={focusedMarkerId}
          onFocusedPartnerChange={setFocusedMarkerId}
          onLogAnnouncement={handleLogAnnouncement}
          onSyncLocationFilters={(country, city) => {
            setFilters((prev) => ({ ...prev, country, city }));
          }}
        />
      </LazySection>

      {/* 4b. Audit Software Integration Dual Sliding Logo Showcase (25 software platforms) */}
      <LazySection minHeight={360}>
        <AuditSoftwareIntegrationSection />
      </LazySection>

      {/* 5, 6, 7. Core Directory, Partner Levels & Cards Grid */}
      <LazySection id="directory" minHeight={900}>
        <DirectorySection
          filters={filters}
          onUpdateFilters={handleUpdateFilters}
          onApplyFilters={(preset) => {
            if (preset.partnerType) {
              recordCategoryFilter(preset.partnerType);
            }
            setFilters(preset);
            scrollToDirectory();
          }}
          onResetFilters={handleResetFilters}
          onSelectPartner={handleSelectPartnerForProfile}
          onContactPartner={handleSelectPartnerForContact}
          onRequestConsultation={handleSelectPartnerForConsultation}
          selectedComparePartners={selectedComparePartners}
          onToggleComparePartner={handleToggleComparePartner}
          onOpenComparisonModal={() => setIsComparisonModalOpen(true)}
          onOpenQrBadge={(partner) => setQrBadgePartner(partner)}
          onOpenQRScanner={() => setIsQrScannerOpen(true)}
          onAskQuestion={handleSelectPartnerForChat}
          onFilteredPartnersChange={handleDirectoryFilteredChange}
        />
      </LazySection>

      {/* 8. Smart "Best Match" Matching Engine */}
      <LazySection id="smart-match" minHeight={520}>
        <SmartMatchSection
          onSelectPartner={handleSelectPartnerForProfile}
          onContactPartner={handleSelectPartnerForContact}
        />
      </LazySection>

      {/* 9. Industry Directory (18 visual categories) */}
      <LazySection minHeight={480}>
        <IndustryDirectorySection onSelectIndustry={handleSelectIndustry} />
      </LazySection>

      {/* 10. Country Directory Grid */}
      <LazySection minHeight={420}>
        <CountryDirectorySection onSelectCountry={handleSelectCountry} />
      </LazySection>

      {/* 11 & 12. Client Spotlight: SME Success Stories & Video Testimonials */}
      <LazySection minHeight={520}>
        <ClientSpotlight
          onOpenDirectory={scrollToDirectory}
          onSelectPartnerByName={handleSelectPartnerByName}
        />
      </LazySection>

      {/* 13 & 14. Reviews & Success Transformation Stories */}
      <LazySection minHeight={520}>
        <ReviewsAndStoriesSection 
          onOpenDirectory={scrollToDirectory} 
          onFilterByScale={handleFilterBySuccessScale}
        />
      </LazySection>

      {/* 15. Why Work With A Partner */}
      <LazySection minHeight={460}>
        <WhyWorkWithPartnerSection
          onOpenDirectory={scrollToDirectory}
          onOpenBecomePartner={() => setBecomePartnerModalOpen(true)}
        />
      </LazySection>

      {/* 16 & 17. Become a Partner & Benefits */}
      <LazySection minHeight={480}>
        <BecomePartnerSection
          onOpenBecomePartnerModal={() => setBecomePartnerModalOpen(true)}
        />
      </LazySection>

      {/* 18. Partner Dashboard Preview */}
      <LazySection minHeight={480}>
        <PartnerDashboardPreview />
      </LazySection>

      {/* 18b. Partner Referral & Rewards Dashboard */}
      <LazySection id="partner-referrals" minHeight={460}>
        <PartnerReferralSection onOpenDirectory={scrollToDirectory} />
      </LazySection>

      {/* 19 & 20. Video Section & African-First Global Design */}
      <LazySection minHeight={480}>
        <VideoAndAfricanDesignSection />
      </LazySection>

      {/* 21 & 22. Full-Width CTA & FAQ Section */}
      <LazySection minHeight={480}>
        <CtaAndFaqSection
          onOpenDirectory={scrollToDirectory}
          onOpenBecomePartner={() => setBecomePartnerModalOpen(true)}
        />
      </LazySection>

      {/* 23. Comprehensive Footer */}
      <LazySection minHeight={360}>
        <Footer
          onOpenDirectory={scrollToDirectory}
          onOpenBecomePartner={() => setBecomePartnerModalOpen(true)}
        />
      </LazySection>

      {/* Modals (mounted on demand) */}
      <Suspense fallback={null}>
        {selectedPartnerForProfile && (
          <PartnerProfileModal
            partner={selectedPartnerForProfile}
            onClose={() => setSelectedPartnerForProfile(null)}
            onContactPartner={(p) => {
              setSelectedPartnerForProfile(null);
              setSelectedPartnerForContact(p);
            }}
            onRequestConsultation={(p) => {
              setSelectedPartnerForProfile(null);
              setSelectedPartnerForConsultation(p);
            }}
            onOpenQrBadge={(p) => setQrBadgePartner(p)}
            onAskQuestion={(p) => {
              setSelectedPartnerForProfile(null);
              handleSelectPartnerForChat(p);
            }}
          />
        )}

        {becomePartnerModalOpen && (
          <PartnerOnboardingModal
            isOpen={becomePartnerModalOpen}
            onClose={() => setBecomePartnerModalOpen(false)}
            categoryGroups={INITIAL_CATEGORY_GROUPS}
            onApplicationCompleted={() => {}}
          />
        )}

        {selectedPartnerForContact && (
          <ContactPartnerModal
            partner={selectedPartnerForContact}
            onClose={() => setSelectedPartnerForContact(null)}
          />
        )}

        {selectedPartnerForConsultation && (
          <RequestConsultationModal
            partner={selectedPartnerForConsultation}
            onClose={() => setSelectedPartnerForConsultation(null)}
          />
        )}

        {/* Dedicated Partner Inquiry Chat Modal */}
        {selectedPartnerForChat && (
          <PartnerInquiryChatModal
            partner={selectedPartnerForChat}
            isOpen={Boolean(selectedPartnerForChat)}
            onClose={() => setSelectedPartnerForChat(null)}
            onRequestConsultation={(p) => {
              setSelectedPartnerForChat(null);
              handleSelectPartnerForConsultation(p);
            }}
            onViewProfile={(p) => {
              setSelectedPartnerForChat(null);
              handleSelectPartnerForProfile(p);
            }}
          />
        )}

        {/* Side-by-Side Partner Comparison Modal */}
        {isComparisonModalOpen && (
          <PartnerComparisonModal
            isOpen={isComparisonModalOpen}
            onClose={() => setIsComparisonModalOpen(false)}
            selectedPartners={selectedComparePartners}
            allPartners={PARTNERS_DATA}
            activeFilterCategory={filters.partnerType}
            onRemovePartner={handleRemoveComparePartner}
            onAddPartner={handleAddComparePartner}
            onClearAll={handleClearComparison}
            onSelectPartnerForProfile={(p) => {
              setIsComparisonModalOpen(false);
              handleSelectPartnerForProfile(p);
            }}
            onContactPartner={(p) => {
              setIsComparisonModalOpen(false);
              handleSelectPartnerForContact(p);
            }}
            onRequestConsultation={(p) => {
              setIsComparisonModalOpen(false);
              handleSelectPartnerForConsultation(p);
            }}
          />
        )}

        {/* Persistent Bottom Comparison Dock */}
        {selectedComparePartners.length > 0 && (
          <PartnerComparisonDock
            selectedPartners={selectedComparePartners}
            onRemovePartner={handleRemoveComparePartner}
            onClearAll={handleClearComparison}
            onOpenModal={() => setIsComparisonModalOpen(true)}
          />
        )}

        {/* Partner Physical Badge & Business Card QR Scanner Modal */}
        {isQrScannerOpen && (
          <PartnerQRScannerModal
            isOpen={isQrScannerOpen}
            onClose={() => setIsQrScannerOpen(false)}
            onSelectPartner={(partner) => {
              handleSelectPartnerForProfile(partner);
            }}
            onSearchDirectory={(term) => {
              setFilters((prev) => ({ ...prev, search: term }));
              scrollToDirectory();
            }}
          />
        )}

        {/* Partner Scannable Digital Badge / QR Business Card Modal */}
        {qrBadgePartner && (
          <PartnerQRBadgeModal
            partner={qrBadgePartner}
            isOpen={Boolean(qrBadgePartner)}
            onClose={() => setQrBadgePartner(null)}
            onOpenScanner={() => {
              setQrBadgePartner(null);
              setIsQrScannerOpen(true);
            }}
          />
        )}

        {/* Floating AI Chat Assistant */}
        <FloatingAiChatAssistant
          partners={PARTNERS_DATA}
          onSelectPartner={handleSelectPartnerForProfile}
          onContactPartner={handleSelectPartnerForContact}
          onRequestConsultation={handleSelectPartnerForConsultation}
          onApplyFilters={(newFilters) => {
            handleUpdateFilters(newFilters);
            scrollToDirectory();
          }}
        />

        {/* Floating Live Chat Support Desk Icon & Help Dialog */}
        <LiveSupportChat
          onSelectPartner={handleSelectPartnerForProfile}
          onContactPartner={handleSelectPartnerForContact}
          onRequestConsultation={handleSelectPartnerForConsultation}
          onOpenBecomePartner={() => setBecomePartnerModalOpen(true)}
          onScrollToDirectory={scrollToDirectory}
        />

        {/* Internal Development Debugging Tool: Accessible Navigation Tree & Sequence Inspector */}
        <AccessibilityDevTreeSidebar
          onFocusMarker={(partnerId) => {
            setFocusedMarkerId(partnerId);
            scrollToSection('map-section');
          }}
          onSelectPartner={handleSelectPartnerForProfile}
          announcementLogs={announcementLogs}
          onClearLogs={() => setAnnouncementLogs([])}
          currentFocusedMarkerId={focusedMarkerId}
          filteredPartners={activeFilteredPartners}
        />
      </Suspense>



      {/* Offline Status Connectivity Banner */}
      <OfflineStatusIndicator />

    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <CurrencyProvider>
          <LiveSchedulingProvider>
            <DirectoryApp />
          </LiveSchedulingProvider>
        </CurrencyProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
}
