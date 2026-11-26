import { REGIONAL_TAX_PROFILES, TaxRegionCode, TaxTopic } from './regionalTaxLaws';

export type DeadlineFrequency = 'Monthly' | 'Annual' | 'Quarterly';

export interface RegionalDeadlineTemplate {
  id: string;
  region: TaxRegionCode;
  category: 'VAT' | 'PAYE' | 'WHT' | 'CIT' | 'e-Invoicing';
  topic: TaxTopic;
  title: string;
  frequency: DeadlineFrequency;
  scheduleRule:
    | { type: 'monthly-day'; dayOfMonth: number }
    | { type: 'monthly-last-business-day' }
    | { type: 'annual-date'; month: number; day: number }
    | { type: 'semi-annual-dates'; dates: Array<{ month: number; day: number }> };
  recurrenceLabel: string;
  authority: string;
  portal: string;
  timezone: string;
  summary: string;
  penaltyRisk: string;
  statuteRef: string;
  assistantQuestion: string;
}

export interface ComputedTaxDeadline extends RegionalDeadlineTemplate {
  dueDate: Date;
  dueDateISO: string;
  formattedDate: string;
  daysRemaining: number;
  urgency: 'urgent' | 'soon' | 'scheduled';
}

export const REGIONAL_DEADLINE_TEMPLATES: RegionalDeadlineTemplate[] = [
  // ================= NIGERIA =================
  {
    id: 'ng-paye-monthly',
    region: 'NG',
    category: 'PAYE',
    topic: 'paye',
    title: 'Monthly PAYE Payroll Remittance',
    frequency: 'Monthly',
    scheduleRule: { type: 'monthly-day', dayOfMonth: 10 },
    recurrenceLabel: '10th of every month',
    authority: 'State IRS (LIRS / FCT-IRS)',
    portal: 'State e-Tax Portal',
    timezone: 'Africa/Lagos',
    summary:
      'Remit monthly employee Pay-As-You-Earn (PAYE) deductions after Consolidated Relief Allowance and pension reliefs.',
    penaltyRisk: '10% penalty plus interest at CBN Monetary Policy Rate',
    statuteRef: 'Personal Income Tax Act (PITA) Cap P8 LFN 2004',
    assistantQuestion: 'When is Nigeria monthly PAYE due to State IRS and what are late penalties?',
  },
  {
    id: 'ng-vat-monthly',
    region: 'NG',
    category: 'VAT',
    topic: 'vat',
    title: 'Monthly 7.5% VAT Return & Payment',
    frequency: 'Monthly',
    scheduleRule: { type: 'monthly-day', dayOfMonth: 21 },
    recurrenceLabel: '21st of every month',
    authority: 'FIRS',
    portal: 'FIRS TaxPro-Max',
    timezone: 'Africa/Lagos',
    summary:
      'Submit monthly 7.5% output vs. eligible input VAT schedules on FIRS TaxPro-Max (mandatory for turnover ≥ ₦25M).',
    penaltyRisk: '₦50,000 first month + ₦25,000/month + 10% & CBN MPR interest',
    statuteRef: 'VAT Act Cap V1 LFN 2004 (Finance Acts)',
    assistantQuestion: 'What is the Nigeria VAT rate, threshold & monthly due date?',
  },
  {
    id: 'ng-wht-monthly',
    region: 'NG',
    category: 'WHT',
    topic: 'wht',
    title: 'Monthly Withholding Tax (WHT) Schedule',
    frequency: 'Monthly',
    scheduleRule: { type: 'monthly-day', dayOfMonth: 21 },
    recurrenceLabel: '21st of every month',
    authority: 'FIRS / State IRS',
    portal: 'TaxPro-Max & SIRS',
    timezone: 'Africa/Lagos',
    summary:
      'Remit deducted 2%–10% Withholding Tax schedules with valid supplier TIN details under the 2024 WHT Regulations.',
    penaltyRisk: '10% annual penalty plus interest; doubled rate if vendor TIN missing',
    statuteRef: 'Deduction of Tax at Source (Withholding) Regulations 2024',
    assistantQuestion: 'Explain Nigeria WHT rates, small business exemptions & 21st deadline.',
  },
  {
    id: 'ng-form-h1',
    region: 'NG',
    category: 'PAYE',
    topic: 'paye',
    title: 'Annual Employer PAYE Return (Form H1)',
    frequency: 'Annual',
    scheduleRule: { type: 'annual-date', month: 1, day: 31 },
    recurrenceLabel: 'January 31 annually',
    authority: 'State IRS',
    portal: 'State e-Tax Portal',
    timezone: 'Africa/Lagos',
    summary:
      'File prior-year total emoluments and cumulative PAYE deductions schedule for every resident employee.',
    penaltyRisk: '₦500,000 statutory corporate penalty for missed Form H1 filing',
    statuteRef: 'Personal Income Tax Act (PITA) Section 81(2)',
    assistantQuestion: 'What is the Nigeria January 31 Form H1 employer return penalty?',
  },
  {
    id: 'ng-cit-annual',
    region: 'NG',
    category: 'CIT',
    topic: 'cit',
    title: 'Annual CIT Self-Assessment (Dec FYE)',
    frequency: 'Annual',
    scheduleRule: { type: 'annual-date', month: 6, day: 30 },
    recurrenceLabel: 'June 30 (6 mos post-FYE)',
    authority: 'FIRS',
    portal: 'FIRS TaxPro-Max',
    timezone: 'Africa/Lagos',
    summary:
      'Submit audited financial statements and annual Companies Income Tax return (0% small, 20% medium, 30% large tier).',
    penaltyRisk: '₦25,000 month 1 + ₦5,000/month & blocked Tax Clearance Certificate',
    statuteRef: 'Companies Income Tax Act (CITA) Cap C21',
    assistantQuestion: 'Which Nigerian companies qualify for 0% or 20% CIT?',
  },

  // ================= KENYA =================
  {
    id: 'ke-paye-monthly',
    region: 'KE',
    category: 'PAYE',
    topic: 'paye',
    title: 'Monthly PAYE, NSSF, SHIF & Housing Levy',
    frequency: 'Monthly',
    scheduleRule: { type: 'monthly-day', dayOfMonth: 9 },
    recurrenceLabel: '9th of every month',
    authority: 'KRA',
    portal: 'KRA iTax Unified Payroll',
    timezone: 'Africa/Nairobi',
    summary:
      'File unified monthly payroll return covering graduated PAYE, NSSF, SHIF, and 1.5% Affordable Housing Levy.',
    penaltyRisk: '25% of tax due (or KES 10,000) + 1% monthly interest',
    statuteRef: 'Income Tax Act Cap 470 & Affordable Housing Act',
    assistantQuestion: 'When are Kenya PAYE, SHIF and Housing Levy returns due each month?',
  },
  {
    id: 'ke-vat-monthly',
    region: 'KE',
    category: 'VAT',
    topic: 'vat',
    title: 'Monthly 16% VAT & eTIMS Input Claim',
    frequency: 'Monthly',
    scheduleRule: { type: 'monthly-day', dayOfMonth: 20 },
    recurrenceLabel: '20th of every month',
    authority: 'KRA',
    portal: 'KRA iTax & eTIMS',
    timezone: 'Africa/Nairobi',
    summary:
      'Submit 16% VAT return backed by verifiable eTIMS Control Unit (CU) supplier invoices (mandatory ≥ KES 5M/yr).',
    penaltyRisk: '5% of tax due or KES 10,000 minimum + 1% monthly interest',
    statuteRef: 'VAT Act No. 35 of 2013 & Tax Procedures Act',
    assistantQuestion: 'What is Kenya VAT rate, eTIMS requirement & monthly deadline?',
  },
  {
    id: 'ke-tot-monthly',
    region: 'KE',
    category: 'CIT',
    topic: 'cit',
    title: 'Monthly 1.5% SME Turnover Tax (TOT)',
    frequency: 'Monthly',
    scheduleRule: { type: 'monthly-day', dayOfMonth: 20 },
    recurrenceLabel: '20th of every month',
    authority: 'KRA',
    portal: 'KRA iTax',
    timezone: 'Africa/Nairobi',
    summary:
      'Remit 1.5% Turnover Tax on gross monthly sales for qualifying MSMEs (KES 1M–KES 25M annual turnover).',
    penaltyRisk: 'KES 1,000/month late filing fee + 5% late payment penalty',
    statuteRef: 'Income Tax Act Cap 470 Section 12C',
    assistantQuestion: 'Who qualifies for Kenya Turnover Tax (TOT) vs 30% CIT?',
  },
  {
    id: 'ke-cit-annual',
    region: 'KE',
    category: 'CIT',
    topic: 'cit',
    title: 'Annual Corporate Income Tax Return (Dec FYE)',
    frequency: 'Annual',
    scheduleRule: { type: 'annual-date', month: 6, day: 30 },
    recurrenceLabel: 'June 30 (6 mos post-FYE)',
    authority: 'KRA',
    portal: 'KRA iTax',
    timezone: 'Africa/Nairobi',
    summary:
      'File annual 30% CIT self-assessment return backed strictly by eTIMS-transmitted deductible expenditure schedules.',
    penaltyRisk: '5% of tax due (min KES 20,000 for companies) + 1% interest',
    statuteRef: 'Income Tax Act Cap 470',
    assistantQuestion: 'How does KRA eTIMS affect annual corporate tax deductions?',
  },

  // ================= GHANA =================
  {
    id: 'gh-paye-wht',
    region: 'GH',
    category: 'WHT',
    topic: 'cit',
    title: 'Monthly PAYE & Withholding Tax (WHT)',
    frequency: 'Monthly',
    scheduleRule: { type: 'monthly-day', dayOfMonth: 15 },
    recurrenceLabel: '15th of every month',
    authority: 'GRA',
    portal: 'GRA Taxpayers Portal',
    timezone: 'Africa/Accra',
    summary:
      'Remit employee PAYE and resident WHT deductions (3% goods, 5% works, 7.5% services) for contracts > GHS 2,000/yr.',
    penaltyRisk: 'GHS 500 + GHS 10/day default + 125% BoG statutory interest',
    statuteRef: 'Income Tax Act, 2015 (Act 896) & Act 915',
    assistantQuestion: 'When are GRA corporate tax, PAYE and WHT filings due?',
  },
  {
    id: 'gh-vat-monthly',
    region: 'GH',
    category: 'VAT',
    topic: 'vat',
    title: 'Monthly VAT, NHIL, GETFund & COVID Levies',
    frequency: 'Monthly',
    scheduleRule: { type: 'monthly-last-business-day' },
    recurrenceLabel: 'Last working day of month',
    authority: 'GRA',
    portal: 'GRA Taxpayers Portal',
    timezone: 'Africa/Accra',
    summary:
      'Submit cascading 15% VAT + 6% straight levies (NHIL, GETFund, COVID) or 3% Flat Rate returns via GRA portal.',
    penaltyRisk: 'GHS 500 + GHS 10/day + compounded monthly BoG interest',
    statuteRef: 'Value Added Tax Act, 2013 (Act 870)',
    assistantQuestion: 'How do Ghana VAT, NHIL, GETFund & COVID levies work together?',
  },
  {
    id: 'gh-cit-annual',
    region: 'GH',
    category: 'CIT',
    topic: 'cit',
    title: 'Annual 25% Corporate Tax Return (Dec FYE)',
    frequency: 'Annual',
    scheduleRule: { type: 'annual-date', month: 4, day: 30 },
    recurrenceLabel: 'April 30 (4 mos post-FYE)',
    authority: 'GRA',
    portal: 'GRA Taxpayers Portal',
    timezone: 'Africa/Accra',
    summary:
      'Submit audited financial statements and annual 25% Corporate Income Tax return within 4 months of year-end.',
    penaltyRisk: 'GHS 500 + GHS 10/day & blocked Tax Clearance Certificate',
    statuteRef: 'Income Tax Act, 2015 (Act 896)',
    assistantQuestion: 'What is the Ghana annual CIT deadline and TCC impact?',
  },

  // ================= SOUTH AFRICA =================
  {
    id: 'za-emp201',
    region: 'ZA',
    category: 'PAYE',
    topic: 'paye',
    title: 'Monthly EMP201 Payroll (PAYE, UIF & SDL)',
    frequency: 'Monthly',
    scheduleRule: { type: 'monthly-day', dayOfMonth: 7 },
    recurrenceLabel: '7th of every month',
    authority: 'SARS',
    portal: 'SARS eFiling',
    timezone: 'Africa/Johannesburg',
    summary:
      'Declare and remit monthly employee PAYE, 2% UIF (1% employer + 1% employee), and 1% SDL contributions.',
    penaltyRisk: 'Strict 10% late payment penalty + prescribed monthly interest',
    statuteRef: 'Fourth Schedule, Income Tax Act 58 of 1962',
    assistantQuestion: 'When is SARS EMP201 payroll (PAYE/UIF/SDL) due?',
  },
  {
    id: 'za-vat201',
    region: 'ZA',
    category: 'VAT',
    topic: 'vat',
    title: 'Monthly / Bi-Monthly VAT201 Return',
    frequency: 'Monthly',
    scheduleRule: { type: 'monthly-day', dayOfMonth: 25 },
    recurrenceLabel: '25th (or last business day on eFiling)',
    authority: 'SARS',
    portal: 'SARS eFiling',
    timezone: 'Africa/Johannesburg',
    summary:
      'File 15% VAT201 output/input schedules (compulsory > R1M turnover) with verified supplier VAT invoice numbers.',
    penaltyRisk: '10% administrative late penalty + prescribed SARS interest',
    statuteRef: 'Value-Added Tax Act 89 of 1991',
    assistantQuestion: 'What is South Africa VAT registration threshold & VAT201 due date?',
  },
  {
    id: 'za-irp6',
    region: 'ZA',
    category: 'CIT',
    topic: 'cit',
    title: 'Provisional Tax IRP6 (Period 1 & 2)',
    frequency: 'Quarterly',
    scheduleRule: {
      type: 'semi-annual-dates',
      dates: [
        { month: 2, day: 28 },
        { month: 8, day: 31 },
      ],
    },
    recurrenceLabel: 'Feb 28 & Aug 31 (Feb FYE)',
    authority: 'SARS',
    portal: 'SARS eFiling',
    timezone: 'Africa/Johannesburg',
    summary:
      'Submit semi-annual provisional tax estimates for 27% CIT or graduated Small Business Corporation (SBC) brackets.',
    penaltyRisk: 'R250–R16,000/month admin penalty + 20% underestimation fine',
    statuteRef: 'Income Tax Act 58 of 1962 (Section 12E SBC)',
    assistantQuestion: 'Do Small Business Corporations (SBC) pay lower SARS tax rates?',
  },

  // ================= RWANDA =================
  {
    id: 'rw-vat-ebm',
    region: 'RW',
    category: 'e-Invoicing',
    topic: 'einvoicing',
    title: '18% VAT & EBM v2 Declaration',
    frequency: 'Monthly',
    scheduleRule: { type: 'monthly-day', dayOfMonth: 15 },
    recurrenceLabel: '15th of following month',
    authority: 'RRA',
    portal: 'RRA e-Tax & EBM v2',
    timezone: 'Africa/Kigali',
    summary:
      'Submit monthly/quarterly 18% VAT declarations backed by mandatory Electronic Billing Machine (EBM v2) receipts.',
    penaltyRisk: 'Up to 10x evaded VAT or RWF 200K–20M administrative fines',
    statuteRef: 'Law No. 049/2023 on VAT & Law No. 020/2023',
    assistantQuestion: 'Why is RRA EBM v2 mandatory for Rwanda expense deductions?',
  },
  {
    id: 'rw-cit-annual',
    region: 'RW',
    category: 'CIT',
    topic: 'cit',
    title: 'Annual 28% Corporate Income Tax Declaration',
    frequency: 'Annual',
    scheduleRule: { type: 'annual-date', month: 3, day: 31 },
    recurrenceLabel: 'March 31 annually',
    authority: 'RRA',
    portal: 'RRA e-Tax',
    timezone: 'Africa/Kigali',
    summary:
      'File annual 28% CIT return reconciled against quarterly prepayments and EBM-verified deductible operating costs.',
    penaltyRisk: '20%–40% administrative surcharge + 1.5% monthly interest',
    statuteRef: 'Law No. 027/2022 Establishing Taxes on Income',
    assistantQuestion: 'What is the Rwanda Corporate Income Tax rate and annual due date?',
  },

  // ================= COTE D'IVOIRE =================
  {
    id: 'ci-tva-monthly',
    region: 'CI',
    category: 'VAT',
    topic: 'vat',
    title: 'Monthly 18% TVA & ITS Declaration',
    frequency: 'Monthly',
    scheduleRule: { type: 'monthly-day', dayOfMonth: 15 },
    recurrenceLabel: '15th of every month',
    authority: 'DGI',
    portal: 'e-impôts Portal',
    timezone: 'Africa/Abidjan',
    summary:
      'File monthly 18% TVA and payroll ITS returns on e-impôts reconciled to SYSCOHADA Révisé ledger accounts.',
    penaltyRisk: 'Fixed late fee + 5%–10% monthly default interest',
    statuteRef: "Code Général des Impôts (CGI Côte d'Ivoire)",
    assistantQuestion: 'What is the Côte d’Ivoire TVA (VAT) rate and DGI due date?',
  },
  {
    id: 'ci-etats-financiers',
    region: 'CI',
    category: 'CIT',
    topic: 'cit',
    title: 'Annual SYSCOHADA États Financiers & BIC',
    frequency: 'Annual',
    scheduleRule: { type: 'annual-date', month: 5, day: 31 },
    recurrenceLabel: 'May 31 annually',
    authority: 'DGI',
    portal: 'e-impôts & SYSCOHADA',
    timezone: 'Africa/Abidjan',
    summary:
      'Submit certified SYSCOHADA financial statements and annual 25% Impôt BIC corporate return to DGI.',
    penaltyRisk: 'Rejection of non-SYSCOHADA accounts & statutory late surcharges',
    statuteRef: 'Acte Uniforme OHADA (SYSCOHADA Révisé)',
    assistantQuestion: 'Does MsmeBooks support SYSCOHADA year-end closing for DGI?',
  },

  // ================= EGYPT =================
  {
    id: 'eg-vat-monthly',
    region: 'EG',
    category: 'e-Invoicing',
    topic: 'einvoicing',
    title: 'Monthly 14% VAT & ETA e-Invoice Return',
    frequency: 'Monthly',
    scheduleRule: { type: 'monthly-last-business-day' },
    recurrenceLabel: 'End of following month',
    authority: 'ETA',
    portal: 'ETA e-Invoice & Tax Portal',
    timezone: 'Africa/Cairo',
    summary:
      'File monthly 14% VAT return reconciled against mandatory B2B e-Invoices and B2C e-Receipts on the ETA portal.',
    penaltyRisk: 'EGP 20,000–EGP 100,000 fines + disallowed VAT input credits',
    statuteRef: 'Egypt VAT Law No. 67 of 2016 & Law No. 206 of 2020',
    assistantQuestion: 'How does ETA e-Invoicing affect Egypt B2B VAT & expense claims?',
  },
  {
    id: 'eg-cit-annual',
    region: 'EG',
    category: 'CIT',
    topic: 'cit',
    title: 'Annual 22.5% CIT / SME Law 152 Return',
    frequency: 'Annual',
    scheduleRule: { type: 'annual-date', month: 4, day: 30 },
    recurrenceLabel: 'April 30 annually',
    authority: 'ETA',
    portal: 'ETA e-Tax Portal',
    timezone: 'Africa/Cairo',
    summary:
      'Submit annual Corporate Income Tax return (22.5% standard or 0.5%–1.5% simplified SME Law 152 turnover rate).',
    penaltyRisk: 'Administrative late filing fines + statutory monthly delay interest',
    statuteRef: 'Egypt Income Tax Law No. 91 of 2005 & Law 152/2020',
    assistantQuestion: 'What simplified tax rates apply to Egyptian SMEs under Law 152?',
  },
];

