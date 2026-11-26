export type HabitId =
  | 'entryFrequency'
  | 'bankSync'
  | 'complianceAccuracy'
  | 'receiptDiscipline'
  | 'closingCadence';

export type HabitLevelIndex = 0 | 1 | 2 | 3;

export interface HabitLevelOption {
  index: HabitLevelIndex;
  label: string;
  shortLabel: string;
  score: number; // 0-100
  description: string;
}

export interface BookkeepingHabitDimension {
  id: HabitId;
  title: string;
  weightPercent: number;
  summary: string;
  actionTitle: string;
  actionDetail: string;
  annualSavingsAtRiskUSD: number;
  levels: [HabitLevelOption, HabitLevelOption, HabitLevelOption, HabitLevelOption];
}

export type HabitSelectionMap = Record<HabitId, HabitLevelIndex>;

export interface HealthPresetProfile {
  id: 'at-risk' | 'growing' | 'audit-ready';
  label: string;
  subtitle: string;
  selections: HabitSelectionMap;
}

export interface HealthBand {
  id: 'critical' | 'developing' | 'healthy' | 'excellent';
  label: string;
  readinessLabel: string;
  summary: string;
  colorLight: string;
  colorDark: string;
  badgeTextClass: string;
}

export const DEFAULT_HABIT_SELECTIONS: HabitSelectionMap = {
  entryFrequency: 1,
  bankSync: 1,
  complianceAccuracy: 1,
  receiptDiscipline: 1,
  closingCadence: 1,
};

