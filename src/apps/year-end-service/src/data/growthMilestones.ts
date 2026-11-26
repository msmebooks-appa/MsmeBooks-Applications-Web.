export type MilestoneTier = 'Foundation' | 'Compliance & Feeds' | 'Audit & Scale';

export type MilestoneIconKey =
  | 'Building2'
  | 'BookCheck'
  | 'Landmark'
  | 'ShieldCheck'
  | 'Users'
  | 'Award';

export interface GrowthMilestoneTask {
  id: string;
  stepNumber: string;
  title: string;
  tier: MilestoneTier;
  summary: string;
  estimatedTime: string;
  points: number;
  badgeTitle: string;
  badgeSubtitle: string;
  unlockBenefit: string;
  icon: MilestoneIconKey;
}

export interface ReadinessRank {
  id: string;
  title: string;
  minPercent: number;
  description: string;
}

export const READINESS_RANKS: ReadinessRank[] = [
  {
    id: 'getting-started',
    title: 'Ledger Starter',
    minPercent: 0,
    description: 'Complete your initial business entity and opening balance setup to establish your baseline.',
  },
  {
    id: 'automated-ops',
    title: 'Compliance Builder',
    minPercent: 34,
    description: 'Bank feeds and statutory tax buckets are coming online for continuous bookkeeping.',
  },
  {
    id: 'audit-ready',
    title: 'Audit-Ready MSME',
    minPercent: 67,
    description: 'Your ledger, tax schedules, and external advisor workflows are synchronized for rapid close.',
  },
  {
    id: 'bankable-enterprise',
    title: 'Bankable & Lender Certified',
    minPercent: 100,
    description: '100% milestone completion. Full IFRS statements, bank reconciliation, and TCC readiness achieved.',
  },
];

export const GROWTH_MILESTONE_TASKS: GrowthMilestoneTask[] = [
  {
    id: 'entity-calendar',
    stepNumber: '01',
    title: 'Configure Entity Profile & Fiscal Calendar',
    tier: 'Foundation',
    summary:
      'Set your registered company name, RC/TIN/PIN identifier, base currency (NGN, KES, GHS, ZAR, XOF), and fiscal year-end dates.',
    estimatedTime: '2 mins',
    points: 15,
    badgeTitle: 'Verified Ledger',
    badgeSubtitle: 'Foundation Identity',
    unlockBenefit: 'Branded invoices and multi-currency ledger headers activated',
    icon: 'Building2',
  },
  {
    id: 'chart-opening-balances',
    stepNumber: '02',
    title: 'Map Chart of Accounts & Opening Balances',
    tier: 'Foundation',
    summary:
      'Import prior-year trial balances from Excel or choose an IFRS-aligned African MSME template for assets, payables, and capital.',
    estimatedTime: '4 mins',
    points: 15,
    badgeTitle: 'Clean Baseline',
    badgeSubtitle: 'Structured Books',
    unlockBenefit: 'Double-entry validation checks eliminate uncategorized suspense entries',
    icon: 'BookCheck',
  },
  {
    id: 'bank-momo-feeds',
    stepNumber: '03',
    title: 'Connect Bank Accounts & Mobile Money Feeds',
    tier: 'Compliance & Feeds',
    summary:
      'Link commercial bank feeds, POS terminal settlements, M-Pesa, or MTN MoMo wallets for automated statement matching.',
    estimatedTime: '3 mins',
    points: 20,
    badgeTitle: 'Auto-Reconciled',
    badgeSubtitle: 'Live Cash Clarity',
    unlockBenefit: 'Daily automated matching flags silent bank charges and duplicate payouts',
    icon: 'Landmark',
  },
  {
    id: 'statutory-tax-rules',
    stepNumber: '04',
    title: 'Enable Regional VAT, WHT & PAYE Tax Rules',
    tier: 'Compliance & Feeds',
    summary:
      'Activate local authority schedules (FIRS, KRA eTIMS, GRA, SARS) with automatic filing deadline reminders.',
    estimatedTime: '3 mins',
    points: 20,
    badgeTitle: 'Penalty Shield',
    badgeSubtitle: 'Statutory Ready',
    unlockBenefit: 'Real-time tax liability buckets prevent late filing surcharges',
    icon: 'ShieldCheck',
  },
  {
    id: 'accountant-portal',
    stepNumber: '05',
    title: 'Invite External Accountant With Role Controls',
    tier: 'Audit & Scale',
    summary:
      'Grant your chartered accountant or tax advisor secure journal-review access without exposing bank withdrawal permissions.',
    estimatedTime: '1 min',
    points: 15,
    badgeTitle: 'Advisor Synced',
    badgeSubtitle: 'Collaborative Review',
    unlockBenefit: 'Live CPA sign-offs replace chaotic spreadsheet email threads',
    icon: 'Users',
  },
  {
    id: 'year-end-readiness',
    stepNumber: '06',
    title: 'Run Pre-Audit Close & Lock Financial Binder',
    tier: 'Audit & Scale',
    summary:
      'Verify trial balance integrity, attach digital receipts, and export your 1-click IFRS pack for commercial bank loans.',
    estimatedTime: '5 mins',
    points: 15,
    badgeTitle: 'Bankable MSME',
    badgeSubtitle: '100% Scale Ready',
    unlockBenefit: 'Instant Profit & Loss, Balance Sheet, and Audit Binder ready for lenders',
    icon: 'Award',
  },
];

export const DEFAULT_COMPLETED_MILESTONES: string[] = [
  'entity-calendar',
  'chart-opening-balances',
];
