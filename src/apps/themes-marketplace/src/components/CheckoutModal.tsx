import React, { useState } from 'react';
import {
  X,
  Check,
  CheckCircle2,
  CreditCard,
  Smartphone,
  Building2,
  QrCode,
  ArrowRight,
  Lock,
  Download,
  Loader2,
  Copy,
  Layers,
  Zap,
  Percent,
  Wrench,
  Printer,
  FileText,
  FileDown,
} from 'lucide-react';
import { jsPDF } from 'jspdf';
import {
  CartItem,
  CurrencyCode,
  AfricanRegion,
  BundleSummaryInfo,
  LanguageCode,
} from '../types/marketplace';
import { CURRENCIES, PAYMENT_GATEWAYS, CONNECTED_WORKSPACES } from '../data/mockData';
import { formatCurrency, calculateTax } from '../utils/currency';
import { getTranslations } from '../i18n/translations';

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  selectedCurrency: CurrencyCode;
  language?: LanguageCode;
  appliedDiscountPercent: number;
  discountCode: string;
  bundleInfo?: BundleSummaryInfo;
  isQuickBuy?: boolean;
  onToggleImplementation?: (templateId: string) => void;
  onPaymentSuccess: (purchasedItems: CartItem[], orderRef: string, gatewayName: string) => void;
}

