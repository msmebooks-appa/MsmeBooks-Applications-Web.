import React, { useState, useMemo, useRef, useEffect } from 'react';
import { MarketplaceApp, WorkspaceProfile } from '../types/marketplace';
import { DynamicIcon } from './DynamicIcon';
import {
  Sparkles,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  Star,
  Check,
  CheckCircle2,
  ArrowRight,
  SlidersHorizontal,
  Store,
  Layers,
  Zap,
  Info,
  Bell,
  BellRing,
} from 'lucide-react';
import { useCurrency } from '../context/CurrencyContext';
import { useLanguage } from '../context/LanguageContext';

export interface RecommendationMatch {
  app: MarketplaceApp;
  score: number;
  matchPercentage: number;
  synergyTitle: string;
  synergyReason: string;
  synergyApp?: string;
  matchedTags: string[];
  isTopPick: boolean;
}

interface RecommendedAppsSectionProps {
  apps: MarketplaceApp[];
  installedAppIds: string[];
  workspace?: WorkspaceProfile;
  onViewDetails: (app: MarketplaceApp) => void;
  onToggleInstall: (app: MarketplaceApp) => void;
  onFilterRecommended?: () => void;
  isRecommendedFilterActive?: boolean;
  notifiedAppIds?: string[];
  onNotifyMe?: (app: MarketplaceApp) => void;
}

