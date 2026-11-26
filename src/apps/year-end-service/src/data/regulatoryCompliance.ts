import { TaxRegionCode, TaxTopic } from './regionalTaxLaws';
import {
  ComputedTaxDeadline,
  getRegionProfile,
  getUpcomingDeadlinesForRegion,
} from './regionalTaxCalendar';

export type ComplianceStatus = 'filed' | 'in_review' | 'pending' | 'exempt';

export type ComplianceCategory =
  | 'VAT & e-Invoicing'
  | 'Annual Returns & CIT'
  | 'Payroll & WHT'
  | 'Legal & Registration';

export interface RegulatoryObligationItem {
  id: string;
  region: TaxRegionCode;
  category: ComplianceCategory;
  title: string;
  authority: string;
  portal: string;
  cadenceLabel: string;
  dueDateLabel: string;
  daysRemaining: number | null;
  penaltySummary: string;
  statuteRef: string;
  topic: TaxTopic;
  assistantQuestion: string;
  defaultStatus: ComplianceStatus;
  weight: number;
}

interface CorporateLegalRequirement {
  id: string;
  region: TaxRegionCode;
  category: ComplianceCategory;
  title: string;
  authority: string;
  portal: string;
  cadenceLabel: string;
  dueDateLabel: string;
  penaltySummary: string;
  statuteRef: string;
  assistantQuestion: string;
  defaultStatus: ComplianceStatus;
  weight: number;
}

