import React, { useState } from 'react';
import {
  Star,
  Download,
  ShoppingCart,
  Check,
  Zap,
  Eye,
  Tag,
  Heart,
  Bell,
  BellRing,
  ExternalLink,
  Wrench,
  Link2,
  Maximize2,
  Scale,
  Share2,
  MessageCircle,
  CheckCircle2,
  ShieldCheck,
  Smartphone,
  Coins,
  Cloud,
  QrCode,
  BarChart3,
  Layers,
  Sparkles,
  Receipt,
  Users,
  ShoppingBag,
  Calendar,
  Building2,
  Utensils,
  PackageCheck,
  BookOpen,
  CreditCard,
  Award,
  Clock,
  HelpCircle,
  BadgeCheck,
} from 'lucide-react';
import { motion } from 'framer-motion';
import {
  TemplateItem,
  CurrencyCode,
  PriceAlert,
  LanguageCode,
  Industry,
} from '../types/marketplace';
import { formatCurrency } from '../utils/currency';
import { buildWhatsApptemplateUrl } from '../utils/whatsapp';
import { getTranslations } from '../i18n/translations';
import { getTemplateInternalScore, isMsmeBooksStaffPick } from '../utils/staffPick';
import { isFastTrackSupport } from '../utils/vendorMetrics';
import {
  getProModuleCertification,
  isAiRecommendedForBuyer,
  isMobileOptimizedTemplate,
} from '../utils/templateExtras';
import { DashboardHoverPreview } from './DashboardHoverPreview';
import { VerifiedVendorBadge } from './VerifiedVendorBadge';

interface TemplateCardProps {
  template: TemplateItem;
  selectedCurrency: CurrencyCode;
  language?: LanguageCode;
  onViewDetails: (template: TemplateItem) => void;
  onLivePreview: (template: TemplateItem) => void;
  onAddToCart: (template: TemplateItem) => void;
  onQuickBuy?: (template: TemplateItem, includeImplementation?: boolean) => void;
  onInstallDirect: (template: TemplateItem) => void;
  isInCart?: boolean;
  isWishlisted?: boolean;
  onToggleWishlist?: (template: TemplateItem) => void;
  onOpenPriceAlert?: (template: TemplateItem) => void;
  activePriceAlert?: PriceAlert;
  onFilterByVendor?: (vendorName: string) => void;
  onTagClick?: (tag: string) => void;
  allTemplates?: TemplateItem[];
  viewMode?: 'grid' | 'list';
  isCompared?: boolean;
  onToggleCompare?: (template: TemplateItem) => void;
  onQuickCompare?: (template: TemplateItem) => void;
  onAskExpert?: (template: TemplateItem) => void;
  onShareTemplate?: (template: TemplateItem, shareUrl: string) => void;
  isSpotlightVendor?: boolean;
  spotlightRank?: number;
  purchasedIndustries?: Industry[];
  purchasedTemplateIds?: string[];
  vendorLiveStatus?: 'online' | 'away';
}

interface CapabilityBadge {
  id: string;
  label: string;
  tone: 'module' | 'compliance' | 'capability';
  iconKey:
    | 'pos'
    | 'inventory'
    | 'accounting'
    | 'invoicing'
    | 'booking'
    | 'crm'
    | 'ecommerce'
    | 'restaurant'
    | 'hotel'
    | 'mobile'
    | 'currency'
    | 'shield'
    | 'cloud'
    | 'qr'
    | 'analytics'
    | 'layers'
    | 'sparkles'
    | 'receipt'
    | 'verified';
  tooltip: string;
  sourceTag?: string;
}

const MODULE_BADGE_MAP: Record<
  string,
  Pick<CapabilityBadge, 'id' | 'label' | 'iconKey'>
> = {
  'msmebooks pos': { id: 'pos', label: 'POS Sync', iconKey: 'pos' },
  'msmebooks inventory': { id: 'inventory', label: 'Live Inventory', iconKey: 'inventory' },
  'msmebooks accounting': { id: 'accounting', label: 'Ledger Sync', iconKey: 'accounting' },
  'msmebooks invoicing': { id: 'invoicing', label: 'e-Invoicing', iconKey: 'invoicing' },
  'msmebooks booking': { id: 'booking', label: 'Booking Engine', iconKey: 'booking' },
  'msmebooks crm': { id: 'crm', label: 'CRM Ready', iconKey: 'crm' },
  'msmebooks ecommerce': { id: 'ecommerce', label: 'Online Store', iconKey: 'ecommerce' },
  'msmebooks restaurant': { id: 'restaurant', label: 'Kitchen / KDS', iconKey: 'restaurant' },
  'msmebooks hotel/pms': { id: 'hotel', label: 'Hotel PMS', iconKey: 'hotel' },
};

const TAG_BADGE_MAP: Record<
  string,
  Pick<CapabilityBadge, 'id' | 'label' | 'tone' | 'iconKey'>
> = {
  'mobile-first': { id: 'mobile', label: 'Mobile-First', tone: 'capability', iconKey: 'mobile' },
  'pos-ready': { id: 'pos', label: 'POS Ready', tone: 'module', iconKey: 'pos' },
  'e-commerce': { id: 'ecommerce', label: 'Storefront', tone: 'capability', iconKey: 'ecommerce' },
  'multi-currency': { id: 'currency', label: 'Multi-Currency', tone: 'compliance', iconKey: 'currency' },
  'tax-compliant': { id: 'tax', label: 'VAT / Tax Ready', tone: 'compliance', iconKey: 'shield' },
  saas: { id: 'saas', label: 'Cloud SaaS', tone: 'capability', iconKey: 'cloud' },
  booking: { id: 'booking', label: 'Scheduling', tone: 'capability', iconKey: 'booking' },
  'qr-ordering': { id: 'qr', label: 'QR Ordering', tone: 'capability', iconKey: 'qr' },
  lookbook: { id: 'lookbook', label: 'Lookbook UI', tone: 'capability', iconKey: 'sparkles' },
  'warranty-sync': { id: 'warranty', label: 'Warranty Sync', tone: 'compliance', iconKey: 'shield' },
  analytics: { id: 'analytics', label: 'Live Analytics', tone: 'capability', iconKey: 'analytics' },
  figma: { id: 'figma', label: 'Figma Tokens', tone: 'capability', iconKey: 'layers' },
  healthcare: { id: 'healthcare', label: 'Clinic / Rx', tone: 'compliance', iconKey: 'shield' },
  payroll: { id: 'payroll', label: 'Payroll Engine', tone: 'compliance', iconKey: 'receipt' },
  crm: { id: 'crm', label: 'CRM Pipeline', tone: 'module', iconKey: 'crm' },
};

