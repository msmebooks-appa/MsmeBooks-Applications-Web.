import { TaxRegionCode } from './regionalTaxLaws';
import { ComplianceCategory, ComplianceStatus } from './regulatoryCompliance';

export type CompliancePermissionRole = 'edit' | 'view_only';

export interface ComplianceTeamMember {
  id: string;
  name: string;
  role: string;
  initials: string;
  avatarToneClass: string;
  defaultPermission: CompliancePermissionRole;
  isOwner?: boolean;
}

export type ComplianceActivityActionType =
  | 'status_change'
  | 'batch_filed'
  | 'batch_reset'
  | 'permission_change';

export interface ComplianceActivityEntry {
  id: string;
  timestampISO: string;
  region: TaxRegionCode;
  obligationId: string;
  obligationTitle: string;
  category: ComplianceCategory | 'Batch Action' | 'Team Permissions';
  actorId: string;
  actorName: string;
  actorRole: string;
  actorInitials: string;
  actorPermission?: CompliancePermissionRole;
  actionType: ComplianceActivityActionType;
  previousStatus: ComplianceStatus | null;
  newStatus: ComplianceStatus | 'baseline';
  targetMemberId?: string;
  targetMemberName?: string;
  previousPermission?: CompliancePermissionRole;
  newPermission?: CompliancePermissionRole;
  note: string;
}

export const COMPLIANCE_TEAM_MEMBERS: ComplianceTeamMember[] = [
  {
    id: 'amara',
    name: 'Amara Nwosu',
    role: 'Business Owner & Finance Lead',
    initials: 'AN',
    avatarToneClass:
      'bg-[#0866FF] text-white dark:bg-[#84cc16] dark:text-[#0b1528]',
    defaultPermission: 'edit',
    isOwner: true,
  },
  {
    id: 'tunde',
    name: 'Tunde Bakare',
    role: 'Senior Bookkeeper',
    initials: 'TB',
    avatarToneClass:
      'bg-sky-700 text-white dark:bg-sky-500/20 dark:text-sky-300',
    defaultPermission: 'edit',
  },
  {
    id: 'grace',
    name: 'Grace Wanjiku',
    role: 'Tax & Payroll Officer',
    initials: 'GW',
    avatarToneClass:
      'bg-emerald-700 text-white dark:bg-emerald-500/20 dark:text-emerald-300',
    defaultPermission: 'edit',
  },
  {
    id: 'chinedu',
    name: 'Chinedu Okafor, FCA',
    role: 'External Tax Advisor',
    initials: 'CO',
    avatarToneClass:
      'bg-amber-700 text-white dark:bg-amber-500/20 dark:text-amber-300',
    defaultPermission: 'view_only',
  },
  {
    id: 'lerato',
    name: 'Lerato Sithole',
    role: 'Group Controller',
    initials: 'LS',
    avatarToneClass:
      'bg-slate-700 text-white dark:bg-slate-600 dark:text-slate-100',
    defaultPermission: 'view_only',
  },
];

export const DEFAULT_TEAM_PERMISSIONS: Record<string, CompliancePermissionRole> =
  COMPLIANCE_TEAM_MEMBERS.reduce<Record<string, CompliancePermissionRole>>(
    (acc, member) => {
      acc[member.id] = member.defaultPermission;
      return acc;
    },
    {}
  );

export type ComplianceActivityDateRange =
  | 'all'
  | '24h'
  | '7d'
  | '30d'
  | 'custom';

export function getComplianceActionTypeLabel(
  actionType: ComplianceActivityActionType
): string {
  switch (actionType) {
    case 'status_change':
      return 'Status Update';
    case 'batch_filed':
      return 'Batch Filing';
    case 'batch_reset':
      return 'Schedule Reset';
    case 'permission_change':
      return 'Team Permission';
  }
}

export function getCompliancePermissionLabel(
  permission: CompliancePermissionRole
): string {
  return permission === 'edit' ? 'Edit' : 'View Only';
}

export function getTeamMemberById(id: string): ComplianceTeamMember {
  return (
    COMPLIANCE_TEAM_MEMBERS.find((member) => member.id === id) ??
    COMPLIANCE_TEAM_MEMBERS[0]
  );
}

