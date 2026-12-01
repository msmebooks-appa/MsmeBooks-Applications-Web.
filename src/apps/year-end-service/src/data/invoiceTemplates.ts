import { TaxRegionCode } from './regionalTaxLaws';
import { AuditAccountingEntry } from './taxAuditLedger';

export type InvoiceSectorTemplateId =
  | 'retail'
  | 'professional-services'
  | 'construction'
  | 'hospitality'
  | 'logistics'
  | 'saas-digital';

export type InvoiceAccentThemeId = 'navy' | 'emerald' | 'slate' | 'amber';

export interface InvoiceAccentTheme {
  id: InvoiceAccentThemeId;
  label: string;
  hexPrimary: string;
  hexAccent: string;
  hexTint: string;
  badgeClass: string;
  headerBgClass: string;
}

export const INVOICE_ACCENT_THEMES: InvoiceAccentTheme[] = [
  {
    id: 'navy',
    label: 'MsmeBooks Blue',
    hexPrimary: '#0866FF',
    hexAccent: '#84cc16',
    hexTint: '#f1f5f9',
    badgeClass: 'bg-[#0866FF] text-white',
    headerBgClass: 'bg-[#0866FF] text-white',
  },
  {
    id: 'emerald',
    label: 'Emerald Commerce',
    hexPrimary: '#065f46',
    hexAccent: '#10b981',
    hexTint: '#ecfdf5',
    badgeClass: 'bg-emerald-800 text-white',
    headerBgClass: 'bg-emerald-900 text-white',
  },
  {
    id: 'slate',
    label: 'Executive Charcoal',
    hexPrimary: '#1e293b',
    hexAccent: '#38bdf8',
    hexTint: '#f8fafc',
    badgeClass: 'bg-slate-800 text-white',
    headerBgClass: 'bg-slate-900 text-white',
  },
  {
    id: 'amber',
    label: 'Sovereign Gold',
    hexPrimary: '#78350f',
    hexAccent: '#d97706',
    hexTint: '#fffbeb',
    badgeClass: 'bg-amber-900 text-white',
    headerBgClass: 'bg-amber-950 text-white',
  },
];

export interface InvoiceSectorTemplate {
  id: InvoiceSectorTemplateId;
  name: string;
  shortName: string;
  documentTitle: string;
  tagline: string;
  itemColumnLabel: string;
  referenceFieldLabel: string;
  defaultReferenceValue: string;
  secondaryFieldLabel: string;
  defaultSecondaryValue: string;
  defaultShowWht: boolean;
  defaultWhtPercent: number;
  defaultRetentionPercent: number;
  defaultLevyPercent: number;
  defaultLevyLabel: string;
  recommendedNotes: string;
}

