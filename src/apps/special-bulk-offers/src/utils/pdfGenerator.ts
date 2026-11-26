import jsPDF from 'jspdf';
import { BusinessModule, CurrencyConfig, BillingCycle, BulkDiscountTier } from '../types';
import { formatCurrency, convertFromNGN } from './pricingEngine';
import { resolveSelectedTaxPlan } from '../data/taxComplianceModules';

export interface BrochureDetails {
  companyName: string;
  attentionName: string;
  email: string;
  phone: string;
  notes?: string;
  currency: CurrencyConfig;
  billingCycle: BillingCycle;
  selectedModules: BusinessModule[];
  bulkTier: BulkDiscountTier;
  regularPrice: number;
  discountPercentage: number;
  savings: number;
  taxAmount: number;
  finalPrice: number;
  referenceId?: string;
}

export function generateExecutiveBrochurePDF(details: BrochureDetails): jsPDF {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4'
  });

  const pageWidth = doc.internal.pageSize.getWidth(); // 210
  const pageHeight = doc.internal.pageSize.getHeight(); // 297
  const margin = 14;
  const contentWidth = pageWidth - margin * 2; // 182

  const refId = details.referenceId || `MSME-${new Date().getFullYear()}-${Math.floor(100000 + Math.random() * 900000)}`;
  const dateStr = new Date().toLocaleDateString('en-US', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });

  // --- TOP COLOR ACCENT BAR ---
  doc.setFillColor(15, 23, 42); // slate-900
  doc.rect(0, 0, pageWidth, 28, 'F');

  // Lemon-lime accent stripe
  doc.setFillColor(163, 230, 53); // lime-400
  doc.rect(0, 28, pageWidth, 2.5, 'F');

  // Header Title
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text('MsmeBooks', margin, 13);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(190, 215, 255);
  doc.text('Cloud ERP • POS • Multi-Branch Accounting Suite', margin, 20);

  // Proposal Tag on right
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(163, 230, 53); // lime-400
  doc.text('EXECUTIVE BULK PROPOSAL', pageWidth - margin, 12, { align: 'right' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(226, 232, 240);
  doc.text(`Ref: ${refId}`, pageWidth - margin, 18, { align: 'right' });
  doc.text(`Date: ${dateStr} • Valid for 30 Days`, pageWidth - margin, 23, { align: 'right' });

  let y = 37;

  // --- CLIENT & PROPOSAL METADATA CARD ---
  doc.setFillColor(248, 250, 252); // slate-50
  doc.setDrawColor(226, 232, 240); // slate-200
  doc.roundedRect(margin, y, contentWidth, 24, 2, 2, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(100, 116, 139);
  doc.text('PREPARED FOR:', margin + 4, y + 6);
  doc.text('COMMERCIAL TERMS:', margin + contentWidth / 2, y + 6);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(15, 23, 42);
  const clientName = details.companyName.trim() || 'Valued Corporate Client';
  doc.text(clientName, margin + 4, y + 12);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(71, 85, 105);
  const attention = details.attentionName ? `Attn: ${details.attentionName}` : 'Attn: Executive Management & Finance Team';
  const contact = [details.email, details.phone].filter(Boolean).join(' • ');
  doc.text(attention, margin + 4, y + 17);
  if (contact) {
    doc.text(contact, margin + 4, y + 21);
  }

  // Right column of metadata
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(30, 58, 138); // blue-900
  doc.text(`Billing: ${details.billingCycle.toUpperCase()} PREPAY`, margin + contentWidth / 2, y + 12);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(71, 85, 105);
  doc.text(`Tier: ${details.bulkTier.tierName} (${details.discountPercentage}% Volume Discount)`, margin + contentWidth / 2, y + 17);
  doc.text(`Currency: ${details.currency.code} (${details.currency.name})`, margin + contentWidth / 2, y + 21);

  y += 29;

  // --- EXECUTIVE 3-COLUMN METRICS HIGHLIGHT ---
  const colWidth = (contentWidth - 6) / 3;

  // Box 1: Total Modules
  doc.setFillColor(239, 246, 255); // blue-50
  doc.setDrawColor(191, 219, 254);
  doc.roundedRect(margin, y, colWidth, 19, 2, 2, 'FD');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(30, 58, 138);
  doc.text('MODULES BUNDLED', margin + 3, y + 5);
  doc.setFontSize(13);
  doc.setTextColor(15, 23, 42);
  doc.text(`${details.selectedModules.length} Enterprise Modules`, margin + 3, y + 12);
  doc.setFontSize(7.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(71, 85, 105);
  doc.text('Unified single database', margin + 3, y + 16.5);

  // Box 2: Total Bulk Savings
  doc.setFillColor(236, 252, 203); // lime-100
  doc.setDrawColor(190, 242, 100);
  doc.roundedRect(margin + colWidth + 3, y, colWidth, 19, 2, 2, 'FD');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(54, 83, 20); // lime-900
  doc.text('TOTAL VOLUME SAVINGS', margin + colWidth + 6, y + 5);
  doc.setFontSize(13);
  doc.setTextColor(21, 128, 61); // green-700
  doc.text(`-${formatCurrency(details.savings, details.currency)}`, margin + colWidth + 6, y + 12);
  doc.setFontSize(7.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(71, 85, 105);
  doc.text(`${details.discountPercentage}% off regular catalog`, margin + colWidth + 6, y + 16.5);

  // Box 3: Net Investment
  doc.setFillColor(15, 23, 42); // slate-900
  doc.setDrawColor(15, 23, 42);
  doc.roundedRect(margin + (colWidth + 3) * 2, y, colWidth, 19, 2, 2, 'FD');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(163, 230, 53); // lime-400
  doc.text('NET SPECIAL INVESTMENT', margin + (colWidth + 3) * 2 + 3, y + 5);
  doc.setFontSize(13);
  doc.setTextColor(255, 255, 255);
  doc.text(formatCurrency(details.finalPrice, details.currency), margin + (colWidth + 3) * 2 + 3, y + 12);
  doc.setFontSize(7.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(203, 213, 225);
  doc.text(`/${details.billingCycle === 'annual' ? 'year' : 'month'} (All-inclusive)`, margin + (colWidth + 3) * 2 + 3, y + 16.5);

  y += 24;

  // --- ITEMIZED BUNDLE BREAKDOWN TABLE ---
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(15, 23, 42);
  doc.text('Itemized Modules Inventory & Capabilities', margin, y + 4);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  doc.text('All selected operational modules operate in real-time under one central ledger.', margin, y + 8.5);

  y += 11;

  // Table Header Row
  doc.setFillColor(30, 58, 138); // blue-900
  doc.rect(margin, y, contentWidth, 7, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(255, 255, 255);
  doc.text('#', margin + 2, y + 4.8);
  doc.text('MODULE NAME & SPECIFICATION', margin + 9, y + 4.8);
  doc.text('CATEGORY', margin + 95, y + 4.8);
  doc.text('CATALOG (EXCL. VAT)', margin + 140, y + 4.8, { align: 'right' });
  doc.text('NET + EXCL. VAT', margin + contentWidth - 2, y + 4.8, { align: 'right' });

  y += 7;

  const modulesToPrint = details.selectedModules.slice(0, 10);
  const discountMultiplier = 1 - details.discountPercentage / 100;

  modulesToPrint.forEach((mod, idx) => {
    const isEven = idx % 2 === 0;
    const rowHeight = 9.5;

    // Background
    if (isEven) {
      doc.setFillColor(248, 250, 252);
    } else {
      doc.setFillColor(255, 255, 255);
    }
    doc.rect(margin, y, contentWidth, rowHeight, 'F');

    // Row border bottom
    doc.setDrawColor(241, 245, 249);
    doc.line(margin, y + rowHeight, margin + contentWidth, y + rowHeight);

    // Number
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(100, 116, 139);
    doc.text(String(idx + 1), margin + 2, y + 4.5);

    // Name & short desc
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(15, 23, 42);
    const cleanName = mod.name.length > 42 ? mod.name.substring(0, 40) + '...' : mod.name;
    doc.text(cleanName, margin + 9, y + 4);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6.8);
    doc.setTextColor(100, 116, 139);
    const activeTaxPlan = resolveSelectedTaxPlan(mod);
    const descText = activeTaxPlan
      ? `${activeTaxPlan.tierName} - ${activeTaxPlan.invoiceVolume}`
      : (mod.shortDescription || mod.fullDescription || '');
    const shortDesc = descText.length > 60 ? descText.substring(0, 58) + '...' : descText;
    doc.text(shortDesc, margin + 9, y + 7.5);

    // Category
    doc.setFontSize(7);
    doc.setTextColor(71, 85, 105);
    doc.text(mod.category, margin + 95, y + 5.5);

    // Regular Price
    const rawNGN = mod.isOneTime
      ? mod.regularPriceMonthly
      : details.billingCycle === 'annual'
        ? mod.regularPriceAnnual
        : mod.regularPriceMonthly;
    const regularVal = convertFromNGN(rawNGN, details.currency);
    const effectiveVal = mod.isCore ? 0 : mod.isOneTime ? regularVal : regularVal * discountMultiplier;
    const modVatVal = mod.isCore ? 0 : (effectiveVal * (details.currency.vatPercentage || 0)) / 100;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(148, 163, 184); // slate-400
    doc.text(
      mod.isCore ? 'Bundled' : formatCurrency(regularVal, details.currency),
      margin + 140,
      y + 5.5,
      { align: 'right' }
    );

    // Effective Price + Exclusive VAT
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(30, 58, 138); // blue-900
    const rightPriceLabel = mod.isCore
      ? 'FREE'
      : `${formatCurrency(effectiveVal + modVatVal, details.currency)}${mod.isOneTime ? ' (1x)' : ''}`;
    doc.text(rightPriceLabel, margin + contentWidth - 2, y + 4.2, { align: 'right' });
    if (!mod.isCore) {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(6.2);
      doc.setTextColor(100, 116, 139);
      doc.text(
        `Net ${formatCurrency(effectiveVal, details.currency)} + VAT ${formatCurrency(modVatVal, details.currency)}`,
        margin + contentWidth - 2,
        y + 7.5,
        { align: 'right' }
      );
    }

    y += rowHeight;
  });

  if (details.selectedModules.length > 10) {
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(7);
    doc.setTextColor(100, 116, 139);
    doc.text(`+ ${details.selectedModules.length - 10} additional enterprise modules included in activated contract package`, margin + 9, y + 4);
    y += 6;
  }

  y += 3;

  // --- FINANCIAL COMPARISON & ROI RECONCILIATION ---
  const compBoxHeight = 35;
  doc.setFillColor(241, 245, 249);
  doc.setDrawColor(203, 213, 225);
  doc.roundedRect(margin, y, contentWidth, compBoxHeight, 2, 2, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(15, 23, 42);
  doc.text('Financial Reconciliation & Commercial Terms', margin + 4, y + 5.5);

  // Left column in reconciliation
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(71, 85, 105);
  doc.text('• Fragmented Disconnected Software (QuickBooks + Square + Odoo + HR):', margin + 4, y + 11.5);
  doc.text('• MsmeBooks Standard Catalog Subtotal (Excl. VAT):', margin + 4, y + 17);
  doc.text(`• Special Bulk Bundle Discount (${details.discountPercentage}% paid add-on tier):`, margin + 4, y + 22.5);
  doc.text(
    `• Exclusive VAT (${details.currency.vatPercentage || 0}% computed per purchased module):`,
    margin + 4,
    y + 28
  );

  // Right column amounts
  // Estimated competitor cost is approximately 2.5x regular price
  const competitorEst = details.regularPrice * 2.5;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(220, 38, 38); // red-600
  doc.text(formatCurrency(competitorEst, details.currency), margin + 130, y + 11.5, { align: 'right' });

  doc.setTextColor(71, 85, 105);
  doc.text(formatCurrency(details.regularPrice, details.currency), margin + 130, y + 17, { align: 'right' });

  doc.setTextColor(22, 163, 74); // green-600
  doc.text(`-${formatCurrency(details.savings, details.currency)}`, margin + 130, y + 22.5, { align: 'right' });

  doc.setTextColor(30, 58, 138);
  doc.text(`+${formatCurrency(details.taxAmount, details.currency)}`, margin + 130, y + 28, { align: 'right' });

  // Final Total Highlight Column on far right
  const netBoxWidth = 46;
  const netBoxX = margin + contentWidth - netBoxWidth - 3;
  doc.setFillColor(15, 23, 42);
  doc.roundedRect(netBoxX, y + 3, netBoxWidth, compBoxHeight - 6, 2, 2, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(163, 230, 53); // lime-400
  doc.text('TOTAL CONTRACT INVESTMENT', netBoxX + 3, y + 8);

  doc.setFontSize(11);
  doc.setTextColor(255, 255, 255);
  doc.text(formatCurrency(details.finalPrice, details.currency), netBoxX + 3, y + 16);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(6.8);
  doc.setTextColor(203, 213, 225);
  doc.text(`Billed ${details.billingCycle}`, netBoxX + 3, y + 21);
  doc.text(`Saves ${formatCurrency(competitorEst - details.finalPrice, details.currency)}/yr vs 3P SaaS`, netBoxX + 3, y + 26);

  y += compBoxHeight + 4;

  // --- ENTERPRISE SLA & GUARANTEES ---
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(margin, y, contentWidth, 22, 1.5, 1.5, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(30, 58, 138);
  doc.text('ENTERPRISE SERVICE LEVEL & SUPPORT COMMITMENT', margin + 3, y + 4.5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(6.8);
  doc.setTextColor(71, 85, 105);
  doc.text('• 99.9% Uptime Guarantee: Multi-region cloud infrastructure with automatic encrypted hourly failover backups.', margin + 3, y + 9);
  doc.text('• Dedicated Implementation Specialist: Comprehensive data migration from Excel/QuickBooks and remote staff onboarding.', margin + 3, y + 13);
  doc.text('• Regulatory Compliance: Full statutory compliance with Nigerian FIRS e-taxation, VAT calculation, and African banking rails.', margin + 3, y + 17);
  doc.text('• Unrestricted Updates: All future security patches, platform feature releases, and mobile app enhancements included.', margin + 3, y + 20.5);

  y += 26;

  // --- MANAGEMENT AUTHORIZATION & SIGN-OFF BLOCK ---
  doc.setDrawColor(203, 213, 225);
  doc.line(margin, y, margin + contentWidth, y);

  y += 4;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(15, 23, 42);
  doc.text('MANAGEMENT & PROCUREMENT AUTHORIZATION', margin, y);

  y += 4;

  const signColWidth = (contentWidth - 10) / 2;

  // Sign Box 1: Client
  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(203, 213, 225);
  doc.roundedRect(margin, y, signColWidth, 18, 1, 1, 'D');

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(6.8);
  doc.setTextColor(100, 116, 139);
  doc.text('Authorized by Client (Finance / MD):', margin + 3, y + 4);
  doc.text('Signature: ___________________________    Date: ______________', margin + 3, y + 14);

  // Sign Box 2: MsmeBooks
  doc.roundedRect(margin + signColWidth + 10, y, signColWidth, 18, 1, 1, 'D');
  doc.text('MsmeBooks Commercial Governance:', margin + signColWidth + 13, y + 4);
  doc.text('Approved by Enterprise Advisory Board • Status: OFFICIAL PROPOSAL', margin + signColWidth + 13, y + 9);
  doc.text('Signature: [Digitally Certified]            Seal ID: MB-NG-CERT', margin + signColWidth + 13, y + 14);

  // --- FOOTER NOTE ---
  const footerY = pageHeight - 7;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(6.5);
  doc.setTextColor(148, 163, 184);
  doc.text(
    `MsmeBooks Cloud ERP • NextSoft Technologies Ltd • sales@msmebooks.com • WhatsApp: +234 800 MSME BOOKS • https://msmebooks.com`,
    pageWidth / 2,
    footerY,
    { align: 'center' }
  );

  return doc;
}

export interface PackageQuoteModuleVatLine {
  moduleId: string;
  moduleName: string;
  isCore: boolean;
  isOneTime: boolean;
  netExclVat: number;
  vatPercentage: number;
  vatAmount: number;
  totalInclVat: number;
}

export interface PackageQuoteDetails {
  businessType: string;
  users: number;
  branches: number;
  warehouses: number;
  billingCycle: BillingCycle;
  currency: CurrencyConfig;
  selectedModules: BusinessModule[];
  bulkTier: BulkDiscountTier;
  baseCost: number;
  modulesCost: number;
  usersCost: number;
  branchesCost: number;
  warehousesCost: number;
  grossRegular: number;
  bulkDiscountPercent: number;
  bulkDiscountAmount: number;
  annualDiscountPercent: number;
  annualDiscountAmount: number;
  totalDiscount: number;
  taxAmount: number;
  finalTotal: number;
  referenceId?: string;
  taxJurisdictionCountry?: string;
  netBeforeTax?: number;
  planVatAmount?: number;
  modulesVatAmount?: number;
  paidModuleCount?: number;
  freeModuleCount?: number;
  selectedTaxPlanByModule?: Record<string, string>;
  moduleVatLineItems?: PackageQuoteModuleVatLine[];
}

function formatPdfCurrency(amount: number, currency: CurrencyConfig): string {
  const isNegative = amount < 0;
  const absAmount = Math.abs(amount);
  const isFractional = currency.code === 'USD' || currency.code === 'EUR' || currency.code === 'GBP';
  const formattedNumber = new Intl.NumberFormat('en-US', {
    minimumFractionDigits: isFractional ? 2 : 0,
    maximumFractionDigits: isFractional ? 2 : 0,
  }).format(absAmount);

  // Helvetica built-in font supports $, €, £ cleanly; use ASCII ISO code for symbols like ₦, ₵, KSh
  const winAnsiSafeSymbols = ['$', '€', '£'];
  const prefix = winAnsiSafeSymbols.includes(currency.symbol)
    ? currency.symbol
    : `${currency.code} `;

  return `${isNegative ? '-' : ''}${prefix}${formattedNumber}`;
}

export function generatePackageQuotePDF(details: PackageQuoteDetails): jsPDF {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4'
  });

  const pageWidth = doc.internal.pageSize.getWidth(); // 210
  const pageHeight = doc.internal.pageSize.getHeight(); // 297
  const margin = 14;
  const contentWidth = pageWidth - margin * 2; // 182

  const refId =
    details.referenceId ||
    `MB-QUOTE-${new Date().getFullYear()}-${Math.floor(100000 + Math.random() * 900000)}`;
  const dateStr = new Date().toLocaleDateString('en-US', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });
  const periodLabel = details.billingCycle === 'annual' ? '/year' : '/month';
  const vatPct = details.currency.vatPercentage ?? 0;
  const jurisdictionCountry = details.taxJurisdictionCountry || details.currency.country;
  const paidCount =
    details.paidModuleCount ?? details.selectedModules.filter((m) => !m.isCore).length;
  const freeCount =
    details.freeModuleCount ?? details.selectedModules.filter((m) => m.isCore).length;
  const vatLineMap = new Map<string, PackageQuoteModuleVatLine>();
  (details.moduleVatLineItems || []).forEach((line) => {
    vatLineMap.set(line.moduleId, line);
  });

  const drawFooter = (pageNum: number) => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6.8);
    doc.setTextColor(148, 163, 184);
    doc.text(
      `MsmeBooks Cloud ERP • NextSoft Technologies Ltd • sales@msmebooks.com • https://www.msmebooks.org • Page ${pageNum}`,
      pageWidth / 2,
      pageHeight - 7,
      { align: 'center' }
    );
  };

  // --- BRANDED TOP HEADER BANNER ---
  doc.setFillColor(15, 23, 42); // slate-900
  doc.rect(0, 0, pageWidth, 29, 'F');

  // Royal blue mid-accent subtle band on right
  doc.setFillColor(30, 58, 138); // blue-900
  doc.rect(pageWidth * 0.56, 0, pageWidth * 0.44, 29, 'F');

  // Electric lime bottom accent stripe
  doc.setFillColor(163, 230, 53); // lime-400
  doc.rect(0, 29, pageWidth, 2.5, 'F');

  // Brand emblem + Title
  doc.setFillColor(37, 99, 235); // blue-600
  doc.roundedRect(margin, 6.5, 11, 11, 2, 2, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(255, 255, 255);
  doc.text('M', margin + 5.5, 14, { align: 'center' });

  doc.setFontSize(17);
  doc.text('MsmeBooks', margin + 14, 13);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(191, 219, 254);
  doc.text('Accounting • POS • Multi-Branch ERP Modules', margin + 14, 19);

  // Right-side quote stamp
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(163, 230, 53); // lime-400
  doc.text('CUSTOM PACKAGE QUOTE', pageWidth - margin, 11.5, { align: 'right' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(226, 232, 240);
  doc.text(`Quote Ref: ${refId}`, pageWidth - margin, 17, { align: 'right' });
  doc.text(`Issued: ${dateStr} • Valid 30 Days`, pageWidth - margin, 22, { align: 'right' });

  let y = 37;

  // --- CONFIGURATION & APPLIED DISCOUNT TIER SUMMARY CARD ---
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(margin, y, contentWidth, 29, 2, 2, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(100, 116, 139);
  doc.text('BUSINESS & DEPLOYMENT PROFILE', margin + 4, y + 5.5);
  doc.text('APPLIED BULK DISCOUNT TIER', margin + contentWidth / 2 + 4, y + 5.5);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(15, 23, 42);
  doc.text(details.businessType || 'Custom Business Package', margin + 4, y + 11.5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.8);
  doc.setTextColor(71, 85, 105);
  doc.text(
    `${details.users} Users • ${details.branches} ${details.branches === 1 ? 'Branch' : 'Branches'} • ${details.warehouses} ${details.warehouses === 1 ? 'Warehouse' : 'Warehouses'}`,
    margin + 4,
    y + 16.5
  );
  doc.text(
    `Billing: ${details.billingCycle === 'annual' ? 'Annual (-20% Core/Seats)' : 'Monthly'} • Currency: ${details.currency.code}`,
    margin + 4,
    y + 21
  );
  doc.text(
    `Tax Region: ${jurisdictionCountry} (${vatPct}% Exclusive VAT)`,
    margin + 4,
    y + 25.5
  );

  // Right side: Bulk Tier details
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(30, 58, 138);
  doc.text(
    `${details.bulkTier.tierName} (${details.bulkDiscountPercent}% OFF)`,
    margin + contentWidth / 2 + 4,
    y + 11.5
  );

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.8);
  doc.setTextColor(71, 85, 105);
  doc.text(
    details.bulkTier.badgeText || `${details.bulkDiscountPercent}% bulk module discount`,
    margin + contentWidth / 2 + 4,
    y + 16.5
  );
  doc.text(
    `${paidCount} Paid Add-On${paidCount === 1 ? '' : 's'}${freeCount > 0 ? ` + ${freeCount} Core Free` : ''} (${details.selectedModules.length} Total)`,
    margin + contentWidth / 2 + 4,
    y + 21
  );
  doc.text(
    'Discounts apply on pre-tax prices before Exclusive VAT',
    margin + contentWidth / 2 + 4,
    y + 25.5
  );

  y += 34;

  // --- 3-COLUMN KEY METRICS STRIP ---
  const colWidth = (contentWidth - 6) / 3;

  // Card 1: Selected Modules
  doc.setFillColor(239, 246, 255);
  doc.setDrawColor(191, 219, 254);
  doc.roundedRect(margin, y, colWidth, 19, 2, 2, 'FD');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(30, 58, 138);
  doc.text('SELECTED MODULES', margin + 3.5, y + 5.5);
  doc.setFontSize(13);
  doc.setTextColor(15, 23, 42);
  doc.text(
    `${details.selectedModules.length} Module${details.selectedModules.length === 1 ? '' : 's'}`,
    margin + 3.5,
    y + 12.5
  );
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.2);
  doc.setTextColor(71, 85, 105);
  doc.text(
    freeCount > 0 ? `${paidCount} paid add-ons + ${freeCount} core free` : '+ MsmeBooks Cloud Core',
    margin + 3.5,
    y + 16.8
  );

  // Card 2: Bulk & Package Savings
  doc.setFillColor(236, 252, 203);
  doc.setDrawColor(190, 242, 100);
  doc.roundedRect(margin + colWidth + 3, y, colWidth, 19, 2, 2, 'FD');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(54, 83, 20);
  doc.text('TOTAL APPLIED SAVINGS', margin + colWidth + 6.5, y + 5.5);
  doc.setFontSize(13);
  doc.setTextColor(21, 128, 61);
  doc.text(
    `-${formatPdfCurrency(details.totalDiscount, details.currency)}`,
    margin + colWidth + 6.5,
    y + 12.5
  );
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.2);
  doc.setTextColor(71, 85, 105);
  doc.text(
    `${details.bulkDiscountPercent}% Bulk Discount${details.annualDiscountPercent > 0 ? ` + ${details.annualDiscountPercent}% Annual` : ''}`,
    margin + colWidth + 6.5,
    y + 16.8
  );

  // Card 3: Net Quoted Investment
  doc.setFillColor(15, 23, 42);
  doc.setDrawColor(15, 23, 42);
  doc.roundedRect(margin + (colWidth + 3) * 2, y, colWidth, 19, 2, 2, 'FD');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(163, 230, 53);
  doc.text('NET QUOTED TOTAL (INCL. VAT)', margin + (colWidth + 3) * 2 + 3.5, y + 5.5);
  doc.setFontSize(13);
  doc.setTextColor(255, 255, 255);
  doc.text(
    formatPdfCurrency(details.finalTotal, details.currency),
    margin + (colWidth + 3) * 2 + 3.5,
    y + 12.5
  );
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.2);
  doc.setTextColor(203, 213, 225);
  doc.text(
    `Incl. ${formatPdfCurrency(details.taxAmount, details.currency)} VAT (${vatPct}%) ${periodLabel}`,
    margin + (colWidth + 3) * 2 + 3.5,
    y + 16.8
  );

  y += 24.5;

  // --- SELECTED MODULES TABLE ---
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(15, 23, 42);
  doc.text('Selected Modules, Bulk Discounts & Exclusive VAT Breakdown', margin, y + 3.5);

  y += 6.5;

  const drawTableHeader = (startY: number) => {
    doc.setFillColor(30, 58, 138);
    doc.rect(margin, startY, contentWidth, 7, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.8);
    doc.setTextColor(255, 255, 255);
    doc.text('#', margin + 2, startY + 4.7);
    doc.text('MODULE', margin + 7.5, startY + 4.7);
    doc.text('CATEGORY', margin + 64, startY + 4.7);
    doc.text('REGULAR', margin + 115, startY + 4.7, { align: 'right' });
    doc.text('DISC.', margin + 133, startY + 4.7, { align: 'right' });
    doc.text('NET EX. VAT', margin + 157, startY + 4.7, { align: 'right' });
    doc.text(`VAT (${vatPct}%)`, margin + contentWidth - 2, startY + 4.7, { align: 'right' });
    return startY + 7;
  };

  y = drawTableHeader(y);

  let pageNumber = 1;
  const discountMultiplier = 1 - details.bulkDiscountPercent / 100;

  if (details.selectedModules.length === 0) {
    doc.setFillColor(248, 250, 252);
    doc.rect(margin, y, contentWidth, 10, 'F');
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(8);
    doc.setTextColor(100, 116, 139);
    doc.text(
      'Base MsmeBooks Cloud Core configuration selected (no paid add-on modules toggled).',
      margin + 4,
      y + 6.2
    );
    y += 12;
  } else {
    details.selectedModules.forEach((mod, idx) => {
      const rowHeight = 9;
      if (y + rowHeight > pageHeight - 62) {
        drawFooter(pageNumber);
        doc.addPage();
        pageNumber += 1;
        y = 16;
        y = drawTableHeader(y);
      }

      if (idx % 2 === 0) {
        doc.setFillColor(248, 250, 252);
      } else {
        doc.setFillColor(255, 255, 255);
      }
      doc.rect(margin, y, contentWidth, rowHeight, 'F');
      doc.setDrawColor(241, 245, 249);
      doc.line(margin, y + rowHeight, margin + contentWidth, y + rowHeight);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.2);
      doc.setTextColor(100, 116, 139);
      doc.text(String(idx + 1), margin + 2, y + 5.7);

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.6);
      doc.setTextColor(15, 23, 42);
      const cleanName = mod.name.length > 32 ? mod.name.substring(0, 30) + '...' : mod.name;
      doc.text(cleanName, margin + 7.5, y + 4.3);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(6.2);
      doc.setTextColor(100, 116, 139);
      const activeTaxPlan = resolveSelectedTaxPlan(mod, details.selectedTaxPlanByModule);
      const desc = activeTaxPlan
        ? `${activeTaxPlan.tierName} - ${activeTaxPlan.invoiceVolume}`
        : (mod.shortDescription || mod.fullDescription || '');
      const cleanDesc = desc.length > 40 ? desc.substring(0, 38) + '...' : desc;
      doc.text(cleanDesc, margin + 7.5, y + 7.5);

      doc.setFontSize(6.6);
      doc.setTextColor(71, 85, 105);
      const cleanCat = mod.category.length > 16 ? mod.category.substring(0, 14) + '...' : mod.category;
      doc.text(cleanCat, margin + 64, y + 5.7);

      const vatLine = vatLineMap.get(mod.id);

      if (mod.isCore) {
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(7);
        doc.setTextColor(21, 128, 61);
        doc.text('Core Free', margin + 115, y + 5.7, { align: 'right' });
        doc.text('Bundled', margin + 133, y + 5.7, { align: 'right' });
        doc.text(formatPdfCurrency(0, details.currency), margin + 157, y + 5.7, { align: 'right' });
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(148, 163, 184);
        doc.text(formatPdfCurrency(0, details.currency), margin + contentWidth - 2, y + 5.7, { align: 'right' });
      } else if (mod.isOneTime) {
        const rawOneTimeNGN = activeTaxPlan
          ? (details.billingCycle === 'annual' ? activeTaxPlan.annualPriceNGN : activeTaxPlan.monthlyPriceNGN)
          : mod.regularPriceMonthly;
        const oneTimeVal = convertFromNGN(rawOneTimeNGN, details.currency);
        const netExVat = vatLine ? vatLine.netExclVat : oneTimeVal;
        const vatAmt = vatLine ? vatLine.vatAmount : netExVat * (vatPct / 100);

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(7);
        doc.setTextColor(100, 116, 139);
        doc.text(formatPdfCurrency(oneTimeVal, details.currency), margin + 115, y + 5.7, { align: 'right' });

        doc.setFont('helvetica', 'bold');
        doc.setTextColor(30, 58, 138);
        doc.text('One-time', margin + 133, y + 5.7, { align: 'right' });
        doc.text(formatPdfCurrency(netExVat, details.currency), margin + 157, y + 5.7, { align: 'right' });

        doc.setFont('helvetica', 'normal');
        doc.setTextColor(vatAmt > 0 ? 51 : 148, vatAmt > 0 ? 65 : 163, vatAmt > 0 ? 85 : 184);
        doc.text(
          vatAmt > 0 ? `+${formatPdfCurrency(vatAmt, details.currency)}` : formatPdfCurrency(0, details.currency),
          margin + contentWidth - 2,
          y + 5.7,
          { align: 'right' }
        );
      } else {
        const rawNGN = activeTaxPlan
          ? (details.billingCycle === 'annual' ? activeTaxPlan.annualPriceNGN : activeTaxPlan.monthlyPriceNGN)
          : (details.billingCycle === 'annual' ? mod.regularPriceAnnual : mod.regularPriceMonthly);
        const regularVal = convertFromNGN(rawNGN, details.currency);
        const netExVat = vatLine ? vatLine.netExclVat : regularVal * discountMultiplier;
        const vatAmt = vatLine ? vatLine.vatAmount : netExVat * (vatPct / 100);

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(7);
        doc.setTextColor(148, 163, 184);
        doc.text(formatPdfCurrency(regularVal, details.currency), margin + 115, y + 5.7, { align: 'right' });

        doc.setFont('helvetica', 'bold');
        doc.setTextColor(21, 128, 61);
        doc.text(
          details.bulkDiscountPercent > 0 ? `-${details.bulkDiscountPercent}%` : '0%',
          margin + 133,
          y + 5.7,
          { align: 'right' }
        );

        doc.setTextColor(30, 58, 138);
        doc.text(formatPdfCurrency(netExVat, details.currency), margin + 157, y + 5.7, { align: 'right' });

        doc.setFont('helvetica', 'normal');
        doc.setTextColor(vatAmt > 0 ? 51 : 148, vatAmt > 0 ? 65 : 163, vatAmt > 0 ? 85 : 184);
        doc.text(
          vatAmt > 0 ? `+${formatPdfCurrency(vatAmt, details.currency)}` : formatPdfCurrency(0, details.currency),
          margin + contentWidth - 2,
          y + 5.7,
          { align: 'right' }
        );
      }

      y += rowHeight;
    });
  }

  y += 6;

  // --- QUOTATION TOTALS, DISCOUNTS & EXCLUSIVE VAT SUMMARY ---
  const netBeforeTax =
    details.netBeforeTax ??
    Math.max(0, details.grossRegular - details.bulkDiscountAmount - details.annualDiscountAmount);

  const lineItems: Array<{ label: string; value: string; color: [number, number, number]; bold?: boolean }> = [
    {
      label: 'Base MsmeBooks Cloud Core (includes 2 Users, 1 Branch, 1 Depot)',
      value: formatPdfCurrency(details.baseCost, details.currency),
      color: [51, 65, 85]
    },
    {
      label: `Selected Add-On Modules Catalog Subtotal (${details.selectedModules.length})`,
      value: formatPdfCurrency(details.modulesCost, details.currency),
      color: [51, 65, 85]
    }
  ];

  if (details.usersCost > 0) {
    lineItems.push({
      label: `Additional User Licenses (${details.users - 2} extra)`,
      value: formatPdfCurrency(details.usersCost, details.currency),
      color: [51, 65, 85]
    });
  }
  if (details.branchesCost > 0) {
    lineItems.push({
      label: `Multi-Branch Licenses (${details.branches - 1} extra)`,
      value: formatPdfCurrency(details.branchesCost, details.currency),
      color: [51, 65, 85]
    });
  }
  if (details.warehousesCost > 0) {
    lineItems.push({
      label: `Multi-Warehouse Licenses (${details.warehouses - 1} extra)`,
      value: formatPdfCurrency(details.warehousesCost, details.currency),
      color: [51, 65, 85]
    });
  }

  lineItems.push({
    label: 'Gross Regular Subtotal',
    value: formatPdfCurrency(details.grossRegular, details.currency),
    color: [100, 116, 139]
  });

  if (details.bulkDiscountPercent > 0 || details.bulkDiscountAmount > 0) {
    lineItems.push({
      label: `Applied Bulk Module Discount (${details.bulkDiscountPercent}% - ${details.bulkTier.tierName})`,
      value: `-${formatPdfCurrency(details.bulkDiscountAmount, details.currency)}`,
      color: [21, 128, 61],
      bold: true
    });
  }

  if (details.annualDiscountAmount > 0) {
    lineItems.push({
      label: `Annual Prepayment Discount (${details.annualDiscountPercent}% on Core & Licenses)`,
      value: `-${formatPdfCurrency(details.annualDiscountAmount, details.currency)}`,
      color: [21, 128, 61],
      bold: true
    });
  }

  lineItems.push({
    label: 'Taxable Net Subtotal (Excl. VAT)',
    value: formatPdfCurrency(netBeforeTax, details.currency),
    color: [15, 23, 42],
    bold: true
  });

  lineItems.push({
    label: `Calculated Exclusive VAT (${vatPct}% · ${jurisdictionCountry})`,
    value:
      details.taxAmount > 0
        ? `+${formatPdfCurrency(details.taxAmount, details.currency)}`
        : formatPdfCurrency(0, details.currency),
    color: details.taxAmount > 0 ? [30, 58, 138] : [100, 116, 139],
    bold: details.taxAmount > 0
  });

  if (
    details.planVatAmount !== undefined &&
    details.modulesVatAmount !== undefined &&
    details.taxAmount > 0
  ) {
    lineItems.push({
      label: `   Core & Licenses VAT (${formatPdfCurrency(details.planVatAmount, details.currency)}) + Modules VAT (${formatPdfCurrency(details.modulesVatAmount, details.currency)})`,
      value: '',
      color: [100, 116, 139]
    });
  }

  const boxHeight = Math.max(40, 13 + lineItems.length * 5.0);

  // Ensure summary box fits cleanly above page footer
  if (y + boxHeight > pageHeight - 14) {
    drawFooter(pageNumber);
    doc.addPage();
    pageNumber += 1;
    y = 18;
  }

  doc.setFillColor(241, 245, 249);
  doc.setDrawColor(203, 213, 225);
  doc.roundedRect(margin, y, contentWidth, boxHeight, 2, 2, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(15, 23, 42);
  doc.text('Quotation Summary, Bulk Discounts & VAT', margin + 4, y + 6);

  let itemY = y + 11.5;
  const leftValX = margin + contentWidth - 54;
  lineItems.forEach((item) => {
    doc.setFont('helvetica', item.bold ? 'bold' : 'normal');
    doc.setFontSize(7.3);
    doc.setTextColor(item.color[0], item.color[1], item.color[2]);
    doc.text(item.label, margin + 4, itemY);
    if (item.value) {
      doc.text(item.value, leftValX, itemY, { align: 'right' });
    }
    itemY += 5.0;
  });

  // Right Net Total Callout inside Summary Box
  const totalBoxW = 48;
  const totalBoxX = margin + contentWidth - totalBoxW - 3;
  doc.setFillColor(15, 23, 42);
  doc.roundedRect(totalBoxX, y + 3.5, totalBoxW, boxHeight - 7, 2, 2, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.2);
  doc.setTextColor(163, 230, 53);
  doc.text('NET QUOTED TOTAL', totalBoxX + 3.5, y + 10);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(6.5);
  doc.setTextColor(148, 163, 184);
  doc.text(`Incl. ${vatPct}% Exclusive VAT`, totalBoxX + 3.5, y + 14);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(255, 255, 255);
  doc.text(formatPdfCurrency(details.finalTotal, details.currency), totalBoxX + 3.5, y + 21.5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(6.8);
  doc.setTextColor(203, 213, 225);
  doc.text(`Billed ${details.billingCycle} (${periodLabel})`, totalBoxX + 3.5, y + 27);
  doc.setTextColor(163, 230, 53);
  doc.text(
    `Saved: ${formatPdfCurrency(details.totalDiscount, details.currency)}`,
    totalBoxX + 3.5,
    y + 32
  );

  drawFooter(pageNumber);

  return doc;
}


