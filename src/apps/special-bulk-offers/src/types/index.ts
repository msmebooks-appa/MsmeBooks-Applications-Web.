export type BillingCycle = 'monthly' | 'annual';

export interface ModuleFeature {
  text: string;
}

export interface TechnicalRequirements {
  offlineCapable: boolean;
  minBandwidth: string; // e.g. "2G / Edge Low-Data (<50KB/tx)"
  hardwareRequired: string; // e.g. "ESC/POS Thermal Printer, USB/Bluetooth Barcode Scanner"
  platformSupport: string[]; // e.g. ["Web App (Chrome/Edge)", "Android POS / APK", "Windows Desktop"]
  syncFrequency: string; // e.g. "Instant WebSocket + Offline IndexedDB queue"
  dataRetention: string; // e.g. "7-Year Statutory Financial Audit Trail"
  exportFormats: string[]; // e.g. ["Excel (.XLSX)", "PDF Report", "CSV Data", "JSON / API"]
  apiAccess: boolean;
  multiBranchReady: boolean;
  rolePermissions: string; // e.g. "Granular Cashier, Manager & Auditor access"
}

export type PaymentGatewayRegion =
  | 'West Africa'
  | 'Southern Africa'
  | 'Eastern Africa'
  | 'North Africa'
  | 'Global';

export type BusinessSegment = 'sme' | 'enterprise';

export type ModuleUpdateCategory = 'feature' | 'security';

export interface ModuleUpdateInfo {
  id: string;
  releasedAt: string;
  updateType: ModuleUpdateCategory;
  title: string;
  summary: string;
  highlights: string[];
}

export interface ModuleReview {
  id: string;
  moduleId: string;
  authorName: string;
  businessName: string;
  role: string;
  country: string;
  rating: 1 | 2 | 3 | 4 | 5;
  title: string;
  comment: string;
  date: string;
  verifiedBusiness: boolean;
  helpfulCount: number;
  businessSize?: 'SME' | 'Mid-Market' | 'Enterprise';
}

export interface ModuleRatingSummary {
  averageRating: number;
  totalReviews: number;
  distribution: Record<1 | 2 | 3 | 4 | 5, number>;
}

export interface TaxComplianceTierOption {
  id: string;
  segment: BusinessSegment;
  tierName: string;
  shortVolumeLabel: string;
  invoiceVolume: string;
  monthlyInvoiceCap: number;
  monthlyPriceNGN: number;
  annualPriceNGN: number;
}

export interface BusinessModule {
  id: string;
  name: string;
  category: string;
  categoryId: string;
  iconName: string;
  shortDescription: string;
  fullDescription: string;
  keyFeatures: string[];
  regularPriceMonthly: number; // in NGN base
  regularPriceAnnual: number;  // in NGN base
  active: boolean;
  isPopular?: boolean;
  isCore?: boolean; // true = Core module (Free / Bundled in base plan), false = Paid extra add-on
  tierType?: 'core' | 'addon';
  isOneTime?: boolean; // true = one-time integration fee regardless of monthly/annual billing
  region?: PaymentGatewayRegion;
  supportedCountries?: string[];
  supportedCurrencies?: string[];
  taxCompliancePlans?: TaxComplianceTierOption[];
  selectedTaxTierId?: string;
  latestUpdate?: ModuleUpdateInfo;
  badge?: string;
  subGroup?: string;
  statusLabel?: 'Verified' | 'Trending' | 'Enterprise-Ready';
  industry?: string;
  technicalRequirements?: TechnicalRequirements;
}

export interface FeedbackRecord {
  id: string;
  rating: number;
  category: 'New Module Request' | 'Feature Improvement' | 'Pricing & Bundles' | 'UX & Performance' | 'General';
  suggestedModuleName?: string;
  targetIndustry?: string;
  message: string;
  email?: string;
  createdAt: string;
}

export interface SyncConnectionRecord {
  id: string;
  integrationName: string;
  moduleId: string;
  category: string;
  status: 'synced' | 'conflict' | 'disconnected';
  lastSyncAt: string;
  recordsPending: number;
  conflictSummary?: string;
  suggestedResolution?: string;
}

export interface ModuleCategory {
  id: string;
  name: string;
  iconName: string;
  description: string;
}

export interface BulkDiscountTier {
  id: string;
  minModules: number;
  maxModules: number; // 999 for infinity
  discountPercentage: number;
  tierName: string;
  badgeText: string;
  isCustomQuote?: boolean;
}

