import {
  INVOICE_ACCENT_THEMES,
  INVOICE_SECTOR_TEMPLATES,
  InvoiceDraft,
  REGIONAL_TAX_INVOICE_SPECS,
  computeInvoiceTaxTotals,
} from '../data/invoiceTemplates';
import { REGIONAL_TAX_PROFILES } from '../data/regionalTaxLaws';

function formatPdfMoney(amount: number, currency: string): string {
  const formatted = new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
  return `${currency} ${formatted}`;
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const num = parseInt(clean, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

export async function generateTaxCompliantInvoicePdf(draft: InvoiceDraft): Promise<void> {
  const { jsPDF } = await import('jspdf');
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const sector =
    INVOICE_SECTOR_TEMPLATES.find((s) => s.id === draft.sectorTemplateId) ??
    INVOICE_SECTOR_TEMPLATES[0];
  const theme =
    INVOICE_ACCENT_THEMES.find((t) => t.id === draft.accentThemeId) ??
    INVOICE_ACCENT_THEMES[0];
  const regionSpec = REGIONAL_TAX_INVOICE_SPECS[draft.region];
  const regionProfile = REGIONAL_TAX_PROFILES.find(
    (p) => p.code === draft.region
  );
  const totals = computeInvoiceTaxTotals(draft);

  const primaryRgb = hexToRgb(theme.hexPrimary);
  const accentRgb = hexToRgb(theme.hexAccent);
  const tintRgb = hexToRgb(theme.hexTint);

  const pageWidth = 210;
  const pageHeight = 297;
  const margin = 15;
  const contentWidth = pageWidth - margin * 2;

  // Top Banner Bar
  doc.setFillColor(...primaryRgb);
  doc.rect(0, 0, pageWidth, 34, 'F');

  // Accent stripe along bottom of top banner
  doc.setFillColor(...accentRgb);
  doc.rect(0, 34, pageWidth, 1.5, 'F');

  // Seller Company Name (Left Header)
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(15);
  doc.text(draft.sellerName || 'MsmeBooks Business', margin, 14);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(226, 232, 240);
  const sellerAddressLines = doc.splitTextToSize(
    draft.sellerAddress || '',
    102
  );
  doc.text(sellerAddressLines, margin, 20);
  if (draft.options.showTinBlocks) {
    doc.text(
      `${regionSpec.tinLabel}: ${draft.sellerTin || 'Pending'}`,
      margin,
      29
    );
  }

  // Document Title & Invoice # (Right Header)
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.text(sector.documentTitle, pageWidth - margin, 13, { align: 'right' });

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(...accentRgb);
  doc.text(draft.invoiceNumber, pageWidth - margin, 20, { align: 'right' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(226, 232, 240);
  doc.text(
    `Issued: ${draft.issueDate}   |   Due: ${draft.dueDate}`,
    pageWidth - margin,
    27,
    { align: 'right' }
  );

  let y = 44;

  // Two-column metadata section: Bill To (Left) & Sector / Jurisdiction Details (Right)
  doc.setFillColor(...tintRgb);
  doc.roundedRect(margin, y, contentWidth, 30, 2, 2, 'F');

  // Left: Bill To
  doc.setTextColor(100, 116, 139);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.text('BILL TO (RECIPIENT)', margin + 4, y + 6);

  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.text(draft.buyerName || 'Customer Name', margin + 4, y + 12);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(51, 65, 85);
  const buyerAddrLines = doc.splitTextToSize(draft.buyerAddress || '', 82);
  doc.text(buyerAddrLines, margin + 4, y + 17.5);

  if (draft.options.showTinBlocks) {
    doc.setFont('helvetica', 'bold');
    doc.text(
      `Buyer ${regionSpec.tinLabel}: ${draft.buyerTin || 'N/A'}`,
      margin + 4,
      y + 26.5
    );
  }

  // Right: Sector & Tax Jurisdiction Metadata
  const rightColX = margin + contentWidth * 0.54;
  doc.setTextColor(100, 116, 139);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.text(
    `SECTOR: ${sector.name.toUpperCase()}`,
    rightColX,
    y + 6
  );

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(15, 23, 42);
  doc.text(
    `Jurisdiction: ${regionProfile?.country ?? draft.region} (${regionProfile?.authorityShort ?? ''})`,
    rightColX,
    y + 12
  );
  doc.text(
    `${sector.referenceFieldLabel}: ${draft.referenceValue || '—'}`,
    rightColX,
    y + 17.5
  );
  doc.text(
    `${sector.secondaryFieldLabel}: ${draft.secondaryValue || '—'}`,
    rightColX,
    y + 23
  );
  if (draft.options.showStatutorySeal) {
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(...primaryRgb);
    doc.text(
      `e-Invoice Ref: ${draft.eInvoiceVerificationCode}`,
      rightColX,
      y + 28
    );
  }

  y += 37;

  // Line Items Table Header
  doc.setFillColor(...primaryRgb);
  doc.rect(margin, y, contentWidth, 8.5, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);

  const colDescX = margin + 3;
  const colQtyX = margin + 104;
  const colUnitX = margin + 132;
  const colVatX = margin + 150;
  const colTotalX = pageWidth - margin - 3;

  doc.text(sector.itemColumnLabel, colDescX, y + 5.7);
  doc.text('Qty', colQtyX, y + 5.7, { align: 'right' });
  doc.text('Unit Price', colUnitX, y + 5.7, { align: 'right' });
  doc.text('VAT %', colVatX, y + 5.7, { align: 'right' });
  doc.text('Line Total', colTotalX, y + 5.7, { align: 'right' });

  y += 9;

  // Line Items Rows
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);

  draft.items.forEach((item, index) => {
    const descLines = doc.splitTextToSize(item.description || 'Line item', 88);
    const metaParts: string[] = [];
    if (item.category) metaParts.push(item.category);
    if (item.referenceCode) metaParts.push(`Ref: ${item.referenceCode}`);
    const metaText = metaParts.join('  |  ');

    const rowHeight = Math.max(11, descLines.length * 4.2 + (metaText ? 5.5 : 3));

    if (y + rowHeight > pageHeight - 75) {
      doc.addPage();
      y = 18;
    }

    if (index % 2 === 1) {
      doc.setFillColor(248, 250, 252);
      doc.rect(margin, y, contentWidth, rowHeight, 'F');
    }

    doc.setTextColor(15, 23, 42);
    doc.setFont('helvetica', 'bold');
    doc.text(descLines, colDescX, y + 4.8);

    if (metaText) {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.2);
      doc.setTextColor(100, 116, 139);
      doc.text(metaText, colDescX, y + 4.8 + descLines.length * 4.1);
      doc.setFontSize(8.5);
    }

    const lineSubtotal = item.quantity * item.unitPrice;
    doc.setTextColor(30, 41, 59);
    doc.setFont('helvetica', 'normal');
    doc.text(String(item.quantity), colQtyX, y + 5, { align: 'right' });
    doc.text(
      formatPdfMoney(item.unitPrice, draft.currency),
      colUnitX,
      y + 5,
      { align: 'right' }
    );
    doc.text(`${item.vatRatePercent}%`, colVatX, y + 5, { align: 'right' });
    doc.setFont('helvetica', 'bold');
    doc.text(
      formatPdfMoney(lineSubtotal, draft.currency),
      colTotalX,
      y + 5,
      { align: 'right' }
    );

    doc.setDrawColor(226, 232, 240);
    doc.line(margin, y + rowHeight, pageWidth - margin, y + rowHeight);
    y += rowHeight;
  });

  y += 6;

  if (y > pageHeight - 78) {
    doc.addPage();
    y = 20;
  }

  // Bottom Summary: Left Notes & Payment Rails | Right Totals Breakdown
  const summaryStartY = y;
  const leftBoxWidth = 94;

  // Left: Payment Instructions & Notes
  if (draft.options.showPaymentRails && draft.sellerBankDetails) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(...primaryRgb);
    doc.text('PAYMENT & SETTLEMENT INSTRUCTIONS', margin, y + 4);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(51, 65, 85);
    const bankLines = doc.splitTextToSize(draft.sellerBankDetails, leftBoxWidth);
    doc.text(bankLines, margin, y + 9);
    y += 9 + bankLines.length * 4 + 4;
  }

  if (draft.notes) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(71, 85, 105);
    doc.text('COMPLIANCE & TERMS NOTE', margin, y + 2);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.8);
    doc.setTextColor(100, 116, 139);
    const noteLines = doc.splitTextToSize(draft.notes, leftBoxWidth);
    doc.text(noteLines, margin, y + 7);
  }

  // Right: Totals Table
  const totX = margin + 102;
  const totValX = pageWidth - margin;
  let ty = summaryStartY + 4;

  const drawTotalRow = (
    label: string,
    val: string,
    bold = false,
    color: [number, number, number] = [30, 41, 59]
  ) => {
    doc.setFont('helvetica', bold ? 'bold' : 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(...color);
    doc.text(label, totX, ty);
    doc.text(val, totValX, ty, { align: 'right' });
    ty += 5.5;
  };

  drawTotalRow('Taxable Subtotal', formatPdfMoney(totals.subtotal, draft.currency));

  if (totals.ghanaStraightLeviesTotal > 0) {
    drawTotalRow(
      'NHIL (2.5%) + GETFund (2.5%)',
      formatPdfMoney(totals.nhilAmount + totals.getFundAmount, draft.currency)
    );
    drawTotalRow(
      'COVID-19 Health Levy (1%)',
      formatPdfMoney(totals.covidLevyAmount, draft.currency)
    );
  }

  if (totals.sectorLevyAmount > 0) {
    drawTotalRow(
      `${sector.defaultLevyLabel} (${draft.options.sectorLevyPercent}%)`,
      formatPdfMoney(totals.sectorLevyAmount, draft.currency)
    );
  }

  drawTotalRow(
    regionSpec.vatLabel,
    formatPdfMoney(totals.vatTotal, draft.currency)
  );

  drawTotalRow(
    'Gross Invoice Total',
    formatPdfMoney(totals.grossInvoiceTotal, draft.currency),
    true,
    [15, 23, 42]
  );

  if (totals.whtDeductionAmount > 0) {
    drawTotalRow(
      `Less WHT Deduction (${draft.whtRatePercent}%)`,
      `-${formatPdfMoney(totals.whtDeductionAmount, draft.currency)}`,
      false,
      [180, 83, 9]
    );
  }

  if (totals.retentionHoldbackAmount > 0) {
    drawTotalRow(
      `Less Retention Holdback (${draft.options.retentionPercent}%)`,
      `-${formatPdfMoney(totals.retentionHoldbackAmount, draft.currency)}`,
      false,
      [180, 83, 9]
    );
  }

  // Highlighted Net Payable Box
  ty += 1.5;
  doc.setFillColor(...primaryRgb);
  doc.roundedRect(totX - 3, ty - 4.5, totValX - totX + 5, 10, 1.5, 1.5, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(255, 255, 255);
  doc.text('NET AMOUNT PAYABLE', totX, ty + 2);
  doc.setTextColor(...accentRgb);
  doc.text(
    formatPdfMoney(totals.netPayableAmount, draft.currency),
    totValX - 1,
    ty + 2,
    { align: 'right' }
  );

  // Statutory Compliance Footer
  const footerY = pageHeight - 24;
  doc.setDrawColor(203, 213, 225);
  doc.line(margin, footerY, pageWidth - margin, footerY);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(...primaryRgb);
  doc.text(
    `${regionSpec.eInvoiceAuthorityLabel}  |  Verification ID: ${draft.eInvoiceVerificationCode}`,
    margin,
    footerY + 5
  );

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.2);
  doc.setTextColor(100, 116, 139);
  const footerLines = doc.splitTextToSize(
    regionSpec.statutoryFooterNote,
    contentWidth
  );
  doc.text(footerLines, margin, footerY + 9.5);

  const safeFilename = `${draft.invoiceNumber.replace(/[^a-zA-Z0-9_-]/g, '_')}.pdf`;
  doc.save(safeFilename);
}
