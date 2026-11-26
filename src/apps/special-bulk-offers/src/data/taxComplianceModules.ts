import {
  BillingCycle,
  BusinessModule,
  CurrencyConfig,
  TaxComplianceTierOption,
} from '../types';
import { convertFromNGN } from '../utils/pricingEngine';

export const TAX_COMPLIANCE_CATEGORY_ID = 'tax_compliance';
export const TAX_COMPLIANCE_CATEGORY_NAME = 'Africa & Global Tax Compliance';
export const DEFAULT_TAX_TIER_ID = 'sme-500';

/**
 * Generates tiered SME and Enterprise volume/bulk invoice pricing options
 * with both Monthly and Yearly (20% annual prepay discount) schedules.
 */
export function buildTaxCompliancePlans(): TaxComplianceTierOption[] {
  return [
    // SME Business Tiers
    {
      id: 'sme-500',
      segment: 'sme',
      tierName: 'SME Starter (500)',
      shortVolumeLabel: '500/mo',
      invoiceVolume: 'Up to 500 e-invoices/mo',
      monthlyInvoiceCap: 500,
      monthlyPriceNGN: 15000,   // $10.00/mo
      annualPriceNGN: 144000,   // $96.00/yr (20% off)
    },
    {
      id: 'sme-2500',
      segment: 'sme',
      tierName: 'SME Growth (2.5K)',
      shortVolumeLabel: '2.5K/mo',
      invoiceVolume: 'Up to 2,500 e-invoices/mo',
      monthlyInvoiceCap: 2500,
      monthlyPriceNGN: 30000,   // $20.00/mo
      annualPriceNGN: 288000,   // $192.00/yr (20% off)
    },
    {
      id: 'sme-10000',
      segment: 'sme',
      tierName: 'SME Scale (10K)',
      shortVolumeLabel: '10K/mo',
      invoiceVolume: 'Up to 10,000 e-invoices/mo',
      monthlyInvoiceCap: 10000,
      monthlyPriceNGN: 52500,   // $35.00/mo
      annualPriceNGN: 504000,   // $336.00/yr (20% off)
    },
    // Enterprise Business Tiers
    {
      id: 'ent-25000',
      segment: 'enterprise',
      tierName: 'Enterprise 25K',
      shortVolumeLabel: '25K/mo',
      invoiceVolume: 'Up to 25,000 e-invoices/mo',
      monthlyInvoiceCap: 25000,
      monthlyPriceNGN: 97500,   // $65.00/mo
      annualPriceNGN: 936000,   // $624.00/yr (20% off)
    },
    {
      id: 'ent-100000',
      segment: 'enterprise',
      tierName: 'Enterprise 100K',
      shortVolumeLabel: '100K/mo',
      invoiceVolume: 'Up to 100,000 e-invoices/mo',
      monthlyInvoiceCap: 100000,
      monthlyPriceNGN: 180000,  // $120.00/mo
      annualPriceNGN: 1728000,  // $1,152.00/yr (20% off)
    },
    {
      id: 'ent-unlimited',
      segment: 'enterprise',
      tierName: 'Enterprise Bulk (500K+)',
      shortVolumeLabel: 'Bulk 500K+',
      invoiceVolume: '500,000+ / Unlimited e-invoices',
      monthlyInvoiceCap: 500000,
      monthlyPriceNGN: 300000,  // $200.00/mo
      annualPriceNGN: 2880000,  // $1,920.00/yr (20% off)
    },
  ];
}

export function resolveSelectedTaxPlan(
  module: BusinessModule,
  selectedTaxPlanByModule?: Record<string, string>
): TaxComplianceTierOption | undefined {
  if (!module.taxCompliancePlans || module.taxCompliancePlans.length === 0) {
    return undefined;
  }
  const preferredId =
    selectedTaxPlanByModule?.[module.id] ||
    module.selectedTaxTierId ||
    DEFAULT_TAX_TIER_ID;

  return (
    module.taxCompliancePlans.find((p) => p.id === preferredId) ||
    module.taxCompliancePlans[0]
  );
}

/**
 * Formats the effective per-invoice unit rate in the active currency for display.
 */
