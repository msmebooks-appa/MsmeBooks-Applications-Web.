export type MarketplaceCategory = 
  | 'all'
  | 'website-themes'
  | 'ecommerce-templates'
  | 'booking-templates'
  | 'business-templates'
  | 'digital-assets';

export type Industry = 
  | 'All Industries'
  | 'Retail & Supermarket'
  | 'Fashion & Apparel'
  | 'Electronics & Gadgets'
  | 'Restaurant & Food'
  | 'Hotel & Hospitality'
  | 'Booking & Appointments'
  | 'Real Estate'
  | 'Beauty & Spa'
  | 'Healthcare & Pharmacy'
  | 'Professional Services'
  | 'Construction & Engineering'
  | 'Logistics & Transportation'
  | 'Education & Training'
  | 'Portfolio & Agency';

export type LanguageCode = 'en' | 'fr' | 'pt' | 'es';

export type AfricanRegion = 
  | 'west-africa'
  | 'east-africa'
  | 'south-africa'
  | 'north-africa'
  | 'global';

export type CurrencyCode = 
  | 'USD'
  | 'NGN'
  | 'GHS'
  | 'KES'
  | 'UGX'
  | 'TZS'
  | 'RWF'
  | 'ZAR'
  | 'EGP'
  | 'MAD'
  | 'GBP'
  | 'EUR';

export interface CurrencyConfig {
  code: CurrencyCode;
  symbol: string;
  name: string;
  region: AfricanRegion;
  exchangeRateFromUSD: number; // e.g. 1 USD = 1500 NGN, 130 KES, 18.5 ZAR
  taxRatePercent: number; // e.g. 7.5% VAT Nigeria, 16% Kenya, 15% South Africa, 0% Tax Exempt
}

export interface PaymentGatewayOption {
  id: string;
  name: string;
  brand: string;
  region: AfricanRegion;
  country: string;
  currencies: CurrencyCode[];
  icon: string;
  badge?: string;
  description: string;
  type: 'card' | 'mobile_money' | 'bank_transfer' | 'ussd' | 'instant_eft' | 'qr_code' | 'wallet';
}

export interface TemplateReview {
  id: string;
  author: string;
  company: string;
  rating: number;
  date: string;
  comment: string;
  verified: boolean;
  avatar?: string;
  developerResponse?: string;
  developerResponseDate?: string;
}

export interface TemplateFAQ {
  question: string;
  answer: string;
}

export interface VendorFAQ {
  id: string;
  category: 'setup' | 'compatibility' | 'support';
  question: string;
  answer: string;
}

export interface TemplateVersionEntry {
  version: string;
  date: string;
  type?: 'major' | 'minor' | 'patch';
  notes: string[];
}

export interface TemplateSpecialOffer {
  id: string;
  badge: string;
  title: string;
  description: string;
  promoCode?: string;
  discountText?: string;
  validUntil?: string;
}

export interface ExpertInquiry {
  id: string;
  templateId: string;
  templateTitle: string;
  vendorId: string;
  vendorName: string;
  senderName: string;
  senderEmail: string;
  question: string;
  isUrgent: boolean;
  attachmentNames: string[];
  estimatedWaitTime: string;
  createdAt: string;
  status: 'unread' | 'replied';
}

export interface Vendor {
  id: string;
  name: string;
  badge: string;
  verified: boolean;
  rating: number;
  salesCount: number;
  avatar: string;
  averageResponseTime?: string;
  supportOperatingHours?: string;
  whatsappNumber?: string;
  region?: string;
  memberSince?: string;
  specialty?: string;
  bio?: string;
  satisfactionRate?: string;
  starDistribution?: {
    5: number;
    4: number;
    3: number;
    2: number;
    1: number;
  };
  categoryScores?: {
    codeQuality: number;
    designUX: number;
    supportQuality: number;
    msmeSync: number;
  };
  faqs?: VendorFAQ[];
}

