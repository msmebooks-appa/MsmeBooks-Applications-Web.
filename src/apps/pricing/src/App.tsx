import React, { useState, useEffect, Suspense, lazy } from 'react';
import { BillingPeriod, Currency } from './types';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { BillingToggle } from './components/BillingToggle';
import { PricingCards } from './components/PricingCards';
import { ConnectionProvider } from './context/ConnectionContext';
import { CurrencyProvider } from './context/CurrencyContext';
import { LanguageProvider } from './context/LanguageContext';
import { CartProvider, useCart } from './context/CartContext';
import { ImpactCounter } from './components/ImpactCounter';
import { AccessibilityToolbar } from './components/AccessibilityToolbar';
import { MotionSection } from './components/MotionSection';
import type { MilestoneCelebrationData } from './components/CelebrationToast';
import { openBookDemoModal } from '../../../shell/demoModalBus';
import { LazySection } from '../../../shell/LazySection';
import {
  SUPPORTED_CURRENCIES,
  detectUserCurrency,
  registerCurrencyIfMissing,
  getLiveExchangeRate,
} from './utils/currency';

// Below-the-fold sections (deferred until viewport approaches — keeps 5MB of case-study images & charts off initial paint!)
const TotalAnnualSavingsCalculator = lazy(() => import('./components/TotalAnnualSavingsCalculator').then((m) => ({ default: m.TotalAnnualSavingsCalculator })));
const SecurityTrustBar = lazy(() => import('./components/SecurityTrustBar').then((m) => ({ default: m.SecurityTrustBar })));
const PlanRecommender = lazy(() => import('./components/PlanRecommender').then((m) => ({ default: m.PlanRecommender })));
const ComparisonTable = lazy(() => import('./components/ComparisonTable').then((m) => ({ default: m.ComparisonTable })));
const FreeTrialCta = lazy(() => import('./components/FreeTrialCta').then((m) => ({ default: m.FreeTrialCta })));
const ValueRoiSection = lazy(() => import('./components/ValueRoiSection').then((m) => ({ default: m.ValueRoiSection })));
const AiAssistantSection = lazy(() => import('./components/AiAssistantSection').then((m) => ({ default: m.AiAssistantSection })));
const AfricanBusinessFocus = lazy(() => import('./components/AfricanBusinessFocus').then((m) => ({ default: m.AfricanBusinessFocus })));
const CustomerTrustSection = lazy(() => import('./components/CustomerTrustSection').then((m) => ({ default: m.CustomerTrustSection })));
const FaqSection = lazy(() => import('./components/FaqSection').then((m) => ({ default: m.FaqSection })));
const FinalCta = lazy(() => import('./components/FinalCta').then((m) => ({ default: m.FinalCta })));
const Footer = lazy(() => import('./components/Footer').then((m) => ({ default: m.Footer })));

// On-demand modals, checkout drawers & floating widgets (zero cost until clicked!)
const TrialModal = lazy(() => import('./components/TrialModal').then((m) => ({ default: m.TrialModal })));
const CartDrawer = lazy(() => import('./components/CartDrawer').then((m) => ({ default: m.CartDrawer })));
const CheckoutModal = lazy(() => import('./components/CheckoutModal').then((m) => ({ default: m.CheckoutModal })));
const InvoiceReceiptModal = lazy(() => import('./components/InvoiceReceiptModal').then((m) => ({ default: m.InvoiceReceiptModal })));
const RegionalComplianceSidebar = lazy(() => import('./components/RegionalComplianceSidebar').then((m) => ({ default: m.RegionalComplianceSidebar })));
const GrowthMilestonesModal = lazy(() => import('./components/GrowthMilestonesModal').then((m) => ({ default: m.GrowthMilestonesModal })));
const PlanUpgradeSuggestionModal = lazy(() => import('./components/PlanUpgradeSuggestionModal').then((m) => ({ default: m.PlanUpgradeSuggestionModal })));
const CelebrationToast = lazy(() => import('./components/CelebrationToast').then((m) => ({ default: m.CelebrationToast })));
const LiveChat = lazy(() => import('./components/LiveChat').then((m) => ({ default: m.LiveChat })));
const FloatingAiPricingAssistant = lazy(() => import('./components/FloatingAiPricingAssistant').then((m) => ({ default: m.FloatingAiPricingAssistant })));
const OnboardingTracker = lazy(() => import('./components/OnboardingTracker').then((m) => ({ default: m.OnboardingTracker })));

