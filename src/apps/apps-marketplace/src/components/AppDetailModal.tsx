import React, { useState, useMemo, useEffect } from 'react';
import { MarketplaceApp, WorkspaceProfile, AppReview } from '../types/marketplace';
import { DynamicIcon } from './DynamicIcon';
import { AppReviewsTab } from './AppReviewsTab';
import {
  X,
  ShieldCheck,
  Check,
  Star,
  ExternalLink,
  Mail,
  Globe,
  Clock,
  Layers,
  FileText,
  AlertCircle,
  AlertTriangle,
  Lock,
  ChevronRight,
  HelpCircle,
  MessageSquare,
  Sparkles,
  History,
  GitCommit,
  Tag,
  Calendar,
  CheckCircle2,
  Bell,
  BellRing,
  ShoppingCart,
  Link2,
  ArrowUpRight,
  Zap,
} from 'lucide-react';
import { useCurrency } from '../context/CurrencyContext';
import { useLanguage } from '../context/LanguageContext';
import { BillingCycleSwitcher } from './BillingCycleSwitcher';
import { analyzeAppCompatibility } from '../utils/compatibilityCheck';

interface AppDetailModalProps {
  app: MarketplaceApp;
  isInstalled: boolean;
  onClose: () => void;
  onToggleInstall: (app: MarketplaceApp) => void;
  workspace: WorkspaceProfile;
  allApps?: MarketplaceApp[];
  onSwitchApp?: (app: MarketplaceApp) => void;
  onQuickInstallApp?: (app: MarketplaceApp) => void;
  onUpgradePlan?: (plan: WorkspaceProfile['plan']) => void;
  reviews?: AppReview[];
  onAddReview?: (review: Omit<AppReview, 'id' | 'createdAt' | 'helpfulCount'>) => void;
  onHelpfulVote?: (reviewId: string) => void;
  isNotified?: boolean;
  onNotifyMe?: (app: MarketplaceApp) => void;
  isInCart?: boolean;
  onToggleCart?: (app: MarketplaceApp) => void;
}