export function getComplianceStatusLabel(
  status: ComplianceStatus | 'baseline'
): string {
  switch (status) {
    case 'filed':
      return 'Filed / Compliant';
    case 'in_review':
      return 'In Preparation';
    case 'pending':
      return 'Action Required';
    case 'exempt':
      return 'Exempt / N/A';
    case 'baseline':
      return 'Baseline Schedule';
  }
}

export function formatActivityTimestamp(
  iso: string,
  nowMs: number = Date.now()
): string {
  const parsed = new Date(iso);
  const timeMs = parsed.getTime();
  if (Number.isNaN(timeMs)) return 'Recently';

  const diffMs = Math.max(0, nowMs - timeMs);
  const diffMinutes = Math.floor(diffMs / 60000);
  const exactTime = parsed.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });

  if (diffMinutes < 1) {
    return `Just now · ${exactTime}`;
  }
  if (diffMinutes < 60) {
    return `${diffMinutes}m ago · ${exactTime}`;
  }
  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) {
    return `${diffHours}h ago · ${exactTime}`;
  }
  const dateLabel = parsed.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
  return `${dateLabel} · ${exactTime}`;
}

export function buildSeedComplianceActivityLog(
  nowMs: number = Date.now()
): ComplianceActivityEntry[] {
  const minsAgo = (mins: number) =>
    new Date(nowMs - mins * 60000).toISOString();
  const daysAgo = (days: number) =>
    new Date(nowMs - days * 24 * 60 * 60000).toISOString();

  return [
    {
      id: 'seed-act-perm-1',
      timestampISO: minsAgo(22),
      region: 'NG',
      obligationId: 'perm:chinedu',
      obligationTitle: 'Team Access Updated · Chinedu Okafor, FCA',
      category: 'Team Permissions',
      actorId: 'amara',
      actorName: 'Amara Nwosu',
      actorRole: 'Business Owner & Finance Lead',
      actorInitials: 'AN',
      actorPermission: 'edit',
      actionType: 'permission_change',
      previousStatus: null,
      newStatus: 'baseline',
      targetMemberId: 'chinedu',
      targetMemberName: 'Chinedu Okafor, FCA',
      previousPermission: 'edit',
      newPermission: 'view_only',
      note: 'Assigned View Only access for external statutory audit review.',
    },
    {
      id: 'seed-act-1',
      timestampISO: minsAgo(38),
      region: 'NG',
      obligationId: 'ng-cac-annual-return',
      obligationTitle: 'CAC Annual Return & Beneficial Ownership Filing',
      category: 'Legal & Registration',
      actorId: 'tunde',
      actorName: 'Tunde Bakare',
      actorRole: 'Senior Bookkeeper',
      actorInitials: 'TB',
      actorPermission: 'edit',
      actionType: 'status_change',
      previousStatus: 'in_review',
      newStatus: 'filed',
      note: 'Verified CAC acknowledgment receipt (NGN 45,000 statutory fee) and marked Filed / Compliant.',
    },
    {
      id: 'seed-act-2',
      timestampISO: minsAgo(145),
      region: 'NG',
      obligationId: 'ng-tcc-readiness',
      obligationTitle: 'FIRS Tax Clearance Certificate (TCC) Validation',
      category: 'Annual Returns & CIT',
      actorId: 'tunde',
      actorName: 'Tunde Bakare',
      actorRole: 'Senior Bookkeeper',
      actorInitials: 'TB',
      actorPermission: 'edit',
      actionType: 'status_change',
      previousStatus: 'pending',
      newStatus: 'in_review',
      note: 'Uploaded 3-year audited financial statements (NGN 18.4M turnover) for TaxPro-Max verification.',
    },
    {
      id: 'seed-act-3',
      timestampISO: minsAgo(310),
      region: 'KE',
      obligationId: 'ke-etims-onboarding',
      obligationTitle: 'KRA eTIMS Electronic Tax Invoice Integration',
      category: 'VAT & e-Invoicing',
      actorId: 'grace',
      actorName: 'Grace Wanjiku',
      actorRole: 'Tax & Payroll Officer',
      actorInitials: 'GW',
      actorPermission: 'edit',
      actionType: 'status_change',
      previousStatus: 'in_review',
      newStatus: 'filed',
      note: 'Confirmed Control Unit serial sync and QR invoice validation for KES 1,240,000 VAT-able sales.',
    },
    {
      id: 'seed-act-4',
      timestampISO: minsAgo(780),
      region: 'ZA',
      obligationId: 'za-cipc-annual-return',
      obligationTitle: 'CIPC Annual Return & Beneficial Ownership Filing',
      category: 'Legal & Registration',
      actorId: 'lerato',
      actorName: 'Lerato Sithole',
      actorRole: 'Group Controller',
      actorInitials: 'LS',
      actorPermission: 'view_only',
      actionType: 'status_change',
      previousStatus: 'in_review',
      newStatus: 'filed',
      note: 'Submitted beneficial ownership register and CIPC annual return confirmation (ZAR 900 fee).',
    },
    {
      id: 'seed-act-5',
      timestampISO: minsAgo(1320),
      region: 'GH',
      obligationId: 'gh-ssnit-monthly',
      obligationTitle: 'SSNIT Tier 1 & Tier 2 Pension Contributions',
      category: 'Payroll & WHT',
      actorId: 'amara',
      actorName: 'Amara Nwosu',
      actorRole: 'Business Owner & Finance Lead',
      actorInitials: 'AN',
      actorPermission: 'edit',
      actionType: 'status_change',
      previousStatus: 'pending',
      newStatus: 'in_review',
      note: 'Reconciled Accra branch payroll deductions (GHS 14,800 total remittance) ahead of the 14th cutoff.',
    },
    {
      id: 'seed-act-6',
      timestampISO: daysAgo(2),
      region: 'RW',
      obligationId: 'rw-rdb-annual',
      obligationTitle: 'RDB Annual Company Return & Beneficial Ownership',
      category: 'Legal & Registration',
      actorId: 'grace',
      actorName: 'Grace Wanjiku',
      actorRole: 'Tax & Payroll Officer',
      actorInitials: 'GW',
      actorPermission: 'edit',
      actionType: 'status_change',
      previousStatus: 'in_review',
      newStatus: 'filed',
      note: 'Completed RDB annual statutory filing and archived certificate.',
    },
    {
      id: 'seed-act-7',
      timestampISO: daysAgo(5),
      region: 'NG',
      obligationId: 'batch:NG:filed',
      obligationTitle: 'Nigeria Bulk VAT & WHT Monthly Remittance Filing',
      category: 'Batch Action',
      actorId: 'amara',
      actorName: 'Amara Nwosu',
      actorRole: 'Business Owner & Finance Lead',
      actorInitials: 'AN',
      actorPermission: 'edit',
      actionType: 'batch_filed',
      previousStatus: 'pending',
      newStatus: 'filed',
      note: 'Marked 2 applicable FIRS obligations (NGN 485,000 VAT & NGN 120,000 WHT schedule) as Filed / Compliant.',
    },
    {
      id: 'seed-act-8',
      timestampISO: daysAgo(14),
      region: 'KE',
      obligationId: 'ke-paye-monthly',
      obligationTitle: 'KRA Monthly PAYE, NSSF & Affordable Housing Levy',
      category: 'Payroll & WHT',
      actorId: 'grace',
      actorName: 'Grace Wanjiku',
      actorRole: 'Tax & Payroll Officer',
      actorInitials: 'GW',
      actorPermission: 'edit',
      actionType: 'status_change',
      previousStatus: 'pending',
      newStatus: 'filed',
      note: 'Settled KES 192,400 payroll withholding and uploaded iTax PRN receipt.',
    },
    {
      id: 'seed-act-9',
      timestampISO: daysAgo(36),
      region: 'ZA',
      obligationId: 'batch:ZA:reset',
      obligationTitle: 'South Africa Provisional Tax Schedule Reset',
      category: 'Batch Action',
      actorId: 'tunde',
      actorName: 'Tunde Bakare',
      actorRole: 'Senior Bookkeeper',
      actorInitials: 'TB',
      actorPermission: 'edit',
      actionType: 'batch_reset',
      previousStatus: null,
      newStatus: 'baseline',
      note: 'Restored South Africa SARS provisional tax (IRP6 · ZAR 62,500) baseline schedule for new fiscal quarter.',
    },
  ];
}
