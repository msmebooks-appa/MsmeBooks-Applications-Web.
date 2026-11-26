export interface FeatureItem {
  id: string;
  title: string;
  category: 'Core' | 'Reconciliation' | 'Compliance' | 'Operations';
  description: string;
  icon: string;
  highlight?: string;
  adoptionRate: number;
  adoptionStatus: string;
  taxQuickFact: string;
}

export const ALL_16_FEATURES: FeatureItem[] = [
  {
    id: 'smart-bookkeeping',
    title: 'Smart Bookkeeping',
    category: 'Core',
    description: 'Effortless day-to-day double-entry bookkeeping with automated general ledger postings and intelligent expense tagging.',
    icon: 'BookOpen',
    highlight: 'Automated ledger',
    adoptionRate: 97,
    adoptionStatus: 'Daily ledger teams',
    taxQuickFact:
      'Auto-tags deductible business expenses into statutory tax categories at entry, preventing overstated year-end taxable profits.',
  },
  {
    id: 'bank-reconciliation',
    title: 'Bank Reconciliation',
    category: 'Reconciliation',
    description: 'Direct integrations with African commercial banks, microfinance banks, and mobile money providers to match statements automatically.',
    icon: 'Landmark',
    highlight: 'Direct bank feeds',
    adoptionRate: 99,
    adoptionStatus: 'Auto-matched feeds',
    taxQuickFact:
      'Separates taxable revenue inflows from owner transfers and bank charges so tax filings never double-count deposits.',
  },
  {
    id: 'tax-reconciliation',
    title: 'Tax Reconciliation',
    category: 'Compliance',
    description: 'Reconcile VAT, WHT, state PAYE, and company income tax against operational records before submission.',
    icon: 'ReceiptPercent',
    highlight: 'FIRS & KRA ready',
    adoptionRate: 94,
    adoptionStatus: 'Monthly tax filers',
    taxQuickFact:
      'Cross-checks output/input VAT, WHT deductions, and state PAYE against settled bank ledgers prior to FIRS, KRA, or GRA filing.',
  },
  {
    id: 'compliance-management',
    title: 'Compliance Management',
    category: 'Compliance',
    description: 'Track statutory filing deadlines, maintain regulatory registers, and avoid costly penalties with automated alerts.',
    icon: 'ShieldCheck',
    highlight: 'Statutory calendar',
    adoptionRate: 91,
    adoptionStatus: 'On-time compliance',
    taxQuickFact:
      'Tracks country-specific statutory cutoffs—such as monthly VAT by the 21st and PAYE by the 10th—eliminating default interest penalties.',
  },
  {
    id: 'year-end-accounts',
    title: 'Year-End Accounts',
    category: 'Core',
    description: 'Structured 5-step closing pipeline: review transactions, reconcile ledgers, post year-end adjustments, and lock accounts.',
    icon: 'CalendarCheck',
    highlight: 'Audit-ready close',
    adoptionRate: 95,
    adoptionStatus: 'FY close completion',
    taxQuickFact:
      'Locks closed fiscal periods and compiles signed financial statements required for fast Tax Clearance Certificate (TCC) renewals.',
  },
  {
    id: 'financial-reporting',
    title: 'Financial Reporting',
    category: 'Core',
    description: 'Instant IFRS for SMEs compliant Profit & Loss, Balance Sheets, Cash Flow statements, and trial balances at any interval.',
    icon: 'BarChart3',
    highlight: '1-click statements',
    adoptionRate: 96,
    adoptionStatus: 'Board-ready reports',
    taxQuickFact:
      'Generates IFRS-compliant trial balances and tax provision notes in one click for revenue authority desk reviews and banks.',
  },
  {
    id: 'expense-management',
    title: 'Expense Management',
    category: 'Operations',
    description: 'Snap receipts on smartphones, extract merchant totals, and categorize expenses by branch, department, or project.',
    icon: 'CreditCard',
    highlight: 'Receipt OCR',
    adoptionRate: 92,
    adoptionStatus: 'Mobile receipt scans',
    taxQuickFact:
      'Captures vendor TIN/PIN receipts on mobile so input VAT claims and legitimate operating costs survive strict tax authority audits.',
  },
  {
    id: 'income-tracking',
    title: 'Income Tracking',
    category: 'Operations',
    description: 'Track multi-channel revenue streams including cash, bank transfers, POS terminals, and digital payment gateways.',
    icon: 'TrendingUp',
    highlight: 'Omni-channel view',
    adoptionRate: 94,
    adoptionStatus: 'Active POS & transfers',
    taxQuickFact:
      'Separates standard-rated POS/transfer revenue from zero-rated and exempt sales automatically for accurate monthly VAT returns.',
  },
  {
    id: 'invoice-management',
    title: 'Invoice Management',
    category: 'Operations',
    description: 'Issue professional branded e-invoices with payment links, track payment statuses, and automate polite WhatsApp reminders.',
    icon: 'FileText',
    highlight: 'Payment links & alerts',
    adoptionRate: 93,
    adoptionStatus: 'E-invoicing & alerts',
    taxQuickFact:
      'Embeds compliant sequential invoice numbers, itemized VAT breakdowns, and client TIN fields aligned with KRA eTIMS and FIRS rules.',
  },
  {
    id: 'accountant-collaboration',
    title: 'Accountant Collaboration',
    category: 'Core',
    description: 'Give external chartered accountants and tax consultants dedicated secure portals to review, comment, and certify entries.',
    icon: 'Users',
    highlight: 'Role-based advisor access',
    adoptionRate: 89,
    adoptionStatus: 'External CPA portals',
    taxQuickFact:
      'Allows external tax consultants to verify WHT credit notes and post compliant tax adjustments without risky spreadsheet exchanges.',
  },
  {
    id: 'multi-business-management',
    title: 'Multi-Business Management',
    category: 'Operations',
    description: 'Switch seamlessly between multiple sister entities, holding companies, or related ventures under a unified login.',
    icon: 'Layers',
    highlight: 'Single dashboard switcher',
    adoptionRate: 84,
    adoptionStatus: 'Group entity operators',
    taxQuickFact:
      'Isolates each entity’s VAT turnover threshold, corporate tax return, and inter-company balances to avoid cross-entity tax flags.',
  },
  {
    id: 'multi-branch-support',
    title: 'Multi-Branch Support',
    category: 'Operations',
    description: 'Isolate revenues and expenses by branch, warehouse, or regional outlet while consolidating group financial performance.',
    icon: 'Building2',
    highlight: 'Branch P&L segregation',
    adoptionRate: 86,
    adoptionStatus: 'Multi-outlet teams',
    taxQuickFact:
      'Segregates staff PAYE and state-level business levies by branch location while consolidating group-wide corporate income tax.',
  },
  {
    id: 'secure-cloud-accounting',
    title: 'Secure Cloud Accounting',
    category: 'Core',
    description: 'Bank-grade 256-bit encryption, continuous hourly offsite backups, and 99.99% availability accessible from anywhere.',
    icon: 'Cloud',
    highlight: 'NDPR & ISO compliant',
    adoptionRate: 98,
    adoptionStatus: 'Encrypted cloud sync',
    taxQuickFact:
      'Maintains encrypted 7-year statutory financial archives required by African tax legislation even if local devices are damaged.',
  },
  {
    id: 'financial-dashboards',
    title: 'Financial Dashboards',
    category: 'Core',
    description: 'Visual executive KPIs showing real-time cash runway, gross margins, accounts receivable aging, and burn rates at a glance.',
    icon: 'LayoutDashboard',
    highlight: 'Real-time executive KPIs',
    adoptionRate: 95,
    adoptionStatus: 'Weekly founder check-ins',
    taxQuickFact:
      'Tracks accrued VAT and CIT tax reserves separately from spendable cash so statutory remittances are always funded on time.',
  },
  {
    id: 'transaction-history',
    title: 'Transaction History',
    category: 'Operations',
    description: 'Searchable, filterable ledger history with deep audit logs tracking who made, modified, or approved every single voucher.',
    icon: 'Clock',
    highlight: 'Full immutable audit log',
    adoptionRate: 91,
    adoptionStatus: 'Audit trail lookups',
    taxQuickFact:
      'Preserves immutable timestamps, approval logs, and source attachments to resolve backdated revenue authority queries swiftly.',
  },
  {
    id: 'audit-ready-records',
    title: 'Audit-Ready Records',
    category: 'Compliance',
    description: 'Package clean supporting schedules, trial balances, and source documents ready for statutory audit teams in minutes.',
    icon: 'CheckCircle2',
    highlight: 'Pre-audit binder export',
    adoptionRate: 90,
    adoptionStatus: 'Pre-audit pack exports',
    taxQuickFact:
      'Bundles reconciled tax invoices, WHT certificates, and bank proofs into one export pack for rapid statutory audit clearance.',
  },
];

