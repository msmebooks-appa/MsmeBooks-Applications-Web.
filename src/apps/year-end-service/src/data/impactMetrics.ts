export type ImpactSectorId =
  | 'all'
  | 'retail'
  | 'logistics'
  | 'services'
  | 'hospitality'
  | 'construction';

export interface WorkflowTimeDatum {
  workflow: string;
  manualHours: number;
  msmeBooksHours: number;
}

export interface MonthlySavingsDatum {
  month: string;
  cumulativeSavingsUSD: number;
  penaltiesAvoidedUSD: number;
  reconciliationRecoveredUSD: number;
}

export interface SectorImpactProfile {
  id: ImpactSectorId;
  label: string;
  shortLabel: string;
  sampleSizeLabel: string;
  headlineInsight: string;
  avgMonthlyHoursSaved: number;
  timeReductionPercent: number;
  annualCostSavingsUSD: number;
  closeDaysBefore: number;
  closeDaysAfter: number;
  complianceAccuracy: string;
  savingsDrivers: {
    penaltiesAvoidedUSD: number;
    leakageRecoveredUSD: number;
    auditFeeReductionUSD: number;
  };
  workflowHours: WorkflowTimeDatum[];
  monthlyTrajectory: MonthlySavingsDatum[];
}

export const IMPACT_SECTORS: SectorImpactProfile[] = [
  {
    id: 'all',
    label: 'All MSME Sectors',
    shortLabel: 'All Sectors',
    sampleSizeLabel: '12,400+ African MSMEs benchmarked',
    headlineInsight:
      'On average, automated bank matching, mobile receipt OCR, and pre-built VAT/WHT schedules save 46 bookkeeping hours every month.',
    avgMonthlyHoursSaved: 46,
    timeReductionPercent: 78,
    annualCostSavingsUSD: 3840,
    closeDaysBefore: 19,
    closeDaysAfter: 4,
    complianceAccuracy: '99.4%',
    savingsDrivers: {
      penaltiesAvoidedUSD: 1480,
      leakageRecoveredUSD: 1320,
      auditFeeReductionUSD: 1040,
    },
    workflowHours: [
      { workflow: 'Bank & MoMo', manualHours: 21, msmeBooksHours: 3.5 },
      { workflow: 'Receipts & POS', manualHours: 16, msmeBooksHours: 3.0 },
      { workflow: 'Tax & VAT', manualHours: 12, msmeBooksHours: 2.5 },
      { workflow: 'Close & Reports', manualHours: 10, msmeBooksHours: 4.0 },
    ],
    monthlyTrajectory: [
      { month: 'Jan', cumulativeSavingsUSD: 280, penaltiesAvoidedUSD: 110, reconciliationRecoveredUSD: 170 },
      { month: 'Feb', cumulativeSavingsUSD: 590, penaltiesAvoidedUSD: 230, reconciliationRecoveredUSD: 360 },
      { month: 'Mar', cumulativeSavingsUSD: 930, penaltiesAvoidedUSD: 360, reconciliationRecoveredUSD: 570 },
      { month: 'Apr', cumulativeSavingsUSD: 1260, penaltiesAvoidedUSD: 490, reconciliationRecoveredUSD: 770 },
      { month: 'May', cumulativeSavingsUSD: 1590, penaltiesAvoidedUSD: 615, reconciliationRecoveredUSD: 975 },
      { month: 'Jun', cumulativeSavingsUSD: 1940, penaltiesAvoidedUSD: 750, reconciliationRecoveredUSD: 1190 },
      { month: 'Jul', cumulativeSavingsUSD: 2260, penaltiesAvoidedUSD: 870, reconciliationRecoveredUSD: 1390 },
      { month: 'Aug', cumulativeSavingsUSD: 2580, penaltiesAvoidedUSD: 990, reconciliationRecoveredUSD: 1590 },
      { month: 'Sep', cumulativeSavingsUSD: 2910, penaltiesAvoidedUSD: 1120, reconciliationRecoveredUSD: 1790 },
      { month: 'Oct', cumulativeSavingsUSD: 3220, penaltiesAvoidedUSD: 1240, reconciliationRecoveredUSD: 1980 },
      { month: 'Nov', cumulativeSavingsUSD: 3530, penaltiesAvoidedUSD: 1360, reconciliationRecoveredUSD: 2170 },
      { month: 'Dec', cumulativeSavingsUSD: 3840, penaltiesAvoidedUSD: 1480, reconciliationRecoveredUSD: 2360 },
    ],
  },
  {
    id: 'retail',
    label: 'Retail & Supermarkets',
    shortLabel: 'Retail',
    sampleSizeLabel: '3,800+ multi-branch shops & pharmacies',
    headlineInsight:
      'High-volume POS terminal batch matching eliminates silent bank settlement shortfalls and slashes daily till reconciliation from 2 hours to 12 minutes.',
    avgMonthlyHoursSaved: 52,
    timeReductionPercent: 81,
    annualCostSavingsUSD: 4460,
    closeDaysBefore: 22,
    closeDaysAfter: 4,
    complianceAccuracy: '99.6%',
    savingsDrivers: {
      penaltiesAvoidedUSD: 1560,
      leakageRecoveredUSD: 1840,
      auditFeeReductionUSD: 1060,
    },
    workflowHours: [
      { workflow: 'Bank & MoMo', manualHours: 24, msmeBooksHours: 3.5 },
      { workflow: 'Receipts & POS', manualHours: 20, msmeBooksHours: 3.5 },
      { workflow: 'Tax & VAT', manualHours: 11, msmeBooksHours: 2.0 },
      { workflow: 'Close & Reports', manualHours: 9, msmeBooksHours: 3.0 },
    ],
    monthlyTrajectory: [
      { month: 'Jan', cumulativeSavingsUSD: 340, penaltiesAvoidedUSD: 120, reconciliationRecoveredUSD: 220 },
      { month: 'Feb', cumulativeSavingsUSD: 710, penaltiesAvoidedUSD: 250, reconciliationRecoveredUSD: 460 },
      { month: 'Mar', cumulativeSavingsUSD: 1100, penaltiesAvoidedUSD: 385, reconciliationRecoveredUSD: 715 },
      { month: 'Apr', cumulativeSavingsUSD: 1480, penaltiesAvoidedUSD: 520, reconciliationRecoveredUSD: 960 },
      { month: 'May', cumulativeSavingsUSD: 1850, penaltiesAvoidedUSD: 650, reconciliationRecoveredUSD: 1200 },
      { month: 'Jun', cumulativeSavingsUSD: 2240, penaltiesAvoidedUSD: 785, reconciliationRecoveredUSD: 1455 },
      { month: 'Jul', cumulativeSavingsUSD: 2610, penaltiesAvoidedUSD: 915, reconciliationRecoveredUSD: 1695 },
      { month: 'Aug', cumulativeSavingsUSD: 2980, penaltiesAvoidedUSD: 1045, reconciliationRecoveredUSD: 1935 },
      { month: 'Sep', cumulativeSavingsUSD: 3360, penaltiesAvoidedUSD: 1175, reconciliationRecoveredUSD: 2185 },
      { month: 'Oct', cumulativeSavingsUSD: 3730, penaltiesAvoidedUSD: 1305, reconciliationRecoveredUSD: 2425 },
      { month: 'Nov', cumulativeSavingsUSD: 4095, penaltiesAvoidedUSD: 1435, reconciliationRecoveredUSD: 2660 },
      { month: 'Dec', cumulativeSavingsUSD: 4460, penaltiesAvoidedUSD: 1560, reconciliationRecoveredUSD: 2900 },
    ],
  },
  {
    id: 'logistics',
    label: 'Logistics & Distribution',
    shortLabel: 'Logistics',
    sampleSizeLabel: '2,150+ fleet, haulage & wholesale teams',
    headlineInsight:
      'Driver fuel voucher OCR and regional MoMo settlement tracking stop unapproved fleet spend and recover unclaimed input VAT on diesel and spares.',
    avgMonthlyHoursSaved: 55,
    timeReductionPercent: 80,
    annualCostSavingsUSD: 5120,
    closeDaysBefore: 24,
    closeDaysAfter: 5,
    complianceAccuracy: '99.3%',
    savingsDrivers: {
      penaltiesAvoidedUSD: 1740,
      leakageRecoveredUSD: 2180,
      auditFeeReductionUSD: 1200,
    },
    workflowHours: [
      { workflow: 'Bank & MoMo', manualHours: 23, msmeBooksHours: 4.0 },
      { workflow: 'Receipts & POS', manualHours: 22, msmeBooksHours: 4.0 },
      { workflow: 'Tax & VAT', manualHours: 13, msmeBooksHours: 2.5 },
      { workflow: 'Close & Reports', manualHours: 11, msmeBooksHours: 3.5 },
    ],
    monthlyTrajectory: [
      { month: 'Jan', cumulativeSavingsUSD: 390, penaltiesAvoidedUSD: 135, reconciliationRecoveredUSD: 255 },
      { month: 'Feb', cumulativeSavingsUSD: 810, penaltiesAvoidedUSD: 280, reconciliationRecoveredUSD: 530 },
      { month: 'Mar', cumulativeSavingsUSD: 1250, penaltiesAvoidedUSD: 430, reconciliationRecoveredUSD: 820 },
      { month: 'Apr', cumulativeSavingsUSD: 1690, penaltiesAvoidedUSD: 580, reconciliationRecoveredUSD: 1110 },
      { month: 'May', cumulativeSavingsUSD: 2120, penaltiesAvoidedUSD: 725, reconciliationRecoveredUSD: 1395 },
      { month: 'Jun', cumulativeSavingsUSD: 2560, penaltiesAvoidedUSD: 875, reconciliationRecoveredUSD: 1685 },
      { month: 'Jul', cumulativeSavingsUSD: 2990, penaltiesAvoidedUSD: 1020, reconciliationRecoveredUSD: 1970 },
      { month: 'Aug', cumulativeSavingsUSD: 3420, penaltiesAvoidedUSD: 1165, reconciliationRecoveredUSD: 2255 },
      { month: 'Sep', cumulativeSavingsUSD: 3850, penaltiesAvoidedUSD: 1310, reconciliationRecoveredUSD: 2540 },
      { month: 'Oct', cumulativeSavingsUSD: 4270, penaltiesAvoidedUSD: 1455, reconciliationRecoveredUSD: 2815 },
      { month: 'Nov', cumulativeSavingsUSD: 4695, penaltiesAvoidedUSD: 1600, reconciliationRecoveredUSD: 3095 },
      { month: 'Dec', cumulativeSavingsUSD: 5120, penaltiesAvoidedUSD: 1740, reconciliationRecoveredUSD: 3380 },
    ],
  },
  {
    id: 'services',
    label: 'Professional Services',
    shortLabel: 'Services',
    sampleSizeLabel: '2,600+ agencies, consultancies & clinics',
    headlineInsight:
      'Automated Withholding Tax (WHT) credit tracking and WhatsApp invoice follow-ups accelerate client receivables and slash CPA clean-up retainers.',
    avgMonthlyHoursSaved: 39,
    timeReductionPercent: 76,
    annualCostSavingsUSD: 3420,
    closeDaysBefore: 16,
    closeDaysAfter: 3,
    complianceAccuracy: '99.7%',
    savingsDrivers: {
      penaltiesAvoidedUSD: 1420,
      leakageRecoveredUSD: 980,
      auditFeeReductionUSD: 1020,
    },
    workflowHours: [
      { workflow: 'Bank & MoMo', manualHours: 15, msmeBooksHours: 2.5 },
      { workflow: 'Receipts & POS', manualHours: 11, msmeBooksHours: 2.0 },
      { workflow: 'Tax & VAT', manualHours: 15, msmeBooksHours: 3.0 },
      { workflow: 'Close & Reports', manualHours: 10, msmeBooksHours: 4.5 },
    ],
    monthlyTrajectory: [
      { month: 'Jan', cumulativeSavingsUSD: 250, penaltiesAvoidedUSD: 105, reconciliationRecoveredUSD: 145 },
      { month: 'Feb', cumulativeSavingsUSD: 530, penaltiesAvoidedUSD: 220, reconciliationRecoveredUSD: 310 },
      { month: 'Mar', cumulativeSavingsUSD: 820, penaltiesAvoidedUSD: 340, reconciliationRecoveredUSD: 480 },
      { month: 'Apr', cumulativeSavingsUSD: 1110, penaltiesAvoidedUSD: 460, reconciliationRecoveredUSD: 650 },
      { month: 'May', cumulativeSavingsUSD: 1400, penaltiesAvoidedUSD: 580, reconciliationRecoveredUSD: 820 },
      { month: 'Jun', cumulativeSavingsUSD: 1710, penaltiesAvoidedUSD: 710, reconciliationRecoveredUSD: 1000 },
      { month: 'Jul', cumulativeSavingsUSD: 1995, penaltiesAvoidedUSD: 830, reconciliationRecoveredUSD: 1165 },
      { month: 'Aug', cumulativeSavingsUSD: 2280, penaltiesAvoidedUSD: 950, reconciliationRecoveredUSD: 1330 },
      { month: 'Sep', cumulativeSavingsUSD: 2570, penaltiesAvoidedUSD: 1070, reconciliationRecoveredUSD: 1500 },
      { month: 'Oct', cumulativeSavingsUSD: 2855, penaltiesAvoidedUSD: 1185, reconciliationRecoveredUSD: 1670 },
      { month: 'Nov', cumulativeSavingsUSD: 3140, penaltiesAvoidedUSD: 1305, reconciliationRecoveredUSD: 1835 },
      { month: 'Dec', cumulativeSavingsUSD: 3420, penaltiesAvoidedUSD: 1420, reconciliationRecoveredUSD: 2000 },
    ],
  },
  {
    id: 'hospitality',
    label: 'Restaurants & Hospitality',
    shortLabel: 'Hospitality',
    sampleSizeLabel: '1,950+ restaurants, cafes & short-lets',
    headlineInsight:
      'Split-entry rules separate delivery platform commissions from gross food & room sales automatically, protecting margins and tourism levy filings.',
    avgMonthlyHoursSaved: 43,
    timeReductionPercent: 77,
    annualCostSavingsUSD: 3560,
    closeDaysBefore: 18,
    closeDaysAfter: 4,
    complianceAccuracy: '99.2%',
    savingsDrivers: {
      penaltiesAvoidedUSD: 1340,
      leakageRecoveredUSD: 1290,
      auditFeeReductionUSD: 930,
    },
    workflowHours: [
      { workflow: 'Bank & MoMo', manualHours: 19, msmeBooksHours: 3.5 },
      { workflow: 'Receipts & POS', manualHours: 18, msmeBooksHours: 3.5 },
      { workflow: 'Tax & VAT', manualHours: 10, msmeBooksHours: 2.5 },
      { workflow: 'Close & Reports', manualHours: 9, msmeBooksHours: 3.5 },
    ],
    monthlyTrajectory: [
      { month: 'Jan', cumulativeSavingsUSD: 265, penaltiesAvoidedUSD: 100, reconciliationRecoveredUSD: 165 },
      { month: 'Feb', cumulativeSavingsUSD: 550, penaltiesAvoidedUSD: 210, reconciliationRecoveredUSD: 340 },
      { month: 'Mar', cumulativeSavingsUSD: 850, penaltiesAvoidedUSD: 325, reconciliationRecoveredUSD: 525 },
      { month: 'Apr', cumulativeSavingsUSD: 1150, penaltiesAvoidedUSD: 435, reconciliationRecoveredUSD: 715 },
      { month: 'May', cumulativeSavingsUSD: 1450, penaltiesAvoidedUSD: 550, reconciliationRecoveredUSD: 900 },
      { month: 'Jun', cumulativeSavingsUSD: 1765, penaltiesAvoidedUSD: 665, reconciliationRecoveredUSD: 1100 },
      { month: 'Jul', cumulativeSavingsUSD: 2065, penaltiesAvoidedUSD: 780, reconciliationRecoveredUSD: 1285 },
      { month: 'Aug', cumulativeSavingsUSD: 2365, penaltiesAvoidedUSD: 890, reconciliationRecoveredUSD: 1475 },
      { month: 'Sep', cumulativeSavingsUSD: 2665, penaltiesAvoidedUSD: 1005, reconciliationRecoveredUSD: 1660 },
      { month: 'Oct', cumulativeSavingsUSD: 2965, penaltiesAvoidedUSD: 1115, reconciliationRecoveredUSD: 1850 },
      { month: 'Nov', cumulativeSavingsUSD: 3260, penaltiesAvoidedUSD: 1230, reconciliationRecoveredUSD: 2030 },
      { month: 'Dec', cumulativeSavingsUSD: 3560, penaltiesAvoidedUSD: 1340, reconciliationRecoveredUSD: 2220 },
    ],
  },
  {
    id: 'construction',
    label: 'Construction & Contracting',
    shortLabel: 'Construction',
    sampleSizeLabel: '1,900+ civil contractors & engineers',
    headlineInsight:
      'Site-tagged material receipts and subcontractor advance ledgers stop project cost overruns and unlock certified financial packs for Tier-1 tenders.',
    avgMonthlyHoursSaved: 49,
    timeReductionPercent: 79,
    annualCostSavingsUSD: 4780,
    closeDaysBefore: 23,
    closeDaysAfter: 5,
    complianceAccuracy: '99.5%',
    savingsDrivers: {
      penaltiesAvoidedUSD: 1620,
      leakageRecoveredUSD: 1960,
      auditFeeReductionUSD: 1200,
    },
    workflowHours: [
      { workflow: 'Bank & MoMo', manualHours: 20, msmeBooksHours: 3.5 },
      { workflow: 'Receipts & POS', manualHours: 19, msmeBooksHours: 3.5 },
      { workflow: 'Tax & VAT', manualHours: 12, msmeBooksHours: 2.5 },
      { workflow: 'Close & Reports', manualHours: 11, msmeBooksHours: 3.5 },
    ],
    monthlyTrajectory: [
      { month: 'Jan', cumulativeSavingsUSD: 365, penaltiesAvoidedUSD: 125, reconciliationRecoveredUSD: 240 },
      { month: 'Feb', cumulativeSavingsUSD: 755, penaltiesAvoidedUSD: 260, reconciliationRecoveredUSD: 495 },
      { month: 'Mar', cumulativeSavingsUSD: 1165, penaltiesAvoidedUSD: 400, reconciliationRecoveredUSD: 765 },
      { month: 'Apr', cumulativeSavingsUSD: 1570, penaltiesAvoidedUSD: 535, reconciliationRecoveredUSD: 1035 },
      { month: 'May', cumulativeSavingsUSD: 1975, penaltiesAvoidedUSD: 675, reconciliationRecoveredUSD: 1300 },
      { month: 'Jun', cumulativeSavingsUSD: 2390, penaltiesAvoidedUSD: 815, reconciliationRecoveredUSD: 1575 },
      { month: 'Jul', cumulativeSavingsUSD: 2790, penaltiesAvoidedUSD: 950, reconciliationRecoveredUSD: 1840 },
      { month: 'Aug', cumulativeSavingsUSD: 3190, penaltiesAvoidedUSD: 1085, reconciliationRecoveredUSD: 2105 },
      { month: 'Sep', cumulativeSavingsUSD: 3590, penaltiesAvoidedUSD: 1220, reconciliationRecoveredUSD: 2370 },
      { month: 'Oct', cumulativeSavingsUSD: 3985, penaltiesAvoidedUSD: 1355, reconciliationRecoveredUSD: 2630 },
      { month: 'Nov', cumulativeSavingsUSD: 4385, penaltiesAvoidedUSD: 1490, reconciliationRecoveredUSD: 2895 },
      { month: 'Dec', cumulativeSavingsUSD: 4780, penaltiesAvoidedUSD: 1620, reconciliationRecoveredUSD: 3160 },
    ],
  },
];
