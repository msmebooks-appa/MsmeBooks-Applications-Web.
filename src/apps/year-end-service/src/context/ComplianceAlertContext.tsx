import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  REGIONAL_TAX_PROFILES,
  TaxRegionCode,
  TaxRegionProfile,
} from '../data/regionalTaxLaws';
import {
  ComputedTaxDeadline,
  getUpcomingDeadlinesForRegion,
} from '../data/regionalTaxCalendar';
import {
  ComplianceStatus,
  RegulatoryObligationItem,
  getRegionalComplianceObligations,
} from '../data/regulatoryCompliance';
import {
  COMPLIANCE_TEAM_MEMBERS,
  ComplianceActivityEntry,
  CompliancePermissionRole,
  DEFAULT_TEAM_PERMISSIONS,
  buildSeedComplianceActivityLog,
  getCompliancePermissionLabel,
  getComplianceStatusLabel,
  getTeamMemberById,
} from '../data/complianceActivityLog';
import { useTaxRegion } from './TaxRegionContext';
import {
  PREFERENCE_STORAGE_KEYS,
  readStorage,
  writeStorage,
} from '../utils/storage';

export type ComplianceAlertScope = 'all' | 'selected';

export const CRITICAL_ALERT_WINDOW_DAYS = 7;

export interface CriticalDeadlineAlert {
  alertKey: string;
  deadline: ComputedTaxDeadline;
  regionProfile: TaxRegionProfile;
  currentStatus: ComplianceStatus;
  isPreview?: boolean;
}

interface ComplianceAlertContextValue {
  complianceStatuses: Record<string, ComplianceStatus>;
  updateObligationStatus: (id: string, status: ComplianceStatus) => void;
  markRegionCompliant: (region: TaxRegionCode) => void;
  resetRegionStatuses: (region: TaxRegionCode) => void;

  complianceAlertingEnabled: boolean;
  setComplianceAlertingEnabled: (enabled: boolean) => void;
  toggleComplianceAlerting: () => void;

  alertScope: ComplianceAlertScope;
  setAlertScope: (scope: ComplianceAlertScope) => void;

  allCriticalAlerts: CriticalDeadlineAlert[];
  scopedCriticalAlerts: CriticalDeadlineAlert[];
  activePushAlerts: CriticalDeadlineAlert[];

  dismissedAlertKeys: string[];
  dismissAlert: (alertKey: string) => void;
  restoreDismissedAlerts: () => void;

  previewAlert: CriticalDeadlineAlert | null;
  triggerPreviewAlert: () => void;
  dismissPreviewAlert: () => void;

  lastEvaluatedAt: Date;

  activeTeamMemberId: string;
  setActiveTeamMemberId: (memberId: string) => void;
  teamPermissions: Record<string, CompliancePermissionRole>;
  activeTeamMemberPermission: CompliancePermissionRole;
  canEditCompliance: boolean;
  updateTeamMemberPermission: (
    memberId: string,
    permission: CompliancePermissionRole
  ) => void;
  resetTeamPermissions: () => void;
  activityLog: ComplianceActivityEntry[];
  resetActivityLog: () => void;
}

const ComplianceAlertContext = createContext<
  ComplianceAlertContextValue | undefined
>(undefined);

const VALID_STATUSES: ComplianceStatus[] = [
  'filed',
  'in_review',
  'pending',
  'exempt',
];

function loadStoredComplianceMap(): Record<string, ComplianceStatus> {
  const raw = readStorage(PREFERENCE_STORAGE_KEYS.complianceStatus);
  if (!raw) return {};
  try {
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    if (!parsed || typeof parsed !== 'object') return {};
    const sanitized: Record<string, ComplianceStatus> = {};
    for (const [key, value] of Object.entries(parsed)) {
      if (
        typeof value === 'string' &&
        VALID_STATUSES.includes(value as ComplianceStatus)
      ) {
        sanitized[key] = value as ComplianceStatus;
      }
    }
    return sanitized;
  } catch {
    return {};
  }
}

function loadStoredAlertingEnabled(): boolean {
  return readStorage(PREFERENCE_STORAGE_KEYS.complianceAlerting) === 'true';
}

function loadStoredAlertScope(): ComplianceAlertScope {
  const stored = readStorage(PREFERENCE_STORAGE_KEYS.complianceAlertScope);
  return stored === 'selected' ? 'selected' : 'all';
}

