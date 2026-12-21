import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import {
  BusinessModule,
  BusinessSegment,
  ModuleCategory,
  BulkDiscountTier,
  CurrencyConfig,
  BasePricingConfig,
  CountdownConfig,
  CouponCode,
  OrderRecord,
  CustomerRecord,
  CustomQuoteRecord,
  DemoBookingRecord,
  BillingCycle,
  RewardEvent,
  ModuleUpdateInfo,
  FeedbackRecord,
  SyncConnectionRecord,
  LoyaltyRewardTier,
  LoyaltyRewardVoucher,
  LoyaltyHistoryEntry
} from '../types';
import {
  INITIAL_MODULES,
  INITIAL_CATEGORIES,
  INITIAL_BULK_TIERS,
  INITIAL_CURRENCIES,
  INITIAL_BASE_PRICING,
  INITIAL_COUNTDOWN,
  INITIAL_COUPONS,
  INITIAL_ORDERS,
  INITIAL_CUSTOMERS
} from '../data/initialData';
import { CORE_MODULE_IDS } from '../utils/moduleTierHelper';
import {
  DEFAULT_TAX_TIER_ID,
  resolveSelectedTaxPlan,
  TAX_COMPLIANCE_CATEGORY_ID,
} from '../data/taxComplianceModules';
import { MODULE_UPDATES } from '../data/moduleUpdates';
import {
  TAX_JURISDICTIONS,
  TaxJurisdictionOption,
  getTaxJurisdictionForCurrency
} from '../data/taxJurisdictions';
import {
  convertFromNGN,
  formatCurrencyFromNGN,
  getTierForCount,
  getPaidAddonCount,
  isPaidAddonModule
} from '../utils/pricingEngine';
import { fireCartAddConfetti, fireTierUnlockedConfetti, playMicroSound } from '../utils/confettiRewards';
import {
  ThemePreference,
  AutoThemeSource,
  SolarLocation,
  ApiSolarWindow,
  AutoThemeResolution,
  inferLocationFromTimezone,
  fetchLiveSunriseSunset,
  resolveAutoThemeState,
  getLocalDateKey
} from '../utils/solarTheme';
import { currencyAutoDetector } from '../utils/currencyAutoDetector';
import { useGlobalThemeSync } from '../../../../shell/useGlobalThemeSync';

export const PRIMARY_CURRENCY_CODES = ['NGN', 'USD', 'EUR', 'GBP'] as const;
export type PrimaryCurrencyCode = (typeof PRIMARY_CURRENCY_CODES)[number];

export const POINTS_PER_PAID_MODULE = 100;
export const POINTS_PER_CORE_MODULE = 50;

export const LOYALTY_REWARD_TIERS: LoyaltyRewardTier[] = [
  {
    id: 'loyalty-5',
    label: '5% Add-On Discount',
    discountPercentage: 5,
    pointsCost: 250,
    description: 'Redeem 250 pts for an extra 5% off paid marketplace add-ons.',
    codePrefix: 'LOYAL5'
  },
  {
    id: 'loyalty-10',
    label: '10% Add-On Discount',
    discountPercentage: 10,
    pointsCost: 500,
    description: 'Redeem 500 pts for an extra 10% off paid marketplace add-ons.',
    codePrefix: 'LOYAL10'
  },
  {
    id: 'loyalty-15',
    label: '15% Add-On Discount',
    discountPercentage: 15,
    pointsCost: 900,
    description: 'Redeem 900 pts for an extra 15% off paid marketplace add-ons.',
    codePrefix: 'LOYAL15'
  },
  {
    id: 'loyalty-25',
    label: '25% Add-On Discount',
    discountPercentage: 25,
    pointsCost: 1500,
    description: 'Redeem 1,500 pts for maximum 25% VIP add-on marketplace savings.',
    codePrefix: 'LOYAL25'
  }
];

export interface LoyaltyStatusTier {
  name: 'Bronze' | 'Silver' | 'Gold' | 'Platinum';
  nextTierName: 'Silver' | 'Gold' | 'Platinum' | null;
  nextTierThreshold: number | null;
  progressPercent: number;
}

export function getLoyaltyStatusTier(lifetimeEarned: number): LoyaltyStatusTier {
  if (lifetimeEarned >= 2500) {
    return {
      name: 'Platinum',
      nextTierName: null,
      nextTierThreshold: null,
      progressPercent: 100
    };
  }
  if (lifetimeEarned >= 1200) {
    return {
      name: 'Gold',
      nextTierName: 'Platinum',
      nextTierThreshold: 2500,
      progressPercent: Math.min(100, Math.round(((lifetimeEarned - 1200) / (2500 - 1200)) * 100))
    };
  }
  if (lifetimeEarned >= 600) {
    return {
      name: 'Silver',
      nextTierName: 'Gold',
      nextTierThreshold: 1200,
      progressPercent: Math.min(100, Math.round(((lifetimeEarned - 600) / (1200 - 600)) * 100))
    };
  }
  return {
    name: 'Bronze',
    nextTierName: 'Silver',
    nextTierThreshold: 600,
    progressPercent: Math.min(100, Math.round((lifetimeEarned / 600) * 100))
  };
}

export function calculateOrderLoyaltyPoints(
  moduleIds: string[],
  catalog: BusinessModule[]
): { totalPoints: number; paidCount: number; coreCount: number } {
  const uniqueIds = Array.from(new Set(moduleIds));
  let paidCount = 0;
  let coreCount = 0;

  uniqueIds.forEach((modId) => {
    const mod = catalog.find((m) => m.id === modId);
    const isCore = mod ? (mod.isCore !== undefined ? mod.isCore : CORE_MODULE_IDS.has(mod.id)) : CORE_MODULE_IDS.has(modId);
    if (isCore) {
      coreCount += 1;
    } else {
      paidCount += 1;
    }
  });

  return {
    totalPoints: paidCount * POINTS_PER_PAID_MODULE + coreCount * POINTS_PER_CORE_MODULE,
    paidCount,
    coreCount
  };
}

interface PackageBuilderData {
  businessType: string;
  users: number;
  branches: number;
  warehouses: number;
  billingCycle: BillingCycle;
}

