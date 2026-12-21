import React, { useState, useEffect, useRef, Suspense, lazy } from 'react';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { SmartServiceMatcher } from './components/SmartServiceMatcher';
import { AskExpertFAB } from './components/AskExpertFAB';
import { autoDetectUserCountry } from './utils/geolocation';
import {
  UserProfileSettings,
  USER_SETTINGS_CHANGED_EVENT,
  getUserSettings,
} from './utils/biometricAuth';

import { ServiceItem, ServicePackage, SERVICES_CATALOGUE } from './data/servicesData';
import { ProfessionalFirm } from './data/firmsData';
import { BookingRecord, INITIAL_DEMO_BOOKINGS } from './types/booking';
import { LazySection } from '../../../shell/LazySection';

// Below-the-fold sections (lazy-loaded as viewport approaches)
const ServiceMarketplace = lazy(() => import('./components/ServiceMarketplace').then((m) => ({ default: m.ServiceMarketplace })));
const FirmDirectory = lazy(() => import('./components/FirmDirectory').then((m) => ({ default: m.FirmDirectory })));
const SubscriptionPricingSection = lazy(() => import('./components/SubscriptionPricingSection').then((m) => ({ default: m.SubscriptionPricingSection })));
const IndustrySolutionsSection = lazy(() => import('./components/IndustrySolutionsSection').then((m) => ({ default: m.IndustrySolutionsSection })));
const HowItWorksSection = lazy(() => import('./components/HowItWorksSection').then((m) => ({ default: m.HowItWorksSection })));
const WhyChooseSection = lazy(() => import('./components/WhyChooseSection').then((m) => ({ default: m.WhyChooseSection })));
const ServiceCostEstimator = lazy(() => import('./components/ServiceCostEstimator').then((m) => ({ default: m.ServiceCostEstimator })));
const CommunityForumSection = lazy(() => import('./components/CommunityForumSection').then((m) => ({ default: m.CommunityForumSection })));
const BecomeProviderSection = lazy(() => import('./components/BecomeProviderSection').then((m) => ({ default: m.BecomeProviderSection })));
const TestimonialsSection = lazy(() => import('./components/TestimonialsSection').then((m) => ({ default: m.TestimonialsSection })));
const FAQSection = lazy(() => import('./components/FAQSection').then((m) => ({ default: m.FAQSection })));
const ConversionBanner = lazy(() => import('./components/ConversionBanner').then((m) => ({ default: m.ConversionBanner })));
const Footer = lazy(() => import('./components/Footer').then((m) => ({ default: m.Footer })));

// On-demand modals & floating widgets (keeps firebase, jspdf & portal dashboards off initial load!)
const LiveChatWidget = lazy(() => import('./components/LiveChatWidget').then((m) => ({ default: m.LiveChatWidget })));
const SocialProofToast = lazy(() => import('./components/SocialProofToast').then((m) => ({ default: m.SocialProofToast })));
const ServiceDetailModal = lazy(() => import('./components/ServiceDetailModal').then((m) => ({ default: m.ServiceDetailModal })));
const BookingModal = lazy(() => import('./components/BookingModal').then((m) => ({ default: m.BookingModal })));
const CustomerDashboardModal = lazy(() => import('./components/CustomerDashboardModal').then((m) => ({ default: m.CustomerDashboardModal })));
const ProviderPortalModal = lazy(() => import('./components/ProviderPortalModal').then((m) => ({ default: m.ProviderPortalModal })));
const AdminPortalModal = lazy(() => import('./components/AdminPortalModal').then((m) => ({ default: m.AdminPortalModal })));
const PartnerRegistrationModal = lazy(() => import('./components/PartnerRegistrationModal').then((m) => ({ default: m.PartnerRegistrationModal })));
const BusinessToolkitModal = lazy(() => import('./components/BusinessToolkitModal').then((m) => ({ default: m.BusinessToolkitModal })));
const AskExpertModal = lazy(() => import('./components/AskExpertModal').then((m) => ({ default: m.AskExpertModal })));
const EmailInboxModal = lazy(() => import('./components/EmailInboxModal').then((m) => ({ default: m.EmailInboxModal })));
const UserSettingsModal = lazy(() => import('./components/UserSettingsModal').then((m) => ({ default: m.UserSettingsModal })));
const BiometricAuthModal = lazy(() => import('./components/BiometricAuthModal').then((m) => ({ default: m.BiometricAuthModal })));

