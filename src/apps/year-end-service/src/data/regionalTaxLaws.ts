export type TaxRegionCode = 'NG' | 'KE' | 'GH' | 'ZA' | 'RW' | 'CI' | 'EG';

export type TaxTopic =
  | 'vat'
  | 'cit'
  | 'wht'
  | 'paye'
  | 'einvoicing'
  | 'penalties'
  | 'yearend';

export interface TaxRegionProfile {
  code: TaxRegionCode;
  country: string;
  flag: string;
  authorityShort: string;
  authorityFull: string;
  portalName: string;
  currency: string;
  vatRate: string;
  citStandard: string;
  sampleQuestions: string[];
  aliases: string[];
}

export interface TaxLawRule {
  id: string;
  region: TaxRegionCode;
  topic: TaxTopic;
  topicLabel: string;
  title: string;
  rateOrThreshold: string;
  filingDeadline: string;
  summary: string;
  penaltyForNonCompliance: string;
  msmeBooksAutomation: string;
  statuteCitation: string;
  keywords: string[];
}

export interface GroundedTaxAnswer {
  isTaxLawMatch: boolean;
  regionProfile?: TaxRegionProfile;
  matchedRules: TaxLawRule[];
  answerText: string;
  citations: {
    authority: string;
    statute: string;
    topic: string;
  }[];
  suggestedFollowUps: string[];
}

export const REGIONAL_TAX_PROFILES: TaxRegionProfile[] = [
  {
    code: 'NG',
    country: 'Nigeria',
    flag: '🇳🇬',
    authorityShort: 'FIRS / SIRS',
    authorityFull: 'Federal Inland Revenue Service & State IRS',
    portalName: 'FIRS TaxPro-Max',
    currency: 'NGN (₦)',
    vatRate: '7.5%',
    citStandard: '0% (<₦25M) / 20% / 30%',
    sampleQuestions: [
      'What is the Nigeria VAT rate, threshold & monthly due date?',
      'Which Nigerian companies qualify for 0% or 20% CIT?',
      'What are the FIRS penalties for late VAT or unremitted WHT?',
      'When is PAYE due to State IRS (e.g. LIRS)?',
    ],
    aliases: ['nigeria', 'nigerian', 'firs', 'lirs', 'sirs', 'lagos', 'abuja', 'taxpro', 'ngn', 'naira', 'pita', 'cita'],
  },
  {
    code: 'KE',
    country: 'Kenya',
    flag: '🇰🇪',
    authorityShort: 'KRA',
    authorityFull: 'Kenya Revenue Authority',
    portalName: 'KRA iTax & eTIMS',
    currency: 'KES',
    vatRate: '16%',
    citStandard: '30% CIT (or 1.5% TOT)',
    sampleQuestions: [
      'How does KRA eTIMS affect deductible business expenses?',
      'What is Kenya VAT rate, registration threshold & deadline?',
      'Who qualifies for Kenya Turnover Tax (TOT) vs 30% CIT?',
      'When are Kenya PAYE returns due each month?',
    ],
    aliases: ['kenya', 'kenyan', 'kra', 'etims', 'itax', 'nairobi', 'kes', 'shilling', 'tot', 'turnover tax'],
  },
  {
    code: 'GH',
    country: 'Ghana',
    flag: '🇬🇭',
    authorityShort: 'GRA',
    authorityFull: 'Ghana Revenue Authority',
    portalName: 'GRA Taxpayers Portal',
    currency: 'GHS (GH₵)',
    vatRate: '15% + 6% Levies (or 3% Flat)',
    citStandard: '25%',
    sampleQuestions: [
      'How do Ghana VAT, NHIL, GETFund & COVID levies work together?',
      'Who qualifies for the Ghana 3% VAT Flat Rate Scheme?',
      'When are GRA corporate tax and WHT filings due?',
    ],
    aliases: ['ghana', 'ghanaian', 'gra', 'accra', 'kumasi', 'ghs', 'cedi', 'nhil', 'getfund'],
  },
  {
    code: 'ZA',
    country: 'South Africa',
    flag: '🇿🇦',
    authorityShort: 'SARS',
    authorityFull: 'South African Revenue Service',
    portalName: 'SARS eFiling',
    currency: 'ZAR (R)',
    vatRate: '15%',
    citStandard: '27% (or SBC graduated)',
    sampleQuestions: [
      'What is South Africa VAT registration threshold & VAT201 due date?',
      'Do Small Business Corporations (SBC) pay lower SARS tax rates?',
      'When is SARS EMP201 payroll (PAYE/UIF/SDL) due?',
    ],
    aliases: ['south africa', 'sars', 'efiling', 'johannesburg', 'cape town', 'zar', 'rand', 'emp201', 'vat201', 'sbc'],
  },
  {
    code: 'RW',
    country: 'Rwanda',
    flag: '🇷🇼',
    authorityShort: 'RRA',
    authorityFull: 'Rwanda Revenue Authority',
    portalName: 'RRA e-Tax & EBM v2',
    currency: 'RWF',
    vatRate: '18%',
    citStandard: '28%',
    sampleQuestions: [
      'Why is RRA EBM v2 mandatory for Rwanda expense deductions?',
      'What is the Rwanda VAT rate, threshold and filing deadline?',
      'What is the Rwanda Corporate Income Tax rate and annual due date?',
    ],
    aliases: ['rwanda', 'rwandan', 'rra', 'kigali', 'rwf', 'ebm', 'rssb'],
  },
  {
    code: 'CI',
    country: "Côte d'Ivoire",
    flag: '🇨🇮',
    authorityShort: 'DGI',
    authorityFull: "Direction Générale des Impôts (Côte d'Ivoire)",
    portalName: 'e-impôts & SYSCOHADA',
    currency: 'XOF (CFA)',
    vatRate: '18%',
    citStandard: '25% BIC',
    sampleQuestions: [
      'What is the Côte d’Ivoire TVA (VAT) rate and DGI due date?',
      'How do SME tax regimes and BIC 25% work under DGI?',
      'Does MsmeBooks support SYSCOHADA year-end closing?',
    ],
    aliases: ['cote d\'ivoire', 'côte d\'ivoire', 'ivory coast', 'ivorian', 'dgi', 'abidjan', 'xof', 'cfa', 'syscohada', 'tva', 'bic', 'e-impots'],
  },
  {
    code: 'EG',
    country: 'Egypt',
    flag: '🇪🇬',
    authorityShort: 'ETA',
    authorityFull: 'Egyptian Tax Authority',
    portalName: 'ETA e-Invoice & e-Receipt',
    currency: 'EGP (E£)',
    vatRate: '14%',
    citStandard: '22.5% (or SME simplified)',
    sampleQuestions: [
      'What is the Egypt VAT rate, registration threshold and deadline?',
      'How does ETA e-Invoicing affect B2B VAT & expense claims?',
      'What simplified tax rates apply to Egyptian SMEs?',
    ],
    aliases: ['egypt', 'egyptian', 'eta', 'cairo', 'alexandria', 'egp', 'e-invoice', 'e-receipt'],
  },
];

