import { TaxRegionCode } from './regionalTaxLaws';

export interface AuditAccountingEntry {
  id: string;
  region: TaxRegionCode;
  date: string;
  vendor: string;
  vendorTin?: string;
  description: string;
  category: string;
  entryType: 'expense' | 'income';
  netAmount: number;
  vatRatePercent: number;
  vatAmount: number;
  whtRatePercent: number;
  whtAmount: number;
  currency: string;
  hasReceipt: boolean;
  receiptRef?: string;
  eInvoiceRef?: string;
  documentationRequested?: boolean;
  auditNote?: string;
  remediated?: boolean;
}

export interface SuggestedAuditPatch {
  vatRatePercent?: number;
  vatAmount?: number;
  whtRatePercent?: number;
  whtAmount?: number;
  category?: string;
  eInvoiceRef?: string;
  receiptRef?: string;
  markReceiptRequested?: boolean;
  auditNote?: string;
}

export interface TaxAuditFinding {
  entryId: string;
  severity: 'ok' | 'warning' | 'critical';
  issueType:
    | 'tax_rate_mismatch'
    | 'missing_receipt'
    | 'missing_tin'
    | 'wht_omitted'
    | 'einvoice_missing'
    | 'misclassification'
    | 'compliant';
  title: string;
  explanation: string;
  statuteHint: string;
  correctionLabel: string;
  suggestedPatch: SuggestedAuditPatch;
}

export interface TaxAuditScanResult {
  overallSummary: string;
  auditRiskLevel: 'low' | 'moderate' | 'high';
  findings: TaxAuditFinding[];
  scannedAt: string;
  model: string;
}