export const INVOICE_SECTOR_TEMPLATES: InvoiceSectorTemplate[] = [
  {
    id: 'retail',
    name: 'Retail & Wholesale Supply',
    shortName: 'Retail & Supply',
    documentTitle: 'TAX INVOICE',
    tagline: 'SKU / batch quantities, delivery note ref & point-of-sale VAT compliance',
    itemColumnLabel: 'Item / Batch Description',
    referenceFieldLabel: 'Delivery Note / Batch Ref',
    defaultReferenceValue: 'DN-2026-1142',
    secondaryFieldLabel: 'Warehouse / Store Branch',
    defaultSecondaryValue: 'Main Distribution Hub',
    defaultShowWht: false,
    defaultWhtPercent: 0,
    defaultRetentionPercent: 0,
    defaultLevyPercent: 0,
    defaultLevyLabel: 'Statutory Levy',
    recommendedNotes:
      'Goods inspected and received in good order. Input VAT claimable only with valid tax identification & e-invoice reference.',
  },
  {
    id: 'professional-services',
    name: 'Professional Services & Consulting',
    shortName: 'Consulting',
    documentTitle: 'TAX & ADVISORY INVOICE',
    tagline: 'Milestone deliverables, WHT deduction schedule & WHT credit note tracking',
    itemColumnLabel: 'Advisory Milestone / Service',
    referenceFieldLabel: 'Engagement / Retainer Ref',
    defaultReferenceValue: 'ENG-2026-Q4',
    secondaryFieldLabel: 'Service Period',
    defaultSecondaryValue: 'Nov 2026 Billing Cycle',
    defaultShowWht: true,
    defaultWhtPercent: 5,
    defaultRetentionPercent: 0,
    defaultLevyPercent: 0,
    defaultLevyLabel: 'Statutory Levy',
    recommendedNotes:
      'Please remit Withholding Tax (WHT) directly to the statutory revenue authority and forward the WHT Credit Note within 21 days.',
  },
  {
    id: 'construction',
    name: 'Construction & Contracting',
    shortName: 'Construction',
    documentTitle: 'CONTRACTOR TAX VALUATION INVOICE',
    tagline: 'Site code, certified progress valuation, retention holdback & WHT on works',
    itemColumnLabel: 'Bill of Quantities / Works Item',
    referenceFieldLabel: 'Site / Project Code',
    defaultReferenceValue: 'SITE-PH2-09',
    secondaryFieldLabel: 'Valuation Certificate #',
    defaultSecondaryValue: 'IPC-04 (Certified)',
    defaultShowWht: true,
    defaultWhtPercent: 2,
    defaultRetentionPercent: 5,
    defaultLevyPercent: 0,
    defaultLevyLabel: 'Statutory Levy',
    recommendedNotes:
      'Progress valuation certified by Project QS. Retention fee held until Practical Completion Defect Liability Period closes.',
  },
  {
    id: 'hospitality',
    name: 'Hospitality & Short-Lets',
    shortName: 'Hospitality',
    documentTitle: 'GUEST FOLIO TAX INVOICE',
    tagline: 'Room/event charges, occupancy dates & statutory tourism/consumption levies',
    itemColumnLabel: 'Accommodation / Catering Charge',
    referenceFieldLabel: 'Folio / Booking Ref',
    defaultReferenceValue: 'FOL-2026-881',
    secondaryFieldLabel: 'Stay / Event Dates',
    defaultSecondaryValue: '18 Nov – 21 Nov 2026',
    defaultShowWht: false,
    defaultWhtPercent: 0,
    defaultRetentionPercent: 0,
    defaultLevyPercent: 5,
    defaultLevyLabel: 'Hospitality & Tourism Levy',
    recommendedNotes:
      'Includes statutory tourism/hospitality consumption levy where applicable. Thank you for hosting with us.',
  },
  {
    id: 'logistics',
    name: 'Logistics & Port Clearing',
    shortName: 'Logistics',
    documentTitle: 'FREIGHT & CLEARING TAX INVOICE',
    tagline: 'Waybill / BL number, corridor route & freight WHT compliance',
    itemColumnLabel: 'Freight Corridor / Clearing Line',
    referenceFieldLabel: 'Waybill / B/L Reference',
    defaultReferenceValue: 'AWB-772910-AF',
    secondaryFieldLabel: 'Origin → Destination',
    defaultSecondaryValue: 'Port Terminal → Inland Hub',
    defaultShowWht: true,
    defaultWhtPercent: 2,
    defaultRetentionPercent: 0,
    defaultLevyPercent: 0,
    defaultLevyLabel: 'Statutory Levy',
    recommendedNotes:
      'All statutory port/customs receipts attached in audit pack. Demurrage terms apply after 48 hours of arrival notice.',
  },
  {
    id: 'saas-digital',
    name: 'E-commerce & Digital Services',
    shortName: 'Digital & SaaS',
    documentTitle: 'ELECTRONIC TAX INVOICE',
    tagline: 'Order / subscription ID, payment gateway ref & digital VAT/e-receipt compliance',
    itemColumnLabel: 'Digital Plan / Order Item',
    referenceFieldLabel: 'Order / Gateway Settlement Ref',
    defaultReferenceValue: 'PAY-SET-99210',
    secondaryFieldLabel: 'Settlement Rail',
    defaultSecondaryValue: 'Paystack / M-Pesa / Card',
    defaultShowWht: false,
    defaultWhtPercent: 0,
    defaultRetentionPercent: 0,
    defaultLevyPercent: 0,
    defaultLevyLabel: 'Statutory Levy',
    recommendedNotes:
      'Digitally settled and auto-reconciled in MsmeBooks ledger. Electronic tax verification ID recorded below.',
  },
];