const CORPORATE_LEGAL_REQUIREMENTS: CorporateLegalRequirement[] = [
  // Nigeria
  {
    id: 'ng-cac-annual-return',
    region: 'NG',
    category: 'Legal & Registration',
    title: 'CAC Annual Return & Beneficial Ownership Filing',
    authority: 'CAC Nigeria',
    portal: 'CAC Company Registration Portal',
    cadenceLabel: 'Annually (within 42 days of AGM)',
    dueDateLabel: 'Annual Statutory Cycle',
    penaltySummary: '₦10,000+ default fine, inactive company status & bank freeze risk',
    statuteRef: 'Companies and Allied Matters Act (CAMA) 2020',
    assistantQuestion: 'How do I keep Nigeria CAC annual returns and FIRS TCC aligned?',
    defaultStatus: 'filed',
    weight: 15,
  },
  {
    id: 'ng-tcc-readiness',
    region: 'NG',
    category: 'Annual Returns & CIT',
    title: 'FIRS Tax Clearance Certificate (TCC) Validation',
    authority: 'FIRS',
    portal: 'FIRS TaxPro-Max',
    cadenceLabel: 'Annual Renewal (3-year tax check)',
    dueDateLabel: 'Continuous Eligibility',
    penaltySummary: 'Disqualification from corporate tenders, FX & government contracts',
    statuteRef: 'CITA Section 101 & FIRS Establishment Act',
    assistantQuestion: 'What filings are required to obtain a FIRS Tax Clearance Certificate?',
    defaultStatus: 'in_review',
    weight: 20,
  },

  // Kenya
  {
    id: 'ke-etims-onboarding',
    region: 'KE',
    category: 'VAT & e-Invoicing',
    title: 'KRA eTIMS Electronic Tax Invoice Integration',
    authority: 'KRA',
    portal: 'KRA eTIMS Portal / API',
    cadenceLabel: 'Continuous (every B2B & B2C sale)',
    dueDateLabel: 'Real-Time Issuance',
    penaltySummary: 'Non-eTIMS supplier expenses disallowed for CIT & 2x tax penalty',
    statuteRef: 'Tax Procedures Act Section 23A & Finance Act 2023',
    assistantQuestion: 'How does KRA eTIMS affect deductible business expenses?',
    defaultStatus: 'filed',
    weight: 20,
  },
  {
    id: 'ke-brs-annual-return',
    region: 'KE',
    category: 'Legal & Registration',
    title: 'BRS Annual Company Return & Register of Directors',
    authority: 'Business Registration Service',
    portal: 'eCitizen BRS Portal',
    cadenceLabel: 'Annually on anniversary month',
    dueDateLabel: 'Annual Statutory Cycle',
    penaltySummary: 'KES 50,000+ late penalty & risk of company strike-off',
    statuteRef: 'Companies Act, 2015 (Kenya)',
    assistantQuestion: 'How does Kenya BRS annual compliance connect with KRA iTax TCC?',
    defaultStatus: 'in_review',
    weight: 15,
  },

  // Ghana
  {
    id: 'gh-rgd-annual-renewal',
    region: 'GH',
    category: 'Legal & Registration',
    title: 'ORC Annual Return & Business Renewal',
    authority: 'Office of the Registrar of Companies',
    portal: 'ORC e-Services Portal',
    cadenceLabel: 'Annually (within 18 mos / annual)',
    dueDateLabel: 'Annual Statutory Cycle',
    penaltySummary: 'GHS 450+ late penalty & suspension of good standing status',
    statuteRef: 'Companies Act, 2019 (Act 992)',
    assistantQuestion: 'What documents are needed for Ghana ORC annual return and GRA TCC?',
    defaultStatus: 'filed',
    weight: 15,
  },
  {
    id: 'gh-ssnit-monthly',
    region: 'GH',
    category: 'Payroll & WHT',
    title: 'SSNIT Tier 1 & Tier 2 Pension Contributions',
    authority: 'SSNIT & NPRA',
    portal: 'SSNIT Employer Portal',
    cadenceLabel: '14th of every month',
    dueDateLabel: 'Monthly Statutory Cutoff',
    penaltySummary: '3% monthly penalty on unpaid employer & staff pension contributions',
    statuteRef: 'National Pensions Act, 2008 (Act 766)',
    assistantQuestion: 'When are Ghana PAYE, WHT and statutory payroll deductions due?',
    defaultStatus: 'in_review',
    weight: 20,
  },

  // South Africa
  {
    id: 'za-cipc-annual-return',
    region: 'ZA',
    category: 'Legal & Registration',
    title: 'CIPC Annual Return & Beneficial Ownership Filing',
    authority: 'CIPC',
    portal: 'CIPC e-Services',
    cadenceLabel: 'Annually within 30 business days of registration month',
    dueDateLabel: 'Annual Statutory Cycle',
    penaltySummary: 'CIPC deregistration process & frozen corporate bank accounts',
    statuteRef: 'Companies Act 71 of 2008 (Section 33)',
    assistantQuestion: 'How do South African SMEs keep CIPC annual returns and SARS TCS compliant?',
    defaultStatus: 'filed',
    weight: 15,
  },
  {
    id: 'za-tcs-pin',
    region: 'ZA',
    category: 'Annual Returns & CIT',
    title: 'SARS Tax Compliance Status (TCS) Good Standing PIN',
    authority: 'SARS',
    portal: 'SARS eFiling',
    cadenceLabel: 'Continuous Verification',
    dueDateLabel: 'Real-Time Status',
    penaltySummary: 'Inability to bid for enterprise contracts or process foreign remittances',
    statuteRef: 'Tax Administration Act 28 of 2011',
    assistantQuestion: 'What triggers a non-compliant SARS TCS status for an SME?',
    defaultStatus: 'in_review',
    weight: 20,
  },

  // Rwanda
  {
    id: 'rw-rdb-annual',
    region: 'RW',
    category: 'Legal & Registration',
    title: 'RDB Annual Company Return & Beneficial Ownership',
    authority: 'Rwanda Development Board',
    portal: 'RDB Business Registry',
    cadenceLabel: 'Annually',
    dueDateLabel: 'Annual Statutory Cycle',
    penaltySummary: 'Administrative late penalties & blocked registry certificates',
    statuteRef: 'Law No. 007/2021 Governing Companies',
    assistantQuestion: 'What are the annual statutory obligations for Rwandan SMEs?',
    defaultStatus: 'filed',
    weight: 15,
  },
  {
    id: 'rw-rssb-monthly',
    region: 'RW',
    category: 'Payroll & WHT',
    title: 'RSSB Pension, Maternity & CBHI Payroll Filing',
    authority: 'RRA / RSSB',
    portal: 'RRA e-Tax Unified Declaration',
    cadenceLabel: '15th of following month',
    dueDateLabel: 'Monthly Statutory Cutoff',
    penaltySummary: '1.5% monthly interest + statutory employer surcharge',
    statuteRef: 'Rwanda Social Security & PAYE Laws',
    assistantQuestion: 'When are RRA PAYE and RSSB contributions due each month?',
    defaultStatus: 'in_review',
    weight: 20,
  },

  // Côte d'Ivoire
  {
    id: 'ci-cnps-monthly',
    region: 'CI',
    category: 'Payroll & WHT',
    title: 'CNPS Social Security & ITS Payroll Remittance',
    authority: 'CNPS & DGI',
    portal: 'e-CNPS & e-impôts',
    cadenceLabel: '15th of every month',
    dueDateLabel: 'Monthly Statutory Cutoff',
    penaltySummary: 'Daily/monthly late social contribution surcharges & blocked Attestation',
    statuteRef: "Code de Prévoyance Sociale & CGI Côte d'Ivoire",
    assistantQuestion: 'What are the monthly TVA and payroll obligations under DGI Côte d’Ivoire?',
    defaultStatus: 'in_review',
    weight: 20,
  },
  {
    id: 'ci-syscohada-audit',
    region: 'CI',
    category: 'Legal & Registration',
    title: 'SYSCOHADA Révisé Chart of Accounts & DFE Status',
    authority: 'DGI / CEPICI',
    portal: 'e-impôts Portal',
    cadenceLabel: 'Continuous / Annual',
    dueDateLabel: 'Annual Fiscal Verification',
    penaltySummary: 'Rejection of annual financial statements at DGI & commercial banks',
    statuteRef: 'Acte Uniforme OHADA (SYSCOHADA Révisé)',
    assistantQuestion: 'Does MsmeBooks support SYSCOHADA year-end closing for DGI?',
    defaultStatus: 'filed',
    weight: 15,
  },

  // Egypt
  {
    id: 'eg-einvoice-registration',
    region: 'EG',
    category: 'VAT & e-Invoicing',
    title: 'ETA e-Invoice & e-Receipt Digital Seal Compliance',
    authority: 'ETA',
    portal: 'ETA e-Invoicing Portal',
    cadenceLabel: 'Continuous B2B / B2C Issuance',
    dueDateLabel: 'Real-Time Transmission',
    penaltySummary: 'EGP 20,000–EGP 100,000 statutory fine & disallowed cost deductions',
    statuteRef: 'Unified Tax Procedures Law No. 206 of 2020',
    assistantQuestion: 'How does ETA e-Invoicing affect B2B VAT & expense claims?',
    defaultStatus: 'filed',
    weight: 20,
  },
  {
    id: 'eg-nosi-payroll',
    region: 'EG',
    category: 'Payroll & WHT',
    title: 'Quarterly Salary Tax (Form 4) & NOSI Social Insurance',
    authority: 'ETA & NOSI',
    portal: 'ETA e-Tax & NOSI Portal',
    cadenceLabel: 'Quarterly (Jan, Apr, Jul, Oct)',
    dueDateLabel: 'Quarterly Statutory Cutoff',
    penaltySummary: 'Late administrative fines + CBE credit rate + 2% monthly delay fee',
    statuteRef: 'Egypt Income Tax Law 91/2005 & Social Insurance Law 148/2019',
    assistantQuestion: 'What quarterly and annual tax deadlines apply to Egyptian SMEs?',
    defaultStatus: 'in_review',
    weight: 15,
  },
];

