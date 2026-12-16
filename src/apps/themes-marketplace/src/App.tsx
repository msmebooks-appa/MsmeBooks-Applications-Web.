import React, { useState, useMemo, useEffect, useCallback } from 'react';
import {
  ArrowRight,
  Tag,
  CheckCircle2,
  Filter,
  BellRing,
  TrendingDown,
  X,
  ExternalLink,
  Wrench,
  Link2,
  ChevronLeft,
  ChevronRight,
  Scale,
} from 'lucide-react';

import {
  MarketplaceCategory,
  Industry,
  CurrencyCode,
  LanguageCode,
  TemplateItem,
  CartItem,
  PurchasedProduct,
  PriceAlert,
  BundleSummaryInfo,
  BulkLicenseInquiry,
  TemplateReview,
  PartnerOnboardingApplication,
  VendorSubmittedProduct,
  ExpertInquiry,
} from './types/marketplace';

import {
  TEMPLATES_DATA,
  INITIAL_PURCHASES,
  CONNECTED_WORKSPACES,
  CURRENCIES,
} from './data/mockData';

import { Header } from './components/Header';
import { HomeHero } from './components/HomeHero';
import { CategoryGrid } from './components/CategoryGrid';
import { InteractiveShowcase } from './components/InteractiveShowcase';
import { SearchAndFilters, SortOption } from './components/SearchAndFilters';
import { TemplateCard } from './components/TemplateCard';
import { TemplateCardSkeleton } from './components/TemplateCardSkeleton';
import { TemplateDetailsModal } from './components/TemplateDetailsModal';
import { LiveDemoModal } from './components/LiveDemoModal';
import { InstallModal } from './components/InstallModal';
import { CustomizationStudio } from './components/CustomizationStudio';
import { CartDrawer } from './components/CartDrawer';
import { CheckoutModal } from './components/CheckoutModal';
import { BundleBuilderModal } from './components/BundleBuilderModal';
import { ScrollProgressBar } from './components/ScrollProgressBar';
import { CatalogPagination } from './components/CatalogPagination';
import { CustomerDashboard } from './components/CustomerDashboard';
import { VendorDashboard } from './components/VendorDashboard';
import { PartnerOnboardingModal } from './components/PartnerOnboardingModal';
import { AdminPanel } from './components/AdminPanel';
import { AiAssistantModal } from './components/AiAssistantModal';
import { SupportAndDocsModal } from './components/SupportAndDocsModal';
import { PriceAlertModal } from './components/PriceAlertModal';
import { LivePresentationPage } from './components/LivePresentationPage';
import { CompareFloatingBar } from './components/CompareFloatingBar';
import { CompareTemplatesModal } from './components/CompareTemplatesModal';
import { CompareSideDrawer } from './components/CompareSideDrawer';
import { AskExpertModal } from './components/AskExpertModal';
import { VendorProfileModal } from './components/VendorProfileModal';
import { FloatingSupportWidget } from './components/FloatingSupportWidget';
import { LeaveReviewModal } from './components/LeaveReviewModal';
import { Footer } from './components/Footer';
import { formatCurrency } from './utils/currency';
import { getSpotlightVendors } from './utils/spotlight';
import {
  getTranslations,
  detectBrowserLanguage,
  SUPPORTED_LANGUAGES,
} from './i18n/translations';
import { useGlobalThemeSync } from '../../../shell/useGlobalThemeSync';

interface ToastItem {
  id: string;
  message: string;
  variant?: 'default' | 'price-drop' | 'alert';
}

