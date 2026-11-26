import React from 'react';
import {
  X,
  ShieldCheck,
  Award,
  Star,
  Clock,
  ShoppingBag,
  Layers,
  CheckCircle2,
  MessageSquare,
  ExternalLink,
  Eye,
  Zap,
  Link2,
  MapPin,
  Calendar,
} from 'lucide-react';
import { CurrencyCode, TemplateItem } from '../types/marketplace';
import { formatCurrency } from '../utils/currency';
import { isVendorLiveOnline } from '../utils/vendorMetrics';

interface VendorProfileModalProps {
  vendor: TemplateItem['vendor'];
  vendorTemplates: TemplateItem[];
  selectedCurrency: CurrencyCode;
  vendorLiveStatus?: 'online' | 'away';
  onClose: () => void;
  onViewTemplateDetails?: (template: TemplateItem) => void;
  onLiveDemo?: (template: TemplateItem) => void;
  onQuickBuy?: (template: TemplateItem, includeImplementation?: boolean) => void;
  onInstallDirect?: (template: TemplateItem) => void;
  onFilterByVendor?: (vendorName: string) => void;
}

const DEFAULT_STAR_DISTRIBUTION: Record<5 | 4 | 3 | 2 | 1, number> = {
  5: 88,
  4: 9,
  3: 2,
  2: 1,
  1: 0,
};

const DEFAULT_CATEGORY_SCORES = {
  codeQuality: 4.9,
  designUX: 4.9,
  supportQuality: 4.8,
  msmeSync: 5.0,
};