function mapDeadlineCategory(
  category: ComputedTaxDeadline['category']
): ComplianceCategory {
  if (category === 'VAT' || category === 'e-Invoicing') {
    return 'VAT & e-Invoicing';
  }
  if (category === 'CIT') {
    return 'Annual Returns & CIT';
  }
  return 'Payroll & WHT';
}

export function getRegionalComplianceObligations(
  region: TaxRegionCode
): RegulatoryObligationItem[] {
  const upcomingDeadlines = getUpcomingDeadlinesForRegion(region);

  const deadlineItems: RegulatoryObligationItem[] = upcomingDeadlines.map(
    (deadline, index) => ({
      id: deadline.id,
      region,
      category: mapDeadlineCategory(deadline.category),
      title: deadline.title,
      authority: deadline.authority,
      portal: deadline.portal,
      cadenceLabel: deadline.recurrenceLabel,
      dueDateLabel: deadline.formattedDate,
      daysRemaining: deadline.daysRemaining,
      penaltySummary: deadline.penaltyRisk,
      statuteRef: deadline.statuteRef,
      topic: deadline.topic,
      assistantQuestion: deadline.assistantQuestion,
      defaultStatus:
        deadline.urgency === 'urgent'
          ? 'pending'
          : index % 2 === 0
          ? 'in_review'
          : 'filed',
      weight: deadline.category === 'VAT' || deadline.category === 'CIT' ? 25 : 20,
    })
  );

  const legalItems: RegulatoryObligationItem[] = CORPORATE_LEGAL_REQUIREMENTS.filter(
    (item) => item.region === region
  ).map((item) => ({
    id: item.id,
    region,
    category: item.category,
    title: item.title,
    authority: item.authority,
    portal: item.portal,
    cadenceLabel: item.cadenceLabel,
    dueDateLabel: item.dueDateLabel,
    daysRemaining: null,
    penaltySummary: item.penaltySummary,
    statuteRef: item.statuteRef,
    topic: item.category === 'Legal & Registration' ? 'yearend' : 'paye',
    assistantQuestion: item.assistantQuestion,
    defaultStatus: item.defaultStatus,
    weight: item.weight,
  }));

  return [...deadlineItems, ...legalItems];
}

export interface ComplianceSummary {
  readinessPercent: number;
  tierLabel: string;
  tierDescription: string;
  tierColorClass: string;
  meterBarClass: string;
  filedCount: number;
  inReviewCount: number;
  pendingCount: number;
  exemptCount: number;
  totalApplicableCount: number;
}