export interface ProblemChallenge {
  title: string;
  problem: string;
  consequence: string;
  authorityTrigger: string;
  penaltyImpact: string;
  solution: string;
  icon: string;
}

export interface ComplianceRealityItem {
  id: string;
  kicker: string;
  title: string;
  painSummary: string;
  authorityBullets: string[];
  penaltyHighlight: string;
  msmeBooksHelpTitle: string;
  msmeBooksHelpPoints: string[];
  outcomeMetric: string;
  variant: 'pain' | 'penalty' | 'solution';
}

export const COMPLIANCE_REALITIES: ComplianceRealityItem[] = [
  {
    id: 'unclosed-books',
    kicker: '01 · Unclosed Books & Frozen Capital',
    title: 'Operating With Open Prior-Year Ledgers Breaks Cash Clarity & Bank Financing',
    painSummary:
      'When businesses enter Q2 or Q3 without formally closing the prior fiscal year, suspense accounts swell, retained earnings stay distorted, and commercial banks immediately reject overdraft renewals, trade credit, or SME expansion loans.',
    authorityBullets: [
      'Unreconciled director drawings and supplier advances skew true taxable profit',
      'External auditors charge 2x–3x emergency clean-up fees to reconstruct 12 months of vouchers',
      'Corporate tenders and Tier-1 procurement portals disqualify bids lacking signed FY accounts',
    ],
    penaltyHighlight: 'Up to 90 days lost reconstructing receipts & blocked credit facilities',
    msmeBooksHelpTitle: 'How MsmeBooks Solves It',
    msmeBooksHelpPoints: [
      'Guided 5-Step Year-End Closure pipeline locks prior periods permanently against accidental edits',
      'Automated accruals, depreciation schedules, and opening-balance carry-forwards',
      'One-click IFRS-compliant Audit Binder with linked digital receipts ready for banks & auditors',
    ],
    outcomeMetric: 'Close FY books in < 4 days',
    variant: 'pain',
  },
  {
    id: 'authority-penalties',
    kicker: '02 · Regulatory Audits & Government Penalties',
    title: 'Late Filings, Missing Tax Proofs & Unremitted Deductions Trigger Severe Sanctions',
    painSummary:
      'Revenue authorities and corporate registrars enforce strict automated cross-checks. Even profitable businesses face compounding daily interest, disallowed VAT input claims, and sudden bank liens when bookkeeping lags behind filing calendars.',
    authorityBullets: [
      'FIRS / State IRS & GRA: 10% flat default penalty plus monthly statutory interest on late VAT, CIT & WHT',
      'KRA eTIMS & Tax Portals: Non-compliant supplier invoices automatically disallow deductible expenses',
      'Corporate Registrars (CAC / URSB) & Revenue Agencies: Blocked Tax Clearance Certificates (TCC) & account garnishment notices',
    ],
    penaltyHighlight: 'Compounding penalties, disallowed VAT credits & account restriction risk',
    msmeBooksHelpTitle: 'How MsmeBooks Protects You',
    msmeBooksHelpPoints: [
      'Real-time VAT, WHT & PAYE ledger segregation computed automatically on every invoice',
      'Pre-filing reconciliation alerts flag missing supplier TIN/PIN numbers and unremitted deductions early',
      'Statutory deadline tracker and regulator-ready export schedules for FIRS, KRA eTIMS, GRA & SARS',
    ],
    outcomeMetric: '99.4% on-time filing readiness',
    variant: 'penalty',
  },
  {
    id: 'closed-audit-clarity',
    kicker: '03 · Audit-Ready Resolution With MsmeBooks',
    title: 'Continuous Reconciliation Turns Year-End Chaos Into Verified Compliance',
    painSummary:
      'Instead of scrambling before tax deadlines, business owners and chartered accountants collaborate inside one tamper-proof ledger—reconciling bank transfers, mobile money, and statutory schedules daily.',
    authorityBullets: [
      'Every transaction carries an immutable timestamp, digital receipt attachment & audit log',
      'External accountants review adjustment journals live without emailing broken Excel files',
      'Management teams inspect true cash runway, tax provisions, and branch margins every morning',
    ],
    penaltyHighlight: 'Zero surprise audit surcharges and instant Tax Clearance readiness',
    msmeBooksHelpTitle: 'What Your Finance Team Gains',
    msmeBooksHelpPoints: [
      '98.6% automated matching across 45+ African commercial banks, M-Pesa, MTN MoMo & Wave',
      'Zero-risk role-based portal for external CPAs & statutory auditors (no withdrawal rights)',
      'Instant Profit & Loss, Balance Sheet, Trial Balance & Cash Flow statements on demand',
    ],
    outcomeMetric: '85% faster reconciliation time',
    variant: 'solution',
  },
];