interface MsmeBooksContextType {
  modules: BusinessModule[];
  categories: ModuleCategory[];
  bulkTiers: BulkDiscountTier[];
  currencies: CurrencyConfig[];
  selectedCurrency: CurrencyConfig;
  setSelectedCurrencyCode: (code: string, options?: { isManual?: boolean }) => void;
  resetCurrencyToAuto: () => void;
  isCurrencyManuallySelected: boolean;
  autoDetectedCurrencyCode: string;
  autoDetectedCountry: string;
  autoDetectionMethod: 'browser-locale' | 'timezone' | 'ip-placeholder';
  primaryCurrencies: CurrencyConfig[];
  formatPrice: (amountInNGN: number) => string;
  convertPrice: (amountInNGN: number) => number;
  selectedModuleIds: string[];
  toggleModule: (id: string, clickOrigin?: { x: number; y: number }) => void;
  selectMultipleModules: (ids: string[]) => void;
  removeMultipleModules: (ids: string[]) => void;
  clearSelectedModules: () => void;
  rewardNotification: RewardEvent | null;
  dismissRewardNotification: () => void;
  cartBounceTrigger: number;
  tierHighlightActive: boolean;
  billingCycle: BillingCycle;
  setBillingCycle: (cycle: BillingCycle) => void;
  packageBuilder: PackageBuilderData;
  setPackageBuilder: React.Dispatch<React.SetStateAction<PackageBuilderData>>;
  countdown: CountdownConfig;
  setCountdown: React.Dispatch<React.SetStateAction<CountdownConfig>>;
  basePricing: BasePricingConfig;
  setBasePricing: React.Dispatch<React.SetStateAction<BasePricingConfig>>;
  orders: OrderRecord[];
  customers: CustomerRecord[];
  customQuotes: CustomQuoteRecord[];
  addCustomQuote: (quote: CustomQuoteRecord) => void;
  addOrder: (newOrder: Omit<OrderRecord, 'id' | 'orderNumber' | 'createdAt'>) => OrderRecord;
  updateOrderStatus: (orderId: string, status: OrderRecord['status']) => void;
  saveModule: (module: BusinessModule) => void;
  addModule: (module: BusinessModule) => void;
  updateModule: (id: string, module: Partial<BusinessModule>) => void;
  deleteModule: (moduleId: string) => void;
  saveBulkTier: (tier: BulkDiscountTier) => void;
  updateBulkTier: (tierId: string, updates: Partial<BulkDiscountTier>) => void;
  deleteBulkTier: (tierId: string) => void;
  updateBasePricing: (updates: Partial<BasePricingConfig>) => void;
  updateCountdown: (updates: Partial<CountdownConfig>) => void;
  coupons: CouponCode[];
  activeCoupon: CouponCode | null;
  applyCoupon: (code: string) => { success: boolean; message: string };
  removeCoupon: () => void;
  resetToDefaults: () => void;
  resetToDefaultData: () => void;
  // Demo Walkthrough Bookings
  demoBookings: DemoBookingRecord[];
  addDemoBooking: (demo: Omit<DemoBookingRecord, 'id' | 'createdAt'>) => DemoBookingRecord;
  updateDemoStatus: (id: string, status: DemoBookingRecord['status']) => void;
  // Modal controllers
  isCheckoutOpen: boolean;
  setIsCheckoutOpen: (open: boolean) => void;
  isAdminOpen: boolean;
  setIsAdminOpen: (open: boolean) => void;
  isQuoteModalOpen: boolean;
  setIsQuoteModalOpen: (open: boolean) => void;
  isBrochureOpen: boolean;
  setIsBrochureOpen: (open: boolean) => void;
  isDemoModalOpen: boolean;
  setIsDemoModalOpen: (open: boolean) => void;
  // Module Side-by-Side Comparison (up to 3)
  comparingModuleIds: string[];
  toggleCompareModule: (id: string) => boolean;
  setComparingModuleIdsList: (ids: string[]) => void;
  clearComparingModules: () => void;
  isCompareModalOpen: boolean;
  setIsCompareModalOpen: (open: boolean) => void;
  compareWarningMessage: string | null;
  dismissCompareWarning: () => void;
  inspectingModule: BusinessModule | null;
  setInspectingModule: (module: BusinessModule | null) => void;
  isDarkMode: boolean;
  setIsDarkMode: (dark: boolean) => void;
  toggleDarkMode: () => void;
  themePreference: ThemePreference;
  setThemePreference: (pref: ThemePreference) => void;
  autoThemeSource: AutoThemeSource;
  setAutoThemeSource: (source: AutoThemeSource) => void;
  autoThemeResolution: AutoThemeResolution;
  solarLocation: SolarLocation;
  isLocatingSolar: boolean;
  solarLocationError: string | null;
  requestSolarGeolocation: () => void;
  isChatOpen: boolean;
  setIsChatOpen: (open: boolean) => void;
  preseededExpertModule: string | null;
  clearPreseededExpertModule: () => void;
  openExpertChatForModule: (moduleName: string) => void;
  isOnboardingOpen: boolean;
  setIsOnboardingOpen: (open: boolean) => void;
  activeFaqIndex: number | null;
  setActiveFaqIndex: React.Dispatch<React.SetStateAction<number | null>>;
  // Tax Compliance SME vs Enterprise & Invoice Volume Tiers
  selectedTaxPlanByModule: Record<string, string>;
  setTaxPlanForModule: (moduleId: string, tierId: string) => void;
  setTaxSegmentForAll: (segment: BusinessSegment) => void;
  // Purchased Module Update Notifications
  purchasedModuleIds: string[];
  purchasedModuleUpdates: Array<{
    module: BusinessModule;
    update: ModuleUpdateInfo;
    isRead: boolean;
  }>;
  unreadUpdatesCount: number;
  markUpdateAsRead: (updateId: string) => void;
  markAllUpdatesAsRead: () => void;
  appliedUpdateIds: string[];
  applyModuleUpdates: (updateIds: string[]) => void;
  // Wishlist
  wishlistModuleIds: string[];
  toggleWishlistModule: (id: string) => void;
  // Favorite Modules (Starred & Persistent Sidebar)
  favoriteModuleIds: string[];
  toggleFavoriteModule: (id: string) => void;
  clearFavoriteModules: () => void;
  isFavoritesSidebarOpen: boolean;
  setIsFavoritesSidebarOpen: (open: boolean) => void;
  // Quick Start Wizard, Tour, Feedback, Billing History & Sync Dashboard
  isQuickStartOpen: boolean;
  setIsQuickStartOpen: (open: boolean) => void;
  isFeedbackOpen: boolean;
  setIsFeedbackOpen: (open: boolean) => void;
  feedbackInitialCategory: FeedbackRecord['category'];
  openFeedbackModal: (topic?: FeedbackRecord['category']) => void;
  feedbackItems: FeedbackRecord[];
  submitFeedback: (entry: Omit<FeedbackRecord, 'id' | 'createdAt'>) => void;
  isBillingHistoryOpen: boolean;
  setIsBillingHistoryOpen: (open: boolean) => void;
  isSyncDashboardOpen: boolean;
  setIsSyncDashboardOpen: (open: boolean) => void;
  syncConnections: SyncConnectionRecord[];
  resolveSyncConflict: (connectionId: string, strategy?: 'prefer-msmebooks' | 'prefer-external') => void;
  reconnectSyncConnection: (connectionId: string) => void;
  explainAppMode: boolean;
  setExplainAppMode: React.Dispatch<React.SetStateAction<boolean>>;
  isOnboardingTourActive: boolean;
  setIsOnboardingTourActive: React.Dispatch<React.SetStateAction<boolean>>;
  isQuickBuyMode: boolean;
  setIsQuickBuyMode: React.Dispatch<React.SetStateAction<boolean>>;
  quickBuyModule: (id: string) => void;
  quickCheckoutModuleId: string | null;
  clearQuickCheckoutModule: () => void;
  // Region-specific VAT jurisdiction shared across PackageBuilderSection & CheckoutModal
  selectedTaxJurisdiction: TaxJurisdictionOption;
  setSelectedTaxJurisdictionByCountry: (country: string) => void;
  // Interactive Read-Only Module Demo Sandbox
  sandboxModule: BusinessModule | null;
  openModuleSandbox: (module: BusinessModule) => void;
  closeModuleSandbox: (returnToDetails?: boolean) => void;
  // Loyalty Points & Add-On Marketplace Rewards
  loyaltyBalance: number;
  loyaltyLifetimeEarned: number;
  loyaltyLifetimeRedeemed: number;
  loyaltyHistory: LoyaltyHistoryEntry[];
  activeLoyaltyVoucher: LoyaltyRewardVoucher | null;
  redeemLoyaltyTier: (tierId: string) => { success: boolean; message: string };
  cancelActiveLoyaltyVoucher: () => void;
  consumeActiveLoyaltyVoucher: () => LoyaltyRewardVoucher | null;
  // Save-for-Later Bucket (Cart <-> Secondary Saved List)
  savedForLaterIds: string[];
  saveModuleForLater: (id: string) => void;
  moveSavedToCart: (id: string) => void;
  removeFromSavedForLater: (id: string) => void;
  moveAllSavedToCart: () => void;
  clearSavedForLater: () => void;
  // Offline-ready module marketplace filter
  offlineOnlyFilter: boolean;
  setOfflineOnlyFilter: React.Dispatch<React.SetStateAction<boolean>>;
}

const MsmeBooksContext = createContext<MsmeBooksContextType | undefined>(undefined);

const STORAGE_KEYS = {
  MODULES: 'msmebooks_modules_v2',
  TIERS: 'msmebooks_tiers_v3',
  BASE_PRICING: 'msmebooks_pricing_v2',
  COUNTDOWN: 'msmebooks_countdown_v2',
  CURRENCY: 'msmebooks_currency_v2',
  CURRENCY_MANUAL: 'msmebooks_currency_manual_v1',
  ORDERS: 'msmebooks_orders_v2',
  CUSTOMERS: 'msmebooks_customers_v2',
  DEMOS: 'msmebooks_demos_v2',
  SELECTED_MODULES: 'msmebooks_selected_mods_v2',
  BILLING_CYCLE: 'msmebooks_billing_cycle_v2',
  THEME: 'msmebooks_theme_dark_v2',
  THEME_PREF: 'msmebooks_theme_pref_v1',
  THEME_AUTO_SOURCE: 'msmebooks_theme_auto_source_v1',
  THEME_SOLAR_LOC: 'msmebooks_theme_solar_loc_v1',
  THEME_SOLAR_API: 'msmebooks_theme_solar_api_v1',
  TAX_PLANS: 'msmebooks_tax_plans_v1',
  READ_UPDATES: 'msmebooks_read_updates_v1',
  LOYALTY: 'msmebooks_loyalty_v1',
  SAVED_FOR_LATER: 'msmebooks_saved_for_later_v1'
};

interface PersistedLoyaltyState {
  balance: number;
  lifetimeEarned: number;
  lifetimeRedeemed: number;
  awardedOrderIds: string[];
  activeVoucher: LoyaltyRewardVoucher | null;
  history: LoyaltyHistoryEntry[];
}

function buildInitialLoyaltyState(
  initialOrders: OrderRecord[],
  catalog: BusinessModule[]
): PersistedLoyaltyState {
  const paidOrders = initialOrders.filter((o) => o.status === 'Paid');
  let totalEarned = 0;
  const awardedOrderIds: string[] = [];
  const history: LoyaltyHistoryEntry[] = [];

  paidOrders.forEach((order) => {
    const breakdown = calculateOrderLoyaltyPoints(order.selectedModules, catalog);
    if (breakdown.totalPoints > 0) {
      totalEarned += breakdown.totalPoints;
      awardedOrderIds.push(order.id);
      history.push({
        id: `loy-seed-${order.id}`,
        type: 'earned',
        points: breakdown.totalPoints,
        description: `Purchased ${order.selectedModules.length} modules (${breakdown.paidCount} add-on, ${breakdown.coreCount} core)`,
        orderNumber: order.orderNumber,
        moduleCount: order.selectedModules.length,
        createdAt: order.createdAt
      });
    }
  });

  return {
    balance: totalEarned,
    lifetimeEarned: totalEarned,
    lifetimeRedeemed: 0,
    awardedOrderIds,
    activeVoucher: null,
    history: history.reverse()
  };
}