export const TAX_LAW_RULES: TaxLawRule[] = [
  // ================= NIGERIA (FIRS / SIRS) =================
  {
    id: 'ng-vat',
    region: 'NG',
    topic: 'vat',
    topicLabel: 'Value Added Tax (VAT)',
    title: 'Nigeria 7.5% VAT Rate, ₦25M Threshold & Monthly Filing',
    rateOrThreshold: '7.5% VAT · Mandatory ≥ ₦25,000,000 annual turnover',
    filingDeadline: 'On or before the 21st day of the following month (FIRS TaxPro-Max)',
    summary:
      'Businesses with annual taxable turnover of ₦25 million or more must charge, collect, and file 7.5% VAT monthly. Businesses below ₦25M are exempt from charging or filing VAT (except voluntary registration). Basic food items, medical/pharmaceutical products, and educational materials are VAT-exempt.',
    penaltyForNonCompliance:
      'Late VAT filing attracts ₦50,000 for the first month of default and ₦25,000 for each subsequent month, plus 10% penalty and interest at CBN Monetary Policy Rate (MPR) on unremitted VAT.',
    msmeBooksAutomation:
      'Tracks the ₦25M rolling turnover threshold automatically, splits 7.5% output vs. eligible input VAT on invoices, and exports TaxPro-Max schedules ahead of the 21st.',
    statuteCitation: 'Value Added Tax Act Cap V1 LFN 2004 (as amended by Finance Acts 2019–2023)',
    keywords: ['vat', '7.5', '25m', 'threshold', 'taxpro', '21st', 'exempt', 'input', 'output'],
  },
  {
    id: 'ng-cit',
    region: 'NG',
    topic: 'cit',
    topicLabel: 'Companies Income Tax (CIT)',
    title: 'Nigeria Tiered CIT: 0% Small, 20% Medium & 30% Large',
    rateOrThreshold: '0% (<₦25M) · 20% (₦25M–₦100M) · 30% (>₦100M turnover)',
    filingDeadline: 'Within 6 months after the end of the accounting year (new companies: 18 mos from incorporation or 6 mos after first year-end)',
    summary:
      'Small businesses with gross turnover under ₦25M pay 0% CIT (though they must still file annual self-assessment returns to remain compliant). Medium companies (₦25M–₦100M) pay 20% CIT, while companies above ₦100M pay 30% CIT plus Tertiary Education Tax (3% of assessable profit).',
    penaltyForNonCompliance:
      'Late annual CIT filing incurs ₦25,000 for the first month and ₦5,000 per subsequent month, blocks Tax Clearance Certificate (TCC) issuance, and risks best-of-judgment assessments.',
    msmeBooksAutomation:
      'Classifies annual turnover tier in real time, runs the 5-step Year-End Closure to lock IFRS-compliant statements, and packages audited schedules for CIT filing.',
    statuteCitation: 'Companies Income Tax Act (CITA) Cap C21 LFN 2004 & Finance Acts',
    keywords: ['cit', 'corporate', 'company income', 'small business', '0%', '20%', '30%', 'education tax', 'tcc', 'annual return'],
  },
  {
    id: 'ng-wht',
    region: 'NG',
    topic: 'wht',
    topicLabel: 'Withholding Tax (WHT)',
    title: 'Nigeria Withholding Tax Rates, Exemptions & Remittance',
    rateOrThreshold: '2%–5% (trading/services) · 10% (rent/interest/dividends/consultancy)',
    filingDeadline: '21st day of the month following the deduction (FIRS for companies, SIRS for individuals)',
    summary:
      'Under the Deduction of Tax at Source (Withholding) Regulations 2024, corporate/SME recipients face reduced WHT rates (e.g., 2% on general supply of goods/construction for companies, 5% on professional/technical services for resident entities, 10% on rent/dividends). Small businesses (<₦25M turnover) are exempt from deducting WHT on transactions ≤ ₦2M per supplier in a month if the vendor holds a valid TIN.',
    penaltyForNonCompliance:
      'Failure to deduct or remit WHT triggers a 10% penalty per annum plus interest at CBN MPR, and failure to supply a valid vendor TIN can double the WHT rate on non-passive income.',
    msmeBooksAutomation:
      'Validates vendor TINs, calculates exact WHT deduction by service category, separates FIRS vs. State IRS schedules, and logs WHT credit notes automatically.',
    statuteCitation: 'Deduction of Tax at Source (Withholding) Regulations 2024 · FIRS',
    keywords: ['wht', 'withholding', 'tin', 'credit note', '2%', '5%', '10%', 'deduction', 'supplier'],
  },
  {
    id: 'ng-paye',
    region: 'NG',
    topic: 'paye',
    topicLabel: 'PAYE Payroll Tax',
    title: 'Nigeria PAYE Remittance & State IRS Deadlines',
    rateOrThreshold: 'Progressive 7% to 24% after Consolidated Relief Allowance (CRA)',
    filingDeadline: 'On or before the 10th day of the following month (Annual Form H1 due Jan 31)',
    summary:
      'Employers must deduct Pay-As-You-Earn (PAYE) from employee salaries after statutory reliefs (CRA, Pension, NHF, NHIS) and remit to the relevant State Internal Revenue Service (e.g., LIRS in Lagos) where employees reside.',
    penaltyForNonCompliance:
      'Late monthly remittance attracts 10% penalty plus interest; missing the January 31st annual Form H1 employer return incurs a ₦500,000 corporate statutory fine under PITA.',
    msmeBooksAutomation:
      'Generates monthly state-by-state PAYE schedules and year-end Form H1 summaries ready before the 10th and January 31st cutoffs.',
    statuteCitation: 'Personal Income Tax Act (PITA) Cap P8 LFN 2004 (as amended)',
    keywords: ['paye', 'payroll', 'lirs', 'pita', 'salary', '10th', 'form h1', 'jan 31', 'state irs'],
  },

  // ================= KENYA (KRA) =================
  {
    id: 'ke-einvoicing',
    region: 'KE',
    topic: 'einvoicing',
    topicLabel: 'KRA eTIMS Compliance',
    title: 'Kenya Mandatory eTIMS Electronic Tax Invoicing',
    rateOrThreshold: 'Applies to ALL businesses (VAT-registered and non-VAT SMEs)',
    filingDeadline: 'Real-time / prior to expense recognition for tax deductibility',
    summary:
      'Under the Tax Procedures Act & Finance Act 2023, every business in Kenya—including SMEs not registered for VAT—must transmit invoices via KRA eTIMS. Any business expenditure not backed by a valid eTIMS-generated invoice with a verifiable QR/CU number is automatically disallowed when computing taxable profit.',
    penaltyForNonCompliance:
      'Non-eTIMS supplier expenses are 100% disallowed (inflating 30% CIT liability), and failure to issue eTIMS invoices incurs a penalty of twice the tax due.',
    msmeBooksAutomation:
      'Flags supplier bills missing a valid KRA PIN or eTIMS Control Unit (CU) reference before payment and syncs eTIMS-verified expenses straight to your ledger.',
    statuteCitation: 'Tax Procedures Act (Cap 469B) & Kenya Finance Act 2023 · KRA eTIMS',
    keywords: ['etims', 'tims', 'invoice', 'disallowed', 'deductible', 'qr', 'pin', 'expense'],
  },
  {
    id: 'ke-vat',
    region: 'KE',
    topic: 'vat',
    topicLabel: 'Value Added Tax (VAT)',
    title: 'Kenya 16% VAT Rate, KES 5M Threshold & Monthly Filing',
    rateOrThreshold: '16% Standard VAT · Registration ≥ KES 5,000,000 annual turnover',
    filingDeadline: 'On or before the 20th day of the following month (KRA iTax)',
    summary:
      'Businesses supplying taxable goods or services exceeding KES 5 million in 12 months must register and charge 16% VAT (0% applies to qualifying exports and zero-rated supplies). Input VAT is only claimable if supported by an eTIMS invoice within 6 months.',
    penaltyForNonCompliance:
      'Late VAT filing attracts 5% of tax payable or KES 10,000 (whichever is higher), while late payment accrues 5% penalty plus 1% monthly interest.',
    msmeBooksAutomation:
      'Matches M-Pesa Till & Equity/KCB bank receipts directly to 16% output VAT and verifies eTIMS input VAT claims before the 20th.',
    statuteCitation: 'Value Added Tax Act No. 35 of 2013 · KRA',
    keywords: ['vat', '16%', '5m', '5 million', 'itax', '20th', 'input', 'zero rated'],
  },
  {
    id: 'ke-cit',
    region: 'KE',
    topic: 'cit',
    topicLabel: 'CIT & Turnover Tax (TOT)',
    title: 'Kenya 30% Corporate Tax vs. 1.5% SME Turnover Tax (TOT)',
    rateOrThreshold: '30% Resident CIT · 1.5% Turnover Tax (KES 1M–KES 25M gross sales)',
    filingDeadline: 'TOT: 20th monthly · Annual CIT: 6 months after financial year-end',
    summary:
      'Resident incorporated companies generally pay 30% Corporate Income Tax on net taxable profit. However, businesses with gross annual turnover between KES 1,000,000 and KES 25,000,000 can use Turnover Tax (TOT) at 1.5% of gross sales (unless they opt for standard net-profit CIT or provide exempt professional/rental services).',
    penaltyForNonCompliance:
      'Late annual CIT returns incur 5% of tax due (minimum KES 20,000 for companies); late TOT filing incurs KES 1,000 per month plus interest.',
    msmeBooksAutomation:
      'Monitors annual gross turnover against the KES 25M cap and prepares both monthly TOT schedules and IFRS-compliant annual CIT computations.',
    statuteCitation: 'Income Tax Act Cap 470 (as amended by Finance Acts) · KRA',
    keywords: ['cit', 'tot', 'turnover tax', '30%', '1.5%', '25m', '1m', 'corporate'],
  },
  {
    id: 'ke-paye',
    region: 'KE',
    topic: 'paye',
    topicLabel: 'PAYE & Payroll Statutory',
    title: 'Kenya PAYE, NSSF, SHIF & Housing Levy Deadlines',
    rateOrThreshold: 'Graduated 10%–35% PAYE · Affordable Housing Levy 1.5% (employer + employee)',
    filingDeadline: 'On or before the 9th day of the following month',
    summary:
      'Kenyan employers must deduct and remit PAYE alongside NSSF, Social Health Insurance Fund (SHIF), and the 1.5% Affordable Housing Levy via KRA iTax unified payroll filing.',
    penaltyForNonCompliance:
      'Failure to deduct or remit PAYE by the 9th attracts a 25% penalty of the tax due (or KES 10,000) plus 1% monthly interest.',
    msmeBooksAutomation:
      'Segregates payroll deductions automatically in the ledger and sets recurring compliance reminders ahead of the 9th.',
    statuteCitation: 'Income Tax Act Cap 470 & Affordable Housing Act · KRA',
    keywords: ['paye', 'payroll', '9th', 'housing levy', 'nssf', 'shif', 'salary'],
  },

  // ================= GHANA (GRA) =================
  {
    id: 'gh-vat',
    region: 'GH',
    topic: 'vat',
    topicLabel: 'VAT & Straight Levies',
    title: 'Ghana 15% VAT + NHIL, GETFund & COVID Levies (or 3% Flat Rate)',
    rateOrThreshold: '15% VAT + 2.5% NHIL + 2.5% GETFund + 1% COVID Levy (3% Flat for qualifying retailers)',
    filingDeadline: 'Last working day of the month following the accounting period',
    summary:
      'Under Ghana’s standard scheme, straight levies (2.5% NHIL, 2.5% GETFund, and 1% COVID-19 Health Recovery Levy = 6%) are charged first and are non-deductible as input tax; the 15% standard VAT is then applied on the levy-inclusive amount. Qualifying retailers/wholesalers in the GHS 200K–GHS 500K band apply the 3% VAT Flat Rate plus 1% COVID levy.',
    penaltyForNonCompliance:
      'Late filing attracts GHS 500 plus GHS 10 per day of default; late payment attracts interest at 125% of the Bank of Ghana statutory rate compounded monthly.',
    msmeBooksAutomation:
      'Automates Ghana’s cascading levy-plus-VAT math (separating deductible 15% VAT from non-deductible NHIL/GETFund/COVID levies) on every invoice.',
    statuteCitation: 'Value Added Tax Act, 2013 (Act 870) as amended · GRA',
    keywords: ['vat', 'nhil', 'getfund', 'covid', 'flat rate', '15%', '3%', 'levy', 'levies', 'deadline'],
  },
  {
    id: 'gh-cit-wht',
    region: 'GH',
    topic: 'cit',
    topicLabel: 'CIT, WHT & PAYE',
    title: 'Ghana 25% Corporate Tax, WHT & PAYE Rules',
    rateOrThreshold: '25% Standard CIT · WHT: 3% Goods / 5% Works / 7.5% Services',
    filingDeadline: 'WHT & PAYE: 15th of following month · Annual CIT: 4 months after year-end',
    summary:
      'Companies in Ghana are taxed at 25% CIT (with sector concessions for agro-processing and exports) and file annual returns within 4 months of year-end. Resident Withholding Tax applies on contracts exceeding GHS 2,000 per year (3% goods, 5% works, 7.5% services).',
    penaltyForNonCompliance:
      'Failure to file annual CIT within 4 months triggers GHS 500 + GHS 10/day penalties and prevents GRA Tax Clearance Certificate (TCC) renewal.',
    msmeBooksAutomation:
      'Applies exact 3%/5%/7.5% WHT rates per vendor contract and closes books well inside GRA’s 4-month post-year-end filing window.',
    statuteCitation: 'Income Tax Act, 2015 (Act 896) & Revenue Administration Act (Act 915) · GRA',
    keywords: ['cit', 'corporate', '25%', 'wht', 'withholding', 'paye', '15th', '4 months', 'tcc'],
  },

  // ================= SOUTH AFRICA (SARS) =================
  {
    id: 'za-vat',
    region: 'ZA',
    topic: 'vat',
    topicLabel: 'VAT & VAT201',
    title: 'South Africa 15% VAT, R1M Threshold & VAT201 Filing',
    rateOrThreshold: '15% VAT · Compulsory registration > R1,000,000 in 12 months',
    filingDeadline: '25th of the following month (or last business day via SARS eFiling)',
    summary:
      'Businesses exceeding R1 million in taxable turnover over any consecutive 12-month period must register for 15% VAT (voluntary registration is available from R50,000). Valid tax invoices showing supplier and recipient VAT numbers (over R5,000) are mandatory to claim input tax.',
    penaltyForNonCompliance:
      'Late VAT201 payment incurs an immediate 10% administrative penalty plus prescribed monthly interest.',
    msmeBooksAutomation:
      'Validates vendor VAT registration numbers on supplier bills over R5,000 and compiles eFiling-ready VAT201 output/input schedules.',
    statuteCitation: 'Value-Added Tax Act 89 of 1991 · SARS',
    keywords: ['vat', 'vat201', '15%', '1m', 'r1m', 'efiling', '25th', 'threshold', 'input'],
  },
  {
    id: 'za-cit-sbc',
    region: 'ZA',
    topic: 'cit',
    topicLabel: 'CIT & Small Business Corp (SBC)',
    title: 'South Africa 27% CIT & Graduated SBC Tax Relief',
    rateOrThreshold: '27% Standard CIT · SBCs (< R20M gross income): 0% to 27% graduated',
    filingDeadline: 'ITR14 due within 12 months of financial year-end · Provisional IRP6 twice yearly',
    summary:
      'The standard South African Corporate Income Tax rate is 27%. However, qualifying Small Business Corporations (SBCs) owned by natural persons with gross income ≤ R20 million pay 0% on the first R95,750, 7% up to R365,000, 21% up to R550,000, and 27% above that—plus accelerated asset write-offs.',
    penaltyForNonCompliance:
      'Late ITR14 or underestimated IRP6 provisional tax triggers administrative non-compliance penalties (R250–R16,000/month) and 20% underestimation penalties.',
    msmeBooksAutomation:
      'Tracks provisional tax estimates (IRP6 Period 1 & 2) from live P&L numbers and prepares clean ITR14 trial balances for your SAICA CA.',
    statuteCitation: 'Income Tax Act 58 of 1962 (Section 12E SBC) · SARS',
    keywords: ['cit', 'sbc', 'small business', '27%', 'itr14', 'irp6', 'provisional', 'turnover tax'],
  },
  {
    id: 'za-paye',
    region: 'ZA',
    topic: 'paye',
    topicLabel: 'EMP201 (PAYE/UIF/SDL)',
    title: 'South Africa Monthly EMP201 Payroll Submissions',
    rateOrThreshold: 'Progressive PAYE + 2% UIF (1%+1%) + 1% SDL (if payroll > R500k/yr)',
    filingDeadline: 'On or before the 7th day of the following month (prior business day if weekend)',
    summary:
      'Employers must submit monthly EMP201 declarations for PAYE, Unemployment Insurance Fund (UIF), and Skills Development Levy (SDL) plus bi-annual EMP501 reconciliations.',
    penaltyForNonCompliance:
      'Paying EMP201 past the 7th incurs a strict 10% late payment penalty plus statutory interest.',
    msmeBooksAutomation:
      'Posts monthly payroll liabilities cleanly to PAYE, UIF, and SDL control accounts with pre-7th compliance alerts.',
    statuteCitation: 'Fourth Schedule, Income Tax Act 58 of 1962 & Tax Administration Act · SARS',
    keywords: ['paye', 'emp201', 'emp501', 'uif', 'sdl', '7th', 'payroll'],
  },

  // ================= RWANDA (RRA) =================
  {
    id: 'rw-vat-ebm',
    region: 'RW',
    topic: 'einvoicing',
    topicLabel: 'VAT & Mandatory EBM v2',
    title: 'Rwanda 18% VAT, EBM v2 Invoicing & RWF 20M Threshold',
    rateOrThreshold: '18% VAT · Registration ≥ RWF 20M/yr (or RWF 5M/quarter)',
    filingDeadline: '15th day of the month following the tax period (monthly or quarterly)',
    summary:
      'Rwanda mandates Electronic Billing Machine (EBM v2) invoicing for all registered businesses and non-VAT taxpayers claiming deductible business expenses. Without an EBM receipt, expenses are disallowed under CIT and input VAT cannot be credited.',
    penaltyForNonCompliance:
      'Failure to issue EBM invoices can incur penalties up to 10x the evaded VAT or RWF 200,000–RWF 20,000,000 administrative fines plus temporary business closure.',
    msmeBooksAutomation:
      'Records EBM v2 receipt numbers alongside supplier bills and tracks monthly/quarterly 18% VAT declarations ahead of the 15th.',
    statuteCitation: 'Law No. 049/2023 on VAT & Tax Procedures Law No. 020/2023 · RRA',
    keywords: ['vat', 'ebm', '18%', '20m', '15th', 'invoice', 'deductible', 'rra'],
  },
  {
    id: 'rw-cit',
    region: 'RW',
    topic: 'cit',
    topicLabel: 'Corporate Income Tax',
    title: 'Rwanda 28% Corporate Income Tax & Annual Declaration',
    rateOrThreshold: '28% Standard CIT (with SME flat/lump-sum regimes under RWF 20M)',
    filingDeadline: 'Annual CIT return due March 31st following the Dec 31 fiscal year-end',
    summary:
      'Rwanda reduced its standard Corporate Income Tax rate to 28% (with further incentives for listed firms and strategic investors), alongside quarterly prepayments due June 30, Sept 30, and Dec 31.',
    penaltyForNonCompliance:
      'Late declaration attracts 20%–40% administrative surcharge plus 1.5% monthly default interest.',
    msmeBooksAutomation:
      'Automates quarterly CIT installment calculations and completes year-end closure well ahead of the March 31st RRA deadline.',
    statuteCitation: 'Law No. 027/2022 Establishing Taxes on Income · RRA',
    keywords: ['cit', '28%', 'march 31', 'quarterly', 'income tax', 'sme'],
  },

  // ================= COTE D'IVOIRE (DGI) =================
  {
    id: 'ci-tva-syscohada',
    region: 'CI',
    topic: 'vat',
    topicLabel: 'TVA & DGI e-impôts',
    title: "Côte d'Ivoire 18% TVA, BIC 25% & SYSCOHADA Compliance",
    rateOrThreshold: '18% TVA (9% reduced) · 25% Impôt BIC · SYSCOHADA Revised Framework',
    filingDeadline: 'Monthly TVA/ITS typically due by 10th–15th via e-impôts · Annual États Financiers due May/June',
    summary:
      'Businesses under the Réel Normal or Réel Simplifié regime collect 18% TVA and maintain accounts strictly aligned with the OHADA Uniform Act (SYSCOHADA Révisé). Smaller traders under threshold qualify for the Impôt Synthétique or Régime de l’Entreprenant.',
    penaltyForNonCompliance:
      'Late DGI declarations incur fixed penalties plus 5%–10% late interest on tax due, while non-SYSCOHADA financial statements are rejected by banks and DGI.',
    msmeBooksAutomation:
      'Syncs Wave and Orange Money collections directly into SYSCOHADA-mapped journals, isolates 18% TVA, and prepares DGI e-impôts & États Financiers.',
    statuteCitation: "Code Général des Impôts (CGI Côte d'Ivoire) & Acte Uniforme OHADA (SYSCOHADA)",
    keywords: ['tva', 'vat', '18%', 'bic', '25%', 'syscohada', 'ohada', 'dgi', 'e-impots', 'wave', 'orange money', 'etats financiers'],
  },

  // ================= EGYPT (ETA) =================
  {
    id: 'eg-vat-einvoice',
    region: 'EG',
    topic: 'einvoicing',
    topicLabel: 'ETA e-Invoice, VAT & CIT',
    title: 'Egypt 14% VAT, Mandatory ETA e-Invoicing & 22.5% CIT',
    rateOrThreshold: '14% VAT (≥ EGP 500K turnover) · 22.5% CIT (SME Law 152: 0.5%–1.5% simplified)',
    filingDeadline: 'VAT due within 1 month after tax period · Annual CIT due April 30',
    summary:
      'Under Egypt’s VAT Law No. 67 and Unified Tax Procedures Law, VAT-registered companies (≥ EGP 500,000 turnover) file 14% VAT monthly and must issue/receive electronic B2B e-Invoices or B2C e-Receipts on the ETA portal for expense deductibility.',
    penaltyForNonCompliance:
      'Operating without mandatory ETA e-Invoices attracts fines from EGP 20,000 to EGP 100,000 plus loss of VAT input credits and corporate expense deductions.',
    msmeBooksAutomation:
      'Matches CIB and Fawry card settlements against ETA e-Invoice/e-Receipt records and computes monthly 14% VAT and Law 152 SME tax.',
    statuteCitation: 'Egypt VAT Law No. 67 of 2016 · Unified Tax Procedures Law No. 206 of 2020 · Law 152/2020',
    keywords: ['vat', '14%', '500k', 'e-invoice', 'e-receipt', 'eta', 'cit', '22.5%', 'law 152', 'sme'],
  },
];