export function computeComplianceReadiness(
  items: RegulatoryObligationItem[],
  statusMap: Record<string, ComplianceStatus>
): ComplianceSummary {
  let totalWeight = 0;
  let earnedWeight = 0;
  let filedCount = 0;
  let inReviewCount = 0;
  let pendingCount = 0;
  let exemptCount = 0;

  for (const item of items) {
    const status = statusMap[item.id] ?? item.defaultStatus;
    if (status === 'exempt') {
      exemptCount += 1;
      continue;
    }
    totalWeight += item.weight;
    if (status === 'filed') {
      filedCount += 1;
      earnedWeight += item.weight;
    } else if (status === 'in_review') {
      inReviewCount += 1;
      earnedWeight += item.weight * 0.55;
    } else {
      pendingCount += 1;
    }
  }

  const readinessPercent =
    totalWeight === 0 ? 100 : Math.round((earnedWeight / totalWeight) * 100);

  let tierLabel = 'Fully Compliant';
  let tierDescription =
    'All applicable statutory returns and registrations are verified and current.';
  let tierColorClass = 'text-[#4d7c0f] dark:text-[#84cc16]';
  let meterBarClass = 'bg-[#4d7c0f] dark:bg-[#84cc16]';

  if (readinessPercent < 50) {
    tierLabel = 'Compliance At Risk';
    tierDescription =
      'Multiple overdue or unfiled statutory obligations expose the business to penalties.';
    tierColorClass = 'text-red-700 dark:text-red-400';
    meterBarClass = 'bg-red-600 dark:bg-red-500';
  } else if (readinessPercent < 80) {
    tierLabel = 'Partial Readiness';
    tierDescription =
      'Core registrations are active, but open tax filings require sign-off before cutoff.';
    tierColorClass = 'text-amber-700 dark:text-amber-400';
    meterBarClass = 'bg-amber-500';
  } else if (readinessPercent < 95) {
    tierLabel = 'Audit-Ready Track';
    tierDescription =
      'Strong statutory compliance across returns; finalize remaining items in preparation.';
    tierColorClass = 'text-emerald-700 dark:text-emerald-400';
    meterBarClass = 'bg-emerald-600 dark:bg-emerald-500';
  }

  return {
    readinessPercent,
    tierLabel,
    tierDescription,
    tierColorClass,
    meterBarClass,
    filedCount,
    inReviewCount,
    pendingCount,
    exemptCount,
    totalApplicableCount: items.length - exemptCount,
  };
}

export function getComplianceRegionMeta(region: TaxRegionCode) {
  return getRegionProfile(region);
}

export type ComplianceTrendRangeMonths = 3 | 6 | 12;

export interface ComplianceReadinessTrendPoint {
  month: string;
  fullMonth: string;
  score: number;
  target: number;
  milestone: string;
  isCurrent: boolean;
}

const REGION_HISTORICAL_OFFSETS_12M: Record<TaxRegionCode, number[]> = {
  NG: [-44, -40, -37, -33, -29, -26, -24, -19, -14, -9, -4, 0],
  KE: [-41, -38, -34, -30, -27, -23, -21, -15, -12, -7, -3, 0],
  GH: [-46, -42, -38, -35, -31, -28, -26, -20, -16, -10, -5, 0],
  ZA: [-36, -33, -30, -27, -23, -20, -18, -14, -10, -6, -2, 0],
  RW: [-42, -39, -35, -31, -27, -24, -22, -17, -11, -7, -3, 0],
  CI: [-45, -41, -37, -34, -30, -27, -25, -21, -15, -9, -4, 0],
  EG: [-43, -39, -36, -32, -28, -25, -23, -18, -13, -8, -3, 0],
};

const MILESTONE_NOTES_12M: string[] = [
  'Initial entity & tax profile setup',
  'Chart of accounts & opening balances',
  'Tax identification & portal linkage',
  'Invoice & VAT rate standardization',
  'Receipt capture & vendor TIN checks',
  'Quarterly statutory calendar sync',
  'Baseline statutory onboarding',
  'Ledger & tax code mapping',
  'Monthly payroll & WHT sync',
  'Automated bank reconciliation',
  'Pre-filing audit checks active',
  'Live compliance readiness score',
];

export function getComplianceReadinessTrend(
  region: TaxRegionCode,
  currentScore: number,
  rangeMonths: ComplianceTrendRangeMonths = 6,
  referenceDate: Date = new Date()
): {
  points: ComplianceReadinessTrendPoint[];
  deltaPts: number;
  periodAverage: number;
} {
  const fullOffsets =
    REGION_HISTORICAL_OFFSETS_12M[region] ??
    [-42, -38, -35, -31, -27, -24, -22, -17, -12, -7, -3, 0];
  const sliceStart = 12 - rangeMonths;
  const offsets = fullOffsets.slice(sliceStart);
  const milestones = MILESTONE_NOTES_12M.slice(sliceStart);

  const clampedCurrent = Math.max(0, Math.min(100, Math.round(currentScore)));

  // Anchor historical maturity trajectory around at least 68% baseline when current is low
  // while keeping the final point strictly equal to the live readiness score.
  const anchorPeak = Math.max(clampedCurrent, 68);

  const points: ComplianceReadinessTrendPoint[] = [];
  for (let i = 0; i < rangeMonths; i += 1) {
    const monthsAgo = rangeMonths - 1 - i;
    const d = new Date(
      referenceDate.getFullYear(),
      referenceDate.getMonth() - monthsAgo,
      1
    );
    const isCurrent = i === rangeMonths - 1;
    const rawScore = isCurrent
      ? clampedCurrent
      : Math.max(22, Math.min(98, anchorPeak + offsets[i]));

    points.push({
      month: d.toLocaleDateString('en-US', { month: 'short' }),
      fullMonth: d.toLocaleDateString('en-US', {
        month: 'short',
        year: 'numeric',
      }),
      score: rawScore,
      target: 80,
      milestone: milestones[i],
      isCurrent,
    });
  }

  const firstScore = points[0]?.score ?? clampedCurrent;
  const deltaPts = clampedCurrent - firstScore;
  const periodAverage = Math.round(
    points.reduce((sum, p) => sum + p.score, 0) / points.length
  );

  return {
    points,
    deltaPts,
    periodAverage,
  };
}