export const MsmeBooksProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Modules
  const [modules, setModules] = useState<BusinessModule[]>(() => {
    const defaultMapped = INITIAL_MODULES.map(m => ({
      ...m,
      isCore: m.isCore !== undefined ? m.isCore : CORE_MODULE_IDS.has(m.id)
    }));
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.MODULES);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const defaultMap = new Map(defaultMapped.map(m => [m.id, m]));
          const existingIds = new Set(parsed.map((m: BusinessModule) => m.id));
          const needsGatewaySummarySync = !localStorage.getItem('msmebooks_pg_summaries_v1');
          const needsTaxComplianceSync = !localStorage.getItem('msmebooks_tax_compliance_v1');
          const needsAccountingV2Sync = !localStorage.getItem('msmebooks_accounting_v2');
          const needsCatalogV3Sync = !localStorage.getItem('msmebooks_catalog_v3');
          const needsCatalogV4Sync = !localStorage.getItem('msmebooks_catalog_v4');
          const needsCatalogV5Sync = !localStorage.getItem('msmebooks_catalog_v5');
          const needsCatalogV6Sync = !localStorage.getItem('msmebooks_catalog_v6');
          const accountingV2TargetIds = new Set([
            'mod-adv-accounting',
            'mod-budget-management',
            'mod-fixed-assets'
          ]);
          const catalogV3TargetIds = new Set([
            'mod-acc-ai-reports'
          ]);
          const catalogV4TargetIds = new Set([
            'mod-payroll-core',
            'mod-staff-expenses'
          ]);
          const catalogV5TargetIds = new Set([
            'mod-doc-knowledge',
            'mod-doc-spreadsheet-bi'
          ]);
          const catalogV6TargetIds = new Set([
            'mod-batch-serial',
            'mod-expiry-management',
            'mod-stock-adjustment',
            'mod-stock-counting'
          ]);
          const merged = parsed.map((m: BusinessModule) => {
            const def = defaultMap.get(m.id);
            const refreshGatewayCopy = needsGatewaySummarySync && def?.categoryId === 'payment_gateways';
            const refreshTaxMigration =
              needsTaxComplianceSync &&
              (def?.id === 'mod-tax-management' || def?.categoryId === TAX_COMPLIANCE_CATEGORY_ID);
            const refreshAccountingV2 =
              (needsAccountingV2Sync && Boolean(def) && accountingV2TargetIds.has(m.id)) ||
              (needsCatalogV3Sync && Boolean(def) && catalogV3TargetIds.has(m.id)) ||
              (needsCatalogV4Sync && Boolean(def) && catalogV4TargetIds.has(m.id)) ||
              (needsCatalogV5Sync && Boolean(def) && catalogV5TargetIds.has(m.id)) ||
              (needsCatalogV6Sync && Boolean(def) && catalogV6TargetIds.has(m.id));
            return {
              ...m,
              name: refreshAccountingV2 && def ? def.name : m.name,
              isCore: (refreshTaxMigration || refreshAccountingV2) && def
                ? def.isCore
                : m.isCore !== undefined
                  ? m.isCore
                  : CORE_MODULE_IDS.has(m.id),
              tierType: (refreshTaxMigration || refreshAccountingV2) && def ? def.tierType : m.tierType,
              category: refreshTaxMigration && def ? def.category : m.category,
              categoryId: refreshTaxMigration && def ? def.categoryId : m.categoryId,
              badge: (refreshTaxMigration || refreshAccountingV2) && def ? def.badge : m.badge,
              subGroup: def?.subGroup ?? m.subGroup,
              statusLabel: def?.statusLabel ?? m.statusLabel,
              regularPriceMonthly: refreshAccountingV2 && def ? def.regularPriceMonthly : m.regularPriceMonthly,
              regularPriceAnnual: refreshAccountingV2 && def ? def.regularPriceAnnual : m.regularPriceAnnual,
              region: m.region ?? def?.region,
              isOneTime: m.isOneTime ?? def?.isOneTime,
              supportedCountries: def?.supportedCountries ?? m.supportedCountries,
              supportedCurrencies: def?.supportedCurrencies ?? m.supportedCurrencies,
              taxCompliancePlans: def?.taxCompliancePlans ?? m.taxCompliancePlans,
              selectedTaxTierId: m.selectedTaxTierId ?? def?.selectedTaxTierId,
              keyFeatures: (refreshTaxMigration || refreshAccountingV2) && def ? def.keyFeatures : m.keyFeatures,
              shortDescription: (refreshGatewayCopy || refreshTaxMigration || refreshAccountingV2) && def ? def.shortDescription : m.shortDescription,
              fullDescription: (refreshGatewayCopy || refreshTaxMigration || refreshAccountingV2) && def ? def.fullDescription : m.fullDescription,
            };
          });
          if (needsGatewaySummarySync) {
            localStorage.setItem('msmebooks_pg_summaries_v1', '1');
          }
          if (needsTaxComplianceSync) {
            localStorage.setItem('msmebooks_tax_compliance_v1', '1');
          }
          if (needsAccountingV2Sync) {
            localStorage.setItem('msmebooks_accounting_v2', '1');
          }
          if (needsCatalogV3Sync) {
            localStorage.setItem('msmebooks_catalog_v3', '1');
          }
          if (needsCatalogV4Sync) {
            localStorage.setItem('msmebooks_catalog_v4', '1');
          }
          if (needsCatalogV5Sync) {
            localStorage.setItem('msmebooks_catalog_v5', '1');
          }
          if (needsCatalogV6Sync) {
            localStorage.setItem('msmebooks_catalog_v6', '1');
          }
          const missingDefaults = defaultMapped.filter(m => !existingIds.has(m.id));
          return [...merged, ...missingDefaults];
        }
      }
      return defaultMapped;
    } catch {
      return defaultMapped;
    }
  });

  // Tax Compliance Selected Tier Per Module
  const [selectedTaxPlanByModule, setSelectedTaxPlanByModule] = useState<Record<string, string>>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.TAX_PLANS);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.TAX_PLANS, JSON.stringify(selectedTaxPlanByModule));
    } catch {
      // ignore storage errors
    }
  }, [selectedTaxPlanByModule]);

  const setTaxPlanForModule = (moduleId: string, tierId: string) => {
    setSelectedTaxPlanByModule(prev => ({
      ...prev,
      [moduleId]: tierId
    }));
  };

  const setTaxSegmentForAll = (segment: BusinessSegment) => {
    const defaultTierForSegment = segment === 'enterprise' ? 'ent-25000' : DEFAULT_TAX_TIER_ID;
    setSelectedTaxPlanByModule(prev => {
      const next = { ...prev };
      modules.forEach(m => {
        if (m.taxCompliancePlans && m.taxCompliancePlans.length > 0) {
          const currentTierId = next[m.id] || m.selectedTaxTierId || DEFAULT_TAX_TIER_ID;
          const currentTier = m.taxCompliancePlans.find(p => p.id === currentTierId);
          if (!currentTier || currentTier.segment !== segment) {
            const matchingPlan = m.taxCompliancePlans.find(p => p.segment === segment && p.id === defaultTierForSegment)
              || m.taxCompliancePlans.find(p => p.segment === segment);
            if (matchingPlan) {
              next[m.id] = matchingPlan.id;
            }
          }
        }
      });
      return next;
    });
  };

  const resolvedModules = useMemo<BusinessModule[]>(() => {
    return modules.map(mod => {
      const latestUpdate = mod.latestUpdate || MODULE_UPDATES[mod.id];
      if (!mod.taxCompliancePlans || mod.taxCompliancePlans.length === 0) {
        return latestUpdate ? { ...mod, latestUpdate } : mod;
      }
      const activePlan = resolveSelectedTaxPlan(mod, selectedTaxPlanByModule);
      if (!activePlan) {
        return latestUpdate ? { ...mod, latestUpdate } : mod;
      }
      return {
        ...mod,
        latestUpdate,
        regularPriceMonthly: activePlan.monthlyPriceNGN,
        regularPriceAnnual: activePlan.annualPriceNGN,
        selectedTaxTierId: activePlan.id
      };
    });
  }, [modules, selectedTaxPlanByModule]);

  // Tiers
  const [bulkTiers, setBulkTiers] = useState<BulkDiscountTier[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.TIERS);
      return saved ? JSON.parse(saved) : INITIAL_BULK_TIERS;
    } catch {
      return INITIAL_BULK_TIERS;
    }
  });

  // Base pricing
  const [basePricing, setBasePricing] = useState<BasePricingConfig>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.BASE_PRICING);
      return saved ? JSON.parse(saved) : INITIAL_BASE_PRICING;
    } catch {
      return INITIAL_BASE_PRICING;
    }
  });

  // Countdown
  const [countdown, setCountdown] = useState<CountdownConfig>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.COUNTDOWN);
      if (saved) {
        const parsed = JSON.parse(saved) as CountdownConfig;
        return {
          ...INITIAL_COUNTDOWN,
          ...parsed,
          specialEvent: parsed.specialEvent ?? INITIAL_COUNTDOWN.specialEvent,
        };
      }
      return INITIAL_COUNTDOWN;
    } catch {
      return INITIAL_COUNTDOWN;
    }
  });

  // Currencies & Auto-Detection
  const [currencies] = useState<CurrencyConfig[]>(INITIAL_CURRENCIES);
  const autoDetectedCurrency = useMemo(
    () => currencyAutoDetector(currencies),
    [currencies]
  );
  const [isCurrencyManuallySelected, setIsCurrencyManuallySelected] = useState<boolean>(() => {
    try {
      return localStorage.getItem(STORAGE_KEYS.CURRENCY_MANUAL) === 'true';
    } catch {
      return false;
    }
  });
  const [selectedCurrencyCode, setSelectedCurrencyCodeState] = useState<string>(() => {
    try {
      const globalSaved = localStorage.getItem('msmebooks-currency')?.toUpperCase();
      if (globalSaved && INITIAL_CURRENCIES.some(c => c.code === globalSaved)) {
        return globalSaved;
      }
      const manual = localStorage.getItem(STORAGE_KEYS.CURRENCY_MANUAL) === 'true';
      const saved = localStorage.getItem(STORAGE_KEYS.CURRENCY);
      if (manual && saved) {
        return saved;
      }
      return currencyAutoDetector(INITIAL_CURRENCIES).currencyCode;
    } catch {
      return 'NGN';
    }
  });

  useEffect(() => {
    const onGlobalCurrency = (e: Event) => {
      const code = String((e as CustomEvent<string>).detail || '').toUpperCase();
      const matched = currencies.find((c) => c.code === code);
      if (matched) {
        setSelectedCurrencyCodeState(code);
        setIsCurrencyManuallySelected(true);
        setSelectedTaxJurisdiction(getTaxJurisdictionForCurrency(matched));
        try {
          localStorage.setItem(STORAGE_KEYS.CURRENCY, code);
          localStorage.setItem(STORAGE_KEYS.CURRENCY_MANUAL, 'true');
        } catch {}
      }
    };
    window.addEventListener('msme:currency', onGlobalCurrency);
    return () => window.removeEventListener('msme:currency', onGlobalCurrency);
  }, [currencies]);

  const selectedCurrency = currencies.find(c => c.code === selectedCurrencyCode) || currencies[0];

  const [selectedTaxJurisdiction, setSelectedTaxJurisdiction] = useState<TaxJurisdictionOption>(() =>
    getTaxJurisdictionForCurrency(selectedCurrency)
  );

  const setSelectedTaxJurisdictionByCountry = (country: string) => {
    const matched = TAX_JURISDICTIONS.find(
      (j) => j.country.toLowerCase() === country.toLowerCase()
    );
    if (matched) {
      setSelectedTaxJurisdiction(matched);
    }
  };

  const setSelectedCurrencyCode = (code: string, options?: { isManual?: boolean }) => {
    const isManual = options?.isManual !== undefined ? options.isManual : true;
    setSelectedCurrencyCodeState(code);
    setIsCurrencyManuallySelected(isManual);
    try {
      localStorage.setItem(STORAGE_KEYS.CURRENCY, code);
      if (isManual) {
        localStorage.setItem(STORAGE_KEYS.CURRENCY_MANUAL, 'true');
      } else {
        localStorage.removeItem(STORAGE_KEYS.CURRENCY_MANUAL);
      }
    } catch {
      // ignore storage errors
    }
    const nextCurrency = currencies.find(c => c.code === code) || currencies[0];
    setSelectedTaxJurisdiction(getTaxJurisdictionForCurrency(nextCurrency));
  };

  const resetCurrencyToAuto = () => {
    const detectedCode = autoDetectedCurrency.currencyCode;
    setSelectedCurrencyCode(detectedCode, { isManual: false });
    setSelectedTaxJurisdictionByCountry(autoDetectedCurrency.preset.vatCountry);
  };

  // Selected Modules for Cart
  const [selectedModuleIds, setSelectedModuleIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.SELECTED_MODULES);
      return saved ? JSON.parse(saved) : ['mod-adv-accounting', 'mod-adv-pos', 'mod-adv-inventory'];
    } catch {
      return ['mod-adv-accounting', 'mod-adv-pos', 'mod-adv-inventory'];
    }
  });

  // Billing Cycle
  const [billingCycle, setBillingCycleState] = useState<BillingCycle>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.BILLING_CYCLE) as BillingCycle;
      return saved === 'annual' || saved === 'monthly' ? saved : 'annual';
    } catch {
      return 'annual';
    }
  });

  const setBillingCycle = (cycle: BillingCycle) => {
    setBillingCycleState(cycle);
    localStorage.setItem(STORAGE_KEYS.BILLING_CYCLE, cycle);
  };

  // Package Builder State
  const [packageBuilder, setPackageBuilder] = useState<PackageBuilderData>({
    businessType: 'Retail & Supermarket',
    users: 5,
    branches: 2,
    warehouses: 1,
    billingCycle: 'annual'
  });

  // Orders
  const [orders, setOrders] = useState<OrderRecord[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.ORDERS);
      return saved ? JSON.parse(saved) : INITIAL_ORDERS;
    } catch {
      return INITIAL_ORDERS;
    }
  });

  // Customers
  const [customers, setCustomers] = useState<CustomerRecord[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.CUSTOMERS);
      return saved ? JSON.parse(saved) : INITIAL_CUSTOMERS;
    } catch {
      return INITIAL_CUSTOMERS;
    }
  });

  // Custom Enterprise Quotes
  const [customQuotes, setCustomQuotes] = useState<CustomQuoteRecord[]>(() => {
    try {
      const saved = localStorage.getItem('msmebooks_quotes_v2');
      return saved ? JSON.parse(saved) : [
        {
          id: 'Q-849201',
          name: 'Chief Babatunde Adeyemi',
          businessName: 'Lagos Island Logistics & Superstores',
          email: 'adeyemi@lagoslogistics.ng',
          phone: '+2348039912830',
          country: 'Nigeria',
          branches: '6-15 Branches',
          users: '21-50 Users',
          warehouses: '2-5 Warehouses',
          notes: 'Looking for unified multi-warehouse barcode sync and automated FIRS WHT deduction across our 8 supermarket branches.',
          createdAt: '2026-03-12T14:30:00.000Z'
        }
      ];
    } catch {
      return [];
    }
  });

  // Demo Walkthrough Bookings State
  const [demoBookings, setDemoBookings] = useState<DemoBookingRecord[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.DEMOS);
      if (saved) return JSON.parse(saved);
      return [
        {
          id: 'demo-sample-1',
          bookingRef: 'MB-DEMO-8812',
          fullName: 'Alhaji Ibrahim Danladi',
          businessName: 'Kano Mega Wholesale & Distribution Ltd',
          email: 'ibrahim@kanoretail.ng',
          phone: '+234 803 241 9882',
          country: 'Nigeria',
          industry: 'Wholesale & FMCG Distribution',
          interestedModules: ['mod-adv-inventory', 'mod-adv-pos', 'mod-barcode-management', 'mod-tax-wht'],
          preferredDate: '2026-09-28',
          preferredTimeSlot: '10:00 AM WAT',
          meetingPlatform: 'Google Meet',
          branchesCount: '4 Warehouses + 2 Depots',
          notes: 'Looking to stress test offline synchronization across remote Kano depots and verify automated FIRS electronic receipt generation.',
          status: 'Scheduled',
          createdAt: '2026-09-22T09:15:00.000Z'
        }
      ];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.DEMOS, JSON.stringify(demoBookings));
    } catch {
      // ignore
    }
  }, [demoBookings]);

  // Active Coupon
  const [activeCoupon, setActiveCoupon] = useState<CouponCode | null>(null);

  // Loyalty Points & Add-On Marketplace Rewards State
  const [loyaltyState, setLoyaltyState] = useState<PersistedLoyaltyState>(() => {
    const mappedDefaults = INITIAL_MODULES.map((m) => ({
      ...m,
      isCore: m.isCore !== undefined ? m.isCore : CORE_MODULE_IDS.has(m.id)
    }));
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.LOYALTY);
      if (saved) {
        const parsed = JSON.parse(saved) as PersistedLoyaltyState;
        if (parsed && typeof parsed.balance === 'number' && Array.isArray(parsed.history)) {
          return parsed;
        }
      }
    } catch {
      // fallback to seeded state
    }
    return buildInitialLoyaltyState(INITIAL_ORDERS, mappedDefaults);
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.LOYALTY, JSON.stringify(loyaltyState));
    } catch {
      // ignore storage quota errors
    }
  }, [loyaltyState]);

  // Modals
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [quickCheckoutModuleId, setQuickCheckoutModuleId] = useState<string | null>(null);
  const clearQuickCheckoutModule = () => setQuickCheckoutModuleId(null);
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [isQuoteModalOpen, setIsQuoteModalOpen] = useState(false);
  const [isBrochureOpen, setIsBrochureOpen] = useState(false);
  const [isDemoModalOpen, setIsDemoModalOpen] = useState(false);
  const [inspectingModule, setInspectingModule] = useState<BusinessModule | null>(null);
  const [sandboxModule, setSandboxModule] = useState<BusinessModule | null>(null);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [isOnboardingOpen, setIsOnboardingOpen] = useState(false);
  const [offlineOnlyFilter, setOfflineOnlyFilter] = useState(false);
  const [activeFaqIndex, setActiveFaqIndex] = useState<number | null>(0);

  // Module Side-by-Side Comparison (up to 8 modules for Compare All)
  const [comparingModuleIds, setComparingModuleIds] = useState<string[]>([]);
  const [isCompareModalOpen, setIsCompareModalOpen] = useState<boolean>(false);
  const [compareWarningMessage, setCompareWarningMessage] = useState<string | null>(null);
  const [preseededExpertModule, setPreseededExpertModule] = useState<string | null>(null);

  // Wishlist (persisted)
  const [wishlistModuleIds, setWishlistModuleIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('msmebooks_wishlist_v1');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('msmebooks_wishlist_v1', JSON.stringify(wishlistModuleIds));
    } catch {
      // ignore
    }
  }, [wishlistModuleIds]);

  const toggleWishlistModule = (id: string) => {
    setWishlistModuleIds(prev => (prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]));
  };

  // Favorite Modules (Starred & Persistent Sidebar)
  const [favoriteModuleIds, setFavoriteModuleIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('msmebooks_favorite_modules_v1');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [isFavoritesSidebarOpen, setIsFavoritesSidebarOpen] = useState<boolean>(false);

  useEffect(() => {
    try {
      localStorage.setItem('msmebooks_favorite_modules_v1', JSON.stringify(favoriteModuleIds));
    } catch {
      // ignore
    }
  }, [favoriteModuleIds]);

  const toggleFavoriteModule = (id: string) => {
    setFavoriteModuleIds(prev => (prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]));
  };

  const clearFavoriteModules = () => {
    setFavoriteModuleIds([]);
  };

  // Save-for-Later Bucket (persisted)
  const [savedForLaterIds, setSavedForLaterIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.SAVED_FOR_LATER);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.SAVED_FOR_LATER, JSON.stringify(savedForLaterIds));
    } catch {
      // ignore storage errors
    }
  }, [savedForLaterIds]);

  const saveModuleForLater = (id: string) => {
    setSavedForLaterIds(prev => (prev.includes(id) ? prev : [...prev, id]));
    setSelectedModuleIds(prev => prev.filter(mId => mId !== id));
  };

  const moveSavedToCart = (id: string) => {
    setSavedForLaterIds(prev => prev.filter(mId => mId !== id));
    setSelectedModuleIds(prev => (prev.includes(id) ? prev : [...prev, id]));
  };

  const removeFromSavedForLater = (id: string) => {
    setSavedForLaterIds(prev => prev.filter(mId => mId !== id));
  };

  const moveAllSavedToCart = () => {
    setSelectedModuleIds(prev => Array.from(new Set([...prev, ...savedForLaterIds])));
    setSavedForLaterIds([]);
  };

  const clearSavedForLater = () => {
    setSavedForLaterIds([]);
  };

  // New Modal & Feature Controllers
  const [isQuickStartOpen, setIsQuickStartOpen] = useState(false);
  const [isFeedbackOpen, setIsFeedbackOpen] = useState(false);
  const [feedbackInitialCategory, setFeedbackInitialCategory] = useState<FeedbackRecord['category']>('New Module Request');
  const openFeedbackModal = (topic: FeedbackRecord['category'] = 'New Module Request') => {
    setFeedbackInitialCategory(topic);
    setIsFeedbackOpen(true);
  };
  const [isBillingHistoryOpen, setIsBillingHistoryOpen] = useState(false);
  const [isSyncDashboardOpen, setIsSyncDashboardOpen] = useState(false);
  const [explainAppMode, setExplainAppMode] = useState(false);
  const [isOnboardingTourActive, setIsOnboardingTourActive] = useState(false);
  const [isQuickBuyMode, setIsQuickBuyMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem('msmebooks_quick_buy_v1') === 'true';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('msmebooks_quick_buy_v1', String(isQuickBuyMode));
    } catch {
      // ignore
    }
  }, [isQuickBuyMode]);

  const [feedbackItems, setFeedbackItems] = useState<FeedbackRecord[]>(() => {
    try {
      const saved = localStorage.getItem('msmebooks_feedback_v1');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('msmebooks_feedback_v1', JSON.stringify(feedbackItems));
    } catch {
      // ignore
    }
  }, [feedbackItems]);

  const submitFeedback = (entry: Omit<FeedbackRecord, 'id' | 'createdAt'>) => {
    const newItem: FeedbackRecord = {
      ...entry,
      id: `fb-${Date.now()}`,
      createdAt: new Date().toISOString()
    };
    setFeedbackItems(prev => [newItem, ...prev]);
  };

  const [syncConnections, setSyncConnections] = useState<SyncConnectionRecord[]>([
    {
      id: 'sync-qbo',
      integrationName: 'QuickBooks Online Sync',
      moduleId: 'mod-acc-quickbooks-sync',
      category: 'Accounting & Finance',
      status: 'conflict',
      lastSyncAt: '12 mins ago',
      recordsPending: 14,
      conflictSummary: 'Tax code VAT-7.5% mapped to legacy Exempt code on 14 supplier bills.',
      suggestedResolution: 'Apply MsmeBooks Tax Mapping (NG-VAT-7.5) and re-push 14 bills.'
    },
    {
      id: 'sync-sheets',
      integrationName: 'Google Sheets Live Connector',
      moduleId: 'mod-acc-google-sheets',
      category: 'Accounting & Finance',
      status: 'synced',
      lastSyncAt: '2 mins ago',
      recordsPending: 0
    },
    {
      id: 'sync-twilio',
      integrationName: 'Twilio SMS & Verify Gateway',
      moduleId: 'mod-comm-twilio',
      category: 'Communication & Messaging',
      status: 'disconnected',
      lastSyncAt: '3 hours ago',
      recordsPending: 28,
      conflictSummary: 'OAuth webhook signing token rotated on Twilio Console.',
      suggestedResolution: 'Re-authenticate webhook token and flush 28 queued SMS alerts.'
    },
    {
      id: 'sync-zapier',
      integrationName: 'Zapier Workflow Automation',
      moduleId: 'mod-app-zapier',
      category: 'Apps Integrations',
      status: 'synced',
      lastSyncAt: 'Just now',
      recordsPending: 0
    },
    {
      id: 'sync-woo',
      integrationName: 'WordPress (WooCommerce) Sync',
      moduleId: 'mod-ecom-woocommerce-sync',
      category: 'E-Commerce & Digital',
      status: 'conflict',
      lastSyncAt: '27 mins ago',
      recordsPending: 5,
      conflictSummary: 'SKU "IPH-15-BLK" stock mismatch (Store: 4 vs Warehouse: 6).',
      suggestedResolution: 'Enforce MsmeBooks Warehouse Stock as Master Source.'
    }
  ]);

  const resolveSyncConflict = (connectionId: string) => {
    setSyncConnections(prev =>
      prev.map(conn =>
        conn.id === connectionId
          ? {
              ...conn,
              status: 'synced',
              lastSyncAt: 'Just now',
              recordsPending: 0,
              conflictSummary: undefined,
              suggestedResolution: undefined
            }
          : conn
      )
    );
  };

  const reconnectSyncConnection = (connectionId: string) => {
    setSyncConnections(prev =>
      prev.map(conn =>
        conn.id === connectionId
          ? {
              ...conn,
              status: 'synced',
              lastSyncAt: 'Just now',
              recordsPending: 0,
              conflictSummary: undefined,
              suggestedResolution: undefined
            }
          : conn
      )
    );
  };

  const openExpertChatForModule = (moduleName: string) => {
    setPreseededExpertModule(moduleName);
    setInspectingModule(null);
    setIsChatOpen(true);
  };

  const clearPreseededExpertModule = () => {
    setPreseededExpertModule(null);
  };

  const toggleCompareModule = (id: string): boolean => {
    if (comparingModuleIds.includes(id)) {
      setComparingModuleIds(prev => prev.filter(mId => mId !== id));
      return true;
    } else {
      if (comparingModuleIds.length >= 8) {
        setCompareWarningMessage('You can compare up to 8 modules simultaneously. Deselect one to add another.');
        return false;
      }
      setComparingModuleIds(prev => [...prev, id]);
      return true;
    }
  };

  const setComparingModuleIdsList = (ids: string[]) => {
    setComparingModuleIds(Array.from(new Set(ids)).slice(0, 8));
  };

  const clearComparingModules = () => {
    setComparingModuleIds([]);
  };

  const dismissCompareWarning = () => {
    setCompareWarningMessage(null);
  };

  useEffect(() => {
    if (compareWarningMessage) {
      const timer = setTimeout(() => setCompareWarningMessage(null), 4000);
      return () => clearTimeout(timer);
    }
  }, [compareWarningMessage]);

  // Theme Preference ('light' | 'dark' | 'auto') & Auto-Schedule State (System Time or Solar Sunrise/Sunset)
  const [themePreference, setThemePreferenceState] = useState<ThemePreference>(() => {
    try {
      const savedPref = localStorage.getItem(STORAGE_KEYS.THEME_PREF);
      if (savedPref === 'light' || savedPref === 'dark' || savedPref === 'auto') {
        return savedPref;
      }
      const legacySaved = localStorage.getItem(STORAGE_KEYS.THEME);
      if (legacySaved !== null) {
        return legacySaved === 'true' ? 'dark' : 'light';
      }
      if (typeof window !== 'undefined' && window.matchMedia) {
        return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
      }
      return 'light';
    } catch {
      return 'light';
    }
  });
  useGlobalThemeSync((t) => setThemePreferenceState(t));

  const [autoThemeSource, setAutoThemeSourceState] = useState<AutoThemeSource>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.THEME_AUTO_SOURCE);
      if (saved === 'system-time' || saved === 'solar') {
        return saved;
      }
      return 'solar';
    } catch {
      return 'solar';
    }
  });

  const [solarLocation, setSolarLocation] = useState<SolarLocation>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.THEME_SOLAR_LOC);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (
          typeof parsed?.latitude === 'number' &&
          typeof parsed?.longitude === 'number' &&
          typeof parsed?.label === 'string'
        ) {
          return parsed as SolarLocation;
        }
      }
    } catch {
      // fallback to timezone
    }
    return inferLocationFromTimezone();
  });

  const [apiSolarWindow, setApiSolarWindow] = useState<ApiSolarWindow | null>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.THEME_SOLAR_API);
      if (saved) {
        return JSON.parse(saved) as ApiSolarWindow;
      }
    } catch {
      // ignore storage errors
    }
    return null;
  });

  const [isLocatingSolar, setIsLocatingSolar] = useState<boolean>(false);
  const [solarLocationError, setSolarLocationError] = useState<string | null>(null);
  const [autoClockNow, setAutoClockNow] = useState<number>(() => Date.now());

  // Tick every 30 seconds (and on tab focus) when automatic theme switching is enabled
  useEffect(() => {
    if (themePreference !== 'auto') return;
    setAutoClockNow(Date.now());
    const interval = setInterval(() => {
      setAutoClockNow(Date.now());
    }, 30000);
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        setAutoClockNow(Date.now());
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      clearInterval(interval);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [themePreference]);

  // Fetch today's live sunrise/sunset window when Auto Solar mode is active
  useEffect(() => {
    if (themePreference !== 'auto' || autoThemeSource !== 'solar') return;
    const todayKey = getLocalDateKey(new Date());
    const latRounded = Number(solarLocation.latitude.toFixed(2));
    const lngRounded = Number(solarLocation.longitude.toFixed(2));
    const alreadyFresh =
      apiSolarWindow &&
      apiSolarWindow.dateKey === todayKey &&
      apiSolarWindow.latRounded === latRounded &&
      apiSolarWindow.lngRounded === lngRounded;

    if (alreadyFresh) return;

    let cancelled = false;
    fetchLiveSunriseSunset(solarLocation.latitude, solarLocation.longitude).then((windowData) => {
      if (!cancelled && windowData) {
        setApiSolarWindow(windowData);
        try {
          localStorage.setItem(STORAGE_KEYS.THEME_SOLAR_API, JSON.stringify(windowData));
        } catch {
          // ignore storage errors
        }
      }
    });

    return () => {
      cancelled = true;
    };
  }, [themePreference, autoThemeSource, solarLocation.latitude, solarLocation.longitude, apiSolarWindow]);

  const autoThemeResolution = useMemo<AutoThemeResolution>(
    () =>
      resolveAutoThemeState(
        autoThemeSource,
        new Date(autoClockNow),
        solarLocation,
        apiSolarWindow
      ),
    [autoThemeSource, autoClockNow, solarLocation, apiSolarWindow]
  );

  const isDarkMode = useMemo(() => {
    if (themePreference === 'dark') return true;
    if (themePreference === 'light') return false;
    return autoThemeResolution.isDark;
  }, [themePreference, autoThemeResolution.isDark]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.THEME, String(isDarkMode));
      localStorage.setItem(STORAGE_KEYS.THEME_PREF, themePreference);
      localStorage.setItem(STORAGE_KEYS.THEME_AUTO_SOURCE, autoThemeSource);
    } catch {
      // ignore storage errors
    }
    if (typeof document !== 'undefined') {
      if (isDarkMode) {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
    }
  }, [isDarkMode, themePreference, autoThemeSource]);

  const setThemePreference = (pref: ThemePreference) => {
    setThemePreferenceState(pref);
    if (pref === 'auto') {
      setAutoClockNow(Date.now());
    }
  };

  const setAutoThemeSource = (source: AutoThemeSource) => {
    setAutoThemeSourceState(source);
    setThemePreferenceState('auto');
    setAutoClockNow(Date.now());
  };

  const setIsDarkMode = (dark: boolean) => {
    setThemePreferenceState(dark ? 'dark' : 'light');
  };

  const toggleDarkMode = () => {
    setThemePreferenceState(isDarkMode ? 'light' : 'dark');
  };

  const requestSolarGeolocation = () => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setSolarLocationError('Browser geolocation unavailable; using local timezone solar times.');
      return;
    }
    setIsLocatingSolar(true);
    setSolarLocationError(null);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const nextLoc: SolarLocation = {
          latitude: Number(position.coords.latitude.toFixed(4)),
          longitude: Number(position.coords.longitude.toFixed(4)),
          label: `GPS (${position.coords.latitude.toFixed(2)}°, ${position.coords.longitude.toFixed(2)}°)`,
          isGps: true
        };
        setSolarLocation(nextLoc);
        setAutoThemeSourceState('solar');
        setThemePreferenceState('auto');
        setAutoClockNow(Date.now());
        setIsLocatingSolar(false);
        try {
          localStorage.setItem(STORAGE_KEYS.THEME_SOLAR_LOC, JSON.stringify(nextLoc));
        } catch {
          // ignore storage errors
        }
      },
      () => {
        setIsLocatingSolar(false);
        setSolarLocationError('Location permission denied — using timezone sunrise & sunset.');
      },
      { enableHighAccuracy: false, timeout: 6000, maximumAge: 300000 }
    );
  };

  // Sync to localStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.MODULES, JSON.stringify(modules));
  }, [modules]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.TIERS, JSON.stringify(bulkTiers));
  }, [bulkTiers]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.BASE_PRICING, JSON.stringify(basePricing));
  }, [basePricing]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.COUNTDOWN, JSON.stringify(countdown));
  }, [countdown]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.SELECTED_MODULES, JSON.stringify(selectedModuleIds));
  }, [selectedModuleIds]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(orders));
  }, [orders]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.CUSTOMERS, JSON.stringify(customers));
  }, [customers]);

  useEffect(() => {
    localStorage.setItem('msmebooks_quotes_v2', JSON.stringify(customQuotes));
  }, [customQuotes]);

  // Micro-interaction & Reward States
  const [rewardNotification, setRewardNotification] = useState<RewardEvent | null>(null);
  const [cartBounceTrigger, setCartBounceTrigger] = useState<number>(0);
  const [tierHighlightActive, setTierHighlightActive] = useState<boolean>(false);

  // Auto-dismiss reward toast after 4.5 seconds
  useEffect(() => {
    if (rewardNotification) {
      const timer = setTimeout(() => {
        setRewardNotification(null);
      }, 4500);
      return () => clearTimeout(timer);
    }
  }, [rewardNotification]);

  const dismissRewardNotification = () => setRewardNotification(null);

  const toggleModule = (id: string, clickOrigin?: { x: number; y: number }) => {
    setSelectedModuleIds(prev => {
      if (prev.includes(id)) {
        return prev.filter(mId => mId !== id);
      } else {
        const nextIds = [...prev, id];
        const prevPaidCount = getPaidAddonCount(modules.filter(m => prev.includes(m.id)));
        const nextPaidCount = getPaidAddonCount(modules.filter(m => nextIds.includes(m.id)));
        const prevTier = getTierForCount(prevPaidCount, bulkTiers);
        const newTier = getTierForCount(nextPaidCount, bulkTiers);
        const mod = modules.find(m => m.id === id);
        const isFreeMod = mod ? !isPaidAddonModule(mod) : false;

        setCartBounceTrigger(c => c + 1);

        if (newTier.discountPercentage > prevTier.discountPercentage) {
          // 🎉 UNLOCKED A NEW HIGHER BULK DISCOUNT TIER!
          fireTierUnlockedConfetti();
          playMicroSound('fanfare');
          setTierHighlightActive(true);
          setTimeout(() => setTierHighlightActive(false), 3500);

          setRewardNotification({
            id: Date.now(),
            type: 'tier-unlocked',
            tierName: newTier.tierName,
            discountPercentage: newTier.discountPercentage,
            prevDiscountPercentage: prevTier.discountPercentage,
            moduleCount: nextIds.length,
            paidModuleCount: nextPaidCount,
            moduleName: mod?.name,
            badgeText: newTier.badgeText
          });
        } else {
          // Subtle, localized module-added celebration
          fireCartAddConfetti(clickOrigin);
          playMicroSound('pop');

          const sortedTiers = [...bulkTiers].sort((a, b) => a.minModules - b.minModules);
          const nextTier =
            sortedTiers.find(
              t => t.minModules > nextPaidCount && t.discountPercentage > newTier.discountPercentage
            ) || sortedTiers.find(t => t.minModules > nextPaidCount);
          const nextTierNeeded = nextTier ? nextTier.minModules - nextPaidCount : undefined;
          const nextTierDiscount = nextTier ? nextTier.discountPercentage : undefined;

          setRewardNotification({
            id: Date.now(),
            type: 'module-added',
            moduleId: id,
            moduleName: mod ? mod.name : 'Module',
            moduleIcon: mod ? mod.iconName : 'Layers',
            moduleCount: nextIds.length,
            paidModuleCount: nextPaidCount,
            isFreeModule: isFreeMod,
            discount: newTier.discountPercentage,
            nextTierNeeded,
            nextTierDiscount
          });
        }

        return nextIds;
      }
    });
  };

  const selectMultipleModules = (ids: string[]) => {
    setSelectedModuleIds(prev => {
      const set = new Set([...prev, ...ids]);
      const nextIds = Array.from(set);
      if (nextIds.length > prev.length) {
        setCartBounceTrigger(c => c + 1);
        const prevPaidCount = getPaidAddonCount(modules.filter(m => prev.includes(m.id)));
        const nextPaidCount = getPaidAddonCount(modules.filter(m => nextIds.includes(m.id)));
        const prevTier = getTierForCount(prevPaidCount, bulkTiers);
        const newTier = getTierForCount(nextPaidCount, bulkTiers);

        if (newTier.discountPercentage > prevTier.discountPercentage) {
          fireTierUnlockedConfetti();
          playMicroSound('fanfare');
          setTierHighlightActive(true);
          setTimeout(() => setTierHighlightActive(false), 3500);

          setRewardNotification({
            id: Date.now(),
            type: 'tier-unlocked',
            tierName: newTier.tierName,
            discountPercentage: newTier.discountPercentage,
            prevDiscountPercentage: prevTier.discountPercentage,
            moduleCount: nextIds.length,
            paidModuleCount: nextPaidCount,
            badgeText: newTier.badgeText
          });
        } else {
          fireCartAddConfetti();
          playMicroSound('pop');
        }
      }
      return nextIds;
    });
  };

  const removeMultipleModules = (ids: string[]) => {
    const removeSet = new Set(ids);
    setSelectedModuleIds(prev => prev.filter(mId => !removeSet.has(mId)));
  };

  const quickBuyModule = (id: string) => {
    setSelectedModuleIds(prev => {
      if (prev.includes(id)) return prev;
      fireCartAddConfetti();
      playMicroSound('pop');
      return [...prev, id];
    });
    setQuickCheckoutModuleId(id);
    setIsCheckoutOpen(true);
  };

  const clearSelectedModules = () => {
    setSelectedModuleIds([]);
  };

  const applyCoupon = (code: string): { success: boolean; message: string } => {
    const found = INITIAL_COUPONS.find(c => c.code.toUpperCase() === code.trim().toUpperCase() && c.active);
    if (found) {
      setActiveCoupon(found);
      return { success: true, message: `Coupon applied: ${found.discountPercentage}% extra discount!` };
    }
    return { success: false, message: 'Invalid or expired promotional code.' };
  };

  const removeCoupon = () => {
    setActiveCoupon(null);
  };

  const addOrder = (newOrderData: Omit<OrderRecord, 'id' | 'orderNumber' | 'createdAt'>): OrderRecord => {
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const orderRecord: OrderRecord = {
      ...newOrderData,
      id: `ord-${Date.now()}`,
      orderNumber: `MB-ORD-${randomSuffix}`,
      createdAt: new Date().toISOString().replace('T', ' ').substring(0, 16)
    };

    setOrders(prev => [orderRecord, ...prev]);

    // Award Loyalty Points when order is Paid (guarded against duplicate awards)
    if (orderRecord.status === 'Paid' && orderRecord.selectedModules.length > 0) {
      const breakdown = calculateOrderLoyaltyPoints(orderRecord.selectedModules, resolvedModules);
      if (breakdown.totalPoints > 0) {
        setLoyaltyState(prev => {
          if (prev.awardedOrderIds.includes(orderRecord.id)) return prev;
          const entry: LoyaltyHistoryEntry = {
            id: `loy-earn-${Date.now()}`,
            type: 'earned',
            points: breakdown.totalPoints,
            description: `Purchased ${orderRecord.selectedModules.length} modules (${breakdown.paidCount} paid add-on, ${breakdown.coreCount} core)`,
            orderNumber: orderRecord.orderNumber,
            moduleCount: orderRecord.selectedModules.length,
            createdAt: orderRecord.createdAt
          };
          return {
            ...prev,
            balance: prev.balance + breakdown.totalPoints,
            lifetimeEarned: prev.lifetimeEarned + breakdown.totalPoints,
            awardedOrderIds: [...prev.awardedOrderIds, orderRecord.id],
            history: [entry, ...prev.history].slice(0, 50)
          };
        });
      }
    }

    // Check if customer exists or add
    setCustomers(prev => {
      const existing = prev.find(c => c.email.toLowerCase() === newOrderData.email.toLowerCase());
      if (existing) {
        return prev.map(c =>
          c.id === existing.id
            ? {
                ...c,
                totalOrders: c.totalOrders + 1,
                lifetimeSpend: c.lifetimeSpend + newOrderData.finalTotal,
                activeModulesCount: Math.max(c.activeModulesCount, newOrderData.selectedModules.length)
              }
            : c
        );
      } else {
        const newCustomer: CustomerRecord = {
          id: `cust-${Date.now()}`,
          name: newOrderData.customerName,
          email: newOrderData.email,
          phone: newOrderData.phone,
          company: newOrderData.companyName,
          country: newOrderData.country,
          activeModulesCount: newOrderData.selectedModules.length,
          totalOrders: 1,
          lifetimeSpend: newOrderData.finalTotal,
          plan: `${newOrderData.billingCycle === 'annual' ? 'Annual' : 'Monthly'} Subscription`,
          joinedDate: new Date().toISOString().split('T')[0]
        };
        return [newCustomer, ...prev];
      }
    });

    return orderRecord;
  };

  const updateOrderStatus = (orderId: string, status: OrderRecord['status']) => {
    const targetOrder = orders.find(o => o.id === orderId);
    setOrders(prev => prev.map(o => (o.id === orderId ? { ...o, status } : o)));

    if (status === 'Paid' && targetOrder && targetOrder.selectedModules.length > 0) {
      const breakdown = calculateOrderLoyaltyPoints(targetOrder.selectedModules, resolvedModules);
      if (breakdown.totalPoints > 0) {
        setLoyaltyState(prev => {
          if (prev.awardedOrderIds.includes(targetOrder.id)) return prev;
          const entry: LoyaltyHistoryEntry = {
            id: `loy-earn-${Date.now()}`,
            type: 'earned',
            points: breakdown.totalPoints,
            description: `Order settled: ${targetOrder.selectedModules.length} modules (${breakdown.paidCount} paid, ${breakdown.coreCount} core)`,
            orderNumber: targetOrder.orderNumber,
            moduleCount: targetOrder.selectedModules.length,
            createdAt: new Date().toISOString().replace('T', ' ').substring(0, 16)
          };
          return {
            ...prev,
            balance: prev.balance + breakdown.totalPoints,
            lifetimeEarned: prev.lifetimeEarned + breakdown.totalPoints,
            awardedOrderIds: [...prev.awardedOrderIds, targetOrder.id],
            history: [entry, ...prev.history].slice(0, 50)
          };
        });
      }
    }
  };

  const redeemLoyaltyTier = (tierId: string): { success: boolean; message: string } => {
    const tier = LOYALTY_REWARD_TIERS.find(t => t.id === tierId);
    if (!tier) {
      return { success: false, message: 'Selected loyalty reward tier was not found.' };
    }

    const refundedExisting = loyaltyState.activeVoucher ? loyaltyState.activeVoucher.pointsSpent : 0;
    const availableWithRefund = loyaltyState.balance + refundedExisting;

    if (availableWithRefund < tier.pointsCost) {
      return {
        success: false,
        message: `Need ${tier.pointsCost - availableWithRefund} more points to unlock ${tier.label}.`
      };
    }

    const codeSuffix = Math.floor(1000 + Math.random() * 9000);
    const nowLabel = new Date().toISOString().replace('T', ' ').substring(0, 16);
    const voucher: LoyaltyRewardVoucher = {
      tierId: tier.id,
      label: tier.label,
      discountPercentage: tier.discountPercentage,
      pointsSpent: tier.pointsCost,
      code: `${tier.codePrefix}-${codeSuffix}`,
      activatedAt: nowLabel
    };

    setLoyaltyState(prev => {
      const refundPoints = prev.activeVoucher ? prev.activeVoucher.pointsSpent : 0;
      const nextHistory = [...prev.history];
      if (prev.activeVoucher) {
        nextHistory.unshift({
          id: `loy-ref-${Date.now()}-a`,
          type: 'refunded',
          points: refundPoints,
          description: `Switched away from ${prev.activeVoucher.label} (${prev.activeVoucher.code})`,
          createdAt: nowLabel
        });
      }
      nextHistory.unshift({
        id: `loy-red-${Date.now()}-b`,
        type: 'redeemed',
        points: tier.pointsCost,
        description: `Activated ${tier.label} (${voucher.code}) for Add-On Marketplace`,
        createdAt: nowLabel
      });

      return {
        ...prev,
        balance: prev.balance + refundPoints - tier.pointsCost,
        lifetimeRedeemed: prev.lifetimeRedeemed - refundPoints + tier.pointsCost,
        activeVoucher: voucher,
        history: nextHistory.slice(0, 50)
      };
    });

    return {
      success: true,
      message: `${tier.label} (${voucher.code}) is now active across the marketplace & checkout!`
    };
  };

  const cancelActiveLoyaltyVoucher = () => {
    setLoyaltyState(prev => {
      if (!prev.activeVoucher) return prev;
      const nowLabel = new Date().toISOString().replace('T', ' ').substring(0, 16);
      const entry: LoyaltyHistoryEntry = {
        id: `loy-ref-${Date.now()}`,
        type: 'refunded',
        points: prev.activeVoucher.pointsSpent,
        description: `Refunded unused reward ${prev.activeVoucher.label} (${prev.activeVoucher.code})`,
        createdAt: nowLabel
      };
      return {
        ...prev,
        balance: prev.balance + prev.activeVoucher.pointsSpent,
        lifetimeRedeemed: Math.max(0, prev.lifetimeRedeemed - prev.activeVoucher.pointsSpent),
        activeVoucher: null,
        history: [entry, ...prev.history].slice(0, 50)
      };
    });
  };

  const consumeActiveLoyaltyVoucher = (): LoyaltyRewardVoucher | null => {
    const consumed = loyaltyState.activeVoucher;
    if (!consumed) return null;
    setLoyaltyState(prev => ({
      ...prev,
      activeVoucher: null
    }));
    return consumed;
  };

  const saveModule = (module: BusinessModule) => {
    setModules(prev => {
      const idx = prev.findIndex(m => m.id === module.id);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = module;
        return copy;
      } else {
        return [module, ...prev];
      }
    });
  };

  const deleteModule = (moduleId: string) => {
    setModules(prev => prev.filter(m => m.id !== moduleId));
    setSelectedModuleIds(prev => prev.filter(id => id !== moduleId));
  };

  const saveBulkTier = (tier: BulkDiscountTier) => {
    setBulkTiers(prev => {
      const idx = prev.findIndex(t => t.id === tier.id);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = tier;
        return copy;
      } else {
        return [...prev, tier].sort((a, b) => a.minModules - b.minModules);
      }
    });
  };

  const deleteBulkTier = (tierId: string) => {
    setBulkTiers(prev => prev.filter(t => t.id !== tierId));
  };

  const addCustomQuote = (quote: CustomQuoteRecord) => {
    setCustomQuotes(prev => [quote, ...prev]);
  };

  const addDemoBooking = (demoData: Omit<DemoBookingRecord, 'id' | 'createdAt'>): DemoBookingRecord => {
    const newRecord: DemoBookingRecord = {
      ...demoData,
      id: `demo-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      createdAt: new Date().toISOString()
    };
    setDemoBookings(prev => [newRecord, ...prev]);
    return newRecord;
  };

  const updateDemoStatus = (id: string, status: DemoBookingRecord['status']) => {
    setDemoBookings(prev => prev.map(d => d.id === id ? { ...d, status } : d));
  };

  const addModule = (newMod: BusinessModule) => {
    saveModule(newMod);
  };

  const updateModule = (id: string, updates: Partial<BusinessModule>) => {
    setModules(prev => prev.map(m => m.id === id ? { ...m, ...updates } : m));
  };

  const updateBulkTier = (tierId: string, updates: Partial<BulkDiscountTier>) => {
    setBulkTiers(prev => prev.map(t => t.id === tierId ? { ...t, ...updates } : t));
  };

  const updateBasePricing = (updates: Partial<BasePricingConfig>) => {
    setBasePricing(prev => ({ ...prev, ...updates }));
  };

  const updateCountdown = (updates: Partial<CountdownConfig>) => {
    setCountdown(prev => ({ ...prev, ...updates }));
  };

  const resetToDefaults = () => {
    setModules(INITIAL_MODULES);
    setBulkTiers(INITIAL_BULK_TIERS);
    setBasePricing(INITIAL_BASE_PRICING);
    setCountdown(INITIAL_COUNTDOWN);
    setSelectedCurrencyCodeState('NGN');
    setIsCurrencyManuallySelected(false);
    setOrders(INITIAL_ORDERS);
    setCustomers(INITIAL_CUSTOMERS);
    setSelectedModuleIds(['mod-adv-accounting', 'mod-adv-pos', 'mod-adv-inventory']);
    setBillingCycleState('annual');
    setSelectedTaxPlanByModule({});
    setReadUpdateIds([]);
    setFavoriteModuleIds([]);
    setSavedForLaterIds([]);
    localStorage.clear();
    const mappedDefaults = INITIAL_MODULES.map((m) => ({
      ...m,
      isCore: m.isCore !== undefined ? m.isCore : CORE_MODULE_IDS.has(m.id)
    }));
    setLoyaltyState(buildInitialLoyaltyState(INITIAL_ORDERS, mappedDefaults));
  };

  // Purchased Module Update Alerts State
  const [readUpdateIds, setReadUpdateIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.READ_UPDATES);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.READ_UPDATES, JSON.stringify(readUpdateIds));
    } catch {
      // ignore storage errors
    }
  }, [readUpdateIds]);

  const purchasedModuleIds = useMemo<string[]>(() => {
    const idSet = new Set<string>();
    orders.forEach(order => {
      if (order.status === 'Paid') {
        order.selectedModules.forEach(modId => idSet.add(modId));
      }
    });
    return Array.from(idSet);
  }, [orders]);

  const purchasedModuleUpdates = useMemo(() => {
    const purchasedSet = new Set(purchasedModuleIds);
    return resolvedModules
      .filter(mod => purchasedSet.has(mod.id) && Boolean(mod.latestUpdate))
      .map(mod => {
        const update = mod.latestUpdate!;
        return {
          module: mod,
          update,
          isRead: readUpdateIds.includes(update.id)
        };
      })
      .sort((a, b) => {
        if (a.isRead !== b.isRead) return a.isRead ? 1 : -1;
        if (a.update.updateType !== b.update.updateType) {
          return a.update.updateType === 'security' ? -1 : 1;
        }
        return b.update.releasedAt.localeCompare(a.update.releasedAt);
      });
  }, [purchasedModuleIds, resolvedModules, readUpdateIds]);

  const unreadUpdatesCount = useMemo(
    () => purchasedModuleUpdates.filter(item => !item.isRead).length,
    [purchasedModuleUpdates]
  );

  const markUpdateAsRead = (updateId: string) => {
    setReadUpdateIds(prev => (prev.includes(updateId) ? prev : [...prev, updateId]));
  };

  const markAllUpdatesAsRead = () => {
    const allIds = purchasedModuleUpdates.map(item => item.update.id);
    setReadUpdateIds(prev => Array.from(new Set([...prev, ...allIds])));
  };

  const [appliedUpdateIds, setAppliedUpdateIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('msmebooks_applied_updates_v1');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('msmebooks_applied_updates_v1', JSON.stringify(appliedUpdateIds));
    } catch {
      // ignore storage errors
    }
  }, [appliedUpdateIds]);

  const applyModuleUpdates = (updateIds: string[]) => {
    if (updateIds.length === 0) return;
    setAppliedUpdateIds(prev => Array.from(new Set([...prev, ...updateIds])));
    setReadUpdateIds(prev => Array.from(new Set([...prev, ...updateIds])));
  };

  const primaryCurrencies = currencies.filter(c =>
    PRIMARY_CURRENCY_CODES.includes(c.code as PrimaryCurrencyCode)
  );

  const formatPrice = (amountInNGN: number) => {
    return formatCurrencyFromNGN(amountInNGN, selectedCurrency);
  };

  const convertPrice = (amountInNGN: number) => {
    return convertFromNGN(amountInNGN, selectedCurrency);
  };

  const resolvedInspectingModule = useMemo(() => {
    if (!inspectingModule) return null;
    return resolvedModules.find(m => m.id === inspectingModule.id) || inspectingModule;
  }, [inspectingModule, resolvedModules]);

  const resolvedSandboxModule = useMemo(() => {
    if (!sandboxModule) return null;
    return resolvedModules.find(m => m.id === sandboxModule.id) || sandboxModule;
  }, [sandboxModule, resolvedModules]);

  const openModuleSandbox = (module: BusinessModule) => {
    setInspectingModule(null);
    setSandboxModule(module);
    if (typeof window !== 'undefined') {
      const targetHash = `#sandbox/${encodeURIComponent(module.id)}`;
      if (window.location.hash !== targetHash) {
        window.history.pushState(null, '', targetHash);
      }
    }
  };

  const closeModuleSandbox = (returnToDetails = false) => {
    const active = resolvedSandboxModule;
    setSandboxModule(null);
    if (typeof window !== 'undefined' && window.location.hash.startsWith('#sandbox/')) {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
    if (returnToDetails && active) {
      setInspectingModule(active);
    }
  };

  useEffect(() => {
    const syncSandboxFromHash = () => {
      if (typeof window === 'undefined') return;
      const hash = window.location.hash;
      if (hash.startsWith('#sandbox/')) {
        const modId = decodeURIComponent(hash.slice('#sandbox/'.length));
        const matched = resolvedModules.find(m => m.id === modId);
        if (matched) {
          setInspectingModule(null);
          setSandboxModule(matched);
        }
      } else {
        setSandboxModule(null);
      }
    };

    syncSandboxFromHash();
    window.addEventListener('hashchange', syncSandboxFromHash);
    return () => window.removeEventListener('hashchange', syncSandboxFromHash);
  }, [resolvedModules]);

  return (
    <MsmeBooksContext.Provider
      value={{
        modules: resolvedModules,
        categories: INITIAL_CATEGORIES,
        bulkTiers,
        currencies,
        selectedCurrency,
        setSelectedCurrencyCode,
        resetCurrencyToAuto,
        isCurrencyManuallySelected,
        autoDetectedCurrencyCode: autoDetectedCurrency.currencyCode,
        autoDetectedCountry: autoDetectedCurrency.preset.country,
        autoDetectionMethod: autoDetectedCurrency.detectionMethod,
        primaryCurrencies,
        formatPrice,
        convertPrice,
        selectedModuleIds,
        toggleModule,
        selectMultipleModules,
        removeMultipleModules,
        clearSelectedModules,
        rewardNotification,
        dismissRewardNotification,
        cartBounceTrigger,
        tierHighlightActive,
        billingCycle,
        setBillingCycle,
        packageBuilder,
        setPackageBuilder,
        countdown,
        setCountdown,
        basePricing,
        setBasePricing,
        orders,
        customers,
        customQuotes,
        addCustomQuote,
        addOrder,
        updateOrderStatus,
        saveModule,
        addModule,
        updateModule,
        deleteModule,
        saveBulkTier,
        updateBulkTier,
        deleteBulkTier,
        updateBasePricing,
        updateCountdown,
        coupons: INITIAL_COUPONS,
        activeCoupon,
        applyCoupon,
        removeCoupon,
        resetToDefaults,
        resetToDefaultData: resetToDefaults,
        demoBookings,
        addDemoBooking,
        updateDemoStatus,
        isCheckoutOpen,
        setIsCheckoutOpen,
        isAdminOpen,
        setIsAdminOpen,
        isQuoteModalOpen,
        setIsQuoteModalOpen,
        isBrochureOpen,
        setIsBrochureOpen,
        isDemoModalOpen,
        setIsDemoModalOpen,
        comparingModuleIds,
        toggleCompareModule,
        setComparingModuleIdsList,
        clearComparingModules,
        isCompareModalOpen,
        setIsCompareModalOpen,
        compareWarningMessage,
        dismissCompareWarning,
        inspectingModule: resolvedInspectingModule,
        setInspectingModule,
        isDarkMode,
        setIsDarkMode,
        toggleDarkMode,
        themePreference,
        setThemePreference,
        autoThemeSource,
        setAutoThemeSource,
        autoThemeResolution,
        solarLocation,
        isLocatingSolar,
        solarLocationError,
        requestSolarGeolocation,
        isChatOpen,
        setIsChatOpen,
        preseededExpertModule,
        clearPreseededExpertModule,
        openExpertChatForModule,
        isOnboardingOpen,
        setIsOnboardingOpen,
        activeFaqIndex,
        setActiveFaqIndex,
        selectedTaxPlanByModule,
        setTaxPlanForModule,
        setTaxSegmentForAll,
        purchasedModuleIds,
        purchasedModuleUpdates,
        unreadUpdatesCount,
        markUpdateAsRead,
        markAllUpdatesAsRead,
        appliedUpdateIds,
        applyModuleUpdates,
        wishlistModuleIds,
        toggleWishlistModule,
        favoriteModuleIds,
        toggleFavoriteModule,
        clearFavoriteModules,
        isFavoritesSidebarOpen,
        setIsFavoritesSidebarOpen,
        isQuickStartOpen,
        setIsQuickStartOpen,
        isFeedbackOpen,
        setIsFeedbackOpen,
        feedbackInitialCategory,
        openFeedbackModal,
        feedbackItems,
        submitFeedback,
        isBillingHistoryOpen,
        setIsBillingHistoryOpen,
        isSyncDashboardOpen,
        setIsSyncDashboardOpen,
        syncConnections,
        resolveSyncConflict,
        reconnectSyncConnection,
        explainAppMode,
        setExplainAppMode,
        isOnboardingTourActive,
        setIsOnboardingTourActive,
        isQuickBuyMode,
        setIsQuickBuyMode,
        quickBuyModule,
        quickCheckoutModuleId,
        clearQuickCheckoutModule,
        selectedTaxJurisdiction,
        setSelectedTaxJurisdictionByCountry,
        sandboxModule: resolvedSandboxModule,
        openModuleSandbox,
        closeModuleSandbox,
        loyaltyBalance: loyaltyState.balance,
        loyaltyLifetimeEarned: loyaltyState.lifetimeEarned,
        loyaltyLifetimeRedeemed: loyaltyState.lifetimeRedeemed,
        loyaltyHistory: loyaltyState.history,
        activeLoyaltyVoucher: loyaltyState.activeVoucher,
        redeemLoyaltyTier,
        cancelActiveLoyaltyVoucher,
        consumeActiveLoyaltyVoucher,
        savedForLaterIds,
        saveModuleForLater,
        moveSavedToCart,
        removeFromSavedForLater,
        moveAllSavedToCart,
        clearSavedForLater,
        offlineOnlyFilter,
        setOfflineOnlyFilter
      }}
    >
      {children}
    </MsmeBooksContext.Provider>
  );
};

export const useMsmeBooks = () => {
  const context = useContext(MsmeBooksContext);
  if (!context) {
    throw new Error('useMsmeBooks must be used within a MsmeBooksProvider');
  }
  return context;
};