function loadStoredDismissedAlerts(): string[] {
  const raw = readStorage(PREFERENCE_STORAGE_KEYS.complianceDismissedAlerts);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is string => typeof item === 'string');
  } catch {
    return [];
  }
}

const MAX_ACTIVITY_LOG_ENTRIES = 60;

function loadStoredActiveActorId(): string {
  const stored = readStorage(PREFERENCE_STORAGE_KEYS.complianceActiveActorId);
  if (
    stored &&
    COMPLIANCE_TEAM_MEMBERS.some((member) => member.id === stored)
  ) {
    return stored;
  }
  return COMPLIANCE_TEAM_MEMBERS[0].id;
}

function loadStoredTeamPermissions(): Record<
  string,
  CompliancePermissionRole
> {
  const raw = readStorage(PREFERENCE_STORAGE_KEYS.complianceTeamPermissions);
  const next: Record<string, CompliancePermissionRole> = {
    ...DEFAULT_TEAM_PERMISSIONS,
  };
  if (!raw) return next;
  try {
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    if (!parsed || typeof parsed !== 'object') return next;
    for (const member of COMPLIANCE_TEAM_MEMBERS) {
      const value = parsed[member.id];
      if (value === 'edit' || value === 'view_only') {
        next[member.id] = value;
      }
    }
    return next;
  } catch {
    return next;
  }
}

function loadStoredActivityLog(): ComplianceActivityEntry[] {
  const raw = readStorage(PREFERENCE_STORAGE_KEYS.complianceActivityLog);
  if (!raw) {
    return buildSeedComplianceActivityLog();
  }
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return buildSeedComplianceActivityLog();
    }
    const validEntries = parsed.filter(
      (item): item is ComplianceActivityEntry =>
        Boolean(item) &&
        typeof item === 'object' &&
        typeof item.id === 'string' &&
        typeof item.timestampISO === 'string' &&
        typeof item.obligationTitle === 'string' &&
        typeof item.actorName === 'string'
    );
    return validEntries.length > 0
      ? validEntries.slice(0, MAX_ACTIVITY_LOG_ENTRIES)
      : buildSeedComplianceActivityLog();
  } catch {
    return buildSeedComplianceActivityLog();
  }
}

function findObligationMetadata(
  id: string
): RegulatoryObligationItem | undefined {
  for (const profile of REGIONAL_TAX_PROFILES) {
    const found = getRegionalComplianceObligations(profile.code).find(
      (item) => item.id === id
    );
    if (found) return found;
  }
  return undefined;
}