export interface RegionalTaxInvoiceSpec {
  region: TaxRegionCode;
  currency: string;
  tinLabel: string;
  vatLabel: string;
  standardVatPercent: number;
  eInvoiceAuthorityLabel: string;
  defaultVerificationPrefix: string;
  statutoryFooterNote: string;
  defaultSellerName: string;
  defaultSellerTin: string;
  defaultSellerAddress: string;
  defaultBankDetails: string;
  ghanaCascadingLeviesDefault: boolean;
}

export const REGIONAL_TAX_INVOICE_SPECS: Record<
  TaxRegionCode,
  RegionalTaxInvoiceSpec
> = {
  NG: {
    region: 'NG',
    currency: 'NGN',
    tinLabel: 'FIRS TIN',
    vatLabel: 'VAT (7.5%)',
    standardVatPercent: 7.5,
    eInvoiceAuthorityLabel: 'FIRS TaxPro-Max Schedule Ready',
    defaultVerificationPrefix: 'FIRS-TPM',
    statutoryFooterNote:
      'Issued under the Value Added Tax Act Cap V1 LFN 2004 (Finance Act 2023) & Deduction of Tax at Source (Withholding) Regulations 2024.',
    defaultSellerName: 'Apex Pan-African Enterprises Ltd',
    defaultSellerTin: '24019822-0001',
    defaultSellerAddress: '14 Adeola Odeku St, Victoria Island, Lagos, Nigeria',
    defaultBankDetails: 'Zenith Bank PLC · Acct: 1018492014 · NGN Settlement',
    ghanaCascadingLeviesDefault: false,
  },
  KE: {
    region: 'KE',
    currency: 'KES',
    tinLabel: 'KRA PIN',
    vatLabel: 'VAT (16%)',
    standardVatPercent: 16,
    eInvoiceAuthorityLabel: 'KRA eTIMS Control Unit Verified',
    defaultVerificationPrefix: 'KRA-CU',
    statutoryFooterNote:
      'Tax Invoice compliant with Kenya VAT Act No. 35 of 2013 & Tax Procedures Act (eTIMS mandatory electronic transmission).',
    defaultSellerName: 'Savannah Ridge Ventures Ltd',
    defaultSellerTin: 'P051772940K',
    defaultSellerAddress: 'Delta Corner, Westlands, Nairobi, Kenya',
    defaultBankDetails: 'KCB Bank Kenya · Acct: 1184920311 · M-Pesa Paybill 522522',
    ghanaCascadingLeviesDefault: false,
  },
  GH: {
    region: 'GH',
    currency: 'GHS',
    tinLabel: 'GRA TIN',
    vatLabel: 'Standard VAT (15%)',
    standardVatPercent: 15,
    eInvoiceAuthorityLabel: 'GRA Certified VAT Invoice',
    defaultVerificationPrefix: 'GRA-INV',
    statutoryFooterNote:
      'Complies with Ghana VAT Act, 2013 (Act 870) as amended: 2.5% NHIL, 2.5% GETFund & 1% COVID Levy applied prior to 15% Standard VAT.',
    defaultSellerName: 'Gold Coast Commerce & Advisory Ltd',
    defaultSellerTin: 'C0084910275',
    defaultSellerAddress: '28 Liberation Road, Airport Residential, Accra, Ghana',
    defaultBankDetails: 'Ecobank Ghana · Acct: 1441002938410 · MTN MoMo Merchant',
    ghanaCascadingLeviesDefault: true,
  },
  ZA: {
    region: 'ZA',
    currency: 'ZAR',
    tinLabel: 'SARS VAT Reg No.',
    vatLabel: 'VAT (15%)',
    standardVatPercent: 15,
    eInvoiceAuthorityLabel: 'SARS Section 20 Tax Invoice',
    defaultVerificationPrefix: 'SARS-INV',
    statutoryFooterNote:
      'Valid Tax Invoice issued per Section 20(4) of the South African Value-Added Tax Act 89 of 1991 (including supplier & recipient VAT numbers).',
    defaultSellerName: 'Highveld Enterprise Solutions (Pty) Ltd',
    defaultSellerTin: '4490281745',
    defaultSellerAddress: '90 Rivonia Road, Sandton, Johannesburg, South Africa',
    defaultBankDetails: 'First National Bank (FNB) · Acct: 6281904412 · Branch 250655',
    ghanaCascadingLeviesDefault: false,
  },
  RW: {
    region: 'RW',
    currency: 'RWF',
    tinLabel: 'RRA TIN',
    vatLabel: 'VAT (18%)',
    standardVatPercent: 18,
    eInvoiceAuthorityLabel: 'RRA EBM v2 Fiscal Receipt',
    defaultVerificationPrefix: 'EBM2-RW',
    statutoryFooterNote:
      'Compliant with Rwanda Law No. 049/2023 on Value Added Tax & mandatory RRA Electronic Billing Machine (EBM v2) issuance.',
    defaultSellerName: 'Virunga Supply & Services Ltd',
    defaultSellerTin: '107492811',
    defaultSellerAddress: 'KN 4 Avenue, Nyarugenge, Kigali, Rwanda',
    defaultBankDetails: 'Bank of Kigali · Acct: 00040-0692811-44 · RWF Clearing',
    ghanaCascadingLeviesDefault: false,
  },
  CI: {
    region: 'CI',
    currency: 'XOF',
    tinLabel: 'NCC (Compte Contribuable)',
    vatLabel: 'TVA (18%)',
    standardVatPercent: 18,
    eInvoiceAuthorityLabel: 'DGI Facture Normalisée / SYSCOHADA',
    defaultVerificationPrefix: 'DGI-FNE',
    statutoryFooterNote:
      "Facture Normalisée conforme au Code Général des Impôts (DGI Côte d'Ivoire) et au plan comptable SYSCOHADA Révisé.",
    defaultSellerName: 'Lagune Distribution & Services SARL',
    defaultSellerTin: 'CI-2024-771920P',
    defaultSellerAddress: 'Boulevard Valéry Giscard d’Estaing, Marcory, Abidjan',
    defaultBankDetails: 'Société Générale CI · RIB: CI008 01111 0049281029 45',
    ghanaCascadingLeviesDefault: false,
  },
  EG: {
    region: 'EG',
    currency: 'EGP',
    tinLabel: 'ETA Tax Reg #',
    vatLabel: 'VAT (14%)',
    standardVatPercent: 14,
    eInvoiceAuthorityLabel: 'ETA e-Invoice Portal UUID',
    defaultVerificationPrefix: 'ETA-UUID',
    statutoryFooterNote:
      'Issued per Egypt VAT Law No. 67 of 2016 and Unified Tax Procedures Law No. 206 of 2020 (ETA Electronic Invoice mandate).',
    defaultSellerName: 'Nile Horizon Trading & Tech SAE',
    defaultSellerTin: '449-812-703',
    defaultSellerAddress: '19 El-Horreya St, Maadi, Cairo, Egypt',
    defaultBankDetails: 'Commercial International Bank (CIB) · IBAN: EG88001000291044',
    ghanaCascadingLeviesDefault: false,
  },
};

