import React, { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  LabelList,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  AlertCircle,
  AlertTriangle,
  Award,
  BarChart3,
  BellOff,
  BellRing,
  Bot,
  Building2,
  Calendar,
  CalendarCheck2,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Eye,
  FileCheck2,
  FileText,
  Flame,
  Headphones,
  Lock,
  MinusCircle,
  Pencil,
  RotateCcw,
  Scale,
  Search,
  ShieldAlert,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  TrendingUp,
  Trophy,
  Users,
  X,
} from 'lucide-react';
import { REGIONAL_TAX_PROFILES } from '../data/regionalTaxLaws';
import {
  BenchmarkBarDatum,
  ComplianceCategory,
  ComplianceIndustryId,
  ComplianceReadinessTrendPoint,
  ComplianceStatus,
  ComplianceTrendRangeMonths,
  INDUSTRY_BENCHMARK_PROFILES,
  StreakBadgeIconKey,
  computeComplianceReadiness,
  computeComplianceStreak,
  computeIndustryRegionalBenchmark,
  getComplianceReadinessTrend,
  getComplianceRegionMeta,
  getRegionalComplianceObligations,
} from '../data/regulatoryCompliance';
import { useTaxRegion } from '../context/TaxRegionContext';
import { useComplianceAlerts } from '../context/ComplianceAlertContext';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';
import {
  PREFERENCE_STORAGE_KEYS,
  readStorage,
  writeStorage,
} from '../utils/storage';
import { TaxAuditAssistant } from './TaxAuditAssistant';
import { ComplianceActivityLog } from './ComplianceActivityLog';
import {
  COMPLIANCE_TEAM_MEMBERS,
  CompliancePermissionRole,
  getTeamMemberById,
} from '../data/complianceActivityLog';

interface BenchmarkTooltipProps {
  active?: boolean;
  payload?: Array<{
    payload?: BenchmarkBarDatum;
    value?: number;
  }>;
}

const PeerBenchmarkTooltip: React.FC<BenchmarkTooltipProps> = ({
  active,
  payload,
}) => {
  if (!active || !payload || payload.length === 0) return null;
  const item = payload[0]?.payload;
  if (!item) return null;

  return (
    <div className="rounded-xl bg-white dark:bg-[#0b1528] border border-slate-200 dark:border-slate-700 px-3 py-2 shadow-xl text-xs">
      <div className="font-bold text-slate-900 dark:text-white">
        {item.label}
      </div>
      <div className="text-[11px] text-slate-600 dark:text-slate-300 tabular-nums mt-0.5">
        Readiness Score:{' '}
        <span className="font-extrabold text-[#0f2b5c] dark:text-[#84cc16]">
          {item.score}%
        </span>
      </div>
    </div>
  );
};

interface TrendTooltipProps {
  active?: boolean;
  payload?: Array<{
    payload?: ComplianceReadinessTrendPoint;
    value?: number;
  }>;
}

const ReadinessTrendTooltip: React.FC<TrendTooltipProps> = ({
  active,
  payload,
}) => {
  if (!active || !payload || payload.length === 0) return null;
  const point = payload[0]?.payload;
  if (!point) return null;

  return (
    <div className="rounded-xl bg-white dark:bg-[#0b1528] border border-slate-200 dark:border-slate-700 p-3 shadow-xl text-xs min-w-[195px]">
      <div className="flex items-center justify-between gap-3 mb-1.5">
        <span className="font-bold text-slate-900 dark:text-white">
          {point.fullMonth}
        </span>
        <span className="font-extrabold text-[#0f2b5c] dark:text-[#84cc16] tabular-nums">
          {point.score}%
        </span>
      </div>
      <div className="text-[11px] text-slate-600 dark:text-slate-300 leading-snug">
        {point.milestone}
      </div>
      <div className="mt-1.5 pt-1.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
        <span>Audit-Ready Target</span>
        <span>{point.target}%</span>
      </div>
    </div>
  );
};

const CATEGORY_TABS: Array<'All' | ComplianceCategory> = [
  'All',
  'VAT & e-Invoicing',
  'Annual Returns & CIT',
  'Payroll & WHT',
  'Legal & Registration',
];

const STATUS_OPTIONS: Array<{
  value: ComplianceStatus;
  label: string;
  shortLabel: string;
}> = [
  { value: 'filed', label: 'Filed / Compliant', shortLabel: 'Filed' },
  { value: 'in_review', label: 'In Preparation', shortLabel: 'In Prep' },
  { value: 'pending', label: 'Action Required', shortLabel: 'Action Due' },
  { value: 'exempt', label: 'Exempt / N/A', shortLabel: 'Exempt' },
];

const TREND_RANGE_OPTIONS: Array<{
  months: ComplianceTrendRangeMonths;
  label: string;
}> = [
  { months: 3, label: 'Last 3 Months' },
  { months: 6, label: 'Last 6 Months' },
  { months: 12, label: 'Last 12 Months' },
];