export default function App() {
  // Language & Theme Preferences (auto-detects browser locale on initial load unless manually overridden)
  const initialLanguageResolution = React.useMemo(() => {
    const detected = detectBrowserLanguage();
    try {
      const globalSaved = localStorage.getItem('msmebooks-language')?.toLowerCase() as LanguageCode | undefined;
      if (globalSaved && SUPPORTED_LANGUAGES.includes(globalSaved)) {
        return {
          language: globalSaved,
          isAuto: false,
          detectedLocale: detected.detectedLocale,
        };
      }
      const saved = localStorage.getItem('msmebooks_lang') as LanguageCode | null;
      const isManual = localStorage.getItem('msmebooks_lang_manual') === 'true';
      if (isManual && saved && SUPPORTED_LANGUAGES.includes(saved)) {
        return {
          language: saved,
          isAuto: false,
          detectedLocale: detected.detectedLocale,
        };
      }
    } catch {
      // fallback to auto-detection
    }
    return {
      language: detected.language,
      isAuto: true,
      detectedLocale: detected.detectedLocale,
    };
  }, []);

  const [language, setLanguage] = useState<LanguageCode>(initialLanguageResolution.language);
  const [isLanguageAutoDetected, setIsLanguageAutoDetected] = useState<boolean>(
    initialLanguageResolution.isAuto
  );
  const [detectedBrowserLocale, setDetectedBrowserLocale] = useState<string>(
    initialLanguageResolution.detectedLocale
  );

  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    try {
      const saved = localStorage.getItem('msmebooks_theme');
      if (saved === 'dark' || saved === 'light') return saved;
    } catch {
      // fallback
    }
    return 'light';
  });
  useGlobalThemeSync((t) => setTheme(t));

  // Network Connectivity State (monitors browser online/offline + preview toggle)
  const [browserOnline, setBrowserOnline] = useState<boolean>(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [offlinePreviewOverride, setOfflinePreviewOverride] = useState<boolean>(false);
  const isOnline = browserOnline && !offlinePreviewOverride;

  useEffect(() => {
    const handleOnline = () => setBrowserOnline(true);
    const handleOffline = () => setBrowserOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem('msmebooks_theme', theme);
    } catch {
      // fallback
    }
  }, [theme]);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = language;
    }
  }, [language]);

  const handleSelectLanguage = (lang: LanguageCode) => {
    setLanguage(lang);
    setIsLanguageAutoDetected(false);
    try {
      localStorage.setItem('msmebooks_lang', lang);
      localStorage.setItem('msmebooks_lang_manual', 'true');
    } catch {
      // fallback
    }
  };

  const handleResetLanguageToAuto = () => {
    const detected = detectBrowserLanguage();
    setLanguage(detected.language);
    setDetectedBrowserLocale(detected.detectedLocale);
    setIsLanguageAutoDetected(true);
    try {
      localStorage.removeItem('msmebooks_lang_manual');
      localStorage.removeItem('msmebooks_lang');
    } catch {
      // fallback
    }
  };

  const t = getTranslations(language);

  // Navigation & Filtering State
  const [currentCategory, setCurrentCategory] = useState<MarketplaceCategory>('all');
  const [selectedIndustry, setSelectedIndustry] = useState<Industry>('All Industries');
  const [selectedCurrency, setSelectedCurrency] = useState<CurrencyCode>(() => {
    try {
      const saved = localStorage.getItem('msmebooks-currency')?.toUpperCase() as CurrencyCode | undefined;
      if (saved && saved in CURRENCIES) return saved;
    } catch {}
    return 'USD';
  });

  useEffect(() => {
    const onGlobalCurrency = (e: Event) => {
      const code = String((e as CustomEvent<string>).detail || '').toUpperCase() as CurrencyCode;
      if (code && code in CURRENCIES) {
        setSelectedCurrency(code);
      }
    };
    const onGlobalLanguage = (e: Event) => {
      const code = String((e as CustomEvent<string>).detail || '').toLowerCase() as LanguageCode;
      if (SUPPORTED_LANGUAGES.includes(code)) {
        setLanguage(code);
        setIsLanguageAutoDetected(false);
      } else {
        setLanguage('en');
      }
    };
    window.addEventListener('msme:currency', onGlobalCurrency);
    window.addEventListener('msme:language', onGlobalLanguage);
    return () => {
      window.removeEventListener('msme:currency', onGlobalCurrency);
      window.removeEventListener('msme:language', onGlobalLanguage);
    };
  }, []);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [priceFilter, setPriceFilter] = useState<'all' | 'free' | 'premium' | 'discounted'>('all');
  const [selectedModules, setSelectedModules] = useState<string[]>([]);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState<SortOption>('popular');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  // Commerce, Cart, Quick Buy & Bundle Builder State
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState<boolean>(false);
  const [isBundleBuilderOpen, setIsBundleBuilderOpen] = useState<boolean>(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState<boolean>(false);
  const [checkoutItems, setCheckoutItems] = useState<CartItem[]>([]);
  const [checkoutBundleInfo, setCheckoutBundleInfo] = useState<BundleSummaryInfo | undefined>(
    undefined
  );
  const [isQuickBuyCheckout, setIsQuickBuyCheckout] = useState<boolean>(false);
  const [appliedDiscountPercent, setAppliedDiscountPercent] = useState<number>(0);
  const [discountCode, setDiscountCode] = useState<string>('');

  // Side-by-Side Template Compare State (up to 3 templates) + Quick Compare Drawer
  const [compareTemplateIds, setCompareTemplateIds] = useState<string[]>([]);
  const [isCompareModalOpen, setIsCompareModalOpen] = useState<boolean>(false);
  const [isCompareDrawerOpen, setIsCompareDrawerOpen] = useState<boolean>(false);

  // Global Vendor Live Status, Expert Inquiries, Ask Expert & Vendor Profile Modal
  const [vendorLiveStatus, setVendorLiveStatus] = useState<'online' | 'away'>(() => {
    try {
      const saved = localStorage.getItem('msmebooks_vendor_live_status');
      if (saved === 'online' || saved === 'away') return saved;
    } catch {
      // fallback
    }
    return 'online';
  });
  const [expertInquiries, setExpertInquiries] = useState<ExpertInquiry[]>(() => {
    try {
      const saved = localStorage.getItem('msmebooks_expert_inquiries');
      if (saved) return JSON.parse(saved);
    } catch {
      // fallback
    }
    return [
      {
        id: 'inq-seed-1',
        templateId: 'tpl-auramart',
        templateTitle: 'AuraMart Supermarket & Grocery Hub',
        vendorId: 'vnd-lagos-digital',
        vendorName: 'Lagos Digital Studio',
        senderName: 'Chinedu Okafor',
        senderEmail: 'ops@lekkifreshmart.ng',
        question:
          'Does AuraMart support multi-branch POS barcode scanners connected to 3 different warehouses in Lagos with automatic stock transfer journals?',
        isUrgent: true,
        attachmentNames: ['Lekki_Branch_POS_Spec.pdf'],
        estimatedWaitTime: 'Under 5 mins (Urgent SLA Escorted)',
        createdAt: 'Nov 16, 2026',
        status: 'unread',
      },
    ];
  });
  const [askExpertTemplate, setAskExpertTemplate] = useState<TemplateItem | null>(null);
  const [vendorProfileTarget, setVendorProfileTarget] = useState<TemplateItem['vendor'] | null>(
    null
  );
  const [updateNotifyMap, setUpdateNotifyMap] = useState<Record<string, boolean>>(() => {
    try {
      const saved = localStorage.getItem('msmebooks_update_notify');
      if (saved) return JSON.parse(saved);
    } catch {
      // fallback
    }
    return {};
  });

  // Saved user reviews keyed by templateId
  const [userReviewsMap, setUserReviewsMap] = useState<Record<string, TemplateReview>>(() => {
    try {
      const saved = localStorage.getItem('msmebooks_user_reviews');
      if (saved) return JSON.parse(saved);
    } catch {
      // storage fallback
    }
    return {};
  });
  const [reviewTargetTemplateId, setReviewTargetTemplateId] = useState<string | null>(null);

  // Stateful Catalog Templates & Skeleton Loading State (merges saved user reviews)
  const [templates, setTemplates] = useState<TemplateItem[]>(() => {
    try {
      const saved = localStorage.getItem('msmebooks_user_reviews');
      const parsed: Record<string, TemplateReview> = saved ? JSON.parse(saved) : {};
      if (Object.keys(parsed).length === 0) return TEMPLATES_DATA;

      return TEMPLATES_DATA.map((tpl) => {
        const userRev = parsed[tpl.id];
        if (!userRev) return tpl;
        const newCount = tpl.reviewsCount + 1;
        const newRating = Number(
          ((tpl.rating * tpl.reviewsCount + userRev.rating) / newCount).toFixed(2)
        );
        return {
          ...tpl,
          rating: newRating,
          reviewsCount: newCount,
          reviews: [userRev, ...tpl.reviews.filter((r) => r.id !== userRev.id)],
        };
      });
    } catch {
      return TEMPLATES_DATA;
    }
  });
  const [isCatalogLoading, setIsCatalogLoading] = useState<boolean>(true);
  const loadingTimerRef = React.useRef<number | null>(null);
  const [spotlightVendorIndex, setSpotlightVendorIndex] = useState<number>(0);

  const spotlightVendors = useMemo(
    () => getSpotlightVendors(templates),
    [templates]
  );
  const activeSpotlightEntry =
    spotlightVendors.length > 0
      ? spotlightVendors[spotlightVendorIndex % spotlightVendors.length]
      : null;
  const activeSpotlightRank =
    spotlightVendors.length > 0
      ? (spotlightVendorIndex % spotlightVendors.length) + 1
      : 1;

  const triggerCatalogLoading = (durationMs = 320) => {
    if (loadingTimerRef.current) {
      window.clearTimeout(loadingTimerRef.current);
    }
    setIsCatalogLoading(true);
    loadingTimerRef.current = window.setTimeout(() => {
      setIsCatalogLoading(false);
    }, durationMs);
  };

  useEffect(() => {
    const initialTimer = window.setTimeout(() => {
      setIsCatalogLoading(false);
    }, 450);
    return () => {
      window.clearTimeout(initialTimer);
      if (loadingTimerRef.current) {
        window.clearTimeout(loadingTimerRef.current);
      }
    };
  }, []);

  // Customer Account Purchases + Derived Past Purchase Industry Signals for AI-Recommended Badge
  const [purchasedProducts, setPurchasedProducts] = useState<PurchasedProduct[]>(INITIAL_PURCHASES);
  const purchasedTemplateIds = useMemo(
    () => purchasedProducts.map((p) => p.templateId),
    [purchasedProducts]
  );
  const purchasedIndustries = useMemo(() => {
    const industrySet = new Set<Industry>();
    purchasedProducts.forEach((p) => {
      const matched = templates.find((tpl) => tpl.id === p.templateId);
      if (matched) industrySet.add(matched.industry);
    });
    return Array.from(industrySet);
  }, [purchasedProducts, templates]);

  // Wishlist State (Saved for later)
  const [wishlist, setWishlist] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('msmebooks_wishlist');
      if (saved) return JSON.parse(saved);
    } catch {
      // fallback
    }
    return ['tpl-auramart', 'tpl-grandmeridian'];
  });

  // Wishlist Price Drop Notification Toggles
  const [wishlistPriceNotify, setWishlistPriceNotify] = useState<Record<string, boolean>>(() => {
    try {
      const saved = localStorage.getItem('msmebooks_wishlist_price_notify');
      if (saved) return JSON.parse(saved);
    } catch {
      // fallback
    }
    return {
      'tpl-auramart': true,
      'tpl-grandmeridian': true,
    };
  });

  // Price Alerts State (Email + Target Threshold Price)
  const [priceAlerts, setPriceAlerts] = useState<PriceAlert[]>(() => {
    try {
      const saved = localStorage.getItem('msmebooks_price_alerts');
      if (saved) return JSON.parse(saved);
    } catch {
      // fallback
    }
    return [];
  });

  const [dashboardTab, setDashboardTab] = useState<
    'purchases' | 'licenses' | 'invoices' | 'workspaces' | 'wishlist'
  >('purchases');

  // Modals & Interactive Overlays
  const [detailsTemplate, setDetailsTemplate] = useState<TemplateItem | null>(null);
  const [demoTemplate, setDemoTemplateState] = useState<TemplateItem | null>(null);
  // Themes with an external live store (e.g. the StockySaaS storefronts) open that
  // store in a new tab; every other template uses the built-in demo viewer.
  const setDemoTemplate = useCallback((tpl: TemplateItem | null) => {
    if (tpl?.liveDemoUrl) {
      window.open(tpl.liveDemoUrl, '_blank', 'noopener,noreferrer');
      return;
    }
    setDemoTemplateState(tpl);
  }, []);
  const [installTemplate, setInstallTemplate] = useState<TemplateItem | null>(null);
  const [priceAlertTemplate, setPriceAlertTemplate] = useState<TemplateItem | null>(null);

  const [isCustomerDashboardOpen, setIsCustomerDashboardOpen] = useState<boolean>(false);
  const [isVendorDashboardOpen, setIsVendorDashboardOpen] = useState<boolean>(false);
  const [isPartnerOnboardingOpen, setIsPartnerOnboardingOpen] = useState<boolean>(false);
  const [partnerApplication, setPartnerApplication] =
    useState<PartnerOnboardingApplication | null>(() => {
      try {
        const saved = localStorage.getItem('msmebooks_partner_application');
        if (saved) return JSON.parse(saved);
      } catch {
        // fallback
      }
      return null;
    });
  const [vendorSubmissions, setVendorSubmissions] = useState<VendorSubmittedProduct[]>(() => {
    try {
      const saved = localStorage.getItem('msmebooks_vendor_submissions');
      if (saved) return JSON.parse(saved);
    } catch {
      // fallback
    }
    return [];
  });
  const [isAdminPanelOpen, setIsAdminPanelOpen] = useState<boolean>(false);
  const [isAiAssistantOpen, setIsAiAssistantOpen] = useState<boolean>(false);
  const [isCustomizerOpen, setIsCustomizerOpen] = useState<boolean>(false);
  const [customizerTemplateId, setCustomizerTemplateId] = useState<string | undefined>(undefined);
  const [isSupportModalOpen, setIsSupportModalOpen] = useState<boolean>(false);
  const [supportModalTab, setSupportModalTab] = useState<'docs' | 'support' | 'legal'>('docs');

  // Navigate to unified Sign In / Sign Up screen when clicking Vendor Portal
  const navigateToVendorAuth = useCallback(() => {
    window.history.pushState({}, '', '/get-started?screen=signin');
    window.dispatchEvent(new PopStateEvent('popstate'));
  }, []);

  // Listen for actions triggered from the retained Themes Marketplace top utility bar
  useEffect(() => {
    const onOpenOnboarding = () => setIsPartnerOnboardingOpen(true);
    const onOpenAdmin = () => setIsAdminPanelOpen(true);
    const onOpenSupport = () => setIsSupportModalOpen(true);
    window.addEventListener('msme:open-themes-partner-onboarding', onOpenOnboarding);
    window.addEventListener('msme:open-themes-admin', onOpenAdmin);
    window.addEventListener('msme:open-themes-support', onOpenSupport);
    return () => {
      window.removeEventListener('msme:open-themes-partner-onboarding', onOpenOnboarding);
      window.removeEventListener('msme:open-themes-admin', onOpenAdmin);
      window.removeEventListener('msme:open-themes-support', onOpenSupport);
    };
  }, []);

  // Standalone Live Presentation Page routing (?live=<template.slug>)
  const [livePresentationSlug, setLivePresentationSlug] = useState<string | null>(() => {
    if (typeof window === 'undefined') return null;
    return new URLSearchParams(window.location.search).get('live');
  });

  useEffect(() => {
    const syncLiveSlug = () => {
      const slug = new URLSearchParams(window.location.search).get('live');
      setLivePresentationSlug(slug);
    };
    window.addEventListener('popstate', syncLiveSlug);
    return () => window.removeEventListener('popstate', syncLiveSlug);
  }, []);

  const liveTemplate = useMemo(() => {
    if (!livePresentationSlug) return null;
    return (
      templates.find(
        (item) => item.slug === livePresentationSlug || item.id === livePresentationSlug
      ) || null
    );
  }, [livePresentationSlug, templates]);

  // In-app Toast Notification Queue
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const showToast = (msg: string, variant: ToastItem['variant'] = 'default') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev.slice(-2), { id, message: msg, variant }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((toastItem) => toastItem.id !== id));
    }, 4500);
  };

  // Track previous prices to detect real price drops on wishlisted items and Price Alerts
  const prevPricesRef = React.useRef<Record<string, number>>(
    Object.fromEntries(TEMPLATES_DATA.map((tpl) => [tpl.id, tpl.priceUSD]))
  );

  useEffect(() => {
    const prevPrices = prevPricesRef.current;
    templates.forEach((tpl) => {
      const oldPrice = prevPrices[tpl.id];
      if (typeof oldPrice === 'number' && tpl.priceUSD < oldPrice) {
        if (wishlist.includes(tpl.id) && wishlistPriceNotify[tpl.id]) {
          showToast(
            `Price Drop on Wishlist Item! "${tpl.title}" dropped from ${formatCurrency(
              oldPrice,
              selectedCurrency
            )} to ${formatCurrency(tpl.priceUSD, selectedCurrency)}.`,
            'price-drop'
          );
        }

        const matchingAlert = priceAlerts.find(
          (a) => a.templateId === tpl.id && a.active && tpl.priceUSD <= a.thresholdPriceUSD
        );
        if (matchingAlert) {
          showToast(
            `Price Alert Triggered! "${tpl.title}" hit ${formatCurrency(
              tpl.priceUSD,
              selectedCurrency
            )} (Target: $${matchingAlert.thresholdPriceUSD}). Notification sent to ${matchingAlert.email}.`,
            'alert'
          );
        }
      }
      prevPrices[tpl.id] = tpl.priceUSD;
    });
  }, [templates, wishlist, wishlistPriceNotify, priceAlerts, selectedCurrency]);

  // Detect shared wishlist, deep-linked template (?template=<slug>), and affiliate referral (?ref=<code>)
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const refCode = params.get('ref');
      if (refCode) {
        try {
          localStorage.setItem('msmebooks_active_ref', refCode);
        } catch {
          // storage fallback
        }
        showToast(`Affiliate referral attribution applied (${refCode}).`);
      }

      const linkedTemplateSlug = params.get('template');
      if (linkedTemplateSlug) {
        const matched = TEMPLATES_DATA.find(
          (item) => item.slug === linkedTemplateSlug || item.id === linkedTemplateSlug
        );
        if (matched) {
          setDetailsTemplate(matched);
        }
      }

      const sharedWishlist = params.get('wishlist');
      if (sharedWishlist) {
        const ids = sharedWishlist
          .split(',')
          .map((id) => id.trim())
          .filter(Boolean);
        if (ids.length > 0) {
          setWishlist(ids);
          try {
            localStorage.setItem('msmebooks_wishlist', JSON.stringify(ids));
          } catch {
            // storage fallback
          }
          setDashboardTab('wishlist');
          setIsCustomerDashboardOpen(true);
          showToast(`Loaded ${ids.length} shared templates from wishlist link!`);
        }
      }
    }
  }, []);

  // Derive unique sorted list of available Tags from catalog
  const availableTags = useMemo(() => {
    const tagSet = new Set<string>();
    templates.forEach((tpl) => tpl.tags?.forEach((tag) => tagSet.add(tag)));
    return Array.from(tagSet).sort();
  }, [templates]);

  // Toggle Wishlist handler
  const handleToggleWishlist = (template: TemplateItem) => {
    setWishlist((prev) => {
      const exists = prev.includes(template.id);
      const updated = exists ? prev.filter((id) => id !== template.id) : [...prev, template.id];
      try {
        localStorage.setItem('msmebooks_wishlist', JSON.stringify(updated));
      } catch {
        // storage fallback
      }
      if (exists) {
        showToast(`Removed "${template.title}" from your Wishlist.`);
      } else {
        showToast(`Saved "${template.title}" to your Wishlist!`);
      }
      return updated;
    });
  };

  // Toggle 'Notify me of price drops' on a wishlist item
  const handleToggleWishlistPriceNotify = (templateId: string) => {
    const target = templates.find((item) => item.id === templateId);
    setWishlistPriceNotify((prev) => {
      const nextValue = !prev[templateId];
      const updated = { ...prev, [templateId]: nextValue };
      try {
        localStorage.setItem('msmebooks_wishlist_price_notify', JSON.stringify(updated));
      } catch {
        // storage fallback
      }
      if (target) {
        showToast(
          nextValue
            ? `Price drop notifications enabled for "${target.title}".`
            : `Price drop notifications paused for "${target.title}".`,
          nextValue ? 'alert' : 'default'
        );
      }
      return updated;
    });
  };

  // Simulate Price Drop on wishlisted item
  const handleSimulatePriceDrop = (specificId?: string) => {
    const candidate =
      (specificId && templates.find((item) => item.id === specificId && !item.isFree)) ||
      templates.find(
        (item) =>
          wishlist.includes(item.id) &&
          !item.isFree &&
          wishlistPriceNotify[item.id] &&
          item.priceUSD > 10
      ) ||
      templates.find((item) => wishlist.includes(item.id) && !item.isFree && item.priceUSD > 10);

    if (!candidate) {
      showToast('Add a paid template to your Wishlist to test price drops.');
      return;
    }

    const oldPrice = candidate.priceUSD;
    const newPrice = Math.max(5, Math.round(oldPrice * 0.75));

    setTemplates((prev) =>
      prev.map((item) =>
        item.id === candidate.id
          ? {
              ...item,
              originalPriceUSD: item.originalPriceUSD || oldPrice,
              priceUSD: newPrice,
            }
          : item
      )
    );

    if (!wishlistPriceNotify[candidate.id]) {
      showToast(
        `"${candidate.title}" dropped to $${newPrice} USD. Turn on "Notify me of price drops" to receive alerts automatically!`
      );
    }
  };

  // Save / Update Price Alert from PriceAlertModal
  const handleSavePriceAlert = (
    template: TemplateItem,
    email: string,
    thresholdPriceUSD: number
  ) => {
    const newAlert: PriceAlert = {
      id: `pa-${Date.now()}`,
      templateId: template.id,
      templateTitle: template.title,
      email,
      thresholdPriceUSD,
      currentPriceUSD: template.priceUSD,
      createdAt: new Date().toISOString(),
      active: true,
    };

    setPriceAlerts((prev) => {
      const filtered = prev.filter((a) => a.templateId !== template.id);
      const updated = [...filtered, newAlert];
      try {
        localStorage.setItem('msmebooks_price_alerts', JSON.stringify(updated));
      } catch {
        // storage fallback
      }
      return updated;
    });

    setPriceAlertTemplate(null);
    showToast(
      `Price alert saved! We'll notify ${email} when "${template.title}" hits $${thresholdPriceUSD} USD or lower.`,
      'alert'
    );
  };

  const handleDeletePriceAlert = (templateId: string) => {
    setPriceAlerts((prev) => {
      const updated = prev.filter((a) => a.templateId !== templateId);
      try {
        localStorage.setItem('msmebooks_price_alerts', JSON.stringify(updated));
      } catch {
        // storage fallback
      }
      return updated;
    });
    showToast('Price alert removed.');
  };

  // Toggle Free Only filter
  const handleFreeOnlyToggle = () => {
    triggerCatalogLoading(280);
    if (priceFilter === 'free') {
      setPriceFilter('all');
    } else {
      setPriceFilter('free');
      setCurrentCategory('all');
      setSelectedIndustry('All Industries');
      const catalogEl = document.getElementById('marketplace-catalog');
      if (catalogEl) {
        catalogEl.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  // Module filter toggle
  const handleToggleModule = (mod: string) => {
    triggerCatalogLoading(240);
    setSelectedModules((prev) =>
      prev.includes(mod) ? prev.filter((m) => m !== mod) : [...prev, mod]
    );
  };

  // Tag filter toggle
  const handleToggleTag = (tag: string) => {
    triggerCatalogLoading(240);
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((tg) => tg !== tag) : [...prev, tag]
    );
  };

  // Reset Filters
  const handleResetFilters = () => {
    triggerCatalogLoading(280);
    setCurrentCategory('all');
    setSelectedIndustry('All Industries');
    setPriceFilter('all');
    setSelectedModules([]);
    setSelectedTags([]);
    setSearchQuery('');
    setSortBy('popular');
  };

  // Compare Templates Handlers (max 3 templates)
  const comparedTemplates = useMemo(
    () =>
      compareTemplateIds
        .map((id) => templates.find((tpl) => tpl.id === id))
        .filter((tpl): tpl is TemplateItem => Boolean(tpl)),
    [compareTemplateIds, templates]
  );

  const handleToggleCompare = (template: TemplateItem) => {
    const exists = compareTemplateIds.includes(template.id);
    if (exists) {
      setCompareTemplateIds((prev) => prev.filter((id) => id !== template.id));
      showToast(`Removed "${template.title}" from Compare.`);
      return;
    }
    if (compareTemplateIds.length >= 3) {
      showToast('You can compare up to 3 templates side-by-side. Remove one first.', 'alert');
      return;
    }
    const nextCount = compareTemplateIds.length + 1;
    setCompareTemplateIds((prev) => [...prev, template.id]);
    showToast(`Added "${template.title}" to Compare (${nextCount}/3).`);
  };

  const handleAddCompareTemplate = (template: TemplateItem) => {
    if (compareTemplateIds.includes(template.id)) return;
    if (compareTemplateIds.length >= 3) {
      showToast('Comparison limit of 3 templates reached.', 'alert');
      return;
    }
    setCompareTemplateIds((prev) => [...prev, template.id]);
  };

  const handleRemoveCompareTemplate = (templateId: string) => {
    setCompareTemplateIds((prev) => prev.filter((id) => id !== templateId));
  };

  const handleClearCompare = () => {
    setCompareTemplateIds([]);
    setIsCompareModalOpen(false);
    setIsCompareDrawerOpen(false);
  };

  const handleQuickCompare = (template: TemplateItem) => {
    if (!compareTemplateIds.includes(template.id)) {
      if (compareTemplateIds.length >= 3) {
        showToast('Comparison pool is full (max 3). Remove one inside the drawer.', 'alert');
      } else {
        setCompareTemplateIds((prev) => [...prev, template.id]);
        showToast(`Added "${template.title}" to Quick Compare drawer.`);
      }
    }
    setIsCompareDrawerOpen(true);
  };

  const handleToggleLiveStatus = () => {
    setVendorLiveStatus((prev) => {
      const next = prev === 'online' ? 'away' : 'online';
      try {
        localStorage.setItem('msmebooks_vendor_live_status', next);
      } catch {
        // fallback
      }
      showToast(
        next === 'online'
          ? 'Vendor Live Status switched to Online — live SLA badges updated.'
          : 'Vendor Live Status switched to Away — support widgets now reflect queued replies.'
      );
      return next;
    });
  };

  const handleSubmitExpertInquiry = (inquiry: ExpertInquiry) => {
    setExpertInquiries((prev) => {
      const next = [inquiry, ...prev];
      try {
        localStorage.setItem('msmebooks_expert_inquiries', JSON.stringify(next));
      } catch {
        // fallback
      }
      return next;
    });
    showToast(
      `Question sent to ${inquiry.vendorName}! Logged in Vendor Portal > Expert Inquiries.`
    );
  };

  const handleMarkInquiryReplied = (inquiryId: string) => {
    setExpertInquiries((prev) => {
      const next = prev.map((inq) =>
        inq.id === inquiryId ? { ...inq, status: 'replied' as const } : inq
      );
      try {
        localStorage.setItem('msmebooks_expert_inquiries', JSON.stringify(next));
      } catch {
        // fallback
      }
      return next;
    });
    showToast('Inquiry marked as responded.');
  };

  const handleToggleUpdateNotify = (templateId: string) => {
    const target = templates.find((item) => item.id === templateId);
    setUpdateNotifyMap((prev) => {
      const nextVal = !prev[templateId];
      const next = { ...prev, [templateId]: nextVal };
      try {
        localStorage.setItem('msmebooks_update_notify', JSON.stringify(next));
      } catch {
        // fallback
      }
      if (target) {
        showToast(
          nextVal
            ? `Subscribed to release & changelog updates for "${target.title}".`
            : `Unsubscribed from changelog notifications for "${target.title}".`
        );
      }
      return next;
    });
  };

  // Add to cart
  const handleAddToCart = (
    template: TemplateItem,
    licenseType: 'single' | 'agency' | 'lifetime' = 'single'
  ) => {
    const existingIndex = cartItems.findIndex((i) => i.template.id === template.id);
    if (existingIndex > -1) {
      const nextQty = (cartItems[existingIndex].quantity ?? 1) + 1;
      setCartItems((prev) =>
        prev.map((item, idx) =>
          idx === existingIndex ? { ...item, quantity: nextQty } : item
        )
      );
      showToast(`Updated "${template.title}" to ${nextQty} units in your cart.`);
      setIsCartOpen(true);
      return;
    }

    let priceUSD = template.priceUSD;
    if (licenseType === 'agency') priceUSD = Math.round(template.priceUSD * 2.5);
    if (licenseType === 'lifetime') priceUSD = Math.round(template.priceUSD * 4.2);

    const newItem: CartItem = {
      template,
      licenseType,
      priceInUSD: template.isFree ? 0 : priceUSD,
      quantity: 1,
      includeImplementation: false,
      implementationCostUSD: template.implementationCostUSD || 0,
    };

    setCartItems((prev) => [...prev, newItem]);
    showToast(`Added "${template.title}" to cart!`);
    setIsCartOpen(true);
  };

  // Add AI-recommended multi-item pack into cart cleanly
  const handleAddPackToCart = (
    packItems: Array<{ template: TemplateItem; licenseType: 'single' | 'agency' | 'lifetime' }>
  ) => {
    setCartItems((prev) => {
      const next = [...prev];
      packItems.forEach(({ template, licenseType }) => {
        if (template.isFree) return;
        const existingIdx = next.findIndex((i) => i.template.id === template.id);
        let priceUSD = template.priceUSD;
        if (licenseType === 'agency') priceUSD = Math.round(template.priceUSD * 2.5);
        if (licenseType === 'lifetime') priceUSD = Math.round(template.priceUSD * 4.2);

        if (existingIdx === -1) {
          next.push({
            template,
            licenseType,
            priceInUSD: priceUSD,
            quantity: 1,
            includeImplementation: false,
            implementationCostUSD: template.implementationCostUSD || 0,
          });
        }
      });
      return next;
    });
    showToast(`Added ${packItems.length}-item AI recommended pack to cart!`);
    setIsCartOpen(true);
  };

  // Quick Buy: skips CartDrawer and launches CheckoutModal with the selected item alone
  const handleQuickBuy = (template: TemplateItem, includeImplementation = false) => {
    const hasImplFee = (template.implementationCostUSD || 0) > 0;
    const singleItem: CartItem = {
      template,
      licenseType: 'single',
      priceInUSD: template.isFree ? 0 : template.priceUSD,
      quantity: 1,
      includeImplementation: Boolean(includeImplementation && hasImplFee),
      implementationCostUSD: template.implementationCostUSD || 0,
    };
    setCheckoutItems([singleItem]);
    setCheckoutBundleInfo(undefined);
    setIsQuickBuyCheckout(true);
    setAppliedDiscountPercent(0);
    setDiscountCode('');
    setIsCartOpen(false);
    setIsCheckoutOpen(true);
  };

  // Remove from cart
  const handleRemoveFromCart = (templateId: string) => {
    setCartItems((prev) => prev.filter((i) => i.template.id !== templateId));
  };

  // Toggle optional separated implementation setup fee in Cart
  const handleToggleImplementationInCart = (templateId: string) => {
    setCartItems((prev) =>
      prev.map((item) =>
        item.template.id === templateId
          ? {
              ...item,
              includeImplementation: !item.includeImplementation,
              implementationCostUSD:
                item.implementationCostUSD ?? item.template.implementationCostUSD ?? 0,
            }
          : item
      )
    );
  };

  // Toggle optional separated implementation setup fee inside active CheckoutModal
  const handleToggleImplementationInCheckout = (templateId: string) => {
    setCheckoutItems((prev) =>
      prev.map((item) =>
        item.template.id === templateId
          ? {
              ...item,
              includeImplementation: !item.includeImplementation,
              implementationCostUSD:
                item.implementationCostUSD ?? item.template.implementationCostUSD ?? 0,
            }
          : item
      )
    );
  };

  // Update unit quantity in cart (supports 5+ Bulk Licensing eligibility)
  const handleUpdateQuantityInCart = (templateId: string, newQuantity: number) => {
    const clamped = Math.max(1, Math.min(500, Math.floor(newQuantity) || 1));
    setCartItems((prev) =>
      prev.map((item) =>
        item.template.id === templateId ? { ...item, quantity: clamped } : item
      )
    );
  };

  // Submit a vendor volume-based bulk licensing inquiry for 5+ units
  const handleSubmitBulkInquiryInCart = (
    templateId: string,
    inquiry: BulkLicenseInquiry
  ) => {
    const targetItem = cartItems.find((item) => item.template.id === templateId);
    setCartItems((prev) =>
      prev.map((item) =>
        item.template.id === templateId
          ? {
              ...item,
              quantity: Math.max(item.quantity ?? 1, inquiry.requestedUnits),
              bulkInquiry: inquiry,
            }
          : item
      )
    );
    if (targetItem) {
      showToast(
        `Bulk Licensing inquiry ${inquiry.referenceId} sent to ${targetItem.template.vendor.name} for ${inquiry.requestedUnits} units.`
      );
    }
  };

  // Update license in cart
  const handleUpdateLicenseInCart = (
    templateId: string,
    newLicense: 'single' | 'agency' | 'lifetime'
  ) => {
    setCartItems((prev) =>
      prev.map((item) => {
        if (item.template.id !== templateId) return item;
        let p = item.template.priceUSD;
        if (newLicense === 'agency') p = Math.round(item.template.priceUSD * 2.5);
        if (newLicense === 'lifetime') p = Math.round(item.template.priceUSD * 4.2);
        return {
          ...item,
          licenseType: newLicense,
          priceInUSD: item.template.isFree ? 0 : p,
        };
      })
    );
  };

  // Proceed to Checkout from Cart
  const handleProceedToCheckout = (
    discountPercent: number,
    code: string,
    selectedItemsForCheckout?: CartItem[],
    bundleInfo?: BundleSummaryInfo
  ) => {
    setAppliedDiscountPercent(discountPercent);
    setDiscountCode(code);
    setCheckoutItems(
      selectedItemsForCheckout && selectedItemsForCheckout.length > 0
        ? selectedItemsForCheckout
        : cartItems
    );
    setCheckoutBundleInfo(bundleInfo);
    setIsQuickBuyCheckout(false);
    setIsCartOpen(false);
    setIsCheckoutOpen(true);
  };

  // Checkout from Bundle Builder Modal
  const handleCheckoutFromBundleBuilder = (
    bundleItems: CartItem[],
    bundleInfo: BundleSummaryInfo
  ) => {
    setCheckoutItems(bundleItems);
    setCheckoutBundleInfo(bundleInfo);
    setIsQuickBuyCheckout(false);
    setAppliedDiscountPercent(0);
    setDiscountCode('');
    setIsBundleBuilderOpen(false);
    setIsCartOpen(false);
    setIsCheckoutOpen(true);
  };

  // Payment Success Callback
  const handlePaymentSuccess = (
    purchasedCartItems: CartItem[],
    orderRef: string,
    gatewayName: string
  ) => {
    const purchasedIds = new Set(purchasedCartItems.map((i) => i.template.id));
    const bundleMultiplier = checkoutBundleInfo?.isBundle
      ? 1 - checkoutBundleInfo.discountPercent / 100
      : 1;

    const newPurchases: PurchasedProduct[] = purchasedCartItems.map((c) => ({
      id: `pur-${Math.random().toString(36).substring(2, 7)}`,
      orderNumber: orderRef,
      templateId: c.template.id,
      templateTitle: c.template.title,
      thumbnail: c.template.thumbnail,
      purchaseDate: 'Nov 08, 2026',
      licenseKey: `MSME-${c.template.id.replace('tpl-', '').toUpperCase()}-${Math.floor(
        1000 + Math.random() * 9000
      )}-LIVE`,
      licenseType:
        c.licenseType === 'agency'
          ? 'Agency License'
          : c.licenseType === 'lifetime'
          ? 'Lifetime Enterprise'
          : 'Standard Commercial License',
      amountPaid: Number(
        (
          c.priceInUSD * (c.quantity ?? 1) * bundleMultiplier +
          (c.includeImplementation
            ? c.implementationCostUSD ?? c.template.implementationCostUSD ?? 0
            : 0)
        ).toFixed(2)
      ),
      currency: selectedCurrency,
      paymentGateway: gatewayName,
      downloadCount: 0,
      maxDownloads: 25,
      version: c.template.version,
      installedWorkspaces: [CONNECTED_WORKSPACES[0].id],
    }));

    setPurchasedProducts((prev) => [...newPurchases, ...prev]);
    // Only remove purchased items from cart (keeps existing cart intact during Quick Buy!)
    if (!isQuickBuyCheckout) {
      setCartItems((prev) => prev.filter((item) => !purchasedIds.has(item.template.id)));
    }
    showToast(`Order ${orderRef} processed successfully! Available in your account.`);
  };

  // Launch Live Demo
  const handleOpenDemoById = (templateId: string) => {
    const target = templates.find((tpl) => tpl.id === templateId) || templates[0];
    setDemoTemplate(target);
  };

  // Launch 1-Click Install
  const handleOpenInstallById = (templateId: string) => {
    const target = templates.find((tpl) => tpl.id === templateId) || templates[0];
    setInstallTemplate(target);
  };

  // Open customizer with specific template
  const handleOpenCustomizerWithTemplate = (templateId: string) => {
    setCustomizerTemplateId(templateId);
    setIsCustomizerOpen(true);
  };

  // Publish or update verified customer review on a purchased template
  const handleSubmitReview = (payload: {
    templateId: string;
    rating: number;
    author: string;
    company: string;
    comment: string;
  }) => {
    const reviewId = `rev-user-${payload.templateId}`;
    const existingUserReview = userReviewsMap[payload.templateId];
    const newReview: TemplateReview = {
      id: reviewId,
      author: payload.author,
      company: payload.company,
      rating: payload.rating,
      date: 'Nov 16, 2026',
      comment: payload.comment,
      verified: true,
    };

    const nextMap = { ...userReviewsMap, [payload.templateId]: newReview };
    setUserReviewsMap(nextMap);
    try {
      localStorage.setItem('msmebooks_user_reviews', JSON.stringify(nextMap));
    } catch {
      // storage fallback
    }

    let reviewedTitle = 'template';
    setTemplates((prev) =>
      prev.map((tpl) => {
        if (tpl.id !== payload.templateId) return tpl;
        reviewedTitle = tpl.title;
        const baseCount = existingUserReview ? tpl.reviewsCount : tpl.reviewsCount + 1;
        const totalScoreBefore = tpl.rating * tpl.reviewsCount;
        const adjustedScore = existingUserReview
          ? totalScoreBefore - existingUserReview.rating + payload.rating
          : totalScoreBefore + payload.rating;
        const updatedRating = Number((adjustedScore / Math.max(1, baseCount)).toFixed(2));
        return {
          ...tpl,
          rating: updatedRating,
          reviewsCount: baseCount,
          reviews: [newReview, ...tpl.reviews.filter((r) => r.id !== reviewId)],
        };
      })
    );

    setReviewTargetTemplateId(null);
    showToast(
      existingUserReview
        ? `Updated your verified review for "${reviewedTitle}".`
        : `Thank you! Your review for "${reviewedTitle}" is now live.`
    );
  };

  // Filtered Templates Calculation (including Tags!)
  const filteredTemplates = useMemo(() => {
    return templates
      .filter((item) => {
        // 1. Search Query
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase().trim();
          const matchesTitle = item.title.toLowerCase().includes(q);
          const matchesTagline = item.tagline.toLowerCase().includes(q);
          const matchesDesc = item.description.toLowerCase().includes(q);
          const matchesIndustry = item.industry.toLowerCase().includes(q);
          const matchesCategory = item.category.toLowerCase().includes(q);
          const matchesVendor = item.vendor.name.toLowerCase().includes(q);
          const matchesModules = item.compatibleModules.some((m) => m.toLowerCase().includes(q));
          const matchesTags = item.tags?.some((tg) => tg.toLowerCase().includes(q));

          if (
            !matchesTitle &&
            !matchesTagline &&
            !matchesDesc &&
            !matchesIndustry &&
            !matchesCategory &&
            !matchesVendor &&
            !matchesModules &&
            !matchesTags
          ) {
            return false;
          }
        }

        // 2. Category
        if (currentCategory !== 'all' && item.category !== currentCategory) {
          return false;
        }

        // 3. Industry
        if (selectedIndustry !== 'All Industries' && item.industry !== selectedIndustry) {
          return false;
        }

        // 4. Price Filter
        if (priceFilter === 'free' && !item.isFree) return false;
        if (priceFilter === 'premium' && item.isFree) return false;
        if (
          priceFilter === 'discounted' &&
          (!item.originalPriceUSD || item.originalPriceUSD <= item.priceUSD)
        )
          return false;

        // 5. Selected Modules Filter
        if (selectedModules.length > 0) {
          const hasAllModules = selectedModules.every((mod) =>
            item.compatibleModules.includes(mod)
          );
          if (!hasAllModules) return false;
        }

        // 6. Selected Tags Filter
        if (selectedTags.length > 0) {
          const hasAllTags = selectedTags.every((tg) => item.tags?.includes(tg));
          if (!hasAllTags) return false;
        }

        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'latest') return b.version.localeCompare(a.version);
        if (sortBy === 'rating') return b.rating - a.rating;
        if (sortBy === 'downloads') return b.downloadsCount - a.downloadsCount;
        if (sortBy === 'price-low') return a.priceUSD - b.priceUSD;
        if (sortBy === 'price-high') return b.priceUSD - a.priceUSD;
        return b.downloadsCount - a.downloadsCount;
      });
  }, [
    templates,
    searchQuery,
    currentCategory,
    selectedIndustry,
    priceFilter,
    selectedModules,
    selectedTags,
    sortBy,
  ]);

  const freeOfficialTemplates = useMemo(() => templates.filter((item) => item.isFree), [templates]);
  const [freeSlideIndex, setFreeSlideIndex] = useState<number>(0);

  // Cards per slide follow the row layout: 2 from tablet up, 1 on phones.
  const getFreePerView = () =>
    typeof window !== 'undefined' && window.innerWidth < 768 ? 1 : 2;
  const [freePerView, setFreePerView] = useState<number>(getFreePerView);

  useEffect(() => {
    const onResize = () => setFreePerView(getFreePerView());
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    setFreeSlideIndex(0);
  }, [freePerView]);

  const freeSlides = useMemo(() => {
    const chunks: TemplateItem[][] = [];
    for (let i = 0; i < freeOfficialTemplates.length; i += freePerView) {
      chunks.push(freeOfficialTemplates.slice(i, i + freePerView));
    }
    return chunks;
  }, [freeOfficialTemplates, freePerView]);

  const totalFreeSlides = freeSlides.length;
  const safeFreeSlideIndex = totalFreeSlides > 0 ? freeSlideIndex % totalFreeSlides : 0;

  // Catalog Pagination, View More & Auto-Load State
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(4);
  const [extraLoadedCount, setExtraLoadedCount] = useState<number>(0);
  const [autoLoadEnabled, setAutoLoadEnabled] = useState<boolean>(false);
  const [isLoadingNextPage, setIsLoadingNextPage] = useState<boolean>(false);
  const loadMoreSentinelRef = React.useRef<HTMLDivElement | null>(null);

  // Reset pagination whenever filters, search, sort, or page size change
  useEffect(() => {
    setCurrentPage(1);
    setExtraLoadedCount(0);
  }, [
    searchQuery,
    currentCategory,
    selectedIndustry,
    priceFilter,
    selectedModules,
    selectedTags,
    sortBy,
    pageSize,
  ]);

  const totalCatalogItems = filteredTemplates.length;
  const totalPages = Math.max(1, Math.ceil(totalCatalogItems / pageSize));
  const safeCurrentPage = Math.min(currentPage, totalPages);
  const startItemIndex = (safeCurrentPage - 1) * pageSize;
  const endItemIndex = Math.min(
    totalCatalogItems,
    startItemIndex + pageSize + extraLoadedCount
  );
  const remainingItemsCount = Math.max(0, totalCatalogItems - endItemIndex);

  const paginatedTemplates = useMemo(
    () => filteredTemplates.slice(startItemIndex, endItemIndex),
    [filteredTemplates, startItemIndex, endItemIndex]
  );

  const activeSupportTemplate = useMemo(() => {
    if (detailsTemplate) return detailsTemplate;
    if (demoTemplate) return demoTemplate;
    if (askExpertTemplate) return askExpertTemplate;
    if (vendorProfileTarget) {
      const matched = templates.find(
        (tpl) =>
          tpl.vendor.id === vendorProfileTarget.id ||
          tpl.vendor.name === vendorProfileTarget.name
      );
      if (matched) return matched;
    }
    if (filteredTemplates.length > 0) return filteredTemplates[0];
    if (activeSpotlightEntry) {
      const matched = templates.find(
        (tpl) => tpl.vendor.id === activeSpotlightEntry.vendor.id
      );
      if (matched) return matched;
    }
    return templates[0] || null;
  }, [
    detailsTemplate,
    demoTemplate,
    askExpertTemplate,
    vendorProfileTarget,
    filteredTemplates,
    activeSpotlightEntry,
    templates,
  ]);

  const handleCatalogPageChange = (targetPage: number) => {
    const clamped = Math.max(1, Math.min(targetPage, totalPages));
    setCurrentPage(clamped);
    setExtraLoadedCount(0);
    const catalogEl = document.getElementById('marketplace-catalog');
    if (catalogEl) {
      catalogEl.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleCatalogViewMore = () => {
    if (remainingItemsCount <= 0) return;
    setExtraLoadedCount((prev) => prev + pageSize);
  };

  // Automatic page loading when scrolling near bottom (when autoLoadEnabled is ON)
  useEffect(() => {
    if (
      !autoLoadEnabled ||
      remainingItemsCount <= 0 ||
      isCatalogLoading ||
      isLoadingNextPage
    ) {
      return;
    }

    const sentinel = loadMoreSentinelRef.current;
    if (!sentinel || typeof IntersectionObserver === 'undefined') return;

    let timerId: number | null = null;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setIsLoadingNextPage(true);
          timerId = window.setTimeout(() => {
            setExtraLoadedCount((prev) => prev + pageSize);
            setIsLoadingNextPage(false);
          }, 280);
        }
      },
      { rootMargin: '160px' }
    );

    observer.observe(sentinel);
    return () => {
      observer.disconnect();
      if (timerId !== null) {
        window.clearTimeout(timerId);
      }
    };
  }, [
    autoLoadEnabled,
    remainingItemsCount,
    isCatalogLoading,
    isLoadingNextPage,
    pageSize,
  ]);

  const handleExitLivePresentation = () => {
    setLivePresentationSlug(null);
    if (typeof window !== 'undefined') {
      const cleanPath = window.location.pathname || '/';
      window.history.pushState({}, '', cleanPath);
    }
  };

  if (liveTemplate) {
    return (
      <div className="min-h-screen bg-slate-100 dark:bg-slate-950 transition-colors">
        <ScrollProgressBar />
        <LivePresentationPage
          template={liveTemplate}
          selectedCurrency={selectedCurrency}
          language={language}
          theme={theme}
          onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
          onQuickBuy={handleQuickBuy}
          onInstallDirect={setInstallTemplate}
          onBackToMarketplace={handleExitLivePresentation}
        />

        {installTemplate && (
          <InstallModal
            template={installTemplate}
            onClose={() => setInstallTemplate(null)}
            onOpenCustomizerWithTemplate={handleOpenCustomizerWithTemplate}
          />
        )}

        <CheckoutModal
          isOpen={isCheckoutOpen}
          onClose={() => setIsCheckoutOpen(false)}
          items={checkoutItems}
          selectedCurrency={selectedCurrency}
          language={language}
          appliedDiscountPercent={appliedDiscountPercent}
          discountCode={discountCode}
          bundleInfo={checkoutBundleInfo}
          isQuickBuy={isQuickBuyCheckout}
          onToggleImplementation={handleToggleImplementationInCheckout}
          onPaymentSuccess={handlePaymentSuccess}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col text-slate-900 dark:text-slate-100 selection:bg-lime-400 selection:text-slate-900 font-sans transition-colors">
      {/* Top-of-Viewport Scroll Progress Indicator Bar */}
      <ScrollProgressBar />


      {/* In-app Toast Notification Stack */}
      {toasts.length > 0 && (
        <div className="fixed top-20 right-5 z-60 flex flex-col gap-2 max-w-sm w-full pointer-events-none px-4 sm:px-0">
          {toasts.map((toast) => (
            <div
              key={toast.id}
              className={`pointer-events-auto px-4 py-3 rounded-xl shadow-2xl flex items-start gap-2.5 text-xs font-bold animate-fade-in border ${
                toast.variant === 'price-drop'
                  ? 'bg-emerald-700 text-white border-emerald-400'
                  : toast.variant === 'alert'
                  ? 'bg-slate-900 text-white border-amber-400/80'
                  : 'bg-[#0F52BA] text-white border-blue-400'
              }`}
              role="status"
            >
              {toast.variant === 'price-drop' ? (
                <TrendingDown className="w-4 h-4 text-lime-300 shrink-0 mt-0.5" />
              ) : toast.variant === 'alert' ? (
                <BellRing className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              ) : (
                <CheckCircle2 className="w-4 h-4 text-[#84CC16] shrink-0 mt-0.5" />
              )}
              <span className="flex-1 leading-snug">{toast.message}</span>
              <button
                type="button"
                onClick={() => setToasts((prev) => prev.filter((toastItem) => toastItem.id !== toast.id))}
                className="text-white/70 hover:text-white shrink-0 cursor-pointer"
                aria-label="Dismiss notification"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Main Brand Header */}
      <Header
        currentCategory={currentCategory}
        onSelectCategory={(cat) => {
          setCurrentCategory(cat);
          setPriceFilter('all');
          const catalogEl = document.getElementById('marketplace-catalog');
          if (catalogEl) {
            catalogEl.scrollIntoView({ behavior: 'smooth' });
          }
        }}
        selectedCurrency={selectedCurrency}
        onSelectCurrency={setSelectedCurrency}
        language={language}
        onSelectLanguage={handleSelectLanguage}
        isLanguageAutoDetected={isLanguageAutoDetected}
        detectedBrowserLocale={detectedBrowserLocale}
        onResetLanguageToAuto={handleResetLanguageToAuto}
        theme={theme}
        onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
        isOnline={isOnline}
        onToggleOfflinePreview={() => {
          setOfflinePreviewOverride((prev) => {
            const next = !prev;
            showToast(
              next
                ? 'Offline Mode preview enabled — browsing cached local catalog.'
                : 'Connection restored — Live marketplace sync active.'
            );
            return next;
          });
        }}
        cartCount={cartItems.reduce((sum, item) => sum + (item.quantity ?? 1), 0)}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenBundleBuilder={() => setIsBundleBuilderOpen(true)}
        wishlistCount={wishlist.length}
        onOpenWishlist={() => {
          setDashboardTab('wishlist');
          setIsCustomerDashboardOpen(true);
        }}
        onOpenAiAssistant={() => setIsAiAssistantOpen(true)}
        onOpenCustomizer={() => {
          setCustomizerTemplateId(undefined);
          setIsCustomizerOpen(true);
        }}
        onOpenDashboard={() => {
          setDashboardTab('purchases');
          setIsCustomerDashboardOpen(true);
        }}
        onOpenVendorPortal={navigateToVendorAuth}
        onOpenPartnerOnboarding={() => setIsPartnerOnboardingOpen(true)}
        onOpenAdminPanel={() => setIsAdminPanelOpen(true)}
        onOpenSupport={() => setIsSupportModalOpen(true)}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onSearchSubmit={() => {
          const catalogEl = document.getElementById('marketplace-catalog');
          if (catalogEl) {
            catalogEl.scrollIntoView({ behavior: 'smooth' });
          }
        }}
        onFreeOnlyToggle={handleFreeOnlyToggle}
        isFreeOnly={priceFilter === 'free'}
      />

      <main className="flex-1">
        {/* Hero Section */}
        <HomeHero
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onSearchSubmit={() => {
            const catalogEl = document.getElementById('marketplace-catalog');
            if (catalogEl) {
              catalogEl.scrollIntoView({ behavior: 'smooth' });
            }
          }}
          onExploreTemplates={() => {
            handleResetFilters();
            const catalogEl = document.getElementById('marketplace-catalog');
            if (catalogEl) {
              catalogEl.scrollIntoView({ behavior: 'smooth' });
            }
          }}
          onBrowseFreeTemplates={handleFreeOnlyToggle}
          onQuickChipClick={(chip) => {
            if (availableTags.includes(chip)) {
              setSelectedTags([chip]);
              setSearchQuery('');
            } else {
              setSearchQuery(chip);
            }
            const catalogEl = document.getElementById('marketplace-catalog');
            if (catalogEl) {
              catalogEl.scrollIntoView({ behavior: 'smooth' });
            }
          }}
          selectedCurrency={selectedCurrency}
          language={language}
          onViewDetails={(template) => setDetailsTemplate(template)}
          onLiveDemo={(template) => setDemoTemplate(template)}
          onQuickBuy={handleQuickBuy}
          onInstallDirect={(template) => setInstallTemplate(template)}
          onToggleWishlist={handleToggleWishlist}
          wishlistTemplateIds={wishlist}
          purchasedProducts={purchasedProducts}
          catalogTemplates={templates}
          onFilterByVendor={(vendorName) => {
            triggerCatalogLoading(260);
            setCurrentCategory('all');
            setSelectedIndustry('All Industries');
            setPriceFilter('all');
            setSearchQuery(vendorName);
            const catalogEl = document.getElementById('marketplace-catalog');
            if (catalogEl) {
              catalogEl.scrollIntoView({ behavior: 'smooth' });
            }
          }}
          onOpenAiAssistant={() => setIsAiAssistantOpen(true)}
          spotlightVendorIndex={spotlightVendorIndex}
          onSpotlightVendorIndexChange={setSpotlightVendorIndex}
        />

        {/* Featured Commercial Categories Grid */}
        <CategoryGrid
          onSelectCategory={(cat, ind) => {
            setCurrentCategory(cat);
            if (ind) setSelectedIndustry(ind);
            setPriceFilter('all');
            const catalogEl = document.getElementById('marketplace-catalog');
            if (catalogEl) {
              catalogEl.scrollIntoView({ behavior: 'smooth' });
            }
          }}
        />

        {/* Interactive Theme Showcase */}
        <InteractiveShowcase
          onOpenLiveDemo={handleOpenDemoById}
          onInstallTemplate={handleOpenInstallById}
          selectedCurrency={selectedCurrency}
        />

        {/* Catalog Section: Search, Filters & Product Grid */}
        <section id="marketplace-catalog" className="scroll-mt-24">
          {/* Advanced Search & Filtering Bar */}
          <SearchAndFilters
            currentCategory={currentCategory}
            onSelectCategory={(cat) => {
              triggerCatalogLoading(260);
              setCurrentCategory(cat);
            }}
            selectedIndustry={selectedIndustry}
            onSelectIndustry={(ind) => {
              triggerCatalogLoading(260);
              setSelectedIndustry(ind);
            }}
            priceFilter={priceFilter}
            onPriceFilterChange={(pf) => {
              triggerCatalogLoading(260);
              setPriceFilter(pf);
            }}
            selectedModules={selectedModules}
            onToggleModule={handleToggleModule}
            selectedTags={selectedTags}
            availableTags={availableTags}
            onToggleTag={handleToggleTag}
            sortBy={sortBy}
            onSortByChange={(s) => {
              triggerCatalogLoading(220);
              setSortBy(s);
            }}
            viewMode={viewMode}
            onViewModeChange={setViewMode}
            totalResults={filteredTemplates.length}
            onResetFilters={handleResetFilters}
            language={language}
          />

          {/* Catalog Products Area */}
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
            {/* Active Filter Indicators */}
            <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
              <div>
                <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
                  {currentCategory === 'all'
                    ? t.filters.catalogHeadingAll
                    : `${currentCategory.replace('-', ' ').toUpperCase()}`}
                  {selectedIndustry !== 'All Industries' && ` • ${selectedIndustry}`}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {t.filters.catalogSubheading}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {selectedTags.map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => handleToggleTag(tag)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-blue-100 dark:bg-blue-950 text-[#0F52BA] dark:text-[#84CC16] text-xs font-bold border border-blue-200 dark:border-blue-800 cursor-pointer"
                  >
                    <span>#{tag}</span>
                    <X className="w-3 h-3" />
                  </button>
                ))}

                {priceFilter === 'free' && (
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-lime-100 dark:bg-lime-950 text-lime-900 dark:text-[#84CC16] text-xs font-bold border border-lime-300 dark:border-lime-700">
                    <Tag className="w-3.5 h-3.5" />
                    <span>Filtered: 100% Free Official Templates</span>
                  </div>
                )}

                {comparedTemplates.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setIsCompareModalOpen(true)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0F52BA] hover:bg-[#0A3D91] text-white text-xs font-bold shadow-xs transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <Scale className="w-3.5 h-3.5 text-[#84CC16]" />
                    <span>Compare ({comparedTemplates.length}/3)</span>
                  </button>
                )}
              </div>
            </div>

            {/* Template Product Cards Grid / List */}
            {isCatalogLoading ? (
              <div
                className={
                  viewMode === 'grid'
                    ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6'
                    : 'space-y-4'
                }
                aria-busy="true"
                aria-label="Loading marketplace templates"
              >
                {Array.from({ length: viewMode === 'grid' ? 8 : 4 }).map((_, index) => (
                  <TemplateCardSkeleton key={index} viewMode={viewMode} />
                ))}
              </div>
            ) : filteredTemplates.length === 0 ? (
              <div className="py-20 text-center bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-8 space-y-4 shadow-sm">
                <div className="w-16 h-16 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-400 flex items-center justify-center mx-auto">
                  <Filter className="w-8 h-8 text-slate-400" />
                </div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  {t.filters.noResultsTitle}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
                  {t.filters.noResultsDesc}
                </p>
                <button
                  onClick={handleResetFilters}
                  className="px-4 py-2 bg-[#0F52BA] text-white text-xs font-bold rounded-xl shadow-xs cursor-pointer"
                >
                  {t.filters.resetAllFilters}
                </button>
              </div>
            ) : (
              <>
                <div
                  className={
                    viewMode === 'grid'
                      ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6'
                      : 'space-y-4'
                  }
                >
                  {paginatedTemplates.map((template) => (
                    <TemplateCard
                      key={template.id}
                      template={template}
                      selectedCurrency={selectedCurrency}
                      language={language}
                      onViewDetails={setDetailsTemplate}
                      onLivePreview={setDemoTemplate}
                      onAddToCart={handleAddToCart}
                      onQuickBuy={handleQuickBuy}
                      onInstallDirect={setInstallTemplate}
                      isInCart={cartItems.some((c) => c.template.id === template.id)}
                      isWishlisted={wishlist.includes(template.id)}
                      onToggleWishlist={handleToggleWishlist}
                      onOpenPriceAlert={setPriceAlertTemplate}
                      activePriceAlert={priceAlerts.find((a) => a.templateId === template.id)}
                      onFilterByVendor={(vendorName) => {
                        triggerCatalogLoading(260);
                        setCurrentCategory('all');
                        setSelectedIndustry('All Industries');
                        setPriceFilter('all');
                        setSearchQuery(vendorName);
                        const catalogEl = document.getElementById('marketplace-catalog');
                        if (catalogEl) {
                          catalogEl.scrollIntoView({ behavior: 'smooth' });
                        }
                      }}
                      onTagClick={(clickedTag) => {
                        triggerCatalogLoading(220);
                        setSelectedTags((prev) =>
                          prev.includes(clickedTag) ? prev : [...prev, clickedTag]
                        );
                      }}
                      allTemplates={templates}
                      viewMode={viewMode}
                      isCompared={compareTemplateIds.includes(template.id)}
                      onToggleCompare={handleToggleCompare}
                      onQuickCompare={handleQuickCompare}
                      onAskExpert={setAskExpertTemplate}
                      onShareTemplate={() => showToast('Link copied!')}
                      isSpotlightVendor={Boolean(
                        activeSpotlightEntry &&
                          template.vendor.id === activeSpotlightEntry.vendor.id
                      )}
                      spotlightRank={activeSpotlightRank}
                      purchasedIndustries={purchasedIndustries}
                      purchasedTemplateIds={purchasedTemplateIds}
                      vendorLiveStatus={vendorLiveStatus}
                    />
                  ))}
                </div>

                <CatalogPagination
                  currentPage={safeCurrentPage}
                  totalPages={totalPages}
                  pageSize={pageSize}
                  totalItems={totalCatalogItems}
                  startItemIndex={startItemIndex}
                  endItemIndex={endItemIndex}
                  remainingItemsCount={remainingItemsCount}
                  autoLoadEnabled={autoLoadEnabled}
                  isLoadingNextPage={isLoadingNextPage}
                  language={language}
                  sentinelRef={loadMoreSentinelRef}
                  onPageChange={handleCatalogPageChange}
                  onViewMore={handleCatalogViewMore}
                  onPageSizeChange={(newSize) => setPageSize(newSize)}
                  onToggleAutoLoad={() => {
                    setAutoLoadEnabled((prev) => {
                      const next = !prev;
                      showToast(
                        next
                          ? 'Auto-load enabled — next pages load automatically as you scroll.'
                          : 'Manual pagination enabled.'
                      );
                      return next;
                    });
                  }}
                />
              </>
            )}
          </div>
        </section>

        {/* Free Official Templates Highlights Sliding Showcase (2 per slide on tablet/desktop, 1 on phones) */}
        {freeOfficialTemplates.length > 0 && priceFilter !== 'free' && (
          <section className="py-14 bg-gradient-to-r from-emerald-950 via-slate-900 to-blue-950 text-white border-y border-slate-800">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-[#84CC16]">
                    Community Resources • MsmeBooks Back Office Ready
                  </span>
                  <h3 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">
                    100% Free Official Business Templates
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-2xl">
                    Compliant tax invoices (FIRS, KRA eTIMS, SARS), payroll, stock audits, offline POS &amp; cash flow suites engineered to connect free with MsmeBooks back office tools.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 self-start md:self-auto">

                  <button
                    onClick={handleFreeOnlyToggle}
                    className="px-4 py-2 bg-[#84CC16] hover:bg-lime-400 text-[#0A3D91] text-xs font-black rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <span>View All {freeOfficialTemplates.length} Free Templates</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Sliding Carousel Viewport */}
              <div className="overflow-hidden">
                <div
                  className="flex transition-transform duration-500 ease-out"
                  style={{ transform: `translateX(-${safeFreeSlideIndex * 100}%)` }}
                >
                  {freeSlides.map((slidePair, slideIdx) => (
                    <div
                      key={slideIdx}
                      className="w-full shrink-0 grid grid-cols-1 md:grid-cols-2 gap-6"
                    >
                      {slidePair.map((freeItem) => (
                        <div
                          key={freeItem.id}
                          className="bg-white/10 backdrop-blur-md rounded-2xl border border-white/20 p-5 flex flex-col justify-between gap-4"
                        >
                          <div className="flex items-start gap-4">
                            <img
                              src={freeItem.thumbnail}
                              alt={freeItem.title}
                              className="w-20 h-20 rounded-xl object-cover border border-white/20 shrink-0"
                            />
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded bg-lime-400 text-slate-900 shrink-0">
                                  Free Community
                                </span>
                                <span className="text-xs sm:text-sm font-bold text-white leading-snug">
                                  {freeItem.title}
                                </span>
                              </div>
                              <p className="text-xs text-slate-300 mt-1.5 line-clamp-2 leading-relaxed">
                                {freeItem.tagline}
                              </p>
                              <div className="mt-2.5 flex flex-wrap items-center gap-2 text-[11px] text-lime-300 font-semibold">
                                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                                <span>Connects Free with MsmeBooks Back Office Tools</span>
                              </div>
                              <div className="mt-2 flex flex-wrap items-center gap-2">
                                <a
                                  href={`?live=${freeItem.slug}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-white/10 hover:bg-white/20 text-sky-200 font-mono text-[10px] border border-white/15 transition-colors"
                                >
                                  <span>live.msmebooks.store/{freeItem.slug}</span>
                                  <ExternalLink className="w-2.5 h-2.5" />
                                </a>
                                {typeof freeItem.implementationCostUSD === 'number' &&
                                  freeItem.implementationCostUSD > 0 && (
                                    <span
                                      className="inline-flex items-center gap-1 text-[11px] text-amber-300 font-bold"
                                      title={freeItem.implementationScope}
                                    >
                                      <Wrench className="w-3 h-3" />
                                      <span>
                                        Setup Opt: +
                                        {formatCurrency(
                                          freeItem.implementationCostUSD,
                                          selectedCurrency
                                        )}
                                      </span>
                                    </span>
                                  )}
                              </div>
                            </div>
                          </div>

                          <div className="pt-3 border-t border-white/15 flex flex-wrap items-center justify-between gap-2">
                            <span className="text-[10px] font-mono text-slate-300 truncate max-w-[220px]">
                              {freeItem.compatibleModules
                                .map((m) => m.replace('MsmeBooks ', ''))
                                .join(' · ')}
                            </span>

                            <div className="flex flex-wrap items-center gap-2 ml-auto">
                              <button
                                onClick={() => setDemoTemplate(freeItem)}
                                className="px-3 py-2 bg-white/15 hover:bg-white/25 text-white text-xs font-bold rounded-xl transition-colors cursor-pointer"
                              >
                                Preview
                              </button>
                              {typeof freeItem.implementationCostUSD === 'number' &&
                                freeItem.implementationCostUSD > 0 && (
                                  <button
                                    type="button"
                                    onClick={() => handleQuickBuy(freeItem, true)}
                                    className="px-3 py-2 bg-amber-400 hover:bg-amber-300 text-slate-900 text-xs font-black rounded-xl shadow-md flex items-center gap-1 transition-all cursor-pointer"
                                    title={freeItem.implementationScope}
                                  >
                                    <Wrench className="w-3.5 h-3.5" />
                                    <span>
                                      Setup (
                                      {formatCurrency(
                                        freeItem.implementationCostUSD,
                                        selectedCurrency
                                      )}
                                      )
                                    </span>
                                  </button>
                                )}
                              <button
                                onClick={() => setInstallTemplate(freeItem)}
                                className="px-3.5 py-2 bg-[#84CC16] hover:bg-lime-400 text-[#0A3D91] text-xs font-black rounded-xl shadow-md flex items-center gap-1.5 transition-all cursor-pointer"
                                title={t.card.connectBackOffice}
                              >
                                <Link2 className="w-3.5 h-3.5" />
                                <span>{t.card.installDirect}</span>
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
              </div>

              {/* Bottom slider controls: prev arrow, pagination dots, next arrow */}
              {totalFreeSlides > 1 && (
                <div className="mt-8 flex items-center justify-center gap-4">
                  <button
                    type="button"
                    onClick={() =>
                      setFreeSlideIndex((prev) => (prev - 1 + totalFreeSlides) % totalFreeSlides)
                    }
                    aria-label="Previous free templates slide"
                    className="w-10 h-10 rounded-full bg-white/10 border border-white/25 text-white hover:bg-white/20 flex items-center justify-center transition-colors cursor-pointer shrink-0"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <div className="flex items-center justify-center gap-2">
                    {freeSlides.map((_, idx) => {
                      const isActive = idx === safeFreeSlideIndex;
                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setFreeSlideIndex(idx)}
                          aria-label={`Show free themes slide ${idx + 1}`}
                          aria-current={isActive ? 'true' : undefined}
                          className={`h-2.5 rounded-full transition-all duration-300 cursor-pointer ${
                            isActive ? 'w-8 bg-[#84CC16]' : 'w-2.5 bg-white/30 hover:bg-white/50'
                          }`}
                        />
                      );
                    })}
                  </div>
                  <button
                    type="button"
                    onClick={() => setFreeSlideIndex((prev) => (prev + 1) % totalFreeSlides)}
                    aria-label="Next free templates slide"
                    className="w-10 h-10 rounded-full bg-[#84CC16] text-[#0A3D91] hover:bg-lime-400 shadow-md flex items-center justify-center transition-colors cursor-pointer shrink-0"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </div>
              )}
            </div>
          </section>
        )}
      </main>

      {/* Global Footer */}
      <Footer
        onSelectCategory={(cat, ind) => {
          setCurrentCategory(cat);
          if (ind) setSelectedIndustry(ind);
          const catalogEl = document.getElementById('marketplace-catalog');
          if (catalogEl) {
            catalogEl.scrollIntoView({ behavior: 'smooth' });
          }
        }}
        onOpenVendorPortal={navigateToVendorAuth}
        onOpenPartnerOnboarding={() => setIsPartnerOnboardingOpen(true)}
        onOpenAdminPanel={() => setIsAdminPanelOpen(true)}
        onOpenSupport={() => setIsSupportModalOpen(true)}
        onOpenCustomizer={() => {
          setCustomizerTemplateId(undefined);
          setIsCustomizerOpen(true);
        }}
        onOpenAiAssistant={() => setIsAiAssistantOpen(true)}
      />

      {/* --- MODALS & WORKFLOW DRAWERS --- */}

      {/* 1. Template Details Modal */}
      {detailsTemplate && (
        <TemplateDetailsModal
          template={templates.find((item) => item.id === detailsTemplate.id) || detailsTemplate}
          selectedCurrency={selectedCurrency}
          onClose={() => setDetailsTemplate(null)}
          onLivePreview={(tpl) => {
            setDetailsTemplate(null);
            setDemoTemplate(tpl);
          }}
          onAddToCart={handleAddToCart}
          onInstallDirect={(tpl) => {
            setDetailsTemplate(null);
            setInstallTemplate(tpl);
          }}
          isInCart={cartItems.some((c) => c.template.id === detailsTemplate.id)}
          isWishlisted={wishlist.includes(detailsTemplate.id)}
          onToggleWishlist={handleToggleWishlist}
          onOpenPriceAlert={setPriceAlertTemplate}
          hasPriceAlert={priceAlerts.some((a) => a.templateId === detailsTemplate.id && a.active)}
          onFilterByVendor={(vendorName) => {
            triggerCatalogLoading(260);
            setCurrentCategory('all');
            setSelectedIndustry('All Industries');
            setPriceFilter('all');
            setSearchQuery(vendorName);
            const catalogEl = document.getElementById('marketplace-catalog');
            if (catalogEl) {
              catalogEl.scrollIntoView({ behavior: 'smooth' });
            }
          }}
          isCompared={compareTemplateIds.includes(detailsTemplate.id)}
          onToggleCompare={handleToggleCompare}
          allTemplates={templates}
          onSelectTemplate={(tpl) => setDetailsTemplate(tpl)}
          isPurchased={purchasedProducts.some((p) => p.templateId === detailsTemplate.id)}
          hasUserReviewed={Boolean(userReviewsMap[detailsTemplate.id])}
          onOpenLeaveReview={(tpl) => setReviewTargetTemplateId(tpl.id)}
          vendorLiveStatus={vendorLiveStatus}
          onOpenAskExpert={(tpl) => {
            setDetailsTemplate(null);
            setAskExpertTemplate(tpl);
          }}
          onOpenVendorProfile={(vendor) => {
            setDetailsTemplate(null);
            setVendorProfileTarget(vendor);
          }}
          onTagClick={(clickedTag) => {
            setDetailsTemplate(null);
            triggerCatalogLoading(220);
            setSearchQuery(clickedTag);
            const catalogEl = document.getElementById('marketplace-catalog');
            if (catalogEl) {
              catalogEl.scrollIntoView({ behavior: 'smooth' });
            }
          }}
          onSelectCurrency={setSelectedCurrency}
          updateNotifyMap={updateNotifyMap}
          onToggleUpdateNotify={handleToggleUpdateNotify}
        />
      )}

      {/* 2. Full-Screen Interactive Live Demo Sandbox */}
      {demoTemplate && (
        <LiveDemoModal
          template={demoTemplate}
          selectedCurrency={selectedCurrency}
          onClose={() => setDemoTemplate(null)}
          onAddToCart={handleAddToCart}
          onInstallDirect={(tpl) => {
            setDemoTemplate(null);
            setInstallTemplate(tpl);
          }}
          isInCart={cartItems.some((c) => c.template.id === demoTemplate.id)}
        />
      )}

      {/* 3. 1-Click Workspace Installation Modal */}
      {installTemplate && (
        <InstallModal
          template={installTemplate}
          onClose={() => setInstallTemplate(null)}
          onOpenCustomizerWithTemplate={handleOpenCustomizerWithTemplate}
        />
      )}

      {/* 4. Visual Theme Customization Studio */}
      {isCustomizerOpen && (
        <CustomizationStudio
          initialTemplateId={customizerTemplateId}
          selectedCurrency={selectedCurrency}
          onClose={() => setIsCustomizerOpen(false)}
          onPublishSuccess={(storeName) => {
            showToast(`Theme published successfully to "${storeName}"!`);
          }}
        />
      )}

      {/* 5. Slide-out Cart Drawer (with In-Cart Bundle Selector & Recommended Add-ons) */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        items={cartItems}
        onRemoveItem={handleRemoveFromCart}
        onUpdateLicense={handleUpdateLicenseInCart}
        onUpdateQuantity={handleUpdateQuantityInCart}
        onSubmitBulkInquiry={handleSubmitBulkInquiryInCart}
        onToggleImplementation={handleToggleImplementationInCart}
        selectedCurrency={selectedCurrency}
        language={language}
        catalogTemplates={templates}
        onAddAddon={(addonTemplate) => handleAddToCart(addonTemplate, 'single')}
        onPreviewAddon={(addonTemplate) => {
          setIsCartOpen(false);
          setDetailsTemplate(addonTemplate);
        }}
        onOpenBundleBuilder={() => {
          setIsCartOpen(false);
          setIsBundleBuilderOpen(true);
        }}
        onProceedToCheckout={handleProceedToCheckout}
      />

      {/* 5b. Dedicated Custom Bundle Builder Modal */}
      <BundleBuilderModal
        isOpen={isBundleBuilderOpen}
        onClose={() => setIsBundleBuilderOpen(false)}
        templates={templates}
        selectedCurrency={selectedCurrency}
        initialSelectedIds={cartItems.map((i) => i.template.id)}
        onCheckoutBundle={handleCheckoutFromBundleBuilder}
      />

      {/* 6. Regional Payment Gateway Checkout (supports Quick Buy & Bundle Summary) */}
      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        items={checkoutItems}
        selectedCurrency={selectedCurrency}
        language={language}
        appliedDiscountPercent={appliedDiscountPercent}
        discountCode={discountCode}
        bundleInfo={checkoutBundleInfo}
        isQuickBuy={isQuickBuyCheckout}
        onToggleImplementation={handleToggleImplementationInCheckout}
        onPaymentSuccess={handlePaymentSuccess}
      />

      {/* 7. Customer Account Dashboard */}
      <CustomerDashboard
        isOpen={isCustomerDashboardOpen}
        onClose={() => setIsCustomerDashboardOpen(false)}
        purchases={purchasedProducts}
        selectedCurrency={selectedCurrency}
        language={language}
        onInstallTemplate={handleOpenInstallById}
        onOpenCustomizer={handleOpenCustomizerWithTemplate}
        wishlistTemplateIds={wishlist}
        onToggleWishlist={handleToggleWishlist}
        onAddToCart={handleAddToCart}
        onViewDetails={setDetailsTemplate}
        initialTab={dashboardTab}
        templates={templates}
        priceDropNotifyMap={wishlistPriceNotify}
        onTogglePriceDropNotify={handleToggleWishlistPriceNotify}
        onSimulatePriceDrop={handleSimulatePriceDrop}
        priceAlerts={priceAlerts}
        onOpenPriceAlert={setPriceAlertTemplate}
        reviewedTemplateIds={Object.keys(userReviewsMap)}
        onOpenLeaveReview={(templateId) => setReviewTargetTemplateId(templateId)}
      />

      {/* 8. Multi-Vendor Portal & Dashboard */}
      <VendorDashboard
        isOpen={isVendorDashboardOpen}
        onClose={() => setIsVendorDashboardOpen(false)}
        selectedCurrency={selectedCurrency}
        partnerApplication={partnerApplication}
        submittedProducts={vendorSubmissions}
        onOpenPartnerOnboarding={() => setIsPartnerOnboardingOpen(true)}
        vendorLiveStatus={vendorLiveStatus}
        onToggleLiveStatus={handleToggleLiveStatus}
        expertInquiries={expertInquiries}
        onMarkInquiryReplied={handleMarkInquiryReplied}
        onNewProductSubmitted={(newProd) => {
          setVendorSubmissions((prev) => {
            const next = [newProd, ...prev];
            try {
              localStorage.setItem('msmebooks_vendor_submissions', JSON.stringify(next));
            } catch {
              // fallback
            }
            return next;
          });
          showToast(`"${newProd.title}" submitted for admin review!`);
        }}
      />

      {/* 8b. Partner Onboarding & First Template Submission Modal */}
      <PartnerOnboardingModal
        isOpen={isPartnerOnboardingOpen}
        onClose={() => setIsPartnerOnboardingOpen(false)}
        selectedCurrency={selectedCurrency}
        existingApplication={partnerApplication}
        onOpenVendorPortal={navigateToVendorAuth}
        onSubmitApplication={(application) => {
          setPartnerApplication(application);
          try {
            localStorage.setItem('msmebooks_partner_application', JSON.stringify(application));
          } catch {
            // fallback
          }

          if (application.firstTemplateSubmission) {
            const sub = application.firstTemplateSubmission;
            const entry: VendorSubmittedProduct = {
              id: `vp-onboard-${application.applicationId}`,
              title: sub.title,
              tagline: sub.tagline,
              category: sub.category,
              industry: sub.industry,
              sales: 0,
              revenueUSD: 0,
              priceUSD: sub.priceUSD,
              isFree: sub.isFree,
              status: 'Pending Review',
              rating: 5.0,
              version: '1.0.0',
              submittedAt: application.submittedAt,
            };
            setVendorSubmissions((prev) => {
              const filtered = prev.filter((p) => p.id !== entry.id);
              const next = [entry, ...filtered];
              try {
                localStorage.setItem('msmebooks_vendor_submissions', JSON.stringify(next));
              } catch {
                // fallback
              }
              return next;
            });
          }

          showToast(
            `Partner onboarding submitted (${application.applicationId})! Our QA team will review your studio application within 24 hours.`
          );
        }}
      />

      {/* 9. Admin Control Panel */}
      <AdminPanel
        isOpen={isAdminPanelOpen}
        onClose={() => setIsAdminPanelOpen(false)}
        selectedCurrency={selectedCurrency}
      />

      {/* 10. AI Sales Assistant & Recommendation Advisor Modal */}
      <AiAssistantModal
        isOpen={isAiAssistantOpen}
        onClose={() => setIsAiAssistantOpen(false)}
        selectedCurrency={selectedCurrency}
        language={language}
        templates={templates}
        onViewTemplate={(tpl) => setDetailsTemplate(tpl)}
        onInstallTemplate={handleOpenInstallById}
        onAddToCart={handleAddToCart}
        onQuickBuy={handleQuickBuy}
        onAddPackToCart={handleAddPackToCart}
      />

      {/* 11. Support & Documentation Centre */}
      <SupportAndDocsModal
        isOpen={isSupportModalOpen}
        onClose={() => setIsSupportModalOpen(false)}
        defaultTab={supportModalTab}
      />

      {/* 12. Price Drop Alert Modal */}
      {priceAlertTemplate && (
        <PriceAlertModal
          template={
            templates.find((item) => item.id === priceAlertTemplate.id) || priceAlertTemplate
          }
          selectedCurrency={selectedCurrency}
          existingAlert={priceAlerts.find((a) => a.templateId === priceAlertTemplate.id)}
          defaultEmail={priceAlerts[priceAlerts.length - 1]?.email || 'msmesbooks@gmail.com'}
          onSaveAlert={(email, thresholdPriceUSD) =>
            handleSavePriceAlert(priceAlertTemplate, email, thresholdPriceUSD)
          }
          onDeleteAlert={handleDeletePriceAlert}
          onClose={() => setPriceAlertTemplate(null)}
        />
      )}

      {/* 13. Floating Compare Dock & Side-by-Side Comparison Modal */}
      {!isCompareModalOpen && (
        <CompareFloatingBar
          selectedTemplates={comparedTemplates}
          selectedCurrency={selectedCurrency}
          onRemoveTemplate={handleRemoveCompareTemplate}
          onClearAll={handleClearCompare}
          onOpenCompareModal={() => setIsCompareModalOpen(true)}
        />
      )}

      <CompareTemplatesModal
        isOpen={isCompareModalOpen}
        onClose={() => setIsCompareModalOpen(false)}
        selectedTemplates={comparedTemplates}
        allTemplates={templates}
        selectedCurrency={selectedCurrency}
        cartTemplateIds={cartItems.map((c) => c.template.id)}
        onAddCompareTemplate={handleAddCompareTemplate}
        onRemoveCompareTemplate={handleRemoveCompareTemplate}
        onClearCompare={handleClearCompare}
        onViewDetails={setDetailsTemplate}
        onLivePreview={setDemoTemplate}
        onAddToCart={handleAddToCart}
        onQuickBuy={handleQuickBuy}
        onInstallDirect={setInstallTemplate}
      />

      {/* 13b. Quick Compare Slide-Over Side Drawer */}
      <CompareSideDrawer
        isOpen={isCompareDrawerOpen}
        onClose={() => setIsCompareDrawerOpen(false)}
        selectedTemplates={comparedTemplates}
        allTemplates={templates}
        selectedCurrency={selectedCurrency}
        onAddTemplate={handleAddCompareTemplate}
        onRemoveTemplate={handleRemoveCompareTemplate}
        onClearAll={handleClearCompare}
        onOpenFullCompare={() => {
          setIsCompareDrawerOpen(false);
          setIsCompareModalOpen(true);
        }}
        onViewDetails={(tpl) => {
          setIsCompareDrawerOpen(false);
          setDetailsTemplate(tpl);
        }}
      />

      {/* 13c. Ask the Expert Technical Consultation Modal */}
      <AskExpertModal
        isOpen={Boolean(askExpertTemplate)}
        template={askExpertTemplate}
        vendorLiveStatus={vendorLiveStatus}
        onClose={() => setAskExpertTemplate(null)}
        onSubmitInquiry={handleSubmitExpertInquiry}
      />

      {/* 13d. Vendor Portfolio Profile Modal */}
      {vendorProfileTarget && (
        <VendorProfileModal
          vendor={vendorProfileTarget}
          vendorTemplates={templates.filter(
            (item) =>
              item.vendor.id === vendorProfileTarget.id ||
              item.vendor.name === vendorProfileTarget.name
          )}
          selectedCurrency={selectedCurrency}
          vendorLiveStatus={vendorLiveStatus}
          onClose={() => setVendorProfileTarget(null)}
          onViewTemplateDetails={(tpl) => {
            setVendorProfileTarget(null);
            setDetailsTemplate(tpl);
          }}
          onLiveDemo={(tpl) => {
            setVendorProfileTarget(null);
            setDemoTemplate(tpl);
          }}
          onQuickBuy={(tpl, includeImpl) => {
            setVendorProfileTarget(null);
            handleQuickBuy(tpl, includeImpl);
          }}
          onInstallDirect={(tpl) => {
            setVendorProfileTarget(null);
            setInstallTemplate(tpl);
          }}
          onFilterByVendor={(vendorName) => {
            setVendorProfileTarget(null);
            triggerCatalogLoading(260);
            setCurrentCategory('all');
            setSelectedIndustry('All Industries');
            setPriceFilter('all');
            setSearchQuery(vendorName);
            const catalogEl = document.getElementById('marketplace-catalog');
            if (catalogEl) {
              catalogEl.scrollIntoView({ behavior: 'smooth' });
            }
          }}
        />
      )}

      {/* 14. Floating Live Support Chat & Direct WhatsApp Widget */}
      <FloatingSupportWidget
        selectedCurrency={selectedCurrency}
        language={language}
        theme={theme}
        vendorLiveStatus={vendorLiveStatus}
        templates={templates}
        activeTemplate={activeSupportTemplate}
        isHidden={Boolean(
          detailsTemplate ||
            demoTemplate ||
            isCartOpen ||
            isCheckoutOpen ||
            isCompareModalOpen ||
            isCompareDrawerOpen ||
            Boolean(askExpertTemplate) ||
            Boolean(vendorProfileTarget) ||
            reviewTargetTemplateId ||
            isPartnerOnboardingOpen ||
            isVendorDashboardOpen
        )}
        offsetForCompareBar={!isCompareModalOpen && comparedTemplates.length > 0}
        onOpenSupportModal={(tab = 'support') => {
          setSupportModalTab(tab);
          setIsSupportModalOpen(true);
        }}
      />

      {/* 15. Verified Purchaser Leave a Review Modal */}
      <LeaveReviewModal
        isOpen={Boolean(reviewTargetTemplateId)}
        onClose={() => setReviewTargetTemplateId(null)}
        template={
          reviewTargetTemplateId
            ? templates.find((item) => item.id === reviewTargetTemplateId) || null
            : null
        }
        purchase={
          reviewTargetTemplateId
            ? purchasedProducts.find((p) => p.templateId === reviewTargetTemplateId)
            : undefined
        }
        existingReview={
          reviewTargetTemplateId ? userReviewsMap[reviewTargetTemplateId] : undefined
        }
        onSubmitReview={handleSubmitReview}
      />
    </div>
  );
}