export type ComplianceIndustryId =
  | 'retail'
  | 'restaurants'
  | 'hotels'
  | 'real-estate'
  | 'professional-services'
  | 'construction'
  | 'fashion'
  | 'ecommerce'
  | 'wholesalers'
  | 'smes';

export interface IndustryBenchmarkProfile {
  id: ComplianceIndustryId;
  name: string;
  shortName: string;
  panAfricanAvg: number;
  topQuartile: number;
  cohortShare: number;
  categoryBaselines: Record<ComplianceCategory, number>;
  peerInsight: string;
}

export const INDUSTRY_BENCHMARK_PROFILES: IndustryBenchmarkProfile[] = [
  {
    id: 'retail',
    name: 'Retail & Supermarkets',
    shortName: 'Retail',
    panAfricanAvg: 71,
    topQuartile: 89,
    cohortShare: 0.18,
    categoryBaselines: {
      'VAT & e-Invoicing': 74,
      'Annual Returns & CIT': 68,
      'Payroll & WHT': 66,
      'Legal & Registration': 77,
    },
    peerInsight:
      'High-volume POS & e-invoicing retailers typically score highest on VAT/e-receipt capture while lagging slightly on monthly payroll filings.',
  },
  {
    id: 'restaurants',
    name: 'Restaurants & Hospitality',
    shortName: 'Hospitality',
    panAfricanAvg: 67,
    topQuartile: 86,
    cohortShare: 0.1,
    categoryBaselines: {
      'VAT & e-Invoicing': 69,
      'Annual Returns & CIT': 63,
      'Payroll & WHT': 62,
      'Legal & Registration': 74,
    },
    peerInsight:
      'Hospitality operators frequently face supplier receipt gaps on fresh market purchases, making input VAT documentation the main differentiator.',
  },
  {
    id: 'hotels',
    name: 'Hotels & Short-Lets',
    shortName: 'Hotels',
    panAfricanAvg: 73,
    topQuartile: 90,
    cohortShare: 0.06,
    categoryBaselines: {
      'VAT & e-Invoicing': 75,
      'Annual Returns & CIT': 71,
      'Payroll & WHT': 70,
      'Legal & Registration': 78,
    },
    peerInsight:
      'Licensed hotels maintain stronger corporate registry compliance due to tourism levies, though OTA withholding reconciliation varies.',
  },
  {
    id: 'real-estate',
    name: 'Real Estate & Property',
    shortName: 'Real Estate',
    panAfricanAvg: 74,
    topQuartile: 91,
    cohortShare: 0.07,
    categoryBaselines: {
      'VAT & e-Invoicing': 70,
      'Annual Returns & CIT': 75,
      'Payroll & WHT': 73,
      'Legal & Registration': 80,
    },
    peerInsight:
      'Property agencies lead in corporate registration and rent WHT tracking, while commercial lease VAT treatment drives peer variance.',
  },
  {
    id: 'professional-services',
    name: 'Professional Services & Consulting',
    shortName: 'Prof. Services',
    panAfricanAvg: 78,
    topQuartile: 93,
    cohortShare: 0.14,
    categoryBaselines: {
      'VAT & e-Invoicing': 79,
      'Annual Returns & CIT': 77,
      'Payroll & WHT': 76,
      'Legal & Registration': 82,
    },
    peerInsight:
      'Advisory and B2B consulting firms maintain the highest Tax Clearance readiness because enterprise clients require valid TCCs before payout.',
  },
  {
    id: 'construction',
    name: 'Construction & Contractors',
    shortName: 'Construction',
    panAfricanAvg: 64,
    topQuartile: 85,
    cohortShare: 0.09,
    categoryBaselines: {
      'VAT & e-Invoicing': 62,
      'Annual Returns & CIT': 64,
      'Payroll & WHT': 60,
      'Legal & Registration': 72,
    },
    peerInsight:
      'Subcontractor WHT remittance and site material e-invoices are the primary bottlenecks separating top-quartile contractors from industry peers.',
  },
  {
    id: 'fashion',
    name: 'Fashion & Creative Studios',
    shortName: 'Fashion',
    panAfricanAvg: 66,
    topQuartile: 86,
    cohortShare: 0.06,
    categoryBaselines: {
      'VAT & e-Invoicing': 65,
      'Annual Returns & CIT': 64,
      'Payroll & WHT': 63,
      'Legal & Registration': 73,
    },
    peerInsight:
      'Growing studios transitioning above small-business VAT thresholds often close their gap fastest by standardizing digital sales invoicing.',
  },
  {
    id: 'ecommerce',
    name: 'E-commerce & Social Commerce',
    shortName: 'E-commerce',
    panAfricanAvg: 72,
    topQuartile: 90,
    cohortShare: 0.11,
    categoryBaselines: {
      'VAT & e-Invoicing': 74,
      'Annual Returns & CIT': 70,
      'Payroll & WHT': 68,
      'Legal & Registration': 76,
    },
    peerInsight:
      'Digital merchants with automated gateway settlement sync achieve higher VAT accuracy than cash-on-delivery sellers.',
  },
  {
    id: 'wholesalers',
    name: 'Wholesalers & Distributors',
    shortName: 'Wholesale',
    panAfricanAvg: 70,
    topQuartile: 88,
    cohortShare: 0.1,
    categoryBaselines: {
      'VAT & e-Invoicing': 72,
      'Annual Returns & CIT': 69,
      'Payroll & WHT': 67,
      'Legal & Registration': 74,
    },
    peerInsight:
      'Distributors with disciplined supplier TIN/PIN verification retain full input VAT credits and outperform regional turnover benchmarks.',
  },
  {
    id: 'smes',
    name: 'Multi-Branch SMEs',
    shortName: 'Multi-Branch',
    panAfricanAvg: 81,
    topQuartile: 95,
    cohortShare: 0.09,
    categoryBaselines: {
      'VAT & e-Invoicing': 82,
      'Annual Returns & CIT': 80,
      'Payroll & WHT': 78,
      'Legal & Registration': 84,
    },
    peerInsight:
      'Multi-branch enterprises typically employ dedicated finance leads, keeping consolidated PAYE and annual CIT filings ahead of cutoff.',
  },
];

