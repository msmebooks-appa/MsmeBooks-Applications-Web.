import React, { useState } from 'react';
import { MarketplaceApp } from '../types/marketplace';
import { DynamicIcon } from './DynamicIcon';
import {
  X,
  Star,
  ShieldCheck,
  Check,
  CheckCircle2,
  Clock,
  Lock,
  Bell,
  BellRing,
  Scale,
  ExternalLink,
  Trash2,
  Sparkles,
  Globe2,
  Layers,
} from 'lucide-react';
import { useCurrency } from '../context/CurrencyContext';
import { useLanguage } from '../context/LanguageContext';

interface AppComparisonModalProps {
  isOpen: boolean;
  apps: MarketplaceApp[];
  installedAppIds: string[];
  notifiedAppIds?: string[];
  onClose: () => void;
  onRemoveApp: (appId: string) => void;
  onClearAll: () => void;
  onToggleInstall: (app: MarketplaceApp) => void;
  onNotifyMe?: (app: MarketplaceApp) => void;
  onViewDetails: (app: MarketplaceApp) => void;
}

export const AppComparisonModal: React.FC<AppComparisonModalProps> = ({
  isOpen,
  apps,
  installedAppIds,
  notifiedAppIds = [],
  onClose,
  onRemoveApp,
  onClearAll,
  onToggleInstall,
  onNotifyMe,
  onViewDetails,
}) => {
  const { getSubscriptionPricing } = useCurrency();
  const { t, tCategory } = useLanguage();
  const [connectingId, setConnectingId] = useState<string | null>(null);

  if (!isOpen || apps.length < 2) return null;

  const maxRating = Math.max(...apps.map((a) => a.rating || 0));
  const minSetupMinutes = Math.min(...apps.map((a) => a.setupTimeMinutes));

  const handleInstallClick = (app: MarketplaceApp) => {
    if (installedAppIds.includes(app.id)) {
      onToggleInstall(app);
      return;
    }
    setConnectingId(app.id);
    setTimeout(() => {
      setConnectingId(null);
      onToggleInstall(app);
    }, 600);
  };

  const colGridClass =
    apps.length === 2 ? 'grid-cols-2' : 'grid-cols-3';

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/65 dark:bg-black/80 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        className="w-full max-w-6xl bg-white dark:bg-[#0B152B] rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col max-h-[92vh] text-slate-800 dark:text-slate-100"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="px-5 py-4 sm:px-6 border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-[#0E1B36] flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-100 dark:bg-blue-950/70 border border-blue-200 dark:border-blue-900/60 text-[#0A58CA] dark:text-[#84CC16] flex items-center justify-center shrink-0">
              <Scale className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
                {t('compare.title')} ({apps.length} Apps)
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {t('compare.subtitle')}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                onClearAll();
                onClose();
              }}
              className="hidden sm:inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>{t('compare.clear')}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-slate-800 rounded-lg transition-colors"
              aria-label="Close comparison"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Comparison Table Body */}
        <div className="overflow-auto flex-1">
          <div className="min-w-[680px]">
            {/* Sticky App Column Headers */}
            <div className="grid grid-cols-[170px_1fr] border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B152B] sticky top-0 z-20 shadow-2xs">
              <div className="p-4 flex flex-col justify-end bg-slate-50/70 dark:bg-[#0E1B36]/80 border-r border-slate-200 dark:border-slate-800">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                  Selected Tools
                </span>
                <span className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                  Side-by-side matrix
                </span>
              </div>

              <div className={`grid ${colGridClass} divide-x divide-slate-200 dark:divide-slate-800`}>
                {apps.map((app) => {
                  const isInstalled = installedAppIds.includes(app.id);
                  const isComingSoon =
                    app.availabilityStatus === 'coming_soon' ||
                    app.availabilityStatus === 'in_development';
                  const isNotified = notifiedAppIds.includes(app.id);
                  const isConnecting = connectingId === app.id;

                  return (
                    <div key={app.id} className="p-4 flex flex-col justify-between gap-3 relative">
                      {apps.length > 2 && (
                        <button
                          type="button"
                          onClick={() => onRemoveApp(app.id)}
                          className="absolute top-3 right-3 p-1 text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/50 rounded-md transition-colors"
                          title="Remove from comparison"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      )}

                      <div className="flex items-start gap-3 pr-5">
                        <div className="w-11 h-11 rounded-xl bg-slate-50 dark:bg-[#132345] border border-slate-200 dark:border-slate-700 p-2 flex items-center justify-center shrink-0">
                          <DynamicIcon name={app.iconName} className="w-6 h-6" />
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1">
                            <h3 className="text-sm font-bold text-slate-900 dark:text-white truncate">
                              {app.name}
                            </h3>
                            {app.developer.verified && (
                              <ShieldCheck className="w-3.5 h-3.5 text-[#84CC16] shrink-0" />
                            )}
                          </div>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                            {tCategory(app.category)}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 pt-1">
                        {isComingSoon ? (
                          <button
                            type="button"
                            onClick={() => onNotifyMe?.(app)}
                            className={`flex-1 inline-flex items-center justify-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-lg border transition-all ${
                              isNotified
                                ? 'text-emerald-800 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-800'
                                : 'text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/50 hover:bg-amber-100 border-amber-200 dark:border-amber-800'
                            }`}
                          >
                            {isNotified ? (
                              <>
                                <BellRing className="w-3.5 h-3.5 text-emerald-600 dark:text-[#84CC16]" />
                                <span>{t('card.onWaitlist')}</span>
                              </>
                            ) : (
                              <>
                                <Bell className="w-3.5 h-3.5" />
                                <span>{t('card.notifyMe')}</span>
                              </>
                            )}
                          </button>
                        ) : isInstalled ? (
                          <button
                            type="button"
                            onClick={() => handleInstallClick(app)}
                            className="flex-1 inline-flex items-center justify-center gap-1 px-3 py-1.5 text-xs font-semibold text-emerald-800 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/50 hover:bg-emerald-100 border border-emerald-200 dark:border-emerald-800 rounded-lg transition-all"
                          >
                            <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                            <span>{t('card.connected')}</span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleInstallClick(app)}
                            disabled={isConnecting}
                            className="flex-1 inline-flex items-center justify-center gap-1 px-3 py-1.5 text-xs font-semibold text-white bg-[#0A58CA] hover:bg-[#07419A] rounded-lg shadow-2xs transition-all disabled:opacity-75"
                          >
                            {isConnecting ? (
                              <>
                                <span className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                <span>{t('card.connecting')}</span>
                              </>
                            ) : (
                              <span>{t('card.connect')}</span>
                            )}
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => {
                            onClose();
                            onViewDetails(app);
                          }}
                          className="p-1.5 text-slate-500 dark:text-slate-400 hover:text-[#0A58CA] dark:hover:text-[#84CC16] hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
                          title="View full details"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Row: Overview / Summary */}
            <ComparisonRow label="Summary" colGridClass={colGridClass}>
              {apps.map((app) => (
                <div key={app.id} className="p-4 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {app.tagline}
                </div>
              ))}
            </ComparisonRow>

            {/* Row: Pricing & Billing */}
            <ComparisonRow label="Pricing & Plan" colGridClass={colGridClass} highlightBg>
              {apps.map((app) => {
                const pricingDetails = getSubscriptionPricing(app.pricing);
                return (
                  <div key={app.id} className="p-4 space-y-1.5">
                    <div className="flex items-baseline gap-1.5 flex-wrap">
                      <span className="text-sm font-extrabold text-slate-900 dark:text-white">
                        {pricingDetails.displayPrice}
                      </span>
                      {pricingDetails.isDiscounted && (
                        <span className="text-[10px] font-black uppercase bg-[#84CC16] text-slate-950 px-1.5 py-0.5 rounded">
                          -20% Yearly
                        </span>
                      )}
                    </div>
                    {pricingDetails.isDiscounted && pricingDetails.strikeThroughPrice && (
                      <p className="text-[11px] text-slate-400 line-through">
                        {pricingDetails.strikeThroughPrice}
                      </p>
                    )}
                    <p className="text-[11px] font-semibold text-[#0A58CA] dark:text-[#84CC16]">
                      {app.pricing.model}
                    </p>
                    {pricingDetails.billingNote && (
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
                        {pricingDetails.billingNote}
                      </p>
                    )}
                  </div>
                );
              })}
            </ComparisonRow>

            {/* Row: Rating & Reviews */}
            <ComparisonRow label="User Rating" colGridClass={colGridClass}>
              {apps.map((app) => {
                const isBestRated = app.rating && app.rating === maxRating && maxRating > 0;
                return (
                  <div key={app.id} className="p-4 space-y-1.5">
                    {app.rating ? (
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="inline-flex items-center gap-1 text-sm font-extrabold text-slate-900 dark:text-white">
                          <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                          <span>{app.rating.toFixed(1)}</span>
                        </span>
                        <span className="text-xs text-slate-500 dark:text-slate-400">
                          ({app.reviewCount || 0} reviews)
                        </span>
                        {isBestRated && (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-[#84CC16] border border-emerald-200 dark:border-emerald-800 px-1.5 py-0.5 rounded">
                            <Sparkles className="w-2.5 h-2.5" />
                            Top Rated
                          </span>
                        )}
                      </div>
                    ) : (
                      <span className="text-xs text-slate-400">Not yet rated</span>
                    )}
                  </div>
                );
              })}
            </ComparisonRow>

            {/* Row: Developer */}
            <ComparisonRow label="Developer" colGridClass={colGridClass} highlightBg>
              {apps.map((app) => (
                <div key={app.id} className="p-4 space-y-1 text-xs">
                  <div className="flex items-center gap-1.5 font-bold text-slate-900 dark:text-white">
                    <span>{app.developer.name}</span>
                    {app.developer.verified && (
                      <ShieldCheck className="w-3.5 h-3.5 text-[#84CC16] shrink-0" />
                    )}
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    {app.developer.isMsmeBooksOriginal ? 'MsmeBooks Official Module' : 'Certified Partner Integration'}
                    {app.developer.headquarters ? ` · ${app.developer.headquarters}` : ''}
                  </p>
                </div>
              ))}
            </ComparisonRow>

            {/* Row: Compatibility & Setup */}
            <ComparisonRow label="Compatibility & Setup" colGridClass={colGridClass}>
              {apps.map((app) => {
                const isFastestSetup = app.setupTimeMinutes === minSetupMinutes;
                return (
                  <div key={app.id} className="p-4 space-y-2 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-slate-500 dark:text-slate-400">Required Plan</span>
                      <span className="font-semibold text-slate-800 dark:text-slate-200">
                        {app.compatibility.requiredPlan}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-slate-500 dark:text-slate-400">Min Core Version</span>
                      <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">
                        {app.compatibility.minMsmeBooksVersion}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-slate-500 dark:text-slate-400">Setup Time</span>
                      <span className="inline-flex items-center gap-1 font-semibold text-slate-800 dark:text-slate-200">
                        <Clock className="w-3 h-3 text-[#0A58CA] dark:text-[#84CC16]" />
                        <span>~{app.setupTimeMinutes} mins</span>
                        {isFastestSetup && (
                          <span className="text-[10px] font-bold text-emerald-700 dark:text-[#84CC16] bg-emerald-50 dark:bg-emerald-950/60 px-1.5 py-0.2 rounded">
                            Fastest
                          </span>
                        )}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-slate-500 dark:text-slate-400">Integration</span>
                      <span className="font-medium text-slate-700 dark:text-slate-300">
                        {app.integrationMethod}
                      </span>
                    </div>
                  </div>
                );
              })}
            </ComparisonRow>

            {/* Row: Key Features */}
            <ComparisonRow label="Key Features" colGridClass={colGridClass} highlightBg>
              {apps.map((app) => (
                <div key={app.id} className="p-4">
                  <ul className="space-y-2">
                    {app.features.map((feat, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-xs text-slate-700 dark:text-slate-300 leading-snug">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#84CC16] shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </ComparisonRow>

            {/* Row: Regions & Currencies */}
            <ComparisonRow label="Regions & Currencies" colGridClass={colGridClass}>
              {apps.map((app) => (
                <div key={app.id} className="p-4 space-y-2 text-xs">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400 dark:text-slate-500 flex items-center gap-1 mb-1">
                      <Globe2 className="w-3 h-3" /> Regions
                    </span>
                    <p className="text-slate-700 dark:text-slate-300">{app.supportedRegions.join(', ')}</p>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400 dark:text-slate-500 flex items-center gap-1 mb-1">
                      <Layers className="w-3 h-3" /> Currencies
                    </span>
                    <div className="flex flex-wrap gap-1">
                      {app.supportedCurrencies.map((cur) => (
                        <span
                          key={cur}
                          className="text-[10px] font-mono font-bold px-1.5 py-0.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded"
                        >
                          {cur}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </ComparisonRow>

            {/* Row: Permissions & Release */}
            <ComparisonRow label="Security & Release" colGridClass={colGridClass} highlightBg>
              {apps.map((app) => (
                <div key={app.id} className="p-4 space-y-2 text-xs">
                  <div className="space-y-1">
                    <span className="text-[10px] uppercase font-bold text-slate-400 dark:text-slate-500 flex items-center gap-1">
                      <Lock className="w-3 h-3" /> API Scopes
                    </span>
                    <ul className="space-y-1 text-[11px] text-slate-600 dark:text-slate-300">
                      {app.permissionsRequired.map((perm, idx) => (
                        <li key={idx}>• {perm}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="pt-2 border-t border-slate-200/70 dark:border-slate-800 text-[11px] text-slate-500 dark:text-slate-400">
                    Current Build: <strong className="text-slate-800 dark:text-slate-200">v{app.version}</strong> ({app.lastUpdated})
                  </div>
                </div>
              ))}
            </ComparisonRow>
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-3.5 sm:px-6 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0E1B36] flex items-center justify-between">
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Comparing {apps.length} of 3 maximum apps
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 text-xs font-semibold text-white bg-[#0A58CA] hover:bg-[#07419A] rounded-xl transition-colors"
          >
            Done Comparing
          </button>
        </div>
      </div>
    </div>
  );
};

interface ComparisonRowProps {
  label: string;
  colGridClass: string;
  highlightBg?: boolean;
  children: React.ReactNode;
}

const ComparisonRow: React.FC<ComparisonRowProps> = ({
  label,
  colGridClass,
  highlightBg = false,
  children,
}) => (
  <div
    className={`grid grid-cols-[170px_1fr] border-b border-slate-200/80 dark:border-slate-800 ${
      highlightBg ? 'bg-slate-50/50 dark:bg-[#0E1B36]/35' : 'bg-white dark:bg-[#0B152B]'
    }`}
  >
    <div className="p-4 border-r border-slate-200 dark:border-slate-800 flex items-start">
      <span className="text-xs font-bold text-slate-700 dark:text-slate-200">{label}</span>
    </div>
    <div className={`grid ${colGridClass} divide-x divide-slate-200/80 dark:divide-slate-800`}>
      {children}
    </div>
  </div>
);
