import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  Eye,
  Filter,
  History,
  Lock,
  MinusCircle,
  Pencil,
  RotateCcw,
  Search,
  AlertCircle,
  ShieldCheck,
  UserCheck,
  X,
} from 'lucide-react';
import {
  COMPLIANCE_TEAM_MEMBERS,
  ComplianceActivityActionType,
  ComplianceActivityDateRange,
  ComplianceActivityEntry,
  formatActivityTimestamp,
  getComplianceActionTypeLabel,
  getCompliancePermissionLabel,
  getComplianceStatusLabel,
  getTeamMemberById,
} from '../data/complianceActivityLog';
import { REGIONAL_TAX_PROFILES, TaxRegionProfile } from '../data/regionalTaxLaws';
import { useComplianceAlerts } from '../context/ComplianceAlertContext';
import { useTaxRegion } from '../context/TaxRegionContext';

interface ComplianceActivityLogProps {
  regionProfile: TaxRegionProfile;
  onLocateObligation?: (title: string) => void;
  onOpenTeamPermissions?: () => void;
}

const ACTION_TYPE_OPTIONS: Array<{
  value: 'all' | ComplianceActivityActionType;
  label: string;
}> = [
  { value: 'all', label: 'All Actions' },
  { value: 'status_change', label: 'Status Updates' },
  { value: 'batch_filed', label: 'Batch Filings' },
  { value: 'batch_reset', label: 'Schedule Resets' },
  { value: 'permission_change', label: 'Team Permissions' },
];

const CATEGORY_FILTER_OPTIONS: Array<{
  value: 'all' | ComplianceActivityEntry['category'];
  label: string;
}> = [
  { value: 'all', label: 'All Categories' },
  { value: 'VAT & e-Invoicing', label: 'VAT & e-Invoicing' },
  { value: 'Annual Returns & CIT', label: 'Annual Returns & CIT' },
  { value: 'Payroll & WHT', label: 'Payroll & WHT' },
  { value: 'Legal & Registration', label: 'Legal & Registration' },
  { value: 'Batch Action', label: 'Batch Actions' },
  { value: 'Team Permissions', label: 'Team Permissions' },
];

const DATE_RANGE_OPTIONS: Array<{
  value: ComplianceActivityDateRange;
  label: string;
}> = [
  { value: 'all', label: 'All Dates' },
  { value: '24h', label: 'Last 24 Hours' },
  { value: '7d', label: 'Last 7 Days' },
  { value: '30d', label: 'Last 30 Days' },
  { value: 'custom', label: 'Custom Range' },
];

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function renderHighlightedText(text: string, terms: string[]): React.ReactNode {
  if (terms.length === 0) return text;
  const sortedTerms = [...terms]
    .filter(Boolean)
    .sort((a, b) => b.length - a.length);
  const pattern = sortedTerms.map(escapeRegExp).join('|');
  if (!pattern) return text;
  const regex = new RegExp(`(${pattern})`, 'gi');
  const parts = text.split(regex);
  return parts.map((part, idx) => {
    const isMatch = sortedTerms.some(
      (term) => part.toLowerCase() === term.toLowerCase()
    );
    if (!isMatch) return <React.Fragment key={idx}>{part}</React.Fragment>;
    return (
      <mark
        key={idx}
        className="bg-amber-200/75 dark:bg-[#84cc16]/25 text-inherit rounded-xs px-0.5"
      >
        {part}
      </mark>
    );
  });
}