export const AFRICAN_BUSINESS_CHALLENGES: ProblemChallenge[] = [
  {
    title: 'Unclosed Fiscal Years & Broken Opening Balances',
    problem: 'Carrying unreconciled prior-year suspense entries, missing credit notes, and unposted accruals into a brand new financial year.',
    consequence: 'Distorted margins hide real cash leaks while commercial banks freeze credit lines over missing signed FY statements.',
    authorityTrigger: 'CAC / Registrar Annual Return & External Audit Delays',
    penaltyImpact: 'Late annual return surcharges + rejected tender & loan underwriting',
    solution: '5-step Year-End Closure wizard seals periods cleanly and carries verified balances forward automatically.',
    icon: 'FileQuestion',
  },
  {
    title: 'Disallowed Expenses & Missing Tax Invoice Proofs',
    problem: 'Paying suppliers in cash or WhatsApp transfers without capturing valid VAT invoices, receipts, or vendor tax identification numbers.',
    consequence: 'During statutory tax audits, authorities reject undocumented costs and re-assess higher taxable profits retroactively.',
    authorityTrigger: 'KRA eTIMS / FIRS / SARS Input VAT & Expense Audits',
    penaltyImpact: '100% expense disallowance + backdated assessment surcharges',
    solution: 'Mobile receipt capture & vendor TIN verification attach compliant proof directly to every ledger entry.',
    icon: 'FileSpreadsheet',
  },
  {
    title: 'Unreconciled Bank Feeds & Unexplained POS Shortfalls',
    problem: 'Matching hundreds of daily bank transfers, POS terminal settlements, and M-Pesa/MoMo payouts manually inside brittle spreadsheets.',
    consequence: 'Duplicate supplier debits, silent bank charges, and unexplained cash variances trigger audit qualification flags.',
    authorityTrigger: 'Bank Turnover vs. Declared Revenue Mismatches',
    penaltyImpact: 'Best-of-judgment tax assessments on unexplained bank inflows',
    solution: '98.6% automatic bank & Mobile Money matching flags fee leaks and unexplained credits within seconds.',
    icon: 'RefreshCw',
  },
  {
    title: 'Late VAT, WHT & PAYE Remittance Penalties',
    problem: 'Discovering total monthly VAT, Withholding Tax, and payroll PAYE liabilities days after statutory deadlines have already passed.',
    consequence: 'Compounding default interest drains working capital and blocks Tax Clearance Certificate (TCC) renewals needed for client payouts.',
    authorityTrigger: 'FIRS / State IRS / GRA / ZRA Statutory Deadlines',
    penaltyImpact: '10% default penalty + compounding monthly interest & TCC hold',
    solution: 'Automated statutory tax buckets calculate liabilities in real time with proactive deadline alerts.',
    icon: 'AlertTriangle',
  },
  {
    title: 'Bank Account Liens & Regulatory Enforcement Notices',
    problem: 'Ignoring unresolved reconciliation gaps and estimated government tax assessments until enforcement notices reach your commercial bank.',
    consequence: 'Sudden account restriction or garnishment halts payroll, supplier settlements, and daily operations overnight.',
    authorityTrigger: 'Statutory Tax Recovery & Garnishment Orders',
    penaltyImpact: 'Operational freeze + urgent legal & accounting remediation fees',
    solution: 'Continuous audit-ready schedules provide immediate documentary defense and verified tax reconciliation.',
    icon: 'Scale',
  },
  {
    title: 'Disconnected External Accountants & Spreadsheet Chaos',
    problem: 'Emailing 14 versions of password-locked Excel sheets back and forth with external CPAs weeks before statutory filing cutoffs.',
    consequence: 'Version conflicts introduce transposition errors and force last-minute rush filings with high penalty exposure.',
    authorityTrigger: 'Pre-Filing Audit & Statutory Submission Bottlenecks',
    penaltyImpact: 'Punitive rush advisory fees + missed regulatory filing windows',
    solution: 'Real-time CPA collaboration portal with role-based permissions, live review comments, and locked audit trails.',
    icon: 'UserX',
  },
];