export const BOOKKEEPING_HABITS: BookkeepingHabitDimension[] = [
  {
    id: 'entryFrequency',
    title: 'Transaction Entry Frequency',
    weightPercent: 25,
    summary: 'How consistently daily sales, POS settlements, and supplier payouts are recorded.',
    actionTitle: 'Switch to daily automated sales & WhatsApp receipt capture',
    actionDetail:
      'Capture daily POS, M-Pesa, and cash sales as they happen instead of batching entries at month-end.',
    annualSavingsAtRiskUSD: 980,
    levels: [
      {
        index: 0,
        label: 'Month-End Scramble',
        shortLabel: 'Monthly',
        score: 22,
        description: 'Records updated once a month from memory and loose paper.',
      },
      {
        index: 1,
        label: 'Weekly Batch Entry',
        shortLabel: 'Weekly',
        score: 54,
        description: 'Sales and expenses entered every Friday in spreadsheets.',
      },
      {
        index: 2,
        label: '3–4x Weekly Ledger',
        shortLabel: '3–4x / Wk',
        score: 78,
        description: 'Frequent updates with minor lag on supplier bills.',
      },
      {
        index: 3,
        label: 'Daily Live Capture',
        shortLabel: 'Daily',
        score: 100,
        description: 'Every inflow and expense logged same-day in double-entry ledger.',
      },
    ],
  },
  {
    id: 'bankSync',
    title: 'Bank & Mobile Money Reconciliation',
    weightPercent: 25,
    summary: 'How reliably commercial bank feeds and Mobile Money wallets match ledger entries.',
    actionTitle: 'Connect automated African bank & Mobile Money feeds',
    actionDetail:
      'Eliminate duplicate supplier debits and uncredited MoMo settlements with 98.6% daily auto-matching.',
    annualSavingsAtRiskUSD: 1250,
    levels: [
      {
        index: 0,
        label: 'Unreconciled / Blind',
        shortLabel: 'Never',
        score: 18,
        description: 'Bank balances checked casually without matching invoices.',
      },
      {
        index: 1,
        label: 'Monthly Manual Check',
        shortLabel: 'Monthly',
        score: 48,
        description: 'Manual PDF statement review weeks after transactions clear.',
      },
      {
        index: 2,
        label: 'Weekly Statement Import',
        shortLabel: 'Weekly',
        score: 76,
        description: 'CSV/Excel statements imported weekly across primary accounts.',
      },
      {
        index: 3,
        label: 'Daily Auto-Match Feeds',
        shortLabel: 'Automated',
        score: 100,
        description: 'Live commercial bank & M-Pesa/MoMo feeds reconciled daily.',
      },
    ],
  },
  {
    id: 'complianceAccuracy',
    title: 'Tax & Statutory Accuracy',
    weightPercent: 25,
    summary: 'Accuracy and timeliness of VAT, WHT, PAYE, and e-invoicing (FIRS, KRA eTIMS, GRA, SARS).',
    actionTitle: 'Automate VAT, WHT & eTIMS schedules before statutory deadlines',
    actionDetail:
      'Pre-calculate input VAT credits and withholding deductions continuously to eliminate late-filing penalties.',
    annualSavingsAtRiskUSD: 1420,
    levels: [
      {
        index: 0,
        label: 'Ad-Hoc / Late Filings',
        shortLabel: 'Ad-Hoc',
        score: 15,
        description: 'Frequent late-filing fines and unverified VAT deductions.',
      },
      {
        index: 1,
        label: 'Quarterly Catch-Up',
        shortLabel: 'Quarterly',
        score: 45,
        description: 'Tax figures compiled hurriedly just before filing windows.',
      },
      {
        index: 2,
        label: 'Monthly Return Check',
        shortLabel: 'Monthly',
        score: 75,
        description: 'Schedules reviewed monthly with occasional manual adjustments.',
      },
      {
        index: 3,
        label: 'Zero-Variance Pre-Audit',
        shortLabel: 'Pre-Audited',
        score: 100,
        description: 'Continuous tax mapping aligned to FIRS, KRA eTIMS, GRA & SARS.',
      },
    ],
  },
  {
    id: 'receiptDiscipline',
    title: 'Digital Receipt & Audit Trail',
    weightPercent: 15,
    summary: 'Completeness of verifiable supplier invoices, tax receipts, and expense attachments.',
    actionTitle: 'Digitize supplier receipts via mobile camera & WhatsApp sync',
    actionDetail:
      'Attach searchable expense proofs to every ledger entry so legitimate tax deductibles survive audits.',
    annualSavingsAtRiskUSD: 640,
    levels: [
      {
        index: 0,
        label: 'Scattered / Missing',
        shortLabel: 'Missing',
        score: 15,
        description: 'Faded thermal slips or missing WhatsApp transfer proofs.',
      },
      {
        index: 1,
        label: 'Paper Folder Only',
        shortLabel: 'Paper',
        score: 42,
        description: 'Physical receipts stored offline without transaction links.',
      },
      {
        index: 2,
        label: 'Major Expenses Logged',
        shortLabel: '70%+ Digital',
        score: 72,
        description: 'Most large bills digitized; petty cash receipts often missed.',
      },
      {
        index: 3,
        label: '100% Digital Audit Trail',
        shortLabel: '100% Linked',
        score: 100,
        description: 'Every expense backed by timestamped digital invoice & proof.',
      },
    ],
  },
  {
    id: 'closingCadence',
    title: 'Period Lock & CPA Readiness',
    weightPercent: 10,
    summary: 'Structured fiscal period locks, trial balance checks, and external accountant review.',
    actionTitle: 'Adopt monthly soft-close & 5-step year-end period locking',
    actionDetail:
      'Lock reconciled months cleanly so external CPAs can sign off statements without 90-day year-end delays.',
    annualSavingsAtRiskUSD: 510,
    levels: [
      {
        index: 0,
        label: 'No Period Locks',
        shortLabel: 'None',
        score: 12,
        description: 'Historical months remain editable with unverified balances.',
      },
      {
        index: 1,
        label: 'Annual Year-End Rush',
        shortLabel: 'Annual',
        score: 38,
        description: 'Books reviewed only once a year for external audit or tax.',
      },
      {
        index: 2,
        label: 'Quarterly CPA Review',
        shortLabel: 'Quarterly',
        score: 72,
        description: 'Accountant reviews trial balance and accruals every quarter.',
      },
      {
        index: 3,
        label: 'Monthly Close + Sign-Off',
        shortLabel: 'Monthly Lock',
        score: 100,
        description: 'Locked fiscal periods with continuous IFRS MSME audit readiness.',
      },
    ],
  },
];

