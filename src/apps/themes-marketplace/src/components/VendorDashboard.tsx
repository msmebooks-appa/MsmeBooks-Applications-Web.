import React, { useEffect, useState } from 'react';
import {
  X,
  Store,
  Plus,
  DollarSign,
  TrendingUp,
  Package,
  Star,
  CheckCircle2,
  Upload,
  Send,
  Wallet,
  Sparkles,
  Check,
  Inbox,
  AlertTriangle,
  Paperclip,
  Wand2,
  Clock,
  CheckCheck,
  Radio,
} from 'lucide-react';
import {
  VendorProfile,
  CurrencyCode,
  MarketplaceCategory,
  Industry,
  PartnerOnboardingApplication,
  VendorSubmittedProduct,
  ExpertInquiry,
} from '../types/marketplace';
import { VENDOR_PORTFOLIO } from '../data/mockData';
import { formatCurrency } from '../utils/currency';
import { suggestTagsAndModules } from '../utils/templateExtras';

interface VendorDashboardProps {
  isOpen: boolean;
  onClose: () => void;
  selectedCurrency: CurrencyCode;
  partnerApplication?: PartnerOnboardingApplication | null;
  submittedProducts?: VendorSubmittedProduct[];
  onOpenPartnerOnboarding?: () => void;
  onNewProductSubmitted?: (newProduct: VendorSubmittedProduct) => void;
  vendorLiveStatus?: 'online' | 'away';
  onToggleLiveStatus?: () => void;
  expertInquiries?: ExpertInquiry[];
  onMarkInquiryReplied?: (id: string) => void;
}

const DEFAULT_VENDOR_PRODUCTS: VendorSubmittedProduct[] = [
  {
    id: 'vp-01',
    title: 'AuraMart Supermarket & Grocery Hub',
    category: 'ecommerce-templates',
    industry: 'Retail & Supermarket',
    sales: 3820,
    revenueUSD: 187180,
    priceUSD: 49,
    status: 'Published',
    rating: 4.95,
    version: '3.4.0',
  },
  {
    id: 'vp-02',
    title: 'SavoryBistro Restaurant & Online Ordering',
    category: 'booking-templates',
    industry: 'Restaurant & Food',
    sales: 4210,
    revenueUSD: 164190,
    priceUSD: 39,
    status: 'Published',
    rating: 4.92,
    version: '3.1.2',
  },
  {
    id: 'vp-03',
    title: 'Karisma Modern Barber & Grooming PMS',
    category: 'booking-templates',
    industry: 'Beauty & Spa',
    sales: 42,
    revenueUSD: 1218,
    priceUSD: 29,
    status: 'Pending Review',
    rating: 5.0,
    version: '1.0.0',
  },
];

const MSME_MODULE_OPTIONS = [
  'MsmeBooks POS',
  'MsmeBooks Inventory',
  'MsmeBooks Accounting',
  'MsmeBooks Invoicing',
  'MsmeBooks Booking',
  'MsmeBooks CRM',
];