export const ComplianceActivityLog: React.FC<ComplianceActivityLogProps> = ({
  regionProfile,
  onLocateObligation,
  onOpenTeamPermissions,
}) => {
  const { selectedTaxRegion, setSelectedTaxRegion } = useTaxRegion();
  const {
    activityLog,
    activeTeamMemberId,
    setActiveTeamMemberId,
    teamPermissions,
    activeTeamMemberPermission,
    canEditCompliance,
    resetActivityLog,
    lastEvaluatedAt,
  } = useComplianceAlerts();

  const activeMember = getTeamMemberById(activeTeamMemberId);

  const [scope, setScope] = useState<'all' | 'region'>('all');
  const [actorFilter, setActorFilter] = useState<string>('all');
  const [actionTypeFilter, setActionTypeFilter] = useState<
    'all' | ComplianceActivityActionType
  >('all');
  const [categoryFilter, setCategoryFilter] = useState<
    'all' | ComplianceActivityEntry['category']
  >('all');
  const [dateRangeFilter, setDateRangeFilter] =
    useState<ComplianceActivityDateRange>('all');
  const [customStartDate, setCustomStartDate] = useState('');
  const [customEndDate, setCustomEndDate] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [showAllEntries, setShowAllEntries] = useState(false);

  const nowMs = lastEvaluatedAt.getTime();

  const searchTerms = useMemo(
    () =>
      searchQuery
        .trim()
        .toLowerCase()
        .split(/\s+/)
        .filter(Boolean),
    [searchQuery]
  );

  const hasActiveFilters =
    scope !== 'all' ||
    actorFilter !== 'all' ||
    actionTypeFilter !== 'all' ||
    categoryFilter !== 'all' ||
    dateRangeFilter !== 'all' ||
    searchTerms.length > 0;

  const handleClearAllFilters = () => {
    setScope('all');
    setActorFilter('all');
    setActionTypeFilter('all');
    setCategoryFilter('all');
    setDateRangeFilter('all');
    setCustomStartDate('');
    setCustomEndDate('');
    setSearchQuery('');
  };

  const filteredEntries = useMemo(() => {
    const startMs = customStartDate
      ? new Date(`${customStartDate}T00:00:00`).getTime()
      : null;
    const endMs = customEndDate
      ? new Date(`${customEndDate}T23:59:59.999`).getTime()
      : null;

    return activityLog.filter((entry) => {
      if (scope === 'region' && entry.region !== selectedTaxRegion) {
        return false;
      }
      if (actorFilter !== 'all' && entry.actorId !== actorFilter) {
        return false;
      }
      if (
        actionTypeFilter !== 'all' &&
        entry.actionType !== actionTypeFilter
      ) {
        return false;
      }
      if (categoryFilter !== 'all' && entry.category !== categoryFilter) {
        return false;
      }

      if (dateRangeFilter !== 'all') {
        const entryMs = new Date(entry.timestampISO).getTime();
        if (Number.isNaN(entryMs)) return false;

        if (dateRangeFilter === '24h') {
          if (nowMs - entryMs > 24 * 60 * 60 * 1000) return false;
        } else if (dateRangeFilter === '7d') {
          if (nowMs - entryMs > 7 * 24 * 60 * 60 * 1000) return false;
        } else if (dateRangeFilter === '30d') {
          if (nowMs - entryMs > 30 * 24 * 60 * 60 * 1000) return false;
        } else if (dateRangeFilter === 'custom') {
          if (startMs !== null && !Number.isNaN(startMs) && entryMs < startMs) {
            return false;
          }
          if (endMs !== null && !Number.isNaN(endMs) && entryMs > endMs) {
            return false;
          }
        }
      }

      if (searchTerms.length === 0) return true;

      const entryRegion = REGIONAL_TAX_PROFILES.find(
        (p) => p.code === entry.region
      );
      const searchableBlob = [
        entry.obligationTitle,
        entry.obligationId,
        entry.actorName,
        entry.actorRole,
        entry.note,
        entry.category,
        entry.region,
        entryRegion?.country ?? '',
        entryRegion?.authorityShort ?? '',
        entry.targetMemberName ?? '',
        getComplianceActionTypeLabel(entry.actionType),
        getComplianceStatusLabel(entry.newStatus),
        entry.previousStatus
          ? getComplianceStatusLabel(entry.previousStatus)
          : '',
      ]
        .join(' ')
        .toLowerCase();

      return searchTerms.every((term) => searchableBlob.includes(term));
    });
  }, [
    activityLog,
    scope,
    selectedTaxRegion,
    actorFilter,
    actionTypeFilter,
    categoryFilter,
    dateRangeFilter,
    customStartDate,
    customEndDate,
    nowMs,
    searchTerms,
  ]);

  const visibleEntries = showAllEntries
    ? filteredEntries
    : filteredEntries.slice(0, 6);

  const renderStatusPillText = (
    status: ComplianceActivityEntry['newStatus']
  ) => {
    const label = getComplianceStatusLabel(status);
    switch (status) {
      case 'filed':
        return (
          <span className="inline-flex items-center gap-1 font-bold text-emerald-700 dark:text-[#84cc16]">
            <CheckCircle2 className="w-3 h-3 shrink-0" />
            <span>{label}</span>
          </span>
        );
      case 'in_review':
        return (
          <span className="inline-flex items-center gap-1 font-bold text-amber-700 dark:text-amber-400">
            <Clock className="w-3 h-3 shrink-0" />
            <span>{label}</span>
          </span>
        );
      case 'pending':
        return (
          <span className="inline-flex items-center gap-1 font-bold text-red-700 dark:text-red-400">
            <AlertCircle className="w-3 h-3 shrink-0" />
            <span>{label}</span>
          </span>
        );
      case 'exempt':
        return (
          <span className="inline-flex items-center gap-1 font-semibold text-slate-500 dark:text-slate-400">
            <MinusCircle className="w-3 h-3 shrink-0" />
            <span>{label}</span>
          </span>
        );
      case 'baseline':
        return (
          <span className="inline-flex items-center gap-1 font-semibold text-slate-600 dark:text-slate-300">
            <RotateCcw className="w-3 h-3 shrink-0" />
            <span>{label}</span>
          </span>
        );
    }
  };

  return (
    <div
      id="compliance-activity-log"
      className="mt-8 rounded-2xl bg-white dark:bg-[#0b1424] border border-slate-200 dark:border-slate-800 overflow-hidden"
    >
      {/* Header */}
      <div className="p-6 sm:p-8 border-b border-slate-200 dark:border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2 text-xs mb-1.5">
            <History className="w-4 h-4 text-[#0866FF] dark:text-[#84cc16] shrink-0" />
            <h3 className="text-base sm:text-lg font-extrabold text-[#0b1528] dark:text-white font-display">
              Team Activity Log
            </h3>
            <span aria-hidden="true" className="text-slate-400">
              ·
            </span>
            <span className="text-slate-500 dark:text-slate-400 font-medium tabular-nums">
              {filteredEntries.length} of {activityLog.length}{' '}
              {activityLog.length === 1 ? 'recorded entry' : 'recorded entries'}{' '}
              · Multi-User Audit Trail
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            Filter compliance status changes, batch filings, permission updates, and financial entries by team member, action type, date range, or keyword.
          </p>
        </div>

        {/* Active Team Member Switcher */}
        <div className="flex flex-wrap items-center gap-2.5 w-full lg:w-auto min-w-0">
          <label
            htmlFor="compliance-active-actor-select"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300 whitespace-nowrap"
          >
            <UserCheck className="w-3.5 h-3.5 text-[#0866FF] dark:text-[#84cc16]" />
            <span>Acting As:</span>
          </label>
          <select
            id="compliance-active-actor-select"
            value={activeTeamMemberId}
            onChange={(e) => setActiveTeamMemberId(e.target.value)}
            aria-label="Select active team member recording compliance updates"
            className="w-full sm:w-auto max-w-full min-w-0 px-3 py-1.5 text-xs font-semibold rounded-lg bg-slate-50 dark:bg-[#091222] border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#84cc16]/50 cursor-pointer"
          >
            {COMPLIANCE_TEAM_MEMBERS.map((member) => {
              const rolePerm =
                teamPermissions[member.id] ?? member.defaultPermission;
              return (
                <option key={member.id} value={member.id}>
                  {member.name} ({member.role} ·{' '}
                  {getCompliancePermissionLabel(rolePerm)})
                </option>
              );
            })}
          </select>

          <span
            className={`inline-flex items-center gap-1 text-xs font-bold whitespace-nowrap ${
              canEditCompliance
                ? 'text-emerald-700 dark:text-[#84cc16]'
                : 'text-amber-700 dark:text-amber-400'
            }`}
          >
            {canEditCompliance ? (
              <Pencil className="w-3 h-3" />
            ) : (
              <Eye className="w-3 h-3" />
            )}
            <span>
              {getCompliancePermissionLabel(activeTeamMemberPermission)}
            </span>
          </span>

          {onOpenTeamPermissions && (
            <button
              type="button"
              onClick={onOpenTeamPermissions}
              className="text-xs font-semibold text-[#0866FF] dark:text-[#84cc16] hover:underline whitespace-nowrap cursor-pointer"
            >
              Manage Permissions
            </button>
          )}
        </div>
      </div>

      {!canEditCompliance && (
        <div className="px-6 py-2.5 bg-amber-50/70 dark:bg-amber-950/20 border-b border-amber-200/80 dark:border-amber-900/50 flex flex-wrap items-center justify-between gap-2 text-xs text-amber-800 dark:text-amber-300">
          <div className="flex items-center gap-2 font-medium">
            <Lock className="w-3.5 h-3.5 shrink-0" />
            <span>
              <strong className="font-bold">{activeMember.name}</strong> has{' '}
              <strong className="font-bold">View Only</strong> compliance access — obligation status edits and bulk filings are restricted.
            </span>
          </div>
          {onOpenTeamPermissions && (
            <button
              type="button"
              onClick={onOpenTeamPermissions}
              className="font-bold text-[#0866FF] dark:text-[#84cc16] hover:underline whitespace-nowrap cursor-pointer"
            >
              Update in Team Permissions
            </button>
          )}
        </div>
      )}

      {/* Enhanced Search & Multi-Filter Toolbar */}
      <div className="px-6 py-4 bg-slate-50/70 dark:bg-[#08101f] border-b border-slate-200 dark:border-slate-800 space-y-3">
        {/* Primary Row: Search Bar + Team Member + Action Type + Date Range */}
        <div className="flex flex-col xl:flex-row xl:items-center gap-2.5">
          <div className="relative flex-1 min-w-[240px]">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search financial entries, VAT/WHT amounts, authority (FIRS, KRA), or member..."
              aria-label="Search compliance activity log financial entries"
              className="w-full pl-8 pr-8 py-2 text-xs rounded-lg bg-white dark:bg-[#0b1424] border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#84cc16]/50"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear activity log search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={actorFilter}
              onChange={(e) => setActorFilter(e.target.value)}
              aria-label="Filter activity log by team member"
              className="px-3 py-2 text-xs font-medium rounded-lg bg-white dark:bg-[#0b1424] border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-[#84cc16]/50 cursor-pointer"
            >
              <option value="all">All Team Members</option>
              {COMPLIANCE_TEAM_MEMBERS.map((member) => (
                <option key={member.id} value={member.id}>
                  {member.name}
                </option>
              ))}
            </select>

            <select
              value={actionTypeFilter}
              onChange={(e) =>
                setActionTypeFilter(
                  e.target.value as 'all' | ComplianceActivityActionType
                )
              }
              aria-label="Filter activity log by action type"
              className="px-3 py-2 text-xs font-medium rounded-lg bg-white dark:bg-[#0b1424] border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-[#84cc16]/50 cursor-pointer"
            >
              {ACTION_TYPE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>

            <div className="relative inline-flex items-center">
              <Calendar className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 pointer-events-none" />
              <select
                value={dateRangeFilter}
                onChange={(e) =>
                  setDateRangeFilter(
                    e.target.value as ComplianceActivityDateRange
                  )
                }
                aria-label="Filter activity log by date range"
                className="pl-8 pr-3 py-2 text-xs font-medium rounded-lg bg-white dark:bg-[#0b1424] border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-[#84cc16]/50 cursor-pointer"
              >
                {DATE_RANGE_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Custom Date Range Pickers */}
        {dateRangeFilter === 'custom' && (
          <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-slate-200/70 dark:border-slate-800 text-xs">
            <span className="inline-flex items-center gap-1.5 font-semibold text-slate-600 dark:text-slate-300">
              <Filter className="w-3.5 h-3.5 text-[#0866FF] dark:text-[#84cc16]" />
              <span>Custom Window:</span>
            </span>
            <label className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
              <span>From</span>
              <input
                type="date"
                value={customStartDate}
                max={customEndDate || undefined}
                onChange={(e) => setCustomStartDate(e.target.value)}
                aria-label="Activity log filter start date"
                className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#0b1424] border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 tabular-nums focus:outline-none focus:ring-2 focus:ring-[#84cc16]/50"
              />
            </label>
            <label className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
              <span>To</span>
              <input
                type="date"
                value={customEndDate}
                min={customStartDate || undefined}
                onChange={(e) => setCustomEndDate(e.target.value)}
                aria-label="Activity log filter end date"
                className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#0b1424] border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 tabular-nums focus:outline-none focus:ring-2 focus:ring-[#84cc16]/50"
              />
            </label>
          </div>
        )}

        {/* Secondary Row: Jurisdiction Scope + Compliance Category + Clear / Reset */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap items-center gap-2">
            <div
              className="inline-flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800/80"
              role="tablist"
              aria-label="Filter activity log by jurisdiction scope"
            >
              <button
                type="button"
                role="tab"
                aria-selected={scope === 'all'}
                onClick={() => setScope('all')}
                className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  scope === 'all'
                    ? 'bg-white dark:bg-[#0b1424] text-[#0866FF] dark:text-[#84cc16] shadow-xs'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                All Jurisdictions
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={scope === 'region'}
                onClick={() => setScope('region')}
                className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  scope === 'region'
                    ? 'bg-white dark:bg-[#0b1424] text-[#0866FF] dark:text-[#84cc16] shadow-xs'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {regionProfile.country} Only
              </button>
            </div>

            <select
              value={categoryFilter}
              onChange={(e) =>
                setCategoryFilter(
                  e.target.value as 'all' | ComplianceActivityEntry['category']
                )
              }
              aria-label="Filter activity log by compliance category"
              className="px-3 py-1.5 text-xs font-medium rounded-lg bg-white dark:bg-[#0b1424] border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-[#84cc16]/50 cursor-pointer"
            >
              {CATEGORY_FILTER_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleClearAllFilters}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-[#0866FF] dark:text-[#84cc16] hover:bg-slate-200/60 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <X className="w-3 h-3" />
                <span>Clear Filters</span>
              </button>
            )}

            <button
              type="button"
              onClick={resetActivityLog}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset Log</span>
            </button>
          </div>
        </div>
      </div>

      {/* Activity Feed */}
      {visibleEntries.length === 0 ? (
        <div className="p-10 text-center space-y-3">
          <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
            No financial or compliance activity matches your current filters.
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Try clearing your search term, expanding the date range, or switching back to all team members and action types.
          </p>
          <button
            type="button"
            onClick={handleClearAllFilters}
            className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-bold text-slate-800 dark:text-slate-100 cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="divide-y divide-slate-200 dark:divide-slate-800">
          {visibleEntries.map((entry) => {
            const member = getTeamMemberById(entry.actorId);
            const currentActorPerm =
              teamPermissions[entry.actorId] ?? member.defaultPermission;
            const entryRegionProfile = REGIONAL_TAX_PROFILES.find(
              (p) => p.code === entry.region
            );

            return (
              <div
                key={entry.id}
                className="px-6 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-slate-50/70 dark:hover:bg-slate-800/30 transition-colors"
              >
                <div className="flex items-start gap-3.5 min-w-0">
                  <div
                    className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-extrabold shrink-0 ${member.avatarToneClass}`}
                    aria-hidden="true"
                  >
                    {entry.actorInitials}
                  </div>

                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs">
                      <span className="font-bold text-slate-900 dark:text-white">
                        {entry.actorName}
                      </span>
                      <span aria-hidden="true" className="text-slate-400">
                        ·
                      </span>
                      <span className="text-slate-500 dark:text-slate-400 font-medium">
                        {entry.actorRole}
                      </span>
                      <span aria-hidden="true" className="text-slate-400">
                        ·
                      </span>
                      <span
                        className={`font-semibold ${
                          currentActorPerm === 'edit'
                            ? 'text-emerald-700 dark:text-[#84cc16]'
                            : 'text-amber-700 dark:text-amber-400'
                        }`}
                      >
                        Role: {getCompliancePermissionLabel(currentActorPerm)}
                      </span>
                      <span aria-hidden="true" className="text-slate-400">
                        ·
                      </span>
                      <span className="text-slate-500 dark:text-slate-400">
                        {entryRegionProfile
                          ? `${entryRegionProfile.flag} ${entryRegionProfile.country} (${entryRegionProfile.authorityShort})`
                          : entry.region}
                      </span>
                      <span aria-hidden="true" className="text-slate-400">
                        ·
                      </span>
                      <span className="text-[#0866FF] dark:text-[#38bdf8] font-semibold">
                        {entry.category}
                      </span>
                      <span aria-hidden="true" className="text-slate-400">
                        ·
                      </span>
                      <span className="text-slate-500 dark:text-slate-400 font-medium">
                        {getComplianceActionTypeLabel(entry.actionType)}
                      </span>
                    </div>

                    <div className="text-sm font-bold text-slate-900 dark:text-white leading-snug">
                      {renderHighlightedText(
                        entry.obligationTitle,
                        searchTerms
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-600 dark:text-slate-300">
                      {entry.actionType === 'permission_change' ? (
                        <>
                          {entry.previousPermission && entry.newPermission ? (
                            <>
                              <span className="text-slate-500 dark:text-slate-400">
                                {getCompliancePermissionLabel(
                                  entry.previousPermission
                                )}
                              </span>
                              <ArrowRight
                                className="w-3 h-3 text-slate-400 shrink-0"
                                aria-hidden="true"
                              />
                              <span
                                className={`inline-flex items-center gap-1 font-bold ${
                                  entry.newPermission === 'edit'
                                    ? 'text-emerald-700 dark:text-[#84cc16]'
                                    : 'text-amber-700 dark:text-amber-400'
                                }`}
                              >
                                {entry.newPermission === 'edit' ? (
                                  <ShieldCheck className="w-3 h-3 shrink-0" />
                                ) : (
                                  <Eye className="w-3 h-3 shrink-0" />
                                )}
                                <span>
                                  {getCompliancePermissionLabel(
                                    entry.newPermission
                                  )}
                                </span>
                              </span>
                            </>
                          ) : (
                            <span className="inline-flex items-center gap-1 font-bold text-[#0866FF] dark:text-[#84cc16]">
                              <ShieldCheck className="w-3 h-3 shrink-0" />
                              <span>Default Roles Restored</span>
                            </span>
                          )}
                          <span aria-hidden="true" className="text-slate-400">
                            ·
                          </span>
                          <span className="text-slate-500 dark:text-slate-400">
                            {renderHighlightedText(entry.note, searchTerms)}
                          </span>
                        </>
                      ) : (
                        <>
                          {entry.previousStatus && (
                            <>
                              <span className="text-slate-500 dark:text-slate-400">
                                {getComplianceStatusLabel(entry.previousStatus)}
                              </span>
                              <ArrowRight
                                className="w-3 h-3 text-slate-400 shrink-0"
                                aria-hidden="true"
                              />
                            </>
                          )}
                          {renderStatusPillText(entry.newStatus)}
                          <span aria-hidden="true" className="text-slate-400">
                            ·
                          </span>
                          <span className="text-slate-500 dark:text-slate-400">
                            {renderHighlightedText(entry.note, searchTerms)}
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between md:flex-col md:items-end gap-1.5 shrink-0 pl-12 md:pl-0">
                  <span className="text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums whitespace-nowrap">
                    {formatActivityTimestamp(entry.timestampISO, nowMs)}
                  </span>

                  {entry.actionType === 'status_change' &&
                    onLocateObligation && (
                      <button
                        type="button"
                        onClick={() => {
                          if (entry.region !== selectedTaxRegion) {
                            setSelectedTaxRegion(entry.region);
                          }
                          onLocateObligation(entry.obligationTitle);
                        }}
                        className="text-[11px] font-semibold text-[#0866FF] dark:text-[#84cc16] hover:underline whitespace-nowrap cursor-pointer"
                      >
                        View in Filings Table
                      </button>
                    )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {filteredEntries.length > 6 && (
        <div className="px-6 py-3 bg-slate-50/50 dark:bg-[#091222] border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs">
          <span className="text-slate-500 dark:text-slate-400 tabular-nums">
            Showing {visibleEntries.length} of {filteredEntries.length} entries
          </span>
          <button
            type="button"
            onClick={() => setShowAllEntries((prev) => !prev)}
            className="font-bold text-[#0866FF] dark:text-[#84cc16] hover:underline cursor-pointer whitespace-nowrap"
          >
            {showAllEntries
              ? 'Show Latest 6'
              : `View All ${filteredEntries.length} Entries`}
          </button>
        </div>
      )}
    </div>
  );
};