export const RegulatoryComplianceDashboard: React.FC = () => {
  const { t } = useLanguage();
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const {
    selectedTaxRegion,
    setSelectedTaxRegion,
    openAssistantWithTaxTopic,
    openTaxExpertConsultation,
  } = useTaxRegion();
  const {
    complianceStatuses: statusOverrides,
    updateObligationStatus,
    markRegionCompliant,
    resetRegionStatuses,
    complianceAlertingEnabled,
    toggleComplianceAlerting,
    alertScope,
    setAlertScope,
    allCriticalAlerts,
    scopedCriticalAlerts,
    dismissedAlertKeys,
    restoreDismissedAlerts,
    triggerPreviewAlert,
    lastEvaluatedAt,
    activeTeamMemberId,
    setActiveTeamMemberId,
    teamPermissions,
    canEditCompliance,
    updateTeamMemberPermission,
    resetTeamPermissions,
  } = useComplianceAlerts();

  const [selectedCategory, setSelectedCategory] = useState<
    'All' | ComplianceCategory
  >('All');
  const [statusFilter, setStatusFilter] = useState<'all' | ComplianceStatus>(
    'all'
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [settingsExpanded, setSettingsExpanded] = useState(false);
  const [teamPermissionsExpanded, setTeamPermissionsExpanded] = useState(false);
  const [trendRangeMonths, setTrendRangeMonths] =
    useState<ComplianceTrendRangeMonths>(6);
  const [selectedIndustryId, setSelectedIndustryId] =
    useState<ComplianceIndustryId>(() => {
      const saved = readStorage(PREFERENCE_STORAGE_KEYS.complianceIndustry);
      const valid = INDUSTRY_BENCHMARK_PROFILES.some((p) => p.id === saved);
      return valid ? (saved as ComplianceIndustryId) : 'retail';
    });

  const handleIndustryChange = (nextIndustry: ComplianceIndustryId) => {
    setSelectedIndustryId(nextIndustry);
    writeStorage(PREFERENCE_STORAGE_KEYS.complianceIndustry, nextIndustry);
  };

  const regionProfile = useMemo(
    () => getComplianceRegionMeta(selectedTaxRegion),
    [selectedTaxRegion]
  );

  const obligations = useMemo(
    () => getRegionalComplianceObligations(selectedTaxRegion),
    [selectedTaxRegion]
  );

  const readiness = useMemo(
    () => computeComplianceReadiness(obligations, statusOverrides),
    [obligations, statusOverrides]
  );

  const readinessTrend = useMemo(
    () =>
      getComplianceReadinessTrend(
        selectedTaxRegion,
        readiness.readinessPercent,
        trendRangeMonths
      ),
    [selectedTaxRegion, readiness.readinessPercent, trendRangeMonths]
  );

  const peerBenchmark = useMemo(
    () =>
      computeIndustryRegionalBenchmark(
        selectedTaxRegion,
        regionProfile.country,
        selectedIndustryId,
        obligations,
        statusOverrides,
        readiness.readinessPercent
      ),
    [
      selectedTaxRegion,
      regionProfile.country,
      selectedIndustryId,
      obligations,
      statusOverrides,
      readiness.readinessPercent,
    ]
  );

  const [selectedStreakBadgeId, setSelectedStreakBadgeId] = useState<string>(
    '6-month-disciplined'
  );

  const complianceStreak = useMemo(
    () => computeComplianceStreak(selectedTaxRegion, readiness),
    [selectedTaxRegion, readiness]
  );

  const selectedStreakBadge = useMemo(
    () =>
      complianceStreak.badges.find((b) => b.id === selectedStreakBadgeId) ??
      complianceStreak.badges[0],
    [complianceStreak.badges, selectedStreakBadgeId]
  );

  const renderStreakBadgeIcon = (
    icon: StreakBadgeIconKey,
    earned: boolean
  ) => {
    const className = earned
      ? 'w-4 h-4 text-[#4d7c0f] dark:text-[#84cc16]'
      : 'w-4 h-4 text-slate-400 dark:text-slate-500';
    switch (icon) {
      case 'calendar':
        return <CalendarCheck2 className={className} />;
      case 'award':
        return <Award className={className} />;
      case 'shield':
        return <ShieldCheck className={className} />;
      case 'trophy':
        return <Trophy className={className} />;
      case 'check':
        return <CheckCircle2 className={className} />;
    }
  };

  const filteredObligations = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return obligations.filter((item) => {
      const currentStatus = statusOverrides[item.id] ?? item.defaultStatus;
      const matchesCategory =
        selectedCategory === 'All' || item.category === selectedCategory;
      const matchesStatus =
        statusFilter === 'all' || currentStatus === statusFilter;
      const matchesQuery =
        !query ||
        item.title.toLowerCase().includes(query) ||
        item.authority.toLowerCase().includes(query) ||
        item.portal.toLowerCase().includes(query) ||
        item.statuteRef.toLowerCase().includes(query) ||
        item.category.toLowerCase().includes(query);

      return matchesCategory && matchesStatus && matchesQuery;
    });
  }, [
    obligations,
    statusOverrides,
    selectedCategory,
    statusFilter,
    searchQuery,
  ]);

  const handleStatusChange = (id: string, nextStatus: ComplianceStatus) => {
    updateObligationStatus(id, nextStatus);
  };

  const handleMarkRegionCompliant = () => {
    markRegionCompliant(selectedTaxRegion);
  };

  const handleResetRegion = () => {
    resetRegionStatuses(selectedTaxRegion);
  };

  const lastCheckedTime = useMemo(
    () =>
      lastEvaluatedAt.toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      }),
    [lastEvaluatedAt]
  );

  const activeTeamMember = useMemo(
    () => getTeamMemberById(activeTeamMemberId),
    [activeTeamMemberId]
  );

  const permissionSummary = useMemo(() => {
    let editCount = 0;
    let viewOnlyCount = 0;
    for (const member of COMPLIANCE_TEAM_MEMBERS) {
      const perm = teamPermissions[member.id] ?? member.defaultPermission;
      if (perm === 'edit') editCount += 1;
      else viewOnlyCount += 1;
    }
    return { editCount, viewOnlyCount };
  }, [teamPermissions]);

  const handleOpenTeamPermissions = () => {
    setTeamPermissionsExpanded(true);
    const panel = document.getElementById('dashboard-settings-panel');
    if (panel) {
      const top = panel.getBoundingClientRect().top + window.scrollY - 88;
      window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
    }
  };

  const handleJumpToCalendar = (
    event: React.MouseEvent<HTMLAnchorElement>
  ) => {
    const target = document.getElementById('regional-tax-calendar');
    if (!target) return;
    event.preventDefault();
    const top = target.getBoundingClientRect().top + window.scrollY - 88;
    window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
  };

  const handleConsultTaxExpert = () => {
    const openObligations = obligations.filter((item) => {
      const currentStatus = statusOverrides[item.id] ?? item.defaultStatus;
      return currentStatus === 'pending' || currentStatus === 'in_review';
    });

    const obligationsDue = openObligations
      .slice(0, 3)
      .map((item) => `${item.title} (${item.dueDateLabel})`);

    const focusNote =
      obligationsDue.length > 0
        ? `Priority open obligations: ${obligationsDue.join('; ')}.`
        : `All tracked ${regionProfile.authorityShort} obligations are currently marked filed or exempt — seeking a pre-audit verification.`;

    const inquirySummary = `Requesting a ${regionProfile.country} (${regionProfile.authorityShort}) regulatory compliance review via ${regionProfile.portalName}. Current Compliance Readiness: ${readiness.readinessPercent}% (${readiness.pendingCount} action required, ${readiness.inReviewCount} in preparation). ${focusNote}`;

    openTaxExpertConsultation(selectedTaxRegion, {
      topic: `${regionProfile.authorityShort} Regulatory Compliance & Filing Review`,
      readinessPercent: readiness.readinessPercent,
      pendingCount: readiness.pendingCount,
      inReviewCount: readiness.inReviewCount,
      obligationsDue,
      inquirySummary,
    });
  };

  const renderStatusIndicator = (status: ComplianceStatus) => {
    switch (status) {
      case 'filed':
        return (
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-[#84cc16]">
            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
            <span>Filed / Compliant</span>
          </span>
        );
      case 'in_review':
        return (
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700 dark:text-amber-400">
            <Clock className="w-3.5 h-3.5 shrink-0" />
            <span>In Preparation</span>
          </span>
        );
      case 'pending':
        return (
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-700 dark:text-red-400">
            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
            <span>Action Required</span>
          </span>
        );
      case 'exempt':
        return (
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
            <MinusCircle className="w-3.5 h-3.5 shrink-0" />
            <span>Exempt / N/A</span>
          </span>
        );
    }
  };

  const renderReadinessIcon = () => {
    if (readiness.readinessPercent < 50) {
      return (
        <ShieldAlert className="w-5 h-5 text-red-600 dark:text-red-400 shrink-0" />
      );
    }
    if (readiness.readinessPercent < 80) {
      return (
        <Clock className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0" />
      );
    }
    return (
      <ShieldCheck className="w-5 h-5 text-[#4d7c0f] dark:text-[#84cc16] shrink-0" />
    );
  };

  return (
    <section
      id="regulatory-compliance-dashboard"
      className="py-16 lg:py-24 bg-[#f8fafc] dark:bg-[#070e1b] border-b border-slate-200 dark:border-slate-800 transition-colors duration-200"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
          <div className="max-w-2xl">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#0f2b5c] dark:text-[#84cc16] mb-3">
              <Scale className="w-4 h-4" />
              <span>
                {t(
                  'complianceDashboard.badge',
                  'Regulatory Compliance Dashboard'
                )}
              </span>
              <span aria-hidden="true" className="text-slate-400">
                ·
              </span>
              <span className="text-slate-500 dark:text-slate-400 font-medium">
                {regionProfile.country} ({regionProfile.authorityShort})
              </span>
            </div>

            <h2 className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold text-[#0b1528] dark:text-white tracking-tight leading-tight mb-4 font-display text-balance">
              {t(
                'complianceDashboard.heading',
                'Track VAT Filings, Annual Returns & Statutory Readiness.'
              )}
            </h2>

            <p className="text-base sm:text-lg text-slate-600 dark:text-slate-400 leading-relaxed">
              {t(
                'complianceDashboard.subtitle',
                'Monitor your business compliance against local African revenue authorities, update filing statuses as returns are completed, and measure real-time Compliance Readiness.'
              )}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 self-start lg:self-end shrink-0">
            <a
              href="#ai-tax-audit-assistant"
              onClick={(event) => {
                const target = document.getElementById(
                  'ai-tax-audit-assistant'
                );
                if (!target) return;
                event.preventDefault();
                const top =
                  target.getBoundingClientRect().top + window.scrollY - 88;
                window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
              }}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white dark:bg-[#0b1424] border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-[#0f2b5c] dark:hover:border-[#84cc16] transition-colors whitespace-nowrap"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#0f2b5c] dark:text-[#84cc16]" />
              <span>AI Tax Audit</span>
            </a>

            <a
              href="#invoice-creator"
              onClick={(event) => {
                const target = document.getElementById('invoice-creator');
                if (!target) return;
                event.preventDefault();
                const top =
                  target.getBoundingClientRect().top + window.scrollY - 88;
                window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
              }}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white dark:bg-[#0b1424] border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-[#0f2b5c] dark:hover:border-[#84cc16] transition-colors whitespace-nowrap"
            >
              <FileText className="w-3.5 h-3.5 text-[#0f2b5c] dark:text-[#84cc16]" />
              <span>Create Invoice</span>
            </a>

            <a
              href="#regional-tax-calendar"
              onClick={handleJumpToCalendar}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white dark:bg-[#0b1424] border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-[#0f2b5c] dark:hover:border-[#84cc16] transition-colors whitespace-nowrap"
            >
              <Calendar className="w-3.5 h-3.5 text-[#0f2b5c] dark:text-[#84cc16]" />
              <span>Filing Calendar</span>
            </a>

            <button
              type="button"
              onClick={() =>
                openAssistantWithTaxTopic(
                  selectedTaxRegion,
                  regionProfile.sampleQuestions[0],
                  'tax'
                )
              }
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white dark:bg-[#0b1424] border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-[#0f2b5c] dark:hover:border-[#84cc16] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Bot className="w-3.5 h-3.5 text-[#0f2b5c] dark:text-[#84cc16]" />
              <span>{regionProfile.authorityShort} Statutes</span>
            </button>

            <button
              type="button"
              onClick={handleConsultTaxExpert}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0f2b5c] dark:bg-[#84cc16] hover:bg-[#153e85] dark:hover:bg-[#9ae620] text-white dark:text-[#0b1528] text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-xs"
            >
              <Headphones className="w-3.5 h-3.5" />
              <span>
                {t('complianceDashboard.consultTaxExpert', 'Consult Tax Expert')}
              </span>
            </button>
          </div>
        </div>

        {/* Jurisdiction Switcher */}
        <div
          className="flex flex-wrap items-center gap-2 mb-6"
          role="tablist"
          aria-label="Select regulatory jurisdiction"
        >
          {REGIONAL_TAX_PROFILES.map((profile) => {
            const isActive = profile.code === selectedTaxRegion;
            return (
              <button
                key={profile.code}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setSelectedTaxRegion(profile.code)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border transition-colors whitespace-nowrap cursor-pointer ${
                  isActive
                    ? 'bg-[#0f2b5c] dark:bg-[#84cc16] text-white dark:text-[#0b1528] border-[#0f2b5c] dark:border-[#84cc16] shadow-xs'
                    : 'bg-white dark:bg-[#0b1424] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <span aria-hidden="true">{profile.flag}</span>
                <span>{profile.country}</span>
                <span
                  className={`text-[11px] font-medium ${
                    isActive
                      ? 'text-blue-100 dark:text-[#0b1528]/80'
                      : 'text-slate-400 dark:text-slate-500'
                  }`}
                >
                  · {profile.authorityShort}
                </span>
              </button>
            );
          })}
        </div>

        {/* Main Single-Surface Dashboard Container */}
        <div className="rounded-2xl bg-white dark:bg-[#0b1424] border border-slate-200 dark:border-slate-800 overflow-hidden">
          {/* Compliance Readiness Progress Meter Header */}
          <div className="p-6 sm:p-8 border-b border-slate-200 dark:border-slate-800">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2.5 mb-2">
                  {renderReadinessIcon()}
                  <h3 className="text-lg sm:text-xl font-extrabold text-[#0b1528] dark:text-white font-display">
                    Compliance Readiness
                  </h3>
                  <span aria-hidden="true" className="text-slate-400">
                    ·
                  </span>
                  <span className={`text-sm font-bold ${readiness.tierColorClass}`}>
                    {readiness.tierLabel}
                  </span>
                </div>

                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed max-w-2xl">
                  {readiness.tierDescription}
                </p>

                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-slate-400 mt-3">
                  <span>Authority: {regionProfile.authorityFull}</span>
                  <span aria-hidden="true">·</span>
                  <span>Portal: {regionProfile.portalName}</span>
                  <span aria-hidden="true">·</span>
                  <span>VAT: {regionProfile.vatRate}</span>
                  <span aria-hidden="true">·</span>
                  <span>CIT: {regionProfile.citStandard}</span>
                </div>
              </div>

              {/* Readiness Meter & Quick Controls */}
              <div className="w-full lg:w-[360px] shrink-0 space-y-3">
                <div className="flex items-baseline justify-between">
                  <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                    Readiness Score
                  </span>
                  <div className="flex items-baseline gap-1">
                    <span
                      className={`text-3xl font-extrabold tabular-nums font-display ${readiness.tierColorClass}`}
                    >
                      {readiness.readinessPercent}%
                    </span>
                    <span className="text-xs text-slate-400 dark:text-slate-500 tabular-nums">
                      ({readiness.filedCount}/{readiness.totalApplicableCount}{' '}
                      filed)
                    </span>
                  </div>
                </div>

                <div
                  role="progressbar"
                  aria-label="Compliance Readiness meter"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={readiness.readinessPercent}
                  className="h-3 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden"
                >
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${readiness.meterBarClass}`}
                    style={{ width: `${readiness.readinessPercent}%` }}
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                  <span>{readiness.filedCount} Filed</span>
                  <span aria-hidden="true">·</span>
                  <span>{readiness.inReviewCount} In Prep</span>
                  <span aria-hidden="true">·</span>
                  <span>{readiness.pendingCount} Action Due</span>
                  {readiness.exemptCount > 0 && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>{readiness.exemptCount} Exempt</span>
                    </>
                  )}
                </div>

                <div className="flex items-center justify-end gap-3 pt-1">
                  {!canEditCompliance && (
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-700 dark:text-amber-400 mr-auto">
                      <Lock className="w-3 h-3 shrink-0" />
                      <span>View Only</span>
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={handleMarkRegionCompliant}
                    disabled={!canEditCompliance}
                    title={
                      canEditCompliance
                        ? 'Mark all applicable obligations as Filed'
                        : 'Edit permission required to update compliance filings'
                    }
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0f2b5c] dark:text-[#84cc16] hover:underline cursor-pointer whitespace-nowrap disabled:opacity-45 disabled:no-underline disabled:cursor-not-allowed"
                  >
                    <FileCheck2 className="w-3.5 h-3.5" />
                    <span>Mark All Applicable Filed</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleResetRegion}
                    disabled={!canEditCompliance}
                    title={
                      canEditCompliance
                        ? 'Reset obligations to baseline schedule'
                        : 'Edit permission required to reset compliance schedule'
                    }
                    className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer whitespace-nowrap disabled:opacity-45 disabled:cursor-not-allowed"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Reset</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Compliance Readiness Score Trend (Recharts) */}
            <div className="pt-6 mt-6 border-t border-slate-100 dark:border-slate-800/80">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 mb-3">
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs">
                  <span className="inline-flex items-center gap-1.5 font-bold text-slate-900 dark:text-white">
                    <TrendingUp className="w-3.5 h-3.5 text-[#0f2b5c] dark:text-[#84cc16]" />
                    <span>
                      {trendRangeMonths}-Month Compliance Readiness Trend
                    </span>
                  </span>
                  <span aria-hidden="true" className="text-slate-400">
                    ·
                  </span>
                  <span
                    className={`font-bold tabular-nums ${
                      readinessTrend.deltaPts >= 0
                        ? 'text-emerald-700 dark:text-[#84cc16]'
                        : 'text-amber-700 dark:text-amber-400'
                    }`}
                  >
                    {readinessTrend.deltaPts >= 0 ? '+' : ''}
                    {readinessTrend.deltaPts} pts vs{' '}
                    {readinessTrend.points[0]?.month}
                  </span>
                  <span aria-hidden="true" className="text-slate-400">
                    ·
                  </span>
                  <span className="text-slate-500 dark:text-slate-400 tabular-nums">
                    {trendRangeMonths}-mo avg: {readinessTrend.periodAverage}%
                  </span>
                </div>

                <div className="flex flex-wrap items-center justify-between lg:justify-end gap-4">
                  <div className="flex items-center gap-4 text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-3 h-0.5 bg-[#0f2b5c] dark:bg-[#84cc16] inline-block" />
                      <span>Readiness Score</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-3 h-0.5 border-t border-dashed border-emerald-600 dark:border-emerald-400 inline-block" />
                      <span>80% Audit-Ready</span>
                    </span>
                  </div>

                  {/* Segmented Date Range Toggle */}
                  <div
                    className="inline-flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800/80"
                    role="tablist"
                    aria-label="Select Compliance Readiness trend date range"
                  >
                    {TREND_RANGE_OPTIONS.map((option) => {
                      const isActive = trendRangeMonths === option.months;
                      return (
                        <button
                          key={option.months}
                          type="button"
                          role="tab"
                          aria-selected={isActive}
                          onClick={() => setTrendRangeMonths(option.months)}
                          className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            isActive
                              ? 'bg-white dark:bg-[#0b1424] text-[#0f2b5c] dark:text-[#84cc16] shadow-xs'
                              : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                          }`}
                        >
                          {option.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div
                className="h-[156px] w-full"
                aria-label={`Line chart showing ${trendRangeMonths}-month Compliance Readiness Score trend`}
              >
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart
                    data={readinessTrend.points}
                    margin={{ top: 10, right: 14, left: -18, bottom: 0 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      vertical={false}
                      stroke={isDark ? '#1e293b' : '#e2e8f0'}
                    />
                    <XAxis
                      dataKey="month"
                      axisLine={false}
                      tickLine={false}
                      tick={{
                        fill: isDark ? '#94a3b8' : '#64748b',
                        fontSize: 11,
                        fontWeight: 600,
                      }}
                    />
                    <YAxis
                      domain={[20, 100]}
                      ticks={[20, 40, 60, 80, 100]}
                      axisLine={false}
                      tickLine={false}
                      tickFormatter={(val) => `${val}%`}
                      tick={{
                        fill: isDark ? '#94a3b8' : '#64748b',
                        fontSize: 11,
                      }}
                    />
                    <Tooltip content={<ReadinessTrendTooltip />} />
                    <ReferenceLine
                      y={80}
                      stroke={isDark ? '#34d399' : '#059669'}
                      strokeDasharray="4 4"
                      strokeOpacity={0.75}
                    />
                    <Line
                      type="monotone"
                      dataKey="score"
                      stroke={isDark ? '#84cc16' : '#0f2b5c'}
                      strokeWidth={2.5}
                      dot={{
                        r: 3.5,
                        fill: isDark ? '#0b1424' : '#ffffff',
                        stroke: isDark ? '#84cc16' : '#0f2b5c',
                        strokeWidth: 2,
                      }}
                      activeDot={{
                        r: 5.5,
                        fill: isDark ? '#38bdf8' : '#4d7c0f',
                        stroke: isDark ? '#0b1424' : '#ffffff',
                        strokeWidth: 2,
                      }}
                      animationDuration={450}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Peer Benchmark: Industry & Regional Comparison */}
          <div className="p-6 sm:p-8 border-b border-slate-200 dark:border-slate-800">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2 text-xs mb-1">
                  <BarChart3 className="w-4 h-4 text-[#0f2b5c] dark:text-[#84cc16] shrink-0" />
                  <h4 className="text-sm sm:text-base font-extrabold text-[#0b1528] dark:text-white font-display">
                    Industry & Regional Peer Benchmark
                  </h4>
                  <span aria-hidden="true" className="text-slate-400">
                    ·
                  </span>
                  <span className="text-slate-500 dark:text-slate-400 font-medium tabular-nums">
                    {regionProfile.country} ({regionProfile.authorityShort}) ·{' '}
                    {peerBenchmark.industry.name} ·{' '}
                    {peerBenchmark.peerCohortCount.toLocaleString()} MSMEs
                  </span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  Compare your live Compliance Readiness Score against peer businesses operating in the same industry and tax jurisdiction.
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <label
                  htmlFor="compliance-industry-select"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300 whitespace-nowrap"
                >
                  <Building2 className="w-3.5 h-3.5 text-slate-400" />
                  <span>Industry:</span>
                </label>
                <select
                  id="compliance-industry-select"
                  value={selectedIndustryId}
                  onChange={(e) =>
                    handleIndustryChange(e.target.value as ComplianceIndustryId)
                  }
                  aria-label="Select business industry for peer benchmark"
                  className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-slate-50 dark:bg-[#091222] border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#84cc16]/50 cursor-pointer"
                >
                  {INDUSTRY_BENCHMARK_PROFILES.map((profile) => (
                    <option key={profile.id} value={profile.id}>
                      {profile.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Left: Comparative Bar Chart & Summary Figures */}
              <div className="lg:col-span-6 space-y-4">
                <div className="grid grid-cols-3 gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
                  <div>
                    <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                      Your Readiness
                    </div>
                    <div className="text-2xl font-extrabold text-[#0f2b5c] dark:text-[#84cc16] tabular-nums font-display mt-0.5">
                      {readiness.readinessPercent}%
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                      {peerBenchmark.estimatedPercentileLabel}
                    </div>
                  </div>

                  <div className="border-l border-slate-100 dark:border-slate-800 pl-4">
                    <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                      {peerBenchmark.industry.shortName} · {regionProfile.country} Avg
                    </div>
                    <div className="text-2xl font-extrabold text-slate-900 dark:text-white tabular-nums font-display mt-0.5">
                      {peerBenchmark.industryRegionAvg}%
                    </div>
                    <div
                      className={`text-[11px] font-bold tabular-nums ${peerBenchmark.standingToneClass}`}
                    >
                      {peerBenchmark.deltaVsIndustryRegion >= 0 ? '+' : ''}
                      {peerBenchmark.deltaVsIndustryRegion} pts vs peers
                    </div>
                  </div>

                  <div className="border-l border-slate-100 dark:border-slate-800 pl-4">
                    <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                      Peer Standing
                    </div>
                    <div
                      className={`text-sm font-extrabold mt-1 leading-snug ${peerBenchmark.standingToneClass}`}
                    >
                      {peerBenchmark.standingLabel}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums mt-0.5">
                      All {regionProfile.country}: {peerBenchmark.regionalAllAvg}%
                    </div>
                  </div>
                </div>

                <div
                  className="h-[172px] w-full"
                  aria-label="Horizontal bar chart comparing your Compliance Readiness Score to industry and regional peer averages"
                >
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={peerBenchmark.chartData}
                      layout="vertical"
                      margin={{ top: 4, right: 42, left: 6, bottom: 4 }}
                      barSize={18}
                    >
                      <CartesianGrid
                        strokeDasharray="3 3"
                        horizontal={false}
                        stroke={isDark ? '#1e293b' : '#e2e8f0'}
                      />
                      <XAxis
                        type="number"
                        domain={[0, 100]}
                        ticks={[0, 25, 50, 75, 100]}
                        axisLine={false}
                        tickLine={false}
                        tickFormatter={(val) => `${val}%`}
                        tick={{
                          fill: isDark ? '#94a3b8' : '#64748b',
                          fontSize: 11,
                        }}
                      />
                      <YAxis
                        type="category"
                        dataKey="label"
                        width={142}
                        axisLine={false}
                        tickLine={false}
                        tick={{
                          fill: isDark ? '#cbd5e1' : '#334155',
                          fontSize: 11,
                          fontWeight: 600,
                        }}
                      />
                      <Tooltip
                        cursor={{
                          fill: isDark
                            ? 'rgba(148, 163, 184, 0.08)'
                            : 'rgba(15, 43, 92, 0.04)',
                        }}
                        content={<PeerBenchmarkTooltip />}
                      />
                      <Bar dataKey="score" radius={[0, 6, 6, 0]}>
                        {peerBenchmark.chartData.map((entry) => {
                          let fillColor = isDark ? '#334155' : '#cbd5e1';
                          if (entry.kind === 'user') {
                            fillColor = isDark ? '#84cc16' : '#0f2b5c';
                          } else if (entry.kind === 'industryRegion') {
                            fillColor = isDark ? '#38bdf8' : '#3b82f6';
                          } else if (entry.kind === 'topQuartile') {
                            fillColor = isDark ? '#10b981' : '#059669';
                          }
                          return <Cell key={entry.kind} fill={fillColor} />;
                        })}
                        <LabelList
                          dataKey="score"
                          position="right"
                          formatter={(val: unknown) => `${val}%`}
                          style={{
                            fill: isDark ? '#e2e8f0' : '#0f172a',
                            fontSize: 11,
                            fontWeight: 700,
                          }}
                        />
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                  {peerBenchmark.industry.peerInsight}
                </p>
              </div>

              {/* Right: Statutory Category Peer Breakdown */}
              <div className="lg:col-span-6 space-y-3">
                <div className="flex items-center justify-between text-xs pb-2 border-b border-slate-100 dark:border-slate-800">
                  <span className="font-bold text-slate-800 dark:text-slate-200">
                    Category Breakdown vs. Peer Average
                  </span>
                  <span className="text-[11px] text-slate-500 dark:text-slate-400">
                    Click category to filter filings
                  </span>
                </div>

                <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
                  {peerBenchmark.categoryComparisons.map((cat) => {
                    const isAhead = cat.deltaPts >= 0;
                    const isSelectedCat = selectedCategory === cat.category;

                    return (
                      <button
                        key={cat.category}
                        type="button"
                        onClick={() =>
                          setSelectedCategory((prev) =>
                            prev === cat.category ? 'All' : cat.category
                          )
                        }
                        className={`w-full text-left py-3 px-2 rounded-lg transition-colors cursor-pointer ${
                          isSelectedCat
                            ? 'bg-blue-50/70 dark:bg-blue-950/30'
                            : 'hover:bg-slate-50 dark:hover:bg-slate-800/30'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-3 text-xs mb-2">
                          <span className="font-bold text-slate-900 dark:text-white truncate">
                            {cat.category}
                          </span>
                          <div className="flex items-center gap-2 shrink-0 tabular-nums text-[11px]">
                            <span className="font-bold text-[#0f2b5c] dark:text-white">
                              You: {cat.userScore}%
                            </span>
                            <span aria-hidden="true" className="text-slate-400">
                              ·
                            </span>
                            <span className="text-slate-500 dark:text-slate-400">
                              Peers: {cat.peerAvgScore}%
                            </span>
                            <span aria-hidden="true" className="text-slate-400">
                              ·
                            </span>
                            <span
                              className={`font-extrabold ${
                                isAhead
                                  ? 'text-emerald-700 dark:text-[#84cc16]'
                                  : 'text-amber-700 dark:text-amber-400'
                              }`}
                            >
                              {isAhead ? '+' : ''}
                              {cat.deltaPts} pts
                            </span>
                          </div>
                        </div>

                        <div
                          className="relative h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-visible"
                          aria-label={`${cat.category}: ${cat.userScore}% vs ${cat.peerAvgScore}% peer average`}
                        >
                          <div
                            className={`h-full rounded-full transition-all duration-400 ${
                              isAhead
                                ? 'bg-[#0f2b5c] dark:bg-[#84cc16]'
                                : 'bg-amber-500 dark:bg-amber-400'
                            }`}
                            style={{ width: `${cat.userScore}%` }}
                          />
                          <div
                            className="absolute -top-1 w-0.5 h-4 bg-sky-600 dark:bg-sky-400 rounded-full"
                            style={{ left: `calc(${cat.peerAvgScore}% - 1px)` }}
                            title={`Peer Average: ${cat.peerAvgScore}%`}
                          />
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Compliance Streak Indicator & Discipline Badges */}
          <div className="p-6 sm:p-8 border-b border-slate-200 dark:border-slate-800">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-5">
              <div className="flex items-start sm:items-center gap-3.5 min-w-0">
                <div
                  className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 border ${
                    complianceStreak.streakStatus === 'champion'
                      ? 'bg-[#84cc16]/20 border-[#84cc16]/50 text-[#4d7c0f] dark:text-[#84cc16]'
                      : complianceStreak.streakStatus === 'active'
                      ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400'
                      : 'bg-amber-50 dark:bg-amber-950/50 border-amber-200 dark:border-amber-800 text-amber-700 dark:text-amber-400'
                  }`}
                >
                  <Flame className="w-5 h-5" />
                </div>

                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <h4 className="text-sm sm:text-base font-extrabold text-[#0b1528] dark:text-white font-display">
                      Compliance Streak
                    </h4>
                    <span aria-hidden="true" className="text-slate-400">
                      ·
                    </span>
                    <span className="font-extrabold text-[#0f2b5c] dark:text-[#84cc16] tabular-nums">
                      {complianceStreak.streakMonths} consecutive months
                    </span>
                    <span aria-hidden="true" className="text-slate-400">
                      ·
                    </span>
                    <span className="text-slate-500 dark:text-slate-400 font-medium tabular-nums">
                      {complianceStreak.onTimeFilingsCount} on-time filings (
                      {complianceStreak.onTimeRatePercent}% on-time)
                    </span>
                  </div>

                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                    {complianceStreak.earnedCount ===
                    complianceStreak.badges.length
                      ? `All ${complianceStreak.badges.length} bookkeeping discipline badges earned in ${regionProfile.country} — full statutory audit trail verified.`
                      : complianceStreak.nextMilestoneTitle
                      ? `${complianceStreak.earnedCount}/${complianceStreak.badges.length} badges earned · ${
                          complianceStreak.monthsToNextMilestone > 0
                            ? `${complianceStreak.monthsToNextMilestone} mo away from ${complianceStreak.nextMilestoneTitle}`
                            : `Clear ${readiness.pendingCount} pending filing${
                                readiness.pendingCount === 1 ? '' : 's'
                              } to unlock ${complianceStreak.nextMilestoneTitle}`
                        }`
                      : `${complianceStreak.earnedCount}/${complianceStreak.badges.length} badges earned.`}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <div className="flex items-center gap-2 text-xs tabular-nums">
                  <span
                    className={`font-bold ${
                      complianceStreak.streakStatus === 'champion'
                        ? 'text-[#4d7c0f] dark:text-[#84cc16]'
                        : complianceStreak.streakStatus === 'active'
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : 'text-amber-700 dark:text-amber-400'
                    }`}
                  >
                    {complianceStreak.streakStatusLabel}
                  </span>
                  <span aria-hidden="true" className="text-slate-400">
                    ·
                  </span>
                  <span className="font-semibold text-slate-700 dark:text-slate-300">
                    {complianceStreak.earnedCount}/
                    {complianceStreak.badges.length} Badges
                  </span>
                </div>

                {readiness.pendingCount > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedCategory('All');
                      setStatusFilter('pending');
                    }}
                    className="px-3 py-1.5 rounded-lg bg-[#0f2b5c] dark:bg-[#84cc16] text-white dark:text-[#0b1528] text-xs font-bold hover:bg-[#153e85] dark:hover:bg-[#9ae620] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    File {readiness.pendingCount} Due to Extend
                  </button>
                )}
              </div>
            </div>

            {/* 5 Discipline Milestone Badges */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
              {complianceStreak.badges.map((badge) => {
                const isSelected = selectedStreakBadge?.id === badge.id;
                return (
                  <button
                    key={badge.id}
                    type="button"
                    onClick={() => setSelectedStreakBadgeId(badge.id)}
                    aria-pressed={isSelected}
                    className={`text-left p-3.5 rounded-xl border transition-colors cursor-pointer ${
                      badge.earned
                        ? isSelected
                          ? 'bg-[#84cc16]/12 dark:bg-[#84cc16]/12 border-[#4d7c0f] dark:border-[#84cc16]'
                          : 'bg-slate-50/70 dark:bg-[#091222] border-slate-200 dark:border-slate-800 hover:border-[#4d7c0f]/60 dark:hover:border-[#84cc16]/60'
                        : isSelected
                        ? 'bg-slate-100/80 dark:bg-slate-800/70 border-slate-400 dark:border-slate-600'
                        : 'bg-white dark:bg-[#0b1424] border-slate-200/80 dark:border-slate-800/80 opacity-80 hover:opacity-100'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <div
                        className={`w-8 h-8 rounded-lg flex items-center justify-center border ${
                          badge.earned
                            ? 'bg-[#84cc16]/15 border-[#84cc16]/40'
                            : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                        }`}
                      >
                        {badge.earned ? (
                          renderStreakBadgeIcon(badge.icon, true)
                        ) : (
                          <Lock className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500" />
                        )}
                      </div>

                      <span
                        className={`text-[11px] font-bold tabular-nums ${
                          badge.earned
                            ? 'text-[#4d7c0f] dark:text-[#84cc16]'
                            : 'text-slate-400 dark:text-slate-500'
                        }`}
                      >
                        {badge.progressLabel}
                      </span>
                    </div>

                    <div className="text-xs font-bold text-slate-900 dark:text-white leading-snug">
                      {badge.title}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                      Target: {badge.shortThreshold}
                    </div>
                  </button>
                );
              })}
            </div>

            {selectedStreakBadge && (
              <div className="mt-3.5 pt-3 border-t border-slate-100 dark:border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                <div className="text-slate-700 dark:text-slate-300">
                  <span className="font-bold text-slate-900 dark:text-white">
                    {selectedStreakBadge.title}:
                  </span>{' '}
                  {selectedStreakBadge.description}
                </div>
                <div className="text-[11px] font-semibold text-[#0f2b5c] dark:text-[#84cc16] shrink-0">
                  {selectedStreakBadge.benefit}
                </div>
              </div>
            )}
          </div>

          {/* Dashboard Settings: Real-Time Compliance Alerting & Team Permissions */}
          <div
            id="dashboard-settings-panel"
            className="px-6 py-4 bg-slate-50/40 dark:bg-[#091222] border-b border-slate-200 dark:border-slate-800"
          >
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-start sm:items-center gap-3 min-w-0">
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border ${
                    complianceAlertingEnabled
                      ? 'bg-[#84cc16]/15 text-[#4d7c0f] dark:text-[#84cc16] border-[#84cc16]/40'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {complianceAlertingEnabled ? (
                    <BellRing className="w-4 h-4" />
                  ) : (
                    <BellOff className="w-4 h-4" />
                  )}
                </div>

                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                    <span className="text-xs font-bold text-slate-900 dark:text-white">
                      Dashboard Settings
                    </span>
                    <span aria-hidden="true" className="text-slate-400">
                      ·
                    </span>
                    <label
                      htmlFor="compliance-alerting-toggle"
                      className="text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
                    >
                      Real-Time Compliance Alerting
                    </label>
                    <span aria-hidden="true" className="text-slate-400">
                      ·
                    </span>
                    <span
                      className={`text-xs font-semibold tabular-nums ${
                        scopedCriticalAlerts.length > 0
                          ? 'text-amber-700 dark:text-amber-400'
                          : 'text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      {scopedCriticalAlerts.length}{' '}
                      {scopedCriticalAlerts.length === 1
                        ? 'deadline'
                        : 'deadlines'}{' '}
                      within 7 days
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {complianceAlertingEnabled
                      ? `Push-like notification banners active for unfiled tax cutoffs due within 7 days (${
                          alertScope === 'all'
                            ? 'all 7 African jurisdictions'
                            : `${regionProfile.country} only`
                        }).`
                      : 'Enable push-like notification banners whenever a tax filing deadline is within 7 days.'}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                <button
                  id="compliance-alerting-toggle"
                  type="button"
                  role="switch"
                  aria-checked={complianceAlertingEnabled}
                  aria-label="Toggle real-time Compliance Alerting for tax deadlines within 7 days"
                  onClick={toggleComplianceAlerting}
                  className="inline-flex items-center gap-2.5 px-3 py-1.5 rounded-xl bg-white dark:bg-[#0b1424] border border-slate-200 dark:border-slate-700 hover:border-[#0f2b5c] dark:hover:border-[#84cc16] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span
                    className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors duration-200 ${
                      complianceAlertingEnabled
                        ? 'bg-[#4d7c0f] dark:bg-[#84cc16]'
                        : 'bg-slate-300 dark:bg-slate-700'
                    }`}
                  >
                    <span
                      className={`inline-block h-3.5 w-3.5 rounded-full bg-white dark:bg-[#0b1528] shadow-xs transition-transform duration-200 ${
                        complianceAlertingEnabled
                          ? 'translate-x-4.5'
                          : 'translate-x-1'
                      }`}
                    />
                  </span>
                  <span className="text-xs font-bold text-slate-800 dark:text-slate-100">
                    {complianceAlertingEnabled ? 'Alerting On' : 'Alerting Off'}
                  </span>
                </button>

                <button
                  type="button"
                  aria-expanded={teamPermissionsExpanded}
                  onClick={() => setTeamPermissionsExpanded((prev) => !prev)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    teamPermissionsExpanded
                      ? 'bg-[#0f2b5c] dark:bg-[#84cc16] text-white dark:text-[#0b1528] border-[#0f2b5c] dark:border-[#84cc16]'
                      : 'bg-white dark:bg-[#0b1424] border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-slate-300 dark:hover:border-slate-600'
                  }`}
                >
                  <Users className="w-3.5 h-3.5" />
                  <span>
                    Team Permissions ({permissionSummary.editCount} Edit ·{' '}
                    {permissionSummary.viewOnlyCount} View)
                  </span>
                  {teamPermissionsExpanded ? (
                    <ChevronUp className="w-3.5 h-3.5" />
                  ) : (
                    <ChevronDown className="w-3.5 h-3.5" />
                  )}
                </button>

                <button
                  type="button"
                  aria-expanded={settingsExpanded}
                  onClick={() => setSettingsExpanded((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white dark:bg-[#0b1424] border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-slate-300 dark:hover:border-slate-600 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
                  <span>Alert Settings</span>
                  {settingsExpanded ? (
                    <ChevronUp className="w-3.5 h-3.5" />
                  ) : (
                    <ChevronDown className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>
            </div>

            {teamPermissionsExpanded && (
              <div
                id="team-permissions-panel"
                className="mt-4 pt-4 border-t border-slate-200/80 dark:border-slate-800 space-y-3"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-slate-900 dark:text-white">
                      <Users className="w-3.5 h-3.5 text-[#0f2b5c] dark:text-[#84cc16]" />
                      <span>Team Permissions · Compliance Data Access</span>
                      <span aria-hidden="true" className="text-slate-400">
                        ·
                      </span>
                      <span className="font-medium text-slate-500 dark:text-slate-400">
                        Owner Access Control
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      Assign <strong className="text-slate-700 dark:text-slate-200">View Only</strong> (read filings, benchmarks &amp; audit scans) or{' '}
                      <strong className="text-slate-700 dark:text-slate-200">Edit</strong> (update compliance statuses, bulk filings &amp; ledger fixes) per team member. All role updates are logged in the Activity Log.
                    </p>
                  </div>

                  <div className="flex items-center gap-3 shrink-0 text-xs">
                    <a
                      href="#compliance-activity-log"
                      onClick={(event) => {
                        const target = document.getElementById(
                          'compliance-activity-log'
                        );
                        if (!target) return;
                        event.preventDefault();
                        const top =
                          target.getBoundingClientRect().top +
                          window.scrollY -
                          88;
                        window.scrollTo({
                          top: Math.max(0, top),
                          behavior: 'smooth',
                        });
                      }}
                      className="font-bold text-[#0f2b5c] dark:text-[#84cc16] hover:underline whitespace-nowrap"
                    >
                      View in Activity Log
                    </a>
                    <button
                      type="button"
                      onClick={resetTeamPermissions}
                      className="inline-flex items-center gap-1 font-medium text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white whitespace-nowrap cursor-pointer"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>Restore Defaults</span>
                    </button>
                  </div>
                </div>

                <div className="rounded-xl bg-white dark:bg-[#0b1424] border border-slate-200 dark:border-slate-800 divide-y divide-slate-200 dark:divide-slate-800 overflow-hidden">
                  {COMPLIANCE_TEAM_MEMBERS.map((member) => {
                    const currentRole: CompliancePermissionRole =
                      teamPermissions[member.id] ?? member.defaultPermission;
                    const isActingMember = activeTeamMemberId === member.id;

                    return (
                      <div
                        key={member.id}
                        className="px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div
                            className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-extrabold shrink-0 ${member.avatarToneClass}`}
                            aria-hidden="true"
                          >
                            {member.initials}
                          </div>

                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs">
                              <span className="font-bold text-slate-900 dark:text-white">
                                {member.name}
                              </span>
                              <span
                                aria-hidden="true"
                                className="text-slate-400"
                              >
                                ·
                              </span>
                              <span className="text-slate-500 dark:text-slate-400 font-medium">
                                {member.role}
                              </span>
                              {member.isOwner && (
                                <>
                                  <span
                                    aria-hidden="true"
                                    className="text-slate-400"
                                  >
                                    ·
                                  </span>
                                  <span className="text-[11px] font-bold text-[#0f2b5c] dark:text-[#84cc16]">
                                    Owner
                                  </span>
                                </>
                              )}
                              {isActingMember && (
                                <>
                                  <span
                                    aria-hidden="true"
                                    className="text-slate-400"
                                  >
                                    ·
                                  </span>
                                  <span className="text-[11px] font-bold text-emerald-700 dark:text-emerald-400">
                                    Active Session
                                  </span>
                                </>
                              )}
                            </div>
                            <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                              {currentRole === 'edit'
                                ? 'Can update statutory statuses, run bulk filings, and apply ledger audit corrections.'
                                : 'Read-only access to filings, readiness scores, peer benchmarks, and audit reports.'}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                          {!isActingMember && (
                            <button
                              type="button"
                              onClick={() => setActiveTeamMemberId(member.id)}
                              className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 hover:text-[#0f2b5c] dark:hover:text-[#84cc16] hover:underline whitespace-nowrap cursor-pointer"
                            >
                              Act as {member.name.split(' ')[0]}
                            </button>
                          )}

                          <div
                            className="inline-flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800/80"
                            role="group"
                            aria-label={`Assign compliance permission for ${member.name}`}
                          >
                            <button
                              type="button"
                              aria-pressed={currentRole === 'view_only'}
                              onClick={() =>
                                updateTeamMemberPermission(
                                  member.id,
                                  'view_only'
                                )
                              }
                              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-bold transition-colors whitespace-nowrap cursor-pointer ${
                                currentRole === 'view_only'
                                  ? 'bg-white dark:bg-[#0b1424] text-amber-700 dark:text-amber-400 shadow-xs'
                                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                              }`}
                            >
                              <Eye className="w-3 h-3" />
                              <span>View Only</span>
                            </button>
                            <button
                              type="button"
                              aria-pressed={currentRole === 'edit'}
                              onClick={() =>
                                updateTeamMemberPermission(member.id, 'edit')
                              }
                              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-bold transition-colors whitespace-nowrap cursor-pointer ${
                                currentRole === 'edit'
                                  ? 'bg-white dark:bg-[#0b1424] text-[#0f2b5c] dark:text-[#84cc16] shadow-xs'
                                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                              }`}
                            >
                              <Pencil className="w-3 h-3" />
                              <span>Edit</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {settingsExpanded && (
              <div className="mt-4 pt-4 border-t border-slate-200/80 dark:border-slate-800 grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
                <div className="lg:col-span-6 space-y-1.5">
                  <div className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                    Monitoring Scope
                  </div>
                  <div
                    className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800/80"
                    role="group"
                    aria-label="Compliance alerting region scope"
                  >
                    <button
                      type="button"
                      onClick={() => setAlertScope('all')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                        alertScope === 'all'
                          ? 'bg-white dark:bg-[#0b1424] text-[#0f2b5c] dark:text-[#84cc16] shadow-xs'
                          : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      All 7 Jurisdictions ({allCriticalAlerts.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setAlertScope('selected')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                        alertScope === 'selected'
                          ? 'bg-white dark:bg-[#0b1424] text-[#0f2b5c] dark:text-[#84cc16] shadow-xs'
                          : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      {regionProfile.country} Only
                    </button>
                  </div>
                </div>

                <div className="lg:col-span-6 flex flex-wrap items-center justify-start lg:justify-end gap-3 text-xs">
                  <span className="text-slate-500 dark:text-slate-400 tabular-nums">
                    7-day window · Last checked {lastCheckedTime}
                  </span>

                  {dismissedAlertKeys.length > 0 && (
                    <button
                      type="button"
                      onClick={restoreDismissedAlerts}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:underline cursor-pointer whitespace-nowrap"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>
                        Restore Dismissed ({dismissedAlertKeys.length})
                      </span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={triggerPreviewAlert}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#0f2b5c] dark:bg-[#84cc16] hover:bg-[#153e85] dark:hover:bg-[#9ae620] text-white dark:text-[#0b1528] text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <BellRing className="w-3.5 h-3.5" />
                    <span>Preview 7-Day Banner</span>
                  </button>
                </div>
              </div>
            )}

            {complianceAlertingEnabled && scopedCriticalAlerts.length > 0 && (
              <div className="mt-3 pt-3 border-t border-amber-200/70 dark:border-amber-900/50 flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2 text-amber-800 dark:text-amber-300 font-semibold">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>
                    Imminent 7-day filings:{' '}
                    {scopedCriticalAlerts
                      .slice(0, 3)
                      .map(
                        (a) =>
                          `${a.regionProfile.country} ${a.deadline.category} (${
                            a.deadline.daysRemaining === 0
                              ? 'today'
                              : `${a.deadline.daysRemaining}d`
                          })`
                      )
                      .join(' · ')}
                  </span>
                </div>

                {scopedCriticalAlerts[0] && (
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedTaxRegion(
                        scopedCriticalAlerts[0].regionProfile.code
                      );
                      setSelectedCategory('All');
                      setStatusFilter('pending');
                    }}
                    className="font-bold text-[#0f2b5c] dark:text-[#84cc16] hover:underline whitespace-nowrap cursor-pointer"
                  >
                    Filter Action Required
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Filter Toolbar */}
          <div
            id="compliance-obligations-toolbar"
            className="px-6 py-4 bg-slate-50/70 dark:bg-[#08101f] border-b border-slate-200 dark:border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
          >
            {/* Category Tabs */}
            <div
              className="flex flex-wrap items-center gap-1.5"
              role="tablist"
              aria-label="Filter compliance obligations by category"
            >
              {CATEGORY_TABS.map((category) => {
                const isSelected = selectedCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setSelectedCategory(category)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[#0f2b5c] dark:bg-blue-600 text-white shadow-xs'
                        : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800'
                    }`}
                  >
                    {category === 'All' ? 'All Requirements' : category}
                  </button>
                );
              })}
            </div>

            {/* Search & Status Filter */}
            <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5">
              <div className="relative flex-1 sm:w-64">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search tax form or statute..."
                  aria-label="Search regulatory obligations"
                  className="w-full pl-8 pr-8 py-1.5 text-xs rounded-lg bg-white dark:bg-[#0b1424] border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#84cc16]/50"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear search query"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <select
                value={statusFilter}
                onChange={(e) =>
                  setStatusFilter(e.target.value as 'all' | ComplianceStatus)
                }
                aria-label="Filter obligations by status"
                className="px-3 py-1.5 text-xs font-medium rounded-lg bg-white dark:bg-[#0b1424] border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-[#84cc16]/50 cursor-pointer"
              >
                <option value="all">All Statuses</option>
                {STATUS_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Obligations Table / List */}
          {filteredObligations.length === 0 ? (
            <div className="p-10 text-center space-y-3">
              <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                No regulatory requirements match your current filters.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('All');
                  setStatusFilter('all');
                  setSearchQuery('');
                }}
                className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-bold text-slate-800 dark:text-slate-100 cursor-pointer"
              >
                Clear Filters
              </button>
            </div>
          ) : (
            <div className="divide-y divide-slate-200 dark:divide-slate-800">
              {/* Read-Only Role Guard Banner */}
              {!canEditCompliance && (
                <div className="px-6 py-2.5 bg-amber-50/70 dark:bg-amber-950/20 flex flex-wrap items-center justify-between gap-2 text-xs text-amber-800 dark:text-amber-300">
                  <div className="flex items-center gap-2 font-medium">
                    <Lock className="w-3.5 h-3.5 shrink-0" />
                    <span>
                      Viewing as <strong className="font-bold">{activeTeamMember.name}</strong> ({activeTeamMember.role} ·{' '}
                      <strong className="font-bold">View Only</strong>) — status updates are disabled.
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleOpenTeamPermissions}
                    className="font-bold text-[#0f2b5c] dark:text-[#84cc16] hover:underline whitespace-nowrap cursor-pointer"
                  >
                    Manage Team Permissions
                  </button>
                </div>
              )}

              {/* Desktop Column Headings */}
              <div className="hidden lg:grid lg:grid-cols-12 gap-4 px-6 py-3 text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 bg-slate-50/40 dark:bg-[#091222]">
                <div className="col-span-5">Statutory Obligation & Authority</div>
                <div className="col-span-2">Deadline & Cadence</div>
                <div className="col-span-2">Non-Compliance Risk</div>
                <div className="col-span-3 text-right">Status & Guidance</div>
              </div>

              {filteredObligations.map((item) => {
                const currentStatus =
                  statusOverrides[item.id] ?? item.defaultStatus;

                return (
                  <div
                    key={item.id}
                    className="px-6 py-4 grid grid-cols-1 lg:grid-cols-12 gap-4 items-start lg:items-center hover:bg-slate-50/70 dark:hover:bg-slate-800/30 transition-colors"
                  >
                    {/* Col 1: Title & Authority Metadata */}
                    <div className="lg:col-span-5 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mb-1">
                        <span className="font-semibold text-[#0f2b5c] dark:text-[#38bdf8]">
                          {item.category}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{item.authority}</span>
                        <span aria-hidden="true">·</span>
                        <span>{item.portal}</span>
                      </div>

                      <div className="text-sm font-bold text-slate-900 dark:text-white">
                        {item.title}
                      </div>

                      <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                        {item.statuteRef}
                      </div>
                    </div>

                    {/* Col 2: Deadline & Days Left */}
                    <div className="lg:col-span-2 text-xs">
                      <div className="font-semibold text-slate-800 dark:text-slate-200 tabular-nums">
                        {item.dueDateLabel}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                        {item.daysRemaining !== null
                          ? item.daysRemaining === 0
                            ? 'Due today'
                            : `Due in ${item.daysRemaining}d · ${item.cadenceLabel}`
                          : item.cadenceLabel}
                      </div>
                    </div>

                    {/* Col 3: Penalty Exposure */}
                    <div className="lg:col-span-2 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                      {item.penaltySummary}
                    </div>

                    {/* Col 4: Status Selector & Tax AI Link */}
                    <div className="lg:col-span-3 flex flex-col sm:flex-row lg:flex-col items-start sm:items-center lg:items-end justify-end gap-2">
                      <div className="flex items-center gap-2 flex-wrap justify-end">
                        {renderStatusIndicator(currentStatus)}
                        <select
                          value={currentStatus}
                          disabled={!canEditCompliance}
                          onChange={(e) =>
                            handleStatusChange(
                              item.id,
                              e.target.value as ComplianceStatus
                            )
                          }
                          title={
                            canEditCompliance
                              ? `Update compliance status for ${item.title}`
                              : `Locked: ${activeTeamMember.name} has View Only access`
                          }
                          aria-label={`Update compliance status for ${item.title}`}
                          className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#84cc16]/50 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {STATUS_OPTIONS.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.shortLabel}
                            </option>
                          ))}
                        </select>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          openAssistantWithTaxTopic(
                            selectedTaxRegion,
                            item.assistantQuestion,
                            'ai'
                          )
                        }
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#0f2b5c] dark:text-[#84cc16] hover:underline cursor-pointer whitespace-nowrap"
                      >
                        <Bot className="w-3 h-3" />
                        <span>Verify rules with Tax AI</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Team Compliance Activity Log */}
        <ComplianceActivityLog
          regionProfile={regionProfile}
          onOpenTeamPermissions={handleOpenTeamPermissions}
          onLocateObligation={(title) => {
            setSelectedCategory('All');
            setStatusFilter('all');
            setSearchQuery(title);
            const target = document.getElementById(
              'compliance-obligations-toolbar'
            );
            if (target) {
              const top =
                target.getBoundingClientRect().top + window.scrollY - 88;
              window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
            }
          }}
        />

        {/* AI-Powered Tax Audit Assistant */}
        <TaxAuditAssistant regionProfile={regionProfile} />
      </div>
    </section>
  );
};