export const VendorDashboard: React.FC<VendorDashboardProps> = ({
  isOpen,
  onClose,
  selectedCurrency,
  partnerApplication = null,
  submittedProducts = [],
  onOpenPartnerOnboarding,
  onNewProductSubmitted,
  vendorLiveStatus = 'online',
  onToggleLiveStatus,
  expertInquiries = [],
  onMarkInquiryReplied,
}) => {
  const [activeTab, setActiveTab] = useState<
    'overview' | 'products' | 'submit' | 'inquiries' | 'payouts'
  >('overview');
  const [vendorData, setVendorData] = useState<VendorProfile>(VENDOR_PORTFOLIO);

  // Submit Product Form State
  const [productName, setProductName] = useState<string>('');
  const [tagline, setTagline] = useState<string>('');
  const [category, setCategory] = useState<MarketplaceCategory>('ecommerce-templates');
  const [industry, setIndustry] = useState<Industry>('Retail & Supermarket');
  const [priceUSD, setPriceUSD] = useState<number>(49);
  const [isFree, setIsFree] = useState<boolean>(false);
  const [demoUrl, setDemoUrl] = useState<string>('https://demo.mytheme.africa');
  const [compatibleModules, setCompatibleModules] = useState<string[]>([
    'MsmeBooks POS',
    'MsmeBooks Inventory',
  ]);
  const [selectedTags, setSelectedTags] = useState<string[]>(['Mobile-First', 'POS-Ready']);
  const [aiRationale, setAiRationale] = useState<string>('');
  const [packageFileName, setPackageFileName] = useState<string>('');
  const [submitSuccess, setSubmitSuccess] = useState<boolean>(false);

  // Payout Request State
  const [payoutAmount, setPayoutAmount] = useState<number>(vendorData.balanceUSD);
  const [payoutRequested, setPayoutRequested] = useState<boolean>(false);

  useEffect(() => {
    if (partnerApplication) {
      setVendorData((prev) => ({
        ...prev,
        businessName: partnerApplication.businessName,
        contactName: partnerApplication.contactName,
        email: partnerApplication.email,
        country: partnerApplication.country,
        region: partnerApplication.region,
        payoutMethod: partnerApplication.payoutMethod,
        payoutDetails: partnerApplication.payoutDetails,
      }));
    }
  }, [partnerApplication]);

  if (!isOpen) return null;

  const allVendorProducts = [...submittedProducts, ...DEFAULT_VENDOR_PRODUCTS];
  const unreadInquiriesCount = expertInquiries.filter((inq) => inq.status !== 'replied').length;
  const urgentInquiriesCount = expertInquiries.filter(
    (inq) => inq.status !== 'replied' && inq.isUrgent
  ).length;

  const toggleModule = (mod: string) => {
    setCompatibleModules((prev) =>
      prev.includes(mod) ? prev.filter((item) => item !== mod) : [...prev, mod]
    );
  };

  const toggleTagChip = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((item) => item !== tag) : [...prev, tag]
    );
  };

  const handleRunAiSuggester = () => {
    const result = suggestTagsAndModules(productName, tagline, industry);
    setSelectedTags(result.suggestedTags);
    setCompatibleModules((prev) =>
      Array.from(
        new Set([
          ...prev,
          ...result.suggestedModules.filter((m) => MSME_MODULE_OPTIONS.includes(m)),
        ])
      )
    );
    setAiRationale(result.rationale);
  };

  const handleSubmitNewProduct = (e: React.FormEvent) => {
    e.preventDefault();
    const created: VendorSubmittedProduct = {
      id: `vp-sub-${Date.now()}`,
      title: productName.trim(),
      tagline: tagline.trim(),
      category,
      industry,
      sales: 0,
      revenueUSD: 0,
      priceUSD: isFree ? 0 : priceUSD,
      isFree,
      status: 'Pending Review',
      rating: 5.0,
      version: '1.0.0',
      submittedAt: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: '2-digit',
        year: 'numeric',
      }),
    };

    onNewProductSubmitted?.(created);
    setSubmitSuccess(true);
    setProductName('');
    setTagline('');
    setPackageFileName('');

    window.setTimeout(() => {
      setSubmitSuccess(false);
      setActiveTab('products');
    }, 1500);
  };

  const handleRequestPayout = () => {
    setPayoutRequested(true);
    window.setTimeout(() => {
      setPayoutRequested(false);
      setVendorData((prev) => ({
        ...prev,
        balanceUSD: Math.max(0, prev.balanceUSD - payoutAmount),
      }));
    }, 1500);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 animate-fade-in">
      <div className="bg-white dark:bg-[#0F172A] rounded-3xl shadow-2xl max-w-5xl w-full max-h-[92vh] flex flex-col overflow-hidden border border-slate-200 dark:border-slate-800">
        {/* Top Header */}
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#0F52BA] to-[#84CC16] flex items-center justify-center shrink-0">
              <Store className="w-5 h-5 text-white" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="font-extrabold text-base text-white truncate">
                  {vendorData.businessName} • Vendor Portal
                </h3>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-[#84CC16] text-[#0A3D91] shrink-0">
                  {partnerApplication ? `Partner ${partnerApplication.applicationId}` : 'Verified Developer'}
                </span>
              </div>
              <p className="text-xs text-slate-400 truncate">
                Partner Tier: Elite Author • 75% Vendor Payout Rate (25% MsmeBooks Commission)
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {onToggleLiveStatus && (
              <button
                type="button"
                onClick={onToggleLiveStatus}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-extrabold transition-colors cursor-pointer ${
                  vendorLiveStatus === 'online'
                    ? 'bg-emerald-950/90 border-emerald-400/70 text-emerald-200 hover:bg-emerald-900'
                    : 'bg-amber-950/90 border-amber-400/70 text-amber-200 hover:bg-amber-900'
                }`}
                title="Toggle global vendor live availability across cards, modals, and support widget"
              >
                <span
                  className={`w-2 h-2 rounded-full ${
                    vendorLiveStatus === 'online' ? 'bg-emerald-400' : 'bg-amber-400'
                  }`}
                />
                <Radio className="w-3.5 h-3.5" />
                <span>{vendorLiveStatus === 'online' ? 'Live Status: Online' : 'Live Status: Away'}</span>
              </button>
            )}

            {onOpenPartnerOnboarding && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenPartnerOnboarding();
                }}
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#84CC16] hover:bg-lime-400 text-[#0A3D91] text-xs font-black transition-colors cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{partnerApplication ? 'Partner Application' : 'Partner Onboarding Form'}</span>
              </button>
            )}

            <button
              onClick={onClose}
              aria-label="Close Vendor Portal"
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="px-6 bg-slate-50 dark:bg-[#0B1120] border-b border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs font-bold text-slate-600 dark:text-slate-400 shrink-0 overflow-x-auto">
          <div className="flex items-center gap-6">
            <button
              onClick={() => setActiveTab('overview')}
              className={`py-3 border-b-2 transition-all whitespace-nowrap cursor-pointer ${
                activeTab === 'overview'
                  ? 'text-[#0F52BA] dark:text-[#84CC16] border-[#0F52BA] dark:border-[#84CC16]'
                  : 'border-transparent hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Sales Overview
            </button>
            <button
              onClick={() => setActiveTab('products')}
              className={`py-3 border-b-2 transition-all whitespace-nowrap cursor-pointer ${
                activeTab === 'products'
                  ? 'text-[#0F52BA] dark:text-[#84CC16] border-[#0F52BA] dark:border-[#84CC16]'
                  : 'border-transparent hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              My Templates ({allVendorProducts.length})
            </button>
            <button
              onClick={() => setActiveTab('submit')}
              className={`py-3 border-b-2 transition-all flex items-center gap-1 whitespace-nowrap cursor-pointer ${
                activeTab === 'submit'
                  ? 'text-[#0F52BA] dark:text-[#84CC16] border-[#0F52BA] dark:border-[#84CC16]'
                  : 'border-transparent hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Submit New Template</span>
            </button>
            <button
              onClick={() => setActiveTab('inquiries')}
              className={`py-3 border-b-2 transition-all flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                activeTab === 'inquiries'
                  ? 'text-[#0F52BA] dark:text-[#84CC16] border-[#0F52BA] dark:border-[#84CC16]'
                  : 'border-transparent hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Inbox className="w-3.5 h-3.5" />
              <span>Expert Inquiries</span>
              {unreadInquiriesCount > 0 && (
                <span
                  className={`px-1.5 py-0.5 rounded-full text-[10px] font-black leading-none ${
                    urgentInquiriesCount > 0
                      ? 'bg-red-600 text-white'
                      : 'bg-[#0F52BA] text-white'
                  }`}
                >
                  {unreadInquiriesCount}
                </span>
              )}
            </button>
            <button
              onClick={() => setActiveTab('payouts')}
              className={`py-3 border-b-2 transition-all whitespace-nowrap cursor-pointer ${
                activeTab === 'payouts'
                  ? 'text-[#0F52BA] dark:text-[#84CC16] border-[#0F52BA] dark:border-[#84CC16]'
                  : 'border-transparent hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Earnings &amp; Payouts
            </button>
          </div>

          <div className="hidden md:flex items-center gap-2 text-xs shrink-0 pl-4">
            <span className="text-slate-500 dark:text-slate-400 font-normal">Available Balance:</span>
            <span className="font-black text-emerald-700 dark:text-[#84CC16] font-mono text-sm tabular-nums">
              {formatCurrency(vendorData.balanceUSD, selectedCurrency)}
            </span>
          </div>
        </div>

        {/* Tab Content Body */}
        <div className="flex-1 overflow-y-auto p-6">
          {/* TAB 1: OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {onOpenPartnerOnboarding && (
                <div className="p-4 rounded-2xl bg-gradient-to-r from-blue-50 via-white to-lime-50/70 dark:from-blue-950/50 dark:via-slate-900 dark:to-lime-950/20 border border-blue-200 dark:border-blue-800/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h4 className="text-xs font-extrabold text-[#0A3D91] dark:text-[#84CC16] uppercase tracking-wider">
                      {partnerApplication
                        ? `Partner Application Active (${partnerApplication.applicationId})`
                        : 'New Studio or Developer Onboarding'}
                    </h4>
                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                      {partnerApplication
                        ? `Registered studio profile for ${partnerApplication.businessName}. Edit payout compliance or review your submission.`
                        : 'Apply as a new partner studio, configure your bank or M-Pesa payouts, and submit your first template.'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenPartnerOnboarding();
                    }}
                    className="px-4 py-2 rounded-xl bg-[#84CC16] hover:bg-lime-400 text-[#0A3D91] text-xs font-black shrink-0 cursor-pointer"
                  >
                    {partnerApplication ? 'View / Edit Onboarding' : 'Start Partner Onboarding'}
                  </button>
                </div>
              )}

              {/* Metric Cards Row */}
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                <div className="p-4 bg-blue-50/60 dark:bg-blue-950/30 rounded-2xl border border-blue-200 dark:border-blue-800/70">
                  <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">
                    Total Marketplace GMV
                  </span>
                  <div className="mt-1 flex items-baseline justify-between">
                    <span className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tabular-nums">
                      {formatCurrency(vendorData.totalEarningsUSD, selectedCurrency)}
                    </span>
                    <TrendingUp className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  </div>
                  <span className="text-[10px] text-emerald-700 dark:text-emerald-400 font-bold block mt-1">
                    +18.4% this month
                  </span>
                </div>

                <div className="p-4 bg-emerald-50/60 dark:bg-emerald-950/30 rounded-2xl border border-emerald-200 dark:border-emerald-800/70">
                  <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">
                    Available for Payout
                  </span>
                  <div className="mt-1 flex items-baseline justify-between">
                    <span className="text-xl sm:text-2xl font-black text-emerald-800 dark:text-[#84CC16] tabular-nums">
                      {formatCurrency(vendorData.balanceUSD, selectedCurrency)}
                    </span>
                    <Wallet className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  </div>
                  <span className="text-[10px] text-slate-500 dark:text-slate-400 block mt-1">
                    Paid on request
                  </span>
                </div>

                <div className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700">
                  <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">
                    Total Template Downloads
                  </span>
                  <div className="mt-1 flex items-baseline justify-between">
                    <span className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tabular-nums">
                      {vendorData.totalSales.toLocaleString()}
                    </span>
                    <Package className="w-4 h-4 text-[#0F52BA] dark:text-sky-400" />
                  </div>
                  <span className="text-[10px] text-slate-500 dark:text-slate-400 block mt-1">
                    Across 12 African nations
                  </span>
                </div>

                <div className="p-4 bg-amber-50/60 dark:bg-amber-950/30 rounded-2xl border border-amber-200 dark:border-amber-800/70">
                  <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">
                    Author Rating
                  </span>
                  <div className="mt-1 flex items-baseline justify-between">
                    <span className="text-xl sm:text-2xl font-black text-amber-900 dark:text-amber-300 tabular-nums">
                      {vendorData.rating} / 5.0
                    </span>
                    <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
                  </div>
                  <span className="text-[10px] text-amber-700 dark:text-amber-400 font-bold block mt-1">
                    Top 2% Author
                  </span>
                </div>
              </div>

              {/* Commission Structure Explainer */}
              <div className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h4 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                    MsmeBooks Ecosystem Commission Model
                  </h4>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                    Vendors receive <strong className="text-slate-900 dark:text-white">75% of gross sales</strong>. The 25% marketplace commission covers payment gateway processing fees, hosting, and automatic live POS sync infrastructure.
                  </p>
                </div>
                <button
                  onClick={() => setActiveTab('payouts')}
                  className="px-4 py-2 bg-[#0F52BA] hover:bg-[#0A3D91] text-white text-xs font-bold rounded-xl shrink-0 cursor-pointer"
                >
                  Request Payout
                </button>
              </div>
            </div>
          )}

          {/* TAB 2: PRODUCTS */}
          {activeTab === 'products' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                    Your Submitted Templates
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Manage releases, view earnings, and submit updates.
                  </p>
                </div>
                <button
                  onClick={() => setActiveTab('submit')}
                  className="px-3.5 py-1.5 bg-[#0F52BA] hover:bg-[#0A3D91] text-white text-xs font-bold rounded-xl flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>New Template</span>
                </button>
              </div>

              <div className="border border-slate-200 dark:border-slate-800 rounded-2xl overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-bold border-b border-slate-200 dark:border-slate-700">
                    <tr>
                      <th className="p-3">Template Name</th>
                      <th className="p-3">Version</th>
                      <th className="p-3">Price</th>
                      <th className="p-3">Total Sales</th>
                      <th className="p-3">Rating</th>
                      <th className="p-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {allVendorProducts.map((p) => (
                      <tr key={p.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                        <td className="p-3 font-bold text-slate-900 dark:text-white">{p.title}</td>
                        <td className="p-3 font-mono text-slate-600 dark:text-slate-300">v{p.version}</td>
                        <td className="p-3 font-black text-slate-900 dark:text-white tabular-nums">
                          {p.isFree || p.priceUSD === 0
                            ? 'Free'
                            : formatCurrency(p.priceUSD, selectedCurrency)}
                        </td>
                        <td className="p-3 font-semibold text-slate-700 dark:text-slate-300 tabular-nums">
                          {p.sales.toLocaleString()}
                        </td>
                        <td className="p-3 text-amber-500 font-bold flex items-center gap-1 tabular-nums">
                          <Star className="w-3.5 h-3.5 fill-amber-500" />
                          <span>{p.rating}</span>
                        </td>
                        <td className="p-3">
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                              p.status === 'Published'
                                ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300'
                                : 'bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300'
                            }`}
                          >
                            {p.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 3: SUBMIT NEW TEMPLATE WIZARD */}
          {activeTab === 'submit' && (
            <form onSubmit={handleSubmitNewProduct} className="max-w-2xl mx-auto space-y-5">
              <div>
                <h4 className="text-base font-extrabold text-slate-900 dark:text-white">
                  Submit Template for Admin Moderation
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  All submitted themes undergo automated code scanning and manual QA review within 24 hours.
                </p>
              </div>

              {submitSuccess && (
                <div className="p-4 bg-emerald-50 dark:bg-emerald-950/40 rounded-2xl border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-800 dark:text-emerald-300 flex items-center gap-2 animate-fade-in">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <span>
                    Template submitted successfully! Our review team will review compatibility with MsmeBooks POS.
                  </span>
                </div>
              )}

              <div className="space-y-3 text-xs">
                <div>
                  <label className="text-slate-800 dark:text-slate-200 font-bold block mb-1">
                    Product Title
                  </label>
                  <input
                    type="text"
                    required
                    value={productName}
                    onChange={(e) => setProductName(e.target.value)}
                    placeholder="e.g. ApexPharmacy Quick Meds Storefront"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-[#0F52BA]"
                  />
                </div>

                <div>
                  <label className="text-slate-800 dark:text-slate-200 font-bold block mb-1">
                    Tagline / Short Pitch
                  </label>
                  <input
                    type="text"
                    required
                    value={tagline}
                    onChange={(e) => setTagline(e.target.value)}
                    placeholder="e.g. High-speed retail storefront with FEFO batch expiry and POS synchronization"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-[#0F52BA]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-slate-800 dark:text-slate-200 font-bold block mb-1">
                      Category
                    </label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value as MarketplaceCategory)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white font-semibold"
                    >
                      <option value="ecommerce-templates">Ecommerce Storefront</option>
                      <option value="booking-templates">Booking &amp; Hospitality</option>
                      <option value="business-templates">Business &amp; VAT Invoicing</option>
                      <option value="website-themes">Website &amp; Corporate</option>
                      <option value="digital-assets">Digital Assets &amp; UI Kit</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-slate-800 dark:text-slate-200 font-bold block mb-1">
                      Target Industry
                    </label>
                    <select
                      value={industry}
                      onChange={(e) => setIndustry(e.target.value as Industry)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white font-semibold"
                    >
                      <option value="Retail & Supermarket">Retail &amp; Supermarket</option>
                      <option value="Fashion & Apparel">Fashion &amp; Apparel</option>
                      <option value="Hotel & Hospitality">Hotel &amp; Hospitality</option>
                      <option value="Restaurant & Food">Restaurant &amp; Food</option>
                      <option value="Electronics & Gadgets">Electronics &amp; Gadgets</option>
                      <option value="Healthcare & Pharmacy">Healthcare &amp; Pharmacy</option>
                      <option value="Real Estate">Real Estate</option>
                      <option value="Logistics & Transportation">Logistics &amp; Transportation</option>
                      <option value="Beauty & Spa">Beauty &amp; Spa</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-slate-800 dark:text-slate-200 font-bold block mb-1">
                      Price (USD)
                    </label>
                    <input
                      type="number"
                      min={0}
                      disabled={isFree}
                      value={isFree ? 0 : priceUSD}
                      onChange={(e) => setPriceUSD(Number(e.target.value))}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white font-bold disabled:opacity-50"
                    />
                  </div>

                  <div className="flex items-center pt-5">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={isFree}
                        onChange={(e) => setIsFree(e.target.checked)}
                        className="rounded text-[#0F52BA]"
                      />
                      <span className="font-bold text-slate-800 dark:text-slate-200">
                        Release as 100% Free Community Asset
                      </span>
                    </label>
                  </div>
                </div>

                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                    <label className="text-slate-800 dark:text-slate-200 font-bold">
                      Compatible MsmeBooks Modules &amp; Discovery Tags
                    </label>
                    <button
                      type="button"
                      onClick={handleRunAiSuggester}
                      className="px-2.5 py-1 rounded-lg bg-gradient-to-r from-violet-600 to-[#0F52BA] hover:opacity-95 text-white text-[11px] font-extrabold inline-flex items-center gap-1 shadow-xs cursor-pointer"
                    >
                      <Wand2 className="w-3 h-3 text-[#84CC16]" />
                      <span>Suggest Tags &amp; Modules (AI)</span>
                    </button>
                  </div>

                  {aiRationale && (
                    <p className="mb-2 px-2.5 py-1.5 rounded-lg bg-violet-50 dark:bg-violet-950/40 border border-violet-200 dark:border-violet-800 text-[11px] text-violet-800 dark:text-violet-300 font-semibold">
                      AI Analyzer: {aiRationale}
                    </p>
                  )}

                  <div className="flex flex-wrap gap-1.5">
                    {MSME_MODULE_OPTIONS.map((mod) => {
                      const active = compatibleModules.includes(mod);
                      return (
                        <button
                          key={mod}
                          type="button"
                          onClick={() => toggleModule(mod)}
                          className={`px-2.5 py-1 rounded-lg border text-[11px] font-bold flex items-center gap-1 transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#0F52BA] text-white border-[#0F52BA]'
                              : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                          }`}
                        >
                          {active && <Check className="w-3 h-3 text-[#84CC16]" />}
                          <span>{mod}</span>
                        </button>
                      );
                    })}
                  </div>

                  {selectedTags.length > 0 && (
                    <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                      <span className="text-[10px] font-bold text-slate-500 uppercase mr-1">
                        Suggested Tags:
                      </span>
                      {selectedTags.map((tg) => (
                        <button
                          key={tg}
                          type="button"
                          onClick={() => toggleTagChip(tg)}
                          className="px-2 py-0.5 rounded-full bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 text-[#0F52BA] dark:text-sky-300 text-[10px] font-bold inline-flex items-center gap-1 cursor-pointer"
                          title="Click to remove tag"
                        >
                          <span>#{tg}</span>
                          <X className="w-2.5 h-2.5" />
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <div>
                  <label className="text-slate-800 dark:text-slate-200 font-bold block mb-1">
                    Live Interactive Demo URL
                  </label>
                  <input
                    type="url"
                    value={demoUrl}
                    onChange={(e) => setDemoUrl(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white font-mono text-[11px]"
                  />
                </div>

                <div>
                  <label className="text-slate-800 dark:text-slate-200 font-bold block mb-1">
                    Upload Installation Package (.ZIP)
                  </label>
                  <label className="block border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-xl p-5 text-center hover:bg-slate-50 dark:hover:bg-slate-800/50 cursor-pointer transition-colors">
                    <Upload className="w-5 h-5 text-slate-400 mx-auto mb-1" />
                    <span className="font-bold text-[#0F52BA] dark:text-[#84CC16]">
                      {packageFileName || 'Upload theme archive (.zip)'}
                    </span>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Must include source code and manifest.json
                    </p>
                    <input
                      type="file"
                      accept=".zip,.tar.gz,.rar"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          setPackageFileName(file.name);
                        }
                      }}
                      className="sr-only"
                    />
                  </label>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3.5 bg-[#0F52BA] hover:bg-[#0A3D91] text-white text-xs font-black rounded-xl shadow-md flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                <Send className="w-4 h-4 text-[#84CC16]" />
                <span>Submit Theme for Review</span>
              </button>
            </form>
          )}

          {/* TAB 4: EXPERT INQUIRIES INBOX */}
          {activeTab === 'inquiries' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <Inbox className="w-4 h-4 text-[#0F52BA] dark:text-[#84CC16]" />
                    <span>Customer Technical Desk Inbox ({expertInquiries.length})</span>
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Questions submitted via &ldquo;Ask the Expert&rdquo; across your marketplace listings.
                  </p>
                </div>
                <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700">
                  Unread: {unreadInquiriesCount}
                </span>
              </div>

              {expertInquiries.length === 0 ? (
                <div className="p-10 text-center bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-200 dark:border-slate-700 text-xs text-slate-500">
                  No customer pre-purchase questions received yet.
                </div>
              ) : (
                <div className="space-y-3">
                  {expertInquiries.map((inq) => {
                    const isReplied = inq.status === 'replied';
                    return (
                    <div
                      key={inq.id}
                      className={`p-4 rounded-2xl border transition-all space-y-2.5 ${
                        inq.isUrgent && !isReplied
                          ? 'bg-red-50/40 dark:bg-red-950/20 border-red-400 dark:border-red-700'
                          : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-xs font-extrabold text-slate-900 dark:text-white">
                              {inq.senderName}
                            </span>
                            <span className="text-[11px] text-slate-500 dark:text-slate-400">
                              ({inq.senderEmail})
                            </span>
                            {inq.isUrgent && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-black uppercase bg-red-50 dark:bg-red-950/60 text-red-700 dark:text-red-300 border border-red-500">
                                <AlertTriangle className="w-3 h-3" />
                                Urgent
                              </span>
                            )}
                            {isReplied ? (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300">
                                <CheckCheck className="w-3 h-3" />
                                Responded
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300">
                                <Clock className="w-3 h-3" />
                                Awaiting Reply · {inq.estimatedWaitTime}
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] font-bold text-[#0F52BA] dark:text-[#84CC16] mt-0.5">
                            Template: {inq.templateTitle}
                          </p>
                        </div>

                        <span className="text-[10px] text-slate-400 font-mono">
                          {inq.createdAt}
                        </span>
                      </div>

                      <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed bg-white dark:bg-slate-900 p-3 rounded-xl border border-slate-200/80 dark:border-slate-700">
                        {inq.question}
                      </p>

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          {inq.attachmentNames.map((att) => (
                            <span
                              key={att}
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-[10px] font-semibold text-slate-600 dark:text-slate-300"
                            >
                              <Paperclip className="w-2.5 h-2.5 text-[#0F52BA]" />
                              <span>{att}</span>
                            </span>
                          ))}
                        </div>

                        {!isReplied && onMarkInquiryReplied && (
                          <button
                            type="button"
                            onClick={() => onMarkInquiryReplied(inq.id)}
                            className="px-3 py-1.5 rounded-xl bg-[#0F52BA] hover:bg-[#0A3D91] text-white text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Check className="w-3.5 h-3.5 text-[#84CC16]" />
                            <span>Mark Responded</span>
                          </button>
                        )}
                      </div>
                    </div>
                  );
                  })}
                </div>
              )}
            </div>
          )}

          {/* TAB 5: EARNINGS & REGIONAL PAYOUTS */}
          {activeTab === 'payouts' && (
            <div className="max-w-2xl mx-auto space-y-6">
              <div>
                <h4 className="text-base font-extrabold text-slate-900 dark:text-white">
                  Regional Vendor Payouts
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Withdraw your accrued sales earnings to local bank accounts, Safaricom M-Pesa, or PayPal.
                </p>
              </div>

              {payoutRequested && (
                <div className="p-4 bg-emerald-50 dark:bg-emerald-950/40 rounded-2xl border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-800 dark:text-emerald-300 flex items-center gap-2 animate-fade-in">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <span>
                    Payout request for {formatCurrency(payoutAmount, selectedCurrency)} submitted! Processing via automated NIBSS / M-Pesa batch.
                  </span>
                </div>
              )}

              <div className="p-5 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-4">
                <div className="flex justify-between items-baseline">
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    Available Balance:
                  </span>
                  <span className="text-2xl font-black text-slate-900 dark:text-white tabular-nums">
                    {formatCurrency(vendorData.balanceUSD, selectedCurrency)}
                  </span>
                </div>

                <div className="space-y-3 pt-2 border-t border-slate-200 dark:border-slate-700 text-xs">
                  <div>
                    <label className="text-slate-800 dark:text-slate-200 font-bold block mb-1">
                      Payout Method
                    </label>
                    <select
                      value={vendorData.payoutMethod}
                      onChange={(e) =>
                        setVendorData({
                          ...vendorData,
                          payoutMethod: e.target.value as 'bank_transfer' | 'mobile_money' | 'paypal',
                        })
                      }
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white font-semibold"
                    >
                      <option value="bank_transfer">
                        Direct Bank Transfer (Nigeria / South Africa / Kenya)
                      </option>
                      <option value="mobile_money">Safaricom M-Pesa / MTN MoMo</option>
                      <option value="paypal">PayPal Global Payout</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-slate-800 dark:text-slate-200 font-bold block mb-1">
                      Bank / Phone Account Details
                    </label>
                    <input
                      type="text"
                      value={vendorData.payoutDetails}
                      onChange={(e) =>
                        setVendorData({ ...vendorData, payoutDetails: e.target.value })
                      }
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white font-mono text-xs"
                    />
                  </div>

                  <div>
                    <label className="text-slate-800 dark:text-slate-200 font-bold block mb-1">
                      Withdrawal Amount (USD)
                    </label>
                    <input
                      type="number"
                      max={vendorData.balanceUSD}
                      value={payoutAmount}
                      onChange={(e) => setPayoutAmount(Number(e.target.value))}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white font-bold"
                    />
                  </div>
                </div>

                <button
                  onClick={handleRequestPayout}
                  disabled={vendorData.balanceUSD <= 0}
                  className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-black rounded-xl shadow-md flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                >
                  <DollarSign className="w-4 h-4 text-[#84CC16]" />
                  <span>Request Payout ({formatCurrency(payoutAmount, selectedCurrency)})</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
