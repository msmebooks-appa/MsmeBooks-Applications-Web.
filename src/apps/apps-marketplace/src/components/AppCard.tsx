import React, { useState } from 'react';
import { MarketplaceApp } from '../types/marketplace';
import { DynamicIcon } from './DynamicIcon';
import { AlertCircle, AlertTriangle, Bell, BellRing, Check, CheckCircle2, Scale, ShieldCheck, ShoppingCart, Star } from 'lucide-react';
import { useCurrency } from '../context/CurrencyContext';
import { useLanguage } from '../context/LanguageContext';
import { CompatibilityReport } from '../utils/compatibilityCheck';

interface AppCardProps {
  app: MarketplaceApp;
  isInstalled: boolean;
  onViewDetails: (app: MarketplaceApp) => void;
  onToggleInstall: (app: MarketplaceApp) => void;
  isNotified?: boolean;
  onNotifyMe?: (app: MarketplaceApp) => void;
  selectionMode?: boolean;
  isSelected?: boolean;
  onToggleSelect?: (app: MarketplaceApp) => void;
  isCompared?: boolean;
  onToggleCompare?: (app: MarketplaceApp) => void;
  compareDisabled?: boolean;
  isInCart?: boolean;
  onToggleCart?: (app: MarketplaceApp) => void;
  compatibilityReport?: CompatibilityReport;
}