const REGION_BENCHMARK_MODIFIERS: Record<
  TaxRegionCode,
  {
    regionalAllAvg: number;
    regionalAdjustment: number;
    totalTrackedBusinesses: number;
  }
> = {
  NG: { regionalAllAvg: 69, regionalAdjustment: -2, totalTrackedBusinesses: 2640 },
  KE: { regionalAllAvg: 74, regionalAdjustment: 2, totalTrackedBusinesses: 1890 },
  GH: { regionalAllAvg: 70, regionalAdjustment: -1, totalTrackedBusinesses: 980 },
  ZA: { regionalAllAvg: 79, regionalAdjustment: 6, totalTrackedBusinesses: 1420 },
  RW: { regionalAllAvg: 76, regionalAdjustment: 4, totalTrackedBusinesses: 640 },
  CI: { regionalAllAvg: 68, regionalAdjustment: -3, totalTrackedBusinesses: 710 },
  EG: { regionalAllAvg: 72, regionalAdjustment: 1, totalTrackedBusinesses: 1150 },
};

export interface CategoryPeerComparison {
  category: ComplianceCategory;
  userScore: number;
  peerAvgScore: number;
  deltaPts: number;
  applicableCount: number;
}

export interface BenchmarkBarDatum {
  label: string;
  score: number;
  kind: 'user' | 'industryRegion' | 'regionalAll' | 'topQuartile';
}

export interface IndustryRegionalBenchmarkResult {
  industry: IndustryBenchmarkProfile;
  industryRegionAvg: number;
  regionalAllAvg: number;
  industryTopQuartile: number;
  deltaVsIndustryRegion: number;
  deltaVsRegionalAll: number;
  standingLabel: string;
  standingToneClass: string;
  estimatedPercentileLabel: string;
  peerCohortCount: number;
  categoryComparisons: CategoryPeerComparison[];
  chartData: BenchmarkBarDatum[];
}

function clampPercent(value: number): number {
  return Math.max(0, Math.min(100, Math.round(value)));
}