export interface InvoiceLineItem {
  id: string;
  sourceEntryId?: string;
  description: string;
  category: string;
  quantity: number;
  unitPrice: number;
  vatRatePercent: number;
  referenceCode?: string;
}

export interface InvoiceTemplateOptions {
  showTinBlocks: boolean;
  includeWhtDeduction: boolean;
  showPaymentRails: boolean;
  showStatutorySeal: boolean;
  ghanaCascadingLevies: boolean;
  retentionPercent: number;
  sectorLevyPercent: number;
}

export interface InvoiceDraft {
  invoiceNumber: string;
  issueDate: string;
  dueDate: string;
  region: TaxRegionCode;
  currency: string;
  sectorTemplateId: InvoiceSectorTemplateId;
  accentThemeId: InvoiceAccentThemeId;
  sellerName: string;
  sellerTin: string;
  sellerAddress: string;
  sellerBankDetails: string;
  buyerName: string;
  buyerTin: string;
  buyerAddress: string;
  referenceValue: string;
  secondaryValue: string;
  eInvoiceVerificationCode: string;
  whtRatePercent: number;
  notes: string;
  items: InvoiceLineItem[];
  options: InvoiceTemplateOptions;
}

export interface InvoiceTaxTotals {
  subtotal: number;
  ghanaStraightLeviesTotal: number;
  nhilAmount: number;
  getFundAmount: number;
  covidLevyAmount: number;
  sectorLevyAmount: number;
  vatTotal: number;
  grossInvoiceTotal: number;
  whtDeductionAmount: number;
  retentionHoldbackAmount: number;
  netPayableAmount: number;
}