export const AppDetailModal: React.FC<AppDetailModalProps> = ({
  app,
  isInstalled,
  onClose,
  onToggleInstall,
  workspace,
  allApps = [],
  onSwitchApp,
  onQuickInstallApp,
  onUpgradePlan,
  reviews = [],
  onAddReview,
  onHelpfulVote,
  isNotified = false,
  onNotifyMe,
  isInCart = false,
  onToggleCart,
}) => {
  const {
    formatAppPrice,
    currency,
    currencyInfo,
    billingCycle,
    setBillingCycle,
    getSubscriptionPricing,
  } = useCurrency();
  const { t, tCategory } = useLanguage();
  const [activeTab, setActiveTab] = useState<'overview' | 'features' | 'compatibility' | 'pricing' | 'permissions' | 'releases' | 'reviews'>('overview');
  const [isSimulatingConnect, setIsSimulatingConnect] = useState(false);
  const [showCompatibilityGuard, setShowCompatibilityGuard] = useState(false);

  useEffect(() => {
    setShowCompatibilityGuard(false);
  }, [app.id]);

  const installedApps = useMemo(() => {
    return allApps.filter((a) => workspace.installedAppIds.includes(a.id));
  }, [allApps, workspace.installedAppIds]);

  const compatibilityReport = useMemo(() => {
    const catalog = allApps.length > 0 ? allApps : [app];
    return analyzeAppCompatibility(app, installedApps, catalog, workspace);
  }, [app, installedApps, allApps, workspace]);

  const hasHardBlocker =
    !isInstalled &&
    (compatibilityReport.conflicts.length > 0 ||
      compatibilityReport.missingRequirements.some((r) => r.requirementType === 'required') ||
      !compatibilityReport.planCheck.passed);

  const isComingSoon = app.availabilityStatus === 'coming_soon' || app.availabilityStatus === 'in_development';

  const executeConnect = () => {
    setShowCompatibilityGuard(false);
    setIsSimulatingConnect(true);
    setTimeout(() => {
      setIsSimulatingConnect(false);
      onToggleInstall(app);
    }, 700);
  };

  const handleConnectAction = () => {
    if (isInstalled) {
      onToggleInstall(app);
      return;
    }
    if (hasHardBlocker && !showCompatibilityGuard) {
      setShowCompatibilityGuard(true);
      return;
    }
    executeConnect();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 dark:bg-black/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 md:p-6 animate-in fade-in duration-150">
      <div
        className="bg-white dark:bg-[#0B152B] rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 w-full max-w-3xl max-h-[92vh] flex flex-col overflow-hidden transition-colors"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="p-6 border-b border-slate-200/80 dark:border-slate-800 bg-slate-50/60 dark:bg-[#0E1B36] flex items-start justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="w-16 h-16 rounded-2xl bg-white dark:bg-[#132345] border border-slate-200 dark:border-slate-700 p-3 shadow-xs flex items-center justify-center shrink-0">
              <DynamicIcon name={app.iconName} className="w-10 h-10" />
            </div>

            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">{app.name}</h2>
                {app.developer.verified && (
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-800 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/50 px-2 py-0.5 rounded-md border border-emerald-200 dark:border-emerald-800">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#84CC16]" />
                    Verified Partner
                  </span>
                )}
                {app.developer.isMsmeBooksOriginal && (
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#0A58CA] dark:text-[#84CC16] bg-blue-50 dark:bg-blue-950/60 px-2 py-0.5 rounded-md border border-blue-200 dark:border-blue-900">
                    MsmeBooks Original
                  </span>
                )}
              </div>

              {/* Zero-Pill Unboxed Metadata */}
              <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mt-1 flex-wrap">
                <span>{app.category}</span>
                <span aria-hidden="true">·</span>
                <span>By {app.developer.name}</span>
                <span aria-hidden="true">·</span>
                <span>v{app.version}</span>
                {app.rating && (
                  <>
                    <span aria-hidden="true">·</span>
                    <button
                      type="button"
                      onClick={() => setActiveTab('reviews')}
                      className="flex items-center gap-1 font-semibold text-slate-800 dark:text-slate-200 hover:text-[#0A58CA] dark:hover:text-[#84CC16] transition-colors cursor-pointer"
                      title="View reviews and ratings"
                    >
                      <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                      <span className="tabular-nums">
                        {reviews.filter((r) => r.appId === app.id).length > 0
                          ? (
                              reviews
                                .filter((r) => r.appId === app.id)
                                .reduce((s, r) => s + r.rating, 0) /
                              reviews.filter((r) => r.appId === app.id).length
                            ).toFixed(1)
                          : app.rating.toFixed(1)}
                      </span>
                      <span className="text-slate-400 dark:text-slate-500 font-normal hover:underline">
                        ({reviews.filter((r) => r.appId === app.id).length || app.reviewCount} reviews)
                      </span>
                    </button>
                  </>
                )}
              </div>

              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-2 line-clamp-2">{app.tagline}</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Navigation Tabs (Interactive Segmented Buttons) */}
        <div className="px-6 pt-3 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B152B] flex items-center gap-1 overflow-x-auto">
          <button
            onClick={() => setActiveTab('overview')}
            className={`px-3 py-2 text-xs font-semibold rounded-t-lg transition-colors border-b-2 whitespace-nowrap ${
              activeTab === 'overview'
                ? 'border-[#0A58CA] dark:border-[#84CC16] text-[#0A58CA] dark:text-[#84CC16]'
                : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {t('modal.tabOverview')}
          </button>
          <button
            onClick={() => setActiveTab('features')}
            className={`px-3 py-2 text-xs font-semibold rounded-t-lg transition-colors border-b-2 whitespace-nowrap ${
              activeTab === 'features'
                ? 'border-[#0A58CA] dark:border-[#84CC16] text-[#0A58CA] dark:text-[#84CC16]'
                : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {t('modal.tabFeatures')}
          </button>
          <button
            onClick={() => setActiveTab('compatibility')}
            className={`px-3 py-2 text-xs font-semibold rounded-t-lg transition-colors border-b-2 whitespace-nowrap flex items-center gap-1.5 ${
              activeTab === 'compatibility'
                ? 'border-[#0A58CA] dark:border-[#84CC16] text-[#0A58CA] dark:text-[#84CC16]'
                : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <span>{t('modal.tabCompatibility')}</span>
            {compatibilityReport.overallStatus === 'conflict' && (
              <span className="inline-flex items-center gap-0.5 text-[10px] font-bold px-1.5 py-0.2 rounded bg-rose-100 dark:bg-rose-950/70 text-rose-700 dark:text-rose-300 tabular-nums">
                <AlertTriangle className="w-2.5 h-2.5" />
                {compatibilityReport.conflicts.length}
              </span>
            )}
            {(compatibilityReport.overallStatus === 'action_required' ||
              compatibilityReport.overallStatus === 'caution') && (
              <span className="inline-flex items-center gap-0.5 text-[10px] font-bold px-1.5 py-0.2 rounded bg-amber-100 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300 tabular-nums">
                <AlertCircle className="w-2.5 h-2.5" />
                {compatibilityReport.missingRequirements.length +
                  compatibilityReport.conflicts.length +
                  (compatibilityReport.planCheck.passed ? 0 : 1)}
              </span>
            )}
          </button>
          <button
            onClick={() => setActiveTab('pricing')}
            className={`px-3 py-2 text-xs font-semibold rounded-t-lg transition-colors border-b-2 whitespace-nowrap ${
              activeTab === 'pricing'
                ? 'border-[#0A58CA] dark:border-[#84CC16] text-[#0A58CA] dark:text-[#84CC16]'
                : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {t('modal.tabPricing')}
          </button>
          <button
            onClick={() => setActiveTab('permissions')}
            className={`px-3 py-2 text-xs font-semibold rounded-t-lg transition-colors border-b-2 whitespace-nowrap ${
              activeTab === 'permissions'
                ? 'border-[#0A58CA] dark:border-[#84CC16] text-[#0A58CA] dark:text-[#84CC16]'
                : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Security & Scopes
          </button>
          <button
            onClick={() => setActiveTab('releases')}
            className={`px-3 py-2 text-xs font-semibold rounded-t-lg transition-colors border-b-2 whitespace-nowrap flex items-center gap-1.5 ${
              activeTab === 'releases'
                ? 'border-[#0A58CA] dark:border-[#84CC16] text-[#0A58CA] dark:text-[#84CC16]'
                : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <History className="w-3.5 h-3.5" />
            <span>{t('modal.tabReleaseHistory')}</span>
            {app.releaseHistory && app.releaseHistory.length > 0 ? (
              <span className="text-[10px] bg-blue-50 dark:bg-blue-950/60 text-[#0A58CA] dark:text-[#84CC16] px-1.5 py-0.2 rounded-full font-mono font-bold">
                {app.releaseHistory.length}
              </span>
            ) : (
              <span className="text-[10px] bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 px-1.5 py-0.2 rounded-full font-mono">
                v{app.version}
              </span>
            )}
          </button>
          <button
            onClick={() => setActiveTab('reviews')}
            className={`px-3 py-2 text-xs font-semibold rounded-t-lg transition-colors border-b-2 whitespace-nowrap flex items-center gap-1.5 ${
              activeTab === 'reviews'
                ? 'border-[#0A58CA] dark:border-[#84CC16] text-[#0A58CA] dark:text-[#84CC16]'
                : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
            <span>{t('modal.tabReviews')}</span>
            <span className="text-[10px] bg-slate-100 dark:bg-slate-800 px-1.5 py-0.2 rounded-full font-mono">
              {reviews.filter((r) => r.appId === app.id).length}
            </span>
          </button>
        </div>

        {/* Modal Scrollable Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1 text-sm text-slate-700 dark:text-slate-300">
          {/* Automatic App Compatibility Check Banner */}
          {activeTab !== 'compatibility' && (
            <div
              className={`p-3.5 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                compatibilityReport.overallStatus === 'conflict'
                  ? 'bg-rose-50/90 dark:bg-rose-950/35 border-rose-200 dark:border-rose-900/70 text-rose-900 dark:text-rose-200'
                  : compatibilityReport.overallStatus === 'action_required' ||
                    compatibilityReport.overallStatus === 'caution'
                  ? 'bg-amber-50/90 dark:bg-amber-950/35 border-amber-200 dark:border-amber-900/70 text-amber-900 dark:text-amber-200'
                  : 'bg-emerald-50/80 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-900/60 text-emerald-900 dark:text-emerald-200'
              }`}
            >
              <div className="flex items-start gap-2.5 min-w-0">
                {compatibilityReport.overallStatus === 'conflict' ? (
                  <AlertTriangle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
                ) : compatibilityReport.overallStatus === 'action_required' ||
                  compatibilityReport.overallStatus === 'caution' ? (
                  <AlertCircle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                ) : (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-[#84CC16] shrink-0 mt-0.5" />
                )}
                <div className="min-w-0">
                  <p className="text-xs font-bold leading-snug">
                    Compatibility Check: {compatibilityReport.summaryTitle}
                  </p>
                  <p className="text-[11px] opacity-90 mt-0.5 leading-relaxed line-clamp-2">
                    {compatibilityReport.summaryDescription}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                {!isInstalled &&
                  compatibilityReport.missingRequirements[0]?.requirementType === 'required' &&
                  compatibilityReport.missingRequirements[0]?.requiredApps[0] &&
                  compatibilityReport.missingRequirements[0].requiredApps[0].availabilityStatus === 'available' &&
                  onQuickInstallApp && (
                    <button
                      type="button"
                      onClick={() =>
                        onQuickInstallApp(compatibilityReport.missingRequirements[0].requiredApps[0])
                      }
                      className="px-2.5 py-1.5 text-[11px] font-bold bg-amber-600 hover:bg-amber-700 text-white rounded-lg transition-colors whitespace-nowrap"
                    >
                      Connect {compatibilityReport.missingRequirements[0].requiredApps[0].name.split(' ')[0]}
                    </button>
                  )}
                <button
                  type="button"
                  onClick={() => setActiveTab('compatibility')}
                  className="px-2.5 py-1.5 text-[11px] font-semibold bg-white/80 dark:bg-slate-900/70 hover:bg-white dark:hover:bg-slate-900 border border-current/20 rounded-lg transition-colors whitespace-nowrap"
                >
                  Inspect Check
                </button>
              </div>
            </div>
          )}

          {activeTab === 'overview' && (
            <div className="space-y-5">
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-2">About this Application</h4>
                <p className="leading-relaxed text-slate-600 dark:text-slate-300">{app.fullDescription}</p>
              </div>

              {/* Supported Regional Coverage */}
              <div className="p-4 bg-slate-50 dark:bg-[#0F1B33] rounded-xl border border-slate-200/80 dark:border-slate-800 space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Market Availability</h4>
                <div className="flex flex-wrap gap-2 text-xs">
                  <span className="font-semibold text-slate-700 dark:text-slate-200">Supported Regions:</span>
                  <span className="text-slate-600 dark:text-slate-300">{app.supportedRegions.join(', ')}</span>
                </div>
                <div className="flex flex-wrap gap-2 text-xs">
                  <span className="font-semibold text-slate-700 dark:text-slate-200">Supported Currencies:</span>
                  <span className="text-slate-600 dark:text-slate-300 font-mono">{app.supportedCurrencies.join(', ')}</span>
                </div>
              </div>

              {/* Quick Spec Highlights */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <div className="p-3 border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-[#0F1B33]">
                  <span className="text-[11px] text-slate-400 dark:text-slate-500 block font-medium">Integration Method</span>
                  <span className="text-xs font-bold text-slate-900 dark:text-white mt-0.5 block">{app.integrationMethod}</span>
                </div>
                <div className="p-3 border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-[#0F1B33]">
                  <span className="text-[11px] text-slate-400 dark:text-slate-500 block font-medium">Setup Duration</span>
                  <span className="text-xs font-bold text-slate-900 dark:text-white mt-0.5 block">~{app.setupTimeMinutes} minutes</span>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('releases')}
                  className="p-3 border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-[#0F1B33] text-left hover:border-[#0A58CA]/50 dark:hover:border-[#84CC16]/50 transition-colors group"
                  title="View complete release history and changelog"
                >
                  <span className="text-[11px] text-slate-400 dark:text-slate-500 font-medium flex items-center justify-between">
                    <span>Version & History</span>
                    <History className="w-3 h-3 text-[#0A58CA] dark:text-[#84CC16] opacity-0 group-hover:opacity-100 transition-opacity" />
                  </span>
                  <span className="text-xs font-bold text-slate-900 dark:text-white mt-0.5 block">
                    v{app.version} · {app.lastUpdated}
                  </span>
                </button>
              </div>
            </div>
          )}

          {activeTab === 'features' && (
            <div className="space-y-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">Key Features & Workflow Benefits</h4>
              <ul className="space-y-2.5">
                {app.features.map((feat, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                    <span className="w-5 h-5 rounded-full bg-blue-50 dark:bg-blue-950/60 text-[#0A58CA] dark:text-[#84CC16] flex items-center justify-center shrink-0 mt-0.5">
                      <Check className="w-3 h-3 text-[#0A58CA] dark:text-[#84CC16]" />
                    </span>
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {activeTab === 'compatibility' && (
            <div className="space-y-5">
              {/* Live Compatibility Diagnostic Summary */}
              <div
                className={`p-4 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                  compatibilityReport.overallStatus === 'conflict'
                    ? 'bg-rose-50 dark:bg-rose-950/35 border-rose-200 dark:border-rose-900'
                    : compatibilityReport.overallStatus === 'action_required' ||
                      compatibilityReport.overallStatus === 'caution'
                    ? 'bg-amber-50 dark:bg-amber-950/35 border-amber-200 dark:border-amber-900'
                    : 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-900'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                      compatibilityReport.overallStatus === 'conflict'
                        ? 'bg-rose-100 dark:bg-rose-900/60 text-rose-700 dark:text-rose-300'
                        : compatibilityReport.overallStatus === 'action_required' ||
                          compatibilityReport.overallStatus === 'caution'
                        ? 'bg-amber-100 dark:bg-amber-900/60 text-amber-700 dark:text-amber-300'
                        : 'bg-emerald-100 dark:bg-emerald-900/60 text-emerald-700 dark:text-[#84CC16]'
                    }`}
                  >
                    {compatibilityReport.overallStatus === 'conflict' ? (
                      <AlertTriangle className="w-5 h-5" />
                    ) : compatibilityReport.overallStatus === 'action_required' ||
                      compatibilityReport.overallStatus === 'caution' ? (
                      <AlertCircle className="w-5 h-5" />
                    ) : (
                      <CheckCircle2 className="w-5 h-5" />
                    )}
                  </div>
                  <div>
                    <h4 className="text-sm font-extrabold text-slate-900 dark:text-white">
                      {compatibilityReport.summaryTitle}
                    </h4>
                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                      {compatibilityReport.summaryDescription}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1.5 tabular-nums">
                      Analyzed {compatibilityReport.installedScannedCount} installed workspace integration
                      {compatibilityReport.installedScannedCount === 1 ? '' : 's'} · Plan: {workspace.plan}
                    </p>
                  </div>
                </div>
              </div>

              {/* Potential Conflicts with Installed Apps */}
              {compatibilityReport.conflicts.length > 0 && (
                <div className="space-y-2.5">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-rose-700 dark:text-rose-400 flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    <span>Potential Conflicts Detected ({compatibilityReport.conflicts.length})</span>
                  </h4>
                  <div className="space-y-3">
                    {compatibilityReport.conflicts.map((conflict) => {
                      const conflictingApp = allApps.find((a) => a.id === conflict.relatedAppId);
                      return (
                        <div
                          key={conflict.id}
                          className="p-4 rounded-xl border border-rose-200 dark:border-rose-900/70 bg-rose-50/50 dark:bg-rose-950/20 space-y-2.5"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-xs font-bold text-slate-900 dark:text-white">
                              {conflict.title} · Conflicts with {conflict.relatedAppName}
                            </span>
                            <span className="text-[10px] font-bold uppercase tracking-wider text-rose-700 dark:text-rose-300">
                              {conflict.severity === 'high' ? 'High Conflict Risk' : 'Routing Caution'}
                            </span>
                          </div>
                          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                            {conflict.description}
                          </p>
                          <div className="pt-2 border-t border-rose-200/70 dark:border-rose-900/50 text-[11px] text-slate-700 dark:text-slate-300">
                            <strong className="text-slate-900 dark:text-white">Recommended Resolution:</strong>{' '}
                            {conflict.resolution}
                          </div>
                          {conflictingApp && (
                            <div className="flex flex-wrap items-center gap-2 pt-1">
                              {onSwitchApp && (
                                <button
                                  type="button"
                                  onClick={() => onSwitchApp(conflictingApp)}
                                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-semibold bg-white dark:bg-[#0F1B33] text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:border-[#0A58CA] rounded-lg transition-colors"
                                >
                                  <span>Inspect {conflictingApp.name}</span>
                                  <ArrowUpRight className="w-3 h-3" />
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => onToggleInstall(conflictingApp)}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-semibold bg-rose-100 dark:bg-rose-900/50 text-rose-800 dark:text-rose-200 hover:bg-rose-200 dark:hover:bg-rose-900/80 rounded-lg transition-colors"
                              >
                                <span>Disconnect {conflictingApp.name}</span>
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Missing & Satisfied Integration Prerequisites */}
              {(compatibilityReport.missingRequirements.length > 0 ||
                compatibilityReport.satisfiedRequirements.length > 0) && (
                <div className="space-y-2.5">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                    <Link2 className="w-3.5 h-3.5" />
                    <span>Integration Dependencies</span>
                  </h4>

                  <div className="space-y-3">
                    {compatibilityReport.missingRequirements.map((req) => (
                      <div
                        key={req.id}
                        className="p-4 rounded-xl border border-amber-200 dark:border-amber-900/70 bg-amber-50/50 dark:bg-amber-950/20 space-y-3"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                            <AlertCircle className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
                            <span>{req.title}</span>
                          </span>
                          <span className="text-[10px] font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300">
                            {req.requirementType === 'required' ? 'Missing Prerequisite' : 'Recommended'}
                          </span>
                        </div>
                        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                          {req.description}
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {req.requiredApps.map((reqApp) => (
                            <div
                              key={reqApp.id}
                              className="flex items-center gap-2 p-2 rounded-lg bg-white dark:bg-[#0F1B33] border border-amber-200/80 dark:border-slate-700"
                            >
                              <DynamicIcon name={reqApp.iconName} className="w-5 h-5 shrink-0" />
                              <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                                {reqApp.name}
                              </span>
                              {onSwitchApp && (
                                <button
                                  type="button"
                                  onClick={() => onSwitchApp(reqApp)}
                                  className="px-2 py-1 text-[11px] font-semibold text-slate-600 dark:text-slate-300 hover:text-[#0A58CA] dark:hover:text-[#84CC16] hover:bg-slate-100 dark:hover:bg-slate-800 rounded transition-colors"
                                >
                                  View
                                </button>
                              )}
                              {reqApp.availabilityStatus === 'available' && onQuickInstallApp && (
                                <button
                                  type="button"
                                  onClick={() => onQuickInstallApp(reqApp)}
                                  className="px-2.5 py-1 text-[11px] font-bold bg-[#0A58CA] hover:bg-[#07419A] text-white rounded transition-colors"
                                >
                                  Connect
                                </button>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}

                    {compatibilityReport.satisfiedRequirements.map((req) => (
                      <div
                        key={req.id}
                        className="p-3.5 rounded-xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/40 dark:bg-emerald-950/20 flex items-start justify-between gap-3"
                      >
                        <div className="flex items-start gap-2.5">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-[#84CC16] shrink-0 mt-0.5" />
                          <div>
                            <p className="text-xs font-bold text-slate-900 dark:text-white">
                              {req.title}
                            </p>
                            <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5">
                              Satisfied by your active <strong className="text-emerald-800 dark:text-emerald-300">{req.satisfiedByApp?.name}</strong> integration.
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Plan & Core Platform Requirements */}
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-2">MsmeBooks Requirements</h4>
                <div className="p-4 bg-slate-50 dark:bg-[#0F1B33] border border-slate-200 dark:border-slate-800 rounded-xl space-y-2.5">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-600 dark:text-slate-400">Minimum Platform Version</span>
                    <span className="font-bold text-slate-900 dark:text-white font-mono">{app.compatibility.minMsmeBooksVersion}</span>
                  </div>
                  <div className="flex justify-between items-center text-xs gap-3">
                    <span className="text-slate-600 dark:text-slate-400">Required Subscription Plan</span>
                    <div className="flex items-center gap-2">
                      <span
                        className={`font-bold ${
                          compatibilityReport.planCheck.passed
                            ? 'text-emerald-700 dark:text-[#84CC16]'
                            : 'text-amber-700 dark:text-amber-400'
                        }`}
                      >
                        {app.compatibility.requiredPlan} (Current: {workspace.plan})
                      </span>
                      {!compatibilityReport.planCheck.passed && onUpgradePlan && (
                        <button
                          type="button"
                          onClick={() =>
                            onUpgradePlan(
                              app.compatibility.requiredPlan === 'Enterprise Only' ? 'Enterprise' : 'Growth'
                            )
                          }
                          className="px-2 py-0.5 text-[11px] font-bold bg-[#0A58CA] hover:bg-[#07419A] text-white rounded transition-colors"
                        >
                          Switch Plan
                        </button>
                      )}
                    </div>
                  </div>
                  {app.compatibility.extendedModule && (
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-slate-600 dark:text-slate-400">Base Module Extended</span>
                      <span className="font-bold text-slate-900 dark:text-white">{app.compatibility.extendedModule}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Active Workspace Synergies */}
              {compatibilityReport.synergies.length > 0 && (
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-2 flex items-center gap-1.5">
                    <Zap className="w-3.5 h-3.5 text-[#0A58CA] dark:text-[#84CC16]" />
                    <span>Verified Synergies with Your Installed Stack</span>
                  </h4>
                  <div className="space-y-2">
                    {compatibilityReport.synergies.map((syn) => (
                      <div
                        key={syn.id}
                        className="p-3 bg-blue-50/50 dark:bg-blue-950/25 border border-blue-200/70 dark:border-blue-900/60 rounded-xl"
                      >
                        <p className="text-xs font-bold text-slate-900 dark:text-white">
                          {syn.title} · Pairs with {syn.relatedAppName}
                        </p>
                        <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5">
                          {syn.description}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-2">Setup Checklist</h4>
                <ul className="space-y-2">
                  {app.setupRequirements.map((req, i) => (
                    <li key={i} className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300">
                      <Check className="w-3.5 h-3.5 text-[#84CC16]" />
                      <span>{req}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {activeTab === 'pricing' && (() => {
            const pricingDetails = getSubscriptionPricing(app.pricing);
            const monthlyBreakdown = getSubscriptionPricing(app.pricing, 'monthly');
            const yearlyBreakdown = getSubscriptionPricing(app.pricing, 'yearly');

            return (
              <div className="space-y-6">
                {/* Cadence Selection Toggle (if subscription) */}
                {pricingDetails.isSubscription && (
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 bg-slate-50 dark:bg-[#0F1B33] rounded-2xl border border-slate-200 dark:border-slate-800">
                    <div>
                      <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        {t('billing.cadence')}
                      </h4>
                      <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                        Choose your billing interval. Yearly subscription includes an instant 20% discount.
                      </p>
                    </div>
                    <BillingCycleSwitcher size="md" variant="segmented" />
                  </div>
                )}

                {/* Plan Options Comparison Grid (if subscription) */}
                {pricingDetails.isSubscription ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Monthly Option Card */}
                    <div
                      onClick={() => setBillingCycle('monthly')}
                      className={`p-4 rounded-xl border-2 transition-all cursor-pointer relative ${
                        billingCycle === 'monthly'
                          ? 'border-[#0A58CA] dark:border-[#0A58CA] bg-blue-50/40 dark:bg-blue-950/30 shadow-xs'
                          : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F1B33] hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
                          {t('billing.monthlyPlan')}
                        </span>
                        {billingCycle === 'monthly' && (
                          <span className="w-2.5 h-2.5 rounded-full bg-[#0A58CA]" />
                        )}
                      </div>
                      <p className="text-xl font-extrabold text-slate-900 dark:text-white">
                        {monthlyBreakdown.displayPrice}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                        {t('billing.billedMonthly')} · Cancel anytime
                      </p>
                      {monthlyBreakdown.annualTotalFormatted && (
                        <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-2 font-mono">
                          Annual total: {monthlyBreakdown.annualTotalFormatted}
                        </p>
                      )}
                    </div>

                    {/* Yearly Option Card with 20% Discount */}
                    <div
                      onClick={() => setBillingCycle('yearly')}
                      className={`p-4 rounded-xl border-2 transition-all cursor-pointer relative ${
                        billingCycle === 'yearly'
                          ? 'border-emerald-500 dark:border-[#84CC16] bg-emerald-50/40 dark:bg-emerald-950/30 shadow-xs'
                          : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F1B33] hover:border-emerald-300'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                          <span>{t('billing.annualPlan')}</span>
                          <span className="bg-[#84CC16] text-slate-950 font-black text-[9px] px-1.5 py-0.2 rounded-full uppercase tracking-wider">
                            Save 20%
                          </span>
                        </span>
                        {billingCycle === 'yearly' && (
                          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 dark:bg-[#84CC16]" />
                        )}
                      </div>
                      <div className="flex items-baseline gap-2">
                        <p className="text-xl font-extrabold text-slate-900 dark:text-white">
                          {yearlyBreakdown.displayPrice}
                        </p>
                        {yearlyBreakdown.strikeThroughPrice && (
                          <span className="text-xs text-slate-400 dark:text-slate-500 line-through">
                            {yearlyBreakdown.strikeThroughPrice}
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-emerald-800 dark:text-emerald-300 font-semibold mt-1">
                        {yearlyBreakdown.annualSavingsFormatted}
                      </p>
                      <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-1 font-mono">
                        {yearlyBreakdown.annualTotalFormatted} ({t('billing.billedAnnually')})
                      </p>
                    </div>
                  </div>
                ) : (
                  /* Standard Non-Subscription Pricing Banner */
                  <div className="p-4 bg-blue-50/60 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900/60 rounded-xl">
                    <span className="text-xs uppercase font-bold text-[#0A58CA] dark:text-[#84CC16]">Commercial Terms</span>
                    <p className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">{formatAppPrice(app.pricing)}</p>
                    {currency !== 'NGN' && (
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 font-medium">
                        Converted at live ledger rate ({currencyInfo.code} {currencyInfo.symbol}). Base catalog price: {app.pricing.priceDisplay}
                      </p>
                    )}
                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">{app.pricing.billingNote}</p>
                  </div>
                )}

                {/* Additional Commercial Notes */}
                <div className="p-4 bg-slate-50 dark:bg-[#0F1B33] rounded-xl border border-slate-200/80 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-300 space-y-2.5">
                  <p>
                    <strong className="text-slate-800 dark:text-slate-200">Active Billing Rate:</strong>{' '}
                    <span className="font-extrabold text-slate-900 dark:text-white">
                      {pricingDetails.displayPrice}
                    </span>{' '}
                    ({pricingDetails.billingNote})
                  </p>
                  <p>
                    <strong className="text-slate-800 dark:text-slate-200">Billing entity:</strong>{' '}
                    {app.pricing.isThirdPartyCharge
                      ? 'Billed directly by third-party provider or deducted as transaction fees.'
                      : 'Billed through your MsmeBooks subscription statement.'}
                  </p>
                  <p>
                    <strong className="text-slate-800 dark:text-slate-200">Cancellation:</strong>{' '}
                    {t('billing.cancelAnytime')}. No cancellation penalties or hidden fees.
                  </p>
                </div>
              </div>
            );
          })()}

          {activeTab === 'permissions' && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 p-3 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 rounded-xl text-xs text-amber-800 dark:text-amber-300">
                <Lock className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                <span>
                  This application requires explicit authorization to interact with your MsmeBooks workspace.
                </span>
              </div>

              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-2">Scoped Permissions Requested</h4>
                <div className="space-y-2">
                  {app.permissionsRequired.map((perm, idx) => (
                    <div key={idx} className="p-2.5 bg-slate-50 dark:bg-[#0F1B33] rounded-lg border border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-800 dark:text-slate-200">{perm}</span>
                      <span className="text-emerald-700 dark:text-[#84CC16] font-mono text-[11px]">Approved Scope</span>
                    </div>
                  ))}
                </div>
              </div>

              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                MsmeBooks enforces least-privilege API access. Apps cannot access sensitive bank passwords or
                unauthorized ledgers.
              </p>
            </div>
          )}

          {activeTab === 'releases' && (
            <div className="space-y-6">
              {/* Header Banner: Current Production Build Status */}
              <div className="p-4 bg-gradient-to-r from-blue-50/80 via-slate-50 to-emerald-50/50 dark:from-blue-950/30 dark:via-[#0F1B33] dark:to-emerald-950/20 border border-slate-200/90 dark:border-slate-800 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#0A58CA] text-white flex items-center justify-center shadow-xs shrink-0">
                    <History className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-mono text-sm font-extrabold text-slate-900 dark:text-white">
                        v{app.version}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-800 dark:text-emerald-300 bg-emerald-100/70 dark:bg-emerald-950/70 px-2 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-800">
                        <CheckCircle2 className="w-3 h-3 text-[#84CC16]" />
                        {t('modal.latestBadge')}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 flex items-center gap-2 flex-wrap">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3 text-slate-400" />
                        {t('modal.releaseDate')} {app.lastUpdated}
                      </span>
                      <span>·</span>
                      <span>{t('modal.minCore')}: <strong className="font-mono text-slate-800 dark:text-slate-200">{app.compatibility.minMsmeBooksVersion}</strong></span>
                    </p>
                  </div>
                </div>

                {app.documentationUrl && (
                  <a
                    href={app.documentationUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-[#0A58CA] dark:text-[#84CC16] bg-white dark:bg-[#132345] hover:bg-blue-50 dark:hover:bg-[#182c57] border border-blue-200 dark:border-blue-900 rounded-lg transition-colors self-start sm:self-auto shrink-0 shadow-2xs"
                  >
                    <span>Developer Docs</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>

              {/* Version History List */}
              {app.releaseHistory && app.releaseHistory.length > 0 ? (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                      {t('modal.allReleases')} ({app.releaseHistory.length})
                    </h4>
                    <span className="text-[11px] text-slate-500 dark:text-slate-400">
                      Semantic versioning compliance certified
                    </span>
                  </div>

                  <div className="relative pl-6 sm:pl-8 space-y-6 before:content-[''] before:absolute before:left-3 sm:before:left-3.5 before:top-3 before:bottom-3 before:w-0.5 before:bg-slate-200 dark:before:bg-slate-800">
                    {app.releaseHistory.map((item, idx) => {
                      const isLatest = item.isLatest || idx === 0;
                      return (
                        <div key={item.version + idx} className="relative group">
                          {/* Timeline node icon */}
                          <div
                            className={`absolute -left-6 sm:-left-8 top-1 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-transform group-hover:scale-110 ${
                              isLatest
                                ? 'bg-[#0A58CA] dark:bg-[#84CC16] border-white dark:border-slate-900 text-white dark:text-slate-950 shadow-xs'
                                : 'bg-white dark:bg-[#0F1B33] border-slate-300 dark:border-slate-700 text-slate-500'
                            }`}
                          >
                            <GitCommit className="w-3 h-3" />
                          </div>

                          {/* Version Card */}
                          <div
                            className={`p-4 sm:p-5 rounded-2xl border transition-all ${
                              isLatest
                                ? 'bg-white dark:bg-[#0F1B33] border-[#0A58CA]/30 dark:border-[#84CC16]/30 shadow-xs'
                                : 'bg-slate-50/70 dark:bg-[#0D182E] border-slate-200/80 dark:border-slate-800/80'
                            }`}
                          >
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2.5 mb-3 border-b border-slate-100 dark:border-slate-800/70">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="font-mono text-sm font-extrabold text-slate-900 dark:text-white">
                                  v{item.version}
                                </span>

                                {isLatest && (
                                  <span className="text-[10px] font-bold text-emerald-800 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-800">
                                    {t('modal.latestBadge')}
                                  </span>
                                )}

                                {item.type && (
                                  <span
                                    className={`text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-md ${
                                      item.type === 'major'
                                        ? 'bg-purple-50 dark:bg-purple-950/50 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800'
                                        : item.type === 'minor'
                                        ? 'bg-blue-50 dark:bg-blue-950/50 text-[#0A58CA] dark:text-blue-300 border border-blue-200 dark:border-blue-900'
                                        : item.type === 'security'
                                        ? 'bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-900'
                                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
                                    }`}
                                  >
                                    {item.type}
                                  </span>
                                )}

                                {item.minCoreVersion && (
                                  <span className="text-[11px] text-slate-500 dark:text-slate-400 font-mono">
                                    Core: {item.minCoreVersion}
                                  </span>
                                )}
                              </div>

                              <span className="text-xs text-slate-500 dark:text-slate-400 font-medium flex items-center gap-1">
                                <Calendar className="w-3 h-3 text-slate-400" />
                                {item.releaseDate}
                              </span>
                            </div>

                            {item.title && (
                              <h5 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white mb-2.5">
                                {item.title}
                              </h5>
                            )}

                            {item.changelog && item.changelog.length > 0 && (
                              <ul className="space-y-1.5">
                                {item.changelog.map((log, logIdx) => (
                                  <li
                                    key={logIdx}
                                    className="flex items-start gap-2 text-xs text-slate-600 dark:text-slate-300 leading-relaxed"
                                  >
                                    <span className="w-1.5 h-1.5 rounded-full bg-[#0A58CA] dark:bg-[#84CC16] mt-1.5 shrink-0" />
                                    <span>{log}</span>
                                  </li>
                                ))}
                              </ul>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : (
                /* Fallback When Specific Changelog History Array Not in Metadata */
                <div className="space-y-4">
                  <div className="p-5 rounded-2xl bg-white dark:bg-[#0F1B33] border border-slate-200 dark:border-slate-800 space-y-3.5">
                    <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
                      <div className="flex items-center gap-2">
                        <Tag className="w-4 h-4 text-[#0A58CA] dark:text-[#84CC16]" />
                        <span className="font-mono text-sm font-extrabold text-slate-900 dark:text-white">
                          v{app.version}
                        </span>
                        <span className="text-[10px] font-bold text-emerald-800 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-800">
                          {t('modal.latestBadge')}
                        </span>
                      </div>
                      <span className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-slate-400" />
                        {app.lastUpdated}
                      </span>
                    </div>

                    <div>
                      <h5 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                        Verified Production Release
                      </h5>
                      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                        This version represents the verified stable production release available on the MsmeBooks ecosystem. Full backward compatibility is maintained with core platform version <code className="font-mono font-bold text-slate-800 dark:text-slate-200">{app.compatibility.minMsmeBooksVersion}</code> and newer.
                      </p>
                    </div>

                    <div className="p-3 bg-slate-50 dark:bg-[#0A1224] rounded-xl border border-slate-200/80 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-300 space-y-1.5">
                      <div className="flex items-center gap-2">
                        <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-[#84CC16]" />
                        <span>Security & least-privilege scoping verified by MsmeBooks Architecture Board</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-[#84CC16]" />
                        <span>Continuous integration automated audit test passed for {app.name}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-[#84CC16]" />
                        <span>Multi-currency ledger reconciliation hooks verified</span>
                      </div>
                    </div>

                    <p className="text-[11px] text-slate-500 dark:text-slate-400 italic">
                      {t('modal.noExplicitChangelog')}
                    </p>

                    {(app.documentationUrl || app.supportUrl) && (
                      <div className="pt-2 flex flex-wrap gap-3">
                        {app.documentationUrl && (
                          <a
                            href={app.documentationUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-xs font-semibold text-[#0A58CA] dark:text-[#84CC16] hover:underline"
                          >
                            <span>Read Technical Documentation & Release Notes</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                        {app.supportUrl && (
                          <a
                            href={app.supportUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                          >
                            <span>Developer Support Portal</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'reviews' && (
            <AppReviewsTab
              app={app}
              isInstalled={isInstalled}
              workspace={workspace}
              reviews={reviews}
              onAddReview={(newReview) => onAddReview && onAddReview(newReview)}
              onHelpfulVote={(reviewId) => onHelpfulVote && onHelpfulVote(reviewId)}
            />
          )}
        </div>

        {/* Pre-Install Compatibility Guard Prompt */}
        {showCompatibilityGuard && hasHardBlocker && (
          <div className="px-4 sm:px-6 py-3.5 border-t border-amber-200 dark:border-amber-900/70 bg-amber-50 dark:bg-amber-950/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
              <div className="text-xs">
                <p className="font-bold text-amber-950 dark:text-amber-200">
                  Confirm Installation Despite Compatibility Warning
                </p>
                <p className="text-amber-800 dark:text-amber-300 mt-0.5">
                  {compatibilityReport.summaryTitle}. You can install the prerequisite first or proceed with manual configuration.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
              <button
                type="button"
                onClick={() => setShowCompatibilityGuard(false)}
                className="px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={executeConnect}
                className="px-3.5 py-1.5 text-xs font-bold text-white bg-amber-600 hover:bg-amber-700 rounded-lg transition-colors"
              >
                Proceed & Connect Anyway
              </button>
            </div>
          </div>
        )}

        {/* Modal Footer with Installation / Action Bar */}
        <div className="p-4 sm:p-6 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0E1B36] flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-xs text-slate-500 dark:text-slate-400 w-full sm:w-auto text-center sm:text-left">
            <span>Workspace: <strong className="text-slate-900 dark:text-white">{workspace.companyName}</strong> ({workspace.plan})</span>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
            <button
              onClick={onClose}
              className="px-4 py-2.5 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800 rounded-xl transition-colors"
            >
              {t('modal.close')}
            </button>

            {isComingSoon ? (
              <button
                type="button"
                onClick={() => onNotifyMe?.(app)}
                className={`inline-flex items-center gap-1.5 px-5 py-2.5 text-xs font-semibold rounded-xl border transition-all ${
                  isNotified
                    ? 'text-emerald-800 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-800'
                    : 'text-amber-900 dark:text-amber-200 bg-amber-100/90 dark:bg-amber-950/60 hover:bg-amber-200/80 dark:hover:bg-amber-900/70 border-amber-300 dark:border-amber-700'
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
                    <span>{t('card.notifyMe')} at Launch</span>
                  </>
                )}
              </button>
            ) : isInstalled ? (
              <button
                onClick={handleConnectAction}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 text-xs font-semibold text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/50 hover:bg-rose-100 dark:hover:bg-rose-900/60 border border-rose-200 dark:border-rose-800 rounded-xl transition-all"
              >
                <span>{t('card.disconnect')}</span>
              </button>
            ) : (
              <>
                {onToggleCart && (
                  <button
                    type="button"
                    onClick={() => onToggleCart(app)}
                    className={`inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold rounded-xl border transition-all ${
                      isInCart
                        ? 'text-emerald-800 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/50 border-emerald-300 dark:border-emerald-700'
                        : 'text-[#0A58CA] dark:text-[#84CC16] bg-blue-50/80 dark:bg-blue-950/40 hover:bg-blue-100 dark:hover:bg-blue-900/50 border-blue-200 dark:border-blue-800'
                    }`}
                  >
                    <ShoppingCart className="w-3.5 h-3.5" />
                    <span>{isInCart ? 'In Cart (Remove)' : 'Add to Cart'}</span>
                  </button>
                )}
                <button
                  onClick={handleConnectAction}
                  disabled={isSimulatingConnect}
                  className="inline-flex items-center gap-1.5 px-6 py-2.5 text-xs font-semibold text-white bg-[#0A58CA] hover:bg-[#07419A] active:bg-[#053275] rounded-xl shadow-xs transition-all disabled:opacity-75"
                >
                  {isSimulatingConnect ? (
                    <>
                      <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span>{t('card.connecting')}</span>
                    </>
                  ) : (
                    <span>{t('card.connect')} to MsmeBooks</span>
                  )}
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
