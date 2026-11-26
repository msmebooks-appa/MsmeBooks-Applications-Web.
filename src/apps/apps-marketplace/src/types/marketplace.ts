export type ProductType = 'app' | 'addon' | 'integration' | 'industry_solution' | 'ai_tool';

export type PricingModel =
  | 'Free'
  | 'Freemium'
  | 'Monthly subscription'
  | 'Annual subscription'
  | 'One-time purchase'
  | 'Included in Core'
  | 'Usage-based'
  | 'Contact provider';

export type AvailabilityStatus = 'available' | 'coming_soon' | 'in_development';

export type PlanRequirement = 'All Plans' | 'Starter & Above' | 'Growth & Above' | 'Enterprise Only';

export interface DeveloperInfo {
  name: string;
  website: string;
  supportEmail: string;
  verified: boolean;
  isMsmeBooksOriginal: boolean;
  headquarters?: string;
}

export type CurrencyCode =
  | 'NGN'
  | 'USD'
  | 'GBP'
  | 'EUR'
  | 'KES'
  | 'ZAR'
  | 'GHS'
  | 'MAD'
  | 'XAF'
  | 'AED'
  | 'UGX'
  | 'TZS'
  | 'RWF'
  | 'ZMW'
  | 'EGP'
  | 'ZIP';

export interface CurrencyDefinition {
  code: CurrencyCode;
  symbol: string;
  name: string;
  flag: string;
  rateToNGN: number; // Multiply NGN amount by this rate to get target currency amount
  decimals: number;
  countryName: string;
}

export interface PricingInfo {
  model: PricingModel;
  priceDisplay: string;
  baseAmountNGN?: number;
  billingPeriod?: 'month' | 'year' | 'one-time' | 'usage' | 'free';
  currency?: string;
  billingNote?: string;
  isThirdPartyCharge?: boolean;
}

export type BillingCycle = 'monthly' | 'yearly';

export interface SubscriptionPricingDetails {
  model: PricingModel;
  isSubscription: boolean;
  cycle: BillingCycle;
  discountPercent: number;
  isDiscounted: boolean;
  displayPrice: string;
  strikeThroughPrice?: string;
  annualTotalFormatted?: string;
  originalAnnualTotalFormatted?: string;
  annualSavingsFormatted?: string;
  savingsBadgeText?: string;
  billingNote: string;
}

export interface AppReleaseItem {
  version: string;
  releaseDate: string;
  title?: string;
  isLatest?: boolean;
  type?: 'major' | 'minor' | 'patch' | 'security';
  changelog: string[];
  minCoreVersion?: string;
}

export interface CompatibilityInfo {
  minMsmeBooksVersion: string;
  requiredPlan: PlanRequirement;
  extendedModule?: string;
}

export interface MarketplaceApp {
  id: string;
  name: string;
  slug: string;
  tagline: string;
  fullDescription: string;
  iconName: string;
  category: string;
  industryTags: string[];
  developer: DeveloperInfo;
  productType: ProductType;
  pricing: PricingInfo;
  availabilityStatus: AvailabilityStatus;
  isFeatured: boolean;
  isPopular: boolean;
  compatibility: CompatibilityInfo;
  supportedRegions: string[];
  supportedCurrencies: string[];
  integrationMethod: 'Native Integration' | 'Direct REST API' | 'Webhook & Connector' | 'Embedded Add-on';
  features: string[];
  setupRequirements: string[];
  setupTimeMinutes: number;
  permissionsRequired: string[];
  version: string;
  lastUpdated: string;
  releaseHistory?: AppReleaseItem[];
  documentationUrl?: string;
  supportUrl?: string;
  rating?: number;
  reviewCount?: number;
}

export interface CategoryItem {
  id: string;
  name: string;
  slug: string;
  description: string;
  iconName: string;
  appCount: number;
}

export interface IndustryItem {
  id: string;
  title: string;
  slug: string;
  description: string;
  businessProblem: string;
  relevantModules: string[];
  recommendedApps: string[];
  iconName: string;
}

export interface PartnerFormSubmission {
  organizationName: string;
  contactPerson: string;
  businessEmail: string;
  website: string;
  productName: string;
  category: string;
  integrationType: string;
  targetMarkets: string;
  documentationUrl: string;
  securityInfo: string;
  commercialModel: string;
  notes: string;
}

export interface WorkspaceProfile {
  companyName: string;
  plan: 'Starter' | 'Growth' | 'Enterprise';
  currency: CurrencyCode;
  installedAppIds: string[];
  activeBranch: string;
  industry?: string;
  industryTags?: string[];
}

export interface AppReview {
  id: string;
  appId: string;
  authorName: string;
  authorCompany: string;
  authorPlan: 'Starter' | 'Growth' | 'Enterprise';
  rating: number; // 1 to 5
  title: string;
  comment: string;
  createdAt: string;
  isVerifiedTenant: boolean;
  helpfulCount: number;
}

export type PaymentRegionId =
  | 'west_africa'
  | 'east_africa'
  | 'south_africa'
  | 'north_africa'
  | 'global';

export interface RegionalJurisdiction {
  id: string;
  countryName: string;
  flag: string;
  currency: CurrencyCode;
  vatLabel: string;
  vatRatePercent: number;
  taxIdPlaceholder: string;
}

export interface PaymentGatewayProvider {
  id: string;
  name: string;
  badge: string;
  channels: string;
  inputType: 'card' | 'mobile_money' | 'bank_transfer' | 'instant_eft' | 'wallet';
  settlementNote: string;
}

export interface PaymentRegionConfig {
  id: PaymentRegionId;
  name: string;
  shortLabel: string;
  description: string;
  defaultJurisdictionId: string;
  jurisdictions: RegionalJurisdiction[];
  gateways: PaymentGatewayProvider[];
}
