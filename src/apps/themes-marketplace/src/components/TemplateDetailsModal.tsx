import React, { useEffect, useMemo, useRef, useState } from 'react';
import { 
  X, 
  Star, 
  Download, 
  ExternalLink, 
  ShoppingCart, 
  Check, 
  ShieldCheck, 
  Clock, 
  Tag, 
  Layers, 
  FileText, 
  HelpCircle, 
  MessageSquare, 
  ChevronDown, 
  ChevronUp, 
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  Zap,
  Globe,
  Monitor,
  Share2,
  Heart,
  Bell,
  BellRing,
  Wrench,
  Link2,
  Percent,
  PlayCircle,
  Scale,
  MessageSquarePlus,
  Sun,
  Moon,
  LayoutDashboard,
  Image as ImageIcon,
  CornerDownRight,
  Tablet,
  Smartphone,
  Lightbulb,
  History,
  Gift,
  UserCheck,
  Cpu,
  ChevronsUpDown,
  MessageCircle,
} from 'lucide-react';
import { TemplateItem, CurrencyCode } from '../types/marketplace';
import { CURRENCIES, TEMPLATES_DATA, VENDOR_PROFILES } from '../data/mockData';
import { formatCurrency } from '../utils/currency';
import { buildWhatsApptemplateUrl } from '../utils/whatsapp';
import { VerifiedVendorBadge } from './VerifiedVendorBadge';
import { VideoWalkthroughModal } from './VideoWalkthroughModal';
import { AskVendorChatWidget } from './AskVendorChatWidget';
import { PreviewViewport, TemplateDashboardPreview } from './TemplateDashboardPreview';
import { ShareTemplateModal } from './ShareTemplateModal';
import { ReliabilityGauges } from './ReliabilityGauges';
import { TemplateQrCard } from './TemplateQrCard';
import {
  getGroupedTechStack,
  getTemplateSpecialOffers,
  getTemplateUsageTips,
  getTemplateVersionHistory,
} from '../utils/templateExtras';
import { isVendorLiveOnline } from '../utils/vendorMetrics';

interface TemplateDetailsModalProps {
  template: TemplateItem;
  selectedCurrency: CurrencyCode;
  onClose: () => void;
  onLivePreview: (template: TemplateItem) => void;
  onAddToCart: (template: TemplateItem, licenseType?: 'single' | 'agency' | 'lifetime') => void;
  onInstallDirect: (template: TemplateItem) => void;
  isInCart?: boolean;
  isWishlisted?: boolean;
  onToggleWishlist?: (template: TemplateItem) => void;
  onOpenPriceAlert?: (template: TemplateItem) => void;
  hasPriceAlert?: boolean;
  onFilterByVendor?: (vendorName: string) => void;
  isCompared?: boolean;
  onToggleCompare?: (template: TemplateItem) => void;
  allTemplates?: TemplateItem[];
  onSelectTemplate?: (template: TemplateItem) => void;
  isPurchased?: boolean;
  hasUserReviewed?: boolean;
  onOpenLeaveReview?: (template: TemplateItem) => void;
  vendorLiveStatus?: 'online' | 'away';
  onOpenAskExpert?: (template: TemplateItem) => void;
  onOpenVendorProfile?: (vendor: TemplateItem['vendor']) => void;
  onTagClick?: (tag: string) => void;
  onSelectCurrency?: (currency: CurrencyCode) => void;
  updateNotifyMap?: Record<string, boolean>;
  onToggleUpdateNotify?: (templateId: string) => void;
}