export const AppCard: React.FC<AppCardProps> = ({
  app,
  isInstalled,
  onViewDetails,
  onToggleInstall,
  isNotified = false,
  onNotifyMe,
  selectionMode = false,
  isSelected = false,
  onToggleSelect,
  isCompared = false,
  onToggleCompare,
  compareDisabled = false,
  isInCart = false,
  onToggleCart,
  compatibilityReport,
}) => {
  const { getSubscriptionPricing } = useCurrency();
  const { t, tCategory } = useLanguage();
  const [connecting, setConnecting] = useState(false);

  const isComingSoon = app.availabilityStatus === 'coming_soon' || app.availabilityStatus === 'in_development';
  const isSelectable = selectionMode && !isInstalled && !isComingSoon;

  const handleActionClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isInstalled) {
      onToggleInstall(app);
      return;
    }
    setConnecting(true);
    setTimeout(() => {
      setConnecting(false);
      onToggleInstall(app);
    }, 600);
  };

  const handleCardClick = () => {
    if (selectionMode) {
      if (isSelectable && onToggleSelect) {
        onToggleSelect(app);
      }
      return;
    }
    onViewDetails(app);
  };

  return (
    <div
      onClick={handleCardClick}
      className={`group bg-white dark:bg-[#0F1B33] rounded-2xl border transition-all flex flex-col justify-between p-5 relative ${
        selectionMode && !isSelectable
          ? 'border-slate-200/70 dark:border-slate-800/70 opacity-70 cursor-not-allowed'
          : isSelected
          ? 'border-[#0A58CA] dark:border-[#84CC16] ring-2 ring-[#0A58CA]/20 dark:ring-[#84CC16]/25 shadow-md shadow-blue-500/10 cursor-pointer'
          : 'border-slate-200/90 dark:border-slate-800 hover:border-[#0A58CA]/60 dark:hover:border-[#0A58CA] hover:shadow-lg hover:shadow-blue-500/5 cursor-pointer'
      }`}
    >
      {/* Bulk Selection Checkbox Overlay */}
      {selectionMode && (
        <div className="flex items-center justify-between mb-3 pb-2.5 border-b border-slate-100 dark:border-slate-800/80">
          {isSelectable ? (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onToggleSelect?.(app);
              }}
              className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200"
              aria-pressed={isSelected}
            >
              <span
                className={`w-4.5 h-4.5 rounded-md border flex items-center justify-center transition-colors ${
                  isSelected
                    ? 'bg-[#0A58CA] dark:bg-[#84CC16] border-[#0A58CA] dark:border-[#84CC16] text-white dark:text-slate-950'
                    : 'bg-white dark:bg-[#132345] border-slate-300 dark:border-slate-600'
                }`}
              >
                {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
              </span>
              <span className={isSelected ? 'text-[#0A58CA] dark:text-[#84CC16] font-bold' : ''}>
                {isSelected ? 'Selected for install' : 'Select app'}
              </span>
            </button>
          ) : (
            <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-400 dark:text-slate-500">
              {isInstalled ? (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                  <span>{t('cat.bulkAlreadyInstalled')}</span>
                </>
              ) : (
                <span>{t('cat.bulkComingSoonNotice')}</span>
              )}
            </span>
          )}
        </div>
      )}

      <div>
        {/* Top Header: App Icon + Lead Title + Verified Kicker */}
        <div className="flex items-start gap-3.5 mb-3">
          <div className="w-12 h-12 rounded-xl bg-slate-50 dark:bg-[#132345] border border-slate-200/80 dark:border-slate-700/60 p-2 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
            <DynamicIcon name={app.iconName} className="w-7 h-7" />
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-1.5 flex-wrap min-w-0">
                <h3 className="text-base font-bold text-slate-900 dark:text-white group-hover:text-[#0A58CA] dark:group-hover:text-[#84CC16] transition-colors truncate">
                  {app.name}
                </h3>
                {app.developer.verified && (
                  <span title="Verified Certified Developer">
                    <ShieldCheck className="w-4 h-4 text-[#84CC16] shrink-0" />
                  </span>
                )}
              </div>

              {onToggleCompare && !selectionMode && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    if (!compareDisabled || isCompared) {
                      onToggleCompare(app);
                    }
                  }}
                  disabled={compareDisabled && !isCompared}
                  className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] font-semibold border transition-all shrink-0 ${
                    isCompared
                      ? 'bg-[#0A58CA] dark:bg-[#84CC16] text-white dark:text-slate-950 border-[#0A58CA] dark:border-[#84CC16] shadow-2xs'
                      : compareDisabled
                      ? 'bg-slate-50 dark:bg-slate-900 text-slate-300 dark:text-slate-600 border-slate-200 dark:border-slate-800 cursor-not-allowed'
                      : 'bg-slate-50 dark:bg-[#132345] text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-[#0A58CA] dark:hover:border-[#84CC16] hover:text-[#0A58CA] dark:hover:text-[#84CC16]'
                  }`}
                  title={
                    isCompared
                      ? 'Remove from comparison'
                      : compareDisabled
                      ? 'Maximum 3 apps selected for comparison'
                      : 'Add to side-by-side comparison'
                  }
                  aria-pressed={isCompared}
                >
                  <Scale className="w-3 h-3" />
                  <span>{isCompared ? t('card.comparing') : t('card.compare')}</span>
                </button>
              )}
            </div>

            {/* Zero-Pill Unboxed Metadata */}
            <div className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 truncate">
              <span>{tCategory(app.category)}</span>
              <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">·</span>
              <span>{app.integrationMethod}</span>
            </div>
          </div>
        </div>

        {/* Tagline / Short Description */}
        <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2 leading-relaxed mb-4">
          {app.tagline}
        </p>

        {/* Compatibility and Developer line */}
        <div className="pt-3 border-t border-slate-100 dark:border-slate-800/80 space-y-1.5 text-[11px] text-slate-500 dark:text-slate-400">
          <div className="flex items-center justify-between">
            <span className="text-slate-400 dark:text-slate-500">{t('modal.developer')}</span>
            <span className="font-medium text-slate-700 dark:text-slate-200 truncate max-w-[150px]">
              {app.developer.name}
            </span>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-slate-400 dark:text-slate-500">{t('modal.requiredPlan')}</span>
            <span className="font-medium text-slate-700 dark:text-slate-200">
              {app.compatibility.requiredPlan}
            </span>
          </div>

          {app.rating && (
            <div className="flex items-center justify-between">
              <span className="text-slate-400 dark:text-slate-500">{t('card.rating')}</span>
              <span className="font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1">
                <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                <span className="tabular-nums">{app.rating.toFixed(1)}</span>
                <span className="text-slate-400 dark:text-slate-500 font-normal">({app.reviewCount})</span>
              </span>
            </div>
          )}

          {!isInstalled && !isComingSoon && compatibilityReport && (
            <div className="flex items-center justify-between gap-2 pt-0.5">
              <span className="text-slate-400 dark:text-slate-500 shrink-0">Compatibility</span>
              {compatibilityReport.overallStatus === 'conflict' ? (
                <span
                  className="inline-flex items-center gap-1 font-semibold text-rose-600 dark:text-rose-400 truncate max-w-[175px]"
                  title={compatibilityReport.summaryTitle}
                >
                  <AlertTriangle className="w-3 h-3 shrink-0" />
                  <span className="truncate">
                    Conflict: {compatibilityReport.conflicts[0]?.relatedAppName}
                  </span>
                </span>
              ) : compatibilityReport.overallStatus === 'action_required' ? (
                <span
                  className="inline-flex items-center gap-1 font-semibold text-amber-700 dark:text-amber-400 truncate max-w-[175px]"
                  title={compatibilityReport.summaryTitle}
                >
                  <AlertCircle className="w-3 h-3 shrink-0" />
                  <span className="truncate">
                    {compatibilityReport.missingRequirements.some((r) => r.requirementType === 'required')
                      ? `Needs: ${compatibilityReport.missingRequirements[0]?.requiredApps[0]?.name}`
                      : `Needs ${app.compatibility.requiredPlan}`}
                  </span>
                </span>
              ) : compatibilityReport.overallStatus === 'caution' ? (
                <span
                  className="inline-flex items-center gap-1 font-semibold text-amber-700 dark:text-amber-400 truncate max-w-[175px]"
                  title={compatibilityReport.summaryTitle}
                >
                  <AlertCircle className="w-3 h-3 shrink-0" />
                  <span className="truncate">
                    {compatibilityReport.conflicts[0]
                      ? `Overlap: ${compatibilityReport.conflicts[0].relatedAppName}`
                      : 'Setup caution'}
                  </span>
                </span>
              ) : (
                <span
                  className="inline-flex items-center gap-1 font-semibold text-emerald-700 dark:text-[#84CC16] truncate max-w-[175px]"
                  title={compatibilityReport.summaryDescription}
                >
                  <CheckCircle2 className="w-3 h-3 shrink-0" />
                  <span className="truncate">
                    {compatibilityReport.synergies.length > 0
                      ? `Compatible · ${compatibilityReport.synergies.length} synergy`
                      : 'Compatible'}
                  </span>
                </span>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Card Footer: Pricing Display & Action Controls */}
      <div className="mt-5 pt-3.5 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between gap-2">
        {(() => {
          const pricingDetails = getSubscriptionPricing(app.pricing);
          return (
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <p className="text-[10px] uppercase font-bold text-slate-400 dark:text-slate-500">
                  {t('card.pricing')}
                </p>
                {pricingDetails.isDiscounted && (
                  <span className="text-[9px] font-black uppercase tracking-wider text-emerald-700 dark:text-[#84CC16] bg-emerald-50 dark:bg-emerald-950/70 border border-emerald-200 dark:border-emerald-800/80 px-1 py-0.2 rounded">
                    -20%
                  </span>
                )}
              </div>
              <div className="flex items-baseline gap-1.5 flex-wrap">
                <p
                  className="text-xs sm:text-sm font-extrabold text-slate-900 dark:text-white truncate max-w-[130px]"
                  title={pricingDetails.displayPrice}
                >
                  {pricingDetails.displayPrice}
                </p>
                {pricingDetails.isDiscounted && pricingDetails.strikeThroughPrice && (
                  <span className="text-[10px] text-slate-400 dark:text-slate-500 line-through truncate">
                    {pricingDetails.strikeThroughPrice}
                  </span>
                )}
              </div>
              {pricingDetails.isDiscounted && pricingDetails.annualTotalFormatted && (
                <p className="text-[9px] text-slate-500 dark:text-slate-400 font-medium truncate">
                  {pricingDetails.annualTotalFormatted} ({t('billing.billedAnnually')})
                </p>
              )}
            </div>
          );
        })()}

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onViewDetails(app);
            }}
            className="px-2.5 py-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
          >
            {t('card.details')}
          </button>

          {isComingSoon ? (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onNotifyMe?.(app);
              }}
              className={`inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-lg border transition-all ${
                isNotified
                  ? 'text-emerald-800 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-800'
                  : 'text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/50 hover:bg-amber-100 dark:hover:bg-amber-900/60 border-amber-200 dark:border-amber-800/80'
              }`}
              title={isNotified ? 'Launch alert active' : 'Get notified when this app launches'}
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
              onClick={handleActionClick}
              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-emerald-800 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/50 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 border border-emerald-200 dark:border-emerald-800 rounded-lg transition-all"
              title="Click to disconnect"
            >
              <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              <span>{t('card.connected')}</span>
            </button>
          ) : (
            <>
              {onToggleCart && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleCart(app);
                  }}
                  className={`p-1.5 rounded-lg border transition-all ${
                    isInCart
                      ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-[#84CC16] border-emerald-300 dark:border-emerald-700'
                      : 'bg-slate-50 dark:bg-[#132345] text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-[#0A58CA] hover:text-[#0A58CA] dark:hover:text-[#84CC16]'
                  }`}
                  title={isInCart ? 'Remove from Cart' : 'Add to Checkout Cart'}
                  aria-pressed={isInCart}
                >
                  <ShoppingCart className="w-3.5 h-3.5" />
                </button>
              )}
              <button
                type="button"
                onClick={handleActionClick}
                disabled={connecting}
                className="inline-flex items-center gap-1 px-3.5 py-1.5 text-xs font-semibold text-white bg-[#0A58CA] hover:bg-[#07419A] active:bg-[#053275] rounded-lg shadow-2xs transition-all disabled:opacity-75"
              >
                {connecting ? (
                  <>
                    <span className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>{t('card.connecting')}</span>
                  </>
                ) : (
                  <span>{t('card.connect')}</span>
                )}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