export const INITIAL_AUDIT_LEDGER_ENTRIES: AuditAccountingEntry[] = [
  // NIGERIA (NG)
  {
    id: 'ng-ent-01',
    region: 'NG',
    date: '2026-11-18',
    vendor: 'MainOne Fiber Enterprise',
    vendorTin: '10482910-0001',
    description: 'Dedicated Lagos office broadband & cloud colocation',
    category: 'Telecoms & Utilities',
    entryType: 'expense',
    netAmount: 420000,
    vatRatePercent: 5,
    vatAmount: 21000,
    whtRatePercent: 0,
    whtAmount: 0,
    currency: 'NGN',
    hasReceipt: true,
    receiptRef: 'INV-MO-88412',
  },
  {
    id: 'ng-ent-02',
    region: 'NG',
    date: '2026-11-16',
    vendor: 'Adeyemi & Co. Brand Consultants',
    vendorTin: '',
    description: 'Q4 retail packaging design & advisory retainer',
    category: 'Professional Services',
    entryType: 'expense',
    netAmount: 650000,
    vatRatePercent: 7.5,
    vatAmount: 48750,
    whtRatePercent: 0,
    whtAmount: 0,
    currency: 'NGN',
    hasReceipt: true,
    receiptRef: 'INV-AD-204',
  },
  {
    id: 'ng-ent-03',
    region: 'NG',
    date: '2026-11-12',
    vendor: 'Kano Wholesale Packaging Ltd',
    vendorTin: '20391844-0001',
    description: 'Bulk corrugated shipping cartons (1,500 units)',
    category: 'Cost of Goods Sold',
    entryType: 'expense',
    netAmount: 380000,
    vatRatePercent: 7.5,
    vatAmount: 28500,
    whtRatePercent: 2,
    whtAmount: 7600,
    currency: 'NGN',
    hasReceipt: false,
  },
  {
    id: 'ng-ent-04',
    region: 'NG',
    date: '2026-11-09',
    vendor: 'Zenith Retail Supply Co.',
    vendorTin: '19847211-0001',
    description: 'B2B wholesale POS hardware batch #14',
    category: 'Sales Revenue',
    entryType: 'income',
    netAmount: 1450000,
    vatRatePercent: 7.5,
    vatAmount: 108750,
    whtRatePercent: 0,
    whtAmount: 0,
    currency: 'NGN',
    hasReceipt: true,
    receiptRef: 'SLS-2026-1109',
  },

  // KENYA (KE)
  {
    id: 'ke-ent-01',
    region: 'KE',
    date: '2026-11-19',
    vendor: 'Mombasa Cold-Chain Logistics',
    vendorTin: 'P051492811L',
    description: 'Refrigerated freight Nairobi–Mombasa (3 trips)',
    category: 'Logistics & Freight',
    entryType: 'expense',
    netAmount: 145000,
    vatRatePercent: 16,
    vatAmount: 23200,
    whtRatePercent: 0,
    whtAmount: 0,
    currency: 'KES',
    hasReceipt: true,
    receiptRef: 'MCL-4491',
    eInvoiceRef: '',
  },
  {
    id: 'ke-ent-02',
    region: 'KE',
    date: '2026-11-15',
    vendor: 'Rift Valley IT Security',
    vendorTin: 'P051902314K',
    description: 'Annual ERP cybersecurity penetration audit',
    category: 'Professional Services',
    entryType: 'expense',
    netAmount: 180000,
    vatRatePercent: 16,
    vatAmount: 28800,
    whtRatePercent: 0,
    whtAmount: 0,
    currency: 'KES',
    hasReceipt: true,
    receiptRef: 'RVS-902',
    eInvoiceRef: 'KRA-CU-00948217',
  },
  {
    id: 'ke-ent-03',
    region: 'KE',
    date: '2026-11-10',
    vendor: 'Westlands Stationery Hub',
    vendorTin: 'P051338190M',
    description: 'Thermal receipt rolls & office toner restock',
    category: 'Office Supplies',
    entryType: 'expense',
    netAmount: 28000,
    vatRatePercent: 8,
    vatAmount: 2240,
    whtRatePercent: 0,
    whtAmount: 0,
    currency: 'KES',
    hasReceipt: false,
    eInvoiceRef: '',
  },
  {
    id: 'ke-ent-04',
    region: 'KE',
    date: '2026-11-20',
    vendor: 'Nairobi FreshMart Supermarkets Ltd',
    vendorTin: 'P051884210Q',
    description: 'POS inventory restock & cold-chain supply batch #09',
    category: 'Sales Revenue',
    entryType: 'income',
    netAmount: 480000,
    vatRatePercent: 16,
    vatAmount: 76800,
    whtRatePercent: 0,
    whtAmount: 0,
    currency: 'KES',
    hasReceipt: true,
    receiptRef: 'SLS-KE-2041',
    eInvoiceRef: 'KRA-CU-00948901',
  },

  // GHANA (GH)
  {
    id: 'gh-ent-01',
    region: 'GH',
    date: '2026-11-19',
    vendor: 'Tema Port Clearing Agencies',
    vendorTin: 'C0048291042',
    description: 'Customs brokerage & port handling services',
    category: 'Professional Services',
    entryType: 'expense',
    netAmount: 24000,
    vatRatePercent: 15,
    vatAmount: 3600,
    whtRatePercent: 0,
    whtAmount: 0,
    currency: 'GHS',
    hasReceipt: true,
    receiptRef: 'TPC-7821',
  },
  {
    id: 'gh-ent-02',
    region: 'GH',
    date: '2026-11-14',
    vendor: 'Accra Solar Microgrids Ltd',
    vendorTin: 'C0091823114',
    description: 'Warehouse inverter battery backup maintenance',
    category: 'Repairs & Maintenance',
    entryType: 'expense',
    netAmount: 16500,
    vatRatePercent: 21.9,
    vatAmount: 3613.5,
    whtRatePercent: 5,
    whtAmount: 825,
    currency: 'GHS',
    hasReceipt: true,
    receiptRef: 'ASM-3310',
  },
  {
    id: 'gh-ent-03',
    region: 'GH',
    date: '2026-11-08',
    vendor: 'Kumasi Fleet Fuel Card',
    vendorTin: '',
    description: 'Delivery van diesel refill batch',
    category: 'Transport & Fuel',
    entryType: 'expense',
    netAmount: 9200,
    vatRatePercent: 0,
    vatAmount: 0,
    whtRatePercent: 0,
    whtAmount: 0,
    currency: 'GHS',
    hasReceipt: false,
  },
  {
    id: 'gh-ent-04',
    region: 'GH',
    date: '2026-11-20',
    vendor: 'Accra Meridian Construction Ltd',
    vendorTin: 'C0077218490',
    description: 'Structural site electrical advisory & audit milestone 2',
    category: 'Consulting Revenue',
    entryType: 'income',
    netAmount: 42000,
    vatRatePercent: 15,
    vatAmount: 6300,
    whtRatePercent: 7.5,
    whtAmount: 3150,
    currency: 'GHS',
    hasReceipt: true,
    receiptRef: 'SLS-GH-1182',
  },

  // SOUTH AFRICA (ZA)
  {
    id: 'za-ent-01',
    region: 'ZA',
    date: '2026-11-20',
    vendor: 'Cape Digital Workspace Co.',
    vendorTin: '4820194812',
    description: 'Client year-end dinner & executive hospitality',
    category: 'Meals & Entertainment',
    entryType: 'expense',
    netAmount: 14800,
    vatRatePercent: 15,
    vatAmount: 2220,
    whtRatePercent: 0,
    whtAmount: 0,
    currency: 'ZAR',
    hasReceipt: true,
    receiptRef: 'CDW-1102',
  },
  {
    id: 'za-ent-02',
    region: 'ZA',
    date: '2026-11-17',
    vendor: 'Joburg Cloud Hosting (Pty) Ltd',
    vendorTin: '4190283711',
    description: 'Monthly production server & backup cluster',
    category: 'Software & Cloud',
    entryType: 'expense',
    netAmount: 22000,
    vatRatePercent: 15,
    vatAmount: 3300,
    whtRatePercent: 0,
    whtAmount: 0,
    currency: 'ZAR',
    hasReceipt: true,
    receiptRef: 'JCH-8941',
  },
  {
    id: 'za-ent-03',
    region: 'ZA',
    date: '2026-11-11',
    vendor: 'Durban Packaging Printers',
    vendorTin: '',
    description: 'Custom retail labels (50,000 units)',
    category: 'Cost of Goods Sold',
    entryType: 'expense',
    netAmount: 31500,
    vatRatePercent: 15,
    vatAmount: 4725,
    whtRatePercent: 0,
    whtAmount: 0,
    currency: 'ZAR',
    hasReceipt: false,
  },
  {
    id: 'za-ent-04',
    region: 'ZA',
    date: '2026-11-21',
    vendor: 'Sandton Horizon Hospitality Group',
    vendorTin: '4590128473',
    description: 'Q4 multi-branch ERP reconciliation & SARS VAT201 setup',
    category: 'Professional Services Revenue',
    entryType: 'income',
    netAmount: 64000,
    vatRatePercent: 15,
    vatAmount: 9600,
    whtRatePercent: 0,
    whtAmount: 0,
    currency: 'ZAR',
    hasReceipt: true,
    receiptRef: 'SLS-ZA-3094',
  },

  // RWANDA (RW)
  {
    id: 'rw-ent-01',
    region: 'RW',
    date: '2026-11-19',
    vendor: 'Kigali Agro-Processing Supplies',
    vendorTin: '104928114',
    description: 'Food-grade stainless sorting trays',
    category: 'Equipment & Supplies',
    entryType: 'expense',
    netAmount: 2400000,
    vatRatePercent: 18,
    vatAmount: 432000,
    whtRatePercent: 0,
    whtAmount: 0,
    currency: 'RWF',
    hasReceipt: true,
    receiptRef: 'KAP-512',
    eInvoiceRef: '',
  },
  {
    id: 'rw-ent-02',
    region: 'RW',
    date: '2026-11-13',
    vendor: 'Nyarugenge Legal Chambers',
    vendorTin: '102938475',
    description: 'Commercial supplier contract review',
    category: 'Professional Services',
    entryType: 'expense',
    netAmount: 950000,
    vatRatePercent: 18,
    vatAmount: 171000,
    whtRatePercent: 0,
    whtAmount: 0,
    currency: 'RWF',
    hasReceipt: true,
    receiptRef: 'NLC-208',
    eInvoiceRef: 'EBM2-RW-991042',
  },
  {
    id: 'rw-ent-03',
    region: 'RW',
    date: '2026-11-21',
    vendor: 'Kigali Heights Retail Co.',
    vendorTin: '108841229',
    description: 'Commercial warehousing logistics & quarterly stock audit',
    category: 'Logistics & Advisory Revenue',
    entryType: 'income',
    netAmount: 3200000,
    vatRatePercent: 18,
    vatAmount: 576000,
    whtRatePercent: 0,
    whtAmount: 0,
    currency: 'RWF',
    hasReceipt: true,
    receiptRef: 'SLS-RW-772',
    eInvoiceRef: 'EBM2-RW-991880',
  },

  // COTE D'IVOIRE (CI)
  {
    id: 'ci-ent-01',
    region: 'CI',
    date: '2026-11-18',
    vendor: 'Abidjan Transit & Fret SARL',
    vendorTin: 'CI-2024-88291A',
    description: 'Port warehouse clearance & customs haulage',
    category: 'Transport & Fret (SYSCOHADA 61)',
    entryType: 'expense',
    netAmount: 850000,
    vatRatePercent: 18,
    vatAmount: 153000,
    whtRatePercent: 0,
    whtAmount: 0,
    currency: 'XOF',
    hasReceipt: true,
    receiptRef: 'ATF-4410',
  },
  {
    id: 'ci-ent-02',
    region: 'CI',
    date: '2026-11-12',
    vendor: 'Plateau Conseil Audit',
    vendorTin: '',
    description: 'Assistance comptable et clôture SYSCOHADA',
    category: 'Honoraires & Services (632)',
    entryType: 'expense',
    netAmount: 600000,
    vatRatePercent: 18,
    vatAmount: 108000,
    whtRatePercent: 0,
    whtAmount: 0,
    currency: 'XOF',
    hasReceipt: false,
  },
  {
    id: 'ci-ent-03',
    region: 'CI',
    date: '2026-11-21',
    vendor: 'Société Ivoirienne de Distribution SA',
    vendorTin: 'CI-2025-44109B',
    description: 'Prestation logistique portuaire & transit Abidjan',
    category: 'Prestations de Services (706)',
    entryType: 'income',
    netAmount: 1850000,
    vatRatePercent: 18,
    vatAmount: 333000,
    whtRatePercent: 0,
    whtAmount: 0,
    currency: 'XOF',
    hasReceipt: true,
    receiptRef: 'FCT-CI-5520',
  },

  // EGYPT (EG)
  {
    id: 'eg-ent-01',
    region: 'EG',
    date: '2026-11-20',
    vendor: 'Cairo Smart Warehouse Tech',
    vendorTin: '482-910-334',
    description: 'Barcode handheld scanners & inventory license',
    category: 'IT & Warehouse Systems',
    entryType: 'expense',
    netAmount: 68000,
    vatRatePercent: 14,
    vatAmount: 9520,
    whtRatePercent: 0,
    whtAmount: 0,
    currency: 'EGP',
    hasReceipt: true,
    receiptRef: 'CSW-774',
    eInvoiceRef: '',
  },
  {
    id: 'eg-ent-02',
    region: 'EG',
    date: '2026-11-14',
    vendor: 'Alexandria Industrial Packaging',
    vendorTin: '310-558-921',
    description: 'Export-grade corrugated boxes (3,000 units)',
    category: 'Cost of Goods Sold',
    entryType: 'expense',
    netAmount: 52000,
    vatRatePercent: 10,
    vatAmount: 5200,
    whtRatePercent: 1,
    whtAmount: 520,
    currency: 'EGP',
    hasReceipt: true,
    receiptRef: 'AIP-319',
    eInvoiceRef: 'ETA-UUID-773918204',
  },
  {
    id: 'eg-ent-03',
    region: 'EG',
    date: '2026-11-22',
    vendor: 'Nile Delta Retail Chain LLC',
    vendorTin: '519-442-810',
    description: 'Annual POS hardware rollout & cloud inventory integration',
    category: 'Sales & Implementation Revenue',
    entryType: 'income',
    netAmount: 125000,
    vatRatePercent: 14,
    vatAmount: 17500,
    whtRatePercent: 1,
    whtAmount: 1250,
    currency: 'EGP',
    hasReceipt: true,
    receiptRef: 'INV-EG-8821',
    eInvoiceRef: 'ETA-UUID-884012991',
  },
];

export function formatLedgerMoney(amount: number, currency: string): string {
  const formatted = new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount);
  return `${currency} ${formatted}`;
}