function startOfLocalDay(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

function getLastBusinessDayOfMonth(year: number, monthZeroIndexed: number): Date {
  const lastDay = new Date(year, monthZeroIndexed + 1, 0);
  const dow = lastDay.getDay();
  if (dow === 6) {
    lastDay.setDate(lastDay.getDate() - 1);
  } else if (dow === 0) {
    lastDay.setDate(lastDay.getDate() - 2);
  }
  return lastDay;
}

function resolveNextOccurrence(
  rule: RegionalDeadlineTemplate['scheduleRule'],
  refDate: Date
): Date {
  const today = startOfLocalDay(refDate);
  const year = today.getFullYear();
  const month = today.getMonth();

  if (rule.type === 'monthly-day') {
    const candidateThisMonth = new Date(year, month, rule.dayOfMonth);
    if (candidateThisMonth >= today) {
      return candidateThisMonth;
    }
    return new Date(year, month + 1, rule.dayOfMonth);
  }

  if (rule.type === 'monthly-last-business-day') {
    const candidateThisMonth = getLastBusinessDayOfMonth(year, month);
    if (candidateThisMonth >= today) {
      return candidateThisMonth;
    }
    return getLastBusinessDayOfMonth(year, month + 1);
  }

  if (rule.type === 'annual-date') {
    const candidateThisYear = new Date(year, rule.month - 1, rule.day);
    if (candidateThisYear >= today) {
      return candidateThisYear;
    }
    return new Date(year + 1, rule.month - 1, rule.day);
  }

  // semi-annual-dates
  const candidates: Date[] = [];
  for (const d of rule.dates) {
    candidates.push(new Date(year, d.month - 1, d.day));
    candidates.push(new Date(year + 1, d.month - 1, d.day));
  }
  const upcoming = candidates
    .filter((d) => d >= today)
    .sort((a, b) => a.getTime() - b.getTime());
  return upcoming[0];
}

function toISODateLocal(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getUpcomingDeadlinesForRegion(
  region: TaxRegionCode,
  referenceDate: Date = new Date()
): ComputedTaxDeadline[] {
  const today = startOfLocalDay(referenceDate);
  const templates = REGIONAL_DEADLINE_TEMPLATES.filter((item) => item.region === region);

  return templates
    .map((template) => {
      const dueDate = resolveNextOccurrence(template.scheduleRule, today);
      const diffMs = dueDate.getTime() - today.getTime();
      const daysRemaining = Math.max(0, Math.round(diffMs / (1000 * 60 * 60 * 24)));
      const urgency: ComputedTaxDeadline['urgency'] =
        daysRemaining <= 7 ? 'urgent' : daysRemaining <= 21 ? 'soon' : 'scheduled';

      const formattedDate = dueDate.toLocaleDateString('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });

      return {
        ...template,
        dueDate,
        dueDateISO: toISODateLocal(dueDate),
        formattedDate,
        daysRemaining,
        urgency,
      };
    })
    .sort((a, b) => a.dueDate.getTime() - b.dueDate.getTime());
}

export function getRegionProfile(region: TaxRegionCode) {
  return REGIONAL_TAX_PROFILES.find((p) => p.code === region) || REGIONAL_TAX_PROFILES[0];
}