export function computeIndustryRegionalBenchmark(
  region: TaxRegionCode,
  regionCountry: string,
  industryId: ComplianceIndustryId,
  obligations: RegulatoryObligationItem[],
  statusMap: Record<string, ComplianceStatus>,
  userReadinessPercent: number
): IndustryRegionalBenchmarkResult {
  const industry =
    INDUSTRY_BENCHMARK_PROFILES.find((item) => item.id === industryId) ??
    INDUSTRY_BENCHMARK_PROFILES[0];
  const regionMod = REGION_BENCHMARK_MODIFIERS[region] ?? {
    regionalAllAvg: 71,
    regionalAdjustment: 0,
    totalTrackedBusinesses: 1000,
  };

  const industryRegionAvg = clampPercent(
    industry.panAfricanAvg + regionMod.regionalAdjustment
  );
  const regionalAllAvg = regionMod.regionalAllAvg;
  const industryTopQuartile = clampPercent(
    industry.topQuartile + Math.round(regionMod.regionalAdjustment * 0.5)
  );

  const clampedUser = clampPercent(userReadinessPercent);
  const deltaVsIndustryRegion = clampedUser - industryRegionAvg;
  const deltaVsRegionalAll = clampedUser - regionalAllAvg;

  let standingLabel = 'Near Peer Average';
  let standingToneClass = 'text-amber-700 dark:text-amber-400';

  if (deltaVsIndustryRegion >= 8) {
    standingLabel = 'Leading Peer Cohort';
    standingToneClass = 'text-[#4d7c0f] dark:text-[#84cc16]';
  } else if (deltaVsIndustryRegion >= 0) {
    standingLabel = 'Above Peer Average';
    standingToneClass = 'text-emerald-700 dark:text-emerald-400';
  } else if (deltaVsIndustryRegion <= -8) {
    standingLabel = 'Trailing Peer Average';
    standingToneClass = 'text-red-700 dark:text-red-400';
  }

  // Deterministic percentile estimate anchored to peer median & top quartile
  let percentileRank: number;
  if (clampedUser >= industryTopQuartile) {
    const extra = Math.min(20, Math.round((clampedUser - industryTopQuartile) * 1.4));
    percentileRank = Math.max(5, 25 - extra);
  } else if (clampedUser >= industryRegionAvg) {
    const span = Math.max(1, industryTopQuartile - industryRegionAvg);
    const ratio = (clampedUser - industryRegionAvg) / span;
    percentileRank = Math.round(50 - ratio * 25);
  } else {
    const span = Math.max(1, industryRegionAvg - 20);
    const ratio = Math.max(0, (industryRegionAvg - clampedUser) / span);
    percentileRank = Math.min(95, Math.round(50 + ratio * 42));
  }

  const estimatedPercentileLabel =
    percentileRank <= 50
      ? `Top ${percentileRank}% of peers`
      : `Bottom ${100 - percentileRank}% of peers`;

  const peerCohortCount = Math.max(
    45,
    Math.round(regionMod.totalTrackedBusinesses * industry.cohortShare)
  );

  const categories: ComplianceCategory[] = [
    'VAT & e-Invoicing',
    'Annual Returns & CIT',
    'Payroll & WHT',
    'Legal & Registration',
  ];

  const categoryComparisons: CategoryPeerComparison[] = [];

  for (const category of categories) {
    const matching = obligations.filter((item) => item.category === category);
    if (matching.length === 0) continue;

    let totalWeight = 0;
    let earnedWeight = 0;
    let applicableCount = 0;

    for (const item of matching) {
      const status = statusMap[item.id] ?? item.defaultStatus;
      if (status === 'exempt') continue;
      applicableCount += 1;
      totalWeight += item.weight;
      if (status === 'filed') {
        earnedWeight += item.weight;
      } else if (status === 'in_review') {
        earnedWeight += item.weight * 0.55;
      }
    }

    const userScore =
      totalWeight === 0 ? 100 : Math.round((earnedWeight / totalWeight) * 100);
    const peerAvgScore = clampPercent(
      industry.categoryBaselines[category] + regionMod.regionalAdjustment
    );

    categoryComparisons.push({
      category,
      userScore,
      peerAvgScore,
      deltaPts: userScore - peerAvgScore,
      applicableCount,
    });
  }

  const chartData: BenchmarkBarDatum[] = [
    {
      label: 'Your Business',
      score: clampedUser,
      kind: 'user',
    },
    {
      label: `${industry.shortName} · ${regionCountry}`,
      score: industryRegionAvg,
      kind: 'industryRegion',
    },
    {
      label: `All ${regionCountry} MSMEs`,
      score: regionalAllAvg,
      kind: 'regionalAll',
    },
    {
      label: `Top 25% ${industry.shortName}`,
      score: industryTopQuartile,
      kind: 'topQuartile',
    },
  ];

  return {
    industry,
    industryRegionAvg,
    regionalAllAvg,
    industryTopQuartile,
    deltaVsIndustryRegion,
    deltaVsRegionalAll,
    standingLabel,
    standingToneClass,
    estimatedPercentileLabel,
    peerCohortCount,
    categoryComparisons,
    chartData,
  };
}

export type StreakBadgeIconKey =
  | 'calendar'
  | 'award'
  | 'shield'
  | 'trophy'
  | 'check';

export interface ComplianceStreakBadge {
  id: string;
  title: string;
  shortThreshold: string;
  description: string;
  benefit: string;
  icon: StreakBadgeIconKey;
  earned: boolean;
  progressLabel: string;
}

export interface ComplianceStreakSummary {
  streakMonths: number;
  onTimeFilingsCount: number;
  onTimeRatePercent: number;
  streakStatus: 'champion' | 'active' | 'at_risk';
  streakStatusLabel: string;
  nextMilestoneTitle: string | null;
  monthsToNextMilestone: number;
  progressToNextPercent: number;
  earnedCount: number;
  badges: ComplianceStreakBadge[];
}

const REGION_HISTORICAL_STREAK_BASE: Record<TaxRegionCode, number> = {
  NG: 5,
  KE: 6,
  GH: 4,
  ZA: 8,
  RW: 6,
  CI: 4,
  EG: 5,
};

