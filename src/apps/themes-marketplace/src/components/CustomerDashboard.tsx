import React, { useState, useMemo } from 'react';
import {
  X,
  User,
  Package,
  Download,
  Key,
  FileText,
  Building2,
  Check,
  Copy,
  Printer,
  Zap,
  Heart,
  Trash2,
  ShoppingCart,
  Share2,
  Link,
  Mail,
  MessageCircle,
  Bell,
  BellRing,
  TrendingDown,
  ArrowUpDown,
  FileDown,
  Star,
  ListChecks,
  ChevronDown,
  ChevronUp,
  Lightbulb,
  CheckCircle2,
} from 'lucide-react';
import {
  PurchasedProduct,
  CurrencyCode,
  TemplateItem,
  PriceAlert,
  LanguageCode,
} from '../types/marketplace';
import { CONNECTED_WORKSPACES, TEMPLATES_DATA } from '../data/mockData';
import { formatCurrency } from '../utils/currency';
import { getTranslations } from '../i18n/translations';
import { downloadPurchaseInvoicePdf } from '../utils/invoicePdf';
import { getTemplateUsageTips } from '../utils/templateExtras';

const WALKTHROUGH_STEPS = [
  { id: 'connect-workspace', label: 'Connect Bank & MsmeBooks Workspace' },
  { id: 'configure-pos-tax', label: 'Configure POS, VAT & Regional Tax Rules' },
  { id: 'import-inventory', label: 'Import Initial Inventory & Publish Store' },
];

type PurchaseSortOption = 'recent' | 'vendor' | 'most-used';

interface CustomerDashboardProps {
  isOpen: boolean;
  onClose: () => void;
  purchases: PurchasedProduct[];
  selectedCurrency: CurrencyCode;
  language?: LanguageCode;
  onInstallTemplate: (templateId: string) => void;
  onOpenCustomizer: (templateId: string) => void;
  wishlistTemplateIds: string[];
  onToggleWishlist: (template: TemplateItem) => void;
  onAddToCart?: (template: TemplateItem) => void;
  onViewDetails?: (template: TemplateItem) => void;
  initialTab?: 'purchases' | 'licenses' | 'invoices' | 'workspaces' | 'wishlist';
  templates?: TemplateItem[];
  priceDropNotifyMap?: Record<string, boolean>;
  onTogglePriceDropNotify?: (templateId: string) => void;
  onSimulatePriceDrop?: (templateId?: string) => void;
  priceAlerts?: PriceAlert[];
  onOpenPriceAlert?: (template: TemplateItem) => void;
  reviewedTemplateIds?: string[];
  onOpenLeaveReview?: (templateId: string) => void;
}

