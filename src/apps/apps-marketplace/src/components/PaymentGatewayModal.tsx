import React, { useState, useMemo, useEffect } from 'react';
import {
  MarketplaceApp,
  PaymentRegionId,
  WorkspaceProfile,
} from '../types/marketplace';
import { PAYMENT_REGIONS, PROMO_CODES, PromoCodeRule } from '../data/paymentRegions';
import { DynamicIcon } from './DynamicIcon';
import {
  X,
  ShoppingCart,
  Trash2,
  Globe2,
  CreditCard,
  Smartphone,
  Building2,
  Wallet,
  ShieldCheck,
  Tag,
  CheckCircle2,
  Lock,
  Sparkles,
  Receipt,
  ArrowRight,
  Percent,
  AlertCircle,
} from 'lucide-react';
import { useCurrency } from '../context/CurrencyContext';
import { useLanguage } from '../context/LanguageContext';
import { getAppCheckoutAmountsNGN, formatMoney as formatMoneyStatic } from '../utils/currencyRates';
import { BillingCycleSwitcher } from './BillingCycleSwitcher';

interface PaymentGatewayModalProps {
  isOpen: boolean;
  onClose: () => void;
  cartApps: MarketplaceApp[];
  workspace: WorkspaceProfile;
  onRemoveFromCart: (appId: string) => void;
  onClearCart: () => void;
  onPaymentComplete: (paidApps: MarketplaceApp[], summary: {
    reference: string;
    regionName: string;
    gatewayName: string;
    totalFormatted: string;
  }) => void;
  onBrowseCatalogue: () => void;
}