const parseTechnicalCapabilities = (template: TemplateItem): CapabilityBadge[] => {
  const seenIds = new Set<string>();
  const badges: CapabilityBadge[] = [];

  for (const rawModule of template.compatibleModules ?? []) {
    const trimmed = rawModule.trim();
    if (!trimmed) continue;
    const mapped = MODULE_BADGE_MAP[trimmed.toLowerCase()];
    const id = mapped?.id ?? trimmed.toLowerCase().replace(/^msmebooks\s+/, '').replace(/[^a-z0-9]+/g, '-');
    if (seenIds.has(id)) continue;
    seenIds.add(id);

    badges.push({
      id,
      label: mapped?.label ?? trimmed.replace(/^MsmeBooks\s+/i, ''),
      tone: 'module',
      iconKey: mapped?.iconKey ?? 'verified',
      tooltip: `Verified MsmeBooks integration: ${trimmed}`,
    });
  }

  for (const rawTag of template.tags ?? []) {
    const trimmed = rawTag.trim();
    if (!trimmed) continue;
    const mapped = TAG_BADGE_MAP[trimmed.toLowerCase()];
    const id = mapped?.id ?? trimmed.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    if (seenIds.has(id)) {
      const existing = badges.find((badge) => badge.id === id);
      if (existing && !existing.sourceTag) {
        existing.sourceTag = trimmed;
      }
      continue;
    }
    seenIds.add(id);

    badges.push({
      id,
      label: mapped?.label ?? trimmed.replace(/-/g, ' '),
      tone: mapped?.tone ?? 'capability',
      iconKey: mapped?.iconKey ?? 'verified',
      tooltip: `Technical capability: ${trimmed} (click to filter)`,
      sourceTag: trimmed,
    });
  }

  return badges;
};

const renderCapabilityIcon = (iconKey: CapabilityBadge['iconKey']) => {
  const iconClass = 'w-3 h-3 shrink-0';
  switch (iconKey) {
    case 'pos':
      return <CreditCard className={iconClass} />;
    case 'inventory':
      return <PackageCheck className={iconClass} />;
    case 'accounting':
      return <BookOpen className={iconClass} />;
    case 'invoicing':
    case 'receipt':
      return <Receipt className={iconClass} />;
    case 'booking':
      return <Calendar className={iconClass} />;
    case 'crm':
      return <Users className={iconClass} />;
    case 'ecommerce':
      return <ShoppingBag className={iconClass} />;
    case 'restaurant':
      return <Utensils className={iconClass} />;
    case 'hotel':
      return <Building2 className={iconClass} />;
    case 'mobile':
      return <Smartphone className={iconClass} />;
    case 'currency':
      return <Coins className={iconClass} />;
    case 'shield':
      return <ShieldCheck className={iconClass} />;
    case 'cloud':
      return <Cloud className={iconClass} />;
    case 'qr':
      return <QrCode className={iconClass} />;
    case 'analytics':
      return <BarChart3 className={iconClass} />;
    case 'layers':
      return <Layers className={iconClass} />;
    case 'sparkles':
      return <Sparkles className={iconClass} />;
    default:
      return <CheckCircle2 className={iconClass} />;
  }
};

