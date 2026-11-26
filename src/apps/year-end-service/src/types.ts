export type LanguageCode = 'en' | 'sw' | 'fr' | 'am' | 'yo' | 'ig' | 'zu' | 'pt' | 'es';

export interface LanguageOption {
  code: LanguageCode;
  name: string;
  nativeName: string;
  flag: string;
  region: string;
}

export type CurrencyCode =
  | 'NGN'
  | 'USD'
  | 'GBP'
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
  | 'ZIP'
  | 'EUR';

export interface CurrencyConfig {
  code: CurrencyCode;
  name: string;
  symbol: string;
  flag: string;
  region: string;
  rateAgainstUSD: number; // For dynamic conversion across all ledger, transaction and pricing data
  format: (amount: number, options?: { compact?: boolean; decimals?: number }) => string;
}

export interface BankTransaction {
  id: string;
  date: string;
  description: string;
  bankAccount: string;
  amount: number;
  type: 'credit' | 'debit';
  status: 'matched' | 'review' | 'unmatched';
  matchedWith?: string;
  confidenceScore?: number;
  category?: string;
}

export interface MetricStat {
  label: string;
  value: string;
  change?: string;
  trend?: 'up' | 'down' | 'neutral';
  description?: string;
}

export interface Testimonial {
  id: string;
  name: string;
  role: string;
  company: string;
  location: string;
  countryFlag: string;
  avatar: string;
  quote: string;
  metricsHighlight?: string;
  verified: boolean;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  category: 'General' | 'Reconciliation' | 'Tax & Compliance' | 'Accountants' | 'Security';
}

export interface IndustryProfile {
  id: string;
  name: string;
  iconName: string;
  tagline: string;
  description: string;
  keyChallenge: string;
  msmeSolution: string;
  recommendedTools: string[];
  metrics: string;
  image: string;
}

export interface PlanTier {
  id: string;
  name: string;
  tagline: string;
  priceUSDMonthly: number;
  popular?: boolean;
  features: string[];
  ctaText: string;
  targetAudience: string;
}