export const HEALTH_PRESET_PROFILES: HealthPresetProfile[] = [
  {
    id: 'at-risk',
    label: 'Informal Cash Trader',
    subtitle: 'Shoebox receipts & late filings',
    selections: {
      entryFrequency: 0,
      bankSync: 0,
      complianceAccuracy: 0,
      receiptDiscipline: 1,
      closingCadence: 0,
    },
  },
  {
    id: 'growing',
    label: 'Growing Retail MSME',
    subtitle: 'Weekly spreadsheets & manual checks',
    selections: {
      entryFrequency: 1,
      bankSync: 2,
      complianceAccuracy: 1,
      receiptDiscipline: 2,
      closingCadence: 1,
    },
  },
  {
    id: 'audit-ready',
    label: 'Audit-Ready Enterprise',
    subtitle: 'Daily feeds & zero-variance tax',
    selections: {
      entryFrequency: 3,
      bankSync: 3,
      complianceAccuracy: 3,
      receiptDiscipline: 3,
      closingCadence: 2,
    },
  },
];

export function getHealthBand(score: number): HealthBand {
  if (score < 50) {
    return {
      id: 'critical',
      label: 'Critical Risk',
      readinessLabel: 'High Penalty Exposure',
      summary:
        'Unreconciled cash flows and ad-hoc tax tracking leave your business exposed to statutory fines and missed deductions.',
      colorLight: '#dc2626',
      colorDark: '#ef4444',
      badgeTextClass: 'text-red-700 dark:text-red-400',
    };
  }
  if (score < 75) {
    return {
      id: 'developing',
      label: 'Developing Discipline',
      readinessLabel: 'Manual Gaps Remaining',
      summary:
        'Core records exist, but manual spreadsheet lag and periodic reconciliation create avoidable year-end stress.',
      colorLight: '#d97706',
      colorDark: '#f59e0b',
      badgeTextClass: 'text-amber-700 dark:text-amber-400',
    };
  }
  if (score < 90) {
    return {
      id: 'healthy',
      label: 'Healthy & Resilient',
      readinessLabel: 'Lender & Tax Ready',
      summary:
        'Disciplined ledger cadence and strong compliance controls protect margins and keep filings predictable.',
      colorLight: '#16a34a',
      colorDark: '#22c55e',
      badgeTextClass: 'text-emerald-700 dark:text-emerald-400',
    };
  }
  return {
    id: 'excellent',
    label: 'Bank & Audit Ready',
    readinessLabel: 'IFRS MSME Verified',
    summary:
      'Institutional-grade financial hygiene with automated reconciliation, airtight audit trails, and instant credit readiness.',
    colorLight: '#4d7c0f',
    colorDark: '#84cc16',
    badgeTextClass: 'text-[#4d7c0f] dark:text-[#84cc16]',
  };
}

export interface ComputedHabitMetric {
  habit: BookkeepingHabitDimension;
  selectedLevel: HabitLevelOption;
  weightedScore: number;
  maxWeightedScore: number;
  potentialScoreGain: number;
  estimatedSavingsGainUSD: number;
  nextRecommendedLevel: HabitLevelOption | null;
}

export interface HealthAnalysisResult {
  overallScore: number;
  band: HealthBand;
  metrics: ComputedHabitMetric[];
  recommendations: ComputedHabitMetric[];
  totalAnnualExposureUSD: number;
  totalAnnualProtectedUSD: number;
}