function PricingCartModals() {
  const { isCartOpen, isCheckoutOpen, isInvoiceModalOpen } = useCart();
  return (
    <Suspense fallback={null}>
      {isCartOpen && <CartDrawer />}
      {isCheckoutOpen && <CheckoutModal />}
      {isInvoiceModalOpen && <InvoiceReceiptModal />}
    </Suspense>
  );
}

export default function App() {
  const [billingPeriod, setBillingPeriod] = useState<BillingPeriod>('yearly');
  const [currency, setCurrencyState] = useState<Currency>(() => {
    try {
      const saved = localStorage.getItem('msmebooks-currency') as Currency | null;
      if (saved && saved in SUPPORTED_CURRENCIES) {
        return saved;
      }
    } catch {
      // Ignore
    }
    return detectUserCurrency();
  });

  const setCurrency = (newCurr: Currency) => {
    registerCurrencyIfMissing(newCurr, getLiveExchangeRate(newCurr));
    setCurrencyState(newCurr);
    try {
      const prev = localStorage.getItem('msmebooks-currency');
      localStorage.setItem('msmebooks-currency', newCurr);
      if (prev !== newCurr) {
        window.dispatchEvent(new CustomEvent('msme:currency', { detail: newCurr }));
      }
    } catch {
      // Ignore
    }
  };

  useEffect(() => {
    const onGlobalCurrency = (e: Event) => {
      const code = String((e as CustomEvent<string>).detail || '').toUpperCase() as Currency;
      if (code) {
        registerCurrencyIfMissing(code, getLiveExchangeRate(code));
        setCurrencyState(code);
      }
    };
    const onGlobalTheme = (e: Event) => {
      const detail = (e as CustomEvent<'light' | 'dark'>).detail;
      if (detail === 'dark' || detail === 'light') {
        setTheme(detail);
      } else {
        setTheme(document.documentElement.classList.contains('dark') ? 'dark' : 'light');
      }
    };
    window.addEventListener('msme:currency', onGlobalCurrency);
    window.addEventListener('msme:theme', onGlobalTheme);
    return () => {
      window.removeEventListener('msme:currency', onGlobalCurrency);
      window.removeEventListener('msme:theme', onGlobalTheme);
    };
  }, []);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedPlanForModal, setSelectedPlanForModal] = useState<string>('professional');
  const [isDemoMode, setIsDemoMode] = useState(false);

  // Growth & Compliance Feature Modals State
  const [isComplianceOpen, setIsComplianceOpen] = useState(false);
  const [isMilestonesOpen, setIsMilestonesOpen] = useState(false);
  const [isUpgradeModalOpen, setIsUpgradeModalOpen] = useState(false);
  const [activeMilestoneCelebration, setActiveMilestoneCelebration] = useState<MilestoneCelebrationData | null>(null);

  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    try {
      const savedTheme = localStorage.getItem('msmebooks-theme');
      if (savedTheme === 'dark' || savedTheme === 'light') {
        return savedTheme;
      }
      if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
        return 'dark';
      }
    } catch {
      // Ignore localStorage access issues in sandboxed environments
    }
    return 'light';
  });

  useEffect(() => {
    try {
      if (theme === 'dark') {
        document.documentElement.classList.add('dark');
        document.documentElement.style.colorScheme = 'dark';
      } else {
        document.documentElement.classList.remove('dark');
        document.documentElement.style.colorScheme = 'light';
      }
      localStorage.setItem('msmebooks-theme', theme);
    } catch {
      // Safe fallback
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  const handleOpenTrial = (planId: string = 'professional') => {
    setSelectedPlanForModal(planId);
    setIsDemoMode(false);
    setIsModalOpen(true);
  };

  const handleOpenDemo = () => {
    openBookDemoModal({ source: 'pricing' });
  };

  return (
    <LanguageProvider>
      <ConnectionProvider>
        <CurrencyProvider initialCurrency={currency}>
          <CartProvider>
            <div className="min-h-screen bg-white dark:bg-[#070F1B] text-slate-900 dark:text-slate-100 font-sans selection:bg-[#84CC16]/30 selection:text-[#0A4FD5] transition-colors duration-300">
            {/* Navigation Header */}
            <Navbar
              currency={currency}
              onCurrencyChange={setCurrency}
              onOpenTrialModal={handleOpenTrial}
              onOpenDemoModal={handleOpenDemo}
              theme={theme}
              onToggleTheme={toggleTheme}
              onOpenCompliance={() => setIsComplianceOpen(true)}
              onOpenMilestones={() => setIsMilestonesOpen(true)}
              onOpenUpgradeAdvisor={() => setIsUpgradeModalOpen(true)}
            />

            {/* Accessibility Toolbar (WCAG 2.1 AA) */}
            <AccessibilityToolbar />

            <main>
              {/* 1. Pricing Hero Section with SaaS Dashboard Mockup */}
              <HeroSection
                currency={currency}
                onOpenTrialModal={() => handleOpenTrial('professional')}
                onOpenDemoModal={handleOpenDemo}
              />

              {/* Dynamic Impact Metrics Counter (15,400+ businesses, $42.8M+ processed) */}
              <MotionSection>
                <ImpactCounter />
              </MotionSection>

              {/* 2. Monthly / Yearly Billing Toggle */}
              <div className="sticky top-[60px] md:top-[68px] z-30 bg-white/90 dark:bg-[#070F1B]/90 backdrop-blur-md border-b border-slate-100 dark:border-slate-800/80 shadow-xs py-2 transition-colors duration-300">
                <BillingToggle
                  billingPeriod={billingPeriod}
                  onChange={setBillingPeriod}
                  currency={currency}
                />
              </div>

              {/* 3 & 4. Pricing Plans Cards */}
              <MotionSection>
                <PricingCards
                  billingPeriod={billingPeriod}
                  currency={currency}
                  onSelectPlan={handleOpenTrial}
                  onOpenDemoModal={handleOpenDemo}
                  onOpenUpgradeAdvisor={() => setIsUpgradeModalOpen(true)}
                />
              </MotionSection>

              {/* Total Annual Savings Calculator (Fragmented SaaS vs MsmeBooks) */}
              <LazySection minHeight={480}>
                <MotionSection>
                  <TotalAnnualSavingsCalculator
                    currency={currency}
                    onSelectPlan={handleOpenTrial}
                  />
                </MotionSection>
              </LazySection>

              {/* Security Compliance Trust Bar (ISO 27001, GDPR, PCI-DSS Level 1, NDPR, SOC 2 Type II) */}
              <LazySection minHeight={260}>
                <MotionSection>
                  <SecurityTrustBar />
                </MotionSection>
              </LazySection>

              {/* 5. "Which Plan Is Right For Me?" Interactive Recommendation Section */}
              <LazySection id="plan-recommender" minHeight={500}>
                <MotionSection>
                  <PlanRecommender onSelectPlan={handleOpenTrial} currency={currency} />
                </MotionSection>
              </LazySection>

              {/* 6. Feature Comparison Table */}
              <LazySection id="comparison" minHeight={640}>
                <MotionSection>
                  <ComparisonTable onSelectPlan={handleOpenTrial} currency={currency} />
                </MotionSection>
              </LazySection>

              {/* 7. Free Trial CTA Section */}
              <LazySection minHeight={340}>
                <MotionSection>
                  <FreeTrialCta
                    onOpenTrial={() => handleOpenTrial('professional')}
                    onOpenDemo={handleOpenDemo}
                  />
                </MotionSection>
              </LazySection>

              {/* 8. Value / ROI Section */}
              <LazySection minHeight={460}>
                <MotionSection>
                  <ValueRoiSection onOpenTrial={() => handleOpenTrial('professional')} />
                </MotionSection>
              </LazySection>

              {/* 9. AI Business Assistant Section */}
              <LazySection minHeight={480}>
                <MotionSection>
                  <AiAssistantSection onOpenTrial={() => handleOpenTrial('professional')} currency={currency} />
                </MotionSection>
              </LazySection>

              {/* 10. African Business Focus Section */}
              <LazySection id="african-focus" minHeight={560}>
                <MotionSection>
                  <AfricanBusinessFocus onOpenTrial={() => handleOpenTrial('professional')} />
                </MotionSection>
              </LazySection>

              {/* 11. Customer Trust & Testimonial Section */}
              <LazySection id="testimonials" minHeight={640}>
                <MotionSection>
                  <CustomerTrustSection onOpenTrial={handleOpenTrial} />
                </MotionSection>
              </LazySection>

              {/* 12. FAQ Accordion Section (17 questions) */}
              <LazySection id="faq" minHeight={520}>
                <MotionSection>
                  <FaqSection />
                </MotionSection>
              </LazySection>

              {/* 13. Final CTA Banner */}
              <LazySection minHeight={340}>
                <MotionSection>
                  <FinalCta
                    onOpenTrial={() => handleOpenTrial('professional')}
                    onOpenDemo={handleOpenDemo}
                  />
                </MotionSection>
              </LazySection>
            </main>

            {/* Footer */}
            <LazySection minHeight={360}>
              <Footer />
            </LazySection>



            {/* On-Demand Floating Assistants & Modals */}
            <Suspense fallback={null}>
              {/* Floating 24/7 Live Support Chat Dialog at bottom-right */}
              <LiveChat />

              {/* Floating AI Pricing & Plan Advisor at bottom-right */}
              <FloatingAiPricingAssistant
                currency={currency}
                billingPeriod={billingPeriod}
                onSelectPlan={handleOpenTrial}
                onOpenDemo={handleOpenDemo}
              />

              {/* Floating 'First 7 Days' Onboarding Progress Roadmap */}
              <OnboardingTracker onOpenTrial={() => handleOpenTrial('professional')} />

              {/* Interactive Free Trial / Demo Modal */}
              {isModalOpen && (
                <TrialModal
                  isOpen={isModalOpen}
                  onClose={() => setIsModalOpen(false)}
                  initialPlanId={selectedPlanForModal}
                  isDemoMode={isDemoMode}
                  currency={currency}
                />
              )}

              {/* Regional Tax Compliance Calendar Drawer */}
              {isComplianceOpen && (
                <RegionalComplianceSidebar
                  isOpen={isComplianceOpen}
                  onClose={() => setIsComplianceOpen(false)}
                  currency={currency}
                  onSelectPlan={handleOpenTrial}
                />
              )}

              {/* Growth Milestones & Badges Modal */}
              {isMilestonesOpen && (
                <GrowthMilestonesModal
                  isOpen={isMilestonesOpen}
                  onClose={() => setIsMilestonesOpen(false)}
                  onTriggerMilestoneDemo={(milestone) => {
                    setActiveMilestoneCelebration(milestone);
                  }}
                />
              )}

              {/* Plan Upgrade Suggestion Advisor Modal */}
              {isUpgradeModalOpen && (
                <PlanUpgradeSuggestionModal
                  isOpen={isUpgradeModalOpen}
                  onClose={() => setIsUpgradeModalOpen(false)}
                  currency={currency}
                  currentPlanId="starter"
                  onUpgradeSuccess={() => {
                    setActiveMilestoneCelebration({
                      id: 'plan_upgraded',
                      title: 'Plan Upgraded Successfully!',
                      badgeName: 'High-Growth Enterprise',
                      icon: '🚀',
                      perk: 'Unlocked all advanced modules + priority African support',
                      points: 500,
                    });
                  }}
                />
              )}

              {/* Celebration Toast with Confetti Animation */}
              {activeMilestoneCelebration && (
                <CelebrationToast
                  milestone={activeMilestoneCelebration}
                  onClose={() => setActiveMilestoneCelebration(null)}
                  onViewDashboard={() => setIsMilestonesOpen(true)}
                />
              )}
            </Suspense>

            {/* On-Demand Cart Drawer, Multi-Region Checkout & Invoice Modal */}
            <PricingCartModals />
          </div>
        </CartProvider>
      </CurrencyProvider>
    </ConnectionProvider>
  </LanguageProvider>
  );
}
