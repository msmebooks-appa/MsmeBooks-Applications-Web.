import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
  ShieldCheck,
  Star,
  Award,
  Clock,
  Layers,
  CheckCircle2,
  ExternalLink,
  ShoppingBag,
  MessageSquare,
  Info,
  X,
} from 'lucide-react';
import { TemplateItem } from '../types/marketplace';
import { TEMPLATES_DATA } from '../data/mockData';
import { isVendorLiveOnline } from '../utils/vendorMetrics';

interface VerifiedVendorBadgeProps {
  vendor: TemplateItem['vendor'];
  onFilterByVendor?: (vendorName: string) => void;
  compact?: boolean;
  allTemplates?: TemplateItem[];
  popoverPlacement?: 'top' | 'bottom';
  vendorLiveStatus?: 'online' | 'away';
}

const DEFAULT_STAR_DISTRIBUTION = { 5: 87, 4: 10, 3: 2, 2: 1, 1: 0 };
const DEFAULT_CATEGORY_SCORES = {
  codeQuality: 4.9,
  designUX: 4.9,
  supportQuality: 4.8,
  msmeSync: 5.0,
};

export const VerifiedVendorBadge: React.FC<VerifiedVendorBadgeProps> = ({
  vendor,
  onFilterByVendor,
  compact = true,
  allTemplates = TEMPLATES_DATA,
  popoverPlacement,
  vendorLiveStatus = 'online',
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [pinnedOpen, setPinnedOpen] = useState(false);
  const closeTimeoutRef = useRef<number | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    return () => {
      if (closeTimeoutRef.current) {
        window.clearTimeout(closeTimeoutRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!pinnedOpen) return;
    const handleOutsideClick = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setPinnedOpen(false);
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [pinnedOpen]);

  const handleMouseEnter = () => {
    if (closeTimeoutRef.current) {
      window.clearTimeout(closeTimeoutRef.current);
      closeTimeoutRef.current = null;
    }
    setIsOpen(true);
  };

  const handleMouseLeave = () => {
    if (pinnedOpen) return;
    closeTimeoutRef.current = window.setTimeout(() => {
      setIsOpen(false);
    }, 150);
  };

  const region = vendor.region || 'Pan-African Network';
  const memberSince = vendor.memberSince || '2024';
  const specialty = vendor.specialty || 'MsmeBooks Certified Storefronts';
  const satisfactionRate = vendor.satisfactionRate || '99.0%';
  const starDistribution = vendor.starDistribution || DEFAULT_STAR_DISTRIBUTION;
  const categoryScores = vendor.categoryScores || DEFAULT_CATEGORY_SCORES;
  const responseTimeDisplay = vendor.averageResponseTime || '1.8 hrs';
  const placement = popoverPlacement ?? (compact ? 'top' : 'bottom');
  const isOnlineNow = isVendorLiveOnline(vendor, vendorLiveStatus === 'online');

  const { catalogCount, totalReviewsCount, averageRating } = useMemo(() => {
    const vendorTemplates = allTemplates.filter((t) => t.vendor.id === vendor.id);
    const count = vendorTemplates.length;
    const reviewsSum = vendorTemplates.reduce((sum, t) => sum + (t.reviewsCount || 0), 0);
    const ratingSum = vendorTemplates.reduce((sum, t) => sum + t.rating, 0);
    const computedAvg = count > 0 ? ratingSum / count : vendor.rating;

    return {
      catalogCount: count || 1,
      totalReviewsCount: reviewsSum > 0 ? reviewsSum : Math.max(24, Math.round(vendor.salesCount * 0.04)),
      averageRating: Number(((computedAvg + vendor.rating) / 2).toFixed(2)),
    };
  }, [allTemplates, vendor.id, vendor.rating, vendor.salesCount]);

  const starTiers: Array<5 | 4 | 3 | 2 | 1> = [5, 4, 3, 2, 1];
  const scoreDimensions = [
    { label: 'Code Quality', score: categoryScores.codeQuality },
    { label: 'Design & UX', score: categoryScores.designUX },
    { label: 'Support Quality', score: categoryScores.supportQuality },
    { label: 'MsmeBooks Sync', score: categoryScores.msmeSync },
  ];

  const renderStarIcons = (score: number) => {
    const rounded = Math.round(score);
    return (
      <div className="flex items-center gap-0.5" aria-hidden="true">
        {[1, 2, 3, 4, 5].map((n) => (
          <Star
            key={n}
            className={`w-2.5 h-2.5 ${
              n <= rounded
                ? 'text-amber-500 fill-amber-500'
                : 'text-slate-300 dark:text-slate-600'
            }`}
          />
        ))}
      </div>
    );
  };

  return (
    <div
      ref={containerRef}
      className="relative inline-flex items-center gap-1"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {/* Inline Trigger Badge */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          if (onFilterByVendor) {
            onFilterByVendor(vendor.name);
          } else {
            const next = !isOpen;
            setIsOpen(next);
            setPinnedOpen(next);
          }
        }}
        onFocus={handleMouseEnter}
        onBlur={() => {
          if (!pinnedOpen) handleMouseLeave();
        }}
        className={`group/vbadge inline-flex items-center gap-1.5 rounded-lg transition-colors text-left cursor-pointer ${
          compact
            ? 'py-0.5 pr-1.5 hover:bg-blue-50/80 dark:hover:bg-slate-800'
            : 'px-2.5 py-1.5 bg-slate-50 dark:bg-slate-800 hover:bg-blue-50/70 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700'
        }`}
        aria-label={`Verified Vendor: ${vendor.name}`}
      >
        <div className="relative shrink-0">
          <img
            src={vendor.avatar}
            alt={vendor.name}
            className={`${compact ? 'w-4.5 h-4.5' : 'w-6 h-6'} rounded-full object-cover border border-slate-200 dark:border-slate-700`}
          />
          {isOnlineNow && (
            <span
              className="absolute -bottom-0.5 -right-0.5 w-2 h-2 rounded-full bg-emerald-500 ring-1 ring-white dark:ring-slate-900"
              title="Vendor Online (< 15 min reply SLA)"
            />
          )}
        </div>
        <span className="text-[11px] font-semibold text-slate-700 dark:text-slate-300 group-hover/vbadge:text-[#0F52BA] dark:group-hover/vbadge:text-[#84CC16] truncate max-w-[125px] transition-colors">
          {vendor.name}
        </span>

        {isOnlineNow && !compact && (
          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-emerald-100/80 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 text-[9px] font-black shrink-0">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <span>Online</span>
          </span>
        )}

        {vendor.verified && (
          <span
            className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-700/70 text-[10px] font-bold shrink-0"
            title="Verified MsmeBooks Vendor"
          >
            <ShieldCheck className="w-3 h-3 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span>Verified</span>
          </span>
        )}
      </button>

      {/* Dedicated Profile Pop-up Toggle for Touch / Mobile Accessibility */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          const next = !isOpen;
          setIsOpen(next);
          setPinnedOpen(next);
        }}
        className={`p-1 rounded-md border text-[10px] transition-colors cursor-pointer ${
          isOpen
            ? 'bg-[#0F52BA] text-white border-[#0F52BA]'
            : 'bg-slate-100/80 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border-slate-200/80 dark:border-slate-700 hover:text-[#0F52BA] dark:hover:text-[#84CC16]'
        }`}
        title="Inspect granular vendor ratings & support SLA"
        aria-label={`Open ${vendor.name} vendor ratings profile`}
        aria-expanded={isOpen}
      >
        <Info className="w-3 h-3" />
      </button>

      {/* Detailed Hover / Tappable Vendor Profile Popover with Granular Rating System */}
      {isOpen && (
        <div
          onClick={(e) => e.stopPropagation()}
          className={`absolute left-0 w-[312px] sm:w-[360px] max-w-[calc(100vw-2rem)] bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-700 p-4 z-50 text-left animate-fade-in ${
            placement === 'bottom' ? 'top-full mt-2' : 'bottom-full mb-2'
          }`}
          role="dialog"
          aria-label={`${vendor.name} Verified Seller Profile`}
        >
          {/* Header: Avatar, Name & Tier Badge */}
          <div className="flex items-start justify-between gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="relative shrink-0">
                <img
                  src={vendor.avatar}
                  alt={vendor.name}
                  className="w-11 h-11 rounded-xl object-cover border border-slate-200 dark:border-slate-700 shadow-xs"
                />
                {vendor.verified && (
                  <span className="absolute -bottom-1 -right-1 w-4.5 h-4.5 rounded-full bg-emerald-600 text-white flex items-center justify-center ring-2 ring-white dark:ring-slate-900">
                    <ShieldCheck className="w-3 h-3" />
                  </span>
                )}
              </div>
              <div className="min-w-0">
                <h4 className="text-xs font-extrabold text-slate-900 dark:text-white truncate">
                  {vendor.name}
                </h4>
                <div className="flex items-center gap-1 text-[10px] font-bold text-[#0F52BA] dark:text-sky-400 mt-0.5">
                  <Award className="w-3 h-3 text-amber-500 shrink-0" />
                  <span className="truncate">{vendor.badge}</span>
                </div>
                <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                  {region} · Joined {memberSince}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-700 text-[10px] font-bold">
                <CheckCircle2 className="w-3 h-3" />
                KYC
              </span>
              {pinnedOpen && (
                <button
                  type="button"
                  onClick={() => {
                    setPinnedOpen(false);
                    setIsOpen(false);
                  }}
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
                  aria-label="Close vendor profile pop-up"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Core Vendor KPIs: Average Rating, Total Templates Sold, Average Response Time */}
          <div className="mt-3 grid grid-cols-3 gap-2">
            <div className="bg-slate-50 dark:bg-slate-800/90 rounded-xl p-2 border border-slate-200/70 dark:border-slate-700 text-center">
              <div className="flex items-center justify-center gap-1 text-xs font-black text-slate-900 dark:text-white">
                <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                <span>{averageRating.toFixed(2)}</span>
              </div>
              <div className="flex justify-center mt-0.5">{renderStarIcons(averageRating)}</div>
              <span className="text-[9px] font-bold text-slate-500 dark:text-slate-400 uppercase block mt-0.5">
                Avg Rating
              </span>
            </div>

            <div className="bg-slate-50 dark:bg-slate-800/90 rounded-xl p-2 border border-slate-200/70 dark:border-slate-700 text-center">
              <div className="flex items-center justify-center gap-1 text-xs font-black text-slate-900 dark:text-white">
                <ShoppingBag className="w-3 h-3 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span>{vendor.salesCount.toLocaleString()}</span>
              </div>
              <span className="text-[9px] font-medium text-slate-400 block mt-0.5">
                {catalogCount} live {catalogCount === 1 ? 'theme' : 'themes'}
              </span>
              <span className="text-[9px] font-bold text-slate-500 dark:text-slate-400 uppercase block leading-tight">
                Total Templates Sold
              </span>
            </div>

            <div className="bg-blue-50/70 dark:bg-blue-950/40 rounded-xl p-2 border border-blue-200/80 dark:border-blue-800/70 text-center">
              <div className="flex items-center justify-center gap-1 text-xs font-black text-[#0F52BA] dark:text-[#84CC16]">
                <Clock className="w-3 h-3 shrink-0" />
                <span>{responseTimeDisplay}</span>
              </div>
              <span className="text-[9px] font-medium text-slate-500 dark:text-slate-400 block mt-0.5">
                Support SLA
              </span>
              <span className="text-[9px] font-bold text-slate-600 dark:text-slate-300 uppercase block leading-tight">
                Avg Response Time
              </span>
            </div>
          </div>

          {/* Granular Star Distribution (5★ -> 1★) */}
          <div className="mt-3 p-2.5 rounded-xl bg-slate-50/90 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/80 space-y-2">
            <div className="flex items-center justify-between text-[10px]">
              <span className="font-extrabold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                Granular Rating System
              </span>
              <span className="font-semibold text-slate-500 dark:text-slate-400">
                {totalReviewsCount.toLocaleString()} verified reviews
              </span>
            </div>

            <div className="space-y-1">
              {starTiers.map((stars) => {
                const pct = starDistribution[stars];
                return (
                  <div key={stars} className="flex items-center gap-2 text-[10px]">
                    <span className="w-5 font-bold text-slate-700 dark:text-slate-300 shrink-0">
                      {stars}★
                    </span>
                    <progress
                      value={pct}
                      max={100}
                      className="flex-1 h-1.5 rounded-full overflow-hidden appearance-none [&::-webkit-progress-bar]:bg-slate-200 dark:[&::-webkit-progress-bar]:bg-slate-700 [&::-webkit-progress-value]:bg-amber-400 [&::-moz-progress-bar]:bg-amber-400"
                    />
                    <span className="w-7 text-right font-mono font-semibold text-slate-500 dark:text-slate-400 shrink-0">
                      {pct}%
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Granular Sub-Scores Matrix */}
            <div className="pt-2 border-t border-slate-200/70 dark:border-slate-700 grid grid-cols-2 gap-x-3 gap-y-2">
              {scoreDimensions.map((dim) => (
                <div key={dim.label} className="space-y-0.5 text-[10px]">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-600 dark:text-slate-400 truncate">{dim.label}</span>
                    <span className="font-extrabold text-slate-900 dark:text-white shrink-0 ml-1 tabular-nums">
                      {dim.score.toFixed(1)}
                    </span>
                  </div>
                  <progress
                    value={dim.score}
                    max={5}
                    className="w-full h-1 rounded-full overflow-hidden appearance-none [&::-webkit-progress-bar]:bg-slate-200 dark:[&::-webkit-progress-bar]:bg-slate-700 [&::-webkit-progress-value]:bg-[#0F52BA] dark:[&::-webkit-progress-value]:bg-[#84CC16] [&::-moz-progress-bar]:bg-[#0F52BA] dark:[&::-moz-progress-bar]:bg-[#84CC16]"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Support Average Response Time & Satisfaction Banner */}
          <div className="mt-2.5 pt-2.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2 text-[10px] text-slate-600 dark:text-slate-400">
            <span className="flex items-center gap-1 font-medium">
              <MessageSquare className="w-3 h-3 text-[#0F52BA] dark:text-[#84CC16] shrink-0" />
              <span>
                Average Response Time:{' '}
                <strong className="text-slate-900 dark:text-slate-100">
                  {responseTimeDisplay}
                </strong>
              </span>
            </span>
            <span className="flex items-center gap-1 font-bold text-emerald-700 dark:text-emerald-400 shrink-0">
              <CheckCircle2 className="w-3 h-3" />
              {satisfactionRate}
            </span>
          </div>

          {/* Specialty Line */}
          <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-1.5 leading-snug">
            <span className="font-semibold text-slate-700 dark:text-slate-300">Focus:</span>{' '}
            {specialty}
          </p>

          {/* Optional Vendor Catalog Filter Button */}
          {onFilterByVendor && (
            <button
              type="button"
              onClick={() => {
                onFilterByVendor(vendor.name);
                setPinnedOpen(false);
                setIsOpen(false);
              }}
              className="mt-3 w-full py-1.5 px-3 bg-[#0F52BA] hover:bg-[#0A3D91] text-white text-[11px] font-bold rounded-xl flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <Layers className="w-3 h-3 text-[#84CC16]" />
              <span>View All {catalogCount} Templates by Seller</span>
              <ExternalLink className="w-3 h-3 text-[#84CC16]" />
            </button>
          )}
        </div>
      )}
    </div>
  );
};