export function analyzeFinancialHealth(
  selections: HabitSelectionMap
): HealthAnalysisResult {
  let weightedSum = 0;
  let totalAnnualExposureUSD = 0;
  let totalAnnualProtectedUSD = 0;

  const metrics: ComputedHabitMetric[] = BOOKKEEPING_HABITS.map((habit) => {
    const rawIndex = selections[habit.id] ?? 1;
    const levelIndex = Math.min(3, Math.max(0, rawIndex)) as HabitLevelIndex;
    const selectedLevel = habit.levels[levelIndex];
    const weightedScore = (selectedLevel.score * habit.weightPercent) / 100;
    const maxWeightedScore = habit.weightPercent;
    const potentialScoreGain = Math.round(maxWeightedScore - weightedScore);

    const unprotectedRatio = (100 - selectedLevel.score) / 100;
    const protectedRatio = selectedLevel.score / 100;
    const estimatedSavingsGainUSD = Math.round(
      habit.annualSavingsAtRiskUSD * unprotectedRatio
    );

    weightedSum += weightedScore;
    totalAnnualExposureUSD += estimatedSavingsGainUSD;
    totalAnnualProtectedUSD += Math.round(
      habit.annualSavingsAtRiskUSD * protectedRatio
    );

    const nextRecommendedLevel =
      levelIndex < 3 ? habit.levels[3] : null;

    return {
      habit,
      selectedLevel,
      weightedScore,
      maxWeightedScore,
      potentialScoreGain,
      estimatedSavingsGainUSD,
      nextRecommendedLevel,
    };
  });

  const overallScore = Math.round(weightedSum);
  const band = getHealthBand(overallScore);

  const recommendations = metrics
    .filter((m) => m.selectedLevel.index < 3)
    .sort((a, b) => {
      if (b.potentialScoreGain !== a.potentialScoreGain) {
        return b.potentialScoreGain - a.potentialScoreGain;
      }
      return b.estimatedSavingsGainUSD - a.estimatedSavingsGainUSD;
    })
    .slice(0, 3);

  return {
    overallScore,
    band,
    metrics,
    recommendations,
    totalAnnualExposureUSD,
    totalAnnualProtectedUSD,
  };
}

export interface BookkeepingToolLink {
  label: string;
  href: string;
}

export interface StepPlanItem {
  id: string;
  stepNumber: string;
  title: string;
  timeframe: string;
  targetHabitId?: HabitId;
  tips: string[];
  primaryTool: BookkeepingToolLink;
  secondaryTool?: BookkeepingToolLink;
}