export const TemplateCard: React.FC<TemplateCardProps> = ({
  template,
  selectedCurrency,
  language = 'en',
  onViewDetails,
  onLivePreview,
  onAddToCart,
  onQuickBuy,
  onInstallDirect,
  isInCart = false,
  isWishlisted = false,
  onToggleWishlist,
  onOpenPriceAlert,
  activePriceAlert,
  onFilterByVendor,
  onTagClick,
  allTemplates,
  viewMode = 'grid',
  isCompared = false,
  onToggleCompare,
  onQuickCompare,
  onAskExpert,
  onShareTemplate,
  isSpotlightVendor = false,
  spotlightRank = 1,
  purchasedIndustries = [],
  purchasedTemplateIds = [],
  vendorLiveStatus = 'online',
}) => {
  const isFree = template.isFree;
  const [isThumbnailHovered, setIsThumbnailHovered] = useState(false);
  const [justCopied, setJustCopied] = useState(false);
  const t = getTranslations(language);

  const hasAlert = Boolean(activePriceAlert && activePriceAlert.active);
  const hasImplementationFee =
    typeof template.implementationCostUSD === 'number' && template.implementationCostUSD > 0;
  const internalScore = getTemplateInternalScore(template);
  const staffPick = isMsmeBooksStaffPick(template);
  const whatsAppConsultUrl = buildWhatsApptemplateUrl(template, selectedCurrency);
  const capabilityBadges = parseTechnicalCapabilities(template);
  const aiRecommended = isAiRecommendedForBuyer(
    template,
    purchasedIndustries,
    purchasedTemplateIds
  );
  const mobileOptimized = isMobileOptimizedTemplate(template);
  const proModuleCert = getProModuleCertification(template);
  const fastTrackSupport = isFastTrackSupport(template.vendor);
  const avgResponseTime = template.vendor.averageResponseTime || '1.8 hrs';

  const renderCapabilityBadgesRow = (maxVisible: number) => {
    if (capabilityBadges.length === 0) return null;
    const visibleBadges = capabilityBadges.slice(0, maxVisible);
    const overflowBadges = capabilityBadges.slice(maxVisible);

    return (
      <div
        className="flex flex-wrap items-center gap-1.5"
        aria-label="Verified technical capabilities"
      >
        {visibleBadges.map((badge) => {
          const toneClasses =
            badge.tone === 'module'
              ? 'bg-emerald-50/95 dark:bg-emerald-950/55 text-emerald-800 dark:text-emerald-300 border-emerald-200/80 dark:border-emerald-800/70'
              : badge.tone === 'compliance'
              ? 'bg-blue-50/95 dark:bg-blue-950/55 text-[#0F52BA] dark:text-sky-300 border-blue-200/80 dark:border-blue-800/70'
              : 'bg-slate-100/95 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200/80 dark:border-slate-700';

          const badgeContent = (
            <>
              {renderCapabilityIcon(badge.iconKey)}
              <span>{badge.label}</span>
            </>
          );

          if (badge.sourceTag && onTagClick) {
            return (
              <button
                key={badge.id}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onTagClick(badge.sourceTag!);
                }}
                title={badge.tooltip}
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold tracking-tight border transition-all hover:border-[#0F52BA] dark:hover:border-[#84CC16] cursor-pointer ${toneClasses}`}
              >
                {badgeContent}
              </button>
            );
          }

          return (
            <span
              key={badge.id}
              title={badge.tooltip}
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold tracking-tight border ${toneClasses}`}
            >
              {badgeContent}
            </span>
          );
        })}

        {overflowBadges.length > 0 && (
          <span
            title={`Also validated for: ${overflowBadges.map((item) => item.label).join(', ')}`}
            className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border border-slate-200/80 dark:border-slate-700"
          >
            +{overflowBadges.length}
          </span>
        )}
      </div>
    );
  };

  const buildCleanPublicUrl = (): string => {
    const cleanUrl =
      typeof window !== 'undefined'
        ? new URL(window.location.pathname || '/', window.location.origin)
        : new URL('https://marketplace.msmebooks.com/');
    cleanUrl.searchParams.set('template', template.slug);
    return cleanUrl.toString();
  };

  const handleShareClick = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    const publicUrl = buildCleanPublicUrl();

    let copied = false;
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(publicUrl);
        copied = true;
      } catch {
        copied = false;
      }
    }

    if (!copied && typeof document !== 'undefined') {
      try {
        const textarea = document.createElement('textarea');
        textarea.value = publicUrl;
        textarea.setAttribute('readonly', '');
        textarea.className = 'fixed opacity-0 pointer-events-none';
        document.body.appendChild(textarea);
        textarea.select();
        copied = document.execCommand('copy');
        document.body.removeChild(textarea);
      } catch {
        copied = false;
      }
    }

    setJustCopied(true);
    window.setTimeout(() => setJustCopied(false), 2000);
    onShareTemplate?.(template, publicUrl);
  };

  if (viewMode === 'list') {
    return (
      <div
        className={`bg-white dark:bg-slate-900 rounded-2xl border hover:border-blue-400 dark:hover:border-blue-500/70 hover:shadow-lg transition-all duration-300 p-4 flex flex-col sm:flex-row gap-4 items-stretch group relative ${
          isSpotlightVendor
            ? 'border-[#0F52BA]/45 dark:border-[#84CC16]/45 ring-1 ring-[#0F52BA]/15 dark:ring-[#84CC16]/15'
            : 'border-slate-200/90 dark:border-slate-800'
        }`}
      >
        {/* Thumbnail Area */}
        <div
          className="relative w-full sm:w-64 h-44 sm:h-auto min-h-[164px] rounded-xl bg-slate-100 dark:bg-slate-800 overflow-hidden cursor-pointer shrink-0"
          onClick={() => onViewDetails(template)}
          onMouseEnter={() => setIsThumbnailHovered(true)}
          onMouseLeave={() => setIsThumbnailHovered(false)}
        >
          <img
            src={template.thumbnail}
            alt={template.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
            loading="lazy"
          />

          <DashboardHoverPreview
            template={template}
            selectedCurrency={selectedCurrency}
            isActive={isThumbnailHovered}
          />

          <div className="absolute top-2 left-2 flex flex-wrap gap-1 pointer-events-none z-20">
            {isFree ? (
              <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-lime-400 text-slate-900 shadow-sm">
                {t.card.freeBadge}
              </span>
            ) : (
              <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-[#0F52BA] text-white shadow-sm">
                {t.card.premiumBadge}
              </span>
            )}

            {staffPick && (
              <span
                className="px-2 py-0.5 rounded-full text-[10px] font-black tracking-tight bg-indigo-600/95 text-white border border-indigo-300/60 shadow-sm inline-flex items-center gap-1 pointer-events-auto"
                title={`MsmeBooks Staff Pick · Internal Quality Score: ${internalScore}/100`}
              >
                <Sparkles className="w-3 h-3 text-[#84CC16] shrink-0" />
                <span>MsmeBooks Staff Pick</span>
              </span>
            )}

            {aiRecommended && (
              <span
                className="px-2 py-0.5 rounded-full text-[10px] font-black tracking-tight bg-gradient-to-r from-violet-600 to-indigo-600 text-white border border-violet-300/60 shadow-sm inline-flex items-center gap-1 pointer-events-auto"
                title={`AI-Recommended based on your ${template.industry} workspace history`}
              >
                <Sparkles className="w-3 h-3 text-lime-300 shrink-0" />
                <span>AI-Recommended</span>
              </span>
            )}

            {isSpotlightVendor && (
              <span
                className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-[#0A3D91]/95 text-[#84CC16] border border-[#84CC16]/60 shadow-sm inline-flex items-center gap-1 pointer-events-auto"
                title={`Highlighted in Vendor Spotlight (#${spotlightRank} Top-Rated Author)`}
              >
                <Award className="w-3 h-3 shrink-0" />
                <span>Top Rated</span>
              </span>
            )}
          </div>

          <div className="absolute top-2 right-2 flex items-center gap-1 z-20">
            {(onQuickCompare || onToggleCompare) && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  if (onQuickCompare) {
                    onQuickCompare(template);
                  } else {
                    onToggleCompare?.(template);
                  }
                }}
                className={`p-1.5 rounded-lg backdrop-blur-xs transition-all shadow-xs cursor-pointer flex items-center justify-center ${
                  isCompared
                    ? 'bg-[#0F52BA] text-white border border-[#0F52BA]'
                    : 'bg-white/95 dark:bg-slate-900/90 text-slate-500 dark:text-slate-300 hover:text-[#0F52BA] dark:hover:text-[#84CC16] hover:bg-white border border-slate-200/60 dark:border-slate-700'
                }`}
                title={isCompared ? 'View in Quick Compare Drawer' : 'Quick Compare (opens drawer)'}
                aria-label={isCompared ? 'Comparing template' : 'Quick Compare template'}
              >
                <Scale className={`w-3.5 h-3.5 ${isCompared ? 'text-[#84CC16]' : ''}`} />
              </button>
            )}

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onOpenPriceAlert?.(template);
              }}
              className={`p-1.5 rounded-lg backdrop-blur-xs transition-all shadow-xs cursor-pointer flex items-center justify-center ${
                hasAlert
                  ? 'bg-amber-50 dark:bg-amber-950 text-amber-600 dark:text-amber-400 border border-amber-300 dark:border-amber-700 ring-2 ring-amber-300/40'
                  : 'bg-white/95 dark:bg-slate-900/90 text-slate-500 dark:text-slate-300 hover:text-[#0F52BA] dark:hover:text-[#84CC16] hover:bg-white border border-slate-200/60 dark:border-slate-700'
              }`}
              title={
                hasAlert
                  ? `Price Alert active ($${activePriceAlert?.thresholdPriceUSD} USD)`
                  : 'Set Price Drop Alert'
              }
              aria-label="Set Price Alert"
            >
              {hasAlert ? (
                <BellRing className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
              ) : (
                <Bell className="w-3.5 h-3.5" />
              )}
            </button>

            <motion.button
              type="button"
              onClick={handleShareClick}
              whileTap={{ scale: 0.88 }}
              animate={
                justCopied
                  ? { scale: [1, 1.24, 0.94, 1], rotate: [0, -8, 6, 0] }
                  : { scale: 1, rotate: 0 }
              }
              transition={{ type: 'spring', stiffness: 460, damping: 16 }}
              className={`relative p-1.5 rounded-lg backdrop-blur-xs transition-colors shadow-xs cursor-pointer flex items-center justify-center ${
                justCopied
                  ? 'bg-emerald-50 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 border border-emerald-300 dark:border-emerald-700'
                  : 'bg-white/95 dark:bg-slate-900/90 text-slate-500 dark:text-slate-300 hover:text-[#0F52BA] dark:hover:text-[#84CC16] hover:bg-white border border-slate-200/60 dark:border-slate-700'
              }`}
              title={justCopied ? 'Link copied!' : 'Share clean public template link'}
              aria-label="Share template"
            >
              {justCopied ? (
                <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              ) : (
                <Share2 className="w-3.5 h-3.5" />
              )}
              {justCopied && !onShareTemplate && (
                <span className="absolute -bottom-7 right-0 whitespace-nowrap px-2 py-0.5 rounded-md bg-slate-900 text-white text-[10px] font-bold shadow-md pointer-events-none">
                  Link copied!
                </span>
              )}
            </motion.button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onToggleWishlist?.(template);
              }}
              className={`p-1.5 rounded-lg backdrop-blur-xs transition-all shadow-xs cursor-pointer flex items-center justify-center ${
                isWishlisted
                  ? 'bg-rose-50 dark:bg-rose-950 text-rose-600 dark:text-rose-400 border border-rose-300 dark:border-rose-700'
                  : 'bg-white/95 dark:bg-slate-900/90 text-slate-500 dark:text-slate-300 hover:text-rose-600 hover:bg-white border border-slate-200/60 dark:border-slate-700'
              }`}
              title={isWishlisted ? 'Remove from Wishlist' : 'Save to Wishlist'}
              aria-label={isWishlisted ? 'Remove from Wishlist' : 'Save to Wishlist'}
            >
              <Heart className={`w-3.5 h-3.5 ${isWishlisted ? 'fill-rose-500 text-rose-500' : ''}`} />
            </button>
          </div>

          {/* Hover Tooltip Indicator for Ask Expert */}
          {onAskExpert && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onAskExpert(template);
              }}
              className="absolute bottom-2.5 left-2.5 z-20 opacity-0 group-hover:opacity-100 transition-opacity inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-950/90 hover:bg-[#0F52BA] text-white text-[10px] font-bold border border-white/20 shadow-md cursor-pointer"
              title={`Ask ${template.vendor.name} a technical question`}
            >
              <HelpCircle className="w-3 h-3 text-[#84CC16]" />
              <span>Ask Expert</span>
            </button>
          )}

          {/* Floating Direct WhatsApp Consult Button */}
          <a
            href={whatsAppConsultUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            aria-label={`Direct WhatsApp Consult with ${template.vendor.name}`}
            title={`Direct WhatsApp Consult with ${template.vendor.name}`}
            className="absolute bottom-2.5 right-2.5 z-20 inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-extrabold shadow-lg border border-emerald-400/60 backdrop-blur-xs transition-all hover:scale-[1.02]"
          >
            <MessageCircle className="w-3.5 h-3.5 shrink-0" />
            <span>Direct WhatsApp Consult</span>
          </a>
        </div>

        {/* List Content Body */}
        <div className="flex-1 flex flex-col justify-between min-w-0">
          <div>
            <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
              <span className="text-[#0F52BA] dark:text-sky-400 font-bold">
                {template.industry}
              </span>
              <div className="flex items-center gap-3">
                <span className="flex items-center gap-1 text-slate-700 dark:text-slate-200 font-bold">
                  <Star className="w-3 h-3 text-amber-500 fill-amber-500" />
                  {template.rating}
                </span>
                <span className="flex items-center gap-1 text-slate-400">
                  <Download className="w-3 h-3" />
                  {template.downloadsCount.toLocaleString()}
                </span>
              </div>
            </div>

            <h3
              onClick={() => onViewDetails(template)}
              className="text-base font-bold text-slate-900 dark:text-white group-hover:text-[#0F52BA] dark:group-hover:text-[#84CC16] transition-colors line-clamp-1 cursor-pointer"
            >
              {template.title}
            </h3>

            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
              {template.tagline}
            </p>

            <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
              <VerifiedVendorBadge
                vendor={template.vendor}
                vendorLiveStatus={vendorLiveStatus}
                onFilterByVendor={onFilterByVendor}
                allTemplates={allTemplates}
              />

              <div className="flex flex-wrap items-center gap-1.5">
                <span
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700"
                  title="Vendor Average Support Response SLA"
                >
                  <Clock className="w-2.5 h-2.5 text-[#0F52BA] dark:text-[#84CC16]" />
                  <span>Avg: {avgResponseTime}</span>
                </span>

                {fastTrackSupport && (
                  <span
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-700"
                    title="Vendor average response time under 10 minutes"
                  >
                    <Zap className="w-2.5 h-2.5 text-amber-600 dark:text-amber-400" />
                    <span>Fast-Track Support</span>
                  </span>
                )}

                {mobileOptimized && (
                  <span
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-cyan-50 dark:bg-cyan-950/50 text-cyan-800 dark:text-cyan-300 border border-cyan-200 dark:border-cyan-800"
                    title="Responsive UI tuned for smartphones and POS tablets"
                  >
                    <Smartphone className="w-2.5 h-2.5" />
                    <span>Mobile-Optimized</span>
                  </span>
                )}

                {proModuleCert.certified && (
                  <span
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800"
                    title={`Verified compatible with ${proModuleCert.matchedCoreModules.join(', ')}`}
                  >
                    <BadgeCheck className="w-2.5 h-2.5 text-emerald-600 dark:text-[#84CC16]" />
                    <span>{proModuleCert.label}</span>
                  </span>
                )}
              </div>
            </div>
            {/* Clickable Live Presentation URL Field (opens new page URL) */}
            <a
              href={`?live=${template.slug}`}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="mt-2.5 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-50 dark:bg-slate-800/80 hover:bg-blue-50 dark:hover:bg-blue-950/60 border border-slate-200 dark:border-slate-700 hover:border-blue-300 dark:hover:border-blue-600 text-[11px] text-[#0F52BA] dark:text-[#84CC16] transition-colors max-w-full"
              title={`Open standalone live presentation page (live.msmebooks.store/${template.slug})`}
            >
              <ExternalLink className="w-3 h-3 shrink-0" />
              <span className="font-mono truncate">live.msmebooks.store/{template.slug}</span>
              <span className="font-sans font-bold text-[10px] text-slate-500 dark:text-slate-400 shrink-0">
                · {t.card.openLivePage}
              </span>
            </a>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-col lg:flex-row lg:items-end justify-between gap-3">
            <div className="min-w-0 flex-1 space-y-2">
              <div>
                {isFree ? (
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                      {t.card.themeCostLabel}:
                    </span>
                    <span className="text-base font-extrabold text-lime-700 dark:text-[#84CC16]">
                      {t.card.freeLabel}
                    </span>
                  </div>
                ) : (
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                      {t.card.themeCostLabel}:
                    </span>
                    <span className="text-base font-black text-slate-900 dark:text-white">
                      {formatCurrency(template.priceUSD, selectedCurrency)}
                    </span>
                    {template.originalPriceUSD && template.originalPriceUSD > template.priceUSD && (
                      <span className="text-xs text-slate-400 line-through">
                        {formatCurrency(template.originalPriceUSD, selectedCurrency)}
                      </span>
                    )}
                  </div>
                )}

                {hasImplementationFee && (
                  <div
                    className="mt-0.5 flex items-center gap-1.5 text-[11px]"
                    title={template.implementationScope}
                  >
                    <Wrench className="w-3 h-3 text-amber-600 dark:text-amber-400 shrink-0" />
                    <span className="text-slate-500 dark:text-slate-400 font-medium">
                      {t.card.implementationFeeLabel}:
                    </span>
                    <span className="font-extrabold text-amber-700 dark:text-amber-300">
                      +{formatCurrency(template.implementationCostUSD!, selectedCurrency)}
                    </span>
                    {template.implementationScope && (
                      <span className="hidden md:inline text-[10px] text-slate-400 truncate max-w-[200px]">
                        ({template.implementationScope})
                      </span>
                    )}
                  </div>
                )}
              </div>

              {/* Technical capability validation pill badges directly below the price */}
              {renderCapabilityBadgesRow(5)}
            </div>

            <div className="flex items-center flex-wrap gap-2 shrink-0">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onViewDetails(template);
                }}
                className="px-3 py-1.5 bg-white dark:bg-slate-800/90 hover:bg-blue-50 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 text-xs font-bold rounded-lg border border-slate-200 dark:border-slate-700 hover:border-blue-300 dark:hover:border-blue-600 transition-colors flex items-center gap-1 cursor-pointer"
                title="Open template details & specs"
              >
                <Maximize2 className="w-3.5 h-3.5 text-[#0F52BA] dark:text-[#84CC16]" />
                <span>{t.card.quickView}</span>
              </button>

              {(onQuickCompare || onToggleCompare) && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    if (onQuickCompare) {
                      onQuickCompare(template);
                    } else {
                      onToggleCompare?.(template);
                    }
                  }}
                  className={`px-3 py-1.5 text-xs font-bold rounded-lg border transition-colors flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer ${
                    isCompared
                      ? 'bg-[#0F52BA] text-white border-[#0F52BA]'
                      : 'bg-white dark:bg-slate-800/90 hover:bg-blue-50 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 border-slate-200 dark:border-slate-700 hover:border-blue-300 dark:hover:border-blue-600'
                  }`}
                  title={isCompared ? 'Open Quick Compare Drawer' : 'Quick Compare & open drawer'}
                >
                  {isCompared ? (
                    <Check className="w-3.5 h-3.5 text-[#84CC16]" />
                  ) : (
                    <Scale className="w-3.5 h-3.5 text-[#0F52BA] dark:text-[#84CC16]" />
                  )}
                  <span>{isCompared ? 'Comparing' : 'Quick Compare'}</span>
                </button>
              )}

              {onAskExpert && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onAskExpert(template);
                  }}
                  className="px-3 py-1.5 bg-white dark:bg-slate-800/90 hover:bg-blue-50 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 text-xs font-bold rounded-lg border border-slate-200 dark:border-slate-700 hover:border-blue-300 dark:hover:border-blue-600 transition-colors flex items-center gap-1 cursor-pointer"
                  title={`Ask ${template.vendor.name} a technical question`}
                >
                  <HelpCircle className="w-3.5 h-3.5 text-[#0F52BA] dark:text-[#84CC16]" />
                  <span>Ask the Expert</span>
                </button>
              )}

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onLivePreview(template);
                }}
                className="px-3 py-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-bold rounded-lg transition-colors flex items-center gap-1 cursor-pointer"
                title="Launch interactive Live Demo"
              >
                <Eye className="w-3.5 h-3.5 text-[#0F52BA] dark:text-[#84CC16]" />
                <span>Live Demo</span>
              </button>

              {isFree ? (
                <>
                  <button
                    onClick={() => onInstallDirect(template)}
                    className="px-3 py-1.5 bg-[#0F52BA] hover:bg-[#0A3D91] text-white text-xs font-bold rounded-lg shadow-xs flex items-center gap-1 transition-colors cursor-pointer"
                    title={t.card.connectBackOffice}
                  >
                    <Link2 className="w-3.5 h-3.5 text-[#84CC16]" />
                    <span>{t.card.installDirect}</span>
                  </button>
                  {hasImplementationFee && onQuickBuy && (
                    <button
                      type="button"
                      onClick={() => onQuickBuy(template, true)}
                      className="px-3 py-1.5 bg-amber-100 dark:bg-amber-950/70 hover:bg-amber-200 dark:hover:bg-amber-900/70 text-amber-900 dark:text-amber-200 text-xs font-bold rounded-lg border border-amber-300 dark:border-amber-700 flex items-center gap-1 transition-colors cursor-pointer"
                      title={template.implementationScope}
                    >
                      <Wrench className="w-3 h-3" />
                      <span>
                        {t.card.includeSetupBtn} (+
                        {formatCurrency(template.implementationCostUSD!, selectedCurrency)})
                      </span>
                    </button>
                  )}
                </>
              ) : (
                <>
                  {onQuickBuy && (
                    <button
                      type="button"
                      onClick={() => onQuickBuy(template)}
                      className="px-3 py-1.5 bg-[#84CC16] hover:bg-lime-400 text-[#0A3D91] text-xs font-black rounded-lg shadow-xs flex items-center gap-1 transition-colors cursor-pointer"
                      title="Skip cart & go directly to single-item checkout"
                    >
                      <Zap className="w-3.5 h-3.5" />
                      <span>{t.card.quickBuy}</span>
                    </button>
                  )}
                  <button
                    onClick={() => onAddToCart(template)}
                    disabled={isInCart}
                    className={`px-3 py-1.5 text-xs font-bold rounded-lg shadow-xs flex items-center gap-1 transition-all ${
                      isInCart
                        ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-700'
                        : 'bg-[#0F52BA] hover:bg-[#0A3D91] text-white cursor-pointer'
                    }`}
                  >
                    {isInCart ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                        <span>{t.card.inCart}</span>
                      </>
                    ) : (
                      <>
                        <ShoppingCart className="w-3.5 h-3.5 text-[#84CC16]" />
                        <span>{t.card.addToCart}</span>
                      </>
                    )}
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`bg-white dark:bg-slate-900 rounded-2xl border hover:border-blue-400 dark:hover:border-blue-500/70 hover:shadow-xl transition-all duration-300 flex flex-col justify-between group relative ${
        isSpotlightVendor
          ? 'border-[#0F52BA]/45 dark:border-[#84CC16]/45 ring-1 ring-[#0F52BA]/15 dark:ring-[#84CC16]/15'
          : 'border-slate-200/90 dark:border-slate-800'
      }`}
    >
      {/* Thumbnail Area with 3-second animated hover preview, badges, Bell Price Alert, and Wishlist Heart */}
      <div
        className="relative h-48 sm:h-52 bg-slate-100 dark:bg-slate-800 rounded-t-2xl overflow-hidden cursor-pointer"
        onClick={() => onViewDetails(template)}
        onMouseEnter={() => setIsThumbnailHovered(true)}
        onMouseLeave={() => setIsThumbnailHovered(false)}
      >
        <img
          src={template.thumbnail}
          alt={template.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
          loading="lazy"
        />

        {/* 3-Second Hover-to-Preview Animated Dashboard Snapshot */}
        <DashboardHoverPreview
          template={template}
          selectedCurrency={selectedCurrency}
          isActive={isThumbnailHovered}
        />

        {/* Quick Action Footer Buttons on Hover */}
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/90 via-slate-900/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-2.5 pt-6 z-20">
          <div className="flex items-center gap-1.5 w-full">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onLivePreview(template);
              }}
              className="flex-1 py-1.5 bg-white/95 hover:bg-white text-slate-900 text-xs font-bold rounded-lg shadow-md flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <Eye className="w-3.5 h-3.5 text-[#0F52BA]" />
              <span>Live Demo</span>
            </button>
            {onAskExpert && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onAskExpert(template);
                }}
                className="px-2.5 py-1.5 bg-slate-900/95 hover:bg-[#0F52BA] text-white text-[11px] font-bold rounded-lg border border-white/25 shadow-md flex items-center gap-1 transition-colors cursor-pointer"
                title={`Ask ${template.vendor.name} Technical Desk`}
              >
                <HelpCircle className="w-3 h-3 text-[#84CC16]" />
                <span>Ask Expert</span>
              </button>
            )}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onViewDetails(template);
              }}
              className="px-2.5 py-1.5 bg-slate-900/90 hover:bg-slate-950 text-white text-xs font-bold rounded-lg border border-slate-700 shadow-md flex items-center gap-1 transition-colors cursor-pointer"
              title="Quick View details & specs"
            >
              <Maximize2 className="w-3 h-3 text-[#84CC16]" />
            </button>
          </div>
        </div>

        {/* Top Badges */}
        <div
          className={`absolute top-2.5 left-2.5 flex flex-wrap gap-1.5 pointer-events-none z-20 transition-opacity duration-200 ${
            isThumbnailHovered ? 'opacity-0' : 'opacity-100'
          }`}
        >
          {isFree ? (
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-black uppercase tracking-wider bg-lime-400 text-slate-900 shadow-sm flex items-center gap-1">
              <Tag className="w-3 h-3" />
              {t.card.freeBadge}
            </span>
          ) : (
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-extrabold uppercase tracking-wider bg-[#0F52BA] text-white shadow-sm">
              {t.card.premiumBadge}
            </span>
          )}

          {template.bestSeller && (
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500 text-white shadow-2xs">
              {t.card.bestSeller}
            </span>
          )}
          {aiRecommended && (
            <span
              className="px-2.5 py-0.5 rounded-full text-[10px] font-black tracking-tight bg-gradient-to-r from-violet-600 to-indigo-600 text-white border border-violet-300/60 shadow-sm inline-flex items-center gap-1 pointer-events-auto"
              title={`AI-Recommended based on your ${template.industry} workspace purchase history`}
            >
              <Sparkles className="w-3 h-3 text-lime-300 shrink-0" />
              <span>AI-Recommended</span>
            </span>
          )}
          {staffPick && (
            <span
              className="px-2.5 py-0.5 rounded-full text-[10px] font-black tracking-tight bg-indigo-600/95 text-white border border-indigo-300/60 shadow-sm inline-flex items-center gap-1 pointer-events-auto"
              title={`MsmeBooks Staff Pick · Internal Quality Score: ${internalScore}/100`}
            >
              <Sparkles className="w-3 h-3 text-[#84CC16] shrink-0" />
              <span>MsmeBooks Staff Pick</span>
            </span>
          )}
          {isSpotlightVendor && (
            <span
              className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-[#0A3D91]/95 text-[#84CC16] border border-[#84CC16]/60 shadow-sm inline-flex items-center gap-1 pointer-events-auto"
              title={`Highlighted in Vendor Spotlight (#${spotlightRank} Top-Rated Author)`}
            >
              <Award className="w-3 h-3 shrink-0" />
              <span>Top Rated</span>
            </span>
          )}
        </div>

        {/* Top Right Rating, Price Alert Bell & Wishlist Heart Buttons */}
        <div
          className={`absolute top-2.5 right-2.5 flex items-center gap-1.5 z-20 transition-opacity duration-200 ${
            isThumbnailHovered ? 'opacity-0 pointer-events-none' : 'opacity-100'
          }`}
        >
          <div className="bg-white/95 dark:bg-slate-900/90 backdrop-blur-xs px-2 py-1 rounded-lg text-[11px] font-bold text-slate-800 dark:text-slate-100 shadow-xs flex items-center gap-1 pointer-events-none border border-slate-200/60 dark:border-slate-700">
            <Star className="w-3 h-3 text-amber-500 fill-amber-500" />
            <span>{template.rating}</span>
          </div>

          {onToggleCompare && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onToggleCompare(template);
              }}
              className={`p-1.5 rounded-lg backdrop-blur-xs transition-all shadow-xs cursor-pointer flex items-center justify-center ${
                isCompared
                  ? 'bg-[#0F52BA] text-white border border-[#0F52BA]'
                  : 'bg-white/95 dark:bg-slate-900/90 text-slate-500 dark:text-slate-300 hover:text-[#0F52BA] dark:hover:text-[#84CC16] hover:bg-white border border-slate-200/60 dark:border-slate-700'
              }`}
              title={isCompared ? 'Remove from Compare' : 'Add to Compare (up to 3)'}
              aria-label={isCompared ? 'Remove from Compare' : 'Add to Compare'}
            >
              <Scale className={`w-3.5 h-3.5 ${isCompared ? 'text-[#84CC16]' : ''}`} />
            </button>
          )}

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onOpenPriceAlert?.(template);
            }}
            className={`p-1.5 rounded-lg backdrop-blur-xs transition-all shadow-xs cursor-pointer flex items-center justify-center ${
              hasAlert
                ? 'bg-amber-50 dark:bg-amber-950 text-amber-600 dark:text-amber-400 border border-amber-300 dark:border-amber-700 ring-2 ring-amber-300/40'
                : 'bg-white/95 dark:bg-slate-900/90 text-slate-500 dark:text-slate-300 hover:text-[#0F52BA] dark:hover:text-[#84CC16] hover:bg-white border border-slate-200/60 dark:border-slate-700'
            }`}
            title={
              hasAlert
                ? `Price Alert active ($${activePriceAlert?.thresholdPriceUSD} USD)`
                : 'Set Price Alert'
            }
            aria-label={hasAlert ? 'Edit Price Alert' : 'Set Price Alert'}
          >
            {hasAlert ? (
              <BellRing className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
            ) : (
              <Bell className="w-3.5 h-3.5" />
            )}
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleWishlist?.(template);
            }}
            className={`p-1.5 rounded-lg backdrop-blur-xs transition-all shadow-xs cursor-pointer flex items-center justify-center ${
              isWishlisted
                ? 'bg-rose-50 dark:bg-rose-950 text-rose-600 dark:text-rose-400 border border-rose-300 dark:border-rose-700 ring-2 ring-rose-300/40'
                : 'bg-white/95 dark:bg-slate-900/90 text-slate-500 dark:text-slate-300 hover:text-rose-600 hover:bg-white border border-slate-200/60 dark:border-slate-700'
            }`}
            title={isWishlisted ? 'Remove from Wishlist' : 'Save to Wishlist'}
            aria-label={isWishlisted ? 'Remove from Wishlist' : 'Save to Wishlist'}
          >
            <Heart
              className={`w-3.5 h-3.5 transition-transform ${
                isWishlisted ? 'fill-rose-500 text-rose-500 scale-110' : ''
              }`}
            />
          </button>
        </div>

        {/* Floating Direct WhatsApp Consult Button */}
        <a
          href={whatsAppConsultUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(e) => e.stopPropagation()}
          aria-label={`Direct WhatsApp Consult with ${template.vendor.name}`}
          title={`Direct WhatsApp Consult with ${template.vendor.name}`}
          className={`absolute right-2.5 z-30 inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-extrabold shadow-lg border border-emerald-400/60 backdrop-blur-xs transition-all duration-200 hover:scale-[1.02] ${
            isThumbnailHovered ? 'bottom-12' : 'bottom-2.5'
          }`}
        >
          <MessageCircle className="w-3.5 h-3.5 shrink-0" />
          <span>Direct WhatsApp Consult</span>
        </a>
      </div>

      {/* Card Content Body */}
      <div className="p-4 flex-1 flex flex-col justify-between">
        <div>
          {/* Industry and Downloads Metadata */}
          <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
            <span className="text-[#0F52BA] dark:text-sky-400 font-bold">{template.industry}</span>
            <span className="flex items-center gap-1 text-slate-400">
              <Download className="w-3 h-3" />
              {template.downloadsCount.toLocaleString()} {t.card.installs}
            </span>
          </div>

          {/* Title */}
          <h3
            onClick={() => onViewDetails(template)}
            className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-[#0F52BA] dark:group-hover:text-[#84CC16] transition-colors line-clamp-1 cursor-pointer"
            title={template.title}
          >
            {template.title}
          </h3>

          {/* Tagline / Description */}
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
            {template.tagline}
          </p>

          {/* Verified Vendor Badge + Compare & Animated Share Controls */}
          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
            <div className="min-w-0 max-w-full">
              <VerifiedVendorBadge
                vendor={template.vendor}
                vendorLiveStatus={vendorLiveStatus}
                onFilterByVendor={onFilterByVendor}
                allTemplates={allTemplates}
              />
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <motion.button
                type="button"
                onClick={handleShareClick}
                whileTap={{ scale: 0.88 }}
                animate={
                  justCopied
                    ? { scale: [1, 1.24, 0.94, 1], rotate: [0, -8, 6, 0] }
                    : { scale: 1, rotate: 0 }
                }
                transition={{ type: 'spring', stiffness: 460, damping: 16 }}
                className={`relative p-1.5 rounded-md border transition-colors cursor-pointer flex items-center justify-center ${
                  justCopied
                    ? 'bg-emerald-50 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 border-emerald-300 dark:border-emerald-700'
                    : 'bg-slate-50 dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 hover:text-[#0F52BA] dark:hover:text-[#84CC16] border-slate-200 dark:border-slate-700'
                }`}
                title={justCopied ? 'Link copied!' : 'Share clean public template link'}
                aria-label="Share template"
              >
                {justCopied ? (
                  <Check className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                ) : (
                  <Share2 className="w-3 h-3" />
                )}
                {justCopied && !onShareTemplate && (
                  <span className="absolute -top-7 right-0 whitespace-nowrap px-2 py-0.5 rounded-md bg-slate-900 text-white text-[10px] font-bold shadow-md pointer-events-none z-30">
                    Link copied!
                  </span>
                )}
              </motion.button>

              {(onQuickCompare || onToggleCompare) && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    if (onQuickCompare) {
                      onQuickCompare(template);
                    } else {
                      onToggleCompare?.(template);
                    }
                  }}
                  className={`px-2 py-1 rounded-md text-[10px] font-bold border flex items-center gap-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isCompared
                      ? 'bg-[#0F52BA] text-white border-[#0F52BA]'
                      : 'bg-slate-50 dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
                  }`}
                  title={isCompared ? 'Open Quick Compare Drawer' : 'Quick Compare & open drawer'}
                >
                  {isCompared ? (
                    <Check className="w-3 h-3 text-[#84CC16]" />
                  ) : (
                    <Scale className="w-3 h-3 text-[#0F52BA] dark:text-[#84CC16]" />
                  )}
                  <span>{isCompared ? 'Comparing' : 'Quick Compare'}</span>
                </button>
              )}
            </div>
          </div>

          {/* SLA, Fast-Track, Mobile-Optimized & Module Certification Row */}
          <div className="mt-2 flex flex-wrap items-center gap-1">
            <span
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700"
              title="Vendor Average Support Response SLA"
            >
              <Clock className="w-2.5 h-2.5 text-[#0F52BA] dark:text-[#84CC16]" />
              <span>Avg: {avgResponseTime}</span>
            </span>

            {fastTrackSupport && (
              <span
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-700"
                title="Vendor average response time is under 10 minutes"
              >
                <Zap className="w-2.5 h-2.5 text-amber-600 dark:text-amber-400" />
                <span>Fast-Track Support</span>
              </span>
            )}

            {mobileOptimized && (
              <span
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-cyan-50 dark:bg-cyan-950/50 text-cyan-800 dark:text-cyan-300 border border-cyan-200 dark:border-cyan-800"
                title="Mobile-Optimized responsive UI & touch layout"
              >
                <Smartphone className="w-2.5 h-2.5" />
                <span>Mobile-Optimized</span>
              </span>
            )}

            {proModuleCert.certified && (
              <span
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800"
                title={`Verified compatible with ${proModuleCert.matchedCoreModules.join(', ')}`}
              >
                <BadgeCheck className="w-2.5 h-2.5 text-emerald-600 dark:text-[#84CC16]" />
                <span>{proModuleCert.label}</span>
              </span>
            )}
          </div>

          {/* Clickable Live Presentation URL Field (opens new page URL) */}
          <a
            href={`?live=${template.slug}`}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="mt-2 flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-800/80 hover:bg-blue-50 dark:hover:bg-blue-950/60 border border-slate-200/80 dark:border-slate-700 hover:border-blue-300 dark:hover:border-blue-600 text-[11px] text-[#0F52BA] dark:text-[#84CC16] transition-colors group/link"
            title={`Open live presentation page: live.msmebooks.store/${template.slug}`}
          >
            <span className="font-mono truncate">live.msmebooks.store/{template.slug}</span>
            <span className="inline-flex items-center gap-1 font-bold text-[10px] shrink-0">
              <span>{t.card.openLivePage}</span>
              <ExternalLink className="w-3 h-3 group-hover/link:translate-x-0.5 transition-transform" />
            </span>
          </a>

          {/* Always-visible Quick View, Live Demo & Ask the Expert / WhatsApp exploration row */}
          <div className="mt-2 grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onLivePreview(template);
              }}
              className="py-1.5 px-2.5 rounded-lg bg-slate-100/90 dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-blue-950/60 border border-slate-200/80 dark:border-slate-700 hover:border-blue-300 dark:hover:border-blue-600 text-[11px] font-bold text-slate-800 dark:text-slate-100 flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              title="Open direct Live Demo sandbox"
            >
              <Eye className="w-3 h-3 text-[#0F52BA] dark:text-[#84CC16] shrink-0" />
              <span className="truncate">Live Demo</span>
            </button>

            {onAskExpert ? (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onAskExpert(template);
                }}
                className="py-1.5 px-2.5 rounded-lg bg-slate-100/90 dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-blue-950/60 border border-slate-200/80 dark:border-slate-700 hover:border-blue-300 dark:hover:border-blue-600 text-[11px] font-bold text-slate-800 dark:text-slate-100 flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                title={`Ask ${template.vendor.name} a pre-purchase question`}
              >
                <HelpCircle className="w-3 h-3 text-[#0F52BA] dark:text-[#84CC16] shrink-0" />
                <span className="truncate">Ask the Expert</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onViewDetails(template);
                }}
                className="py-1.5 px-2.5 rounded-lg bg-slate-100/90 dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-blue-950/60 border border-slate-200/80 dark:border-slate-700 hover:border-blue-300 dark:hover:border-blue-600 text-[11px] font-bold text-slate-800 dark:text-slate-100 flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                title="Quick View template details, reviews & compatibility"
              >
                <Maximize2 className="w-3 h-3 text-[#0F52BA] dark:text-[#84CC16] shrink-0" />
                <span className="truncate">{t.card.quickView}</span>
              </button>
            )}
          </div>
        </div>

        {/* Separated Pricing, Technical Capabilities & Action Footer */}
        <div className="mt-3.5 pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2.5">
          {/* Price + Implementation / License Header */}
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              {isFree ? (
                <div className="flex items-baseline gap-1.5 flex-wrap">
                  <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    {t.card.themeCostLabel}:
                  </span>
                  <span className="text-base font-extrabold text-lime-700 dark:text-[#84CC16]">
                    {t.card.freeLabel}
                  </span>
                  {template.originalPriceUSD && (
                    <span className="text-xs text-slate-400 line-through">
                      {formatCurrency(template.originalPriceUSD, selectedCurrency)}
                    </span>
                  )}
                </div>
              ) : (
                <div className="flex items-baseline gap-1.5 flex-wrap">
                  <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    {t.card.themeCostLabel}:
                  </span>
                  <span className="text-base font-black text-slate-900 dark:text-white">
                    {formatCurrency(template.priceUSD, selectedCurrency)}
                  </span>
                  {template.originalPriceUSD && template.originalPriceUSD > template.priceUSD && (
                    <span className="text-xs text-slate-400 line-through">
                      {formatCurrency(template.originalPriceUSD, selectedCurrency)}
                    </span>
                  )}
                </div>
              )}

              {hasImplementationFee ? (
                <div
                  className="mt-0.5 flex items-center gap-1 text-[11px]"
                  title={template.implementationScope}
                >
                  <Wrench className="w-3 h-3 text-amber-600 dark:text-amber-400 shrink-0" />
                  <span className="text-slate-500 dark:text-slate-400 truncate">
                    {t.card.implementationFeeLabel}:
                  </span>
                  <span className="font-extrabold text-amber-700 dark:text-amber-300 shrink-0">
                    +{formatCurrency(template.implementationCostUSD!, selectedCurrency)}
                  </span>
                </div>
              ) : (
                <span className="text-[10px] text-slate-400 block -mt-0.5 truncate">
                  {hasAlert
                    ? `Alert @ $${activePriceAlert?.thresholdPriceUSD}`
                    : isFree
                    ? t.card.officialFreeLicense
                    : t.card.standardCommercial}
                </span>
              )}
            </div>

            <span className="text-[10px] font-bold font-mono text-slate-400 dark:text-slate-500 shrink-0 pt-1">
              v{template.version}
            </span>
          </div>

          {/* Row of Pill-Shaped Technical Capability Badges directly below the price */}
          {renderCapabilityBadgesRow(4)}

          {/* Primary Purchase / Install Buttons */}
          <div className="flex items-center gap-1.5 pt-0.5">
            {isFree ? (
              <button
                onClick={() => onInstallDirect(template)}
                className="w-full py-1.5 px-3 bg-[#0F52BA] hover:bg-[#0A3D91] text-white text-xs font-bold rounded-lg shadow-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                title={t.card.connectBackOffice}
              >
                <Link2 className="w-3.5 h-3.5 text-[#84CC16]" />
                <span>{t.card.installDirect}</span>
              </button>
            ) : (
              <>
                {onQuickBuy && (
                  <button
                    type="button"
                    onClick={() => onQuickBuy(template)}
                    className="flex-1 py-1.5 px-2.5 bg-[#84CC16] hover:bg-lime-400 text-[#0A3D91] text-[11px] font-black rounded-lg shadow-xs flex items-center justify-center gap-1 transition-colors cursor-pointer"
                    title="Skip cart and checkout immediately as a single item"
                  >
                    <Zap className="w-3 h-3 shrink-0" />
                    <span className="truncate">{t.card.quickBuy}</span>
                  </button>
                )}
                <button
                  onClick={() => onAddToCart(template)}
                  disabled={isInCart}
                  className={`flex-1 py-1.5 px-2.5 text-[11px] font-bold rounded-lg shadow-xs flex items-center justify-center gap-1 transition-all ${
                    isInCart
                      ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-700'
                      : 'bg-[#0F52BA] hover:bg-[#0A3D91] text-white cursor-pointer'
                  }`}
                >
                  {isInCart ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                      <span className="truncate">{t.card.inCart}</span>
                    </>
                  ) : (
                    <>
                      <ShoppingCart className="w-3 h-3 text-[#84CC16] shrink-0" />
                      <span className="truncate">{t.card.addToCart}</span>
                    </>
                  )}
                </button>
              </>
            )}
          </div>

          {/* Dedicated optional setup checkout action on free templates that also offer implementation */}
          {isFree && hasImplementationFee && onQuickBuy && (
            <button
              type="button"
              onClick={() => onQuickBuy(template, true)}
              className="w-full py-1.5 px-2.5 rounded-lg bg-amber-50 dark:bg-amber-950/40 hover:bg-amber-100 dark:hover:bg-amber-900/50 border border-amber-200 dark:border-amber-800/70 text-[11px] font-bold text-amber-900 dark:text-amber-200 flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              title={template.implementationScope}
            >
              <Wrench className="w-3 h-3 text-amber-600 dark:text-amber-400" />
              <span>
                {t.card.includeSetupBtn} (
                {formatCurrency(template.implementationCostUSD!, selectedCurrency)})
              </span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