export const CustomerDashboard: React.FC<CustomerDashboardProps> = ({
  isOpen,
  onClose,
  purchases,
  selectedCurrency,
  language = 'en',
  onInstallTemplate,
  onOpenCustomizer,
  wishlistTemplateIds,
  onToggleWishlist,
  onAddToCart,
  onViewDetails,
  initialTab = 'purchases',
  templates = TEMPLATES_DATA,
  priceDropNotifyMap = {},
  onTogglePriceDropNotify,
  onSimulatePriceDrop,
  priceAlerts = [],
  onOpenPriceAlert,
  reviewedTemplateIds = [],
  onOpenLeaveReview,
}) => {
  const [activeTab, setActiveTab] = useState<
    'purchases' | 'licenses' | 'invoices' | 'workspaces' | 'wishlist'
  >(initialTab);
  const [purchasesSortBy, setPurchasesSortBy] = useState<PurchaseSortOption>('recent');
  const [selectedInvoice, setSelectedInvoice] = useState<PurchasedProduct | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [expandedWalkthroughId, setExpandedWalkthroughId] = useState<string | null>(null);
  const [walkthroughProgress, setWalkthroughProgress] = useState<
    Record<string, Record<string, boolean>>
  >(() => {
    try {
      const saved = localStorage.getItem('msmebooks_setup_walkthrough');
      if (saved) return JSON.parse(saved);
    } catch {
      // storage fallback
    }
    return {};
  });

  // Share Wishlist State
  const [isShareModalOpen, setIsShareModalOpen] = useState<boolean>(false);
  const [copiedLink, setCopiedLink] = useState<boolean>(false);
  const [copiedSummary, setCopiedSummary] = useState<boolean>(false);

  const toggleWalkthroughStep = (purchaseId: string, stepId: string) => {
    setWalkthroughProgress((prev) => {
      const currentItem = prev[purchaseId] || {};
      const updated = {
        ...prev,
        [purchaseId]: {
          ...currentItem,
          [stepId]: !currentItem[stepId],
        },
      };
      try {
        localStorage.setItem('msmebooks_setup_walkthrough', JSON.stringify(updated));
      } catch {
        // storage fallback
      }
      return updated;
    });
  };

  React.useEffect(() => {
    if (isOpen) {
      setActiveTab(initialTab);
    }
  }, [isOpen, initialTab]);

  const sortedPurchases = useMemo(() => {
    const getVendorName = (templateId: string) =>
      templates.find((tpl) => tpl.id === templateId)?.vendor.name || 'MsmeBooks Partner';

    const copy = [...purchases];
    if (purchasesSortBy === 'vendor') {
      return copy.sort((a, b) =>
        getVendorName(a.templateId).localeCompare(getVendorName(b.templateId))
      );
    }
    if (purchasesSortBy === 'most-used') {
      return copy.sort((a, b) => (b.downloadCount || 0) - (a.downloadCount || 0));
    }
    // 'recent': keep newest items first, breaking ties by parsed date
    return copy.sort((a, b) => {
      const timeA = Date.parse(a.purchaseDate) || 0;
      const timeB = Date.parse(b.purchaseDate) || 0;
      return timeB - timeA;
    });
  }, [purchases, purchasesSortBy, templates]);

  if (!isOpen) return null;

  const t = getTranslations(language);
  const originUrl =
    typeof window !== 'undefined' ? window.location.origin : 'https://marketplace.msmebooks.africa';
  const shareableWishlistUrl = `${originUrl}/?wishlist=${wishlistTemplateIds.join(',')}`;
  const wishlistedItems = templates.filter((item) => wishlistTemplateIds.includes(item.id));

  const generateWishlistSummaryText = () => {
    const totalUSD = wishlistedItems.reduce((acc, item) => acc + (item.isFree ? 0 : item.priceUSD), 0);
    return `✨ MsmeBooks Marketplace Wishlist (${wishlistedItems.length} Templates)

${wishlistedItems
  .map(
    (item, idx) => `${idx + 1}. ${item.title}
   • Industry: ${item.industry}
   • Price: ${item.isFree ? 'Free' : formatCurrency(item.priceUSD, selectedCurrency)}
   • Key Modules: ${item.compatibleModules.join(', ')}
   • Direct Link: ${originUrl}/?theme=${item.id}`
  )
  .join('\n\n')}

💰 Estimated Total: ${formatCurrency(totalUSD, selectedCurrency)}
🚀 Discover & install directly on MsmeBooks: ${originUrl}`;
  };

  const handleCopyShareLink = () => {
    navigator.clipboard.writeText(shareableWishlistUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const handleCopySummaryText = () => {
    navigator.clipboard.writeText(generateWishlistSummaryText());
    setCopiedSummary(true);
    setTimeout(() => setCopiedSummary(false), 2000);
  };

  const handleNativeShare = async () => {
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({
          title: 'My MsmeBooks Marketplace Wishlist',
          text: generateWishlistSummaryText(),
          url: shareableWishlistUrl,
        });
      } catch {
        // dismissed
      }
    } else {
      handleCopyShareLink();
    }
  };

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(text);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const handleDownloadZip = (item: PurchasedProduct) => {
    const blob = new Blob(
      [`MsmeBooks Theme Source Code - ${item.templateTitle} - License: ${item.licenseKey}`],
      { type: 'text/plain' }
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${item.templateId}-v${item.version}.zip`;
    a.click();
  };

  const getVendorForTemplate = (templateId: string) =>
    templates.find((tpl) => tpl.id === templateId)?.vendor.name || 'MsmeBooks Partner';

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 animate-fade-in">
      <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl max-w-4xl w-full max-h-[90vh] flex flex-col overflow-hidden border border-slate-200 dark:border-slate-800">
        {/* Top Header */}
        <div className="px-6 py-4 bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#0F52BA] text-white flex items-center justify-center font-bold">
              <User className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-extrabold text-base text-slate-900 dark:text-white">
                  {t.dashboard.title}
                </h3>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300">
                  {t.dashboard.verifiedBuyer}
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Logged in as{' '}
                <strong className="text-slate-800 dark:text-slate-200">
                  msmesbooks@gmail.com
                </strong>{' '}
                • Alaba Mega Supermarket Ltd
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Tabs Bar */}
        <div className="px-6 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex items-center gap-5 sm:gap-6 text-xs font-bold text-slate-600 dark:text-slate-400 shrink-0 overflow-x-auto no-scrollbar">
          <button
            onClick={() => setActiveTab('purchases')}
            className={`py-3 border-b-2 transition-all flex items-center gap-1.5 shrink-0 cursor-pointer ${
              activeTab === 'purchases'
                ? 'text-[#0F52BA] dark:text-[#84CC16] border-[#0F52BA] dark:border-[#84CC16]'
                : 'border-transparent hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Package className="w-4 h-4" />
            <span>
              {t.dashboard.tabPurchases} ({purchases.length})
            </span>
          </button>

          <button
            onClick={() => setActiveTab('licenses')}
            className={`py-3 border-b-2 transition-all flex items-center gap-1.5 shrink-0 cursor-pointer ${
              activeTab === 'licenses'
                ? 'text-[#0F52BA] dark:text-[#84CC16] border-[#0F52BA] dark:border-[#84CC16]'
                : 'border-transparent hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Key className="w-4 h-4" />
            <span>
              {t.dashboard.tabLicenses} ({purchases.length})
            </span>
          </button>

          <button
            onClick={() => setActiveTab('invoices')}
            className={`py-3 border-b-2 transition-all flex items-center gap-1.5 shrink-0 cursor-pointer ${
              activeTab === 'invoices'
                ? 'text-[#0F52BA] dark:text-[#84CC16] border-[#0F52BA] dark:border-[#84CC16]'
                : 'border-transparent hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <FileText className="w-4 h-4" />
            <span>{t.dashboard.tabInvoices}</span>
          </button>

          <button
            onClick={() => setActiveTab('workspaces')}
            className={`py-3 border-b-2 transition-all flex items-center gap-1.5 shrink-0 cursor-pointer ${
              activeTab === 'workspaces'
                ? 'text-[#0F52BA] dark:text-[#84CC16] border-[#0F52BA] dark:border-[#84CC16]'
                : 'border-transparent hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Building2 className="w-4 h-4" />
            <span>{t.dashboard.tabWorkspaces} (4)</span>
          </button>

          <button
            onClick={() => setActiveTab('wishlist')}
            className={`py-3 border-b-2 transition-all flex items-center gap-1.5 shrink-0 cursor-pointer ${
              activeTab === 'wishlist'
                ? 'text-rose-600 dark:text-rose-400 border-rose-600 dark:border-rose-400'
                : 'border-transparent hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Heart
              className={`w-4 h-4 ${
                wishlistTemplateIds.length > 0 ? 'text-rose-500 fill-rose-500' : 'text-slate-400'
              }`}
            />
            <span>
              {t.dashboard.tabWishlist} ({wishlistTemplateIds.length})
            </span>
          </button>
        </div>

        {/* Tab Content Body */}
        <div className="flex-1 overflow-y-auto p-6">
          {/* TAB 1: PURCHASES & DOWNLOADS */}
          {activeTab === 'purchases' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                    Your Installed Themes & Purchased Assets
                  </h4>
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    Instant 1-click workspace deployment enabled
                  </span>
                </div>

                {/* Purchases Sorting Dropdown */}
                <div className="flex items-center gap-2 text-xs">
                  <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />
                  <span className="text-slate-500 dark:text-slate-400 font-semibold">
                    {t.dashboard.sortByLabel}
                  </span>
                  <select
                    value={purchasesSortBy}
                    onChange={(e) => setPurchasesSortBy(e.target.value as PurchaseSortOption)}
                    aria-label="Sort purchased templates"
                    className="px-3 py-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 text-xs font-bold rounded-xl border border-slate-200 dark:border-slate-700 focus:outline-hidden cursor-pointer"
                  >
                    <option value="recent">{t.dashboard.sortRecentlyAdded}</option>
                    <option value="vendor">{t.dashboard.sortVendorName}</option>
                    <option value="most-used">{t.dashboard.sortMostUsed}</option>
                  </select>
                </div>
              </div>

              <div className="space-y-3">
                {sortedPurchases.map((item) => {
                  const vendorName = getVendorForTemplate(item.templateId);
                  const matchedTpl = templates.find((tpl) => tpl.id === item.templateId);
                  const usageTips = matchedTpl ? getTemplateUsageTips(matchedTpl) : [];
                  const itemSteps = walkthroughProgress[item.id] || {};
                  const completedStepsCount = WALKTHROUGH_STEPS.filter(
                    (st) => itemSteps[st.id]
                  ).length;
                  const isWalkthroughExpanded = expandedWalkthroughId === item.id;

                  return (
                    <div
                      key={item.id}
                      className="p-4 bg-slate-50 dark:bg-slate-800/70 rounded-2xl border border-slate-200 dark:border-slate-700 hover:border-blue-300 dark:hover:border-blue-500/70 transition-all space-y-3"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="flex items-start gap-3.5">
                          <img
                            src={item.thumbnail}
                            alt={item.templateTitle}
                            className="w-16 h-16 rounded-xl object-cover border border-slate-200 dark:border-slate-700 shrink-0"
                          />
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <h5 className="text-sm font-bold text-slate-900 dark:text-white">
                                {item.templateTitle}
                              </h5>
                              {item.amountPaid === 0 ? (
                                <span className="text-[10px] font-bold px-2 py-0.2 rounded bg-lime-200 dark:bg-lime-950 text-lime-900 dark:text-[#84CC16] uppercase">
                                  Official Free
                                </span>
                              ) : (
                                <span className="text-[10px] font-bold px-2 py-0.2 rounded bg-blue-100 dark:bg-blue-950 text-[#0F52BA] dark:text-sky-300 uppercase">
                                  Premium
                                </span>
                              )}
                            </div>

                            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                              Vendor:{' '}
                              <strong className="text-slate-700 dark:text-slate-200">
                                {vendorName}
                              </strong>{' '}
                              • Order:{' '}
                              <strong className="font-mono text-slate-700 dark:text-slate-200">
                                {item.orderNumber}
                              </strong>{' '}
                              • {item.purchaseDate}
                            </p>

                            <div className="mt-2 flex flex-wrap items-center gap-3 text-[11px] text-slate-600 dark:text-slate-400">
                              <span className="font-mono font-bold text-[#0F52BA] dark:text-sky-400">
                                License: {item.licenseKey}
                              </span>
                              <span>•</span>
                              <span>
                                Usage / Downloads:{' '}
                                <strong className="text-slate-800 dark:text-slate-200">
                                  {item.downloadCount}
                                </strong>{' '}
                                / {item.maxDownloads}
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Actions */}
                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          {onOpenLeaveReview && (
                            <button
                              type="button"
                              onClick={() => onOpenLeaveReview(item.templateId)}
                              className={`px-3 py-2 text-xs font-bold rounded-xl border flex items-center gap-1.5 transition-colors cursor-pointer ${
                                reviewedTemplateIds.includes(item.templateId)
                                  ? 'bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 border-amber-300 dark:border-amber-700'
                                  : 'bg-white dark:bg-slate-900 hover:bg-amber-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 border-slate-300 dark:border-slate-700'
                              }`}
                              title={
                                reviewedTemplateIds.includes(item.templateId)
                                  ? 'Edit your submitted review'
                                  : 'Rate & review this purchased template'
                              }
                            >
                              <Star
                                className={`w-3.5 h-3.5 ${
                                  reviewedTemplateIds.includes(item.templateId)
                                    ? 'text-amber-500 fill-amber-400'
                                    : 'text-amber-500'
                                }`}
                              />
                              <span>
                                {reviewedTemplateIds.includes(item.templateId)
                                  ? 'Edit Review'
                                  : 'Leave a Review'}
                              </span>
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() => downloadPurchaseInvoicePdf(item, selectedCurrency)}
                            className="px-3 py-2 bg-white dark:bg-slate-900 hover:bg-blue-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 text-xs font-bold rounded-xl border border-slate-300 dark:border-slate-700 flex items-center gap-1.5 transition-colors cursor-pointer"
                            title="Download official VAT PDF Invoice"
                          >
                            <FileDown className="w-3.5 h-3.5 text-[#0F52BA] dark:text-[#84CC16]" />
                            <span>Download Invoice</span>
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              setExpandedWalkthroughId(isWalkthroughExpanded ? null : item.id)
                            }
                            className={`px-3 py-2 text-xs font-bold rounded-xl border flex items-center gap-1.5 transition-colors cursor-pointer ${
                              isWalkthroughExpanded
                                ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300 border-emerald-300 dark:border-emerald-700'
                                : 'bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 border-slate-300 dark:border-slate-700'
                            }`}
                            title="Open 1-Click Setup Walkthrough checklist"
                          >
                            <ListChecks className="w-3.5 h-3.5 text-emerald-600 dark:text-[#84CC16]" />
                            <span>
                              1-Click Setup Walkthrough ({completedStepsCount}/
                              {WALKTHROUGH_STEPS.length})
                            </span>
                            {isWalkthroughExpanded ? (
                              <ChevronUp className="w-3.5 h-3.5" />
                            ) : (
                              <ChevronDown className="w-3.5 h-3.5" />
                            )}
                          </button>

                          <button
                            onClick={() => handleDownloadZip(item)}
                            className="px-3 py-2 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 text-xs font-bold rounded-xl border border-slate-300 dark:border-slate-700 flex items-center gap-1.5 transition-colors cursor-pointer"
                            title="Download ZIP"
                          >
                            <Download className="w-3.5 h-3.5 text-[#0F52BA] dark:text-[#84CC16]" />
                            <span>Download .ZIP</span>
                          </button>

                          <button
                            onClick={() => onInstallTemplate(item.templateId)}
                            className="px-3.5 py-2 bg-[#0F52BA] hover:bg-[#0A3D91] text-white text-xs font-bold rounded-xl shadow-xs flex items-center gap-1.5 transition-all cursor-pointer"
                          >
                            <Zap className="w-3.5 h-3.5 text-[#84CC16]" />
                            <span>Deploy to Workspace</span>
                          </button>
                        </div>
                      </div>

                      {isWalkthroughExpanded && (
                        <div className="pt-3 border-t border-slate-200 dark:border-slate-700 grid grid-cols-1 lg:grid-cols-2 gap-4">
                          <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 space-y-2.5">
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5">
                                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-[#84CC16]" />
                                Guided Rollout Checklist
                              </span>
                              <span className="text-[11px] font-bold text-[#0F52BA] dark:text-[#84CC16]">
                                {Math.round((completedStepsCount / WALKTHROUGH_STEPS.length) * 100)}%
                                complete
                              </span>
                            </div>

                            <div className="space-y-2">
                              {WALKTHROUGH_STEPS.map((stepItem) => {
                                const done = Boolean(itemSteps[stepItem.id]);
                                return (
                                  <label
                                    key={stepItem.id}
                                    className={`flex items-center gap-2.5 p-2 rounded-lg border text-xs cursor-pointer transition-colors ${
                                      done
                                        ? 'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200'
                                        : 'bg-slate-50 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
                                    }`}
                                  >
                                    <input
                                      type="checkbox"
                                      checked={done}
                                      onChange={() => toggleWalkthroughStep(item.id, stepItem.id)}
                                      className="rounded text-[#0F52BA] cursor-pointer"
                                    />
                                    <span className={done ? 'line-through opacity-80 font-semibold' : 'font-semibold'}>
                                      {stepItem.label}
                                    </span>
                                  </label>
                                );
                              })}
                            </div>
                          </div>

                          {usageTips.length > 0 && (
                            <div className="p-3.5 rounded-xl bg-amber-50/60 dark:bg-amber-950/20 border border-amber-200/80 dark:border-amber-800/60 space-y-2">
                              <span className="text-xs font-extrabold text-amber-900 dark:text-amber-300 flex items-center gap-1.5">
                                <Lightbulb className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                                Vendor Rollout Usage Tips
                              </span>
                              <ul className="space-y-1.5 text-[11px] text-slate-700 dark:text-slate-300 list-disc pl-4">
                                {usageTips.slice(0, 3).map((tipText, idx) => (
                                  <li key={idx} className="leading-relaxed">
                                    {tipText}
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 2: ACTIVE LICENSES */}
          {activeTab === 'licenses' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                    Commercial Software Licenses
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Use these keys to activate MsmeBooks live domains or API extensions.
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                {purchases.map((item) => (
                  <div
                    key={item.id}
                    className="p-4 bg-slate-50 dark:bg-slate-800/70 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-900 dark:text-white">
                        {item.templateTitle}
                      </span>
                      <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-100/70 dark:bg-emerald-950 px-2 py-0.5 rounded">
                        Active & Valid
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        readOnly
                        value={item.licenseKey}
                        className="w-full px-3 py-2 text-xs font-mono font-bold bg-white dark:bg-slate-900 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-sky-400"
                      />
                      <button
                        onClick={() => handleCopy(item.licenseKey)}
                        className="px-3 py-2 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-bold rounded-xl border border-slate-300 dark:border-slate-700 flex items-center gap-1 shrink-0 cursor-pointer"
                      >
                        {copiedKey === item.licenseKey ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-600" />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            <span>Copy</span>
                          </>
                        )}
                      </button>
                    </div>

                    <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 pt-1 border-t border-slate-200/60 dark:border-slate-700">
                      <span>Type: {item.licenseType}</span>
                      <span>Assigned Workspaces: {item.installedWorkspaces.join(', ')}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 3: INVOICES & TAX RECEIPTS (with jsPDF Download) */}
          {activeTab === 'invoices' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                    VAT-Compliant Digital Invoices
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Compliant with FIRS, KRA eTIMS, GRA & SARS tax recording. Download official PDF receipts anytime.
                  </p>
                </div>
              </div>

              <div className="border border-slate-200 dark:border-slate-700 rounded-2xl overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-bold border-b border-slate-200 dark:border-slate-700">
                    <tr>
                      <th className="p-3">Invoice #</th>
                      <th className="p-3">Product Item</th>
                      <th className="p-3">Date</th>
                      <th className="p-3">Payment Gateway</th>
                      <th className="p-3">Amount</th>
                      <th className="p-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {purchases.map((inv) => (
                      <tr
                        key={inv.id}
                        className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
                      >
                        <td className="p-3 font-mono font-bold text-[#0F52BA] dark:text-sky-400">
                          {inv.orderNumber}
                        </td>
                        <td className="p-3 font-semibold text-slate-900 dark:text-white">
                          {inv.templateTitle}
                        </td>
                        <td className="p-3 text-slate-500 dark:text-slate-400">{inv.purchaseDate}</td>
                        <td className="p-3 text-slate-700 dark:text-slate-300 font-medium">
                          {inv.paymentGateway}
                        </td>
                        <td className="p-3 font-bold text-slate-900 dark:text-white">
                          {inv.amountPaid === 0
                            ? 'Free'
                            : formatCurrency(inv.amountPaid, selectedCurrency)}
                        </td>
                        <td className="p-3 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => downloadPurchaseInvoicePdf(inv, selectedCurrency)}
                              className="px-2.5 py-1 bg-[#0F52BA] hover:bg-[#0A3D91] text-white font-bold rounded-lg text-[11px] inline-flex items-center gap-1 shadow-xs transition-colors cursor-pointer"
                              title="Generate & Download Official PDF Invoice"
                            >
                              <FileDown className="w-3.5 h-3.5 text-[#84CC16]" />
                              <span>{t.dashboard.downloadPdf}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setSelectedInvoice(inv)}
                              className="px-2.5 py-1 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-[#0F52BA] dark:text-sky-300 font-bold rounded-lg border border-slate-200 dark:border-slate-700 text-[11px] cursor-pointer"
                            >
                              {t.dashboard.viewReceipt}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 4: CONNECTED WORKSPACES */}
          {activeTab === 'workspaces' && (
            <div className="space-y-4">
              <div>
                <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                  Connected MsmeBooks Tenants
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Your business workspaces registered under this user account.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {CONNECTED_WORKSPACES.map((ws) => (
                  <div
                    key={ws.id}
                    className="p-4 bg-slate-50 dark:bg-slate-800/70 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-extrabold text-sm text-slate-900 dark:text-white">
                        {ws.name}
                      </span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-100 dark:bg-blue-950 text-[#0F52BA] dark:text-sky-300">
                        {ws.subscriptionPlan}
                      </span>
                    </div>

                    <p className="text-xs text-slate-500 dark:text-slate-400">{ws.country}</p>

                    <div className="p-2.5 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 text-xs">
                      <span className="text-[10px] font-bold text-slate-400 uppercase block mb-1">
                        Active Live Theme:
                      </span>
                      <span className="font-bold text-[#0F52BA] dark:text-[#84CC16]">
                        {ws.currentTheme || 'Standard'}
                      </span>
                    </div>

                    <div className="flex gap-2 pt-1">
                      <button
                        onClick={() => onOpenCustomizer(ws.id)}
                        className="flex-1 py-1.5 bg-[#0F52BA] text-white text-xs font-bold rounded-lg hover:bg-[#0A3D91] cursor-pointer"
                      >
                        Launch Customizer
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 5: MY WISHLIST */}
          {activeTab === 'wishlist' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                    <Heart className="w-4 h-4 text-rose-500 fill-rose-500" />
                    <span>My Saved Templates ({wishlistTemplateIds.length})</span>
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Saved themes and business packs ready for one-click installation or purchase.
                  </p>
                </div>
                {wishlistTemplateIds.length > 0 && (
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[11px] font-semibold text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/60 px-2.5 py-1 rounded-full border border-rose-200 dark:border-rose-800">
                      {wishlistTemplateIds.length} Saved Items
                    </span>
                    {onSimulatePriceDrop && wishlistedItems.some((item) => !item.isFree) && (
                      <button
                        type="button"
                        onClick={() => onSimulatePriceDrop()}
                        className="px-3 py-1.5 bg-amber-50 dark:bg-amber-950/60 hover:bg-amber-100 dark:hover:bg-amber-900/60 text-amber-800 dark:text-amber-300 text-xs font-bold rounded-xl border border-amber-200 dark:border-amber-700 flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
                        title="Test a live price drop on a wishlisted item with notifications enabled"
                      >
                        <TrendingDown className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                        <span>Simulate Price Drop</span>
                      </button>
                    )}
                    <button
                      onClick={() => setIsShareModalOpen(true)}
                      className="px-3 py-1.5 bg-rose-50 dark:bg-rose-950/60 hover:bg-rose-100 dark:hover:bg-rose-900/60 text-rose-700 dark:text-rose-300 text-xs font-bold rounded-xl border border-rose-200 dark:border-rose-800 flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs active:scale-95"
                      title="Share your wishlist via link or text summary"
                    >
                      <Share2 className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
                      <span>Share Wishlist</span>
                    </button>
                  </div>
                )}
              </div>

              {wishlistTemplateIds.length === 0 ? (
                <div className="py-16 text-center space-y-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-200 dark:border-slate-700 p-8">
                  <div className="w-16 h-16 rounded-2xl bg-rose-50 dark:bg-rose-950/60 text-rose-500 flex items-center justify-center mx-auto shadow-xs">
                    <Heart className="w-8 h-8 text-rose-400" />
                  </div>
                  <div>
                    <h5 className="font-bold text-slate-900 dark:text-white text-sm">
                      Your Wishlist is Empty
                    </h5>
                    <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto mt-1 leading-relaxed">
                      You haven't saved any templates yet. Browse our marketplace themes and click the heart icon on any card to save it here for later.
                    </p>
                  </div>
                  <button
                    onClick={onClose}
                    className="px-4 py-2 bg-[#0F52BA] hover:bg-[#0A3D91] text-white text-xs font-bold rounded-xl shadow-xs transition-colors cursor-pointer"
                  >
                    Browse Marketplace
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {wishlistedItems.map((item) => {
                    const isNotifyEnabled = Boolean(priceDropNotifyMap[item.id]);
                    const itemAlert = priceAlerts.find((a) => a.templateId === item.id && a.active);

                    return (
                      <div
                        key={item.id}
                        className="p-4 bg-white dark:bg-slate-800/70 rounded-2xl border border-slate-200/90 dark:border-slate-700 hover:border-rose-300 dark:hover:border-rose-500/60 hover:shadow-md transition-all flex flex-col justify-between"
                      >
                        <div>
                          <div className="relative h-36 rounded-xl overflow-hidden bg-slate-100 dark:bg-slate-800 mb-3">
                            <img
                              src={item.thumbnail}
                              alt={item.title}
                              className="w-full h-full object-cover"
                            />
                            <div className="absolute top-2 left-2 flex gap-1">
                              {item.isFree ? (
                                <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase bg-lime-400 text-slate-900">
                                  Free
                                </span>
                              ) : (
                                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-[#0F52BA] text-white">
                                  Premium
                                </span>
                              )}
                              {!item.isFree &&
                                item.originalPriceUSD &&
                                item.originalPriceUSD > item.priceUSD && (
                                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500 text-white">
                                    -
                                    {Math.round(
                                      ((item.originalPriceUSD - item.priceUSD) /
                                        item.originalPriceUSD) *
                                        100
                                    )}
                                    % Off
                                  </span>
                                )}
                            </div>
                            <div className="absolute top-2 right-2 flex items-center gap-1">
                              {onOpenPriceAlert && (
                                <button
                                  type="button"
                                  onClick={() => onOpenPriceAlert(item)}
                                  className={`p-1.5 rounded-lg shadow-xs border transition-colors cursor-pointer ${
                                    itemAlert
                                      ? 'bg-amber-50 dark:bg-amber-950 text-amber-600 dark:text-amber-400 border-amber-300 dark:border-amber-700'
                                      : 'bg-white/95 dark:bg-slate-900/90 text-slate-600 dark:text-slate-300 hover:text-[#0F52BA] border-slate-200 dark:border-slate-700'
                                  }`}
                                  title={
                                    itemAlert
                                      ? `Price Alert active ($${itemAlert.thresholdPriceUSD} USD)`
                                      : 'Set custom price threshold alert'
                                  }
                                >
                                  {itemAlert ? (
                                    <BellRing className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                                  ) : (
                                    <Bell className="w-3.5 h-3.5" />
                                  )}
                                </button>
                              )}
                              <button
                                onClick={() => onToggleWishlist(item)}
                                className="p-1.5 rounded-lg bg-white/95 dark:bg-slate-900/90 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950 shadow-xs border border-rose-200 dark:border-rose-800 transition-colors cursor-pointer"
                                title="Remove from wishlist"
                              >
                                <Trash2 className="w-3.5 h-3.5 text-rose-500" />
                              </button>
                            </div>
                          </div>

                          <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
                            <span className="text-[#0F52BA] dark:text-sky-400 font-bold">
                              {item.industry}
                            </span>
                            <span className="text-slate-400">v{item.version}</span>
                          </div>

                          <h5 className="text-xs font-bold text-slate-900 dark:text-white line-clamp-1">
                            {item.title}
                          </h5>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2 mt-0.5 leading-relaxed">
                            {item.tagline}
                          </p>

                          {/* Notify Me of Price Drops Toggle */}
                          {!item.isFree && onTogglePriceDropNotify && (
                            <div className="mt-3 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-700 flex items-center justify-between gap-2">
                              <div className="flex items-center gap-2 min-w-0">
                                <BellRing
                                  className={`w-3.5 h-3.5 shrink-0 ${
                                    isNotifyEnabled
                                      ? 'text-[#0F52BA] dark:text-[#84CC16]'
                                      : 'text-slate-400'
                                  }`}
                                />
                                <span className="text-[11px] font-semibold text-slate-700 dark:text-slate-200 truncate">
                                  Notify me of price drops
                                </span>
                              </div>

                              <button
                                type="button"
                                role="switch"
                                aria-checked={isNotifyEnabled}
                                aria-label={`Notify me of price drops for ${item.title}`}
                                onClick={() => onTogglePriceDropNotify(item.id)}
                                className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-hidden focus-visible:ring-2 focus-visible:ring-[#0F52BA] ${
                                  isNotifyEnabled
                                    ? 'bg-[#0F52BA] dark:bg-[#84CC16]'
                                    : 'bg-slate-300 dark:bg-slate-600'
                                }`}
                              >
                                <span
                                  className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-sm ring-0 transition duration-200 ease-in-out ${
                                    isNotifyEnabled ? 'translate-x-4' : 'translate-x-0'
                                  }`}
                                />
                              </button>
                            </div>
                          )}

                          {itemAlert && (
                            <div className="mt-1.5 px-2.5 py-1 rounded-lg bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800 text-[10px] font-semibold text-amber-800 dark:text-amber-300 flex items-center justify-between">
                              <span>Target alert: ≤ ${itemAlert.thresholdPriceUSD} USD</span>
                              <span>{itemAlert.email}</span>
                            </div>
                          )}
                        </div>

                        <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-700 flex items-center justify-between">
                          <div>
                            <div className="flex items-baseline gap-1.5">
                              <span className="text-xs font-black text-slate-900 dark:text-white">
                                {formatCurrency(item.priceUSD, selectedCurrency)}
                              </span>
                              {!item.isFree &&
                                item.originalPriceUSD &&
                                item.originalPriceUSD > item.priceUSD && (
                                  <span className="text-[10px] text-slate-400 line-through">
                                    {formatCurrency(item.originalPriceUSD, selectedCurrency)}
                                  </span>
                                )}
                            </div>
                            <span className="text-[10px] text-slate-400 block -mt-0.5">
                              {item.isFree ? 'Community License' : 'Standard Commercial'}
                            </span>
                          </div>

                          <div className="flex items-center gap-1.5">
                            {onViewDetails && (
                              <button
                                onClick={() => {
                                  onClose();
                                  onViewDetails(item);
                                }}
                                className="px-2.5 py-1.5 bg-slate-100 dark:bg-slate-900 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold rounded-lg transition-colors cursor-pointer"
                              >
                                Specs
                              </button>
                            )}

                            {item.isFree ? (
                              <button
                                onClick={() => onInstallTemplate(item.id)}
                                className="px-3 py-1.5 bg-[#0F52BA] hover:bg-[#0A3D91] text-white text-xs font-bold rounded-lg shadow-xs flex items-center gap-1 transition-colors cursor-pointer"
                              >
                                <Zap className="w-3 h-3 text-[#84CC16]" />
                                <span>Install</span>
                              </button>
                            ) : (
                              <button
                                onClick={() => {
                                  if (onAddToCart) onAddToCart(item);
                                }}
                                className="px-3 py-1.5 bg-[#0F52BA] hover:bg-[#0A3D91] text-white text-xs font-bold rounded-lg shadow-xs flex items-center gap-1 transition-colors cursor-pointer"
                              >
                                <ShoppingCart className="w-3 h-3 text-[#84CC16]" />
                                <span>Add to Cart</span>
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>

        {/* PRINTABLE & PDF INVOICE MODAL OVERLAY */}
        {selectedInvoice && (
          <div className="fixed inset-0 z-60 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 max-w-lg w-full space-y-4 shadow-2xl border border-slate-200 dark:border-slate-700">
              <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
                <span className="font-extrabold text-slate-900 dark:text-white text-sm">
                  MsmeBooks Official Tax Receipt
                </span>
                <button
                  onClick={() => setSelectedInvoice(null)}
                  className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="text-xs space-y-2 text-slate-600 dark:text-slate-300 font-mono">
                <p>
                  <strong>Receipt #:</strong> {selectedInvoice.orderNumber}
                </p>
                <p>
                  <strong>Date:</strong> {selectedInvoice.purchaseDate}
                </p>
                <p>
                  <strong>Issued To:</strong> msmesbooks@gmail.com
                </p>
                <p>
                  <strong>Gateway:</strong> {selectedInvoice.paymentGateway}
                </p>
                <p>
                  <strong>Item:</strong> {selectedInvoice.templateTitle}
                </p>
                <p>
                  <strong>License:</strong> {selectedInvoice.licenseKey}
                </p>
                <p className="pt-2 border-t dark:border-slate-800 font-bold text-slate-900 dark:text-white">
                  Total Paid:{' '}
                  {selectedInvoice.amountPaid === 0
                    ? 'FREE'
                    : formatCurrency(selectedInvoice.amountPaid, selectedCurrency)}
                </p>
              </div>

              <div className="pt-2 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => downloadPurchaseInvoicePdf(selectedInvoice, selectedCurrency)}
                  className="flex-1 py-2 px-3 bg-[#0F52BA] hover:bg-[#0A3D91] text-white text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <FileDown className="w-4 h-4 text-[#84CC16]" />
                  <span>{t.dashboard.downloadPdf}</span>
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="flex-1 py-2 px-3 bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Printer className="w-4 h-4" />
                  <span>Print Receipt</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedInvoice(null)}
                  className="px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs font-bold rounded-xl cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}

        {/* SHARE WISHLIST MODAL OVERLAY */}
        {isShareModalOpen && (
          <div className="fixed inset-0 z-60 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 animate-fade-in">
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 max-w-xl w-full space-y-5 shadow-2xl border border-slate-200 dark:border-slate-700 max-h-[90vh] flex flex-col overflow-hidden">
              {/* Header */}
              <div className="flex items-start justify-between pb-4 border-b border-slate-100 dark:border-slate-800 shrink-0">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-rose-50 dark:bg-rose-950 text-rose-600 dark:text-rose-400 flex items-center justify-center border border-rose-100 dark:border-rose-800 shadow-xs">
                    <Share2 className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-extrabold text-slate-900 dark:text-white text-base flex items-center gap-2">
                      Share Wishlist
                      <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800">
                        {wishlistedItems.length} items
                      </span>
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Share your curated MsmeBooks templates with teammates, clients, or partners.
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setIsShareModalOpen(false)}
                  className="p-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-700 dark:hover:text-white transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Scrollable Content */}
              <div className="space-y-5 overflow-y-auto pr-1 flex-1">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                    <Link className="w-3.5 h-3.5 text-[#0F52BA] dark:text-[#84CC16]" />
                    <span>Public Shareable Link</span>
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      readOnly
                      value={shareableWishlistUrl}
                      className="w-full text-xs font-mono bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-700 dark:text-slate-200 focus:outline-hidden select-all"
                    />
                    <button
                      onClick={handleCopyShareLink}
                      className={`px-3.5 py-2 text-xs font-bold rounded-xl transition-all flex items-center gap-1.5 shrink-0 cursor-pointer shadow-xs ${
                        copiedLink
                          ? 'bg-emerald-600 text-white'
                          : 'bg-[#0F52BA] hover:bg-[#0A3D91] text-white'
                      }`}
                    >
                      {copiedLink ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          <span>Copied!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copy Link</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <button
                    onClick={handleNativeShare}
                    className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-slate-300 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors flex items-center justify-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
                  >
                    <Share2 className="w-4 h-4 text-[#0F52BA] dark:text-[#84CC16]" />
                    <span>Device Share</span>
                  </button>

                  <a
                    href={`https://api.whatsapp.com/send?text=${encodeURIComponent(
                      generateWishlistSummaryText()
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2.5 rounded-xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/60 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 text-emerald-800 dark:text-emerald-300 transition-colors flex items-center justify-center gap-2 text-xs font-semibold cursor-pointer"
                  >
                    <MessageCircle className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    <span>WhatsApp</span>
                  </a>

                  <a
                    href={`mailto:?subject=${encodeURIComponent(
                      'My MsmeBooks Marketplace Wishlist'
                    )}&body=${encodeURIComponent(generateWishlistSummaryText())}`}
                    className="p-2.5 rounded-xl border border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950/60 hover:bg-blue-100 dark:hover:bg-blue-900/60 text-blue-800 dark:text-sky-300 transition-colors flex items-center justify-center gap-2 text-xs font-semibold cursor-pointer"
                  >
                    <Mail className="w-4 h-4 text-blue-600 dark:text-sky-400" />
                    <span>Email Wishlist</span>
                  </a>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                      <FileText className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                      <span>Formatted Text Summary</span>
                    </label>
                    <button
                      onClick={handleCopySummaryText}
                      className={`text-xs font-semibold px-2.5 py-1 rounded-lg transition-colors flex items-center gap-1 cursor-pointer ${
                        copiedSummary
                          ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300'
                          : 'bg-indigo-50 dark:bg-indigo-950 hover:bg-indigo-100 text-indigo-700 dark:text-indigo-300'
                      }`}
                    >
                      {copiedSummary ? (
                        <>
                          <Check className="w-3 h-3 text-emerald-600" />
                          <span>Copied Summary</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3 text-indigo-600 dark:text-indigo-400" />
                          <span>Copy Text Summary</span>
                        </>
                      )}
                    </button>
                  </div>
                  <textarea
                    readOnly
                    rows={6}
                    value={generateWishlistSummaryText()}
                    className="w-full text-xs font-mono bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-3 text-slate-700 dark:text-slate-200 focus:outline-hidden leading-relaxed resize-none select-all"
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between shrink-0">
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  Recipients can open and save these templates instantly.
                </span>
                <button
                  onClick={() => setIsShareModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 text-xs font-bold rounded-xl transition-colors cursor-pointer"
                >
                  Done
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
