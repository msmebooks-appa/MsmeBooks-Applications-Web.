import React, { useMemo, useState } from 'react';
import { useMsmeBooks } from '../context/MsmeBooksContext';
import { useLanguage } from '../context/LanguageContext';
import { ModuleIcon, isCustomLogoIcon } from './ModuleIcon';
import { ModuleTierBadge } from './ModuleTierBadge';
import { isCoreModule } from '../utils/moduleTierHelper';
import { formatCurrency, convertFromNGN, getTierForCount, getPaidAddonCount } from '../utils/pricingEngine';
import { getModuleTechnicalRequirements } from '../utils/moduleTechnicalSpecs';
import { ModuleDependencyGraph } from './ModuleDependencyGraph';
import { ModuleReviewsSection, StarRatingDisplay, loadStoredReviews } from './ModuleReviewsSection';
import { ModuleVideoTourPlayer } from './ModuleVideoTourPlayer';
import { ModuleImpactDashboard } from './ModuleImpactDashboard';
import { ModuleReleaseRoadmap } from './ModuleReleaseRoadmap';
import { computeRatingSummary, getModuleReviews } from '../data/moduleReviews';
import { resolveSelectedTaxPlan, formatPerInvoiceRate } from '../data/taxComplianceModules';
import { getModuleVersionHistory, getModuleReleaseRoadmap } from '../data/moduleUpdates';
import { computeModuleCompatibility } from '../utils/compatibilityScore';
import { ModuleReview } from '../types';
import {
  X, CheckCircle2, Plus, Check, Sparkles,
  ShieldCheck, Scale,
  Wifi, WifiOff, Laptop, MapPin, Coins, ShieldAlert,
  History, BarChart3, Layers, GitBranch, MessageCircle,
  ChevronLeft, ChevronRight, Clock, Users, MonitorSmartphone, PlayCircle, Puzzle, Zap, Calendar,
  FlaskConical, ExternalLink, ChevronDown, ChevronUp
} from 'lucide-react';

