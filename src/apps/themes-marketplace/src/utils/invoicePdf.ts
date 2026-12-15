import { CurrencyCode, PurchasedProduct } from '../types/marketplace';
import { CURRENCIES } from '../data/mockData';
import { formatCurrency, calculateTax } from './currency';

export const downloadPurchaseInvoicePdf = async (
  invoice: PurchasedProduct,
  selectedCurrency: CurrencyCode
) => {
  const { jsPDF } = await import('jspdf');
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const currencyConfig = CURRENCIES[selectedCurrency] || CURRENCIES.USD;

  // Brand Header Banner (#0A3D91)
  doc.setFillColor(10, 61, 145);
  doc.rect(0, 0, pageWidth, 40, 'F');

  // Accent Lemon Green Strip (#84CC16)
  doc.setFillColor(132, 204, 22);
  doc.rect(0, 40, pageWidth, 2.5, 'F');

  // Brand Title
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(20);
  doc.text('MsmeBooks Marketplace', 16, 18);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(219, 234, 254);
  doc.text('Official Themes, POS Storefronts & Business Assets Tax Invoice', 16, 26);
  doc.text('support@msmebooks.africa | msmesbooks@gmail.com', 16, 32);

  // Invoice Label Right Side
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text('TAX INVOICE', pageWidth - 16, 18, { align: 'right' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.text(`Invoice #: ${invoice.orderNumber}`, pageWidth - 16, 26, { align: 'right' });
  doc.text(`Date Issued: ${invoice.purchaseDate}`, pageWidth - 16, 32, { align: 'right' });

  // Customer & Billing Section
  let y = 55;
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text('BILLED TO:', 16, y);
  doc.text('PAYMENT & COMPLIANCE DETAILS:', 110, y);

  y += 6;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(51, 65, 85);
  doc.text('Alaba Mega Supermarket Ltd', 16, y);
  doc.text(`Gateway: ${invoice.paymentGateway}`, 110, y);

  y += 5;
  doc.text('Account: msmesbooks@gmail.com', 16, y);
  doc.text(`Currency: ${currencyConfig.code} (${currencyConfig.name})`, 110, y);

  y += 5;
  doc.text(`Workspaces: ${invoice.installedWorkspaces.join(', ') || 'Primary Tenant'}`, 16, y);
  doc.text('Status: PAID (Verified 200 OK)', 110, y);

  // Line Items Table Header
  y += 14;
  doc.setFillColor(241, 245, 249);
  doc.roundedRect(16, y, pageWidth - 32, 10, 2, 2, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(15, 23, 42);
  doc.text('ITEM / DIGITAL PRODUCT', 20, y + 6.5);
  doc.text('LICENSE TIER', 112, y + 6.5);
  doc.text('AMOUNT', pageWidth - 20, y + 6.5, { align: 'right' });

  // Line Item Row
  y += 16;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(15, 23, 42);
  const titleLines = doc.splitTextToSize(invoice.templateTitle, 86);
  doc.text(titleLines, 20, y);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(71, 85, 105);
  const licenseLines = doc.splitTextToSize(invoice.licenseType, 45);
  doc.text(licenseLines, 112, y);

  const subtotalText =
    invoice.amountPaid === 0 ? 'FREE ($0.00)' : formatCurrency(invoice.amountPaid, selectedCurrency);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(15, 23, 42);
  doc.text(subtotalText, pageWidth - 20, y, { align: 'right' });

  const rowHeight = Math.max(titleLines.length, licenseLines.length) * 5;
  y += rowHeight + 4;
  doc.setFont('courier', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(15, 82, 186);
  doc.text(`License Key: ${invoice.licenseKey}  |  Version: v${invoice.version}`, 20, y);

  // Divider
  y += 8;
  doc.setDrawColor(226, 232, 240);
  doc.line(16, y, pageWidth - 16, y);

  // Totals Summary Block
  const { taxAmountInUSD, taxRatePercent } = calculateTax(invoice.amountPaid, selectedCurrency);
  const netSubtotalUSD = Math.max(0, invoice.amountPaid - taxAmountInUSD);

  y += 10;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(71, 85, 105);
  doc.text('Net Amount (Excl. Tax):', 120, y);
  doc.text(
    invoice.amountPaid === 0 ? formatCurrency(0, selectedCurrency) : formatCurrency(netSubtotalUSD, selectedCurrency),
    pageWidth - 20,
    y,
    { align: 'right' }
  );

  y += 6;
  doc.text(`Regional VAT / Tax (${taxRatePercent}%):`, 120, y);
  doc.text(
    invoice.amountPaid === 0 ? formatCurrency(0, selectedCurrency) : formatCurrency(taxAmountInUSD, selectedCurrency),
    pageWidth - 20,
    y,
    { align: 'right' }
  );

  y += 8;
  doc.setFillColor(235, 243, 255);
  doc.roundedRect(116, y - 5.5, pageWidth - 132, 11, 2, 2, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(10, 61, 145);
  doc.text('TOTAL PAID:', 120, y + 1.5);
  doc.text(
    invoice.amountPaid === 0 ? 'FREE' : formatCurrency(invoice.amountPaid, selectedCurrency),
    pageWidth - 20,
    y + 1.5,
    { align: 'right' }
  );

  // Compliance Box
  y += 22;
  doc.setFillColor(247, 254, 231);
  doc.setDrawColor(190, 242, 100);
  doc.roundedRect(16, y, pageWidth - 32, 22, 2.5, 2.5, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(77, 124, 15);
  doc.text('PAN-AFRICAN TAX & AUDIT VERIFICATION', 20, y + 7);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(54, 83, 20);
  doc.text(
    'This digital tax invoice is formatted for FIRS (Nigeria), KRA eTIMS (Kenya), GRA VAT (Ghana), and SARS (South Africa).',
    20,
    y + 13
  );
  doc.text(
    `Verification Hash: MSME-${invoice.orderNumber}-${invoice.templateId.toUpperCase()}`,
    20,
    y + 18
  );

  // Footer
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(148, 163, 184);
  doc.text(
    'Generated by MsmeBooks Marketplace Billing Engine • Thank you for building with MsmeBooks.',
    pageWidth / 2,
    doc.internal.pageSize.getHeight() - 12,
    { align: 'center' }
  );

  doc.save(`${invoice.orderNumber}.pdf`);
};