export interface GeneratedInvoiceRecord {
  id: string;
  createdAtISO: string;
  invoiceNumber: string;
  region: TaxRegionCode;
  sectorTemplateId: InvoiceSectorTemplateId;
  buyerName: string;
  netPayableAmount: number;
  grossInvoiceTotal: number;
  currency: string;
  itemCount: number;
  draft: InvoiceDraft;
}

export function computeInvoiceTaxTotals(draft: InvoiceDraft): InvoiceTaxTotals {
  const subtotal = draft.items.reduce(
    (sum, item) => sum + Math.max(0, item.quantity) * Math.max(0, item.unitPrice),
    0
  );

  // Ghana Standard Scheme: NHIL (2.5%) + GETFund (2.5%) + COVID (1%) = 6% on base,
  // then VAT (typically 15%) applies on (base + 6% levies).
  const applyGhanaLevies =
    draft.region === 'GH' && draft.options.ghanaCascadingLevies;

  const nhilAmount = applyGhanaLevies ? roundMoney(subtotal * 0.025) : 0;
  const getFundAmount = applyGhanaLevies ? roundMoney(subtotal * 0.025) : 0;
  const covidLevyAmount = applyGhanaLevies ? roundMoney(subtotal * 0.01) : 0;
  const ghanaStraightLeviesTotal = roundMoney(
    nhilAmount + getFundAmount + covidLevyAmount
  );

  const sectorLevyAmount =
    draft.options.sectorLevyPercent > 0
      ? roundMoney(subtotal * (draft.options.sectorLevyPercent / 100))
      : 0;

  let vatTotal = 0;
  for (const item of draft.items) {
    const lineBase = Math.max(0, item.quantity) * Math.max(0, item.unitPrice);
    const taxableBase = applyGhanaLevies ? lineBase * 1.06 : lineBase;
    vatTotal += taxableBase * (Math.max(0, item.vatRatePercent) / 100);
  }
  vatTotal = roundMoney(vatTotal);

  const grossInvoiceTotal = roundMoney(
    subtotal + ghanaStraightLeviesTotal + sectorLevyAmount + vatTotal
  );

  const whtDeductionAmount = draft.options.includeWhtDeduction
    ? roundMoney(subtotal * (Math.max(0, draft.whtRatePercent) / 100))
    : 0;

  const retentionHoldbackAmount =
    draft.options.retentionPercent > 0
      ? roundMoney(subtotal * (Math.max(0, draft.options.retentionPercent) / 100))
      : 0;

  const netPayableAmount = roundMoney(
    Math.max(0, grossInvoiceTotal - whtDeductionAmount - retentionHoldbackAmount)
  );

  return {
    subtotal: roundMoney(subtotal),
    ghanaStraightLeviesTotal,
    nhilAmount,
    getFundAmount,
    covidLevyAmount,
    sectorLevyAmount,
    vatTotal,
    grossInvoiceTotal,
    whtDeductionAmount,
    retentionHoldbackAmount,
    netPayableAmount,
  };
}