export interface CurrencyConfig {
  code: string;
  symbol: string;
  name: string;
  exchangeRateToNGN: number; // 1 CurrencyUnit = X NGN, so NGN_amount / exchangeRateToNGN = Currency_amount
  vatPercentage: number;
  country: string;
  flagEmoji: string;
}

export interface BasePricingConfig {
  baseMonthlySubscriptionNGN: number;
  pricePerUserMonthlyNGN: number;
  pricePerBranchMonthlyNGN: number;
  pricePerWarehouseMonthlyNGN: number;
  annualDiscountPercentage: number; // e.g. 20%
}

export type SpecialEventTheme = 'holiday' | 'fiscal-year-end' | 'flash-surge';

export interface SpecialEventConfig {
  enabled: boolean;
  theme: SpecialEventTheme;
  badgeLabel: string;
  eventTitle: string;
  discountHighlight: string;
  promoCode?: string;
  endDate: string;
  ctaLabel?: string;
}

export interface CountdownConfig {
  enabled: boolean;
  title: string;
  endDate: string; // ISO string or format
  promoMessage: string;
  isExpired?: boolean;
  specialEvent?: SpecialEventConfig;
}

export interface CouponCode {
  code: string;
  discountPercentage: number;
  description: string;
  active: boolean;
}

export interface OrderRecord {
  id: string;
  orderNumber: string;
  createdAt: string;
  customerName: string;
  email: string;
  phone: string;
  companyName: string;
  country: string;
  currency: string;
  billingCycle: BillingCycle;
  selectedModules: string[];
  usersCount: number;
  branchesCount: number;
  warehousesCount: number;
  regularAmount: number;
  bulkDiscountAmount: number;
  couponDiscountAmount: number;
  taxAmount: number;
  vatPercentage?: number;
  taxExempt?: boolean;
  taxExemptEntityType?: 'NGO' | 'Government';
  taxExemptId?: string;
  finalTotal: number;
  paymentGateway: string;
  paymentRegion?: string;
  paymentChannel?: string;
  paymentIntentId?: string;
  status: 'Pending' | 'Paid' | 'Failed' | 'Cancelled' | 'Refunded' | 'Expired';
}

export interface CustomerRecord {
  id: string;
  name: string;
  email: string;
  phone: string;
  company: string;
  country: string;
  activeModulesCount: number;
  totalOrders: number;
  lifetimeSpend: number;
  plan: string;
  joinedDate: string;
}

export interface CustomQuoteRecord {
  id: string;
  name: string;
  businessName: string;
  email: string;
  phone: string;
  country: string;
  branches: string;
  users: string;
  warehouses: string;
  notes?: string;
  createdAt: string;
}

export interface DemoBookingRecord {
  id: string;
  bookingRef: string;
  fullName: string;
  businessName: string;
  email: string;
  phone: string;
  country: string;
  industry: string;
  interestedModules: string[];
  preferredDate: string;
  preferredTimeSlot: string;
  meetingPlatform: 'Google Meet' | 'Zoom' | 'WhatsApp Video' | 'In-Person (HQ)';
  branchesCount: string;
  notes?: string;
  status: 'Scheduled' | 'Completed' | 'Cancelled';
  createdAt: string;
}

export type RewardEvent =
  | {
      id: number;
      type: 'module-added';
      moduleId: string;
      moduleName: string;
      moduleIcon: string;
      moduleCount: number;
      paidModuleCount?: number;
      isFreeModule?: boolean;
      discount: number;
      nextTierNeeded?: number;
      nextTierDiscount?: number;
    }
  | {
      id: number;
      type: 'tier-unlocked';
      tierName: string;
      discountPercentage: number;
      prevDiscountPercentage: number;
      moduleCount: number;
      paidModuleCount?: number;
      moduleName?: string;
      badgeText: string;
    };

export interface LoyaltyRewardTier {
  id: string;
  label: string;
  discountPercentage: number;
  pointsCost: number;
  description: string;
  codePrefix: string;
}

export interface LoyaltyRewardVoucher {
  tierId: string;
  label: string;
  discountPercentage: number;
  pointsSpent: number;
  code: string;
  activatedAt: string;
}

export interface LoyaltyHistoryEntry {
  id: string;
  type: 'earned' | 'redeemed' | 'refunded';
  points: number;
  description: string;
  orderNumber?: string;
  moduleCount?: number;
  createdAt: string;
}