export const RecommendedAppsSection: React.FC<RecommendedAppsSectionProps> = ({
  apps,
  installedAppIds,
  workspace,
  onViewDetails,
  onToggleInstall,
  onFilterRecommended,
  isRecommendedFilterActive = false,
  notifiedAppIds = [],
  onNotifyMe,
}) => {
  const { formatAppPrice, getSubscriptionPricing } = useCurrency();
  const { t, tCategory } = useLanguage();
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [connectingAppId, setConnectingAppId] = useState<string | null>(null);
  const [selectedIndustryFilter, setSelectedIndustryFilter] = useState<string>('All Stack Matches');
  const [viewMode, setViewMode] = useState<'carousel' | 'grid'>('carousel');
  const [activeCarouselDot, setActiveCarouselDot] = useState<number>(0);

  const activeIndustry = workspace?.industry || 'Retail and Supermarkets';
  const userIndustryTags = useMemo(() => {
    return workspace?.industryTags && workspace.industryTags.length > 0
      ? workspace.industryTags
      : ['Retail and Supermarkets', 'Wholesale and Distribution', 'Point of Sale (POS)'];
  }, [workspace?.industryTags]);

  const dynamicFilterPills = useMemo(() => {
    const base = ['All Stack Matches', activeIndustry];
    userIndustryTags.forEach((tag) => {
      if (!base.some((b) => b.toLowerCase() === tag.toLowerCase())) {
        base.push(tag);
      }
    });
    if (!base.includes('Inventory & Logistics')) {
      base.push('Inventory & Logistics');
    }
    return base;
  }, [activeIndustry, userIndustryTags]);

  // Compute recommendation matches based on installed apps and business industry tags
  const recommendationMatches = useMemo<RecommendationMatch[]>(() => {
    const installedSet = new Set(installedAppIds);
    const hasPaystack = installedSet.has('paystack-payments') || installedSet.has('flutterwave-global-payments');
    const hasWarehouse = installedSet.has('multi-warehouse-operations');
    const hasWhatsApp = installedSet.has('whatsapp-business-connector');
    const hasAiAnalyst = installedSet.has('ai-business-analyst');

    const results: RecommendationMatch[] = [];

    // Consider all candidate apps that are NOT yet installed
    apps.forEach((app) => {
      if (installedSet.has(app.id)) return;

      let score = 0;
      let synergyTitle = 'Industry Workflow Fit';
      let synergyReason = `Specially engineered for ${activeIndustry} operational workflows.`;
      let synergyApp: string | undefined = undefined;
      const matchedTags: string[] = [];

      // 1. Direct Primary Industry Tag Match
      if (app.industryTags.some((tag) => tag.toLowerCase() === activeIndustry.toLowerCase())) {
        score += 35;
        matchedTags.push(activeIndustry);
      }

      // 2. Secondary Industry Tags Overlap
      userIndustryTags.forEach((userTag) => {
        if (app.industryTags.some((tag) => tag.toLowerCase() === userTag.toLowerCase())) {
          score += 15;
          if (!matchedTags.includes(userTag)) {
            matchedTags.push(userTag);
          }
        }
      });

      // 3. Installed Apps Synergy Mappings
      // A. Synergy with Paystack / Payment Gateways
      if (hasPaystack) {
        if (app.category === 'Point of Sale (POS)' || app.id.includes('pos')) {
          score += 32;
          synergyTitle = 'Payment & POS Hardware Pairing';
          synergyReason = 'Syncs cashier checkout registers directly with Paystack payment rails for instant ledger matching.';
          synergyApp = 'Paystack Payments';
        } else if (app.category === 'Tax and E-invoicing' || app.id.includes('firs') || app.id.includes('tax')) {
          score += 28;
          synergyTitle = 'FIRS VAT & Statutory Filing';
          synergyReason = 'Automatically stamps statutory QR codes on digital receipts processed via your Paystack terminal.';
          synergyApp = 'Paystack Payments';
        } else if (app.category === 'Customer Loyalty and Rewards' || app.id.includes('loyalty')) {
          score += 24;
          synergyTitle = 'Customer Cashback Rewards';
          synergyReason = 'Accrues repeat customer reward points on every card, transfer, and checkout payment.';
          synergyApp = 'Paystack Payments';
        }
      }

      // B. Synergy with Multi-Warehouse & Inventory
      if (hasWarehouse) {
        if (app.id === 'barcode-batch-expiry' || app.category === 'Inventory and Warehouse') {
          score += 35;
          synergyTitle = 'Batch & FIFO Expiry Defense';
          synergyReason = 'Protects perishable food and supermarket inventory across all your multi-location depots.';
          synergyApp = 'Multi-Warehouse Operations';
        } else if (app.category === 'Logistics and Delivery' || app.id.includes('van') || app.id.includes('logistics')) {
          score += 30;
          synergyTitle = 'Depot Route Logistics & Delivery';
          synergyReason = 'Dispatches truck route sales and driver waybills directly from your Ikeja central warehouse.';
          synergyApp = 'Multi-Warehouse Operations';
        } else if (app.id.includes('pos')) {
          score += 22;
          synergyTitle = 'Warehouse-to-Register Stock Depletion';
          synergyReason = 'Deducts physical depot quantities in real time as store cashiers scan barcode items.';
          synergyApp = 'Multi-Warehouse Operations';
        }
      }

      // C. Synergy with WhatsApp Business Automations
      if (hasWhatsApp) {
        if (app.category === 'Marketing and Communication' || app.id.includes('sms')) {
          score += 26;
          synergyTitle = 'Omnichannel SMS Fallback';
          synergyReason = 'Ensures 100% receipt and payment reminder delivery when customer mobile data is turned off.';
          synergyApp = 'WhatsApp Business Automations';
        } else if (app.category === 'CRM and Sales') {
          score += 22;
          synergyTitle = 'Conversational Sales Pipeline';
          synergyReason = 'Converts customer WhatsApp purchase chats straight into formal sales orders and quotes.';
          synergyApp = 'WhatsApp Business Automations';
        }
      }

      // D. Synergy with MsmeBooks AI Business Analyst
      if (hasAiAnalyst) {
        if (app.id === 'multi-branch-consolidated' || app.category === 'Accounting and Finance') {
          score += 28;
          synergyTitle = 'Multi-Branch Group Accounting';
          synergyReason = 'Provides consolidated multi-outlet P&L feeds directly into your AI executive cashflow radar.';
          synergyApp = 'MsmeBooks AI Business Analyst';
        } else if (app.category === 'Reporting and Business Intelligence') {
          score += 24;
          synergyTitle = 'Visual Executive KPI Dashboards';
          synergyReason = 'Pairs automated conversational AI commentary with interactive visual branch charts.';
          synergyApp = 'MsmeBooks AI Business Analyst';
        }
      }

      // 4. Quality & Reputation Bonus
      if (app.developer.verified) score += 5;
      if (app.isPopular) score += 6;
      if (app.rating && app.rating >= 4.8) score += 5;

      // Only include apps with solid relevance
      if (score >= 40) {
        // Normalize percentage between 84% and 99%
        const matchPercentage = Math.min(99, Math.max(84, Math.round(55 + score * 0.45)));

        results.push({
          app,
          score,
          matchPercentage,
          synergyTitle,
          synergyReason,
          synergyApp,
          matchedTags,
          isTopPick: matchPercentage >= 95,
        });
      }
    });

    // Sort descending by score
    return results.sort((a, b) => b.score - a.score);
  }, [apps, installedAppIds, activeIndustry, userIndustryTags]);

  // Filter recommendations based on selected filter pill
  const filteredRecommendations = useMemo(() => {
    const activeFilter = dynamicFilterPills.includes(selectedIndustryFilter)
      ? selectedIndustryFilter
      : 'All Stack Matches';

    if (activeFilter === 'All Stack Matches') {
      return recommendationMatches;
    }
    if (activeFilter === 'Point of Sale (POS)') {
      return recommendationMatches.filter(
        (m) => m.app.category === 'Point of Sale (POS)' || m.app.id.includes('pos')
      );
    }
    if (activeFilter === 'Inventory & Logistics') {
      return recommendationMatches.filter(
        (m) =>
          m.app.category === 'Inventory and Warehouse' ||
          m.app.category === 'Logistics and Delivery' ||
          m.app.id.includes('warehouse') ||
          m.app.id.includes('expiry')
      );
    }
    return recommendationMatches.filter((m) =>
      m.app.industryTags.some((tag) => tag.toLowerCase().includes(activeFilter.toLowerCase()))
    );
  }, [recommendationMatches, selectedIndustryFilter, dynamicFilterPills]);

  // Page through the carousel one full view at a time: the number of cards that
  // fit in the track (based on its live width) decides how many cards each
  // arrow click / dot moves by.
  const [carouselPerView, setCarouselPerView] = useState<number>(1);

  const getCarouselStep = (el: HTMLDivElement) => {
    const first = el.firstElementChild as HTMLElement | null;
    if (!first) return 0;
    const gap = parseFloat(getComputedStyle(el).columnGap || '0') || 0;
    return first.getBoundingClientRect().width + gap;
  };

  useEffect(() => {
    if (viewMode !== 'carousel') return;
    const el = scrollContainerRef.current;
    if (!el) return;
    const measure = () => {
      const step = getCarouselStep(el);
      if (!step) return;
      const gap = parseFloat(getComputedStyle(el).columnGap || '0') || 0;
      setCarouselPerView(Math.max(1, Math.floor((el.clientWidth + gap + 1) / step)));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [viewMode, filteredRecommendations.length]);

  const carouselDotCount = Math.max(1, Math.ceil(filteredRecommendations.length / carouselPerView));

  useEffect(() => {
    setActiveCarouselDot(0);
    scrollContainerRef.current?.scrollTo({ left: 0 });
  }, [selectedIndustryFilter, carouselPerView]);

  const scrollToDot = (dotIndex: number) => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
    const step = getCarouselStep(el);
    setActiveCarouselDot(dotIndex);
    el.scrollTo({
      left: Math.min(maxScroll, Math.round(dotIndex * carouselPerView * step)),
      behavior: 'smooth',
    });
  };

  const scroll = (direction: 'left' | 'right') => {
    const nextDot =
      direction === 'left'
        ? activeCarouselDot <= 0
          ? carouselDotCount - 1
          : activeCarouselDot - 1
        : activeCarouselDot >= carouselDotCount - 1
          ? 0
          : activeCarouselDot + 1;
    scrollToDot(nextDot);
  };

  const handleCarouselScroll = () => {
    const el = scrollContainerRef.current;
    if (!el || carouselDotCount <= 1) return;
    const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
    if (el.scrollLeft >= maxScroll - 2) {
      setActiveCarouselDot(carouselDotCount - 1);
      return;
    }
    const step = getCarouselStep(el);
    if (!step) return;
    setActiveCarouselDot(Math.min(carouselDotCount - 1, Math.round(el.scrollLeft / (step * carouselPerView))));
  };

  const handleConnectAction = (e: React.MouseEvent, app: MarketplaceApp) => {
    e.stopPropagation();
    setConnectingAppId(app.id);
    setTimeout(() => {
      setConnectingAppId(null);
      onToggleInstall(app);
    }, 600);
  };

  if (recommendationMatches.length === 0) {
    return null;
  }

  return (
    <div className="mb-12 bg-gradient-to-br from-blue-50/80 via-slate-50 to-emerald-50/40 dark:from-[#0B152B] dark:via-[#0E1B38] dark:to-[#09172B] border border-blue-200/80 dark:border-blue-900/60 rounded-3xl p-5 sm:p-7 shadow-xs relative overflow-hidden transition-all">
      {/* Decorative background glow */}
      <div className="absolute top-0 right-0 w-80 h-80 bg-blue-400/10 dark:bg-blue-500/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-10 w-72 h-72 bg-emerald-400/10 dark:bg-[#84CC16]/5 rounded-full blur-3xl pointer-events-none" />

      {/* Top Header Bar */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-6 relative z-10">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-white/90 dark:bg-blue-950/80 text-[#0A58CA] dark:text-[#84CC16] border border-blue-200/90 dark:border-blue-800 shadow-2xs mb-2.5">
            <Sparkles className="w-3.5 h-3.5 text-[#0A58CA] dark:text-[#84CC16] animate-pulse" />
            <span>{t('cat.recommendedBadge')}</span>
          </div>

          <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight flex items-center gap-2.5 flex-wrap">
            <span>{t('cat.recommendedTitle')}</span>
            {workspace?.companyName && (
              <span className="text-slate-500 dark:text-slate-400 font-normal text-base sm:text-lg">
                · {workspace.companyName}
              </span>
            )}
          </h3>

          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1 max-w-2xl">
            Intelligent suggestions curated for your{' '}
            <strong className="text-slate-900 dark:text-white font-semibold">{activeIndustry}</strong> stack and your{' '}
            <span className="font-semibold text-[#0A58CA] dark:text-[#84CC16]">{installedAppIds.length} connected tools</span>.
          </p>
        </div>

        {/* View Controls & Carousel Arrows */}
        <div className="flex items-center gap-2 self-start lg:self-auto shrink-0">
          {/* Toggle between Carousel and Grid */}
          <div className="flex items-center bg-white dark:bg-[#132345] border border-slate-200 dark:border-slate-700 rounded-xl p-0.5 shadow-2xs">
            <button
              onClick={() => setViewMode('carousel')}
              className={`px-2.5 py-1 text-xs font-semibold rounded-lg transition-colors ${
                viewMode === 'carousel'
                  ? 'bg-[#0A58CA] text-white shadow-2xs'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Slider
            </button>
            <button
              onClick={() => setViewMode('grid')}
              className={`px-2.5 py-1 text-xs font-semibold rounded-lg transition-colors ${
                viewMode === 'grid'
                  ? 'bg-[#0A58CA] text-white shadow-2xs'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Grid ({filteredRecommendations.length})
            </button>
          </div>

          {/* Filter Entire Catalogue Toggle */}
          {onFilterRecommended && (
            <button
              onClick={onFilterRecommended}
              className={`px-3 py-1.5 text-xs font-semibold rounded-xl border transition-all flex items-center gap-1.5 shadow-2xs ${
                isRecommendedFilterActive
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'bg-white dark:bg-[#132345] border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-[#0A58CA]'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>{isRecommendedFilterActive ? 'Showing Recommended' : 'Filter Catalogue'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Active Stack Criteria Pill Bar */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 mb-5 text-xs no-scrollbar relative z-10">
        <span className="text-slate-400 dark:text-slate-500 font-medium whitespace-nowrap flex items-center gap-1">
          <Store className="w-3.5 h-3.5" />
          Filter Focus:
        </span>
        {dynamicFilterPills.map((filter) => {
          const activeFilter = dynamicFilterPills.includes(selectedIndustryFilter)
            ? selectedIndustryFilter
            : 'All Stack Matches';
          const isActive = activeFilter === filter;
          return (
            <button
              key={filter}
              onClick={() => setSelectedIndustryFilter(filter)}
              className={`px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap transition-all border ${
                isActive
                  ? 'bg-[#0A58CA] dark:bg-[#84CC16] text-white dark:text-slate-950 border-[#0A58CA] dark:border-[#84CC16] shadow-2xs'
                  : 'bg-white/80 dark:bg-[#11203E] text-slate-600 dark:text-slate-300 border-slate-200/90 dark:border-slate-700/80 hover:bg-white dark:hover:bg-[#162952]'
              }`}
            >
              {filter}
            </button>
          );
        })}
      </div>

      {/* Cards Display (Carousel Mode vs Grid Mode) */}
      <div className="relative z-10">
        {viewMode === 'carousel' ? (
          <>
            <div
              ref={scrollContainerRef}
              onScroll={handleCarouselScroll}
              className="flex gap-4 overflow-x-auto pb-3 snap-x snap-mandatory no-scrollbar"
              style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
            >
              {filteredRecommendations.map((match) => (
                <div
                  key={match.app.id}
                  className="w-[290px] sm:w-[320px] shrink-0 snap-start flex flex-col"
                >
                  <RecommendationCard
                    match={match}
                    isConnecting={connectingAppId === match.app.id}
                    isNotified={notifiedAppIds.includes(match.app.id)}
                    onNotifyMe={() => onNotifyMe?.(match.app)}
                    onConnect={(e) => handleConnectAction(e, match.app)}
                    onViewDetails={() => onViewDetails(match.app)}
                    formatAppPrice={formatAppPrice}
                    getSubscriptionPricing={getSubscriptionPricing}
                  />
                </div>
              ))}
            </div>

            {carouselDotCount > 1 && (
              <div className="mt-5 flex items-center justify-center gap-4">
                <button
                  type="button"
                  onClick={() => scroll('left')}
                  title="Previous recommendations"
                  aria-label="Previous recommendations"
                  className="w-10 h-10 rounded-full bg-white dark:bg-[#0F1B33] border border-slate-200 dark:border-slate-700 text-[#0A58CA] dark:text-[#84CC16] hover:bg-[#0A58CA] hover:text-white dark:hover:bg-[#84CC16] dark:hover:text-slate-950 shadow-sm flex items-center justify-center transition-all cursor-pointer shrink-0"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>

                <div className="flex items-center justify-center gap-2">
                  {Array.from({ length: carouselDotCount }, (_, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => scrollToDot(idx)}
                      aria-label={`Go to recommended apps slide ${idx + 1}`}
                      className={`h-2.5 rounded-full transition-all cursor-pointer ${
                        activeCarouselDot === idx
                          ? 'w-8 bg-[#0A58CA] dark:bg-[#84CC16]'
                          : 'w-2.5 bg-slate-300 dark:bg-slate-700 hover:bg-slate-400 dark:hover:bg-slate-600'
                      }`}
                    />
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => scroll('right')}
                  title="Next recommendations"
                  aria-label="Next recommendations"
                  className="w-10 h-10 rounded-full bg-[#0A58CA] dark:bg-[#84CC16] text-white dark:text-slate-950 hover:bg-[#07419A] dark:hover:bg-[#9AE61C] shadow-md flex items-center justify-center transition-all cursor-pointer shrink-0"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filteredRecommendations.map((match) => (
              <RecommendationCard
                key={match.app.id}
                match={match}
                isConnecting={connectingAppId === match.app.id}
                isNotified={notifiedAppIds.includes(match.app.id)}
                onNotifyMe={() => onNotifyMe?.(match.app)}
                onConnect={(e) => handleConnectAction(e, match.app)}
                onViewDetails={() => onViewDetails(match.app)}
                formatAppPrice={formatAppPrice}
                getSubscriptionPricing={getSubscriptionPricing}
              />
            ))}
          </div>
        )}
      </div>

      {/* Bottom Insights Footer */}
      <div className="mt-5 pt-4 border-t border-blue-200/60 dark:border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
        <div className="flex items-center gap-2">
          <Zap className="w-3.5 h-3.5 text-amber-500 shrink-0" />
          <span>
            Recommendations automatically calibrate as you connect or disconnect apps in your workspace.
          </span>
        </div>
        <div className="flex items-center gap-1.5 font-mono text-[11px] text-slate-600 dark:text-slate-300">
          <span>Active Stack:</span>
          <span className="font-bold text-[#0A58CA] dark:text-[#84CC16]">
            {installedAppIds.length} connected
          </span>
          <span>·</span>
          <span>{filteredRecommendations.length} available matches</span>
        </div>
      </div>
    </div>
  );
};

interface RecommendationCardProps {
  match: RecommendationMatch;
  isConnecting: boolean;
  isNotified: boolean;
  onNotifyMe: () => void;
  onConnect: (e: React.MouseEvent) => void;
  onViewDetails: () => void;
  formatAppPrice: (pricing: any) => string;
  getSubscriptionPricing: (pricing: any) => any;
}

const RecommendationCard: React.FC<RecommendationCardProps> = ({
  match,
  isConnecting,
  isNotified,
  onNotifyMe,
  onConnect,
  onViewDetails,
  formatAppPrice,
  getSubscriptionPricing,
}) => {
  const { app, matchPercentage, synergyTitle, synergyReason, synergyApp, isTopPick } = match;
  const pricingDetails = getSubscriptionPricing(app.pricing);
  const isComingSoon = app.availabilityStatus === 'coming_soon' || app.availabilityStatus === 'in_development';

  return (
    <div
      onClick={onViewDetails}
      className="h-full bg-white dark:bg-[#0F1B33] rounded-2xl border border-slate-200 dark:border-slate-800 hover:border-[#0A58CA] dark:hover:border-[#84CC16] p-4.5 flex flex-col justify-between hover:shadow-lg hover:shadow-blue-500/5 transition-all cursor-pointer group relative"
    >
      <div>
        {/* Top Header: Match Badge + Top Pick */}
        <div className="flex items-center justify-between gap-2 mb-3">
          <span
            className={`inline-flex items-center gap-1 text-[11px] font-black px-2 py-0.5 rounded-full border ${
              isTopPick
                ? 'bg-emerald-50 dark:bg-emerald-950/70 text-emerald-700 dark:text-[#84CC16] border-emerald-200 dark:border-emerald-800'
                : 'bg-blue-50 dark:bg-blue-950/70 text-[#0A58CA] dark:text-blue-300 border-blue-200 dark:border-blue-900'
            }`}
          >
            <Sparkles className="w-3 h-3 text-[#84CC16]" />
            <span>{matchPercentage}% Match</span>
          </span>

          {app.developer.verified && (
            <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/80 px-1.5 py-0.5 rounded-md border border-slate-200 dark:border-slate-700">
              <ShieldCheck className="w-3 h-3 text-[#84CC16]" />
              Verified
            </span>
          )}
        </div>

        {/* App Title & Dynamic Icon */}
        <div className="flex items-start gap-3 mb-2.5">
          <div className="w-11 h-11 rounded-xl bg-slate-50 dark:bg-[#132345] border border-slate-200/90 dark:border-slate-700 p-2 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
            <DynamicIcon name={app.iconName} className="w-6 h-6" />
          </div>
          <div className="min-w-0">
            <h4 className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-[#0A58CA] dark:group-hover:text-[#84CC16] transition-colors line-clamp-1">
              {app.name}
            </h4>
            <div className="flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
              <span className="truncate">{app.category}</span>
              {app.rating && (
                <span className="flex items-center gap-0.5 font-bold text-amber-500 shrink-0">
                  <Star className="w-3 h-3 fill-amber-400" />
                  {app.rating}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Recommendation Synergy Callout */}
        <div className="mb-3 p-2.5 rounded-xl bg-blue-50/70 dark:bg-blue-950/40 border border-blue-100/90 dark:border-blue-900/50 space-y-1">
          <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#0A58CA] dark:text-[#84CC16] leading-tight">
            <Zap className="w-3 h-3 shrink-0" />
            <span className="truncate">{synergyTitle}</span>
          </div>
          <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-snug line-clamp-2">
            {synergyReason}
          </p>
        </div>

        {/* Brief Tagline */}
        <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 mb-3 leading-relaxed">
          {app.tagline}
        </p>
      </div>

      {/* Card Footer: Pricing & Quick Actions */}
      <div className="pt-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between gap-2 mt-auto">
        <div className="min-w-0">
          <p className="text-[10px] uppercase font-bold text-slate-400 dark:text-slate-500">Price</p>
          <div className="flex items-baseline gap-1 flex-wrap">
            <span className="text-xs font-extrabold text-slate-900 dark:text-white truncate">
              {pricingDetails.displayPrice}
            </span>
            {pricingDetails.isDiscounted && (
              <span className="text-[9px] bg-[#84CC16] text-slate-950 font-black px-1 rounded-sm uppercase">
                -20%
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onViewDetails();
            }}
            className="px-2.5 py-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
          >
            Details
          </button>

          {isComingSoon ? (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onNotifyMe();
              }}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg border transition-all flex items-center gap-1 ${
                isNotified
                  ? 'text-emerald-800 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-800'
                  : 'text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/50 hover:bg-amber-100 border-amber-200 dark:border-amber-800'
              }`}
            >
              {isNotified ? (
                <>
                  <BellRing className="w-3 h-3 text-emerald-600 dark:text-[#84CC16]" />
                  <span>On Waitlist</span>
                </>
              ) : (
                <>
                  <Bell className="w-3 h-3" />
                  <span>Notify Me</span>
                </>
              )}
            </button>
          ) : (
            <button
              type="button"
              onClick={onConnect}
              disabled={isConnecting}
              className="px-3 py-1.5 text-xs font-bold text-white bg-[#0A58CA] hover:bg-[#084298] active:bg-[#063275] rounded-lg shadow-2xs transition-all flex items-center gap-1 disabled:opacity-75"
            >
              {isConnecting ? (
                <span className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <span>Connect</span>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