export interface TemplateItem {
  id: string;
  title: string;
  slug: string;
  tagline: string;
  description: string;
  longDescription: string;
  category: MarketplaceCategory;
  industry: Industry;
  tags: string[];
  isFree: boolean;
  priceUSD: number;
  originalPriceUSD?: number;
  implementationCostUSD?: number;
  implementationScope?: string;
  rating: number;
  reviewsCount: number;
  downloadsCount: number;
  featured?: boolean;
  bestSeller?: boolean;
  trending?: boolean;
  staffPick?: boolean;
  internalScore?: number;
  newArrival?: boolean;
  version: string;
  lastUpdated: string;
  tips?: string[];
  usageTips?: string[];
  history?: TemplateVersionEntry[];
  specialOffers?: TemplateSpecialOffer[];
  vendor: Vendor;
  thumbnail: string;
  previewGifUrl?: string;
  /** External live storefront demo. When set, "Live Demo" opens this URL in a new tab. */
  liveDemoUrl?: string;
  videoUrl?: string;
  previewImages: string[];
  compatibleModules: string[];
  features: string[];
  techSpecs: {
    framework: string;
    responsive: boolean;
    dragAndDrop: boolean;
    seoOptimized: boolean;
    multiCurrency: boolean;
    darkLightMode: boolean;
    licenseType: string;
    filesIncluded: string[];
    documentation: string;
  };
  demoPages: {
    id: string;
    name: string;
    path: string;
  }[];
  customizableOptions?: {
    defaultBrandColor: string;
    accentColor: string;
    defaultHeadline: string;
    defaultSubhead: string;
  };
  faqs: TemplateFAQ[];
  reviews: TemplateReview[];
}

export interface PriceAlert {
  id: string;
  templateId: string;
  templateTitle: string;
  email: string;
  thresholdPriceUSD: number;
  currentPriceUSD: number;
  createdAt: string;
  active: boolean;
  triggered?: boolean;
}

export interface BulkLicenseInquiry {
  referenceId: string;
  organizationName: string;
  contactEmail: string;
  requestedUnits: number;
  licenseType: 'single' | 'agency' | 'lifetime';
  notes?: string;
  estimatedDiscountPercent: number;
  submittedAt: string;
}

export interface CartItem {
  template: TemplateItem;
  licenseType: 'single' | 'agency' | 'lifetime';
  priceInUSD: number;
  quantity?: number;
  includeImplementation?: boolean;
  implementationCostUSD?: number;
  bulkInquiry?: BulkLicenseInquiry;
}

export interface BundleSummaryInfo {
  isBundle: boolean;
  itemCount: number;
  discountPercent: number;
  tierLabel: string;
  originalTotalUSD: number;
  discountAmountUSD: number;
}

export interface PurchasedProduct {
  id: string;
  orderNumber: string;
  templateId: string;
  templateTitle: string;
  thumbnail: string;
  purchaseDate: string;
  licenseKey: string;
  licenseType: string;
  amountPaid: number;
  currency: CurrencyCode;
  paymentGateway: string;
  downloadCount: number;
  maxDownloads: number;
  version: string;
  installedWorkspaces: string[];
}

export interface VendorProfile {
  id: string;
  businessName: string;
  contactName: string;
  email: string;
  country: string;
  region: AfricanRegion;
  status: 'active' | 'pending' | 'suspended';
  commissionRate: number; // e.g. 25% marketplace fee, 75% vendor
  balanceUSD: number;
  totalEarningsUSD: number;
  totalSales: number;
  rating: number;
  productsCount: number;
  payoutMethod: 'bank_transfer' | 'mobile_money' | 'paypal';
  payoutDetails: string;
  supportOperatingHours?: string;
}

export interface MsmeWorkspace {
  id: string;
  name: string;
  country: string;
  modules: string[];
  currentTheme?: string;
  subscriptionPlan: 'Standard' | 'Pro' | 'Enterprise';
}

export interface PartnerFirstSubmission {
  title: string;
  tagline: string;
  description: string;
  category: MarketplaceCategory;
  industry: Industry;
  framework: string;
  isFree: boolean;
  priceUSD: number;
  implementationCostUSD?: number;
  demoUrl: string;
  compatibleModules: string[];
  packageFileName?: string;
}

export interface PartnerOnboardingApplication {
  applicationId: string;
  businessName: string;
  contactName: string;
  contactRole: string;
  email: string;
  whatsappPhone: string;
  country: string;
  region: AfricanRegion;
  portfolioUrl?: string;
  specializations: Industry[];
  payoutMethod: 'bank_transfer' | 'mobile_money' | 'paypal';
  payoutDetails: string;
  taxId?: string;
  agreedToTerms: boolean;
  submittedAt: string;
  status: 'pending_review' | 'approved';
  firstTemplateSubmission?: PartnerFirstSubmission;
}

export interface VendorSubmittedProduct {
  id: string;
  title: string;
  tagline?: string;
  category: MarketplaceCategory;
  industry: Industry;
  sales: number;
  revenueUSD: number;
  priceUSD: number;
  isFree?: boolean;
  status: 'Published' | 'Pending Review';
  rating: number;
  version: string;
  submittedAt?: string;
}