export const PaymentGatewayModal: React.FC<PaymentGatewayModalProps> = ({
  isOpen,
  onClose,
  cartApps,
  workspace,
  onRemoveFromCart,
  onClearCart,
  onPaymentComplete,
  onBrowseCatalogue,
}) => {
  const { currency, setCurrency, billingCycle, formatMoney } = useCurrency();
  const { tCategory } = useLanguage();

  // Regional Gateway State
  const [selectedRegionId, setSelectedRegionId] = useState<PaymentRegionId>('west_africa');
  const [selectedJurisdictionId, setSelectedJurisdictionId] = useState<string>('ng');
  const [selectedGatewayId, setSelectedGatewayId] = useState<string>('paystack');

  // VAT-Exclusive Billing & Discount State
  const [vatBillingMode, setVatBillingMode] = useState<'vat_added' | 'vat_exclusive_b2b'>('vat_added');
  const [taxId, setTaxId] = useState<string>('');
  const [promoInput, setPromoInput] = useState<string>('');
  const [appliedPromo, setAppliedPromo] = useState<PromoCodeRule | null>(null);
  const [promoError, setPromoError] = useState<string | null>(null);

  // Payment Input Fields
  const [customerEmail, setCustomerEmail] = useState<string>('francis.erikefe@gmail.com');
  const [cardNumber, setCardNumber] = useState<string>('5399 4180 2290 4821');
  const [cardExpiry, setCardExpiry] = useState<string>('08/29');
  const [cardCvv, setCardCvv] = useState<string>('482');
  const [mobilePhone, setMobilePhone] = useState<string>('+254 712 345 678');
  const [selectedBank, setSelectedBank] = useState<string>('First National Bank (FNB)');

  // Processing & Receipt State
  const [isProcessing, setIsProcessing] = useState(false);
  const [receipt, setReceipt] = useState<{
    reference: string;
    regionName: string;
    jurisdictionName: string;
    gatewayName: string;
    items: MarketplaceApp[];
    grossFormatted: string;
    discountFormatted: string;
    netVatExclFormatted: string;
    vatLabel: string;
    vatAmountFormatted: string;
    totalFormatted: string;
    isStrictVatExcl: boolean;
    taxIdUsed?: string;
    timestamp: string;
  } | null>(null);

  const activeRegion = useMemo(
    () => PAYMENT_REGIONS.find((r) => r.id === selectedRegionId) || PAYMENT_REGIONS[0],
    [selectedRegionId]
  );

  const activeJurisdiction = useMemo(
    () =>
      activeRegion.jurisdictions.find((j) => j.id === selectedJurisdictionId) ||
      activeRegion.jurisdictions[0],
    [activeRegion, selectedJurisdictionId]
  );

  const activeGateway = useMemo(
    () =>
      activeRegion.gateways.find((g) => g.id === selectedGatewayId) ||
      activeRegion.gateways[0],
    [activeRegion, selectedGatewayId]
  );

  // Sync currency when user switches region or jurisdiction inside the gateway
  const handleSelectRegion = (regionId: PaymentRegionId) => {
    setSelectedRegionId(regionId);
    const region = PAYMENT_REGIONS.find((r) => r.id === regionId);
    if (region) {
      const defJurisdiction =
        region.jurisdictions.find((j) => j.id === region.defaultJurisdictionId) ||
        region.jurisdictions[0];
      setSelectedJurisdictionId(defJurisdiction.id);
      setCurrency(defJurisdiction.currency);
      setSelectedGatewayId(region.gateways[0].id);
    }
  };

  const handleSelectJurisdiction = (jurisdictionId: string) => {
    setSelectedJurisdictionId(jurisdictionId);
    const j = activeRegion.jurisdictions.find((item) => item.id === jurisdictionId);
    if (j) {
      setCurrency(j.currency);
    }
  };

  // Reset receipt when modal opens freshly with items
  useEffect(() => {
    if (isOpen && cartApps.length > 0 && receipt) {
      setReceipt(null);
    }
  }, [isOpen, cartApps.length]);

  // Line-item & VAT-Exclusive Financial Breakdown (in base NGN)
  const billingSummary = useMemo(() => {
    let grossBaseNGN = 0;
    let cycleAdjustedNGN = 0;
    let yearlySavingsNGN = 0;
    let paidAppsCount = 0;

    const itemRows = cartApps.map((app) => {
      const calc = getAppCheckoutAmountsNGN(app.pricing, billingCycle);
      grossBaseNGN += calc.grossAmountNGN;
      cycleAdjustedNGN += calc.cycleAdjustedNGN;
      yearlySavingsNGN += calc.yearlyDiscountNGN;
      if (calc.cycleAdjustedNGN > 0) paidAppsCount += 1;
      return {
        app,
        ...calc,
      };
    });

    // Multi-app bundle discount: automatic 10% off when 2+ paid apps in cart
    const hasBundleDiscount = paidAppsCount >= 2;
    const bundleDiscountPercent = hasBundleDiscount ? 10 : 0;
    const bundleDiscountNGN = Math.round(cycleAdjustedNGN * (bundleDiscountPercent / 100));

    // Promo voucher discount (applied after cycle adjustment)
    const promoEligible =
      appliedPromo && (!appliedPromo.minPaidApps || paidAppsCount >= appliedPromo.minPaidApps);
    const promoDiscountPercent = promoEligible ? appliedPromo.discountPercent : 0;
    const promoDiscountNGN = Math.round(
      Math.max(0, cycleAdjustedNGN - bundleDiscountNGN) * (promoDiscountPercent / 100)
    );

    const totalDiscountNGN = yearlySavingsNGN + bundleDiscountNGN + promoDiscountNGN;
    const netVatExclNGN = Math.max(0, cycleAdjustedNGN - bundleDiscountNGN - promoDiscountNGN);

    // VAT-Exclusive Billing: either Regional VAT added separately, or 0% B2B Reverse-Charge
    const effectiveVatRate =
      vatBillingMode === 'vat_exclusive_b2b' ? 0 : activeJurisdiction.vatRatePercent;
    const vatAmountNGN = Math.round(netVatExclNGN * (effectiveVatRate / 100));
    const totalPayableNGN = netVatExclNGN + vatAmountNGN;

    return {
      itemRows,
      paidAppsCount,
      grossBaseNGN,
      cycleAdjustedNGN,
      yearlySavingsNGN,
      hasBundleDiscount,
      bundleDiscountPercent,
      bundleDiscountNGN,
      promoEligible,
      promoDiscountPercent,
      promoDiscountNGN,
      totalDiscountNGN,
      netVatExclNGN,
      effectiveVatRate,
      vatAmountNGN,
      totalPayableNGN,
    };
  }, [cartApps, billingCycle, appliedPromo, vatBillingMode, activeJurisdiction]);

  const handleApplyPromo = (codeToApply?: string) => {
    const clean = (codeToApply ?? promoInput).trim().toUpperCase();
    if (!clean) {
      setPromoError('Enter a promo code (e.g. MSME10 or AFRICA20).');
      return;
    }
    const found = PROMO_CODES.find((p) => p.code === clean);
    if (!found) {
      setPromoError(`Code "${clean}" is invalid. Try MSME10, AFRICA20, or BUNDLE15.`);
      return;
    }
    if (found.minPaidApps && billingSummary.paidAppsCount < found.minPaidApps) {
      setPromoError(`${found.code} requires at least ${found.minPaidApps} paid apps in your cart.`);
      return;
    }
    setPromoInput(found.code);
    setAppliedPromo(found);
    setPromoError(null);
  };

  const handleCompletePayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (cartApps.length === 0) return;

    setIsProcessing(true);
    const itemsSnapshot = [...cartApps];
    const refCode = `MSME-${selectedRegionId.slice(0, 2).toUpperCase()}-${Math.floor(100000 + Math.random() * 900000)}`;
    const targetCurrency = activeJurisdiction.currency;

    const receiptData = {
      reference: refCode,
      regionName: activeRegion.name,
      jurisdictionName: activeJurisdiction.countryName,
      gatewayName: activeGateway.name,
      items: itemsSnapshot,
      grossFormatted: formatMoneyStatic(billingSummary.grossBaseNGN, targetCurrency),
      discountFormatted: formatMoneyStatic(billingSummary.totalDiscountNGN, targetCurrency),
      netVatExclFormatted: formatMoneyStatic(billingSummary.netVatExclNGN, targetCurrency),
      vatLabel:
        vatBillingMode === 'vat_exclusive_b2b'
          ? `VAT-Exclusive B2B (${activeJurisdiction.countryName} Reverse-Charge 0%)`
          : `${activeJurisdiction.vatLabel}`,
      vatAmountFormatted: formatMoneyStatic(billingSummary.vatAmountNGN, targetCurrency),
      totalFormatted: formatMoneyStatic(billingSummary.totalPayableNGN, targetCurrency),
      isStrictVatExcl: vatBillingMode === 'vat_exclusive_b2b',
      taxIdUsed: taxId.trim() || undefined,
      timestamp: new Date().toLocaleString(),
    };

    setTimeout(() => {
      setIsProcessing(false);
      setReceipt(receiptData);
      onPaymentComplete(itemsSnapshot, {
        reference: receiptData.reference,
        regionName: `${activeRegion.name} (${activeJurisdiction.countryName})`,
        gatewayName: activeGateway.name,
        totalFormatted: receiptData.totalFormatted,
      });
    }, 900);
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/65 dark:bg-black/80 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        className="w-full max-w-6xl bg-white dark:bg-[#0B152B] rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col max-h-[93vh] text-slate-800 dark:text-slate-100"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Header */}
        <div className="px-5 py-4 sm:px-6 border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-[#0E1B36] flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#0A58CA] text-white flex items-center justify-center shadow-xs shrink-0">
              <ShoppingCart className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
                  {receipt ? 'Payment Confirmed & Apps Connected' : 'Cart & Regional Payment Gateway'}
                </h2>
                <span className="text-[10px] font-bold uppercase tracking-wider bg-blue-50 dark:bg-blue-950/70 text-[#0A58CA] dark:text-[#84CC16] border border-blue-200 dark:border-blue-800 px-2 py-0.5 rounded-full">
                  VAT-Exclusive Billing
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Workspace: <strong className="text-slate-800 dark:text-slate-200">{workspace.companyName}</strong> · Pay across West, East, South, North Africa & Global
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-slate-800 rounded-lg transition-colors"
            aria-label="Close checkout"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        {receipt ? (
          /* Payment Receipt & Confirmation Screen */
          <div className="p-6 sm:p-8 overflow-y-auto flex-1">
            <div className="max-w-2xl mx-auto space-y-6">
              <div className="text-center space-y-2">
                <div className="w-14 h-14 rounded-full bg-emerald-100 dark:bg-emerald-950/70 text-emerald-600 dark:text-[#84CC16] border border-emerald-300 dark:border-emerald-800 flex items-center justify-center mx-auto animate-in zoom-in-75 duration-200">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">
                  Transaction Successful
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                  Paid via <strong>{receipt.gatewayName}</strong> ({receipt.regionName} · {receipt.jurisdictionName}). All {receipt.items.length} selected tool{receipt.items.length === 1 ? ' has' : 's have'} been provisioned to your workspace.
                </p>
              </div>

              <div className="bg-slate-50 dark:bg-[#0F1B33] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-slate-800">
                  <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white">
                    <Receipt className="w-4 h-4 text-[#0A58CA] dark:text-[#84CC16]" />
                    <span>VAT-Exclusive Tax Invoice</span>
                  </div>
                  <span className="font-mono font-bold text-[#0A58CA] dark:text-[#84CC16] bg-blue-50 dark:bg-blue-950/60 px-2.5 py-1 rounded-lg">
                    {receipt.reference}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[11px]">
                  <div>
                    <span className="text-slate-400 block">Billed Workspace</span>
                    <span className="font-semibold text-slate-800 dark:text-slate-200">{workspace.companyName}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Date & Gateway</span>
                    <span className="font-semibold text-slate-800 dark:text-slate-200">
                      {receipt.timestamp} · {receipt.gatewayName}
                    </span>
                  </div>
                  {receipt.taxIdUsed && (
                    <div className="sm:col-span-2">
                      <span className="text-slate-400 block">Registered Tax / VAT ID</span>
                      <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">{receipt.taxIdUsed}</span>
                    </div>
                  )}
                </div>

                <div className="space-y-2 pt-2 border-t border-slate-200 dark:border-slate-800">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
                    Activated Integrations ({receipt.items.length})
                  </span>
                  {receipt.items.map((item) => (
                    <div key={item.id} className="flex items-center justify-between py-1">
                      <div className="flex items-center gap-2">
                        <DynamicIcon name={item.iconName} className="w-4 h-4" />
                        <span className="font-semibold text-slate-800 dark:text-slate-200">{item.name}</span>
                      </div>
                      <span className="text-emerald-600 dark:text-[#84CC16] font-semibold">Connected</span>
                    </div>
                  ))}
                </div>

                <div className="space-y-1.5 pt-3 border-t border-slate-200 dark:border-slate-800">
                  <div className="flex justify-between text-slate-600 dark:text-slate-400">
                    <span>Gross Subtotal (VAT-Excl.)</span>
                    <span>{receipt.grossFormatted}</span>
                  </div>
                  <div className="flex justify-between text-emerald-700 dark:text-[#84CC16]">
                    <span>Total Discounts Applied</span>
                    <span>-{receipt.discountFormatted}</span>
                  </div>
                  <div className="flex justify-between font-semibold text-slate-800 dark:text-slate-200">
                    <span>Net Subtotal (VAT-Excl.)</span>
                    <span>{receipt.netVatExclFormatted}</span>
                  </div>
                  <div className="flex justify-between text-slate-600 dark:text-slate-400">
                    <span>{receipt.vatLabel}</span>
                    <span>{receipt.vatAmountFormatted}</span>
                  </div>
                  <div className="flex justify-between pt-2 border-t border-slate-200 dark:border-slate-800 text-sm font-extrabold text-slate-900 dark:text-white">
                    <span>Total Paid</span>
                    <span className="text-[#0A58CA] dark:text-[#84CC16]">{receipt.totalFormatted}</span>
                  </div>
                </div>
              </div>

              <div className="flex justify-center">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-6 py-2.5 text-xs font-bold text-white bg-[#0A58CA] hover:bg-[#07419A] rounded-xl shadow-xs transition-colors"
                >
                  Return to Marketplace
                </button>
              </div>
            </div>
          </div>
        ) : cartApps.length === 0 ? (
          /* Empty Cart State */
          <div className="p-10 sm:p-14 text-center space-y-4 flex-1 flex flex-col items-center justify-center">
            <div className="w-16 h-16 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-400 flex items-center justify-center">
              <ShoppingCart className="w-8 h-8" />
            </div>
            <div className="max-w-md space-y-1.5">
              <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
                Your Checkout Cart is Empty
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                Add add-ons or integrations from the Marketplace Catalogue to review VAT-exclusive billing, apply regional discounts, and pay via your preferred regional gateway.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                onClose();
                onBrowseCatalogue();
              }}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 text-xs font-bold text-white bg-[#0A58CA] hover:bg-[#07419A] rounded-xl shadow-xs transition-colors"
            >
              <span>Browse Marketplace Catalogue</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
          /* Active Checkout Two-Column View */
          <form onSubmit={handleCompletePayment} className="overflow-y-auto flex-1">
            <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-slate-200 dark:divide-slate-800">
              {/* LEFT COLUMN: Cart Items + Region + Gateway Selection */}
              <div className="lg:col-span-7 p-5 sm:p-6 space-y-6">
                {/* 1. Cart Selections (with Delete button per item) */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-900 dark:text-white flex items-center gap-2">
                      <span>1. Selected Apps in Cart ({cartApps.length})</span>
                      <span className="text-[10px] font-semibold normal-case text-slate-500 dark:text-slate-400">
                        (VAT-exclusive prices)
                      </span>
                    </h3>
                    <button
                      type="button"
                      onClick={onClearCart}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-rose-600 dark:text-rose-400 hover:underline"
                    >
                      <Trash2 className="w-3 h-3" />
                      <span>Remove All</span>
                    </button>
                  </div>

                  <div className="space-y-2.5">
                    {billingSummary.itemRows.map(({ app, grossAmountNGN, cycleAdjustedNGN, periodLabel }) => (
                      <div
                        key={app.id}
                        className="p-3 bg-slate-50/80 dark:bg-[#0F1B33] border border-slate-200 dark:border-slate-800 rounded-xl flex items-center justify-between gap-3 group"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-10 h-10 rounded-xl bg-white dark:bg-[#132345] border border-slate-200 dark:border-slate-700 p-1.5 flex items-center justify-center shrink-0">
                            <DynamicIcon name={app.iconName} className="w-6 h-6" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white truncate">
                              {app.name}
                            </p>
                            <div className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400 flex-wrap">
                              <span>{tCategory(app.category)}</span>
                              <span>·</span>
                              <span className="font-medium text-[#0A58CA] dark:text-[#84CC16]">{periodLabel}</span>
                              <span>·</span>
                              <span>Excl. VAT</span>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-3 shrink-0">
                          <div className="text-right">
                            {cycleAdjustedNGN === 0 ? (
                              <span className="text-xs font-extrabold text-emerald-700 dark:text-[#84CC16]">
                                {app.pricing.model === 'Usage-based' ? 'Usage-based' : 'Free / Included'}
                              </span>
                            ) : (
                              <>
                                <p className="text-xs sm:text-sm font-extrabold text-slate-900 dark:text-white">
                                  {formatMoney(cycleAdjustedNGN)}
                                </p>
                                {grossAmountNGN > cycleAdjustedNGN && (
                                  <p className="text-[10px] text-slate-400 line-through">
                                    {formatMoney(grossAmountNGN)}
                                  </p>
                                )}
                              </>
                            )}
                          </div>

                          <button
                            type="button"
                            onClick={() => onRemoveFromCart(app.id)}
                            className="p-2 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 rounded-lg border border-transparent hover:border-rose-200 dark:hover:border-rose-900 transition-colors"
                            title={`Delete ${app.name} from cart`}
                            aria-label={`Delete ${app.name} from cart`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* 2. Select Payment Region (West Africa, East Africa, South Africa, North Africa, Global) */}
                <div className="space-y-3 pt-2 border-t border-slate-200 dark:border-slate-800">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-900 dark:text-white flex items-center gap-1.5">
                      <Globe2 className="w-4 h-4 text-[#0A58CA] dark:text-[#84CC16]" />
                      <span>2. Select Payment Region</span>
                    </h3>
                    <span className="text-[11px] text-slate-500 dark:text-slate-400">
                      Active Currency: <strong className="text-slate-900 dark:text-white">{currency}</strong>
                    </span>
                  </div>

                  {/* 5 Region Tabs */}
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                    {PAYMENT_REGIONS.map((region) => {
                      const isSelected = region.id === selectedRegionId;
                      return (
                        <button
                          key={region.id}
                          type="button"
                          onClick={() => handleSelectRegion(region.id)}
                          className={`p-2.5 rounded-xl border text-left transition-all ${
                            isSelected
                              ? 'bg-[#0A58CA] text-white border-[#0A58CA] shadow-sm'
                              : 'bg-white dark:bg-[#0F1B33] text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-[#0A58CA]/60'
                          }`}
                        >
                          <p className="text-xs font-bold leading-tight">{region.shortLabel}</p>
                          <p className={`text-[10px] mt-0.5 ${isSelected ? 'text-blue-100' : 'text-slate-400'}`}>
                            {region.jurisdictions.map((j) => j.currency).join(' / ')}
                          </p>
                        </button>
                      );
                    })}
                  </div>

                  {/* Country / Jurisdiction Tax Selector within Region */}
                  <div className="p-3 bg-slate-50 dark:bg-[#0F1B33] border border-slate-200 dark:border-slate-800 rounded-xl space-y-2">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-semibold text-slate-600 dark:text-slate-300">
                        Country & VAT Jurisdiction ({activeRegion.name})
                      </span>
                      <span className="text-slate-400">{activeRegion.description}</span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {activeRegion.jurisdictions.map((j) => {
                        const isActive = j.id === activeJurisdiction.id;
                        return (
                          <button
                            key={j.id}
                            type="button"
                            onClick={() => handleSelectJurisdiction(j.id)}
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                              isActive
                                ? 'bg-blue-50 dark:bg-blue-950/70 text-[#0A58CA] dark:text-[#84CC16] border-[#0A58CA] dark:border-[#84CC16]'
                                : 'bg-white dark:bg-[#132345] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-slate-300'
                            }`}
                          >
                            <span>{j.flag}</span>
                            <span>{j.countryName}</span>
                            <span className="text-[10px] font-mono opacity-80">
                              ({j.currency} · {j.vatRatePercent}% VAT)
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* 3. Select Regional Payment Gateway & Enter Payment Details */}
                <div className="space-y-3 pt-2 border-t border-slate-200 dark:border-slate-800">
                  <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-900 dark:text-white flex items-center gap-1.5">
                    <CreditCard className="w-4 h-4 text-[#0A58CA] dark:text-[#84CC16]" />
                    <span>3. Payment Gateway ({activeRegion.name})</span>
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {activeRegion.gateways.map((gw) => {
                      const isActive = gw.id === activeGateway.id;
                      return (
                        <button
                          key={gw.id}
                          type="button"
                          onClick={() => setSelectedGatewayId(gw.id)}
                          className={`p-3 rounded-xl border text-left transition-all flex flex-col justify-between gap-1.5 ${
                            isActive
                              ? 'bg-blue-50/70 dark:bg-blue-950/50 border-[#0A58CA] dark:border-[#84CC16] ring-1 ring-[#0A58CA]/30 dark:ring-[#84CC16]/30'
                              : 'bg-white dark:bg-[#0F1B33] border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold text-slate-900 dark:text-white">
                              {gw.name}
                            </span>
                            <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-[#0A58CA] dark:text-[#84CC16]">
                              {gw.badge}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
                            {gw.channels}
                          </p>
                        </button>
                      );
                    })}
                  </div>

                  {/* Gateway-specific Interactive Form */}
                  <div className="p-4 bg-slate-50 dark:bg-[#0F1B33] border border-slate-200 dark:border-slate-800 rounded-xl space-y-3">
                    <div className="flex items-center justify-between gap-2 text-[11px] text-slate-600 dark:text-slate-300">
                      <span className="font-semibold flex items-center gap-1.5">
                        {activeGateway.inputType === 'mobile_money' ? (
                          <Smartphone className="w-3.5 h-3.5 text-[#0A58CA] dark:text-[#84CC16]" />
                        ) : activeGateway.inputType === 'bank_transfer' || activeGateway.inputType === 'instant_eft' ? (
                          <Building2 className="w-3.5 h-3.5 text-[#0A58CA] dark:text-[#84CC16]" />
                        ) : activeGateway.inputType === 'wallet' ? (
                          <Wallet className="w-3.5 h-3.5 text-[#0A58CA] dark:text-[#84CC16]" />
                        ) : (
                          <CreditCard className="w-3.5 h-3.5 text-[#0A58CA] dark:text-[#84CC16]" />
                        )}
                        <span>{activeGateway.settlementNote}</span>
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="sm:col-span-2">
                        <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                          Receipt & License Email
                        </label>
                        <input
                          type="email"
                          required
                          value={customerEmail}
                          onChange={(e) => setCustomerEmail(e.target.value)}
                          className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#132345] text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-[#0A58CA]"
                        />
                      </div>

                      {activeGateway.inputType === 'card' && (
                        <>
                          <div className="sm:col-span-2">
                            <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                              Card Number ({activeGateway.name})
                            </label>
                            <input
                              type="text"
                              required
                              value={cardNumber}
                              onChange={(e) => setCardNumber(e.target.value)}
                              className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#132345] text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-[#0A58CA]"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                              Expiry (MM/YY)
                            </label>
                            <input
                              type="text"
                              required
                              value={cardExpiry}
                              onChange={(e) => setCardExpiry(e.target.value)}
                              className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#132345] text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-[#0A58CA]"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                              CVV
                            </label>
                            <input
                              type="text"
                              required
                              value={cardCvv}
                              onChange={(e) => setCardCvv(e.target.value)}
                              className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#132345] text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-[#0A58CA]"
                            />
                          </div>
                        </>
                      )}

                      {activeGateway.inputType === 'mobile_money' && (
                        <div className="sm:col-span-2">
                          <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                            Mobile Money Phone Number (STK / PIN Prompt)
                          </label>
                          <input
                            type="tel"
                            required
                            value={mobilePhone}
                            onChange={(e) => setMobilePhone(e.target.value)}
                            placeholder="+254 712 345 678"
                            className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#132345] text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-[#0A58CA]"
                          />
                        </div>
                      )}

                      {activeGateway.inputType === 'instant_eft' && (
                        <div className="sm:col-span-2">
                          <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                            Select Bank for Instant EFT
                          </label>
                          <select
                            value={selectedBank}
                            onChange={(e) => setSelectedBank(e.target.value)}
                            className="w-full px-3 py-2 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#132345] text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-[#0A58CA]"
                          >
                            <option>First National Bank (FNB)</option>
                            <option>Standard Bank</option>
                            <option>Capitec Bank</option>
                            <option>ABSA</option>
                            <option>Nedbank</option>
                          </select>
                        </div>
                      )}

                      {activeGateway.inputType === 'bank_transfer' && (
                        <div className="sm:col-span-2 p-2.5 bg-white dark:bg-[#132345] rounded-lg border border-slate-200 dark:border-slate-700 text-[11px] text-slate-600 dark:text-slate-300">
                          A dedicated checkout settlement reference will be generated immediately for <strong>{activeGateway.name}</strong> upon clicking Pay.
                        </div>
                      )}

                      {activeGateway.inputType === 'wallet' && (
                        <div className="sm:col-span-2 p-2.5 bg-white dark:bg-[#132345] rounded-lg border border-slate-200 dark:border-slate-700 text-[11px] text-slate-600 dark:text-slate-300">
                          You will authorize recurring workspace billing securely via <strong>{activeGateway.name}</strong> ({activeJurisdiction.currency}).
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* RIGHT COLUMN: VAT-Exclusive Billing, Discounts & Pay CTA */}
              <div className="lg:col-span-5 p-5 sm:p-6 bg-slate-50/70 dark:bg-[#0E1B36]/60 space-y-5 flex flex-col justify-between">
                <div className="space-y-5">
                  {/* Billing Cadence */}
                  <div className="p-3.5 bg-white dark:bg-[#0F1B33] border border-slate-200 dark:border-slate-800 rounded-xl space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-900 dark:text-white">
                        Billing Cycle Discount
                      </span>
                      <span className="text-[10px] font-black uppercase bg-[#84CC16] text-slate-950 px-2 py-0.5 rounded-full">
                        Save 20% Yearly
                      </span>
                    </div>
                    <BillingCycleSwitcher size="sm" variant="segmented" />
                  </div>

                  {/* Promo Code / Discount Voucher */}
                  <div className="p-3.5 bg-white dark:bg-[#0F1B33] border border-slate-200 dark:border-slate-800 rounded-xl space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                        <Tag className="w-3.5 h-3.5 text-[#0A58CA] dark:text-[#84CC16]" />
                        <span>Discount / Promo Code</span>
                      </span>
                      {appliedPromo && (
                        <button
                          type="button"
                          onClick={() => {
                            setAppliedPromo(null);
                            setPromoInput('');
                            setPromoError(null);
                          }}
                          className="text-[11px] text-rose-500 hover:underline font-semibold"
                        >
                          Remove
                        </button>
                      )}
                    </div>

                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={promoInput}
                        onChange={(e) => setPromoInput(e.target.value)}
                        placeholder="Enter code (e.g. MSME10)"
                        className="flex-1 px-3 py-1.5 text-xs uppercase font-mono rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#132345] text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-[#0A58CA]"
                      />
                      <button
                        type="button"
                        onClick={() => handleApplyPromo()}
                        className="px-3.5 py-1.5 text-xs font-bold text-[#0A58CA] dark:text-[#84CC16] bg-blue-50 dark:bg-blue-950/70 hover:bg-blue-100 border border-blue-200 dark:border-blue-800 rounded-lg transition-colors"
                      >
                        Apply
                      </button>
                    </div>

                    {promoError && (
                      <p className="text-[11px] text-rose-500 flex items-center gap-1">
                        <AlertCircle className="w-3 h-3 shrink-0" />
                        <span>{promoError}</span>
                      </p>
                    )}

                    {/* Quick-apply promo chips */}
                    <div className="flex flex-wrap gap-1.5 pt-0.5">
                      {PROMO_CODES.map((p) => (
                        <button
                          key={p.code}
                          type="button"
                          onClick={() => handleApplyPromo(p.code)}
                          className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded border transition-colors ${
                            appliedPromo?.code === p.code
                              ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-[#84CC16] border-emerald-300 dark:border-emerald-700'
                              : 'bg-slate-50 dark:bg-slate-800/70 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-[#0A58CA]'
                          }`}
                        >
                          {p.code} (-{p.discountPercent}%)
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* VAT-Exclusive Billing Mode Selector */}
                  <div className="p-3.5 bg-white dark:bg-[#0F1B33] border border-slate-200 dark:border-slate-800 rounded-xl space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                        <Percent className="w-3.5 h-3.5 text-[#0A58CA] dark:text-[#84CC16]" />
                        <span>VAT-Exclusive Billing Mode</span>
                      </span>
                    </div>

                    <div className="grid grid-cols-1 gap-1.5 text-xs">
                      <button
                        type="button"
                        onClick={() => setVatBillingMode('vat_added')}
                        className={`p-2.5 rounded-lg border text-left transition-all ${
                          vatBillingMode === 'vat_added'
                            ? 'bg-blue-50/70 dark:bg-blue-950/50 border-[#0A58CA] dark:border-[#84CC16]'
                            : 'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                        }`}
                      >
                        <div className="flex items-center justify-between font-bold text-slate-900 dark:text-white">
                          <span>VAT-Exclusive Prices + Regional VAT</span>
                          <span className="text-[11px] font-mono text-[#0A58CA] dark:text-[#84CC16]">
                            +{activeJurisdiction.vatRatePercent}%
                          </span>
                        </div>
                        <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">
                          Item prices shown VAT-exclusive; {activeJurisdiction.vatLabel} itemized separately.
                        </p>
                      </button>

                      <button
                        type="button"
                        onClick={() => setVatBillingMode('vat_exclusive_b2b')}
                        className={`p-2.5 rounded-lg border text-left transition-all ${
                          vatBillingMode === 'vat_exclusive_b2b'
                            ? 'bg-blue-50/70 dark:bg-blue-950/50 border-[#0A58CA] dark:border-[#84CC16]'
                            : 'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                        }`}
                      >
                        <div className="flex items-center justify-between font-bold text-slate-900 dark:text-white">
                          <span>Strict VAT-Exclusive B2B / Tax-Exempt</span>
                          <span className="text-[11px] font-mono text-emerald-600 dark:text-[#84CC16]">
                            0% VAT
                          </span>
                        </div>
                        <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">
                          Settle net VAT-exclusive amount via Tax/VAT ID reverse-charge.
                        </p>
                      </button>
                    </div>

                    {vatBillingMode === 'vat_exclusive_b2b' && (
                      <input
                        type="text"
                        value={taxId}
                        onChange={(e) => setTaxId(e.target.value)}
                        placeholder={activeJurisdiction.taxIdPlaceholder}
                        className="w-full px-3 py-1.5 text-xs font-mono rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#132345] text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-[#0A58CA]"
                      />
                    )}
                  </div>

                  {/* Invoice Totals Summary */}
                  <div className="p-4 bg-white dark:bg-[#0F1B33] border border-slate-200 dark:border-slate-800 rounded-xl space-y-2 text-xs">
                    <div className="flex justify-between text-slate-600 dark:text-slate-400">
                      <span>Gross Subtotal (Excl. VAT)</span>
                      <span className="font-semibold text-slate-800 dark:text-slate-200">
                        {formatMoney(billingSummary.grossBaseNGN)}
                      </span>
                    </div>

                    {billingSummary.yearlySavingsNGN > 0 && (
                      <div className="flex justify-between text-emerald-700 dark:text-[#84CC16]">
                        <span>Annual Plan Discount (-20%)</span>
                        <span className="font-semibold">-{formatMoney(billingSummary.yearlySavingsNGN)}</span>
                      </div>
                    )}

                    {billingSummary.hasBundleDiscount && (
                      <div className="flex justify-between text-emerald-700 dark:text-[#84CC16]">
                        <span className="flex items-center gap-1">
                          <Sparkles className="w-3 h-3" />
                          Multi-App Bundle (-10%)
                        </span>
                        <span className="font-semibold">-{formatMoney(billingSummary.bundleDiscountNGN)}</span>
                      </div>
                    )}

                    {billingSummary.promoEligible && billingSummary.promoDiscountNGN > 0 && (
                      <div className="flex justify-between text-emerald-700 dark:text-[#84CC16]">
                        <span>Promo ({appliedPromo?.code} -{billingSummary.promoDiscountPercent}%)</span>
                        <span className="font-semibold">-{formatMoney(billingSummary.promoDiscountNGN)}</span>
                      </div>
                    )}

                    <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex justify-between font-bold text-slate-800 dark:text-slate-200">
                      <span>Net Subtotal (VAT-Exclusive)</span>
                      <span>{formatMoney(billingSummary.netVatExclNGN)}</span>
                    </div>

                    <div className="flex justify-between text-slate-600 dark:text-slate-400">
                      <span>
                        {vatBillingMode === 'vat_exclusive_b2b'
                          ? `VAT (B2B Reverse-Charge 0%)`
                          : activeJurisdiction.vatLabel}
                      </span>
                      <span className="font-semibold text-slate-800 dark:text-slate-200">
                        {formatMoney(billingSummary.vatAmountNGN)}
                      </span>
                    </div>

                    <div className="pt-2.5 border-t border-slate-200 dark:border-slate-800 flex items-baseline justify-between">
                      <div>
                        <span className="text-sm font-extrabold text-slate-900 dark:text-white block">
                          Total Payable
                        </span>
                        <span className="text-[10px] text-slate-400">
                          {vatBillingMode === 'vat_exclusive_b2b'
                            ? 'Strict VAT-Exclusive Settlement'
                            : 'Includes itemized regional VAT'}
                        </span>
                      </div>
                      <span className="text-lg font-extrabold text-[#0A58CA] dark:text-[#84CC16]">
                        {formatMoney(billingSummary.totalPayableNGN)}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Pay & Provision CTA */}
                <div className="space-y-2.5 pt-2">
                  <button
                    type="submit"
                    disabled={isProcessing}
                    className="w-full py-3 px-5 bg-[#0A58CA] hover:bg-[#07419A] active:bg-[#053275] text-white text-xs sm:text-sm font-extrabold rounded-xl shadow-md transition-all flex items-center justify-center gap-2 disabled:opacity-75 cursor-pointer"
                  >
                    {isProcessing ? (
                      <>
                        <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        <span>Authorizing via {activeGateway.name}...</span>
                      </>
                    ) : (
                      <>
                        <Lock className="w-4 h-4" />
                        <span>
                          Pay {formatMoney(billingSummary.totalPayableNGN)} via {activeGateway.name}
                        </span>
                      </>
                    )}
                  </button>

                  <div className="flex items-center justify-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#84CC16]" />
                    <span>256-bit TLS Encrypted · Instant Workspace Provisioning</span>
                  </div>
                </div>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