export function buildStepByStepActionPlan(
  analysis: HealthAnalysisResult
): StepPlanItem[] {
  const { band, metrics } = analysis;
  const byId = Object.fromEntries(metrics.map((m) => [m.habit.id, m])) as Record<
    HabitId,
    ComputedHabitMetric
  >;

  if (band.id === 'critical') {
    return [
      {
        id: 'step-critical-1',
        stepNumber: '01',
        title: 'Stabilize Daily Cash & Sales Recording',
        timeframe: 'Days 1–3',
        targetHabitId: 'entryFrequency',
        tips: [
          `Currently at "${byId.entryFrequency.selectedLevel.label}" (${byId.entryFrequency.selectedLevel.score}/100). Stop relying on end-of-month memory—log POS, transfer, and cash sales at close of business each day.`,
          'Separate personal owner withdrawals from business operating cash inside a dedicated double-entry ledger.',
          'Snap WhatsApp and paper supplier receipts immediately before thermal ink fades.',
        ],
        primaryTool: {
          label: 'Open Bookkeeping & Ledger',
          href: '#solution-bookkeeping',
        },
        secondaryTool: {
          label: 'Live Cash Flow View',
          href: '#dashboard-showcase',
        },
      },
      {
        id: 'step-critical-2',
        stepNumber: '02',
        title: 'Reconcile Bank & Mobile Money Backlogs',
        timeframe: 'Days 4–7',
        targetHabitId: 'bankSync',
        tips: [
          `Currently at "${byId.bankSync.selectedLevel.label}". Upload the past 90 days of bank statements alongside M-Pesa, MTN MoMo, or Wave exports to surface duplicate debits.`,
          'Flag uncredited customer transfers and pending settlement batches so true cash liquidity is accurate.',
        ],
        primaryTool: {
          label: 'Bank & MoMo Reconciliation',
          href: '#solution-reconciliation',
        },
      },
      {
        id: 'step-critical-3',
        stepNumber: '03',
        title: 'Prevent Immediate Tax Penalties',
        timeframe: 'Week 2',
        targetHabitId: 'complianceAccuracy',
        tips: [
          `Tax compliance sits at ${byId.complianceAccuracy.selectedLevel.score}/100—high exposure to FIRS, KRA eTIMS, GRA, or SARS late-filing surcharges.`,
          'Lock upcoming VAT, WHT, and PAYE statutory dates into your calendar and verify input VAT certificates before submission.',
        ],
        primaryTool: {
          label: 'Regional Tax Calendar',
          href: '#regional-tax-calendar',
        },
        secondaryTool: {
          label: 'Tax Compliance Hub',
          href: '#solution-tax',
        },
      },
      {
        id: 'step-critical-4',
        stepNumber: '04',
        title: 'Complete Core Ledger Setup Checklist',
        timeframe: 'Weeks 3–4',
        targetHabitId: 'closingCadence',
        tips: [
          'Walk through the 6 foundational setup milestones—chart of accounts, opening balances, bank feeds, and tax rules—to establish a clean audit baseline.',
        ],
        primaryTool: {
          label: 'Growth Setup Milestones',
          href: '#growth-milestones',
        },
      },
    ];
  }

  if (band.id === 'developing') {
    return [
      {
        id: 'step-dev-1',
        stepNumber: '01',
        title: 'Move From Batch Entry to Same-Day Capture',
        timeframe: 'Week 1',
        targetHabitId: 'entryFrequency',
        tips: [
          `At "${byId.entryFrequency.selectedLevel.label}", multi-day spreadsheet lag hides supplier cost spikes until margins are already compressed.`,
          'Automate recurring invoice posting and link mobile receipt photos directly to expense categories.',
        ],
        primaryTool: {
          label: 'Smart Bookkeeping Tools',
          href: '#solution-bookkeeping',
        },
        secondaryTool: {
          label: 'Interactive Dashboard',
          href: '#dashboard-showcase',
        },
      },
      {
        id: 'step-dev-2',
        stepNumber: '02',
        title: 'Automate Weekly Bank & Wallet Matching',
        timeframe: 'Week 2',
        targetHabitId: 'bankSync',
        tips: [
          `Your reconciliation habit (${byId.bankSync.selectedLevel.score}/100) still leaves manual statement checks. Connect automated feeds to match 98.6% of inflows and charges automatically.`,
          'Keep a digital voucher trail attached to at least 95% of operating expenses so legitimate tax deductibles are never disallowed.',
        ],
        primaryTool: {
          label: 'Bank & MoMo Auto-Match',
          href: '#solution-reconciliation',
        },
      },
      {
        id: 'step-dev-3',
        stepNumber: '03',
        title: 'Pre-Compute Monthly VAT & WHT Schedules',
        timeframe: 'Week 3',
        targetHabitId: 'complianceAccuracy',
        tips: [
          'Replace quarterly tax catch-ups with rolling monthly tax liability previews aligned to your local revenue authority.',
          'Set automated reminders 7 days ahead of monthly VAT and withholding tax cutoffs.',
        ],
        primaryTool: {
          label: 'Tax & Compliance Hub',
          href: '#solution-tax',
        },
        secondaryTool: {
          label: 'Tax Filing Calendar',
          href: '#regional-tax-calendar',
        },
      },
      {
        id: 'step-dev-4',
        stepNumber: '04',
        title: 'Adopt Guided Month-End Soft Closes',
        timeframe: 'Month-End',
        targetHabitId: 'closingCadence',
        tips: [
          'Run trial balance checks, accruals, and period locks monthly so year-end closing takes hours instead of months.',
        ],
        primaryTool: {
          label: '5-Step Closure Pipeline',
          href: '#solution-year-end',
        },
      },
    ];
  }

  if (band.id === 'healthy') {
    return [
      {
        id: 'step-healthy-1',
        stepNumber: '01',
        title: 'Close Remaining Petty-Cash & Receipt Gaps',
        timeframe: 'This Week',
        targetHabitId: 'receiptDiscipline',
        tips: [
          `You have strong core discipline (${analysis.overallScore}/100). Audit small cash disbursements and driver/logistics expenses to reach 100% digital receipt linkage.`,
          'Verify every bank fee, FX spread, and supplier credit note is categorized consistently.',
        ],
        primaryTool: {
          label: 'Inspect Ledger Showcase',
          href: '#dashboard-showcase',
        },
        secondaryTool: {
          label: 'Bookkeeping & Ledger',
          href: '#solution-bookkeeping',
        },
      },
      {
        id: 'step-healthy-2',
        stepNumber: '02',
        title: 'Eliminate Tax Variance Before Filing Windows',
        timeframe: 'Monthly Cutoff',
        targetHabitId: 'complianceAccuracy',
        tips: [
          'Cross-check e-invoicing serials (eTIMS / TaxPro-Max) against sales ledger totals prior to monthly submission.',
          'Schedule recurring statutory reminders so team handoffs never slip during peak trading months.',
        ],
        primaryTool: {
          label: 'Tax Compliance Hub',
          href: '#solution-tax',
        },
        secondaryTool: {
          label: 'Regional Tax Calendar',
          href: '#regional-tax-calendar',
        },
      },
      {
        id: 'step-healthy-3',
        stepNumber: '03',
        title: 'Lock Fiscal Periods With External CPA Review',
        timeframe: 'Quarterly → Monthly',
        targetHabitId: 'closingCadence',
        tips: [
          'Grant read-only or review access to your chartered accountant to verify depreciation, inventory valuation, and trial balance locks.',
        ],
        primaryTool: {
          label: 'Accountant Collaboration',
          href: '#for-accountants',
        },
        secondaryTool: {
          label: 'Year-End Closure Wizard',
          href: '#solution-year-end',
        },
      },
    ];
  }

  // 'excellent' (90–100)
  return [
    {
      id: 'step-excellent-1',
      stepNumber: '01',
      title: 'Maintain Continuous Zero-Variance Reconciliation',
      timeframe: 'Ongoing Daily',
      targetHabitId: 'bankSync',
      tips: [
        `At ${analysis.overallScore}/100, your financial hygiene is institutional grade. Keep live commercial bank and Mobile Money auto-matching active across all branches.`,
        'Monitor real-time net operating surplus and cash runway in your central ledger dashboard.',
      ],
      primaryTool: {
        label: 'Open Live Ledger View',
        href: '#dashboard-showcase',
      },
      secondaryTool: {
        label: 'Bank Auto-Match Feeds',
        href: '#solution-reconciliation',
      },
    },
    {
      id: 'step-excellent-2',
      stepNumber: '02',
      title: 'Keep Multi-Region Statutory Calendars Synced',
      timeframe: 'Continuous Compliance',
      targetHabitId: 'complianceAccuracy',
      tips: [
        'Sync upcoming regional VAT, WHT, and corporate income tax deadlines directly to Google Calendar for zero-miss governance.',
      ],
      primaryTool: {
        label: 'Regional Tax Calendar',
        href: '#regional-tax-calendar',
      },
      secondaryTool: {
        label: 'Tax Compliance Hub',
        href: '#solution-tax',
      },
    },
    {
      id: 'step-excellent-3',
      stepNumber: '03',
      title: 'Package IFRS MSME Statements for Credit & Scale',
      timeframe: 'Period Close',
      targetHabitId: 'closingCadence',
      tips: [
        'Export locked period packs, trial balances, and audited P&L statements to unlock lower-cost working capital from commercial lenders.',
      ],
      primaryTool: {
        label: 'Accountant & Audit Hub',
        href: '#for-accountants',
      },
      secondaryTool: {
        label: 'Year-End Closure Pipeline',
        href: '#solution-year-end',
      },
    },
  ];
}