export default function App() {
  const [activeTab, setActiveTab] = useState('hero');
  const [selectedCountry, setSelectedCountry] = useState(() => {
    try {
      return localStorage.getItem('msmebooks_selected_country') || 'Nigeria';
    } catch {
      return 'Nigeria';
    }
  });
  const [geoDetectedToast, setGeoDetectedToast] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState('All');
  
  const [searchFilter, setSearchFilter] = useState({
    query: '',
    category: 'All',
    mode: 'All Modes',
  });

  // Modal Visibility States
  const [selectedServiceForDetail, setSelectedServiceForDetail] = useState<ServiceItem | null>(null);
  
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
  const [bookingService, setBookingService] = useState<ServiceItem | null>(null);
  const [bookingPackage, setBookingPackage] = useState<ServicePackage | null>(null);
  const [bookingFirm, setBookingFirm] = useState<ProfessionalFirm | null>(null);
  const [bookingDate, setBookingDate] = useState<string | undefined>(undefined);
  const [bookingTimeSlot, setBookingTimeSlot] = useState<string | undefined>(undefined);
  const [bookingNotes, setBookingNotes] = useState<string | undefined>(undefined);

  const [isMyBookingsOpen, setIsMyBookingsOpen] = useState(false);
  const [isProviderPortalOpen, setIsProviderPortalOpen] = useState(false);
  const [isAdminPortalOpen, setIsAdminPortalOpen] = useState(false);
  const [isRegisterFirmOpen, setIsRegisterFirmOpen] = useState(false);
  const [isToolkitOpen, setIsToolkitOpen] = useState(false);

  useEffect(() => {
    const onOpenToolkit = () => setIsToolkitOpen(true);
    const onOpenProvider = () => setIsProviderPortalOpen(true);
    const onOpenAdmin = () => setIsAdminPortalOpen(true);
    window.addEventListener('msme:open-prof-toolkit', onOpenToolkit);
    window.addEventListener('msme:open-prof-provider', onOpenProvider);
    window.addEventListener('msme:open-prof-admin', onOpenAdmin);
    return () => {
      window.removeEventListener('msme:open-prof-toolkit', onOpenToolkit);
      window.removeEventListener('msme:open-prof-provider', onOpenProvider);
      window.removeEventListener('msme:open-prof-admin', onOpenAdmin);
    };
  }, []);
  const [isAskExpertOpen, setIsAskExpertOpen] = useState(false);
  const [isEmailInboxOpen, setIsEmailInboxOpen] = useState(false);
  const [isUserSettingsOpen, setIsUserSettingsOpen] = useState(false);
  const [isBiometricPromptOpen, setIsBiometricPromptOpen] = useState(false);
  const [userSettings, setUserSettings] = useState<UserProfileSettings>(() => getUserSettings());
  const [viewEmailId, setViewEmailId] = useState<string | undefined>(undefined);
  const [lastUserBooking, setLastUserBooking] = useState<BookingRecord | null>(null);

  // Bookings list stored in state & localStorage
  const [bookings, setBookings] = useState<BookingRecord[]>(() => {
    try {
      const stored = localStorage.getItem('msmebooks_client_bookings');
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const hasPending = parsed.some((b: BookingRecord) => 
            b.status === 'Pending Review' || 
            (b.status as string) === 'Pending' || 
            b.paymentStatus === 'Pending Payment'
          );
          if (!hasPending) {
            const demoPending = INITIAL_DEMO_BOOKINGS.find(b => b.status === 'Pending Review');
            if (demoPending && !parsed.some((b: BookingRecord) => b.id === demoPending.id)) {
              return [demoPending, ...parsed];
            }
          }
          return parsed;
        }
      }
    } catch (e) {
      console.error(e);
    }
    return INITIAL_DEMO_BOOKINGS;
  });

  const hasSyncedAutoInvoicesRef = useRef(false);

  useEffect(() => {
    try {
      localStorage.setItem('msmebooks_client_bookings', JSON.stringify(bookings));
    } catch (e) {
      console.error(e);
    }
    const shouldNotify = hasSyncedAutoInvoicesRef.current;
    hasSyncedAutoInvoicesRef.current = true;
    // Defer PDF auto-invoice generation until idle so jsPDF never loads during initial paint
    if (!bookings.some((b) => b.status === 'Completed')) return;
    let cancelled = false;
    const run = () => {
      if (cancelled) return;
      import('./utils/autoInvoiceService')
        .then(({ syncAutoInvoicesForCompletedBookings }) => {
          if (!cancelled) {
            syncAutoInvoicesForCompletedBookings(bookings, { notify: shouldNotify });
          }
        })
        .catch(() => {
          // Ignore optional background invoice sync error
        });
    };
    const timer = window.setTimeout(run, shouldNotify ? 200 : 2500);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [bookings]);

  useEffect(() => {
    const handleSyncBookings = () => {
      try {
        const stored = localStorage.getItem('msmebooks_client_bookings');
        if (stored) {
          const parsed = JSON.parse(stored);
          if (Array.isArray(parsed)) {
            setBookings(parsed);
          }
        }
      } catch (e) {
        console.error(e);
      }
    };

    window.addEventListener('msmebooks_bookings_changed', handleSyncBookings);
    window.addEventListener('storage', handleSyncBookings);
    return () => {
      window.removeEventListener('msmebooks_bookings_changed', handleSyncBookings);
      window.removeEventListener('storage', handleSyncBookings);
    };
  }, []);

  useEffect(() => {
    const syncUserSettings = () => {
      setUserSettings(getUserSettings());
    };
    window.addEventListener(USER_SETTINGS_CHANGED_EVENT, syncUserSettings);
    window.addEventListener('storage', syncUserSettings);
    return () => {
      window.removeEventListener(USER_SETTINGS_CHANGED_EVENT, syncUserSettings);
      window.removeEventListener('storage', syncUserSettings);
    };
  }, []);

  const handleOpenCustomerDashboard = () => {
    if (userSettings.biometricEnabled && userSettings.requireBiometricOnDashboardOpen) {
      setIsBiometricPromptOpen(true);
      return;
    }
    setIsMyBookingsOpen(true);
  };

  const handleBiometricQuickAccess = () => {
    if (userSettings.biometricEnabled) {
      setIsBiometricPromptOpen(true);
    } else {
      setIsUserSettingsOpen(true);
    }
  };

  // Service Worker notification click listener (opens Customer Dashboard modal)
  useEffect(() => {
    if (typeof window !== 'undefined' && window.location.search.includes('openBookings=true')) {
      setIsMyBookingsOpen(true);
    }

    if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
      const handleSwMessage = (event: MessageEvent) => {
        if (event.data && event.data.type === 'OPEN_CUSTOMER_BOOKINGS') {
          setIsMyBookingsOpen(true);
        }
      };

      navigator.serviceWorker.addEventListener('message', handleSwMessage);
      return () => {
        navigator.serviceWorker.removeEventListener('message', handleSwMessage);
      };
    }
  }, []);

  // Browser Geolocation auto-detection on mount if no preference previously chosen
  useEffect(() => {
    try {
      const storedCountry = localStorage.getItem('msmebooks_selected_country');
      if (!storedCountry) {
        autoDetectUserCountry().then((detected) => {
          if (detected && detected.country) {
            setSelectedCountry(detected.country);
            localStorage.setItem('msmebooks_selected_country', detected.country);
            setGeoDetectedToast(`📍 Auto-detected location: ${detected.country}. Regional currency & compliance calendar synced.`);
            const timer = setTimeout(() => {
              setGeoDetectedToast(null);
            }, 6000);
            return () => clearTimeout(timer);
          }
        });
      }
    } catch (e) {
      console.error(e);
    }
  }, []);

  const handleSelectCountry = (country: string) => {
    setSelectedCountry(country);
    try {
      localStorage.setItem('msmebooks_selected_country', country);
    } catch (e) {
      console.error(e);
    }
  };

  // Handler for Hero Search Submit
  const handleHeroSearch = (query: string, category: string, mode: string) => {
    setSearchFilter({ query, category, mode });
    if (category && category !== 'All') {
      setSelectedCategory(category);
    }
    setActiveTab('services-catalogue');
  };

  // Open Service Detail
  const handleOpenServiceDetail = (service: ServiceItem) => {
    setSelectedServiceForDetail(service);
  };

  // Open Booking Workflow
  const handleOpenBooking = (
    service: ServiceItem,
    selectedPkg?: ServicePackage,
    selectedFirm?: ProfessionalFirm,
    prefilledDate?: string,
    prefilledTimeSlot?: string,
    userNotes?: string
  ) => {
    setBookingService(service);
    setBookingPackage(selectedPkg || service.packages[0]);
    setBookingFirm(selectedFirm || null);
    setBookingDate(prefilledDate);
    setBookingTimeSlot(prefilledTimeSlot);
    setBookingNotes(userNotes);
    setIsBookingModalOpen(true);
    setSelectedServiceForDetail(null);
  };

  // Open Booking with Firm from Directory
  const handleBookWithFirm = (
    service: ServiceItem,
    firm: ProfessionalFirm,
    prefilledDate?: string,
    prefilledTimeSlot?: string
  ) => {
    setBookingService(service);
    setBookingPackage(service.packages[0]);
    setBookingFirm(firm);
    setBookingDate(prefilledDate);
    setBookingTimeSlot(prefilledTimeSlot);
    setIsBookingModalOpen(true);
  };

  // Save Confirmed Booking
  const handleBookingConfirmed = (newBooking: BookingRecord) => {
    setBookings(prev => [newBooking, ...prev]);
    setLastUserBooking(newBooking);
  };

  // Reschedule Booking Date (without canceling)
  const handleRescheduleBooking = (bookingId: string, newDate: string, newTimeSlot?: string) => {
    setBookings(prev => prev.map(b => {
      if (b.id === bookingId) {
        return {
          ...b,
          appointmentDate: newDate,
          ...(newTimeSlot ? { timeSlot: newTimeSlot } : {}),
        };
      }
      return b;
    }));
  };

  // Cancel Booking
  const handleCancelBooking = (bookingId: string) => {
    setBookings(prev => prev.filter(b => b.id !== bookingId));
  };

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen bg-[var(--theme-bg)] text-[var(--theme-text)] flex flex-col antialiased transition-[background-color,color] duration-[var(--theme-transition-duration)] ease-[cubic-bezier(0.4,0,0.2,1)]">
      {/* Global Navigation Header */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        selectedCountry={selectedCountry}
        setSelectedCountry={handleSelectCountry}
        bookingCount={bookings.filter(b => b.status !== 'Completed').length}
        onOpenMyBookings={handleOpenCustomerDashboard}
        onOpenProviderPortal={() => setIsProviderPortalOpen(true)}
        onOpenAdminPortal={() => setIsAdminPortalOpen(true)}
        onOpenRegisterFirm={() => setIsRegisterFirmOpen(true)}
        onOpenToolkit={() => setIsToolkitOpen(true)}
        onOpenEmailInbox={() => {
          setViewEmailId(undefined);
          setIsEmailInboxOpen(true);
        }}
        userSettings={userSettings}
        onOpenUserSettings={() => setIsUserSettingsOpen(true)}
        onBiometricQuickAccess={handleBiometricQuickAccess}
      />

      <main className="flex-1">
        {/* Section 3: Hero Section */}
        <HeroSection
          onSearch={handleHeroSearch}
          onExploreClick={() => scrollToSection('services-catalogue')}
          onFindFirmClick={() => scrollToSection('firms-directory')}
          onQuickBookClick={() => handleOpenBooking(SERVICES_CATALOGUE[0])}
        />

        {/* Section 23: Smart AI Service Recommendation Assistant */}
        <SmartServiceMatcher
          onSelectService={handleOpenServiceDetail}
          onBookWithFirm={handleBookWithFirm}
        />

        {/* Section 4 & 5: Services Catalogue & Marketplace */}
        <LazySection id="services-catalogue" minHeight={720}>
          <ServiceMarketplace
            selectedCategory={selectedCategory}
            setSelectedCategory={setSelectedCategory}
            selectedCountry={selectedCountry}
            onSelectService={handleOpenServiceDetail}
            onBookService={handleOpenBooking}
            searchFilter={searchFilter}
          />
        </LazySection>

        {/* Section 7: Professional Firms & Consultant Directory */}
        <LazySection id="firms-directory" minHeight={680}>
          <FirmDirectory
            onBookWithFirm={handleBookWithFirm}
            selectedCountry={selectedCountry}
          />
        </LazySection>

        {/* Section: Professional Business & Partner Showcase Subscriptions */}
        <LazySection minHeight={520}>
          <SubscriptionPricingSection
            selectedCountry={selectedCountry}
            onOpenMyBookings={handleOpenCustomerDashboard}
          />
        </LazySection>

        {/* Section 4 Category I: Industry-Specific Solutions */}
        <LazySection minHeight={480}>
          <IndustrySolutionsSection
            onSelectService={handleOpenServiceDetail}
            onBookService={handleOpenBooking}
          />
        </LazySection>

        {/* Section 11: How It Works (4-Step Workflow) */}
        <LazySection minHeight={440}>
          <HowItWorksSection
            onExploreClick={() => scrollToSection('services-catalogue')}
          />
        </LazySection>

        {/* Section 12: Why Choose MsmeBooks? */}
        <LazySection minHeight={420}>
          <WhyChooseSection />
        </LazySection>

        {/* Interactive Service Cost Estimator */}
        <div id="service-cost-estimator">
          <LazySection minHeight={520}>
            <ServiceCostEstimator onBookEstimatedService={(srv) => handleOpenBooking(srv)} />
          </LazySection>
        </div>

        {/* Professional Community Forum & Technical Q&A */}
        <div id="community-forum">
          <LazySection minHeight={520}>
            <CommunityForumSection onAskQuestionClick={() => setIsAskExpertOpen(true)} />
          </LazySection>
        </div>

        {/* Section 13: Become a Service Provider & Partner Tiers */}
        <LazySection minHeight={440}>
          <BecomeProviderSection
            onRegisterClick={() => setIsRegisterFirmOpen(true)}
          />
        </LazySection>

        {/* Section 15: Authentic SME Testimonials & Success Stories */}
        <LazySection minHeight={440}>
          <TestimonialsSection />
        </LazySection>

        {/* Section 16: Comprehensive FAQs (25 Questions) */}
        <LazySection minHeight={480}>
          <FAQSection />
        </LazySection>

        {/* Section 17: Final Conversion Section */}
        <LazySection minHeight={340}>
          <ConversionBanner
            onExploreClick={() => scrollToSection('services-catalogue')}
            onFindFirmClick={() => scrollToSection('firms-directory')}
          />
        </LazySection>
      </main>

      {/* Global Footer */}
      <LazySection minHeight={360}>
        <Footer
          onNavClick={scrollToSection}
          onOpenRegisterFirm={() => setIsRegisterFirmOpen(true)}
          onOpenProviderPortal={() => setIsProviderPortalOpen(true)}
          selectedCountry={selectedCountry}
        />
      </LazySection>

      {/* Persistent 'Ask an Expert' Floating Action Button (FAB) */}
      <AskExpertFAB onClick={() => setIsAskExpertOpen(true)} />


      {/* On-Demand Modals & Floating Assistants */}
      <Suspense fallback={null}>
        <LiveChatWidget onNavigateToServices={() => scrollToSection('services-catalogue')} />
        <SocialProofToast lastUserBooking={lastUserBooking} />

        {/* 1. Service Detail Modal */}
        {selectedServiceForDetail && (
          <ServiceDetailModal
            service={selectedServiceForDetail}
            onClose={() => setSelectedServiceForDetail(null)}
            onBookService={handleOpenBooking}
            onSelectFirm={(firm) => {
              if (selectedServiceForDetail) {
                handleBookWithFirm(selectedServiceForDetail, firm);
              }
            }}
          />
        )}

        {/* 2. Interactive 5-Step Booking Modal */}
        {isBookingModalOpen && (
          <BookingModal
            isOpen={isBookingModalOpen}
            onClose={() => setIsBookingModalOpen(false)}
            initialService={bookingService}
            initialPackage={bookingPackage}
            initialFirm={bookingFirm}
            initialDate={bookingDate}
            initialTimeSlot={bookingTimeSlot}
            initialRequirements={bookingNotes}
            onBookingConfirmed={handleBookingConfirmed}
            onViewConfirmationEmail={(emailId) => {
              setViewEmailId(emailId);
              setIsEmailInboxOpen(true);
            }}
          />
        )}

        {/* 3. Customer Dashboard Modal ("My Bookings") */}
        {isMyBookingsOpen && (
          <CustomerDashboardModal
            isOpen={isMyBookingsOpen}
            onClose={() => setIsMyBookingsOpen(false)}
            bookings={bookings}
            onCancelBooking={handleCancelBooking}
            onRescheduleBooking={handleRescheduleBooking}
            userCountry={selectedCountry}
            onNewBookingClick={() => {
              setIsMyBookingsOpen(false);
              handleOpenBooking(SERVICES_CATALOGUE[0]);
            }}
          />
        )}

        {/* 4. Provider Management Portal Modal */}
        {isProviderPortalOpen && (
          <ProviderPortalModal
            isOpen={isProviderPortalOpen}
            onClose={() => setIsProviderPortalOpen(false)}
          />
        )}

        {/* 5. MsmeBooks Platform Admin Portal Modal */}
        {isAdminPortalOpen && (
          <AdminPortalModal
            isOpen={isAdminPortalOpen}
            onClose={() => setIsAdminPortalOpen(false)}
          />
        )}

        {/* 6. Partner Firm Registration Modal */}
        {isRegisterFirmOpen && (
          <PartnerRegistrationModal
            isOpen={isRegisterFirmOpen}
            onClose={() => setIsRegisterFirmOpen(false)}
          />
        )}

        {/* 7. Ask an Expert Technical Inquiry Modal */}
        {isAskExpertOpen && (
          <AskExpertModal
            isOpen={isAskExpertOpen}
            onClose={() => setIsAskExpertOpen(false)}
          />
        )}

        {/* 8. Downloadable SME Business Toolkit Modal */}
        {isToolkitOpen && (
          <BusinessToolkitModal
            isOpen={isToolkitOpen}
            onClose={() => setIsToolkitOpen(false)}
          />
        )}

        {/* 9. Booking Confirmation Email Notification & Transaction Vault Modal */}
        {isEmailInboxOpen && (
          <EmailInboxModal
            isOpen={isEmailInboxOpen}
            onClose={() => setIsEmailInboxOpen(false)}
            initialSelectedEmailId={viewEmailId}
          />
        )}

        {/* 10. User Settings & Biometric Security Modal */}
        {isUserSettingsOpen && (
          <UserSettingsModal
            isOpen={isUserSettingsOpen}
            onClose={() => setIsUserSettingsOpen(false)}
            settings={userSettings}
            onSettingsChange={setUserSettings}
            onOpenCustomerDashboardWithBiometrics={() => setIsBiometricPromptOpen(true)}
          />
        )}

        {/* 11. Biometric FaceID / Fingerprint Verification Modal */}
        {isBiometricPromptOpen && (
          <BiometricAuthModal
            isOpen={isBiometricPromptOpen}
            onClose={() => setIsBiometricPromptOpen(false)}
            settings={userSettings}
            mode="unlock-dashboard"
            onVerified={(updated) => {
              setUserSettings(updated);
              setIsBiometricPromptOpen(false);
              setIsMyBookingsOpen(true);
            }}
            onFallbackStandard={() => {
              setIsBiometricPromptOpen(false);
              setIsMyBookingsOpen(true);
            }}
          />
        )}
      </Suspense>

      {/* Geolocation Auto-Detection Toast Banner */}
      {geoDetectedToast && (
        <div className="fixed bottom-6 right-6 z-50 max-w-sm bg-[#102B4E] dark:bg-[#060F1A] text-white p-3.5 rounded-2xl shadow-2xl border border-[#B7E532]/40 flex items-center justify-between gap-3 animate-in fade-in slide-in-from-bottom-4 duration-300">
          <div className="flex items-center gap-2.5">
            <span className="text-lg">🌍</span>
            <p className="text-xs font-semibold leading-relaxed">
              {geoDetectedToast}
            </p>
          </div>
          <button
            onClick={() => setGeoDetectedToast(null)}
            className="text-slate-400 hover:text-white p-1 rounded-lg transition-colors cursor-pointer shrink-0"
            title="Dismiss"
          >
            ✕
          </button>
        </div>
      )}
    </div>
  );
}