export const TemplateDetailsModal: React.FC<TemplateDetailsModalProps> = ({
  template,
  selectedCurrency,
  onClose,
  onLivePreview,
  onAddToCart,
  onInstallDirect,
  isInCart = false,
  isWishlisted = false,
  onToggleWishlist,
  onOpenPriceAlert,
  hasPriceAlert = false,
  onFilterByVendor,
  isCompared = false,
  onToggleCompare,
  allTemplates = TEMPLATES_DATA,
  onSelectTemplate,
  isPurchased = false,
  hasUserReviewed = false,
  onOpenLeaveReview,
  vendorLiveStatus = 'online',
  onOpenAskExpert,
  onOpenVendorProfile,
  onTagClick,
  onSelectCurrency,
  updateNotifyMap = {},
  onToggleUpdateNotify,
}) => {
  const [selectedImage, setSelectedImage] = useState<string>(template.thumbnail);
  const [activeTab, setActiveTab] = useState<
    'overview' | 'features' | 'tech' | 'changelog' | 'reviews' | 'faq'
  >('overview');
  const [reviewStarFilter, setReviewStarFilter] = useState<'all' | 5 | 4 | 3>('all');
  const [selectedLicense, setSelectedLicense] = useState<'single' | 'agency' | 'lifetime'>('single');
  const [modalCurrency, setModalCurrency] = useState<CurrencyCode>(selectedCurrency);
  const [openFaqIds, setOpenFaqIds] = useState<Record<string, boolean>>({});
  const [faqCategoryFilter, setFaqCategoryFilter] = useState<
    'all' | 'setup' | 'compatibility' | 'support'
  >('all');
  const [isUsageTipsOpen, setIsUsageTipsOpen] = useState<boolean>(true);
  const [localNotifyMap, setLocalNotifyMap] = useState<Record<string, boolean>>({});
  const [isShareModalOpen, setIsShareModalOpen] = useState<boolean>(false);
  const [shareIncludeReferral, setShareIncludeReferral] = useState<boolean>(false);
  const [isVideoOpen, setIsVideoOpen] = useState<boolean>(false);
  const [vendorSlideIndex, setVendorSlideIndex] = useState<number>(0);
  const [isDarkPreview, setIsDarkPreview] = useState<boolean>(() =>
    typeof document !== 'undefined'
      ? document.documentElement.classList.contains('dark')
      : false
  );
  const [previewSurface, setPreviewSurface] = useState<'gallery' | 'dashboard'>('gallery');
  const [previewViewport, setPreviewViewport] = useState<PreviewViewport>('desktop');
  const scrollBodyRef = useRef<HTMLDivElement | null>(null);
  const tabsSectionRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setModalCurrency(selectedCurrency);
  }, [selectedCurrency]);

  useEffect(() => {
    setSelectedImage(template.thumbnail);
    setActiveTab('overview');
    setReviewStarFilter('all');
    setFaqCategoryFilter('all');
    setOpenFaqIds({});
    setIsShareModalOpen(false);
    setShareIncludeReferral(false);
    setPreviewViewport('desktop');
    setVendorSlideIndex(0);
    if (scrollBodyRef.current) {
      scrollBodyRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [template.id, template.thumbnail]);

  const ratingBreakdown = useMemo(() => {
    const counts: Record<1 | 2 | 3 | 4 | 5, number> = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    template.reviews.forEach((rev) => {
      const clamped = Math.min(5, Math.max(1, Math.round(rev.rating))) as 1 | 2 | 3 | 4 | 5;
      counts[clamped] += 1;
    });
    const sampleTotal = template.reviews.length || 1;
    return ([5, 4, 3, 2, 1] as const).map((star) => ({
      star,
      count: counts[star],
      percent: Math.round((counts[star] / sampleTotal) * 100),
    }));
  }, [template.reviews]);

  const filteredReviews = useMemo(() => {
    if (reviewStarFilter === 'all') return template.reviews;
    if (reviewStarFilter === 3) return template.reviews.filter((r) => r.rating <= 3);
    return template.reviews.filter((r) => Math.round(r.rating) === reviewStarFilter);
  }, [template.reviews, reviewStarFilter]);

  const handleJumpToReviews = () => {
    setActiveTab('reviews');
    tabsSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  interface CombinedFaqItem {
    id: string;
    category: 'setup' | 'compatibility' | 'support';
    source: 'vendor' | 'template';
    question: string;
    answer: string;
  }

  const combinedFaqs = useMemo<CombinedFaqItem[]>(() => {
    const profileFaqs =
      template.vendor.faqs ?? VENDOR_PROFILES[template.vendor.id]?.faqs ?? [];

    const fallbackVendorFaqs: CombinedFaqItem[] =
      profileFaqs.length > 0
        ? profileFaqs.map((item) => ({
            id: item.id,
            category: item.category,
            source: 'vendor' as const,
            question: item.question,
            answer: item.answer,
          }))
        : [
            {
              id: `${template.vendor.id}-setup`,
              category: 'setup',
              source: 'vendor',
              question: `How do I install and configure ${template.title} on MsmeBooks?`,
              answer: `Connect your active MsmeBooks workspace via the 1-Click installer or upload the package in your dashboard. Setup takes under 15 minutes with ${template.vendor.name}'s step-by-step guide.`,
            },
            {
              id: `${template.vendor.id}-compat`,
              category: 'compatibility',
              source: 'vendor',
              question: 'Which MsmeBooks modules are verified compatible with this release?',
              answer: `Verified native integration with ${template.compatibleModules.join(', ')} alongside responsive mobile checkout and local currency display.`,
            },
          ];

    const templateSpecificFaqs: CombinedFaqItem[] = template.faqs.map((faq, idx) => {
      const lower = `${faq.question} ${faq.answer}`.toLowerCase();
      const inferredCategory: CombinedFaqItem['category'] =
        lower.includes('support') || lower.includes('sla') || lower.includes('update')
          ? 'support'
          : lower.includes('work') ||
            lower.includes('compat') ||
            lower.includes('sync') ||
            lower.includes('gateway') ||
            lower.includes('printer') ||
            lower.includes('track')
          ? 'compatibility'
          : 'setup';

      return {
        id: `tpl-faq-${template.id}-${idx}`,
        category: inferredCategory,
        source: 'template',
        question: faq.question,
        answer: faq.answer,
      };
    });

    return [...templateSpecificFaqs, ...fallbackVendorFaqs];
  }, [template]);

  const faqCategoryCounts = useMemo(() => {
    return combinedFaqs.reduce(
      (acc, item) => {
        acc[item.category] += 1;
        return acc;
      },
      { setup: 0, compatibility: 0, support: 0 }
    );
  }, [combinedFaqs]);

  const filteredFaqs = useMemo(() => {
    if (faqCategoryFilter === 'all') return combinedFaqs;
    return combinedFaqs.filter((item) => item.category === faqCategoryFilter);
  }, [combinedFaqs, faqCategoryFilter]);

  const effectiveOpenFaqIds = useMemo(() => {
    if (Object.keys(openFaqIds).length === 0 && filteredFaqs.length > 0) {
      return { [filteredFaqs[0].id]: true };
    }
    return openFaqIds;
  }, [openFaqIds, filteredFaqs]);

  const allFaqsExpanded =
    filteredFaqs.length > 0 &&
    filteredFaqs.every((faq) => Boolean(effectiveOpenFaqIds[faq.id]));

  const handleToggleExpandAllFaqs = () => {
    const nextState: Record<string, boolean> = {};
    const targetOpen = !allFaqsExpanded;
    filteredFaqs.forEach((faq) => {
      nextState[faq.id] = targetOpen;
    });
    setOpenFaqIds(nextState);
  };

  const vendorResponseSla =
    template.vendor.averageResponseTime ||
    VENDOR_PROFILES[template.vendor.id]?.averageResponseTime ||
    'Under 2 hrs';

  const isVendorOnlineNow = isVendorLiveOnline(
    template.vendor,
    vendorLiveStatus === 'online'
  );
  const usageTips = useMemo(() => getTemplateUsageTips(template), [template]);
  const versionHistory = useMemo(() => getTemplateVersionHistory(template), [template]);
  const specialOffers = useMemo(() => getTemplateSpecialOffers(template), [template]);
  const techStackGroups = useMemo(() => getGroupedTechStack(template), [template]);

  const isUpdateNotifyEnabled = Boolean(
    onToggleUpdateNotify ? updateNotifyMap[template.id] : localNotifyMap[template.id]
  );

  const handleToggleUpdateNotifications = () => {
    if (onToggleUpdateNotify) {
      onToggleUpdateNotify(template.id);
    } else {
      setLocalNotifyMap((prev) => ({ ...prev, [template.id]: !prev[template.id] }));
    }
  };

  const renderFaqSection = (showIconBadge: boolean) => (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          {showIconBadge ? (
            <div className="w-9 h-9 rounded-xl bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 flex items-center justify-center shrink-0">
              <HelpCircle className="w-4.5 h-4.5 text-[#0F52BA] dark:text-[#84CC16]" />
            </div>
          ) : (
            <img
              src={template.vendor.avatar}
              alt={template.vendor.name}
              className="w-8 h-8 rounded-lg object-cover border border-slate-200 dark:border-slate-700 shrink-0"
            />
          )}
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
                Frequently Asked Questions
              </h3>
              {showIconBadge && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[10px] font-bold text-slate-700 dark:text-slate-300">
                  <img
                    src={template.vendor.avatar}
                    alt={template.vendor.name}
                    className="w-3.5 h-3.5 rounded-full object-cover"
                  />
                  <span>{template.vendor.name}</span>
                </span>
              )}
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
                <Clock className="w-3 h-3" />
                <span>Avg Reply: {vendorResponseSla}</span>
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
              Setup &amp; module compatibility answers pulled directly from {template.vendor.name} profile
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-bold" role="group" aria-label="Filter FAQ by topic">
          {filteredFaqs.length > 0 && (
            <button
              type="button"
              onClick={handleToggleExpandAllFaqs}
              className="px-2.5 py-1 rounded-lg border border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950/50 text-[#0F52BA] dark:text-[#84CC16] hover:bg-blue-100 dark:hover:bg-blue-900/50 inline-flex items-center gap-1 transition-colors cursor-pointer"
            >
              <ChevronsUpDown className="w-3 h-3" />
              <span>{allFaqsExpanded ? 'Collapse All' : 'Expand All'}</span>
            </button>
          )}
          {(
            [
              { id: 'all', label: `All (${combinedFaqs.length})`, count: combinedFaqs.length },
              { id: 'setup', label: `Setup (${faqCategoryCounts.setup})`, count: faqCategoryCounts.setup },
              { id: 'compatibility', label: `Compatibility (${faqCategoryCounts.compatibility})`, count: faqCategoryCounts.compatibility },
              { id: 'support', label: `Support & SLA (${faqCategoryCounts.support})`, count: faqCategoryCounts.support },
            ] as const
          ).map((filterOpt) => (
            <button
              key={filterOpt.id}
              type="button"
              disabled={filterOpt.count === 0}
              onClick={() => {
                setFaqCategoryFilter(filterOpt.id);
                setOpenFaqIds({});
              }}
              className={`px-2.5 py-1 rounded-lg border transition-colors ${
                filterOpt.count === 0
                  ? 'opacity-45 cursor-not-allowed bg-slate-50 dark:bg-slate-900 text-slate-400 dark:text-slate-600 border-slate-200 dark:border-slate-800'
                  : faqCategoryFilter === filterOpt.id
                  ? 'bg-[#0F52BA] text-white border-[#0F52BA] cursor-pointer'
                  : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer'
              }`}
            >
              {filterOpt.label}
            </button>
          ))}
        </div>
      </div>

      {filteredFaqs.length === 0 ? (
        <div className="p-5 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/40 text-center space-y-2">
          <p className="text-xs font-bold text-slate-700 dark:text-slate-200">
            No questions match this category yet.
          </p>
          <button
            type="button"
            onClick={() => setFaqCategoryFilter('all')}
            className="text-xs font-bold text-[#0F52BA] dark:text-[#84CC16] hover:underline cursor-pointer"
          >
            View all {combinedFaqs.length} questions
          </button>
        </div>
      ) : (
        <div className="space-y-2.5">
          {filteredFaqs.map((faq) => {
            const isOpen = Boolean(effectiveOpenFaqIds[faq.id]);
            const panelId = `faq-answer-${showIconBadge ? 'body' : 'tab'}-${faq.id}`;
            const categoryBadge =
              faq.category === 'setup'
                ? {
                    label: 'Setup',
                    cls: 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800',
                  }
                : faq.category === 'compatibility'
                ? {
                    label: 'Compatibility',
                    cls: 'bg-blue-50 dark:bg-blue-950/60 text-[#0F52BA] dark:text-sky-300 border-blue-200 dark:border-blue-800',
                  }
                : {
                    label: 'Support SLA',
                    cls: 'bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-800',
                  };

            return (
              <div
                key={faq.id}
                className="border border-slate-200 dark:border-slate-700 rounded-xl overflow-hidden"
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() =>
                    setOpenFaqIds((prev) => ({
                      ...effectiveOpenFaqIds,
                      ...prev,
                      [faq.id]: !isOpen,
                    }))
                  }
                  className="w-full p-3.5 bg-slate-50 dark:bg-[#1E293B] hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-between gap-3 text-left text-xs font-bold text-slate-900 dark:text-white transition-colors cursor-pointer"
                >
                  <div className="flex flex-wrap items-center gap-2 min-w-0">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold border shrink-0 ${categoryBadge.cls}`}
                    >
                      {categoryBadge.label}
                    </span>
                    <span className="leading-snug">{faq.question}</span>
                  </div>
                  {isOpen ? (
                    <ChevronUp className="w-4 h-4 text-slate-500 dark:text-slate-400 shrink-0" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-slate-500 dark:text-slate-400 shrink-0" />
                  )}
                </button>
                {isOpen && (
                  <div
                    id={panelId}
                    className="p-3.5 bg-white dark:bg-[#0F172A] text-xs text-slate-600 dark:text-slate-300 leading-relaxed border-t border-slate-200 dark:border-slate-700 space-y-2"
                  >
                    <p>{faq.answer}</p>
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[10px] font-semibold text-slate-400 dark:text-slate-500">
                      <span className="inline-flex items-center gap-1.5">
                        <ShieldCheck className="w-3 h-3 text-[#0F52BA] dark:text-[#84CC16]" />
                        <span>
                          Answered by{' '}
                          {faq.source === 'vendor'
                            ? `${template.vendor.name} Profile`
                            : `${template.title} Docs`}
                        </span>
                      </span>
                      {faq.source === 'vendor' && (
                        <span className="px-1.5 py-0.5 rounded bg-blue-50 dark:bg-blue-950/60 text-[#0F52BA] dark:text-blue-300 font-bold">
                          Vendor Profile Q&amp;A
                        </span>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );

  const { vendorCarouselPool, sameVendorCount } = useMemo(() => {
    const byRatingDesc = (a: TemplateItem, b: TemplateItem) =>
      b.rating - a.rating || b.downloadsCount - a.downloadsCount;

    const sameVendor = allTemplates
      .filter(
        (item) =>
          item.id !== template.id &&
          (item.vendor.id === template.vendor.id || item.vendor.name === template.vendor.name)
      )
      .sort(byRatingDesc);

    if (sameVendor.length >= 3) {
      return { vendorCarouselPool: sameVendor, sameVendorCount: sameVendor.length };
    }

    const usedIds = new Set([template.id, ...sameVendor.map((t) => t.id)]);
    const topComplementary = allTemplates
      .filter((item) => !usedIds.has(item.id))
      .sort((a, b) => {
        const aIndMatch = a.industry === template.industry ? 1 : 0;
        const bIndMatch = b.industry === template.industry ? 1 : 0;
        if (bIndMatch !== aIndMatch) return bIndMatch - aIndMatch;
        return byRatingDesc(a, b);
      })
      .slice(0, 3 - sameVendor.length);

    return {
      vendorCarouselPool: [...sameVendor, ...topComplementary],
      sameVendorCount: sameVendor.length,
    };
  }, [allTemplates, template.id, template.vendor.id, template.vendor.name, template.industry]);

  const visibleVendorCards = useMemo(() => {
    if (vendorCarouselPool.length <= 3) return vendorCarouselPool;
    return [0, 1, 2].map(
      (offset) => vendorCarouselPool[(vendorSlideIndex + offset) % vendorCarouselPool.length]
    );
  }, [vendorCarouselPool, vendorSlideIndex]);

  const alsoForIndustryTemplates = useMemo(() => {
    return allTemplates
      .filter((item) => item.id !== template.id && item.industry === template.industry)
      .sort((a, b) => b.rating - a.rating || b.downloadsCount - a.downloadsCount)
      .slice(0, 3);
  }, [allTemplates, template.id, template.industry]);

  // License multipliers
  const licensePricing = {
    single: template.priceUSD,
    agency: Math.round(template.priceUSD * 2.5),
    lifetime: Math.round(template.priceUSD * 4.2),
  };

  const currentPrice = template.isFree ? 0 : licensePricing[selectedLicense];

  const templatePreviewUrl = useMemo(() => {
    const cleanUrl =
      typeof window !== 'undefined'
        ? new URL(window.location.pathname || '/', window.location.origin)
        : new URL('https://marketplace.msmebooks.store/');
    if (cleanUrl.pathname.length > 1 && cleanUrl.pathname.endsWith('/')) {
      cleanUrl.pathname = cleanUrl.pathname.slice(0, -1);
    }
    cleanUrl.search = '';
    cleanUrl.hash = '';
    cleanUrl.searchParams.set('live', template.slug);
    return cleanUrl.toString();
  }, [template.slug]);

  const shareViaWhatsAppUrl = useMemo(
    () =>
      buildWhatsApptemplateUrl(template, modalCurrency, {
        shareToContact: true,
        previewUrl: templatePreviewUrl,
        includeContextualInquiry: true,
      }),
    [template, modalCurrency, templatePreviewUrl]
  );

  const allImages = [template.thumbnail, ...(template.previewImages || [])];

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/75 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4 overflow-y-auto animate-fade-in">
      <div className="bg-white dark:bg-[#0F172A] rounded-3xl shadow-2xl max-w-5xl w-full max-h-[92vh] flex flex-col overflow-hidden border border-slate-200 dark:border-slate-800 transition-colors">
        
        {/* Modal Top Header */}
        <div className="px-6 py-4 bg-slate-50 dark:bg-[#0B1120] border-b border-slate-200 dark:border-slate-800 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wide bg-blue-100 dark:bg-blue-950/60 text-[#0F52BA] dark:text-blue-400">
              {template.category.replace('-', ' ')}
            </span>
            <span className="text-slate-300 dark:text-slate-600">•</span>
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">{template.industry}</span>
          </div>

          <div className="flex items-center gap-2">
            <a
              href={`?live=${template.slug}`}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3 py-1.5 bg-blue-50 dark:bg-blue-950/60 hover:bg-blue-100 dark:hover:bg-blue-900/60 text-[#0F52BA] dark:text-[#84CC16] text-xs font-bold rounded-lg border border-blue-200 dark:border-blue-800 flex items-center gap-1.5 transition-colors"
            >
              <Globe className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Live Page URL</span>
              <ExternalLink className="w-3 h-3" />
            </a>

            <button
              onClick={() => onLivePreview(template)}
              className="px-3 py-1.5 bg-white dark:bg-[#1E293B] hover:bg-slate-100 dark:hover:bg-slate-800 text-[#0F52BA] dark:text-blue-400 text-xs font-bold rounded-lg border border-slate-200 dark:border-slate-700 flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <ExternalLink className="w-3.5 h-3.5 text-[#84CC16]" />
              <span>Interactive Live Demo</span>
            </button>

            {onToggleCompare && (
              <button
                type="button"
                onClick={() => onToggleCompare(template)}
                className={`px-2.5 py-1.5 rounded-lg border text-xs font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isCompared
                    ? 'bg-[#0F52BA] text-white border-[#0F52BA]'
                    : 'bg-white dark:bg-[#1E293B] hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
                }`}
                title={isCompared ? 'Remove from Compare' : 'Compare side-by-side (max 3)'}
              >
                {isCompared ? (
                  <Check className="w-4 h-4 text-[#84CC16]" />
                ) : (
                  <Scale className="w-4 h-4 text-[#0F52BA] dark:text-[#84CC16]" />
                )}
                <span className="hidden sm:inline">{isCompared ? 'Comparing' : 'Compare'}</span>
              </button>
            )}

            {onOpenPriceAlert && (
              <button
                type="button"
                onClick={() => onOpenPriceAlert(template)}
                className={`p-1.5 rounded-lg border text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
                  hasPriceAlert
                    ? 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border-amber-300 dark:border-amber-700'
                    : 'bg-white dark:bg-[#1E293B] hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
                }`}
                title="Set Price Drop Alert"
              >
                {hasPriceAlert ? (
                  <BellRing className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                ) : (
                  <Bell className="w-4 h-4 text-slate-500 dark:text-slate-400" />
                )}
                <span className="hidden sm:inline">{hasPriceAlert ? 'Alert Active' : 'Price Alert'}</span>
              </button>
            )}

            {/* Dedicated Share Modal Trigger */}
            <button
              type="button"
              onClick={() => {
                setShareIncludeReferral(false);
                setIsShareModalOpen(true);
              }}
              className={`px-2.5 py-1.5 rounded-lg border text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
                isShareModalOpen && !shareIncludeReferral
                  ? 'bg-[#0F52BA] text-white border-[#0F52BA]'
                  : 'bg-white dark:bg-[#1E293B] hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
              }`}
              title="Open dedicated Share dialog"
            >
              <Share2
                className={`w-4 h-4 ${
                  isShareModalOpen && !shareIncludeReferral
                    ? 'text-[#84CC16]'
                    : 'text-[#0F52BA] dark:text-[#84CC16]'
                }`}
              />
              <span className="hidden sm:inline">Share</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setShareIncludeReferral(true);
                setIsShareModalOpen(true);
              }}
              className={`px-2.5 py-1.5 rounded-lg border text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
                isShareModalOpen && shareIncludeReferral
                  ? 'bg-[#0F52BA] text-white border-[#0F52BA]'
                  : 'bg-white dark:bg-[#1E293B] hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
              }`}
              title="Share with partner affiliate attribution"
            >
              <Percent
                className={`w-4 h-4 ${
                  isShareModalOpen && shareIncludeReferral
                    ? 'text-[#84CC16]'
                    : 'text-[#0F52BA] dark:text-[#84CC16]'
                }`}
              />
              <span className="hidden lg:inline">Affiliate</span>
            </button>

            <button
              onClick={() => onToggleWishlist?.(template)}
              className={`p-1.5 rounded-lg border text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
                isWishlisted
                  ? 'bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-300 border-rose-300 dark:border-rose-700'
                  : 'bg-white dark:bg-[#1E293B] hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
              }`}
              title={isWishlisted ? 'Remove from Wishlist' : 'Save to Wishlist'}
            >
              <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-rose-500 text-rose-500' : 'text-slate-500 dark:text-slate-400'}`} />
              <span className="hidden sm:inline">{isWishlisted ? 'Saved' : 'Wishlist'}</span>
            </button>

            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Scrollable Body */}
        <div ref={scrollBodyRef} className="flex-1 overflow-y-auto p-6 space-y-8">
          
          {/* Top Hero Showcase: Gallery & Purchasing Column */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            
            {/* Left Gallery & Interactive Responsive Dashboard Preview (7 cols) */}
            <div className="lg:col-span-7 space-y-3">
              {/* Preview Mode, Viewport & Dark Mode Toggle Toolbar */}
              <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#1E293B]/70 border border-slate-200 dark:border-slate-700/80">
                <div className="inline-flex items-center gap-1 p-0.5 rounded-lg bg-slate-200/70 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-[11px] font-bold">
                  <button
                    type="button"
                    onClick={() => setPreviewSurface('gallery')}
                    className={`px-2.5 py-1 rounded-md inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                      previewSurface === 'gallery'
                        ? 'bg-white dark:bg-[#0F52BA] text-[#0F52BA] dark:text-white shadow-2xs'
                        : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    <ImageIcon className="w-3.5 h-3.5" />
                    <span>Gallery</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewSurface('dashboard')}
                    className={`px-2.5 py-1 rounded-md inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                      previewSurface === 'dashboard'
                        ? 'bg-white dark:bg-[#0F52BA] text-[#0F52BA] dark:text-white shadow-2xs'
                        : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    <LayoutDashboard className="w-3.5 h-3.5" />
                    <span>Interactive Demo</span>
                  </button>
                </div>

                {/* Responsive Viewport Switcher (Desktop / Tablet / Mobile) */}
                <div
                  className="inline-flex items-center gap-0.5 p-0.5 rounded-lg bg-slate-200/70 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-[11px] font-bold"
                  role="group"
                  aria-label="Interactive demo viewport size"
                >
                  {(
                    [
                      { id: 'desktop', label: 'Desktop', title: 'Desktop View (1280px)', Icon: Monitor },
                      { id: 'tablet', label: 'Tablet', title: 'Tablet View (768px)', Icon: Tablet },
                      { id: 'mobile', label: 'Mobile', title: 'Mobile View (375px)', Icon: Smartphone },
                    ] as const
                  ).map(({ id, label, title, Icon }) => {
                    const isActive = previewViewport === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        aria-pressed={isActive}
                        title={title}
                        onClick={() => {
                          setPreviewViewport(id);
                          setPreviewSurface('dashboard');
                        }}
                        className={`px-2 py-1 rounded-md inline-flex items-center gap-1 transition-colors cursor-pointer ${
                          isActive && previewSurface === 'dashboard'
                            ? 'bg-white dark:bg-[#0F52BA] text-[#0F52BA] dark:text-white shadow-2xs'
                            : isActive
                            ? 'bg-white/80 dark:bg-slate-800 text-[#0F52BA] dark:text-[#84CC16]'
                            : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">{label}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Dark Mode Toggle Switch */}
                <button
                  type="button"
                  role="switch"
                  aria-checked={isDarkPreview}
                  aria-label="Toggle Dark Mode template preview"
                  onClick={() => {
                    setIsDarkPreview((prev) => !prev);
                    setPreviewSurface('dashboard');
                  }}
                  className="inline-flex items-center gap-2 px-2 py-1 rounded-lg hover:bg-slate-200/60 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                  title="Preview this template's final business dashboard appearance in Light or Dark Mode"
                >
                  <span className="inline-flex items-center gap-1 text-[11px] font-extrabold text-slate-700 dark:text-slate-200">
                    {isDarkPreview ? (
                      <Moon className="w-3.5 h-3.5 text-[#84CC16]" />
                    ) : (
                      <Sun className="w-3.5 h-3.5 text-amber-500" />
                    )}
                    <span className="hidden md:inline">Dark</span>
                  </span>

                  <span
                    className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full border transition-colors duration-200 ${
                      isDarkPreview
                        ? 'bg-[#0F52BA] border-blue-400'
                        : 'bg-slate-300 dark:bg-slate-700 border-slate-300 dark:border-slate-600'
                    }`}
                  >
                    <span
                      className={`inline-block h-3.5 w-3.5 rounded-full bg-white shadow-xs transition-transform duration-200 ${
                        isDarkPreview ? 'translate-x-4.5' : 'translate-x-0.5'
                      }`}
                    />
                  </span>
                </button>
              </div>

              <div
                className={`relative h-72 sm:h-96 rounded-2xl overflow-hidden border shadow-inner group transition-colors duration-300 ${
                  previewSurface === 'dashboard' && previewViewport !== 'desktop'
                    ? isDarkPreview
                      ? 'bg-[#070B14] border-slate-800 p-2.5 sm:p-3 flex items-center justify-center'
                      : 'bg-slate-200/80 border-slate-300 dark:border-slate-700 p-2.5 sm:p-3 flex items-center justify-center'
                    : isDarkPreview
                    ? 'bg-[#0B1120] border-slate-800'
                    : 'bg-slate-100 border-slate-200 dark:border-slate-700'
                }`}
              >
                {previewSurface === 'dashboard' ? (
                  <div
                    className={`h-full transition-all duration-300 overflow-hidden ${
                      previewViewport === 'desktop'
                        ? 'w-full'
                        : previewViewport === 'tablet'
                        ? 'w-full max-w-[440px] rounded-xl border-[3px] border-slate-700 dark:border-slate-600 shadow-2xl'
                        : 'w-full max-w-[265px] rounded-[22px] border-[5px] border-slate-800 dark:border-slate-600 shadow-2xl'
                    }`}
                  >
                    <TemplateDashboardPreview
                      template={template}
                      selectedCurrency={modalCurrency}
                      isDark={isDarkPreview}
                      viewport={previewViewport}
                    />
                  </div>
                ) : (
                  <>
                    <img
                      src={selectedImage}
                      alt={template.title}
                      className={`w-full h-full object-cover transition-all duration-300 group-hover:scale-102 ${
                        isDarkPreview ? 'brightness-90 contrast-105' : ''
                      }`}
                    />

                    {/* Free / Premium Badge */}
                    <div className="absolute top-3 left-3 flex gap-2">
                      {template.isFree ? (
                        <span className="px-3 py-1 rounded-full text-xs font-black uppercase bg-lime-400 text-slate-900 shadow-md">
                          100% Free Asset
                        </span>
                      ) : (
                        <span className="px-3 py-1 rounded-full text-xs font-black uppercase bg-[#0F52BA] text-white shadow-md">
                          Official Premium Theme
                        </span>
                      )}
                    </div>

                    {/* Video Walkthrough & Live Sandbox Buttons Overlay */}
                    <div className="absolute bottom-4 right-4 flex flex-wrap items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setIsVideoOpen(true)}
                        className="px-3.5 py-2 bg-[#0F52BA]/95 hover:bg-[#0A3D91] text-white text-xs font-extrabold rounded-xl shadow-lg flex items-center gap-1.5 backdrop-blur-xs border border-blue-400/40 transition-colors cursor-pointer"
                      >
                        <PlayCircle className="w-4 h-4 text-[#84CC16]" />
                        <span>Open Video Walkthrough</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onLivePreview(template)}
                        className="px-4 py-2 bg-slate-900/85 hover:bg-slate-900 text-white text-xs font-bold rounded-xl shadow-lg flex items-center gap-1.5 backdrop-blur-xs transition-colors cursor-pointer"
                      >
                        <Monitor className="w-3.5 h-3.5 text-[#84CC16]" />
                        <span>Launch Live Sandbox</span>
                      </button>
                    </div>
                  </>
                )}
              </div>

              {/* Thumbnails Row + Quick Action Strip when viewing Dashboard UI */}
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 overflow-x-auto pb-1">
                  {allImages.map((img, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        setSelectedImage(img);
                        setPreviewSurface('gallery');
                      }}
                      className={`w-20 h-16 rounded-xl overflow-hidden border-2 shrink-0 transition-all cursor-pointer ${
                        previewSurface === 'gallery' && selectedImage === img
                          ? 'border-[#0F52BA] ring-2 ring-blue-200 dark:ring-blue-800'
                          : 'border-slate-200 dark:border-slate-700 opacity-70 hover:opacity-100'
                      }`}
                    >
                      <img src={img} alt="Thumb" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>

                {previewSurface === 'dashboard' && (
                  <button
                    type="button"
                    onClick={() => setIsVideoOpen(true)}
                    className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-slate-700 text-xs font-bold text-[#0F52BA] dark:text-[#84CC16] border border-slate-200 dark:border-slate-700 inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
                  >
                    <PlayCircle className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Walkthrough</span>
                  </button>
                )}
              </div>

              {/* Mobile Quick Install & Direct URL QR Code Card */}
              <TemplateQrCard template={template} />
            </div>

            {/* Right Purchase & Quick Specs (5 cols) */}
            <div className="lg:col-span-5 flex flex-col justify-between space-y-5">
              <div>
                <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight leading-snug">
                  {template.title}
                </h1>
                
                <p className="mt-2 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {template.tagline}
                </p>

                {/* Tags */}
                {template.tags && template.tags.length > 0 && (
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {template.tags.map((tag) => (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => {
                          if (onTagClick) {
                            onTagClick(tag);
                            onClose();
                          }
                        }}
                        className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-[#1E293B] border border-slate-200 dark:border-slate-700 hover:border-[#0F52BA] dark:hover:border-[#84CC16] text-[10px] font-bold text-slate-600 dark:text-slate-300 cursor-pointer transition-colors"
                      >
                        #{tag}
                      </button>
                    ))}
                  </div>
                )}

                {/* Rating and Sales Metrics */}
                <div className="mt-3 flex items-center gap-4 text-xs font-semibold text-slate-600 dark:text-slate-300">
                  <button
                    type="button"
                    onClick={handleJumpToReviews}
                    className="flex items-center gap-1 text-amber-500 hover:underline cursor-pointer"
                    title="Jump to customer reviews"
                  >
                    <Star className="w-4 h-4 fill-amber-500" />
                    <span className="font-bold text-slate-900 dark:text-white tabular-nums">{template.rating}</span>
                    <span className="text-slate-500 dark:text-slate-400">({template.reviewsCount} reviews)</span>
                  </button>
                  <span>•</span>
                  <div className="flex items-center gap-1 text-slate-600 dark:text-slate-300">
                    <Download className="w-3.5 h-3.5 text-[#0F52BA] dark:text-blue-400" />
                    <span>{template.downloadsCount.toLocaleString()} installs</span>
                  </div>
                </div>

                {/* Verified Vendor Card with Live Status, Portfolio CTA & Hover Profile */}
                <div className="mt-4 p-3 bg-slate-50 dark:bg-[#1E293B]/70 rounded-xl border border-slate-200 dark:border-slate-700 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <VerifiedVendorBadge
                      vendor={template.vendor}
                      vendorLiveStatus={vendorLiveStatus}
                      compact={false}
                      onFilterByVendor={
                        onFilterByVendor
                          ? (name) => {
                              onClose();
                              onFilterByVendor(name);
                            }
                          : undefined
                      }
                    />
                    <div className="text-right shrink-0">
                      <span className="text-[11px] font-bold text-slate-700 dark:text-slate-200 block">
                        {template.vendor.salesCount.toLocaleString()} sales
                      </span>
                      <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            isVendorOnlineNow ? 'bg-emerald-500' : 'bg-amber-400'
                          }`}
                        />
                        <span>{isVendorOnlineNow ? 'Online Now' : `Avg: ${vendorResponseSla}`}</span>
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-200/80 dark:border-slate-700/80">
                    {onOpenVendorProfile && (
                      <button
                        type="button"
                        onClick={() => onOpenVendorProfile(template.vendor)}
                        className="flex-1 py-1.5 px-2.5 rounded-lg bg-white dark:bg-slate-900 hover:bg-blue-50 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[11px] font-bold text-[#0F52BA] dark:text-[#84CC16] inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <UserCheck className="w-3.5 h-3.5" />
                        <span>View Full Vendor Portfolio</span>
                      </button>
                    )}

                    {onOpenAskExpert && (
                      <button
                        type="button"
                        onClick={() => onOpenAskExpert(template)}
                        className="py-1.5 px-2.5 rounded-lg bg-slate-900 dark:bg-slate-800 hover:bg-[#0F52BA] text-white text-[11px] font-bold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <HelpCircle className="w-3.5 h-3.5 text-[#84CC16]" />
                        <span>Ask the Expert</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* Pricing / License Tier Picker (if paid) */}
                {!template.isFree && (
                  <div className="mt-4 space-y-2">
                    <label className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider block">
                      Select License Tier:
                    </label>
                    <div className="grid grid-cols-3 gap-2 text-xs">
                      <button
                        onClick={() => setSelectedLicense('single')}
                        className={`p-2.5 rounded-xl border text-center transition-all cursor-pointer ${
                          selectedLicense === 'single'
                            ? 'border-[#0F52BA] dark:border-blue-500 bg-blue-50 dark:bg-blue-950/60 text-[#0F52BA] dark:text-blue-300 font-bold shadow-xs'
                            : 'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-[#1E293B] text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        <span className="block font-bold">Single Store</span>
                        <span className="text-[11px] block text-slate-500 dark:text-slate-400">1 Workspace</span>
                      </button>

                      <button
                        onClick={() => setSelectedLicense('agency')}
                        className={`p-2.5 rounded-xl border text-center transition-all cursor-pointer ${
                          selectedLicense === 'agency'
                            ? 'border-[#0F52BA] dark:border-blue-500 bg-blue-50 dark:bg-blue-950/60 text-[#0F52BA] dark:text-blue-300 font-bold shadow-xs'
                            : 'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-[#1E293B] text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        <span className="block font-bold">Multi-Store</span>
                        <span className="text-[11px] block text-slate-500 dark:text-slate-400">5 Workspaces</span>
                      </button>

                      <button
                        onClick={() => setSelectedLicense('lifetime')}
                        className={`p-2.5 rounded-xl border text-center transition-all cursor-pointer ${
                          selectedLicense === 'lifetime'
                            ? 'border-[#0F52BA] dark:border-blue-500 bg-blue-50 dark:bg-blue-950/60 text-[#0F52BA] dark:text-blue-300 font-bold shadow-xs'
                            : 'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-[#1E293B] text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        <span className="block font-bold">Lifetime Corp</span>
                        <span className="text-[11px] block text-slate-500 dark:text-slate-400">Unlimited</span>
                      </button>
                    </div>
                  </div>
                )}

                {/* Price Display + In-Modal Currency Switcher */}
                <div className="mt-4 p-4 bg-slate-50 dark:bg-[#1E293B]/70 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-3">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <span className="text-xs text-slate-500 dark:text-slate-400 block">
                        Original Theme Cost ({modalCurrency})
                      </span>
                      <div className="flex items-baseline gap-2">
                        <span className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tabular-nums">
                          {template.isFree ? 'Free' : formatCurrency(currentPrice, modalCurrency)}
                        </span>
                        {template.originalPriceUSD && (
                          <span className="text-sm text-slate-400 line-through tabular-nums">
                            {formatCurrency(template.originalPriceUSD, modalCurrency)}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-col items-end gap-1.5">
                      <select
                        aria-label="In-Modal Currency Switcher"
                        value={modalCurrency}
                        onChange={(e) => {
                          const nextCurrency = e.target.value as CurrencyCode;
                          setModalCurrency(nextCurrency);
                          onSelectCurrency?.(nextCurrency);
                        }}
                        className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-[11px] font-bold text-slate-800 dark:text-slate-100 cursor-pointer focus:outline-hidden focus:ring-2 focus:ring-[#0F52BA]"
                      >
                        {Object.values(CURRENCIES).map((c) => (
                          <option key={c.code} value={c.code}>
                            {c.code} ({c.symbol}) · {c.name}
                          </option>
                        ))}
                      </select>

                      <span className="text-[10px] font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/50 px-2 py-0.5 rounded-md border border-emerald-200 dark:border-emerald-800">
                        ✓ Instant Digital Delivery
                      </span>
                    </div>
                  </div>

                  {typeof template.implementationCostUSD === 'number' &&
                    template.implementationCostUSD > 0 && (
                      <div className="pt-2.5 border-t border-slate-200/80 dark:border-slate-700 flex items-start justify-between gap-2 text-xs">
                        <div className="flex items-start gap-1.5">
                          <Wrench className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                          <div>
                            <span className="font-bold text-slate-800 dark:text-slate-200 block">
                              Optional Implementation Cost (Separated)
                            </span>
                            {template.implementationScope && (
                              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                                {template.implementationScope}
                              </span>
                            )}
                          </div>
                        </div>
                        <span className="font-black text-amber-700 dark:text-amber-300 shrink-0 tabular-nums">
                          +{formatCurrency(template.implementationCostUSD, modalCurrency)}
                        </span>
                      </div>
                    )}

                  <p className="text-[11px] text-slate-400">
                    Processed securely via MsmeBooks deployed gateways (Paystack, M-Pesa, Ozow, Fawry, Stripe).
                  </p>
                </div>

                {/* Vendor Special Offers Section */}
                {specialOffers.length > 0 && (
                  <div className="mt-4 p-3.5 rounded-2xl bg-gradient-to-br from-amber-50/90 to-lime-50/70 dark:from-amber-950/35 dark:to-lime-950/20 border border-amber-200 dark:border-amber-800/70 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider text-amber-900 dark:text-amber-300">
                        <Gift className="w-3.5 h-3.5 text-amber-600 dark:text-[#84CC16]" />
                        <span>Vendor Special Offers</span>
                      </span>
                      <span className="text-[10px] font-bold text-amber-800/80 dark:text-amber-400">
                        {specialOffers.length} active
                      </span>
                    </div>

                    <div className="space-y-2">
                      {specialOffers.map((offer) => (
                        <div
                          key={offer.id}
                          className="p-2.5 rounded-xl bg-white/90 dark:bg-slate-900/90 border border-amber-200/80 dark:border-slate-700 space-y-1 text-xs"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-1.5">
                            <span className="font-extrabold text-slate-900 dark:text-white">
                              {offer.title}
                            </span>
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-[#84CC16] text-[#0A3D91]">
                              {offer.discountText}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-snug">
                            {offer.description}
                          </p>
                          <div className="flex flex-wrap items-center gap-2 pt-0.5 text-[10px] font-bold">
                            {offer.promoCode && (
                              <span className="px-2 py-0.5 rounded bg-blue-50 dark:bg-blue-950 text-[#0F52BA] dark:text-[#84CC16] font-mono border border-blue-200 dark:border-blue-800">
                                Code: {offer.promoCode}
                              </span>
                            )}
                            {offer.validUntil && (
                              <span className="text-slate-400">Valid: {offer.validUntil}</span>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

              </div>

              {/* Action Buttons */}
              <div className="space-y-2 pt-2">
                {template.isFree ? (
                  <button
                    onClick={() => onInstallDirect(template)}
                    className="w-full py-3.5 bg-[#0F52BA] hover:bg-[#0A3D91] text-white text-sm font-black rounded-xl shadow-lg flex items-center justify-center gap-2 transition-all cursor-pointer"
                  >
                    <Link2 className="w-4 h-4 text-[#84CC16]" />
                    <span>Connect Free with MsmeBooks Back Office Tools</span>
                  </button>
                ) : (
                  <>
                    <button
                      onClick={() => onAddToCart(template, selectedLicense)}
                      disabled={isInCart}
                      className={`w-full py-3.5 text-sm font-black rounded-xl shadow-md flex items-center justify-center gap-2 transition-all ${
                        isInCart
                          ? 'bg-emerald-600 text-white cursor-default'
                          : 'bg-[#0F52BA] hover:bg-[#0A3D91] text-white cursor-pointer'
                      }`}
                    >
                      {isInCart ? (
                        <>
                          <Check className="w-4 h-4 text-[#84CC16]" />
                          <span>Added to Shopping Cart</span>
                        </>
                      ) : (
                        <>
                          <ShoppingCart className="w-4 h-4 text-[#84CC16]" />
                          <span>Add to Cart ({formatCurrency(currentPrice, modalCurrency)})</span>
                        </>
                      )}
                    </button>

                    <button
                      onClick={() => onInstallDirect(template)}
                      className="w-full py-2.5 bg-white dark:bg-[#1E293B] hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs font-bold rounded-xl border border-slate-300 dark:border-slate-700 flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <Zap className="w-3.5 h-3.5 text-[#0F52BA] dark:text-blue-400" />
                      <span>Test in MsmeBooks Sandbox</span>
                    </button>
                  </>
                )}

                <a
                  href={shareViaWhatsAppUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Share ${template.title} preview link via WhatsApp`}
                  title="Send a template preview link to a contact via WhatsApp"
                  className="w-full py-2.5 px-4 bg-emerald-50 dark:bg-emerald-950/50 hover:bg-[#16A34A] text-emerald-700 hover:text-white dark:text-emerald-300 dark:hover:text-white text-xs font-extrabold rounded-xl border border-emerald-200 dark:border-emerald-700 flex items-center justify-center gap-2 transition-colors"
                >
                  <MessageCircle className="w-4 h-4 shrink-0" />
                  <span>Share via WhatsApp</span>
                  <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                </a>
              </div>

            </div>

          </div>

          {/* Tabbed In-Depth Information Section */}
          <div ref={tabsSectionRef} className="pt-6 border-t border-slate-200 dark:border-slate-800">
            {/* Tabs Header */}
            <div className="flex items-center gap-4 border-b border-slate-200 dark:border-slate-800 text-xs font-bold text-slate-600 dark:text-slate-400 pb-2 overflow-x-auto">
              <button
                onClick={() => setActiveTab('overview')}
                className={`pb-2 border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
                  activeTab === 'overview' ? 'text-[#0F52BA] dark:text-blue-400 border-[#0F52BA] dark:border-blue-400' : 'border-transparent hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Overview & Description
              </button>
              <button
                onClick={() => setActiveTab('features')}
                className={`pb-2 border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
                  activeTab === 'features' ? 'text-[#0F52BA] dark:text-blue-400 border-[#0F52BA] dark:border-blue-400' : 'border-transparent hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Features & Modules ({template.features.length})
              </button>
              <button
                onClick={() => setActiveTab('tech')}
                className={`pb-2 border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
                  activeTab === 'tech' ? 'text-[#0F52BA] dark:text-blue-400 border-[#0F52BA] dark:border-blue-400' : 'border-transparent hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Technical Specifications
              </button>
              <button
                onClick={() => setActiveTab('changelog')}
                className={`pb-2 border-b-2 transition-colors whitespace-nowrap cursor-pointer inline-flex items-center gap-1 ${
                  activeTab === 'changelog' ? 'text-[#0F52BA] dark:text-blue-400 border-[#0F52BA] dark:border-blue-400' : 'border-transparent hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <History className="w-3.5 h-3.5" />
                <span>Version History ({versionHistory.length})</span>
              </button>
              <button
                onClick={() => setActiveTab('reviews')}
                className={`pb-2 border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
                  activeTab === 'reviews' ? 'text-[#0F52BA] dark:text-blue-400 border-[#0F52BA] dark:border-blue-400' : 'border-transparent hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Reviews ({template.reviewsCount})
              </button>
              <button
                onClick={() => setActiveTab('faq')}
                className={`pb-2 border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
                  activeTab === 'faq' ? 'text-[#0F52BA] dark:text-blue-400 border-[#0F52BA] dark:border-blue-400' : 'border-transparent hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                FAQ & Installation
              </button>
            </div>

            {/* Tab Contents */}
            <div className="py-6 text-sm text-slate-700 dark:text-slate-300">
              
              {/* Tab 1: Overview */}
              {activeTab === 'overview' && (
                <div className="space-y-6">
                  <div>
                    <h3 className="text-base font-bold text-slate-900 dark:text-white mb-2">About this Template</h3>
                    <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                      {template.longDescription}
                    </p>
                  </div>

                  {/* D3 Radial Reliability Metrics */}
                  <ReliabilityGauges
                    vendor={template.vendor}
                    vendorLiveStatus={vendorLiveStatus}
                  />

                  {/* Technological Stack (Grouped Clickable Pills) */}
                  <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 dark:bg-[#1E293B]/60 border border-slate-200 dark:border-slate-700 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Cpu className="w-4 h-4 text-[#0F52BA] dark:text-[#84CC16]" />
                        <h4 className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-wider">
                          Technological Stack
                        </h4>
                      </div>
                      <span className="text-[11px] text-slate-500 dark:text-slate-400">
                        Click any tag pill to filter marketplace templates
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      {techStackGroups.map((group) => (
                        <div
                          key={group.id}
                          className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-700 space-y-2"
                        >
                          <span className="text-[10px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400 block">
                            {group.label}
                          </span>
                          <div className="flex flex-wrap gap-1.5">
                            {group.items.map((item) => (
                              <button
                                key={`${group.id}-${item.label}`}
                                type="button"
                                onClick={() => {
                                  if (onTagClick) {
                                    onTagClick(item.searchTag);
                                    onClose();
                                  }
                                }}
                                className={`px-2 py-1 rounded-full text-[11px] font-bold border transition-colors cursor-pointer ${
                                  item.kind === 'module'
                                    ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800 hover:border-emerald-400'
                                    : item.kind === 'api'
                                    ? 'bg-blue-50 dark:bg-blue-950/60 text-[#0F52BA] dark:text-sky-300 border-blue-200 dark:border-blue-800 hover:border-blue-400'
                                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-[#0F52BA] dark:hover:border-[#84CC16]'
                                }`}
                              >
                                {item.label}
                              </button>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Usage Tips Accordion */}
                  <div className="rounded-2xl border border-slate-200 dark:border-slate-700 overflow-hidden">
                    <button
                      type="button"
                      onClick={() => setIsUsageTipsOpen((prev) => !prev)}
                      aria-expanded={isUsageTipsOpen}
                      className="w-full p-4 bg-slate-50 dark:bg-[#1E293B]/80 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-between gap-2 text-left cursor-pointer transition-colors"
                    >
                      <div className="flex items-center gap-2">
                        <Lightbulb className="w-4 h-4 text-amber-500 shrink-0" />
                        <span className="text-xs font-black uppercase tracking-wider text-slate-900 dark:text-white">
                          Usage Tips &amp; Rollout Best Practices ({usageTips.length})
                        </span>
                      </div>
                      {isUsageTipsOpen ? (
                        <ChevronUp className="w-4 h-4 text-slate-500" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-slate-500" />
                      )}
                    </button>

                    {isUsageTipsOpen && (
                      <div className="p-4 bg-white dark:bg-[#0F172A] border-t border-slate-200 dark:border-slate-700 space-y-2">
                        {usageTips.map((tip, idx) => (
                          <div
                            key={idx}
                            className="flex items-start gap-2.5 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200/70 dark:border-slate-800 text-xs"
                          >
                            <span className="w-5 h-5 rounded-full bg-[#0F52BA] text-white text-[10px] font-black flex items-center justify-center shrink-0 mt-0.5">
                              {idx + 1}
                            </span>
                            <p className="text-slate-700 dark:text-slate-300 leading-relaxed">{tip}</p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Tab 2: Key Features */}
              {activeTab === 'features' && (
                <div className="space-y-4">
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">Commercial Capabilities</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {template.features.map((feat, idx) => (
                      <div key={idx} className="p-3 bg-slate-50 dark:bg-[#1E293B]/60 rounded-xl border border-slate-200 dark:border-slate-700 flex items-start gap-2.5">
                        <div className="p-1 rounded-md bg-lime-100 dark:bg-lime-950/60 text-lime-800 dark:text-[#84CC16] shrink-0 mt-0.5">
                          <Check className="w-3.5 h-3.5 font-black" />
                        </div>
                        <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 leading-snug">{feat}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Tab 3: Tech Specs */}
              {activeTab === 'tech' && (
                <div className="space-y-5">
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">Technical Specifications</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                    <div className="p-3 bg-slate-50 dark:bg-[#1E293B]/60 rounded-xl border border-slate-200 dark:border-slate-700 space-y-2">
                      <div className="flex justify-between py-1 border-b border-slate-200/60 dark:border-slate-700">
                        <span className="text-slate-500 dark:text-slate-400 font-medium">Framework & Engine</span>
                        <span className="font-bold text-slate-900 dark:text-white">{template.techSpecs.framework}</span>
                      </div>
                      <div className="flex justify-between py-1 border-b border-slate-200/60 dark:border-slate-700">
                        <span className="text-slate-500 dark:text-slate-400 font-medium">Responsive Layout</span>
                        <span className="font-bold text-emerald-700 dark:text-emerald-400">Mobile, Tablet, Desktop (100%)</span>
                      </div>
                      <div className="flex justify-between py-1 border-b border-slate-200/60 dark:border-slate-700">
                        <span className="text-slate-500 dark:text-slate-400 font-medium">Drag-and-Drop Studio</span>
                        <span className="font-bold text-slate-900 dark:text-white">{template.techSpecs.dragAndDrop ? 'Supported' : 'Standard'}</span>
                      </div>
                      <div className="flex justify-between py-1">
                        <span className="text-slate-500 dark:text-slate-400 font-medium">SEO Optimized Metadata</span>
                        <span className="font-bold text-emerald-700 dark:text-emerald-400">Yes (Schema.org / OpenGraph)</span>
                      </div>
                    </div>

                    <div className="p-3 bg-slate-50 dark:bg-[#1E293B]/60 rounded-xl border border-slate-200 dark:border-slate-700 space-y-2">
                      <div className="flex justify-between py-1 border-b border-slate-200/60 dark:border-slate-700">
                        <span className="text-slate-500 dark:text-slate-400 font-medium">Current Version</span>
                        <span className="font-bold text-slate-900 dark:text-white">v{template.version}</span>
                      </div>
                      <div className="flex justify-between py-1 border-b border-slate-200/60 dark:border-slate-700">
                        <span className="text-slate-500 dark:text-slate-400 font-medium">Last Update</span>
                        <span className="font-bold text-slate-900 dark:text-white">{template.lastUpdated}</span>
                      </div>
                      <div className="flex justify-between py-1">
                        <span className="text-slate-500 dark:text-slate-400 font-medium">Files Included</span>
                        <span className="font-bold text-slate-900 dark:text-white">{template.techSpecs.filesIncluded.join(', ')}</span>
                      </div>
                    </div>
                  </div>

                  {/* Technological Stack grouped breakdown inside Tech tab as well */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    {techStackGroups.map((group) => (
                      <div
                        key={`tech-${group.id}`}
                        className="p-3 rounded-xl bg-slate-50 dark:bg-[#1E293B]/60 border border-slate-200 dark:border-slate-700 space-y-2"
                      >
                        <span className="text-[10px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400 block">
                          {group.label}
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {group.items.map((item) => (
                            <button
                              key={`tech-item-${item.label}`}
                              type="button"
                              onClick={() => {
                                if (onTagClick) {
                                  onTagClick(item.searchTag);
                                  onClose();
                                }
                              }}
                              className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-[#0F52BA] cursor-pointer"
                            >
                              {item.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Tab 3b: Version History & Update Alerts */}
              {activeTab === 'changelog' && (
                <div className="space-y-4">
                  <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#1E293B]/70 border border-slate-200 dark:border-slate-700 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="text-base font-bold text-slate-900 dark:text-white">
                        Release &amp; Version History
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Latest release v{template.version} · Updated {template.lastUpdated}
                      </p>
                    </div>

                    <div className="flex items-center gap-2.5">
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700 dark:text-slate-200">
                        <BellRing
                          className={`w-4 h-4 ${
                            isUpdateNotifyEnabled
                              ? 'text-[#0F52BA] dark:text-[#84CC16]'
                              : 'text-slate-400'
                          }`}
                        />
                        <span>Notify me of updates</span>
                      </span>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={isUpdateNotifyEnabled}
                        onClick={handleToggleUpdateNotifications}
                        className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ${
                          isUpdateNotifyEnabled
                            ? 'bg-[#0F52BA] dark:bg-[#84CC16]'
                            : 'bg-slate-300 dark:bg-slate-600'
                        }`}
                      >
                        <span
                          className={`inline-block h-4 w-4 rounded-full bg-white shadow-sm transition-transform duration-200 ${
                            isUpdateNotifyEnabled ? 'translate-x-4' : 'translate-x-0'
                          }`}
                        />
                      </button>
                    </div>
                  </div>

                  <div className="space-y-3">
                    {versionHistory.map((entry) => (
                      <div
                        key={entry.version}
                        className="p-4 rounded-2xl bg-white dark:bg-[#1E293B]/60 border border-slate-200 dark:border-slate-700 space-y-2"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-sm font-black text-[#0F52BA] dark:text-[#84CC16]">
                              v{entry.version}
                            </span>
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase ${
                                entry.type === 'major'
                                  ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300'
                                  : entry.type === 'minor'
                                  ? 'bg-blue-100 dark:bg-blue-950/60 text-[#0F52BA] dark:text-sky-300'
                                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                              }`}
                            >
                              {entry.type} release
                            </span>
                          </div>
                          <span className="text-xs font-semibold text-slate-400">{entry.date}</span>
                        </div>
                        <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300 pl-1">
                          {entry.notes.map((note, idx) => (
                            <li key={idx} className="flex items-start gap-2">
                              <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-[#84CC16] shrink-0 mt-0.5" />
                              <span>{note}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Tab 4: Reviews */}
              {activeTab === 'reviews' && (
                <div className="space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="text-base font-bold text-slate-900 dark:text-white">
                        Verified Customer Reviews
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {isPurchased
                          ? 'You own a verified license for this template and can rate or share feedback.'
                          : 'Only verified purchasers or installers can submit ratings and reviews.'}
                      </p>
                    </div>

                    {isPurchased && onOpenLeaveReview ? (
                      <button
                        type="button"
                        onClick={() => onOpenLeaveReview(template)}
                        className="px-4 py-2 rounded-xl bg-[#0F52BA] hover:bg-[#0A3D91] text-white text-xs font-extrabold shadow-xs flex items-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <MessageSquarePlus className="w-4 h-4 text-[#84CC16]" />
                        <span>{hasUserReviewed ? 'Edit Your Review' : 'Leave a Review'}</span>
                      </button>
                    ) : (
                      <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                        Purchase or install to leave a review
                      </span>
                    )}
                  </div>

                  {/* Average Rating & Star Distribution Summary */}
                  <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 dark:bg-[#1E293B]/70 border border-slate-200 dark:border-slate-700 grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
                    <div className="md:col-span-4 flex flex-col items-center md:items-start text-center md:text-left border-b md:border-b-0 md:border-r border-slate-200 dark:border-slate-700 pb-4 md:pb-0 md:pr-5">
                      <span className="text-4xl font-black text-slate-900 dark:text-white tabular-nums leading-none">
                        {template.rating.toFixed(2)}
                      </span>
                      <div className="mt-2 flex items-center gap-1">
                        {[1, 2, 3, 4, 5].map((starIdx) => (
                          <Star
                            key={starIdx}
                            className={`w-4 h-4 ${
                              starIdx <= Math.round(template.rating)
                                ? 'text-amber-500 fill-amber-400'
                                : 'text-slate-300 dark:text-slate-600'
                            }`}
                          />
                        ))}
                      </div>
                      <p className="mt-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400 tabular-nums">
                        Based on {template.reviewsCount.toLocaleString()} verified ratings
                      </p>
                    </div>

                    <div className="md:col-span-8 space-y-1.5">
                      {ratingBreakdown.map((row) => (
                        <div key={row.star} className="flex items-center gap-2.5 text-xs">
                          <span className="w-10 font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1 tabular-nums shrink-0">
                            {row.star}
                            <Star className="w-3 h-3 text-amber-500 fill-amber-400" />
                          </span>
                          <svg
                            viewBox="0 0 100 8"
                            preserveAspectRatio="none"
                            aria-hidden="true"
                            className="flex-1 h-2 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden"
                          >
                            <rect
                              x="0"
                              y="0"
                              width={row.percent}
                              height="8"
                              rx="4"
                              className="fill-amber-400 transition-all duration-300"
                            />
                          </svg>
                          <span className="w-10 text-right text-[11px] font-semibold text-slate-500 dark:text-slate-400 tabular-nums">
                            {row.percent}%
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Review Filter Controls */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
                      Customer Feedback ({filteredReviews.length})
                    </span>
                    <div className="flex items-center gap-1.5 text-[11px] font-bold">
                      {[
                        { id: 'all', label: 'All Ratings' },
                        { id: 5, label: '5 Stars' },
                        { id: 4, label: '4 Stars' },
                        { id: 3, label: '3★ & Below' },
                      ].map((opt) => {
                        const active = reviewStarFilter === opt.id;
                        return (
                          <button
                            key={String(opt.id)}
                            type="button"
                            onClick={() => setReviewStarFilter(opt.id as 'all' | 5 | 4 | 3)}
                            className={`px-2.5 py-1 rounded-lg border transition-colors cursor-pointer ${
                              active
                                ? 'bg-[#0F52BA] text-white border-[#0F52BA]'
                                : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700'
                            }`}
                          >
                            {opt.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Customer Feedback Cards */}
                  {filteredReviews.length === 0 ? (
                    <div className="p-6 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 text-center text-xs text-slate-500 dark:text-slate-400">
                      No written reviews match the selected star filter.
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {filteredReviews.map((rev) => (
                        <div
                          key={rev.id}
                          className="p-4 bg-slate-50 dark:bg-[#1E293B]/60 rounded-xl border border-slate-200 dark:border-slate-700 space-y-2"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex flex-wrap items-center gap-2">
                              <div className="flex items-center gap-0.5" aria-label={`${rev.rating} out of 5 stars`}>
                                {[1, 2, 3, 4, 5].map((s) => (
                                  <Star
                                    key={s}
                                    className={`w-3.5 h-3.5 ${
                                      s <= Math.round(rev.rating)
                                        ? 'text-amber-500 fill-amber-400'
                                        : 'text-slate-300 dark:text-slate-600'
                                    }`}
                                  />
                                ))}
                              </div>
                              <span className="font-bold text-xs text-slate-900 dark:text-white">
                                {rev.author}
                              </span>
                              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                                ({rev.company})
                              </span>
                              {rev.verified && (
                                <span className="text-[10px] bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 font-semibold px-1.5 py-0.5 rounded">
                                  Verified Purchase
                                </span>
                              )}
                            </div>
                            <span className="text-[11px] text-slate-400">{rev.date}</span>
                          </div>
                          <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                            &ldquo;{rev.comment}&rdquo;
                          </p>
                          {rev.developerResponse && (
                            <div
                              className="mt-3 ml-1 sm:ml-4 p-3.5 rounded-xl bg-blue-50/70 dark:bg-blue-950/35 border border-blue-200/80 dark:border-blue-800/70 border-l-4 border-l-[#0F52BA] dark:border-l-[#84CC16] space-y-2"
                              aria-label="Verified Vendor Response"
                            >
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <div className="flex flex-wrap items-center gap-2 min-w-0">
                                  <CornerDownRight className="w-3.5 h-3.5 text-[#0F52BA] dark:text-[#84CC16] shrink-0" />
                                  <img
                                    src={template.vendor.avatar}
                                    alt={template.vendor.name}
                                    className="w-5 h-5 rounded-md object-cover border border-blue-200 dark:border-blue-700 shrink-0"
                                  />
                                  <span className="text-xs font-extrabold text-slate-900 dark:text-white truncate">
                                    {template.vendor.name}
                                  </span>
                                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#0F52BA] dark:bg-blue-900 text-white dark:text-[#84CC16] border border-[#0F52BA] dark:border-[#84CC16]/40 text-[10px] font-extrabold tracking-wide shrink-0">
                                    <ShieldCheck className="w-3 h-3 text-[#84CC16] shrink-0" />
                                    <span>Verified Vendor Response</span>
                                  </span>
                                </div>

                                <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 shrink-0">
                                  {rev.developerResponseDate ||
                                    (template.vendor.averageResponseTime
                                      ? `Replied in ~${template.vendor.averageResponseTime}`
                                      : 'Official Author Reply')}
                                </span>
                              </div>

                              <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed pl-5">
                                {rev.developerResponse}
                              </p>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Tab 5: FAQ & Installation */}
              {activeTab === 'faq' && (
                <div className="space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#1E293B]/60 border border-slate-200 dark:border-slate-700 space-y-1">
                      <span className="text-[10px] font-black uppercase tracking-wider text-[#0F52BA] dark:text-[#84CC16]">
                        Step 1 · Workspace Sync
                      </span>
                      <p className="text-xs font-bold text-slate-900 dark:text-white">
                        1-Click MsmeBooks Binding
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        Automatically maps {template.compatibleModules.slice(0, 2).join(' & ')} endpoints.
                      </p>
                    </div>
                    <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#1E293B]/60 border border-slate-200 dark:border-slate-700 space-y-1">
                      <span className="text-[10px] font-black uppercase tracking-wider text-[#0F52BA] dark:text-[#84CC16]">
                        Step 2 · Brand Tokens
                      </span>
                      <p className="text-xs font-bold text-slate-900 dark:text-white">
                        Logo, Palette &amp; Currency
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        {template.techSpecs.documentation}
                      </p>
                    </div>
                    <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#1E293B]/60 border border-slate-200 dark:border-slate-700 space-y-1">
                      <span className="text-[10px] font-black uppercase tracking-wider text-[#0F52BA] dark:text-[#84CC16]">
                        Step 3 · Author Support
                      </span>
                      <p className="text-xs font-bold text-slate-900 dark:text-white">
                        Avg Reply: {template.vendor.averageResponseTime || '1.8 hrs'}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        Direct Q&amp;A and onboarding assistance from {template.vendor.name}.
                      </p>
                    </div>
                  </div>

                  {/* Vendor Profile FAQ Section inside FAQ Tab */}
                  {renderFaqSection(false)}
                </div>
              )}

            </div>
          </div>

          {/* Dedicated Vendor Profile FAQ Section visible directly within the modal */}
          {activeTab !== 'faq' && (
            <section
              aria-label="Frequently Asked Questions"
              className="mt-8 pt-6 border-t border-slate-200 dark:border-slate-800"
            >
              {renderFaqSection(true)}
            </section>
          )}

          {/* More from this Vendor Cross-Sell Carousel */}
          {visibleVendorCards.length > 0 && (
            <section
              aria-label="More from this Vendor"
              className="mt-8 pt-6 border-t border-slate-200 dark:border-slate-800 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
                    More from this Vendor
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {sameVendorCount >= 3
                      ? `Top-rated templates created by ${template.vendor.name}`
                      : sameVendorCount > 0
                      ? `More from ${template.vendor.name} alongside complementary high-rated templates`
                      : `High-rated ecosystem templates tailored for ${template.industry}`}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  {vendorCarouselPool.length > 3 && (
                    <div className="inline-flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-lg border border-slate-200 dark:border-slate-700">
                      <button
                        type="button"
                        onClick={() =>
                          setVendorSlideIndex(
                            (prev) =>
                              (prev - 1 + vendorCarouselPool.length) %
                              vendorCarouselPool.length
                          )
                        }
                        aria-label="Previous templates from this vendor"
                        className="p-1 rounded hover:bg-white dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <span className="text-[11px] font-bold text-slate-600 dark:text-slate-300 px-1.5 tabular-nums">
                        {vendorSlideIndex + 1}/{vendorCarouselPool.length}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setVendorSlideIndex(
                            (prev) => (prev + 1) % vendorCarouselPool.length
                          )
                        }
                        aria-label="Next templates from this vendor"
                        className="p-1 rounded hover:bg-white dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  )}

                  {onFilterByVendor && (
                    <button
                      type="button"
                      onClick={() => {
                        onFilterByVendor(template.vendor.name);
                        onClose();
                      }}
                      className="text-xs font-bold text-[#0F52BA] dark:text-[#84CC16] hover:underline inline-flex items-center gap-1 whitespace-nowrap cursor-pointer"
                    >
                      <span>View all by {template.vendor.name}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {visibleVendorCards.map((item) => {
                  const isSameCreator =
                    item.vendor.id === template.vendor.id ||
                    item.vendor.name === template.vendor.name;

                  return (
                    <div
                      key={item.id}
                      className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-[#1E293B]/60 hover:border-[#0F52BA] dark:hover:border-[#84CC16] transition-all flex flex-col justify-between overflow-hidden group"
                    >
                      <div>
                        <div
                          onClick={() => onSelectTemplate?.(item)}
                          className={`relative aspect-[16/10] bg-slate-200 dark:bg-slate-800 overflow-hidden ${
                            onSelectTemplate ? 'cursor-pointer' : ''
                          }`}
                        >
                          <img
                            src={item.thumbnail}
                            alt={item.title}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                        </div>

                        <div className="p-3.5 space-y-1.5">
                          <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                            <span className="truncate font-semibold text-[#0F52BA] dark:text-sky-400">
                              {item.industry}
                            </span>
                            <span className="inline-flex items-center gap-1 font-bold text-slate-700 dark:text-slate-200 shrink-0 tabular-nums">
                              <Star className="w-3 h-3 text-amber-500 fill-amber-500" />
                              {item.rating}
                            </span>
                          </div>

                          <h4
                            onClick={() => onSelectTemplate?.(item)}
                            className={`text-sm font-bold text-slate-900 dark:text-white line-clamp-1 group-hover:text-[#0F52BA] dark:group-hover:text-[#84CC16] transition-colors ${
                              onSelectTemplate ? 'cursor-pointer' : ''
                            }`}
                          >
                            {item.title}
                          </h4>

                          <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-1">
                            {item.tagline}
                          </p>

                          <p className="text-[11px] text-slate-400 dark:text-slate-500 truncate">
                            {isSameCreator
                              ? `By ${item.vendor.name}`
                              : `By ${item.vendor.name} · Partner pick`}
                          </p>
                        </div>
                      </div>

                      <div className="px-3.5 pb-3.5 pt-2 border-t border-slate-200/70 dark:border-slate-700/70 flex items-center justify-between gap-2">
                        <span className="text-sm font-black text-slate-900 dark:text-white tabular-nums">
                          {item.isFree
                            ? 'Free'
                            : formatCurrency(item.priceUSD, modalCurrency)}
                        </span>

                        <div className="flex items-center gap-1.5">
                          {onSelectTemplate && (
                            <button
                              type="button"
                              onClick={() => onSelectTemplate(item)}
                              className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold border border-slate-200 dark:border-slate-700 transition-colors cursor-pointer whitespace-nowrap"
                            >
                              Explore
                            </button>
                          )}
                          {item.isFree ? (
                            <button
                              type="button"
                              onClick={() => onInstallDirect(item)}
                              className="px-2.5 py-1.5 rounded-lg bg-[#0F52BA] hover:bg-[#0A3D91] text-white text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
                            >
                              Install
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => onAddToCart(item, 'single')}
                              className="px-2.5 py-1.5 rounded-lg bg-[#0F52BA] hover:bg-[#0A3D91] text-white text-xs font-bold inline-flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap"
                            >
                              <ShoppingCart className="w-3 h-3 text-[#84CC16]" />
                              <span>Add</span>
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* Also for your industry bottom section */}
          {alsoForIndustryTemplates.length > 0 && (
            <section
              aria-label="Also for your industry"
              className="mt-8 pt-6 border-t border-slate-200 dark:border-slate-800 space-y-4"
            >
              <div>
                <h3 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
                  Also for your industry ({template.industry})
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Top-performing {template.industry} templates rated highest by MsmeBooks businesses
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {alsoForIndustryTemplates.map((indItem) => (
                  <div
                    key={`ind-${indItem.id}`}
                    onClick={() => onSelectTemplate?.(indItem)}
                    className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#1E293B]/60 hover:border-[#0F52BA] dark:hover:border-[#84CC16] transition-all flex items-center gap-3 cursor-pointer"
                  >
                    <img
                      src={indItem.thumbnail}
                      alt={indItem.title}
                      className="w-16 h-14 rounded-lg object-cover border border-slate-200 dark:border-slate-700 shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <h4 className="text-xs font-extrabold text-slate-900 dark:text-white line-clamp-1">
                        {indItem.title}
                      </h4>
                      <div className="mt-1 flex items-center gap-2 text-[11px]">
                        <span className="font-black text-[#0F52BA] dark:text-[#84CC16] tabular-nums">
                          {indItem.isFree
                            ? 'Free'
                            : formatCurrency(indItem.priceUSD, modalCurrency)}
                        </span>
                        <span className="text-slate-400">•</span>
                        <span className="inline-flex items-center gap-0.5 font-bold text-slate-700 dark:text-slate-200">
                          <Star className="w-3 h-3 text-amber-500 fill-amber-500" />
                          {indItem.rating}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

        </div>

      </div>

      {isVideoOpen && (
        <VideoWalkthroughModal
          template={template}
          onClose={() => setIsVideoOpen(false)}
          onOpenLivePreview={onLivePreview}
        />
      )}

      <ShareTemplateModal
        isOpen={isShareModalOpen}
        onClose={() => setIsShareModalOpen(false)}
        template={template}
        selectedCurrency={modalCurrency}
        initialIncludeReferral={shareIncludeReferral}
      />

      <AskVendorChatWidget template={template} selectedCurrency={modalCurrency} />
    </div>
  );
};