export const VendorProfileModal: React.FC<VendorProfileModalProps> = ({
  vendor,
  vendorTemplates,
  selectedCurrency,
  vendorLiveStatus = 'online',
  onClose,
  onViewTemplateDetails,
  onLiveDemo,
  onQuickBuy,
  onInstallDirect,
  onFilterByVendor,
}) => {
  const region = vendor.region || 'Pan-African Network';
  const averageResponseTime = vendor.averageResponseTime || '1.8 hrs';
  const memberSince = vendor.memberSince || '2024';
  const specialty = vendor.specialty || 'MsmeBooks Certified Storefronts';
  const bio =
    vendor.bio ||
    'Verified MsmeBooks ecosystem creator building integrated themes and back-office solutions.';
  const satisfactionRate = vendor.satisfactionRate || '99.0%';
  const starDistribution = vendor.starDistribution || DEFAULT_STAR_DISTRIBUTION;
  const categoryScores = vendor.categoryScores || DEFAULT_CATEGORY_SCORES;
  const isOnlineNow = isVendorLiveOnline(vendor, vendorLiveStatus === 'online');

  const totalReviews = vendorTemplates.reduce((acc, t) => acc + (t.reviewsCount || 0), 0);
  const totalInstalls = vendorTemplates.reduce((acc, t) => acc + (t.downloadsCount || 0), 0);
  const avgTemplateRating =
    vendorTemplates.length > 0
      ? Number(
          (
            (vendorTemplates.reduce((acc, t) => acc + t.rating, 0) / vendorTemplates.length +
              vendor.rating) /
            2
          ).toFixed(2)
        )
      : vendor.rating;

  const starTiers: Array<5 | 4 | 3 | 2 | 1> = [5, 4, 3, 2, 1];
  const scoreDimensions = [
    { label: 'Code Quality', score: categoryScores.codeQuality },
    { label: 'Design & UX', score: categoryScores.designUX },
    { label: 'Support Quality', score: categoryScores.supportQuality },
    { label: 'MsmeBooks Sync', score: categoryScores.msmeSync },
  ];

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 overflow-y-auto animate-fade-in"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`${vendor.name} Full Vendor Profile`}
    >
      <div
        className="bg-white dark:bg-[#0F172A] rounded-3xl shadow-2xl max-w-4xl w-full max-h-[92vh] flex flex-col overflow-hidden border border-slate-200 dark:border-slate-800"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Banner */}
        <div className="px-6 py-5 bg-gradient-to-r from-[#0A3D91] via-[#0F52BA] to-blue-800 text-white flex items-start justify-between gap-4 shrink-0">
          <div className="flex items-center gap-4 min-w-0">
            <div className="relative shrink-0">
              <img
                src={vendor.avatar}
                alt={vendor.name}
                className="w-16 h-16 rounded-2xl object-cover border-2 border-white/30 shadow-lg"
              />
              {vendor.verified && (
                <span className="absolute -bottom-1.5 -right-1.5 w-6 h-6 rounded-full bg-[#84CC16] text-[#0A3D91] flex items-center justify-center ring-2 ring-[#0A3D91]">
                  <ShieldCheck className="w-3.5 h-3.5" />
                </span>
              )}
              {isOnlineNow && (
                <span
                  className="absolute -top-1 -left-1 w-3.5 h-3.5 rounded-full bg-emerald-400 ring-2 ring-[#0A3D91]"
                  title="Online (< 15 min SLA)"
                />
              )}
            </div>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg sm:text-xl font-black text-white truncate">
                  {vendor.name}
                </h2>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/15 border border-white/25 text-[10px] font-bold text-[#84CC16]">
                  <Award className="w-3 h-3" />
                  <span>{vendor.badge}</span>
                </span>
                <span
                  className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-black border ${
                    isOnlineNow
                      ? 'bg-emerald-500/20 text-emerald-200 border-emerald-300/40'
                      : 'bg-slate-800/40 text-slate-200 border-white/20'
                  }`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      isOnlineNow ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'
                    }`}
                  />
                  <span>{isOnlineNow ? 'Online' : 'Away'}</span>
                </span>
              </div>

              <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-blue-100">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-[#84CC16]" />
                  {region}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-[#84CC16]" />
                  Member since {memberSince}
                </span>
                <span className="inline-flex items-center gap-1 font-semibold text-emerald-300">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  KYC Verified Partner
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer shrink-0"
            aria-label="Close full vendor profile"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Core Performance Stats Row */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 block">
                Average Rating
              </span>
              <div className="mt-1 flex items-center gap-1.5">
                <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
                <span className="text-xl font-black text-slate-900 dark:text-white tabular-nums">
                  {avgTemplateRating.toFixed(2)}
                </span>
                <span className="text-xs text-slate-400">/ 5.0</span>
              </div>
              <span className="text-[11px] text-slate-500 dark:text-slate-400 block mt-0.5">
                {totalReviews.toLocaleString()} verified reviews
              </span>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 block">
                Total Templates Sold
              </span>
              <div className="mt-1 flex items-center gap-1.5">
                <ShoppingBag className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span className="text-xl font-black text-slate-900 dark:text-white tabular-nums">
                  {vendor.salesCount.toLocaleString()}
                </span>
              </div>
              <span className="text-[11px] text-slate-500 dark:text-slate-400 block mt-0.5">
                {totalInstalls.toLocaleString()} active installs
              </span>
            </div>

            <div className="p-3.5 rounded-2xl bg-blue-50/70 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800/80">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#0F52BA] dark:text-sky-300 block">
                Average Response Time
              </span>
                <div className="mt-1 flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-[#0F52BA] dark:text-[#84CC16]" />
                  <span className="text-xl font-black text-[#0F52BA] dark:text-[#84CC16] tabular-nums">
                    {averageResponseTime}
                  </span>
                </div>
                <span className="text-[11px] text-slate-600 dark:text-slate-300 block mt-0.5">
                  For support requests
                </span>
              </div>

              <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 block">
                  Support Satisfaction
                </span>
                <div className="mt-1 flex items-center gap-1.5">
                  <MessageSquare className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  <span className="text-xl font-black text-emerald-700 dark:text-emerald-400 tabular-nums">
                    {satisfactionRate}
                  </span>
                </div>
                <span className="text-[11px] text-slate-500 dark:text-slate-400 block mt-0.5">
                  {vendorTemplates.length} live marketplace items
                </span>
              </div>
            </div>

            {/* About & Granular Rating System */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              <div className="lg:col-span-6 p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-3">
                <div>
                  <h3 className="text-xs font-black uppercase tracking-wider text-slate-800 dark:text-white">
                    Author Profile &amp; Specialty
                  </h3>
                  <p className="text-xs font-bold text-[#0F52BA] dark:text-[#84CC16] mt-1">
                    {specialty}
                  </p>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {bio}
                </p>

                <div className="pt-2 border-t border-slate-200 dark:border-slate-700 grid grid-cols-2 gap-2">
                  {scoreDimensions.map((dim) => (
                    <div
                      key={dim.label}
                      className="px-2.5 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-700 text-xs space-y-1"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-slate-600 dark:text-slate-300 truncate">{dim.label}</span>
                        <span className="font-black text-slate-900 dark:text-white ml-2 tabular-nums">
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

              <div className="lg:col-span-6 p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-2.5">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-black uppercase tracking-wider text-slate-800 dark:text-white">
                    Granular Star Distribution
                  </h3>
                  <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    {totalReviews.toLocaleString()} reviews
                  </span>
                </div>

                <div className="space-y-1.5">
                  {starTiers.map((stars) => {
                    const pct = starDistribution[stars];
                  return (
                    <div key={stars} className="flex items-center gap-2.5 text-xs">
                      <span className="w-7 font-bold text-slate-700 dark:text-slate-300 shrink-0">
                        {stars}★
                      </span>
                      <progress
                        value={pct}
                        max={100}
                        className="flex-1 h-2 rounded-full overflow-hidden appearance-none [&::-webkit-progress-bar]:bg-slate-200 dark:[&::-webkit-progress-bar]:bg-slate-700 [&::-webkit-progress-value]:bg-amber-400 [&::-moz-progress-bar]:bg-amber-400"
                      />
                      <span className="w-9 text-right font-mono font-bold text-slate-600 dark:text-slate-300 shrink-0">
                        {pct}%
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Author's Marketplace Portfolio */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2">
                <Layers className="w-4 h-4 text-[#0F52BA] dark:text-[#84CC16]" />
                <span>
                  Templates &amp; Themes by {vendor.name} ({vendorTemplates.length})
                </span>
              </h3>

              {onFilterByVendor && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onFilterByVendor(vendor.name);
                  }}
                  className="text-xs font-bold text-[#0F52BA] dark:text-[#84CC16] hover:underline inline-flex items-center gap-1 cursor-pointer"
                >
                  <span>Filter Full Catalog by Vendor</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {vendorTemplates.map((tpl) => (
                <div
                  key={tpl.id}
                  className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-400 dark:hover:border-blue-500 transition-colors flex flex-col justify-between gap-3"
                >
                  <div className="flex items-start gap-3">
                    <img
                      src={tpl.thumbnail}
                      alt={tpl.title}
                      onClick={() => {
                        onClose();
                        onViewTemplateDetails?.(tpl);
                      }}
                      className="w-20 h-16 rounded-xl object-cover shrink-0 border border-slate-200 dark:border-slate-700 cursor-pointer"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2 text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                        <span className="text-[#0F52BA] dark:text-sky-400 truncate">
                          {tpl.industry}
                        </span>
                        <span className="inline-flex items-center gap-0.5 text-amber-500 font-bold shrink-0">
                          <Star className="w-3 h-3 fill-amber-500" />
                          {tpl.rating.toFixed(2)}
                        </span>
                      </div>

                      <h4
                        onClick={() => {
                          onClose();
                          onViewTemplateDetails?.(tpl);
                        }}
                        className="text-xs font-extrabold text-slate-900 dark:text-white line-clamp-1 mt-0.5 cursor-pointer hover:text-[#0F52BA] dark:hover:text-[#84CC16]"
                      >
                        {tpl.title}
                      </h4>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-1 mt-0.5">
                        {tpl.tagline}
                      </p>
                    </div>
                  </div>

                  <div className="pt-2.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                    <span className="text-sm font-black text-slate-900 dark:text-white">
                      {tpl.isFree ? (
                        <span className="text-lime-700 dark:text-[#84CC16]">Free</span>
                      ) : (
                        formatCurrency(tpl.priceUSD, selectedCurrency)
                      )}
                    </span>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onLiveDemo ? onLiveDemo(tpl) : onViewTemplateDetails?.(tpl);
                        }}
                        className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 text-[11px] font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Eye className="w-3 h-3 text-[#0F52BA] dark:text-[#84CC16]" />
                        <span>Demo</span>
                      </button>

                      {tpl.isFree ? (
                        <button
                          type="button"
                          onClick={() => {
                            onClose();
                            onInstallDirect ? onInstallDirect(tpl) : onViewTemplateDetails?.(tpl);
                          }}
                          className="px-2.5 py-1 rounded-lg bg-[#84CC16] hover:bg-lime-400 text-[#0A3D91] text-[11px] font-black inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Link2 className="w-3 h-3" />
                          <span>Connect Free</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            onClose();
                            onQuickBuy ? onQuickBuy(tpl) : onViewTemplateDetails?.(tpl);
                          }}
                          className="px-2.5 py-1 rounded-lg bg-[#0F52BA] hover:bg-[#0A3D91] text-white text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Zap className="w-3 h-3 text-[#84CC16]" />
                          <span>Quick Buy</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