function detectRegionFromQuery(q: string): TaxRegionCode | undefined {
  for (const profile of REGIONAL_TAX_PROFILES) {
    if (profile.aliases.some((alias) => q.includes(alias))) {
      return profile.code;
    }
  }
  return undefined;
}

function isTaxQuery(q: string): boolean {
  const taxKeywords = [
    'tax',
    'vat',
    'tva',
    'cit',
    'wht',
    'withholding',
    'paye',
    'payroll',
    'firs',
    'kra',
    'etims',
    'gra',
    'sars',
    'rra',
    'ebm',
    'dgi',
    'eta',
    'nhil',
    'getfund',
    'syscohada',
    'penalt',
    'fine',
    'deadline',
    'due date',
    'filing',
    'threshold',
    'exempt',
    'turnover tax',
    'tcc',
    'clearance',
    'statutory',
    'authority',
    'law',
    'compliance',
    'emp201',
    'vat201',
    'taxpro',
    'itr14',
    'bic',
    'e-invoice',
    'einvoice',
    'levy',
    'levies',
    'deduct',
  ];
  return taxKeywords.some((kw) => q.includes(kw));
}

export function queryRegionalTaxLaw(
  query: string,
  selectedRegion: TaxRegionCode | 'AUTO' = 'AUTO'
): GroundedTaxAnswer {
  const q = query.toLowerCase().trim();
  const explicitRegionInQuery = detectRegionFromQuery(q);
  const effectiveRegion =
    explicitRegionInQuery || (selectedRegion !== 'AUTO' ? selectedRegion : undefined);

  const taxIntent = isTaxQuery(q) || Boolean(explicitRegionInQuery);

  if (!taxIntent && selectedRegion === 'AUTO') {
    return {
      isTaxLawMatch: false,
      matchedRules: [],
      answerText: '',
      citations: [],
      suggestedFollowUps: [],
    };
  }

  // Score candidate rules
  const pool = effectiveRegion
    ? TAX_LAW_RULES.filter((r) => r.region === effectiveRegion)
    : TAX_LAW_RULES;

  const tokens = q.split(/\s+/).filter((t) => t.length >= 2);

  const scored = pool.map((rule) => {
    let score = 0;
    if (effectiveRegion && rule.region === effectiveRegion) score += 5;

    for (const kw of rule.keywords) {
      if (q.includes(kw)) score += 6;
    }
    for (const tok of tokens) {
      if (rule.title.toLowerCase().includes(tok)) score += 2;
      if (rule.topicLabel.toLowerCase().includes(tok)) score += 3;
      if (rule.summary.toLowerCase().includes(tok)) score += 1;
      if (rule.penaltyForNonCompliance.toLowerCase().includes(tok)) score += 2;
    }

    // Topic boosts
    if ((q.includes('vat') || q.includes('tva')) && rule.topic === 'vat') score += 8;
    if ((q.includes('cit') || q.includes('corporate') || q.includes('income') || q.includes('turnover') || q.includes('sbc')) && rule.topic === 'cit') score += 8;
    if ((q.includes('wht') || q.includes('withholding')) && rule.topic === 'wht') score += 8;
    if ((q.includes('paye') || q.includes('payroll') || q.includes('salary') || q.includes('emp201')) && rule.topic === 'paye') score += 8;
    if ((q.includes('etims') || q.includes('ebm') || q.includes('e-invoice') || q.includes('einvoice') || q.includes('disallowed')) && rule.topic === 'einvoicing') score += 10;
    if (q.includes('penalt') || q.includes('fine') || q.includes('late') || q.includes('deadline')) {
      if (rule.penaltyForNonCompliance) score += 3;
    }

    return { rule, score };
  });

  scored.sort((a, b) => b.score - a.score);

  const topMatches = scored
    .filter((item) => {
      if (!taxIntent) return item.score >= 11;
      return effectiveRegion ? true : item.score >= 6;
    })
    .slice(0, effectiveRegion ? 2 : 3)
    .map((item) => item.rule);

  if (topMatches.length === 0) {
    if (!taxIntent) {
      return {
        isTaxLawMatch: false,
        matchedRules: [],
        answerText: '',
        citations: [],
        suggestedFollowUps: [],
      };
    }

    // Broad Pan-African grounded summary if no single country detected
    const broadSummary = REGIONAL_TAX_PROFILES.slice(0, 4)
      .map(
        (p) =>
          `• **${p.flag} ${p.country} (${p.authorityShort})**: VAT **${p.vatRate}** · CIT **${p.citStandard}** · Portal: ${p.portalName}`
      )
      .join('\n');

    return {
      isTaxLawMatch: true,
      matchedRules: [],
      answerText: `Here is our verified Pan-African statutory tax baseline across key jurisdictions:\n\n${broadSummary}\n\nSelect a specific country chip above (e.g., **Nigeria**, **Kenya**, **Ghana**, **South Africa**, **Rwanda**, **Côte d'Ivoire**, or **Egypt**) or name the country in your question for exact filing deadlines, penalty rules, and MsmeBooks compliance automation.`,
      citations: REGIONAL_TAX_PROFILES.slice(0, 4).map((p) => ({
        authority: `${p.country} (${p.authorityShort})`,
        statute: p.authorityFull,
        topic: 'Regional Tax Baseline',
      })),
      suggestedFollowUps: REGIONAL_TAX_PROFILES.slice(0, 3).map(
        (p) => p.sampleQuestions[0]
      ),
    };
  }

  const primaryProfile = REGIONAL_TAX_PROFILES.find(
    (p) => p.code === topMatches[0].region
  );

  const blocks = topMatches.map((rule) => {
    const profile = REGIONAL_TAX_PROFILES.find((p) => p.code === rule.region);
    return `**${profile?.flag ?? ''} ${rule.title}**\n• **Rate / Threshold**: ${rule.rateOrThreshold}\n• **Statutory Deadline**: ${rule.filingDeadline}\n• **Compliant Rule**: ${rule.summary}\n• **Penalty Risk**: ${rule.penaltyForNonCompliance}\n• **How MsmeBooks Helps**: ${rule.msmeBooksAutomation}`;
  });

  const answerText = `${
    primaryProfile
      ? `Grounded compliance guidance for **${primaryProfile.flag} ${primaryProfile.country} (${primaryProfile.authorityFull})**:\n\n`
      : 'Grounded regional tax guidance:\n\n'
  }${blocks.join('\n\n')}\n\n_Note: Statutory thresholds and finance acts are updated periodically; always verify final assessments with a licensed CPA or local tax advisor._`;

  const citations = topMatches.map((rule) => {
    const profile = REGIONAL_TAX_PROFILES.find((p) => p.code === rule.region);
    return {
      authority: `${profile?.country ?? rule.region} · ${profile?.authorityShort ?? ''}`,
      statute: rule.statuteCitation,
      topic: rule.topicLabel,
    };
  });

  return {
    isTaxLawMatch: true,
    regionProfile: primaryProfile,
    matchedRules: topMatches,
    answerText,
    citations,
    suggestedFollowUps: primaryProfile ? primaryProfile.sampleQuestions.slice(0, 3) : [],
  };
}