export const HOW_IT_WORKS_STEPS = [
  {
    step: '01',
    name: 'Connect',
    tagline: 'Connect your business financial information and organize your records.',
    details: 'Link your business bank accounts, import opening balances from spreadsheets or prior accounting software, and configure your multi-branch or single entity profiles in under 5 minutes.',
    badge: '5-Minute Setup',
    icon: 'Link2',
  },
  {
    step: '02',
    name: 'Record',
    tagline: 'Capture sales, expenses, payments and other business transactions.',
    details: 'Issue branded digital invoices, capture receipts via mobile upload, and log POS settlements. MsmeBooks automatically applies double-entry ledger logic behind the scenes.',
    badge: 'Effortless Capture',
    icon: 'FileEdit',
  },
  {
    step: '03',
    name: 'Reconcile',
    tagline: 'Match transactions and identify discrepancies automatically.',
    details: 'Our intelligent matching engine compares your bank statements against your internal receipts, flagging duplicates, unrecorded bank charges, and pending customer deposits with 98.6% precision.',
    badge: 'Automated Engine',
    icon: 'CheckCheck',
  },
  {
    step: '04',
    name: 'Report & Close',
    tagline: 'Generate financial reports, prepare for tax compliance and close your accounts with confidence.',
    details: 'Export IFRS-compliant Profit & Loss statements, review tax reconciliation for regulatory submission, and complete your year-end financial closing smoothly with your accountant.',
    badge: 'Audit-Ready Peace of Mind',
    icon: 'Award',
  },
];