export const ComplianceAlertProvider: React.FC<{
  children: React.ReactNode;
}> = ({ children }) => {
  const { selectedTaxRegion } = useTaxRegion();

  const [complianceStatuses, setComplianceStatuses] = useState<
    Record<string, ComplianceStatus>
  >(loadStoredComplianceMap);
  const [activeTeamMemberId, setActiveTeamMemberIdState] = useState<string>(
    loadStoredActiveActorId
  );
  const [teamPermissions, setTeamPermissions] = useState<
    Record<string, CompliancePermissionRole>
  >(loadStoredTeamPermissions);
  const [activityLog, setActivityLog] = useState<ComplianceActivityEntry[]>(
    loadStoredActivityLog
  );
  const [complianceAlertingEnabled, setComplianceAlertingEnabledState] =
    useState<boolean>(loadStoredAlertingEnabled);
  const [alertScope, setAlertScopeState] =
    useState<ComplianceAlertScope>(loadStoredAlertScope);
  const [dismissedAlertKeys, setDismissedAlertKeys] = useState<string[]>(
    loadStoredDismissedAlerts
  );
  const [previewAlert, setPreviewAlert] =
    useState<CriticalDeadlineAlert | null>(null);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  // Persist compliance obligation statuses
  useEffect(() => {
    writeStorage(
      PREFERENCE_STORAGE_KEYS.complianceStatus,
      JSON.stringify(complianceStatuses)
    );
  }, [complianceStatuses]);

  // Persist real-time compliance alerting toggle
  useEffect(() => {
    writeStorage(
      PREFERENCE_STORAGE_KEYS.complianceAlerting,
      String(complianceAlertingEnabled)
    );
  }, [complianceAlertingEnabled]);

  // Persist alert monitoring scope
  useEffect(() => {
    writeStorage(PREFERENCE_STORAGE_KEYS.complianceAlertScope, alertScope);
  }, [alertScope]);

  // Persist dismissed cycle alerts
  useEffect(() => {
    writeStorage(
      PREFERENCE_STORAGE_KEYS.complianceDismissedAlerts,
      JSON.stringify(dismissedAlertKeys)
    );
  }, [dismissedAlertKeys]);

  // Persist active team member
  useEffect(() => {
    writeStorage(
      PREFERENCE_STORAGE_KEYS.complianceActiveActorId,
      activeTeamMemberId
    );
  }, [activeTeamMemberId]);

  // Persist team permissions map
  useEffect(() => {
    writeStorage(
      PREFERENCE_STORAGE_KEYS.complianceTeamPermissions,
      JSON.stringify(teamPermissions)
    );
  }, [teamPermissions]);

  // Persist compliance activity log
  useEffect(() => {
    writeStorage(
      PREFERENCE_STORAGE_KEYS.complianceActivityLog,
      JSON.stringify(activityLog)
    );
  }, [activityLog]);

  // Real-time 30-second clock check + immediate refresh on tab focus
  useEffect(() => {
    const refreshClock = () => setNowMs(Date.now());
    const intervalId = window.setInterval(refreshClock, 30000);
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        refreshClock();
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, []);

  // Cross-tab synchronization via storage events
  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key === PREFERENCE_STORAGE_KEYS.complianceStatus) {
        setComplianceStatuses(loadStoredComplianceMap());
      } else if (event.key === PREFERENCE_STORAGE_KEYS.complianceAlerting) {
        setComplianceAlertingEnabledState(loadStoredAlertingEnabled());
      } else if (event.key === PREFERENCE_STORAGE_KEYS.complianceAlertScope) {
        setAlertScopeState(loadStoredAlertScope());
      } else if (
        event.key === PREFERENCE_STORAGE_KEYS.complianceDismissedAlerts
      ) {
        setDismissedAlertKeys(loadStoredDismissedAlerts());
      } else if (event.key === PREFERENCE_STORAGE_KEYS.complianceActivityLog) {
        setActivityLog(loadStoredActivityLog());
      } else if (
        event.key === PREFERENCE_STORAGE_KEYS.complianceActiveActorId
      ) {
        setActiveTeamMemberIdState(loadStoredActiveActorId());
      } else if (
        event.key === PREFERENCE_STORAGE_KEYS.complianceTeamPermissions
      ) {
        setTeamPermissions(loadStoredTeamPermissions());
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const activeTeamMemberPermission: CompliancePermissionRole =
    teamPermissions[activeTeamMemberId] ??
    getTeamMemberById(activeTeamMemberId).defaultPermission;

  const canEditCompliance = activeTeamMemberPermission === 'edit';

  const setActiveTeamMemberId = useCallback((memberId: string) => {
    const member = getTeamMemberById(memberId);
    setActiveTeamMemberIdState(member.id);
  }, []);

  const resetActivityLog = useCallback(() => {
    setActivityLog(buildSeedComplianceActivityLog());
  }, []);

  const updateTeamMemberPermission = useCallback(
    (memberId: string, nextPermission: CompliancePermissionRole) => {
      const target = getTeamMemberById(memberId);
      const currentPermission =
        teamPermissions[target.id] ?? target.defaultPermission;
      if (currentPermission === nextPermission) return;

      setTeamPermissions((prev) => ({
        ...prev,
        [target.id]: nextPermission,
      }));

      const activeMember = getTeamMemberById(activeTeamMemberId);
      const activeRole =
        teamPermissions[activeMember.id] ?? activeMember.defaultPermission;
      const ownerMember =
        activeRole === 'edit' && activeMember.isOwner
          ? activeMember
          : COMPLIANCE_TEAM_MEMBERS.find((m) => m.isOwner) ??
            COMPLIANCE_TEAM_MEMBERS[0];

      const entry: ComplianceActivityEntry = {
        id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        timestampISO: new Date().toISOString(),
        region: selectedTaxRegion,
        obligationId: `perm:${target.id}`,
        obligationTitle: `Team Access Updated · ${target.name}`,
        category: 'Team Permissions',
        actorId: ownerMember.id,
        actorName: ownerMember.name,
        actorRole: ownerMember.role,
        actorInitials: ownerMember.initials,
        actorPermission: 'edit',
        actionType: 'permission_change',
        previousStatus: null,
        newStatus: 'baseline',
        targetMemberId: target.id,
        targetMemberName: target.name,
        previousPermission: currentPermission,
        newPermission: nextPermission,
        note: `Changed ${target.name} (${target.role}) permission from ${getCompliancePermissionLabel(currentPermission)} to ${getCompliancePermissionLabel(nextPermission)}.`,
      };

      setActivityLog((prev) =>
        [entry, ...prev].slice(0, MAX_ACTIVITY_LOG_ENTRIES)
      );
    },
    [activeTeamMemberId, selectedTaxRegion, teamPermissions]
  );

  const resetTeamPermissions = useCallback(() => {
    const changedMembers = COMPLIANCE_TEAM_MEMBERS.filter(
      (member) =>
        (teamPermissions[member.id] ?? member.defaultPermission) !==
        member.defaultPermission
    );

    setTeamPermissions({ ...DEFAULT_TEAM_PERMISSIONS });

    if (changedMembers.length > 0) {
      const ownerMember =
        COMPLIANCE_TEAM_MEMBERS.find((m) => m.isOwner) ??
        COMPLIANCE_TEAM_MEMBERS[0];
      const entry: ComplianceActivityEntry = {
        id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        timestampISO: new Date().toISOString(),
        region: selectedTaxRegion,
        obligationId: 'perm:reset',
        obligationTitle: 'Team Permissions Restored to Default Roles',
        category: 'Team Permissions',
        actorId: ownerMember.id,
        actorName: ownerMember.name,
        actorRole: ownerMember.role,
        actorInitials: ownerMember.initials,
        actorPermission: 'edit',
        actionType: 'permission_change',
        previousStatus: null,
        newStatus: 'baseline',
        note: `Restored default View Only / Edit permissions for ${changedMembers
          .map((m) => m.name)
          .join(', ')}.`,
      };
      setActivityLog((prev) =>
        [entry, ...prev].slice(0, MAX_ACTIVITY_LOG_ENTRIES)
      );
    }
  }, [selectedTaxRegion, teamPermissions]);

  const updateObligationStatus = useCallback(
    (id: string, status: ComplianceStatus) => {
      const actor = getTeamMemberById(activeTeamMemberId);
      const actorPerm = teamPermissions[actor.id] ?? actor.defaultPermission;
      if (actorPerm !== 'edit') return;

      const meta = findObligationMetadata(id);
      const previousStatus =
        complianceStatuses[id] ?? meta?.defaultStatus ?? null;

      setComplianceStatuses((prev) => ({
        ...prev,
        [id]: status,
      }));

      if (previousStatus !== status) {
        const prevLabel = previousStatus
          ? getComplianceStatusLabel(previousStatus)
          : 'Default';
        const nextLabel = getComplianceStatusLabel(status);
        const entry: ComplianceActivityEntry = {
          id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          timestampISO: new Date().toISOString(),
          region: meta?.region ?? selectedTaxRegion,
          obligationId: id,
          obligationTitle: meta?.title ?? id,
          category: meta?.category ?? 'VAT & e-Invoicing',
          actorId: actor.id,
          actorName: actor.name,
          actorRole: actor.role,
          actorInitials: actor.initials,
          actorPermission: actorPerm,
          actionType: 'status_change',
          previousStatus,
          newStatus: status,
          note: `Changed status from ${prevLabel} to ${nextLabel}.`,
        };
        setActivityLog((prev) =>
          [entry, ...prev].slice(0, MAX_ACTIVITY_LOG_ENTRIES)
        );
      }
    },
    [activeTeamMemberId, complianceStatuses, selectedTaxRegion, teamPermissions]
  );

  const markRegionCompliant = useCallback(
    (region: TaxRegionCode) => {
      const actor = getTeamMemberById(activeTeamMemberId);
      const actorPerm = teamPermissions[actor.id] ?? actor.defaultPermission;
      if (actorPerm !== 'edit') return;

      const items = getRegionalComplianceObligations(region);
      let updatedCount = 0;
      for (const item of items) {
        const current = complianceStatuses[item.id] ?? item.defaultStatus;
        if (current !== 'exempt' && current !== 'filed') {
          updatedCount += 1;
        }
      }

      setComplianceStatuses((prev) => {
        const next = { ...prev };
        for (const item of items) {
          if ((next[item.id] ?? item.defaultStatus) !== 'exempt') {
            next[item.id] = 'filed';
          }
        }
        return next;
      });

      if (updatedCount > 0) {
        const profile = REGIONAL_TAX_PROFILES.find((p) => p.code === region);
        const entry: ComplianceActivityEntry = {
          id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          timestampISO: new Date().toISOString(),
          region,
          obligationId: `batch:${region}:filed`,
          obligationTitle: `${profile?.country ?? region} Bulk Compliance Filing`,
          category: 'Batch Action',
          actorId: actor.id,
          actorName: actor.name,
          actorRole: actor.role,
          actorInitials: actor.initials,
          actorPermission: actorPerm,
          actionType: 'batch_filed',
          previousStatus: 'pending',
          newStatus: 'filed',
          note: `Marked ${updatedCount} applicable ${profile?.authorityShort ?? ''} obligation${
            updatedCount === 1 ? '' : 's'
          } as Filed / Compliant.`,
        };
        setActivityLog((prev) =>
          [entry, ...prev].slice(0, MAX_ACTIVITY_LOG_ENTRIES)
        );
      }
    },
    [activeTeamMemberId, complianceStatuses, teamPermissions]
  );

  const resetRegionStatuses = useCallback(
    (region: TaxRegionCode) => {
      const actor = getTeamMemberById(activeTeamMemberId);
      const actorPerm = teamPermissions[actor.id] ?? actor.defaultPermission;
      if (actorPerm !== 'edit') return;

      const items = getRegionalComplianceObligations(region);
      const hadOverrides = items.some(
        (item) => complianceStatuses[item.id] !== undefined
      );

      setComplianceStatuses((prev) => {
        const next = { ...prev };
        for (const item of items) {
          delete next[item.id];
        }
        return next;
      });

      if (hadOverrides) {
        const profile = REGIONAL_TAX_PROFILES.find((p) => p.code === region);
        const entry: ComplianceActivityEntry = {
          id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          timestampISO: new Date().toISOString(),
          region,
          obligationId: `batch:${region}:reset`,
          obligationTitle: `${profile?.country ?? region} Schedule Reset`,
          category: 'Batch Action',
          actorId: actor.id,
          actorName: actor.name,
          actorRole: actor.role,
          actorInitials: actor.initials,
          actorPermission: actorPerm,
          actionType: 'batch_reset',
          previousStatus: null,
          newStatus: 'baseline',
          note: `Restored ${profile?.country ?? region} statutory items to baseline schedule.`,
        };
        setActivityLog((prev) =>
          [entry, ...prev].slice(0, MAX_ACTIVITY_LOG_ENTRIES)
        );
      }
    },
    [activeTeamMemberId, complianceStatuses, teamPermissions]
  );

  const setComplianceAlertingEnabled = useCallback((enabled: boolean) => {
    setComplianceAlertingEnabledState(enabled);
    setNowMs(Date.now());
    if (!enabled) {
      setPreviewAlert(null);
    }
  }, []);

  const toggleComplianceAlerting = useCallback(() => {
    setComplianceAlertingEnabledState((prev) => {
      const next = !prev;
      if (!next) {
        setPreviewAlert(null);
      }
      return next;
    });
    setNowMs(Date.now());
  }, []);

  const setAlertScope = useCallback((scope: ComplianceAlertScope) => {
    setAlertScopeState(scope);
    setNowMs(Date.now());
  }, []);

  const dismissAlert = useCallback((alertKey: string) => {
    setDismissedAlertKeys((prev) =>
      prev.includes(alertKey) ? prev : [...prev, alertKey]
    );
  }, []);

  const restoreDismissedAlerts = useCallback(() => {
    setDismissedAlertKeys([]);
  }, []);

  const dismissPreviewAlert = useCallback(() => {
    setPreviewAlert(null);
  }, []);

  // Compute all real-time <= 7d unfiled tax deadlines across all regions
  const allCriticalAlerts = useMemo<CriticalDeadlineAlert[]>(() => {
    const refDate = new Date(nowMs);
    const results: CriticalDeadlineAlert[] = [];

    for (const profile of REGIONAL_TAX_PROFILES) {
      const deadlines = getUpcomingDeadlinesForRegion(profile.code, refDate);
      for (const deadline of deadlines) {
        if (deadline.daysRemaining > CRITICAL_ALERT_WINDOW_DAYS) {
          continue;
        }
        const defaultStatus: ComplianceStatus =
          deadline.urgency === 'urgent' ? 'pending' : 'in_review';
        const currentStatus =
          complianceStatuses[deadline.id] ?? defaultStatus;
        if (currentStatus === 'filed' || currentStatus === 'exempt') {
          continue;
        }
        results.push({
          alertKey: `${deadline.id}:${deadline.dueDateISO}`,
          deadline,
          regionProfile: profile,
          currentStatus,
        });
      }
    }

    return results.sort(
      (a, b) => a.deadline.daysRemaining - b.deadline.daysRemaining
    );
  }, [complianceStatuses, nowMs]);

  const scopedCriticalAlerts = useMemo(() => {
    if (alertScope === 'selected') {
      return allCriticalAlerts.filter(
        (item) => item.regionProfile.code === selectedTaxRegion
      );
    }
    return allCriticalAlerts;
  }, [allCriticalAlerts, alertScope, selectedTaxRegion]);

  const activePushAlerts = useMemo(() => {
    if (!complianceAlertingEnabled) return [];
    return scopedCriticalAlerts.filter(
      (item) => !dismissedAlertKeys.includes(item.alertKey)
    );
  }, [complianceAlertingEnabled, scopedCriticalAlerts, dismissedAlertKeys]);

  const triggerPreviewAlert = useCallback(() => {
    setComplianceAlertingEnabledState(true);
    const refDate = new Date(nowMs);
    const regionDeadlines = getUpcomingDeadlinesForRegion(
      selectedTaxRegion,
      refDate
    );
    const chosen =
      scopedCriticalAlerts[0]?.deadline ??
      allCriticalAlerts[0]?.deadline ??
      regionDeadlines[0];

    if (!chosen) return;

    const profile =
      REGIONAL_TAX_PROFILES.find((p) => p.code === chosen.region) ??
      REGIONAL_TAX_PROFILES[0];
    const simulatedDays = Math.min(chosen.daysRemaining, 3);
    const simulatedDue = new Date(refDate);
    simulatedDue.setDate(simulatedDue.getDate() + simulatedDays);

    setPreviewAlert({
      alertKey: `preview:${chosen.id}`,
      deadline: {
        ...chosen,
        daysRemaining: simulatedDays,
        urgency: 'urgent',
        formattedDate: simulatedDue.toLocaleDateString('en-US', {
          weekday: 'short',
          month: 'short',
          day: 'numeric',
          year: 'numeric',
        }),
      },
      regionProfile: profile,
      currentStatus: 'pending',
      isPreview: true,
    });
  }, [allCriticalAlerts, nowMs, scopedCriticalAlerts, selectedTaxRegion]);

  const lastEvaluatedAt = useMemo(() => new Date(nowMs), [nowMs]);

  const value = useMemo<ComplianceAlertContextValue>(
    () => ({
      complianceStatuses,
      updateObligationStatus,
      markRegionCompliant,
      resetRegionStatuses,
      complianceAlertingEnabled,
      setComplianceAlertingEnabled,
      toggleComplianceAlerting,
      alertScope,
      setAlertScope,
      allCriticalAlerts,
      scopedCriticalAlerts,
      activePushAlerts,
      dismissedAlertKeys,
      dismissAlert,
      restoreDismissedAlerts,
      previewAlert,
      triggerPreviewAlert,
      dismissPreviewAlert,
      lastEvaluatedAt,
      activeTeamMemberId,
      setActiveTeamMemberId,
      teamPermissions,
      activeTeamMemberPermission,
      canEditCompliance,
      updateTeamMemberPermission,
      resetTeamPermissions,
      activityLog,
      resetActivityLog,
    }),
    [
      complianceStatuses,
      updateObligationStatus,
      markRegionCompliant,
      resetRegionStatuses,
      complianceAlertingEnabled,
      setComplianceAlertingEnabled,
      toggleComplianceAlerting,
      alertScope,
      setAlertScope,
      allCriticalAlerts,
      scopedCriticalAlerts,
      activePushAlerts,
      dismissedAlertKeys,
      dismissAlert,
      restoreDismissedAlerts,
      previewAlert,
      triggerPreviewAlert,
      dismissPreviewAlert,
      lastEvaluatedAt,
      activeTeamMemberId,
      setActiveTeamMemberId,
      teamPermissions,
      activeTeamMemberPermission,
      canEditCompliance,
      updateTeamMemberPermission,
      resetTeamPermissions,
      activityLog,
      resetActivityLog,
    ]
  );

  return (
    <ComplianceAlertContext.Provider value={value}>
      {children}
    </ComplianceAlertContext.Provider>
  );
};

export const useComplianceAlerts = (): ComplianceAlertContextValue => {
  const ctx = useContext(ComplianceAlertContext);
  if (!ctx) {
    throw new Error(
      'useComplianceAlerts must be used within a ComplianceAlertProvider'
    );
  }
  return ctx;
};