export const ModuleDetailModal: React.FC = () => {
  const { t } = useLanguage();
  const {
    modules,
    inspectingModule,
    setInspectingModule,
    selectedModuleIds,
    purchasedModuleIds,
    toggleModule,
    selectMultipleModules,
    billingCycle,
    setBillingCycle,
    selectedCurrency,
    bulkTiers,
    comparingModuleIds,
    toggleCompareModule,
    selectedTaxPlanByModule,
    setTaxPlanForModule,
    openExpertChatForModule,
    isQuickBuyMode,
    quickBuyModule,
    openModuleSandbox
  } = useMsmeBooks();

  const [customReviews, setCustomReviews] = useState<ModuleReview[]>(() => loadStoredReviews());
  const [activeTab, setActiveTab] = useState<'overview' | 'video' | 'insights' | 'history' | 'roadmap' | 'dependencies'>('overview');
  const [previewSlide, setPreviewSlide] = useState<number>(0);
  const [showVersionHistory, setShowVersionHistory] = useState<boolean>(false);

  const ratingSummary = useMemo(() => {
    if (!inspectingModule) return null;
    return computeRatingSummary(getModuleReviews(inspectingModule, customReviews));
  }, [inspectingModule, customReviews]);

  const versionHistory = useMemo(() => {
    if (!inspectingModule) return [];
    return getModuleVersionHistory(inspectingModule);
  }, [inspectingModule]);

  const roadmapItems = useMemo(() => {
    if (!inspectingModule) return [];
    return getModuleReleaseRoadmap(inspectingModule);
  }, [inspectingModule]);

  const compatibility = useMemo(() => {
    if (!inspectingModule) return null;
    return computeModuleCompatibility(
      inspectingModule,
      modules,
      selectedModuleIds,
      purchasedModuleIds
    );
  }, [inspectingModule, modules, selectedModuleIds, purchasedModuleIds]);

  const handleAddReview = (newReview: ModuleReview) => {
    setCustomReviews((prev) => {
      const next = [newReview, ...prev];
      try {
        localStorage.setItem('msmebooks_user_reviews_v1', JSON.stringify(next));
      } catch {
        // Ignore storage quota errors
      }
      return next;
    });
  };

  if (!inspectingModule) return null;

  const isSelected = selectedModuleIds.includes(inspectingModule.id);
  const isCompared = comparingModuleIds.includes(inspectingModule.id);
  const isCore = isCoreModule(inspectingModule);
  const isOneTime = Boolean(inspectingModule.isOneTime);
  const hasGatewayLogo = isCustomLogoIcon(inspectingModule.iconName);
  const paidSelectedCount = getPaidAddonCount(modules.filter((m) => selectedModuleIds.includes(m.id)));
  const currentTier = getTierForCount(paidSelectedCount, bulkTiers);
  const discountPercent = isOneTime || isCore ? 0 : currentTier.discountPercentage;
  const techReq = getModuleTechnicalRequirements(inspectingModule);

  const activeTaxPlan = resolveSelectedTaxPlan(inspectingModule, selectedTaxPlanByModule);
  const taxPlans = inspectingModule.taxCompliancePlans || [];
  const hasTaxPlans = !isCore && !isOneTime && taxPlans.length > 0 && Boolean(activeTaxPlan);
  const smeTaxPlans = taxPlans.filter((p) => p.segment === 'sme');
  const entTaxPlans = taxPlans.filter((p) => p.segment === 'enterprise');

  const rawRegular = isOneTime
    ? inspectingModule.regularPriceMonthly
    : activeTaxPlan
      ? (billingCycle === 'annual' ? activeTaxPlan.annualPriceNGN : activeTaxPlan.monthlyPriceNGN)
      : (billingCycle === 'annual'
          ? inspectingModule.regularPriceAnnual
          : inspectingModule.regularPriceMonthly);
  const regularConverted = convertFromNGN(rawRegular, selectedCurrency);
  const discountedPrice = regularConverted * (1 - discountPercent / 100);

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 animate-fade-in">
      <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-3xl w-full max-h-[92vh] flex flex-col overflow-hidden shadow-2xl border border-slate-200 dark:border-slate-800 relative transition-colors">
        
        {/* Modal Top Header */}
        <div className="bg-gradient-to-r from-blue-900 to-slate-900 dark:from-slate-950 dark:via-blue-950 dark:to-slate-950 text-white p-6 sm:p-8 flex items-start justify-between relative border-b border-transparent dark:border-slate-800 shrink-0">
          <div className="flex items-start gap-4">
            {hasGatewayLogo ? (
              <div className="w-14 h-14 rounded-2xl overflow-hidden flex items-center justify-center shadow-md shrink-0 border border-blue-700 dark:border-slate-700">
                <ModuleIcon name={inspectingModule.iconName} className="w-14 h-14" />
              </div>
            ) : (
              <div className="w-14 h-14 rounded-2xl bg-blue-800 dark:bg-slate-800 text-lime-400 flex items-center justify-center shadow-md shrink-0 border border-blue-700 dark:border-slate-700">
                <ModuleIcon name={inspectingModule.iconName} className="w-7 h-7" />
              </div>
            )}
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1.5">
                <ModuleTierBadge isCore={isCore} size="sm" variant="pill" />
                {inspectingModule.region && (
                  <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-lime-400 text-slate-950">
                    {inspectingModule.region}
                  </span>
                )}
                <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-blue-800 dark:bg-slate-800 text-blue-200 border border-blue-700 dark:border-slate-700">
                  {inspectingModule.category}
                </span>
                {inspectingModule.badge && (
                  <span className="text-[10px] uppercase font-black tracking-wider px-2 py-0.5 rounded-full bg-lime-400 text-slate-950">
                    {inspectingModule.badge}
                  </span>
                )}
              </div>
              <h3 className="text-xl sm:text-2xl font-extrabold text-white">
                {inspectingModule.name}
              </h3>
              <p className="text-xs text-blue-100/90 dark:text-slate-300 mt-1">
                {inspectingModule.shortDescription}
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                {ratingSummary && ratingSummary.totalReviews > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab('dependencies');
                      setTimeout(() => {
                        document
                          .getElementById('module-reviews-section')
                          ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                      }, 80);
                    }}
                    className="inline-flex items-center gap-2 px-2.5 py-1 rounded-lg bg-slate-900/50 hover:bg-slate-900/80 border border-blue-700/70 dark:border-slate-700 text-[11px] text-white transition-colors cursor-pointer"
                  >
                    <StarRatingDisplay rating={ratingSummary.averageRating} size="xs" />
                    <span className="font-bold font-mono tabular-nums text-lime-400">
                      {ratingSummary.averageRating.toFixed(1)}
                    </span>
                    <span className="text-blue-200/90">
                      ({ratingSummary.totalReviews} verified {ratingSummary.totalReviews === 1 ? 'review' : 'reviews'})
                    </span>
                  </button>
                )}

                {compatibility && (
                  <button
                    type="button"
                    onClick={() => setActiveTab('overview')}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11px] font-bold transition-colors cursor-pointer ${
                      compatibility.score >= 90
                        ? 'bg-emerald-500/20 border-emerald-400/60 text-emerald-200'
                        : compatibility.score >= 75
                          ? 'bg-blue-500/20 border-blue-400/60 text-blue-100'
                          : 'bg-amber-500/20 border-amber-400/60 text-amber-200'
                    }`}
                  >
                    <Puzzle className="w-3.5 h-3.5 text-lime-300" />
                    <span className="font-mono tabular-nums">{compatibility.score}%</span>
                    <span>Compatibility · {compatibility.tierLabel}</span>
                  </button>
                )}

                <a
                  href={`#sandbox/${encodeURIComponent(inspectingModule.id)}`}
                  onClick={(e) => {
                    e.preventDefault();
                    openModuleSandbox(inspectingModule);
                  }}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-lime-400/15 hover:bg-lime-400/25 border border-lime-400/50 text-[11px] font-bold text-lime-300 transition-colors cursor-pointer"
                >
                  <FlaskConical className="w-3.5 h-3.5 text-lime-300" />
                  <span>Demo Sandbox</span>
                  <span className="px-1.5 py-0.2 rounded bg-lime-400 text-slate-950 text-[9px] font-black uppercase">
                    Read-Only
                  </span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
          </div>

          <button
            onClick={() => setInspectingModule(null)}
            aria-label="Close module details"
            className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800/80 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 6-Tab Navigation Bar */}
        <div className="px-6 py-2.5 bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 flex items-center gap-2 overflow-x-auto no-scrollbar shrink-0">
          {[
            { id: 'overview' as const, label: 'Overview & Quick Preview', icon: Layers, badge: undefined },
            { id: 'video' as const, label: 'Video Tour', icon: PlayCircle, badge: '15s' },
            { id: 'insights' as const, label: 'Impact Dashboard', icon: BarChart3, badge: undefined },
            { id: 'history' as const, label: `Version History (${versionHistory.length})`, icon: History, badge: undefined },
            { id: 'roadmap' as const, label: 'Release Roadmap', icon: Calendar, badge: `${roadmapItems.length}` },
            { id: 'dependencies' as const, label: 'Dependencies & Reviews', icon: GitBranch, badge: undefined },
          ].map((tab) => {
            const Icon = tab.icon;
            const isTabActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                  isTabActive
                    ? 'bg-blue-700 text-white shadow-xs'
                    : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-blue-400'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
                {tab.badge && (
                  <span
                    className={`px-1.5 py-0.2 rounded text-[10px] font-black ${
                      isTabActive
                        ? 'bg-lime-400 text-slate-950'
                        : 'bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-lime-400'
                    }`}
                  >
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Modal Body */}
        <div className="p-6 sm:p-8 space-y-6 overflow-y-auto flex-1">
          {activeTab === 'overview' && (
            <>
              {/* Integration Compatibility Score Indicator */}
              {compatibility && (
                <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                      {/* Circular Percentage Ring */}
                      <div className="relative w-16 h-16 shrink-0 flex items-center justify-center">
                        <svg viewBox="0 0 64 64" className="w-16 h-16 -rotate-90" aria-label={`Compatibility score ${compatibility.score}%`}>
                          <circle
                            cx="32"
                            cy="32"
                            r="26"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="6"
                            className="text-slate-200 dark:text-slate-700"
                          />
                          <circle
                            cx="32"
                            cy="32"
                            r="26"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="6"
                            strokeLinecap="round"
                            strokeDasharray={`${2 * Math.PI * 26}`}
                            strokeDashoffset={`${2 * Math.PI * 26 * (1 - compatibility.score / 100)}`}
                            className={
                              compatibility.score >= 90
                                ? 'text-emerald-500 dark:text-lime-400'
                                : compatibility.score >= 75
                                  ? 'text-blue-600 dark:text-blue-400'
                                  : 'text-amber-500'
                            }
                          />
                        </svg>
                        <span className="absolute text-sm font-black font-mono tabular-nums text-slate-900 dark:text-white">
                          {compatibility.score}%
                        </span>
                      </div>

                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h4 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-1.5">
                            <Puzzle className="w-4 h-4 text-blue-600 dark:text-lime-400" />
                            <span>Setup Compatibility Score</span>
                          </h4>
                          <span
                            className={`px-2 py-0.5 rounded-md text-[10px] font-extrabold uppercase ${
                              compatibility.score >= 90
                                ? 'bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300'
                                : compatibility.score >= 75
                                  ? 'bg-blue-100 dark:bg-blue-950/70 text-blue-800 dark:text-blue-300'
                                  : 'bg-amber-100 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300'
                            }`}
                          >
                            {compatibility.tierLabel}
                          </span>
                        </div>
                        <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                          {compatibility.summary}
                        </p>
                      </div>
                    </div>

                    {compatibility.missingPrerequisites.length > 0 && (
                      <button
                        type="button"
                        onClick={() =>
                          selectMultipleModules(
                            compatibility.missingPrerequisites.map((m) => m.id)
                          )
                        }
                        className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-black shrink-0 shadow-xs transition-colors cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>
                          Add {compatibility.missingPrerequisites.length} Prerequisite
                          {compatibility.missingPrerequisites.length === 1 ? '' : 's'}
                        </span>
                      </button>
                    )}
                  </div>

                  {/* Factor Breakdown Bars */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {compatibility.factors.map((factor) => {
                      const pct = Math.round((factor.score / factor.maxScore) * 100);
                      return (
                        <div
                          key={factor.label}
                          className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 space-y-1.5"
                        >
                          <div className="flex items-center justify-between text-[11px] font-bold">
                            <span className="text-slate-700 dark:text-slate-200">{factor.label}</span>
                            <span className="font-mono text-blue-700 dark:text-lime-400 tabular-nums">
                              {factor.score}/{factor.maxScore}
                            </span>
                          </div>
                          <div className="h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                            <div
                              className={`h-full rounded-full transition-all duration-500 ${
                                pct >= 85
                                  ? 'bg-emerald-500 dark:bg-lime-400'
                                  : pct >= 60
                                    ? 'bg-blue-600'
                                    : 'bg-amber-500'
                              }`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                          <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-snug">
                            {factor.detail}
                          </p>
                        </div>
                      );
                    })}
                  </div>

                  {/* Connected Existing Modules */}
                  {compatibility.matchedModules.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5 pt-1 text-[11px]">
                      <span className="font-bold text-slate-500 dark:text-slate-400 mr-1">
                        Integrates directly with:
                      </span>
                      {compatibility.matchedModules.map((mod) => (
                        <span
                          key={mod.id}
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-semibold"
                        >
                          <CheckCircle2 className="w-3 h-3 text-emerald-500 dark:text-lime-400" />
                          <span>{mod.name}</span>
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* 4-Slide Interactive Quick Preview Wireframe Carousel */}
              <div className="p-4 rounded-2xl bg-slate-900 text-white border border-slate-800 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <MonitorSmartphone className="w-4 h-4 text-lime-400" />
                    <span className="text-xs font-black tracking-tight">
                      Interactive Screen Preview · Slide {previewSlide + 1} of 4
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setPreviewSlide((p) => (p - 1 + 4) % 4)}
                      aria-label="Previous preview slide"
                      className="p-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setPreviewSlide((p) => (p + 1) % 4)}
                      aria-label="Next preview slide"
                      className="p-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer"
                    >
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {(() => {
                  const slides = [
                    {
                      title: 'Dashboard KPIs & Executive Summary',
                      metricLabel: 'Live Module Throughput',
                      metricValue: '99.4% SLA · Real-Time Sync',
                      notes: inspectingModule.keyFeatures[0] || inspectingModule.shortDescription,
                    },
                    {
                      title: 'Workflow Queue & Role Approvals',
                      metricLabel: 'Automated Control Gate',
                      metricValue: techReq.rolePermissions,
                      notes: inspectingModule.keyFeatures[1] || 'Multi-step maker-checker enforcement per branch',
                    },
                    {
                      title: 'Mobile / POS Terminal View',
                      metricLabel: 'Edge & Offline Resilience',
                      metricValue: techReq.offlineCapable ? 'Offline Queue Active' : 'Low-Data Cloud Sync',
                      notes: techReq.hardwareRequired,
                    },
                    {
                      title: 'Audit Trail & Statutory Exports',
                      metricLabel: 'Compliance Retention',
                      metricValue: techReq.dataRetention,
                      notes: `Supports ${techReq.exportFormats.join(', ')}`,
                    },
                  ];
                  const activeSlide = slides[previewSlide];
                  return (
                    <div className="p-4 rounded-xl bg-slate-950/90 border border-slate-800 space-y-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-black text-lime-300">{activeSlide.title}</span>
                        <span className="px-2 py-0.5 rounded-md bg-blue-900/70 border border-blue-700 text-[10px] font-mono text-blue-200">
                          {activeSlide.metricValue}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-300 leading-relaxed">{activeSlide.notes}</p>
                      <div className="grid grid-cols-4 gap-1.5 pt-1">
                        {slides.map((s, idx) => (
                          <button
                            key={s.title}
                            type="button"
                            onClick={() => setPreviewSlide(idx)}
                            className={`h-1.5 rounded-full transition-all cursor-pointer ${
                              previewSlide === idx ? 'bg-lime-400' : 'bg-slate-700 hover:bg-slate-600'
                            }`}
                            aria-label={`Select preview slide ${idx + 1}`}
                          />
                        ))}
                      </div>
                    </div>
                  );
                })()}
              </div>
          
          {/* New Update / Security Release Banner */}
          {inspectingModule.latestUpdate && (
            <div
              className={`p-4 rounded-2xl border space-y-2 ${
                inspectingModule.latestUpdate.updateType === 'security'
                  ? 'bg-amber-50/70 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800/70'
                  : 'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800/70'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-extrabold">
                  {inspectingModule.latestUpdate.updateType === 'security' ? (
                    <ShieldAlert className="w-4 h-4 text-amber-700 dark:text-amber-400 shrink-0" />
                  ) : (
                    <Sparkles className="w-4 h-4 text-emerald-700 dark:text-lime-400 shrink-0" />
                  )}
                  <span
                    className={
                      inspectingModule.latestUpdate.updateType === 'security'
                        ? 'text-amber-900 dark:text-amber-200'
                        : 'text-emerald-900 dark:text-lime-300'
                    }
                  >
                    New Update ·{' '}
                    {inspectingModule.latestUpdate.updateType === 'security'
                      ? 'Security Update'
                      : 'New Feature Release'}
                  </span>
                </div>
                <span className="text-[11px] font-mono tabular-nums text-slate-600 dark:text-slate-400">
                  {inspectingModule.latestUpdate.releasedAt}
                </span>
              </div>

              <h5 className="text-sm font-bold text-slate-900 dark:text-white">
                {inspectingModule.latestUpdate.title}
              </h5>
              <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                {inspectingModule.latestUpdate.summary}
              </p>

              {inspectingModule.latestUpdate.highlights.length > 0 && (
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 pt-1 text-[11px] text-slate-700 dark:text-slate-200">
                  {inspectingModule.latestUpdate.highlights.map((hl, idx) => (
                    <li key={idx} className="flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-lime-400 shrink-0" />
                      <span>{hl}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {/* Detailed Description */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
              Module Overview
            </h4>
            <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              {inspectingModule.fullDescription || inspectingModule.shortDescription}
            </p>
          </div>

          {/* Key Features List */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3">
              Included Functionalities & Capabilities
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {inspectingModule.keyFeatures.map((feature, i) => (
                <div key={i} className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-200">
                  <CheckCircle2 className="w-4 h-4 text-lime-600 dark:text-lime-400 shrink-0" />
                  <span className="font-medium">{feature}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Supported Countries & Currencies (for Payment Gateways) */}
          {Boolean(inspectingModule.supportedCountries?.length || inspectingModule.supportedCurrencies?.length) && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              {inspectingModule.supportedCountries && inspectingModule.supportedCountries.length > 0 && (
                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-blue-600 dark:text-lime-400 shrink-0 mt-0.5" />
                  <div>
                    <div className="font-bold text-slate-900 dark:text-white mb-0.5">Countries Supported</div>
                    <div className="text-slate-600 dark:text-slate-300 leading-relaxed">
                      {inspectingModule.supportedCountries.join(' · ')}
                    </div>
                  </div>
                </div>
              )}

              {inspectingModule.supportedCurrencies && inspectingModule.supportedCurrencies.length > 0 && (
                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 flex items-start gap-2.5">
                  <Coins className="w-4 h-4 text-blue-600 dark:text-lime-400 shrink-0 mt-0.5" />
                  <div>
                    <div className="font-bold text-slate-900 dark:text-white mb-0.5">Currencies Supported</div>
                    <div className="text-slate-600 dark:text-slate-300 leading-relaxed font-mono tabular-nums text-[11px]">
                      {inspectingModule.supportedCurrencies.join(' · ')}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Target Industry pill if present */}
          {inspectingModule.industry && (
            <div className="p-3 rounded-xl bg-blue-50/60 dark:bg-blue-950/40 border border-blue-100 dark:border-blue-900 flex items-center justify-between text-xs">
              <span className="text-blue-900 dark:text-blue-200 font-medium">Recommended Industry Fit:</span>
              <span className="font-bold text-blue-800 dark:text-lime-400">{inspectingModule.industry}</span>
            </div>
          )}

          {/* Technical Specifications Card */}
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-xs space-y-2.5">
            <div className="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-slate-700">
              <span className="font-bold text-slate-900 dark:text-white uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                <Laptop className="w-3.5 h-3.5 text-blue-600 dark:text-lime-400" />
                <span>Technical & System Requirements</span>
              </span>
              <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                techReq.offlineCapable
                  ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300'
                  : 'bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300'
              }`}>
                {techReq.offlineCapable ? (
                  <>
                    <WifiOff className="w-3 h-3" />
                    <span>Full Offline Mode</span>
                  </>
                ) : (
                  <>
                    <Wifi className="w-3 h-3" />
                    <span>Cloud Connected</span>
                  </>
                )}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
              <div>
                <span className="text-slate-500 dark:text-slate-400 block font-medium">Hardware:</span>
                <span className="text-slate-800 dark:text-slate-200">{techReq.hardwareRequired}</span>
              </div>
              <div>
                <span className="text-slate-500 dark:text-slate-400 block font-medium">Min Bandwidth:</span>
                <span className="text-slate-800 dark:text-slate-200">{techReq.minBandwidth}</span>
              </div>
            </div>
          </div>

          {/* Show Version History Toggle & Expandable Compatibility Release Panel */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-slate-800/60 overflow-hidden">
            <div className="px-4 py-3 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-lime-400 flex items-center justify-center shrink-0">
                  <History className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                    <span>Release Notes &amp; Version Compatibility</span>
                    <span className="px-1.5 py-0.5 rounded bg-slate-900 dark:bg-slate-950 text-lime-400 font-mono text-[10px] font-black">
                      {versionHistory[0]?.version}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Toggle to inspect version changelog and version-specific compatibility requirements
                  </p>
                </div>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={showVersionHistory}
                onClick={() => setShowVersionHistory((prev) => !prev)}
                className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-bold transition-all cursor-pointer shrink-0 ${
                  showVersionHistory
                    ? 'bg-blue-700 text-white border-blue-600 shadow-xs'
                    : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-300 dark:border-slate-700 hover:border-blue-400'
                }`}
              >
                <History className="w-3.5 h-3.5" />
                <span>Show Version History</span>
                {showVersionHistory ? (
                  <ChevronUp className="w-3.5 h-3.5" />
                ) : (
                  <ChevronDown className="w-3.5 h-3.5" />
                )}
              </button>
            </div>

            {showVersionHistory && (
              <div className="px-4 pb-4 pt-2 border-t border-slate-200 dark:border-slate-700 space-y-3 bg-white dark:bg-slate-900/70">
                {versionHistory.map((entry) => (
                  <div
                    key={`inline-ver-${entry.version}`}
                    className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 space-y-2.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded-md bg-slate-900 dark:bg-slate-950 text-lime-400 font-mono text-[11px] font-black">
                          {entry.version}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase ${
                            entry.type === 'security'
                              ? 'bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300'
                              : entry.type === 'performance'
                                ? 'bg-blue-100 dark:bg-blue-950/60 text-blue-800 dark:text-blue-300'
                                : 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300'
                          }`}
                        >
                          {entry.type}
                        </span>
                        <h5 className="text-xs font-extrabold text-slate-900 dark:text-white">
                          {entry.title}
                        </h5>
                      </div>
                      <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                        {entry.releasedAt}
                      </span>
                    </div>

                    <ul className="space-y-1 text-[11px] text-slate-600 dark:text-slate-300">
                      {entry.changes.map((chg, idx) => (
                        <li key={idx} className="flex items-start gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-lime-400 shrink-0 mt-0.5" />
                          <span>{chg}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="p-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 text-[11px] space-y-1">
                      <div className="text-[10px] font-extrabold uppercase tracking-wider text-blue-700 dark:text-lime-400">
                        Version Compatibility Requirements ({entry.version})
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-slate-700 dark:text-slate-300">
                        <div>
                          <span className="text-slate-500 dark:text-slate-400">Engine: </span>
                          <strong className="font-mono">{entry.compatibilityRequirements.coreEngineMin}</strong>
                        </div>
                        <div>
                          <span className="text-slate-500 dark:text-slate-400">Protocol: </span>
                          <strong className="font-mono">{entry.compatibilityRequirements.apiProtocol}</strong>
                        </div>
                        <div className="sm:col-span-2">
                          <span className="text-slate-500 dark:text-slate-400">Platforms: </span>
                          <span>{entry.compatibilityRequirements.platforms}</span>
                        </div>
                        <div className="sm:col-span-2 flex flex-wrap items-center gap-1 pt-0.5">
                          <span className="text-slate-500 dark:text-slate-400 mr-1">Required:</span>
                          {entry.compatibilityRequirements.requiredModules.map((req) => (
                            <span
                              key={req}
                              className="px-1.5 py-0.5 rounded bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 text-[10px] font-semibold text-blue-800 dark:text-blue-200"
                            >
                              {req}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* SME & Enterprise Monthly/Yearly Bulk Invoice Pricing Matrix */}
          {hasTaxPlans && activeTaxPlan && (
            <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-900 dark:text-white">
                    SME & Enterprise Bulk E-Invoicing Pricing
                  </h4>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                    Choose your business segment and monthly clearance volume. Yearly billing saves 20%.
                  </p>
                </div>

                <div className="inline-flex items-center p-0.5 rounded-lg bg-slate-200/80 dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
                  <button
                    type="button"
                    onClick={() => setBillingCycle('monthly')}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      billingCycle === 'monthly'
                        ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-2xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    Monthly
                  </button>
                  <button
                    type="button"
                    onClick={() => setBillingCycle('annual')}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      billingCycle === 'annual'
                        ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-2xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    Yearly (-20%)
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {[
                  { label: 'SME Business Volume Plans', plans: smeTaxPlans, tag: 'SME' },
                  { label: 'Enterprise & Bulk Volume Plans', plans: entTaxPlans, tag: 'Enterprise' },
                ].map((group) => (
                  <div
                    key={group.tag}
                    className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900/70 p-3 space-y-2"
                  >
                    <div className="text-[11px] font-extrabold text-blue-800 dark:text-lime-400 uppercase tracking-wider">
                      {group.label}
                    </div>
                    <div className="space-y-1.5">
                      {group.plans.map((plan) => {
                        const isSelectedPlan = activeTaxPlan.id === plan.id;
                        const monthlyVal = convertFromNGN(plan.monthlyPriceNGN, selectedCurrency) * (1 - discountPercent / 100);
                        const annualVal = convertFromNGN(plan.annualPriceNGN, selectedCurrency) * (1 - discountPercent / 100);
                        const perInv = formatPerInvoiceRate(plan, billingCycle, selectedCurrency, discountPercent);

                        return (
                          <button
                            key={plan.id}
                            type="button"
                            onClick={() => setTaxPlanForModule(inspectingModule.id, plan.id)}
                            className={`w-full p-2.5 rounded-xl border text-left transition-all cursor-pointer flex items-center justify-between gap-2 ${
                              isSelectedPlan
                                ? 'bg-blue-50 dark:bg-blue-950/70 border-blue-600 dark:border-lime-400 shadow-2xs'
                                : 'bg-slate-50/60 dark:bg-slate-850 border-slate-200 dark:border-slate-700 hover:border-blue-300 dark:hover:border-slate-500'
                            }`}
                          >
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5">
                                <span className={`w-2 h-2 rounded-full shrink-0 ${isSelectedPlan ? 'bg-blue-600 dark:bg-lime-400' : 'bg-slate-300 dark:bg-slate-600'}`} />
                                <span className="text-xs font-extrabold text-slate-900 dark:text-white truncate">
                                  {plan.tierName}
                                </span>
                              </div>
                              <div className="text-[11px] text-slate-500 dark:text-slate-400 pl-3.5">
                                {plan.invoiceVolume} · <span className="font-mono tabular-nums font-semibold text-blue-700 dark:text-lime-400">{perInv}</span>
                              </div>
                            </div>

                            <div className="text-right shrink-0 font-mono tabular-nums">
                              <div className={`text-xs font-black ${
                                billingCycle === 'monthly'
                                  ? 'text-blue-900 dark:text-lime-400'
                                  : 'text-slate-500 dark:text-slate-400'
                              }`}>
                                {formatCurrency(monthlyVal, selectedCurrency)}<span className="text-[10px] font-normal">/mo</span>
                              </div>
                              <div className={`text-[11px] font-bold ${
                                billingCycle === 'annual'
                                  ? 'text-blue-900 dark:text-lime-400'
                                  : 'text-slate-500 dark:text-slate-400'
                              }`}>
                                {formatCurrency(annualVal, selectedCurrency)}<span className="text-[10px] font-normal">/yr</span>
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
            </>
          )}

          {activeTab === 'video' && (
            <ModuleVideoTourPlayer module={inspectingModule} />
          )}

          {activeTab === 'insights' && (
            <div className="space-y-5">
              <ModuleImpactDashboard module={inspectingModule} />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="p-4 rounded-2xl bg-blue-50/70 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800/70">
                  <div className="text-[11px] font-bold text-blue-700 dark:text-blue-300 flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5" />
                    <span>Peer Adoption</span>
                  </div>
                  <div className="text-2xl font-black text-slate-900 dark:text-white mt-1 tabular-nums">
                    {inspectingModule.isPopular ? '84%' : '62%'}
                  </div>
                  <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-1">
                    Of similar {inspectingModule.category} businesses deploy this module
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
                  <div className="text-[11px] font-bold text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-blue-600 dark:text-lime-400" />
                    <span>Guided Setup Time</span>
                  </div>
                  <div className="text-2xl font-black text-slate-900 dark:text-white mt-1 tabular-nums">
                    ~25 mins
                  </div>
                  <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-1">
                    Zero-downtime activation with CSV templates ready
                  </p>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-3 text-xs">
                <h4 className="font-black text-slate-900 dark:text-white uppercase tracking-wider text-[11px]">
                  Infrastructure &amp; Concurrency Readiness
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[11px]">
                  <div>
                    <span className="text-slate-500 dark:text-slate-400 block">Platforms Supported</span>
                    <span className="font-bold text-slate-900 dark:text-white">{techReq.platformSupport.join(', ')}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 dark:text-slate-400 block">Sync Engine</span>
                    <span className="font-bold text-slate-900 dark:text-white">{techReq.syncFrequency}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 dark:text-slate-400 block">Export Formats</span>
                    <span className="font-bold text-slate-900 dark:text-white">{techReq.exportFormats.join(' · ')}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 dark:text-slate-400 block">Role Permissions</span>
                    <span className="font-bold text-slate-900 dark:text-white">{techReq.rolePermissions}</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'history' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                    Chronological Release Changelog
                  </h4>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                    Continuous feature, security, and performance upgrades for {inspectingModule.name}
                  </p>
                </div>
                <span className="px-2.5 py-1 rounded-lg bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 text-[11px] font-bold">
                  Latest: {versionHistory[0]?.version}
                </span>
              </div>

              <div className="relative pl-5 border-l-2 border-slate-200 dark:border-slate-700 space-y-4">
                {versionHistory.map((entry) => (
                  <div
                    key={entry.version}
                    className="relative p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-2"
                  >
                    <span
                      className={`absolute -left-[25px] top-5 w-3 h-3 rounded-full ring-4 ring-white dark:ring-slate-900 ${
                        entry.type === 'security'
                          ? 'bg-amber-500'
                          : entry.type === 'performance'
                            ? 'bg-blue-500'
                            : 'bg-emerald-500'
                      }`}
                    />
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded-md bg-slate-900 dark:bg-slate-950 text-lime-400 font-mono text-[11px] font-black">
                          {entry.version}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase ${
                            entry.type === 'security'
                              ? 'bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300'
                              : entry.type === 'performance'
                                ? 'bg-blue-100 dark:bg-blue-950/60 text-blue-800 dark:text-blue-300'
                                : 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300'
                          }`}
                        >
                          {entry.type}
                        </span>
                      </div>
                      <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                        {entry.releasedAt}
                      </span>
                    </div>

                    <h5 className="text-sm font-black text-slate-900 dark:text-white">
                      {entry.title}
                    </h5>
                    <ul className="space-y-1 text-xs text-slate-600 dark:text-slate-300">
                      {entry.changes.map((chg, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-lime-400 shrink-0 mt-0.5" />
                          <span>{chg}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="mt-2 p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-[11px] space-y-1.5">
                      <div className="text-[10px] font-extrabold uppercase tracking-wider text-blue-700 dark:text-lime-400">
                        Compatibility Requirements · {entry.version}
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-slate-700 dark:text-slate-300">
                        <div>
                          <span className="text-slate-500 dark:text-slate-400">Core Engine: </span>
                          <span className="font-mono font-bold">{entry.compatibilityRequirements.coreEngineMin}</span>
                        </div>
                        <div>
                          <span className="text-slate-500 dark:text-slate-400">API Spec: </span>
                          <span className="font-mono font-bold">{entry.compatibilityRequirements.apiProtocol}</span>
                        </div>
                        <div className="sm:col-span-2">
                          <span className="text-slate-500 dark:text-slate-400">Supported Clients: </span>
                          <span>{entry.compatibilityRequirements.platforms}</span>
                        </div>
                        <div className="sm:col-span-2">
                          <span className="text-slate-500 dark:text-slate-400">Migration Note: </span>
                          <span className="italic">{entry.compatibilityRequirements.migrationNote}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'roadmap' && (
            <ModuleReleaseRoadmap
              module={inspectingModule}
              currentVersion={versionHistory[0]?.version}
              onViewHistory={() => setActiveTab('history')}
            />
          )}

          {activeTab === 'dependencies' && (
            <div className="space-y-6">
              {/* Interactive D3 Module Dependency Graph */}
              <ModuleDependencyGraph
                focusModule={inspectingModule}
                onInspectModule={(mod) => setInspectingModule(mod)}
              />

              {/* Verified Business Owner Reviews & Ratings */}
              <ModuleReviewsSection
                key={inspectingModule.id}
                module={inspectingModule}
                customReviews={customReviews}
                onAddReview={handleAddReview}
              />
            </div>
          )}

          {/* Pricing & Add to Cart section */}
          <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-750 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                Billing:{' '}
                <strong className="capitalize text-slate-700 dark:text-slate-200">
                  {isOneTime ? 'One-Time Integration' : billingCycle}
                </strong>
              </div>
              {isCore ? (
                <div>
                  <div className="flex items-baseline gap-2 mt-0.5">
                    <span className="text-2xl font-black text-lime-600 dark:text-lime-400 font-mono tracking-tight">
                      {t('marketplace.bundledFreePrice')}
                    </span>
                    <span className="text-xs text-slate-400 line-through font-mono">
                      {formatCurrency(regularConverted, selectedCurrency)}
                    </span>
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      {billingCycle === 'annual' ? t('marketplace.perYear') : t('marketplace.perMonth')}
                    </span>
                  </div>
                  <div className="text-[11px] font-bold text-lime-700 dark:text-lime-400 mt-0.5 flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5 text-lime-600 dark:text-lime-400" />
                    <span>{t('marketplace.bundledInPlan')}</span>
                  </div>
                </div>
              ) : isOneTime ? (
                <div>
                  <div className="flex items-baseline gap-2 mt-0.5">
                    <span className="text-2xl font-extrabold text-blue-900 dark:text-lime-400 font-mono tabular-nums">
                      {formatCurrency(regularConverted, selectedCurrency)}
                    </span>
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      one-time · Excl. {selectedCurrency.vatPercentage}% VAT
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 font-mono tabular-nums">
                    {selectedCurrency.vatPercentage > 0
                      ? `+${formatCurrency((regularConverted * selectedCurrency.vatPercentage) / 100, selectedCurrency)} VAT = ${formatCurrency(regularConverted * (1 + selectedCurrency.vatPercentage / 100), selectedCurrency)} incl. VAT`
                      : `One-time $${Math.round(rawRegular / 1500).toFixed(2)} USD integration setup fee • No recurring subscription`}
                  </div>
                </div>
              ) : (
                <div>
                  {(() => {
                    const netShown = discountPercent > 0 ? discountedPrice : regularConverted;
                    const vatPct = selectedCurrency.vatPercentage || 0;
                    const vatAmountShown = (netShown * vatPct) / 100;
                    const totalInclVat = netShown + vatAmountShown;
                    return (
                      <>
                        <div className="flex items-baseline gap-2 mt-0.5">
                          <span className="text-2xl font-extrabold text-blue-900 dark:text-lime-400 font-mono tabular-nums">
                            {formatCurrency(netShown, selectedCurrency)}
                          </span>
                          {discountPercent > 0 && (
                            <span className="text-xs text-slate-400 line-through font-mono tabular-nums">
                              {formatCurrency(regularConverted, selectedCurrency)}
                            </span>
                          )}
                          <span className="text-xs text-slate-500 dark:text-slate-400">
                            {billingCycle === 'annual' ? t('marketplace.perYear') : t('marketplace.perMonth')} · Excl. {vatPct}% VAT
                          </span>
                        </div>
                        {vatPct > 0 && (
                          <div className="text-[11px] font-mono font-semibold text-blue-700 dark:text-lime-400 mt-0.5 tabular-nums">
                            +{formatCurrency(vatAmountShown, selectedCurrency)} Exclusive VAT ({vatPct}%) = {formatCurrency(totalInclVat, selectedCurrency)} incl. VAT
                          </div>
                        )}
                      </>
                    );
                  })()}
                  {hasTaxPlans && activeTaxPlan && (
                    <div className="text-[11px] font-semibold text-slate-700 dark:text-slate-300 mt-0.5">
                      {activeTaxPlan.tierName} · {activeTaxPlan.invoiceVolume} ({formatPerInvoiceRate(activeTaxPlan, billingCycle, selectedCurrency, discountPercent)})
                    </div>
                  )}
                  {discountPercent > 0 ? (
                    <div className="text-[11px] font-bold text-lime-700 dark:text-lime-400 mt-0.5">
                      Includes {discountPercent}% Current Bulk Bundle Discount
                    </div>
                  ) : (
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                      Modular Add-on • Bundle 2+ to save up to 40%
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-2 w-full sm:w-auto">
              <a
                href={`#sandbox/${encodeURIComponent(inspectingModule.id)}`}
                onClick={(e) => {
                  e.preventDefault();
                  openModuleSandbox(inspectingModule);
                }}
                className="w-full sm:w-auto px-3.5 py-3 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer border bg-indigo-50 dark:bg-indigo-950/60 text-indigo-800 dark:text-lime-300 border-indigo-300 dark:border-indigo-700 hover:bg-indigo-100"
              >
                <FlaskConical className="w-4 h-4" />
                <span>Demo Sandbox</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>

              <button
                type="button"
                onClick={() => {
                  const modName = inspectingModule.name;
                  setInspectingModule(null);
                  openExpertChatForModule(modName);
                }}
                className="w-full sm:w-auto px-3.5 py-3 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer border bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border-emerald-300 dark:border-emerald-700 hover:bg-emerald-100"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Connect to Expert</span>
              </button>

              <button
                onClick={() => {
                  toggleCompareModule(inspectingModule.id);
                }}
                className={`w-full sm:w-auto px-4 py-3 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer border ${
                  isCompared
                    ? 'bg-blue-50 dark:bg-blue-950/80 text-blue-700 dark:text-lime-400 border-blue-300 dark:border-blue-700 shadow-2xs'
                    : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-slate-100'
                }`}
              >
                <Scale className="w-4 h-4" />
                <span>{t('marketplace.compareCheckbox')}</span>
              </button>

              <button
                onClick={(e) => {
                  if (isQuickBuyMode) {
                    quickBuyModule(inspectingModule.id);
                    setInspectingModule(null);
                    return;
                  }
                  toggleModule(inspectingModule.id, { x: e.clientX, y: e.clientY });
                  setInspectingModule(null);
                }}
                className={`w-full sm:w-auto px-6 py-3 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-all duration-150 active:scale-95 cursor-pointer ${
                  isQuickBuyMode
                    ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-xs'
                    : isSelected
                    ? 'bg-lime-400 hover:bg-lime-500 text-slate-950 shadow-xs'
                    : 'bg-blue-700 hover:bg-blue-800 text-white shadow-xs'
                }`}
              >
                {isQuickBuyMode ? (
                  <>
                    <Zap className="w-4 h-4 text-lime-300 fill-lime-300" />
                    <span>Quick Buy Now</span>
                  </>
                ) : isSelected ? (
                  <>
                    <Check className="w-4 h-4 text-slate-950 stroke-[3]" />
                    <span>{t('marketplace.inBundleBtn')}</span>
                  </>
                ) : (
                  <>
                    <Plus className="w-4 h-4 text-white" />
                    <span>{t('marketplace.addToBundle')}</span>
                  </>
                )}
              </button>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};