export function formatPerInvoiceRate(
  plan: TaxComplianceTierOption,
  billingCycle: BillingCycle,
  currency: CurrencyConfig,
  discountPercentage: number = 0
): string {
  const totalPeriodNGN =
    billingCycle === 'annual' ? plan.annualPriceNGN : plan.monthlyPriceNGN;
  const effectivePeriodNGN = totalPeriodNGN * (1 - discountPercentage / 100);
  const invoicesInPeriod =
    billingCycle === 'annual'
      ? plan.monthlyInvoiceCap * 12
      : plan.monthlyInvoiceCap;
  const perInvoiceNGN = effectivePeriodNGN / invoicesInPeriod;
  const converted = convertFromNGN(perInvoiceNGN, currency);

  const decimals = converted < 0.01 ? 4 : converted < 1 ? 3 : 2;
  const formatted = new Intl.NumberFormat('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(converted);

  return `${currency.symbol}${formatted}/inv`;
}

const STANDARD_PLANS = buildTaxCompliancePlans();

export const TAX_COMPLIANCE_MODULES: BusinessModule[] = [
  {
    id: 'mod-tax-management',
    name: 'Tax Management (FIRS / VAT / WHT)',
    category: TAX_COMPLIANCE_CATEGORY_NAME,
    categoryId: TAX_COMPLIANCE_CATEGORY_ID,
    iconName: 'Scale',
    shortDescription:
      'Included free in every plan to automate VAT, Withholding Tax (WHT), PAYE, and statutory African revenue filings.',
    fullDescription:
      'Built-in statutory tax engine supporting FIRS (Nigeria), GRA (Ghana), KRA (Kenya), SARS (South Africa), and regional VAT/WHT schedules. Automatically calculates tax deductions on invoices, generates WHT credit notes, and exports filing-ready audit returns at zero additional fee.',
    keyFeatures: [
      'Automated VAT & WHT Schedules',
      'FIRS / Regional Filing Reports',
      'Withholding Tax Credit Notes',
      'Free Core Statutory Ledger',
    ],
    supportedCountries: ['Nigeria', 'Ghana', 'Kenya', 'South Africa', 'Pan-African & Global'],
    supportedCurrencies: ['NGN', 'GHS', 'KES', 'ZAR', 'USD', 'GBP', 'EUR'],
    regularPriceMonthly: 11500,
    regularPriceAnnual: 110400,
    active: true,
    isCore: true,
    tierType: 'core',
    isPopular: true,
    badge: 'Free',
  },
  {
    id: 'mod-tax-zatca',
    name: 'ZATCA E-Invoicing',
    category: TAX_COMPLIANCE_CATEGORY_NAME,
    categoryId: TAX_COMPLIANCE_CATEGORY_ID,
    iconName: 'FileCheck',
    shortDescription:
      'Saudi Arabia ZATCA Fatoora Phase 1 & Phase 2 real-time XML invoice clearance, cryptographic CSID stamping, and TLV QR codes.',
    fullDescription:
      'Connects your sales and POS directly to Saudi Arabia’s ZATCA Fatoora portal for automated Phase 2 UBL 2.1 XML signing, Cryptographic Stamp Identifiers (CSID), and real-time B2B clearance or B2C reporting with SME and Enterprise bulk invoice pricing.',
    keyFeatures: [
      'Fatoora Phase 1 & 2 Certified',
      'UBL 2.1 XML & CSID Signing',
      'Mandatory TLV QR Code Stamps',
      'Real-Time B2B Clearance API',
    ],
    supportedCountries: ['Saudi Arabia'],
    supportedCurrencies: ['SAR', 'USD'],
    regularPriceMonthly: STANDARD_PLANS[0].monthlyPriceNGN,
    regularPriceAnnual: STANDARD_PLANS[0].annualPriceNGN,
    taxCompliancePlans: STANDARD_PLANS,
    selectedTaxTierId: DEFAULT_TAX_TIER_ID,
    active: true,
    isCore: false,
    tierType: 'addon',
    isPopular: true,
    badge: 'Popular',
  },
  {
    id: 'mod-tax-fbr',
    name: 'FBR E-Invoicing',
    category: TAX_COMPLIANCE_CATEGORY_NAME,
    categoryId: TAX_COMPLIANCE_CATEGORY_ID,
    iconName: 'Receipt',
    shortDescription:
      'Pakistan Federal Board of Revenue (FBR) Digital Invoicing integration with live USID fiscal numbers and verified QR receipts.',
    fullDescription:
      'Automatically reports every taxable retail, wholesale, and B2B invoice to Pakistan’s FBR Digital Invoicing & IRIS portal in real time, attaching verifiable FBR invoice numbers and QR codes with flexible SME and Enterprise bulk invoice packs.',
    keyFeatures: [
      'Real-Time FBR IRIS Clearance',
      'Unique FBR Fiscal Invoice ID',
      'Printed Receipt QR Verification',
      'Automated Sales Tax Annexures',
    ],
    supportedCountries: ['Pakistan'],
    supportedCurrencies: ['PKR', 'USD'],
    regularPriceMonthly: STANDARD_PLANS[0].monthlyPriceNGN,
    regularPriceAnnual: STANDARD_PLANS[0].annualPriceNGN,
    taxCompliancePlans: STANDARD_PLANS,
    selectedTaxTierId: DEFAULT_TAX_TIER_ID,
    active: true,
    isCore: false,
    tierType: 'addon',
  },
  {
    id: 'mod-tax-nrs',
    name: 'NRS E-Invoicing',
    category: TAX_COMPLIANCE_CATEGORY_NAME,
    categoryId: TAX_COMPLIANCE_CATEGORY_ID,
    iconName: 'ShieldAlert',
    shortDescription:
      'Nigeria Revenue Service (NRS / FIRS MBS) E-Invoicing compliance with instant Invoice Reference Numbers (IRN) and digital signing.',
    fullDescription:
      'Keeps Nigerian enterprises compliant with the Nigeria Revenue Service Merchant Buyer Solution (MBS) mandate by generating cryptographic Invoice Reference Numbers (IRN), QR signatures, and real-time B2B/B2C VAT transmission with SME and Enterprise bulk volumes.',
    keyFeatures: [
      'NRS / FIRS MBS Clearance',
      'Auto IRN & QR Code Generation',
      'B2B & POS Real-Time Validation',
      'Automated VAT / WHT Tagging',
    ],
    supportedCountries: ['Nigeria'],
    supportedCurrencies: ['NGN', 'USD'],
    regularPriceMonthly: STANDARD_PLANS[0].monthlyPriceNGN,
    regularPriceAnnual: STANDARD_PLANS[0].annualPriceNGN,
    taxCompliancePlans: STANDARD_PLANS,
    selectedTaxTierId: DEFAULT_TAX_TIER_ID,
    active: true,
    isCore: false,
    tierType: 'addon',
    isPopular: true,
    badge: 'Popular',
  },
  {
    id: 'mod-tax-kra',
    name: 'KRA E-Invoicing',
    category: TAX_COMPLIANCE_CATEGORY_NAME,
    categoryId: TAX_COMPLIANCE_CATEGORY_ID,
    iconName: 'QrCode',
    shortDescription:
      'Kenya Revenue Authority eTIMS (OSCU / VSCU) integration for real-time signed CU invoice numbers, QR codes, and VAT pre-fill.',
    fullDescription:
      'Connects your MsmeBooks POS, credit notes, and stock movements straight to Kenya’s KRA eTIMS gateway via OSCU/VSCU APIs, stamping every receipt with valid Control Unit numbers and auto-populating monthly iTax VAT returns.',
    keyFeatures: [
      'KRA eTIMS OSCU & VSCU Ready',
      'Auto Control Unit (CU) Signing',
      'Live Stock & HS Code Sync',
      'iTax VAT Auto-Population',
    ],
    supportedCountries: ['Kenya'],
    supportedCurrencies: ['KES', 'USD'],
    regularPriceMonthly: STANDARD_PLANS[0].monthlyPriceNGN,
    regularPriceAnnual: STANDARD_PLANS[0].annualPriceNGN,
    taxCompliancePlans: STANDARD_PLANS,
    selectedTaxTierId: DEFAULT_TAX_TIER_ID,
    active: true,
    isCore: false,
    tierType: 'addon',
    isPopular: true,
  },
  {
    id: 'mod-tax-gra',
    name: 'GRA E-Invoicing',
    category: TAX_COMPLIANCE_CATEGORY_NAME,
    categoryId: TAX_COMPLIANCE_CATEGORY_ID,
    iconName: 'BadgeCheck',
    shortDescription:
      'Ghana Revenue Authority Certified E-VAT integration for real-time invoice signing, SDC QR stamps, and NHIL/GETFund levy splits.',
    fullDescription:
      'Authenticates every invoice and credit memo in real time with Ghana’s GRA Certified E-VAT platform, applying verified Sales Data Controller (SDC) signatures alongside accurate VAT, NHIL, GETFund, and COVID-19 Health Recovery Levy calculations.',
    keyFeatures: [
      'GRA Certified E-VAT API',
      'SDC Signature & QR Stamp',
      'VAT, NHIL & GETFund Splits',
      'Automated Credit Note Signing',
    ],
    supportedCountries: ['Ghana'],
    supportedCurrencies: ['GHS', 'USD'],
    regularPriceMonthly: STANDARD_PLANS[0].monthlyPriceNGN,
    regularPriceAnnual: STANDARD_PLANS[0].annualPriceNGN,
    taxCompliancePlans: STANDARD_PLANS,
    selectedTaxTierId: DEFAULT_TAX_TIER_ID,
    active: true,
    isCore: false,
    tierType: 'addon',
  },
  {
    id: 'mod-tax-sa',
    name: 'SA E-Invoicing',
    category: TAX_COMPLIANCE_CATEGORY_NAME,
    categoryId: TAX_COMPLIANCE_CATEGORY_ID,
    iconName: 'FileSignature',
    shortDescription:
      'South Africa SARS e-invoicing, structured VAT201 compliance checks, Peppol B2B dispatch, and 5-year statutory tax archives.',
    fullDescription:
      'Automates SARS Section 20 tax invoice validation, structured Peppol BIS 3.0 B2B e-invoice exchange, and real-time input/output VAT201 reconciliation across South African branches with tamper-proof 5-year audit retention.',
    keyFeatures: [
      'SARS Section 20 Validation',
      'SA Peppol BIS 3.0 Exchange',
      'VAT201 Schedule Automation',
      '5-Year SARS Audit Archival',
    ],
    supportedCountries: ['South Africa'],
    supportedCurrencies: ['ZAR', 'USD'],
    regularPriceMonthly: STANDARD_PLANS[0].monthlyPriceNGN,
    regularPriceAnnual: STANDARD_PLANS[0].annualPriceNGN,
    taxCompliancePlans: STANDARD_PLANS,
    selectedTaxTierId: DEFAULT_TAX_TIER_ID,
    active: true,
    isCore: false,
    tierType: 'addon',
  },
  {
    id: 'mod-tax-eu',
    name: 'EU E-Invoicing',
    category: TAX_COMPLIANCE_CATEGORY_NAME,
    categoryId: TAX_COMPLIANCE_CATEGORY_ID,
    iconName: 'Globe',
    shortDescription:
      'European Union ViDA, EN 16931 & Peppol Access Point e-invoicing supporting XRechnung, Factur-X, FatturaPA, and KSeF.',
    fullDescription:
      'Equips businesses trading across Europe with compliant EN 16931 structured XML/PDF invoices, automated Peppol B2B/B2G network routing, and EU VAT-in-the-Digital-Age (ViDA) reporting across member states with SME and Enterprise volume pricing.',
    keyFeatures: [
      'EN 16931 & EU ViDA Ready',
      'Certified Peppol Access Point',
      'XRechnung, Factur-X & KSeF',
      'Automated EU OSS VAT Rules',
    ],
    supportedCountries: ['Germany', 'France', 'Italy', 'Spain', 'Poland', 'Netherlands', 'Belgium', '27 EU States'],
    supportedCurrencies: ['EUR', 'PLN', 'SEK', 'DKK', 'USD', 'GBP'],
    regularPriceMonthly: STANDARD_PLANS[0].monthlyPriceNGN,
    regularPriceAnnual: STANDARD_PLANS[0].annualPriceNGN,
    taxCompliancePlans: STANDARD_PLANS,
    selectedTaxTierId: DEFAULT_TAX_TIER_ID,
    active: true,
    isCore: false,
    tierType: 'addon',
    badge: 'Enterprise',
  },
];