export const CheckoutModal: React.FC<CheckoutModalProps> = ({
  isOpen,
  onClose,
  items,
  selectedCurrency,
  language = 'en',
  appliedDiscountPercent,
  bundleInfo,
  isQuickBuy = false,
  onToggleImplementation,
  onPaymentSuccess,
}) => {
  const [step, setStep] = useState<'details' | 'gateway' | 'processing' | 'success'>('details');

  const [customerName, setCustomerName] = useState<string>('Babajide Adeleke');
  const [customerEmail, setCustomerEmail] = useState<string>('msmesbooks@gmail.com');
  const [customerPhone, setCustomerPhone] = useState<string>('+234 803 123 4567');
  const [selectedWorkspace, setSelectedWorkspace] = useState<string>(CONNECTED_WORKSPACES[0].id);

  const currentCurrencyConfig = CURRENCIES[selectedCurrency] || CURRENCIES.USD;
  const [activeRegion, setActiveRegion] = useState<AfricanRegion>(currentCurrencyConfig.region);

  const availableGateways = PAYMENT_GATEWAYS.filter(
    (g) =>
      g.region === activeRegion ||
      g.region === 'global' ||
      g.currencies.includes(selectedCurrency)
  );

  const [selectedGatewayId, setSelectedGatewayId] = useState<string>(
    availableGateways[0]?.id || PAYMENT_GATEWAYS[0].id
  );

  const [mpesaPhone, setMpesaPhone] = useState<string>('+254 712 345 678');
  const [cardNumber, setCardNumber] = useState<string>('4084 •••• •••• 1289');
  const [selectedBank, setSelectedBank] = useState<string>('Capitec Bank');
  const [copiedRef, setCopiedRef] = useState<boolean>(false);

  const [orderReference, setOrderReference] = useState<string>('');
  const [generatedLicenseKey, setGeneratedLicenseKey] = useState<string>('');
  const [showProForma, setShowProForma] = useState<boolean>(false);
  const [proFormaRef] = useState<string>(
    `PRO-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 89999)}`
  );

  React.useEffect(() => {
    if (isOpen) {
      setStep('details');
      setShowProForma(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const t = getTranslations(language);

  // Pricing calculations (Original Theme Cost separated from Implementation Cost)
  const totalUnitCount = items.reduce((acc, item) => acc + (item.quantity ?? 1), 0);
  const themeSubtotalUSD = items.reduce(
    (acc, item) => acc + item.priceInUSD * (item.quantity ?? 1),
    0
  );
  const implementationTotalUSD = items.reduce((acc, item) => {
    const implFee = item.implementationCostUSD ?? item.template.implementationCostUSD ?? 0;
    return acc + (item.includeImplementation && implFee > 0 ? implFee : 0);
  }, 0);
  const bundleDiscountUSD = bundleInfo?.isBundle ? bundleInfo.discountAmountUSD : 0;
  const afterBundleUSD = Math.max(0, themeSubtotalUSD - bundleDiscountUSD);
  const promoDiscountUSD = (afterBundleUSD * appliedDiscountPercent) / 100;
  const discountedThemeSubtotalUSD = Math.max(0, afterBundleUSD - promoDiscountUSD);
  const netSubtotalUSD = discountedThemeSubtotalUSD + implementationTotalUSD;
  const { taxAmountInUSD, taxRatePercent } = calculateTax(
    netSubtotalUSD,
    selectedCurrency
  );
  const finalTotalUSD = netSubtotalUSD + taxAmountInUSD;

  const selectedGateway =
    PAYMENT_GATEWAYS.find((g) => g.id === selectedGatewayId) || PAYMENT_GATEWAYS[0];

  const handleProcessPayment = () => {
    setStep('processing');
    const orderRef = `MSME-ORD-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const licKey = `MSME-LIC-${Math.random().toString(36).substring(2, 6).toUpperCase()}-${Math.random()
      .toString(36)
      .substring(2, 6)
      .toUpperCase()}-LIVE`;

    setOrderReference(orderRef);
    setGeneratedLicenseKey(licKey);

    setTimeout(() => {
      setStep('success');
      onPaymentSuccess(items, orderRef, selectedGateway.name);
    }, 2400);
  };

  const handleCopyLicense = () => {
    navigator.clipboard.writeText(generatedLicenseKey);
    setCopiedRef(true);
    setTimeout(() => setCopiedRef(false), 2000);
  };

  const selectedWorkspaceObj =
    CONNECTED_WORKSPACES.find((w) => w.id === selectedWorkspace) || CONNECTED_WORKSPACES[0];

  const handleDownloadProFormaPdf = () => {
    const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    const pageWidth = doc.internal.pageSize.getWidth();

    doc.setFillColor(10, 61, 145);
    doc.rect(0, 0, pageWidth, 36, 'F');
    doc.setFillColor(132, 204, 22);
    doc.rect(0, 36, pageWidth, 2.5, 'F');

    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(18);
    doc.text('MsmeBooks Marketplace', 16, 17);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.text('PRO-FORMA INVOICE FOR BUSINESS ACCOUNTING & TAX APPROVAL', 16, 25);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.text(proFormaRef, pageWidth - 16, 17, { align: 'right' });
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.text(`Issued: ${new Date().toLocaleDateString()}`, pageWidth - 16, 25, { align: 'right' });

    let y = 50;
    doc.setTextColor(15, 23, 42);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.text('BILLED BUSINESS ENTITY:', 16, y);
    y += 6;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.text(`${customerName} — ${selectedWorkspaceObj.name}`, 16, y);
    y += 5;
    doc.text(`Email: ${customerEmail} | Phone: ${customerPhone}`, 16, y);

    y += 12;
    doc.setFillColor(241, 245, 249);
    doc.rect(16, y, pageWidth - 32, 9, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.text('TEMPLATE / IMPLEMENTATION ITEM', 20, y + 6);
    doc.text('AMOUNT', pageWidth - 20, y + 6, { align: 'right' });

    y += 14;
    doc.setFont('helvetica', 'normal');
    items.forEach((item) => {
      const qty = item.quantity ?? 1;
      const implFee = item.implementationCostUSD ?? item.template.implementationCostUSD ?? 0;
      doc.text(`${item.template.title} (${item.licenseType} × ${qty})`, 20, y);
      doc.text(formatCurrency(item.priceInUSD * qty, selectedCurrency), pageWidth - 20, y, {
        align: 'right',
      });
      y += 6;
      if (item.includeImplementation && implFee > 0) {
        doc.setFontSize(8.5);
        doc.text(`  + Optional Implementation & Setup`, 20, y);
        doc.text(formatCurrency(implFee, selectedCurrency), pageWidth - 20, y, { align: 'right' });
        doc.setFontSize(9.5);
        y += 6;
      }
    });

    y += 6;
    doc.line(16, y, pageWidth - 16, y);
    y += 8;
    doc.text(`Net Subtotal:`, 120, y);
    doc.text(formatCurrency(netSubtotalUSD, selectedCurrency), pageWidth - 20, y, { align: 'right' });
    y += 6;
    doc.text(`Estimated VAT (${taxRatePercent}%):`, 120, y);
    doc.text(formatCurrency(taxAmountInUSD, selectedCurrency), pageWidth - 20, y, {
      align: 'right',
    });
    y += 8;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.text(`PRO-FORMA TOTAL:`, 120, y);
    doc.text(formatCurrency(finalTotalUSD, selectedCurrency), pageWidth - 20, y, {
      align: 'right',
    });

    y += 16;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(71, 85, 105);
    doc.text(
      'Tax-Deductible Business Software Expense Quote — Valid for 14 days for internal finance approval.',
      16,
      y
    );

    doc.save(`${proFormaRef}.pdf`);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 animate-fade-in">
      <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl max-w-3xl w-full overflow-hidden border border-slate-200 dark:border-slate-800 max-h-[92vh] flex flex-col">
        {/* Top Header */}
        <div className="px-6 py-4 bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#0F52BA] text-white flex items-center justify-center">
              <Lock className="w-4 h-4 text-[#84CC16]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-extrabold text-sm text-slate-900 dark:text-white">
                  {t.checkout.title}
                </h3>
                {isQuickBuy && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-black bg-[#84CC16] text-[#0A3D91]">
                    <Zap className="w-3 h-3" />
                    {t.checkout.quickBuyBadge}
                  </span>
                )}
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {t.checkout.subtitle}
              </p>
            </div>
          </div>

          {step !== 'processing' && (
            <button
              onClick={onClose}
              className="p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-800 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto flex-1">
          {/* STEP 1: BILLING & WORKSPACE DETAILS */}
          {step === 'details' && (
            <div className="space-y-6">
              {/* Order Summary Strip */}
              <div className="p-4 bg-blue-50/70 dark:bg-blue-950/40 rounded-2xl border border-blue-200 dark:border-blue-800/70 flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <span className="text-[11px] font-bold text-[#0F52BA] dark:text-sky-400 uppercase tracking-wider block">
                    {t.checkout.orderSummary} ({totalUnitCount}{' '}
                    {totalUnitCount === 1 ? 'unit' : 'units'})
                  </span>
                  <p className="text-xs font-semibold text-slate-800 dark:text-slate-100 truncate">
                    {items
                      .map((i) =>
                        (i.quantity ?? 1) > 1
                          ? `${i.template.title} (×${i.quantity})`
                          : i.template.title
                      )
                      .join(', ')}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <span className="text-xs text-slate-500 dark:text-slate-400 block">
                    {t.checkout.totalDue}
                  </span>
                  <span className="text-lg font-black text-slate-900 dark:text-white">
                    {formatCurrency(finalTotalUSD, selectedCurrency)}
                  </span>
                </div>
              </div>

              {/* Itemized Theme Cost vs Separated Implementation Fee */}
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-3">
                <div className="flex items-center justify-between text-xs font-extrabold uppercase tracking-wider text-slate-800 dark:text-slate-200">
                  <span>Separated Theme &amp; Implementation Breakdown</span>
                  <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    VAT ({taxRatePercent}%): {formatCurrency(taxAmountInUSD, selectedCurrency)}
                  </span>
                </div>

                <div className="space-y-2.5">
                  {items.map((item) => {
                    const implFee =
                      item.implementationCostUSD ?? item.template.implementationCostUSD ?? 0;
                    const qty = item.quantity ?? 1;
                    return (
                      <div
                        key={item.template.id}
                        className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 space-y-2 text-xs"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-slate-900 dark:text-white truncate">
                            {item.template.title}
                            {qty > 1 && (
                              <span className="ml-1.5 text-[10px] font-extrabold text-[#0F52BA] dark:text-[#84CC16]">
                                × {qty} units
                              </span>
                            )}
                          </span>
                          <span className="font-black text-slate-900 dark:text-white shrink-0">
                            {item.template.isFree
                              ? `${t.card.themeCostLabel}: ${t.card.freeLabel}`
                              : `${t.card.themeCostLabel}: ${formatCurrency(
                                  item.priceInUSD * qty,
                                  selectedCurrency
                                )}`}
                          </span>
                        </div>

                        {implFee > 0 && (
                          <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                            <label className="flex items-start gap-2 cursor-pointer text-[11px] text-slate-700 dark:text-slate-300">
                              <input
                                type="checkbox"
                                checked={Boolean(item.includeImplementation)}
                                onChange={() => onToggleImplementation?.(item.template.id)}
                                disabled={!onToggleImplementation}
                                className="mt-0.5 rounded border-amber-400 text-[#0F52BA] cursor-pointer"
                              />
                              <span>
                                <span className="font-bold inline-flex items-center gap-1 text-amber-800 dark:text-amber-300">
                                  <Wrench className="w-3 h-3" />
                                  {t.card.implementationFeeLabel}
                                </span>
                                {item.template.implementationScope && (
                                  <span className="block text-[10px] text-slate-500 dark:text-slate-400">
                                    {item.template.implementationScope}
                                  </span>
                                )}
                              </span>
                            </label>
                            <span className="font-black text-amber-700 dark:text-amber-300 shrink-0">
                              +{formatCurrency(implFee, selectedCurrency)}
                            </span>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                <div className="pt-2 border-t border-slate-200 dark:border-slate-800 grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                  <div>
                    <span className="text-[10px] text-slate-500 dark:text-slate-400 block">
                      {t.card.themeCostLabel}
                    </span>
                    <span className="font-bold text-slate-900 dark:text-white">
                      {formatCurrency(themeSubtotalUSD, selectedCurrency)}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-amber-700 dark:text-amber-400 block">
                      {t.card.implementationFeeLabel}
                    </span>
                    <span className="font-bold text-amber-800 dark:text-amber-300">
                      {formatCurrency(implementationTotalUSD, selectedCurrency)}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 dark:text-slate-400 block">
                      Discounts
                    </span>
                    <span className="font-bold text-emerald-700 dark:text-[#84CC16]">
                      -{formatCurrency(bundleDiscountUSD + promoDiscountUSD, selectedCurrency)}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 dark:text-slate-400 block">
                      Tax ({taxRatePercent}% VAT)
                    </span>
                    <span className="font-bold text-slate-900 dark:text-white">
                      {formatCurrency(taxAmountInUSD, selectedCurrency)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Dedicated Bundle Summary Section */}
              {(bundleInfo?.isBundle || items.length > 1) && (
                <div className="p-4 rounded-2xl bg-gradient-to-br from-slate-50 to-lime-50/50 dark:from-slate-950 dark:to-lime-950/20 border border-lime-300/80 dark:border-lime-700/60 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-200 dark:border-slate-800">
                    <div className="flex items-center gap-2">
                      <Layers className="w-4 h-4 text-[#0F52BA] dark:text-[#84CC16]" />
                      <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-900 dark:text-white">
                        {t.checkout.bundleSummaryTitle}
                      </h4>
                    </div>
                    {bundleInfo?.isBundle ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-black bg-[#84CC16] text-[#0A3D91]">
                        <Percent className="w-3 h-3" />
                        {bundleInfo.tierLabel}
                      </span>
                    ) : (
                      <span className="text-[11px] font-bold text-slate-600 dark:text-slate-300">
                        Multi-Item Pack ({items.length} Templates)
                      </span>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    {items.map((item) => {
                      const qty = item.quantity ?? 1;
                      return (
                        <div
                          key={item.template.id}
                          className="flex items-center justify-between text-xs"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-[#84CC16] shrink-0" />
                            <span className="font-semibold text-slate-800 dark:text-slate-200 truncate">
                              {item.template.title}
                              {qty > 1 ? ` ×${qty}` : ''}
                            </span>
                            <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-200/70 dark:bg-slate-800 text-slate-600 dark:text-slate-400 uppercase font-bold">
                              {item.licenseType}
                            </span>
                          </div>
                          <span className="font-bold text-slate-900 dark:text-slate-100 shrink-0">
                            {formatCurrency(item.priceInUSD * qty, selectedCurrency)}
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  <div className="pt-2 border-t border-slate-200 dark:border-slate-800 grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
                    <div>
                      <span className="text-[10px] text-slate-500 dark:text-slate-400 block">
                        Original Theme Subtotal
                      </span>
                      <span className="font-bold text-slate-700 dark:text-slate-300 line-through">
                        {formatCurrency(themeSubtotalUSD, selectedCurrency)}
                      </span>
                    </div>
                    {bundleDiscountUSD > 0 && (
                      <div>
                        <span className="text-[10px] text-emerald-700 dark:text-[#84CC16] font-bold block">
                          {t.checkout.bundleSavingsLabel}
                        </span>
                        <span className="font-black text-emerald-700 dark:text-[#84CC16]">
                          -{formatCurrency(bundleDiscountUSD, selectedCurrency)} ({bundleInfo?.discountPercent}%)
                        </span>
                      </div>
                    )}
                    <div>
                      <span className="text-[10px] text-slate-500 dark:text-slate-400 block">
                        Tax ({taxRatePercent}% VAT)
                      </span>
                      <span className="font-bold text-slate-800 dark:text-slate-200">
                        {formatCurrency(taxAmountInUSD, selectedCurrency)}
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {/* Customer Account Fields */}
              <div>
                <h4 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider mb-3">
                  {t.checkout.step1Title}
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div>
                    <label className="text-slate-700 dark:text-slate-300 font-semibold block mb-1">
                      Full Name
                    </label>
                    <input
                      type="text"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-[#0F52BA]"
                    />
                  </div>

                  <div>
                    <label className="text-slate-700 dark:text-slate-300 font-semibold block mb-1">
                      Email (License Sent Here)
                    </label>
                    <input
                      type="email"
                      value={customerEmail}
                      onChange={(e) => setCustomerEmail(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-[#0F52BA]"
                    />
                  </div>

                  <div>
                    <label className="text-slate-700 dark:text-slate-300 font-semibold block mb-1">
                      Phone Number (Mobile Money / SMS)
                    </label>
                    <input
                      type="text"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-[#0F52BA]"
                    />
                  </div>

                  <div>
                    <label className="text-slate-700 dark:text-slate-300 font-semibold block mb-1">
                      Associate MsmeBooks Tenant
                    </label>
                    <select
                      value={selectedWorkspace}
                      onChange={(e) => setSelectedWorkspace(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-[#0F52BA] font-semibold"
                    >
                      {CONNECTED_WORKSPACES.map((ws) => (
                        <option key={ws.id} value={ws.id}>
                          {ws.name} ({ws.country})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* Region Confirmation */}
              <div>
                <h4 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider mb-2">
                  {t.checkout.step2Title}
                </h4>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-xs">
                  {[
                    { id: 'west-africa', label: 'West Africa', flag: '🇳🇬' },
                    { id: 'east-africa', label: 'East Africa', flag: '🇰🇪' },
                    { id: 'south-africa', label: 'South Africa', flag: '🇿🇦' },
                    { id: 'north-africa', label: 'North Africa', flag: '🇪🇬' },
                    { id: 'global', label: 'Global / Int’l', flag: '🌐' },
                  ].map((reg) => (
                    <button
                      key={reg.id}
                      onClick={() => setActiveRegion(reg.id as AfricanRegion)}
                      className={`p-2 rounded-xl border text-center transition-all cursor-pointer ${
                        activeRegion === reg.id
                          ? 'border-[#0F52BA] bg-blue-50 dark:bg-blue-950/60 text-[#0F52BA] dark:text-[#84CC16] font-bold shadow-xs'
                          : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                      }`}
                    >
                      <span className="block text-sm mb-0.5">{reg.flag}</span>
                      <span>{reg.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Next + Pro-forma Invoice Buttons */}
              <div className="pt-2 flex flex-col sm:flex-row gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowProForma(true)}
                  className="sm:w-auto px-4 py-3.5 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 text-xs font-extrabold rounded-xl border border-slate-300 dark:border-slate-700 flex items-center justify-center gap-2 transition-all cursor-pointer"
                >
                  <FileText className="w-4 h-4 text-[#0F52BA] dark:text-[#84CC16]" />
                  <span>Generate Pro-forma Invoice</span>
                </button>

                <button
                  onClick={() => setStep('gateway')}
                  className="flex-1 py-3.5 bg-[#0F52BA] hover:bg-[#0A3D91] text-white text-xs sm:text-sm font-black rounded-xl shadow-lg flex items-center justify-center gap-2 transition-all cursor-pointer"
                >
                  <span>{t.checkout.selectGatewayBtn}</span>
                  <ArrowRight className="w-4 h-4 text-[#84CC16]" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 2: SELECT DEPLOYED REGIONAL GATEWAY */}
          {step === 'gateway' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                    Select Enabled Gateway for {activeRegion.replace('-', ' ').toUpperCase()}
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Routing payment in{' '}
                    <strong className="text-slate-800 dark:text-slate-200">
                      {selectedCurrency}
                    </strong>{' '}
                    through already deployed MsmeBooks infrastructure.
                  </p>
                </div>
                <button
                  onClick={() => setStep('details')}
                  className="text-xs text-[#0F52BA] dark:text-[#84CC16] font-bold hover:underline cursor-pointer"
                >
                  ← Edit Details
                </button>
              </div>

              {/* Gateway Cards Grid */}
              <div className="space-y-2.5">
                {availableGateways.map((gw) => {
                  const isSelected = selectedGatewayId === gw.id;
                  return (
                    <button
                      key={gw.id}
                      onClick={() => setSelectedGatewayId(gw.id)}
                      className={`w-full p-3.5 rounded-2xl border text-left flex items-center justify-between transition-all cursor-pointer ${
                        isSelected
                          ? 'border-[#0F52BA] bg-blue-50/80 dark:bg-blue-950/50 ring-2 ring-blue-500/20 shadow-xs'
                          : 'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                            isSelected
                              ? 'bg-[#0F52BA] text-white'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                          }`}
                        >
                          {gw.type === 'mobile_money' ? (
                            <Smartphone className="w-5 h-5 text-[#84CC16]" />
                          ) : gw.type === 'bank_transfer' ? (
                            <Building2 className="w-5 h-5" />
                          ) : gw.type === 'qr_code' ? (
                            <QrCode className="w-5 h-5" />
                          ) : (
                            <CreditCard className="w-5 h-5" />
                          )}
                        </div>

                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-extrabold text-xs sm:text-sm text-slate-900 dark:text-white">
                              {gw.name}
                            </span>
                            {gw.badge && (
                              <span className="text-[10px] font-bold px-2 py-0.2 rounded-full bg-lime-100 dark:bg-lime-950 text-lime-800 dark:text-[#84CC16] border border-lime-300 dark:border-lime-700/60">
                                {gw.badge}
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                            {gw.description}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <div className="text-right hidden sm:block">
                          <span className="text-[10px] font-bold uppercase text-slate-400 block">
                            Supported
                          </span>
                          <span className="text-[11px] font-mono text-slate-600 dark:text-slate-300 font-bold">
                            {gw.currencies.join(', ')}
                          </span>
                        </div>
                        {isSelected && (
                          <CheckCircle2 className="w-5 h-5 text-[#0F52BA] dark:text-[#84CC16]" />
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Gateway-specific Simulation Input */}
              <div className="p-4 bg-slate-50 dark:bg-slate-950 rounded-2xl border border-slate-200 dark:border-slate-800">
                <span className="text-[10px] font-bold uppercase text-slate-400 block mb-2">
                  Gateway Payment Parameters
                </span>

                {selectedGateway.type === 'mobile_money' ? (
                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block">
                      Enter Mobile Money Phone Number (for instant STK Push prompt)
                    </label>
                    <input
                      type="text"
                      value={mpesaPhone}
                      onChange={(e) => setMpesaPhone(e.target.value)}
                      className="w-full px-3 py-2 text-xs font-mono font-bold rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                      placeholder="+254 7XX XXX XXX or +233 24 XXX XXXX"
                    />
                  </div>
                ) : selectedGateway.type === 'instant_eft' ? (
                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block">
                      Select South African Bank for Ozow Instant EFT
                    </label>
                    <select
                      value={selectedBank}
                      onChange={(e) => setSelectedBank(e.target.value)}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white font-semibold"
                    >
                      <option value="Capitec Bank">Capitec Bank</option>
                      <option value="First National Bank (FNB)">First National Bank (FNB)</option>
                      <option value="Standard Bank">Standard Bank</option>
                      <option value="ABSA Bank">ABSA Bank</option>
                      <option value="Nedbank">Nedbank</option>
                    </select>
                  </div>
                ) : selectedGateway.id === 'fawry-eg' ? (
                  <div className="p-3 bg-amber-50 dark:bg-amber-950/60 rounded-xl border border-amber-200 dark:border-amber-800 text-xs text-amber-900 dark:text-amber-200">
                    <p className="font-bold">Fawry Pay Reference Code Generation</p>
                    <p className="text-[11px] mt-0.5">
                      A reference code will be generated to pay at any of 160,000+ Fawry retail kiosks or via Vodafone Cash.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block">
                      Card Details (Encrypted via {selectedGateway.name})
                    </label>
                    <input
                      type="text"
                      value={cardNumber}
                      onChange={(e) => setCardNumber(e.target.value)}
                      className="w-full px-3 py-2 text-xs font-mono font-bold rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                      placeholder="4084 0000 0000 0000"
                    />
                    <div className="flex gap-2">
                      <input
                        type="text"
                        defaultValue="12/28"
                        className="w-1/2 px-3 py-1.5 text-xs font-mono rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                        placeholder="MM/YY"
                      />
                      <input
                        type="text"
                        defaultValue="•••"
                        className="w-1/2 px-3 py-1.5 text-xs font-mono rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                        placeholder="CVC"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Pay Now Button */}
              <div className="pt-2">
                <button
                  onClick={handleProcessPayment}
                  className="w-full py-3.5 bg-[#0F52BA] hover:bg-[#0A3D91] text-white text-xs sm:text-sm font-black rounded-xl shadow-lg flex items-center justify-center gap-2 transition-all cursor-pointer"
                >
                  <Lock className="w-4 h-4 text-[#84CC16]" />
                  <span>
                    {t.checkout.authorizeBtn} {formatCurrency(finalTotalUSD, selectedCurrency)} via{' '}
                    {selectedGateway.name}
                  </span>
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: PROCESSING SIMULATION */}
          {step === 'processing' && (
            <div className="py-16 text-center space-y-6">
              <div className="w-16 h-16 rounded-2xl bg-blue-50 dark:bg-blue-950/70 text-[#0F52BA] dark:text-[#84CC16] flex items-center justify-center mx-auto shadow-inner">
                <Loader2 className="w-8 h-8 animate-spin" />
              </div>

              <div>
                <h4 className="text-base font-extrabold text-slate-900 dark:text-white">
                  Processing via {selectedGateway.name}...
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Connecting to MsmeBooks webhook engine & validating transaction token...
                </p>
              </div>

              <div className="max-w-xs mx-auto p-3 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 text-left text-xs font-mono text-slate-600 dark:text-slate-300 space-y-1">
                <p>➔ Route: {selectedGateway.id}</p>
                <p>➔ Currency: {selectedCurrency}</p>
                <p>➔ Amount: {formatCurrency(finalTotalUSD, selectedCurrency)}</p>
                <p className="text-emerald-700 dark:text-emerald-400">
                  ➔ Webhook Status: Awaiting callback (200 OK)
                </p>
              </div>
            </div>
          )}

          {/* STEP 4: SUCCESS CONFIRMATION */}
          {step === 'success' && (
            <div className="py-6 text-center space-y-6 animate-fade-in">
              <div className="w-16 h-16 rounded-2xl bg-emerald-100 dark:bg-emerald-950/70 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto shadow-md">
                <CheckCircle2 className="w-10 h-10" />
              </div>

              <div>
                <span className="text-xs font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/70 px-3 py-1 rounded-full uppercase tracking-wider">
                  Payment Confirmed • 200 OK
                </span>
                <h4 className="text-xl font-black text-slate-900 dark:text-white mt-2">
                  Thank you for your purchase!
                </h4>
                <p className="text-xs text-slate-600 dark:text-slate-300 max-w-md mx-auto mt-1 leading-relaxed">
                  Your payment of{' '}
                  <strong className="text-slate-900 dark:text-white">
                    {formatCurrency(finalTotalUSD, selectedCurrency)}
                  </strong>{' '}
                  has been verified via {selectedGateway.name}. Your digital assets are now ready in your Customer Dashboard.
                </p>
              </div>

              {/* Order Reference & License Key Card */}
              <div className="p-5 bg-slate-50 dark:bg-slate-950 rounded-2xl border border-slate-200 dark:border-slate-800 text-left space-y-3">
                <div className="flex items-center justify-between text-xs pb-2 border-b border-slate-200 dark:border-slate-800">
                  <span className="text-slate-500 dark:text-slate-400">Order Reference:</span>
                  <span className="font-mono font-bold text-slate-900 dark:text-white">
                    {orderReference}
                  </span>
                </div>

                <div className="flex items-center justify-between text-xs pb-2 border-b border-slate-200 dark:border-slate-800">
                  <span className="text-slate-500 dark:text-slate-400">
                    Associated Workspace:
                  </span>
                  <span className="font-semibold text-slate-900 dark:text-white">
                    {CONNECTED_WORKSPACES.find((w) => w.id === selectedWorkspace)?.name}
                  </span>
                </div>

                <div>
                  <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase block mb-1">
                    Your Official License Key:
                  </span>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      readOnly
                      value={generatedLicenseKey}
                      className="w-full px-3 py-2 text-xs font-mono font-bold bg-white dark:bg-slate-900 rounded-xl border border-blue-200 dark:border-slate-700 text-[#0F52BA] dark:text-[#84CC16]"
                    />
                    <button
                      onClick={handleCopyLicense}
                      className="px-3 py-2 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold rounded-xl border border-slate-300 dark:border-slate-700 flex items-center gap-1 shrink-0 cursor-pointer"
                    >
                      {copiedRef ? (
                        <Check className="w-4 h-4 text-emerald-600" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                      <span>{copiedRef ? 'Copied' : 'Copy'}</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Post-Purchase Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                <button
                  onClick={() => {
                    const blob = new Blob(
                      [
                        `MsmeBooks Theme Package - Order: ${orderReference} - License: ${generatedLicenseKey}`,
                      ],
                      { type: 'text/plain' }
                    );
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = `msmebooks-theme-${orderReference}.zip`;
                    a.click();
                  }}
                  className="flex-1 py-3 bg-[#0F52BA] hover:bg-[#0A3D91] text-white text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Download className="w-4 h-4 text-[#84CC16]" />
                  <span>Download Installation Package (.zip)</span>
                </button>

                <button
                  onClick={onClose}
                  className="flex-1 py-3 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 text-xs font-bold rounded-xl border border-slate-300 dark:border-slate-700 transition-colors cursor-pointer"
                >
                  View in Customer Dashboard
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Print-Friendly Pro-forma Invoice Overlay */}
        {showProForma && (
          <div className="fixed inset-0 z-60 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6">
            <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-200 dark:border-slate-700 p-6 space-y-5">
              <div className="flex items-start justify-between border-b border-slate-200 dark:border-slate-800 pb-4">
                <div>
                  <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-blue-50 dark:bg-blue-950 text-[#0F52BA] dark:text-[#84CC16] border border-blue-200 dark:border-blue-800">
                    Business Accounting · Tax-Deductible Quote
                  </span>
                  <h4 className="text-lg font-black text-slate-900 dark:text-white mt-1.5">
                    Pro-forma Invoice · {proFormaRef}
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Temporary print-friendly document for finance approval &amp; VAT record keeping
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowProForma(false)}
                  aria-label="Close Pro-forma Invoice"
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer print:hidden"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs bg-slate-50 dark:bg-slate-950 p-4 rounded-2xl border border-slate-200 dark:border-slate-800">
                <div className="space-y-1">
                  <span className="text-[10px] font-bold uppercase text-slate-400 block">
                    Billed Business Entity
                  </span>
                  <p className="font-bold text-slate-900 dark:text-white">{customerName}</p>
                  <p className="text-slate-600 dark:text-slate-300">{selectedWorkspaceObj.name}</p>
                  <p className="text-slate-500 dark:text-slate-400 font-mono">{customerEmail}</p>
                </div>
                <div className="space-y-1 sm:text-right">
                  <span className="text-[10px] font-bold uppercase text-slate-400 block">
                    Document Details
                  </span>
                  <p className="font-mono font-bold text-[#0F52BA] dark:text-[#84CC16]">
                    Ref: {proFormaRef}
                  </p>
                  <p className="text-slate-600 dark:text-slate-300">
                    Issued: {new Date().toLocaleDateString()} · Valid 14 days
                  </p>
                  <p className="text-slate-500 dark:text-slate-400">
                    Currency: {selectedCurrency} ({taxRatePercent}% VAT Applied)
                  </p>
                </div>
              </div>

              <div className="border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-bold">
                    <tr>
                      <th className="p-3">Line Item</th>
                      <th className="p-3">License / Qty</th>
                      <th className="p-3 text-right">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {items.map((item) => {
                      const qty = item.quantity ?? 1;
                      const implFee =
                        item.implementationCostUSD ?? item.template.implementationCostUSD ?? 0;
                      return (
                        <React.Fragment key={item.template.id}>
                          <tr>
                            <td className="p-3 font-bold text-slate-900 dark:text-white">
                              {item.template.title}
                            </td>
                            <td className="p-3 text-slate-600 dark:text-slate-300 uppercase text-[11px]">
                              {item.licenseType} × {qty}
                            </td>
                            <td className="p-3 text-right font-bold text-slate-900 dark:text-white">
                              {formatCurrency(item.priceInUSD * qty, selectedCurrency)}
                            </td>
                          </tr>
                          {item.includeImplementation && implFee > 0 && (
                            <tr className="bg-amber-50/40 dark:bg-amber-950/20">
                              <td className="p-3 text-amber-900 dark:text-amber-300 font-medium">
                                + Optional Implementation &amp; Data Onboarding
                              </td>
                              <td className="p-3 text-slate-500 text-[11px]">One-Time</td>
                              <td className="p-3 text-right font-bold text-amber-800 dark:text-amber-300">
                                {formatCurrency(implFee, selectedCurrency)}
                              </td>
                            </tr>
                          )}
                        </React.Fragment>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-1.5 text-xs">
                <div className="flex justify-between text-slate-600 dark:text-slate-300">
                  <span>Net Software &amp; Setup Subtotal</span>
                  <span className="font-bold">{formatCurrency(netSubtotalUSD, selectedCurrency)}</span>
                </div>
                <div className="flex justify-between text-slate-600 dark:text-slate-300">
                  <span>Estimated Statutory VAT ({taxRatePercent}%)</span>
                  <span className="font-bold">{formatCurrency(taxAmountInUSD, selectedCurrency)}</span>
                </div>
                <div className="flex justify-between text-sm font-black text-slate-900 dark:text-white pt-2 border-t border-slate-200 dark:border-slate-800">
                  <span>Total Pro-forma Payable</span>
                  <span className="text-[#0F52BA] dark:text-[#84CC16]">
                    {formatCurrency(finalTotalUSD, selectedCurrency)}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap gap-2.5 pt-1 print:hidden">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="flex-1 py-2.5 px-4 bg-[#0F52BA] hover:bg-[#0A3D91] text-white text-xs font-extrabold rounded-xl flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Printer className="w-4 h-4 text-[#84CC16]" />
                  <span>Print / Save Print PDF</span>
                </button>
                <button
                  type="button"
                  onClick={handleDownloadProFormaPdf}
                  className="flex-1 py-2.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold rounded-xl flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <FileDown className="w-4 h-4" />
                  <span>Download Pro-forma PDF</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowProForma(false)}
                  className="px-4 py-2.5 bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs font-bold rounded-xl cursor-pointer"
                >
                  Back to Checkout
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