function roundMoney(value: number): number {
  return Math.round(value * 100) / 100;
}

export function buildInvoiceDraftFromEntries(
  entries: AuditAccountingEntry[],
  region: TaxRegionCode,
  sectorTemplateId: InvoiceSectorTemplateId,
  accentThemeId: InvoiceAccentThemeId = 'navy'
): InvoiceDraft {
  const regionSpec = REGIONAL_TAX_INVOICE_SPECS[region];
  const sector =
    INVOICE_SECTOR_TEMPLATES.find((s) => s.id === sectorTemplateId) ??
    INVOICE_SECTOR_TEMPLATES[0];

  const today = new Date();
  const due = new Date(today);
  due.setDate(due.getDate() + 14);

  const formatDateISO = (d: Date) => d.toISOString().slice(0, 10);

  const primaryEntry = entries[0];
  const highestWhtEntry = entries.reduce<number>(
    (max, e) => (e.whtRatePercent > max ? e.whtRatePercent : max),
    0
  );

  const items: InvoiceLineItem[] =
    entries.length > 0
      ? entries.map((entry, idx) => ({
          id: `line-${entry.id}-${idx}`,
          sourceEntryId: entry.id,
          description: entry.description,
          category: entry.category,
          quantity: 1,
          unitPrice: entry.netAmount,
          vatRatePercent:
            entry.vatRatePercent > 0
              ? entry.vatRatePercent
              : regionSpec.standardVatPercent,
          referenceCode: entry.eInvoiceRef || entry.receiptRef || undefined,
        }))
      : [
          {
            id: 'line-default-1',
            description: 'Professional accounting & advisory services',
            category: 'Advisory Revenue',
            quantity: 1,
            unitPrice: 250000,
            vatRatePercent: regionSpec.standardVatPercent,
          },
        ];

  const existingEInvoiceRef = entries.find((e) => e.eInvoiceRef)?.eInvoiceRef;
  const seqNum = String(Math.floor(1040 + (today.getDate() * 17) % 890));

  return {
    invoiceNumber: `INV-${region}-${today.getFullYear()}-${seqNum}`,
    issueDate: formatDateISO(today),
    dueDate: formatDateISO(due),
    region,
    currency: primaryEntry?.currency ?? regionSpec.currency,
    sectorTemplateId,
    accentThemeId,
    sellerName: regionSpec.defaultSellerName,
    sellerTin: regionSpec.defaultSellerTin,
    sellerAddress: regionSpec.defaultSellerAddress,
    sellerBankDetails: regionSpec.defaultBankDetails,
    buyerName: primaryEntry?.vendor ?? 'Enterprise Client Ltd',
    buyerTin: primaryEntry?.vendorTin || 'TIN-PENDING-VERIFY',
    buyerAddress: `${regionSpec.region} Commercial District`,
    referenceValue:
      primaryEntry?.receiptRef ?? sector.defaultReferenceValue,
    secondaryValue: sector.defaultSecondaryValue,
    eInvoiceVerificationCode:
      existingEInvoiceRef ||
      `${regionSpec.defaultVerificationPrefix}-${today.getFullYear()}-${seqNum}`,
    whtRatePercent:
      highestWhtEntry > 0 ? highestWhtEntry : sector.defaultWhtPercent,
    notes: sector.recommendedNotes,
    items,
    options: {
      showTinBlocks: true,
      includeWhtDeduction: sector.defaultShowWht || highestWhtEntry > 0,
      showPaymentRails: true,
      showStatutorySeal: true,
      ghanaCascadingLevies: regionSpec.ghanaCascadingLeviesDefault,
      retentionPercent: sector.defaultRetentionPercent,
      sectorLevyPercent: sector.defaultLevyPercent,
    },
  };
}