export function computeComplianceStreak(
  region: TaxRegionCode,
  summary: ComplianceSummary
): ComplianceStreakSummary {
  const baseMonths = REGION_HISTORICAL_STREAK_BASE[region] ?? 5;

  let liveCycleBonus = 0;
  if (
    summary.pendingCount === 0 &&
    summary.inReviewCount === 0 &&
    summary.filedCount > 0
  ) {
    // All applicable obligations filed cleanly extends the unbroken streak
    liveCycleBonus = 6;
  } else if (summary.pendingCount === 0 && summary.filedCount > 0) {
    liveCycleBonus = 2;
  } else if (summary.filedCount >= 2) {
    liveCycleBonus = 1;
  }

  const streakMonths = baseMonths + liveCycleBonus;
  const onTimeFilingsCount =
    baseMonths * 2 + summary.filedCount + (summary.pendingCount === 0 ? 1 : 0);

  const totalCheckedFilings =
    onTimeFilingsCount + summary.pendingCount;
  const onTimeRatePercent =
    totalCheckedFilings === 0
      ? 100
      : Math.round((onTimeFilingsCount / totalCheckedFilings) * 100);

  let streakStatus: ComplianceStreakSummary['streakStatus'] = 'active';
  let streakStatusLabel = 'Active Streak';

  if (summary.pendingCount === 0 && streakMonths >= 10) {
    streakStatus = 'champion';
    streakStatusLabel = 'Full-Year Discipline';
  } else if (summary.pendingCount > 0) {
    streakStatus = 'at_risk';
    streakStatusLabel = 'Action Due to Extend';
  }

  const badges: ComplianceStreakBadge[] = [
    {
      id: '3-month-starter',
      title: 'First Quarter On-Time',
      shortThreshold: '3 Mo',
      description:
        'Completed 3 consecutive monthly VAT and payroll filing cycles before statutory cutoffs.',
      benefit: 'Establishes a clean baseline trail with zero late-filing surcharges.',
      icon: 'calendar',
      earned: streakMonths >= 3,
      progressLabel:
        streakMonths >= 3 ? 'Earned' : `${streakMonths}/3 mo`,
    },
    {
      id: '6-month-disciplined',
      title: 'Half-Year Consistency',
      shortThreshold: '6 Mo',
      description:
        'Maintained 6 unbroken months of reconciled books and verified statutory returns.',
      benefit: 'Builds lender and external auditor confidence in monthly ledger discipline.',
      icon: 'award',
      earned: streakMonths >= 6,
      progressLabel:
        streakMonths >= 6 ? 'Earned' : `${streakMonths}/6 mo`,
    },
    {
      id: '9-month-audit-shield',
      title: 'Audit-Ready Shield',
      shortThreshold: '9 Mo',
      description:
        'Sustained 9 consecutive months of documented input/output tax schedules and WHT credits.',
      benefit: 'Reduces penalty exposure and streamlines Tax Clearance Certificate renewal.',
      icon: 'shield',
      earned: streakMonths >= 9,
      progressLabel:
        streakMonths >= 9 ? 'Earned' : `${streakMonths}/9 mo`,
    },
    {
      id: '12-month-annual-steward',
      title: 'Annual Compliance Steward',
      shortThreshold: '12 Mo',
      description:
        'Achieved 12 consecutive months of on-time monthly, quarterly, and annual statutory filings.',
      benefit: 'Demonstrates full-cycle financial governance across the entire fiscal year.',
      icon: 'trophy',
      earned: streakMonths >= 12,
      progressLabel:
        streakMonths >= 12 ? 'Earned' : `${streakMonths}/12 mo`,
    },
    {
      id: 'zero-backlog-custodian',
      title: 'Zero-Pending Custodian',
      shortThreshold: '0 Due',
      description:
        'Cleared every action-due tax and corporate registry obligation in the current cycle.',
      benefit: 'Zero overdue exposure across VAT, CIT, PAYE, and corporate registry.',
      icon: 'check',
      earned: summary.pendingCount === 0 && summary.filedCount > 0,
      progressLabel:
        summary.pendingCount === 0 && summary.filedCount > 0
          ? 'Earned'
          : `${summary.pendingCount} due`,
    },
  ];

  const earnedCount = badges.filter((b) => b.earned).length;

  const monthMilestones = [
    { threshold: 3, title: 'First Quarter On-Time' },
    { threshold: 6, title: 'Half-Year Consistency' },
    { threshold: 9, title: 'Audit-Ready Shield' },
    { threshold: 12, title: 'Annual Compliance Steward' },
  ];

  const nextMonthMilestone = monthMilestones.find(
    (m) => streakMonths < m.threshold
  );

  const nextMilestoneTitle = nextMonthMilestone
    ? nextMonthMilestone.title
    : summary.pendingCount > 0
    ? 'Zero-Pending Custodian'
    : null;

  const monthsToNextMilestone = nextMonthMilestone
    ? nextMonthMilestone.threshold - streakMonths
    : 0;

  const prevThreshold = nextMonthMilestone
    ? Math.max(0, nextMonthMilestone.threshold - 3)
    : 12;
  const progressToNextPercent = nextMonthMilestone
    ? Math.min(
        100,
        Math.max(
          8,
          Math.round(
            ((streakMonths - prevThreshold) /
              (nextMonthMilestone.threshold - prevThreshold)) *
              100
          )
        )
      )
    : 100;

  return {
    streakMonths,
    onTimeFilingsCount,
    onTimeRatePercent,
    streakStatus,
    streakStatusLabel,
    nextMilestoneTitle,
    monthsToNextMilestone,
    progressToNextPercent,
    earnedCount,
    badges,
  };
}



