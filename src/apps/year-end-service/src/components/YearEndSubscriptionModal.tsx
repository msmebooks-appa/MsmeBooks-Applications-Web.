import React, { useState, useEffect, useMemo } from 'react';
import { createPortal } from 'react-dom';
import {
  X,
  ShoppingCart,
  Trash2,
  Plus,
  Minus,
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
  Tag,
  CreditCard,
  Smartphone,
  Landmark,
  CheckCircle2,
  Lock,
  Loader2,
  Printer,
  Sparkles,
  UserCheck,
  Building2,
} from 'lucide-react';
import { MsmeIcon, MsmeLogo } from '@brand';

export interface YearEndPlanDefinition {
  id: 'year-end-starter' | 'year-end-growth' | 'year-end-pro';
  tierLabel: string;
  name: string;
  tagline: string;
  ngnMonthly: number;
  popular: boolean;
  trialLabel: string;
  features: string[];
}

export interface YearEndCartItem {
  planId: YearEndPlanDefinition['id'];
  name: string;
  tierLabel: string;
  billingCycle: 'monthly' | 'annual';
  ngnMonthly: number;
  entities: number;
  cpaSignOffAddon: boolean;
  extraBranchCount: number;
}

interface YearEndSubscriptionModalProps {
  isOpen: boolean;
  onClose: () => void;
  items: YearEndCartItem[];
  allPlans: YearEndPlanDefinition[];
  currencyCode: string;
  formatFromNgn: (ngnAmount: number) => string;
  onAddPlan: (plan: YearEndPlanDefinition, billingCycle: 'monthly' | 'annual') => void;
  onRemoveItem: (planId: YearEndPlanDefinition['id']) => void;
  onUpdateItem: (
    planId: YearEndPlanDefinition['id'],
    patch: Partial<YearEndCartItem>
  ) => void;
  onClearCart: () => void;
}

type ModalStep = 'cart' | 'checkout' | 'receipt';
type PaymentMethodId = 'card' | 'mobile_money' | 'bank_transfer' | 'flutterwave';

const CPA_SIGNOFF_NGN = 75000;
const EXTRA_BRANCH_MONTHLY_NGN = 35000;
const VAT_RATE = 0.075;

const PROMO_CODES: Record<string, { percent: number; label: string }> = {
  YEAREND10: { percent: 10, label: '10% Year-End Early Filing Discount' },
  PANAFRICA25: { percent: 25, label: '25% Pan-African Growth Offer' },
};

const COUNTRIES = [
  'Nigeria',
  'Kenya',
  'Ghana',
  'South Africa',
  'Rwanda',
  'Uganda',
  "Côte d'Ivoire",
  'United Kingdom',
  'United States',
];

export const YearEndSubscriptionModal: React.FC<YearEndSubscriptionModalProps> = ({
  isOpen,
  onClose,
  items,
  allPlans,
  currencyCode,
  formatFromNgn,
  onAddPlan,
  onRemoveItem,
  onUpdateItem,
  onClearCart,
}) => {
  const [step, setStep] = useState<ModalStep>('cart');
  const [promoInput, setPromoInput] = useState('');
  const [appliedPromoCode, setAppliedPromoCode] = useState<string | null>(null);
  const [promoFeedback, setPromoFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodId>('card');
  const [isProcessing, setIsProcessing] = useState(false);
  const [receiptData, setReceiptData] = useState<{
    receiptNumber: string;
    paidAt: string;
    paymentMethodLabel: string;
    totalNgn: number;
    snapshotItems: YearEndCartItem[];
    customerName: string;
    businessName: string;
    email: string;
    country: string;
  } | null>(null);

  const [billing, setBilling] = useState({
    fullName: '',
    businessName: '',
    email: '',
    phone: '',
    country: 'Nigeria',
    tin: '',
    cardNumber: '',
    cardExpiry: '',
    cardCvv: '',
    mobileMoneyPhone: '',
  });
  const [formError, setFormError] = useState<string | null>(null);

  // Reset to cart step whenever reopened (unless already viewing receipt)
  useEffect(() => {
    if (isOpen) {
      setStep('cart');
      setFormError(null);
      setIsProcessing(false);
    }
  }, [isOpen]);

  // Close on Escape key & lock background scroll while open
  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, onClose]);

  const financials = useMemo(() => {
    let grossPlanNgn = 0;
    let annualSavingsNgn = 0;
    let addOnsNgn = 0;

    for (const item of items) {
      const months = item.billingCycle === 'annual' ? 12 : 1;
      const lineGross = item.ngnMonthly * months * item.entities;
      const lineAnnualDiscount =
        item.billingCycle === 'annual' ? Math.round(lineGross * 0.2) : 0;
      const branchCost = item.extraBranchCount * EXTRA_BRANCH_MONTHLY_NGN * months;
      const cpaCost = item.cpaSignOffAddon ? CPA_SIGNOFF_NGN * item.entities : 0;

      grossPlanNgn += lineGross;
      annualSavingsNgn += lineAnnualDiscount;
      addOnsNgn += branchCost + cpaCost;
    }

    const subtotalAfterAnnualNgn = grossPlanNgn - annualSavingsNgn + addOnsNgn;
    const promoMeta = appliedPromoCode ? PROMO_CODES[appliedPromoCode] : null;
    const promoDiscountNgn = promoMeta
      ? Math.round(subtotalAfterAnnualNgn * (promoMeta.percent / 100))
      : 0;
    const netTaxableNgn = Math.max(0, subtotalAfterAnnualNgn - promoDiscountNgn);
    const vatNgn = Math.round(netTaxableNgn * VAT_RATE);
    const totalPayableNgn = netTaxableNgn + vatNgn;

    return {
      grossPlanNgn,
      annualSavingsNgn,
      addOnsNgn,
      subtotalAfterAnnualNgn,
      promoDiscountNgn,
      netTaxableNgn,
      vatNgn,
      totalPayableNgn,
    };
  }, [items, appliedPromoCode]);

  if (!isOpen) return null;

  const handleApplyPromo = (codeOverride?: string) => {
    const code = (codeOverride ?? promoInput).trim().toUpperCase();
    if (!code) return;
    if (PROMO_CODES[code]) {
      setAppliedPromoCode(code);
      setPromoInput(code);
      setPromoFeedback({ type: 'success', text: PROMO_CODES[code].label });
    } else {
      setPromoFeedback({
        type: 'error',
        text: 'Invalid code. Try YEAREND10 or PANAFRICA25.',
      });
    }
  };

  const handleRemovePromo = () => {
    setAppliedPromoCode(null);
    setPromoInput('');
    setPromoFeedback(null);
  };

  const handleCompletePayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!billing.fullName.trim() || !billing.businessName.trim() || !billing.email.trim()) {
      setFormError('Please fill in your full name, business name, and email address.');
      return;
    }
    setFormError(null);
    setIsProcessing(true);

    const methodLabels: Record<PaymentMethodId, string> = {
      card: 'Paystack Card (Visa / Mastercard / Verve)',
      mobile_money: 'Mobile Money (M-Pesa / MTN MoMo)',
      bank_transfer: 'Instant Bank Transfer (NIP / EFT)',
      flutterwave: 'Flutterwave Pan-African Checkout',
    };

    window.setTimeout(() => {
      const receiptNumber = `MSME-YE-${new Date().getFullYear()}-${Math.floor(
        10000 + Math.random() * 90000
      )}`;
      setReceiptData({
        receiptNumber,
        paidAt: new Date().toLocaleDateString('en-GB', {
          day: 'numeric',
          month: 'short',
          year: 'numeric',
        }),
        paymentMethodLabel: methodLabels[paymentMethod],
        totalNgn: financials.totalPayableNgn,
        snapshotItems: [...items],
        customerName: billing.fullName.trim(),
        businessName: billing.businessName.trim(),
        email: billing.email.trim(),
        country: billing.country,
      });
      setIsProcessing(false);
      setStep('receipt');
      onClearCart();
    }, 650);
  };

  const unaddedPlans = allPlans.filter(
    (plan) => !items.some((item) => item.planId === plan.id)
  );

  const modalContent = (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Year-End Subscription Cart and Checkout"
      className="fixed inset-0 z-[9100] bg-slate-950/75 backdrop-blur-sm flex items-start sm:items-center justify-center p-3 sm:p-6 pt-20 sm:pt-6 overflow-y-auto animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-3xl max-h-[88vh] bg-white dark:bg-[#0b1528] rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col text-slate-900 dark:text-slate-100"
      >
        {/* Top Branded Header */}
        <div className="px-5 sm:px-6 py-4 bg-gradient-to-r from-[#0645AD] via-[#0866FF] to-[#0652CC] text-white flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <MsmeIcon className="w-9 h-9 rounded-xl shadow-md" />
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-base sm:text-lg font-extrabold tracking-tight text-white leading-tight">
                  {step === 'cart' && 'Year-End Subscription Cart'}
                  {step === 'checkout' && 'Secure Subscription Checkout'}
                  {step === 'receipt' && 'Subscription Activated'}
                </h3>
                {step !== 'receipt' && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-[#B7F000] text-slate-950">
                    {items.length} {items.length === 1 ? 'Plan' : 'Plans'}
                  </span>
                )}
              </div>
              <p className="text-[11px] text-blue-100 truncate">
                Stay right here on Year-End Services · Billing in {currencyCode}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close subscription modal"
            className="w-9 h-9 rounded-xl bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Step Indicator Strip */}
        <div className="px-5 sm:px-6 py-2.5 bg-slate-50 dark:bg-[#081224] border-b border-slate-200 dark:border-slate-800 flex items-center justify-between text-[11px] font-bold shrink-0">
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              disabled={step === 'receipt'}
              onClick={() => setStep('cart')}
              className={`flex items-center gap-1.5 cursor-pointer disabled:cursor-default ${
                step === 'cart'
                  ? 'text-[#0866FF] dark:text-[#84cc16]'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              <span
                className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-black ${
                  step === 'cart'
                    ? 'bg-[#0866FF] text-white'
                    : 'bg-emerald-500 text-white'
                }`}
              >
                {step === 'cart' ? '1' : '✓'}
              </span>
              <span>Cart Summary</span>
            </button>

            <span className="text-slate-300 dark:text-slate-700">/</span>

            <span
              className={`flex items-center gap-1.5 ${
                step === 'checkout'
                  ? 'text-[#0866FF] dark:text-[#84cc16]'
                  : step === 'receipt'
                    ? 'text-emerald-600 dark:text-[#84cc16]'
                    : 'text-slate-400 dark:text-slate-500'
              }`}
            >
              <span
                className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-black ${
                  step === 'checkout'
                    ? 'bg-[#0866FF] text-white'
                    : step === 'receipt'
                      ? 'bg-emerald-500 text-white'
                      : 'bg-slate-200 dark:bg-slate-800 text-slate-500'
                }`}
              >
                {step === 'receipt' ? '✓' : '2'}
              </span>
              <span>Payment Details</span>
            </span>

            <span className="text-slate-300 dark:text-slate-700">/</span>

            <span
              className={`flex items-center gap-1.5 ${
                step === 'receipt'
                  ? 'text-emerald-600 dark:text-[#84cc16]'
                  : 'text-slate-400 dark:text-slate-500'
              }`}
            >
              <span
                className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-black ${
                  step === 'receipt'
                    ? 'bg-emerald-500 text-white'
                    : 'bg-slate-200 dark:bg-slate-800 text-slate-500'
                }`}
              >
                3
              </span>
              <span>Receipt</span>
            </span>
          </div>

          <span className="hidden sm:inline-flex items-center gap-1 text-emerald-700 dark:text-[#84cc16]">
            <Lock className="w-3.5 h-3.5" />
            <span>256-bit Encrypted</span>
          </span>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5">
          {/* ================= STEP 1: CART ================= */}
          {step === 'cart' && (
            <>
              {items.length === 0 ? (
                <div className="py-10 text-center space-y-4">
                  <div className="w-14 h-14 mx-auto rounded-2xl bg-blue-50 dark:bg-blue-950/50 text-[#0866FF] dark:text-blue-400 flex items-center justify-center">
                    <ShoppingCart className="w-7 h-7" />
                  </div>
                  <div>
                    <h4 className="text-base font-extrabold text-slate-900 dark:text-white">
                      Your Year-End subscription cart is empty
                    </h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                      Select a plan below to add it immediately to your cart.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
                    {allPlans.map((plan) => (
                      <button
                        key={plan.id}
                        type="button"
                        onClick={() => onAddPlan(plan, 'monthly')}
                        className="px-4 py-2 rounded-xl bg-[#0866FF] hover:bg-[#0652CC] text-white text-xs font-bold shadow-sm transition-colors cursor-pointer"
                      >
                        + Add {plan.name} ({formatFromNgn(plan.ngnMonthly)}/mo)
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <>
                  {/* Cart Items List */}
                  <div className="space-y-3.5">
                    {items.map((item) => {
                      const months = item.billingCycle === 'annual' ? 12 : 1;
                      const activeMonthly =
                        item.billingCycle === 'annual'
                          ? Math.round(item.ngnMonthly * 0.8)
                          : item.ngnMonthly;
                      const lineTotal =
                        activeMonthly * months * item.entities +
                        item.extraBranchCount * EXTRA_BRANCH_MONTHLY_NGN * months +
                        (item.cpaSignOffAddon ? CPA_SIGNOFF_NGN * item.entities : 0);

                      return (
                        <div
                          key={item.planId}
                          className="p-4 rounded-2xl bg-slate-50 dark:bg-[#0d1c36] border border-slate-200 dark:border-slate-800 space-y-3.5"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <span className="text-[10px] font-bold uppercase tracking-wider text-[#0866FF] dark:text-[#84cc16]">
                                {item.tierLabel}
                              </span>
                              <h4 className="text-base font-extrabold text-slate-900 dark:text-white">
                                Year-End {item.name}
                              </h4>
                              <p className="text-xs text-slate-500 dark:text-slate-400">
                                {formatFromNgn(activeMonthly)} / month
                                {item.billingCycle === 'annual'
                                  ? ' · Billed annually (Save 20%)'
                                  : ' · Billed monthly'}
                              </p>
                            </div>

                            <div className="flex items-center gap-3">
                              <div className="text-right">
                                <div className="text-sm sm:text-base font-extrabold text-[#0866FF] dark:text-white tabular-nums">
                                  {formatFromNgn(lineTotal)}
                                </div>
                                <div className="text-[10px] text-slate-500 dark:text-slate-400">
                                  {item.billingCycle === 'annual' ? '12 months' : '1 month'}
                                </div>
                              </div>
                              <button
                                type="button"
                                onClick={() => onRemoveItem(item.planId)}
                                aria-label={`Remove ${item.name}`}
                                className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>

                          {/* Billing Cycle & Entity Quantity Controls */}
                          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-200/80 dark:border-slate-700/70">
                            <div className="inline-flex p-1 rounded-xl bg-white dark:bg-[#081224] border border-slate-200 dark:border-slate-700 text-[11px] font-bold">
                              <button
                                type="button"
                                onClick={() =>
                                  onUpdateItem(item.planId, { billingCycle: 'monthly' })
                                }
                                className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                                  item.billingCycle === 'monthly'
                                    ? 'bg-[#0866FF] text-white'
                                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                                }`}
                              >
                                Monthly
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  onUpdateItem(item.planId, { billingCycle: 'annual' })
                                }
                                className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer flex items-center gap-1 ${
                                  item.billingCycle === 'annual'
                                    ? 'bg-[#0866FF] text-white'
                                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                                }`}
                              >
                                <span>Annual</span>
                                <span className="px-1 py-0.2 rounded bg-[#B7F000] text-slate-950 text-[9px] font-black">
                                  -20%
                                </span>
                              </button>
                            </div>

                            <div className="flex items-center gap-2 text-xs">
                              <span className="text-slate-600 dark:text-slate-400 font-semibold">
                                Entities:
                              </span>
                              <div className="inline-flex items-center rounded-xl bg-white dark:bg-[#081224] border border-slate-200 dark:border-slate-700 overflow-hidden">
                                <button
                                  type="button"
                                  onClick={() =>
                                    onUpdateItem(item.planId, {
                                      entities: Math.max(1, item.entities - 1),
                                    })
                                  }
                                  aria-label="Decrease entity quantity"
                                  className="px-2.5 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                                >
                                  <Minus className="w-3.5 h-3.5" />
                                </button>
                                <span className="px-3 font-extrabold tabular-nums">
                                  {item.entities}
                                </span>
                                <button
                                  type="button"
                                  onClick={() =>
                                    onUpdateItem(item.planId, {
                                      entities: item.entities + 1,
                                    })
                                  }
                                  aria-label="Increase entity quantity"
                                  className="px-2.5 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                                >
                                  <Plus className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          </div>

                          {/* Optional Year-End Add-ons */}
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                            <label className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-white dark:bg-[#081224] border border-slate-200 dark:border-slate-700/80 cursor-pointer hover:border-[#0866FF]/50 transition-colors">
                              <div className="flex items-center gap-2 min-w-0">
                                <input
                                  type="checkbox"
                                  checked={item.cpaSignOffAddon}
                                  onChange={(e) =>
                                    onUpdateItem(item.planId, {
                                      cpaSignOffAddon: e.target.checked,
                                    })
                                  }
                                  className="w-4 h-4 rounded accent-[#0866FF]"
                                />
                                <div className="min-w-0">
                                  <div className="text-[11px] font-bold text-slate-900 dark:text-white flex items-center gap-1 truncate">
                                    <UserCheck className="w-3.5 h-3.5 text-[#0866FF] dark:text-[#84cc16] shrink-0" />
                                    <span className="truncate">Dedicated CPA Sign-Off</span>
                                  </div>
                                  <div className="text-[10px] text-slate-500 dark:text-slate-400">
                                    +{formatFromNgn(CPA_SIGNOFF_NGN)} one-time review
                                  </div>
                                </div>
                              </div>
                            </label>

                            <div className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-white dark:bg-[#081224] border border-slate-200 dark:border-slate-700/80">
                              <div className="min-w-0">
                                <div className="text-[11px] font-bold text-slate-900 dark:text-white flex items-center gap-1 truncate">
                                  <Building2 className="w-3.5 h-3.5 text-[#0866FF] dark:text-[#84cc16] shrink-0" />
                                  <span className="truncate">Extra Branches</span>
                                </div>
                                <div className="text-[10px] text-slate-500 dark:text-slate-400">
                                  +{formatFromNgn(EXTRA_BRANCH_MONTHLY_NGN)}/mo each
                                </div>
                              </div>
                              <div className="inline-flex items-center rounded-lg border border-slate-200 dark:border-slate-700 text-xs">
                                <button
                                  type="button"
                                  onClick={() =>
                                    onUpdateItem(item.planId, {
                                      extraBranchCount: Math.max(0, item.extraBranchCount - 1),
                                    })
                                  }
                                  className="px-2 py-1 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                                >
                                  −
                                </button>
                                <span className="px-2 font-bold tabular-nums">
                                  {item.extraBranchCount}
                                </span>
                                <button
                                  type="button"
                                  onClick={() =>
                                    onUpdateItem(item.planId, {
                                      extraBranchCount: item.extraBranchCount + 1,
                                    })
                                  }
                                  className="px-2 py-1 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                                >
                                  +
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Quick Add Remaining Plans */}
                  {unaddedPlans.length > 0 && (
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                        Add another tier:
                      </span>
                      {unaddedPlans.map((plan) => (
                        <button
                          key={plan.id}
                          type="button"
                          onClick={() => onAddPlan(plan, 'monthly')}
                          className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-blue-950/60 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 text-[11px] font-bold transition-colors cursor-pointer"
                        >
                          + {plan.name} ({formatFromNgn(plan.ngnMonthly)}/mo)
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Promo Code Box */}
                  <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-[#0d1c36] border border-slate-200 dark:border-slate-800 space-y-2">
                    <div className="flex flex-col sm:flex-row gap-2">
                      <div className="relative flex-1">
                        <Tag className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          value={promoInput}
                          onChange={(e) => setPromoInput(e.target.value)}
                          placeholder="Promo code (e.g. YEAREND10)"
                          className="w-full pl-9 pr-3 py-2 rounded-xl bg-white dark:bg-[#081224] border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0866FF]"
                        />
                      </div>
                      {appliedPromoCode ? (
                        <button
                          type="button"
                          onClick={handleRemovePromo}
                          className="px-4 py-2 rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-300 border border-rose-200 dark:border-rose-800 text-xs font-bold cursor-pointer"
                        >
                          Remove ({appliedPromoCode})
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleApplyPromo()}
                          className="px-4 py-2 rounded-xl bg-[#0866FF] hover:bg-[#0652CC] text-white text-xs font-bold cursor-pointer"
                        >
                          Apply Code
                        </button>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                      {promoFeedback ? (
                        <span
                          className={
                            promoFeedback.type === 'success'
                              ? 'text-emerald-600 dark:text-[#84cc16] font-bold'
                              : 'text-rose-600 dark:text-rose-400 font-semibold'
                          }
                        >
                          {promoFeedback.text}
                        </span>
                      ) : (
                        <span className="text-slate-500 dark:text-slate-400">
                          Available promo:{' '}
                          <button
                            type="button"
                            onClick={() => handleApplyPromo('YEAREND10')}
                            className="font-extrabold text-[#0866FF] dark:text-[#84cc16] hover:underline cursor-pointer"
                          >
                            YEAREND10 (-10%)
                          </button>
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Financial Summary */}
                  <div className="p-4 rounded-2xl bg-blue-50/70 dark:bg-[#091830] border border-[#0866FF]/20 dark:border-blue-800/60 space-y-2 text-xs">
                    <div className="flex justify-between text-slate-600 dark:text-slate-300">
                      <span>Plan Base Amount</span>
                      <span className="font-bold tabular-nums">
                        {formatFromNgn(financials.grossPlanNgn)}
                      </span>
                    </div>
                    {financials.annualSavingsNgn > 0 && (
                      <div className="flex justify-between text-emerald-700 dark:text-[#84cc16] font-semibold">
                        <span>Annual Billing Discount (20%)</span>
                        <span className="tabular-nums">
                          -{formatFromNgn(financials.annualSavingsNgn)}
                        </span>
                      </div>
                    )}
                    {financials.addOnsNgn > 0 && (
                      <div className="flex justify-between text-slate-600 dark:text-slate-300">
                        <span>Selected Add-ons (CPA / Branches)</span>
                        <span className="font-bold tabular-nums">
                          +{formatFromNgn(financials.addOnsNgn)}
                        </span>
                      </div>
                    )}
                    {financials.promoDiscountNgn > 0 && (
                      <div className="flex justify-between text-emerald-700 dark:text-[#84cc16] font-semibold">
                        <span>Promo Code ({appliedPromoCode})</span>
                        <span className="tabular-nums">
                          -{formatFromNgn(financials.promoDiscountNgn)}
                        </span>
                      </div>
                    )}
                    <div className="flex justify-between text-slate-600 dark:text-slate-300">
                      <span>Statutory VAT (7.5%)</span>
                      <span className="font-bold tabular-nums">
                        {formatFromNgn(financials.vatNgn)}
                      </span>
                    </div>
                    <div className="pt-2.5 mt-1 border-t border-[#0866FF]/20 dark:border-slate-700 flex items-center justify-between text-sm sm:text-base font-extrabold text-slate-900 dark:text-white">
                      <span>Total Payable</span>
                      <span className="text-[#0866FF] dark:text-[#B7F000] tabular-nums">
                        {formatFromNgn(financials.totalPayableNgn)}
                      </span>
                    </div>
                  </div>
                </>
              )}
            </>
          )}

          {/* ================= STEP 2: CHECKOUT ================= */}
          {step === 'checkout' && (
            <form id="yearend-checkout-form" onSubmit={handleCompletePayment} className="space-y-5">
              {/* Compact Order Recap */}
              <div className="p-3.5 rounded-2xl bg-blue-50/80 dark:bg-[#091830] border border-[#0866FF]/25 dark:border-blue-800/60 flex flex-wrap items-center justify-between gap-3">
                <div className="text-xs">
                  <span className="font-extrabold text-slate-900 dark:text-white">
                    {items.map((i) => `Year-End ${i.name}`).join(', ')}
                  </span>
                  <span className="block text-[11px] text-slate-500 dark:text-slate-400">
                    Includes VAT (7.5%) · Instant workspace activation upon confirmation
                  </span>
                </div>
                <div className="text-base font-extrabold text-[#0866FF] dark:text-[#B7F000] tabular-nums">
                  {formatFromNgn(financials.totalPayableNgn)}
                </div>
              </div>

              {formError && (
                <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs font-semibold">
                  {formError}
                </div>
              )}

              {/* Business & Billing Contact */}
              <div className="space-y-3">
                <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  1. Business &amp; Billing Details
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={billing.fullName}
                      onChange={(e) => setBilling({ ...billing, fullName: e.target.value })}
                      placeholder="e.g. Amina Yusuf"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#081224] border border-slate-200 dark:border-slate-700 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-[#0866FF]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Business / Practice Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={billing.businessName}
                      onChange={(e) =>
                        setBilling({ ...billing, businessName: e.target.value })
                      }
                      placeholder="e.g. Savannah Retail Ltd"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#081224] border border-slate-200 dark:border-slate-700 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-[#0866FF]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Work Email *
                    </label>
                    <input
                      type="email"
                      required
                      value={billing.email}
                      onChange={(e) => setBilling({ ...billing, email: e.target.value })}
                      placeholder="finance@company.com"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#081224] border border-slate-200 dark:border-slate-700 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-[#0866FF]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Phone / WhatsApp
                    </label>
                    <input
                      type="tel"
                      value={billing.phone}
                      onChange={(e) => setBilling({ ...billing, phone: e.target.value })}
                      placeholder="+234 915 848 2622"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#081224] border border-slate-200 dark:border-slate-700 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-[#0866FF]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Country / Tax Jurisdiction
                    </label>
                    <select
                      value={billing.country}
                      onChange={(e) => setBilling({ ...billing, country: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#081224] border border-slate-200 dark:border-slate-700 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-[#0866FF]"
                    >
                      {COUNTRIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Company TIN / VAT ID (Optional)
                    </label>
                    <input
                      type="text"
                      value={billing.tin}
                      onChange={(e) => setBilling({ ...billing, tin: e.target.value })}
                      placeholder="For statutory tax invoice"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#081224] border border-slate-200 dark:border-slate-700 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-[#0866FF]"
                    />
                  </div>
                </div>
              </div>

              {/* Payment Method Selector */}
              <div className="space-y-3">
                <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  2. Payment Method
                </h4>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {[
                    { id: 'card' as const, label: 'Paystack Card', icon: CreditCard },
                    { id: 'mobile_money' as const, label: 'Mobile Money', icon: Smartphone },
                    { id: 'bank_transfer' as const, label: 'Bank Transfer', icon: Landmark },
                    { id: 'flutterwave' as const, label: 'Flutterwave', icon: Sparkles },
                  ].map((pm) => {
                    const Icon = pm.icon;
                    const active = paymentMethod === pm.id;
                    return (
                      <button
                        key={pm.id}
                        type="button"
                        onClick={() => setPaymentMethod(pm.id)}
                        className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex flex-col gap-1.5 ${
                          active
                            ? 'bg-blue-50 dark:bg-blue-950/60 border-[#0866FF] text-[#0866FF] dark:text-[#84cc16] shadow-xs'
                            : 'bg-slate-50 dark:bg-[#081224] border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-slate-300'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                        <span className="text-[11px] font-bold leading-tight">{pm.label}</span>
                      </button>
                    );
                  })}
                </div>

                {paymentMethod === 'card' && (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 p-3.5 rounded-2xl bg-slate-50 dark:bg-[#081224] border border-slate-200 dark:border-slate-700">
                    <div className="sm:col-span-3">
                      <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">
                        Card Number
                      </label>
                      <input
                        type="text"
                        value={billing.cardNumber}
                        onChange={(e) =>
                          setBilling({ ...billing, cardNumber: e.target.value })
                        }
                        placeholder="5399 4120 8940 3319"
                        className="w-full px-3 py-2 rounded-lg bg-white dark:bg-[#0b1528] border border-slate-200 dark:border-slate-700 text-xs font-mono"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">
                        Expiry (MM/YY)
                      </label>
                      <input
                        type="text"
                        value={billing.cardExpiry}
                        onChange={(e) =>
                          setBilling({ ...billing, cardExpiry: e.target.value })
                        }
                        placeholder="11/28"
                        className="w-full px-3 py-2 rounded-lg bg-white dark:bg-[#0b1528] border border-slate-200 dark:border-slate-700 text-xs font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">
                        CVV
                      </label>
                      <input
                        type="text"
                        value={billing.cardCvv}
                        onChange={(e) => setBilling({ ...billing, cardCvv: e.target.value })}
                        placeholder="482"
                        className="w-full px-3 py-2 rounded-lg bg-white dark:bg-[#0b1528] border border-slate-200 dark:border-slate-700 text-xs font-mono"
                      />
                    </div>
                  </div>
                )}

                {paymentMethod === 'mobile_money' && (
                  <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-[#081224] border border-slate-200 dark:border-slate-700">
                    <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">
                      M-Pesa / MTN MoMo / Airtel Money Number
                    </label>
                    <input
                      type="tel"
                      value={billing.mobileMoneyPhone}
                      onChange={(e) =>
                        setBilling({ ...billing, mobileMoneyPhone: e.target.value })
                      }
                      placeholder="+254 712 345 678"
                      className="w-full px-3 py-2 rounded-lg bg-white dark:bg-[#0b1528] border border-slate-200 dark:border-slate-700 text-xs font-mono"
                    />
                  </div>
                )}

                {paymentMethod === 'bank_transfer' && (
                  <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-[#081224] border border-slate-200 dark:border-slate-700 text-xs space-y-1">
                    <div className="font-bold text-slate-900 dark:text-white">
                      Instant Virtual Account Settlement (NIP / EFT)
                    </div>
                    <p className="text-slate-500 dark:text-slate-400">
                      Click below to generate your unique MsmeBooks virtual account reference and activate immediately.
                    </p>
                  </div>
                )}

                {paymentMethod === 'flutterwave' && (
                  <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-[#081224] border border-slate-200 dark:border-slate-700 text-xs space-y-1">
                    <div className="font-bold text-slate-900 dark:text-white">
                      Flutterwave Pan-African Multi-Currency Rail
                    </div>
                    <p className="text-slate-500 dark:text-slate-400">
                      Supports NGN, KES, GHS, ZAR, UGX, RWF, XOF, GBP, and USD cards and wallets.
                    </p>
                  </div>
                )}
              </div>
            </form>
          )}

          {/* ================= STEP 3: RECEIPT ================= */}
          {step === 'receipt' && receiptData && (
            <div className="space-y-5">
              <div className="p-5 rounded-2xl bg-emerald-50/80 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 flex items-center gap-3.5">
                <div className="w-11 h-11 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="text-base font-extrabold text-emerald-950 dark:text-emerald-200">
                    Year-End Subscription Confirmed!
                  </h4>
                  <p className="text-xs text-emerald-800 dark:text-emerald-300">
                    Your workspace credentials and statutory tax receipt have been sent to{' '}
                    <strong>{receiptData.email}</strong>.
                  </p>
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-white dark:bg-[#081224] border border-slate-200 dark:border-slate-700 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
                  <MsmeLogo size="sm" surface="auto" />
                  <div className="text-right">
                    <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-black bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 uppercase">
                      PAID RECEIPT
                    </span>
                    <div className="text-xs font-mono font-bold text-slate-800 dark:text-slate-200 mt-1">
                      {receiptData.receiptNumber}
                    </div>
                    <div className="text-[11px] text-slate-500">{receiptData.paidAt}</div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400">
                      Billed To
                    </span>
                    <div className="font-bold text-slate-900 dark:text-white mt-0.5">
                      {receiptData.businessName}
                    </div>
                    <div className="text-slate-500 dark:text-slate-400">
                      {receiptData.customerName} · {receiptData.country}
                    </div>
                  </div>
                  <div className="sm:text-right">
                    <span className="text-[10px] uppercase font-bold text-slate-400">
                      Payment Channel
                    </span>
                    <div className="font-bold text-slate-900 dark:text-white mt-0.5">
                      {receiptData.paymentMethodLabel}
                    </div>
                    <div className="text-slate-500 dark:text-slate-400">
                      Currency: {currencyCode}
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2 text-xs">
                  {receiptData.snapshotItems.map((it) => (
                    <div key={it.planId} className="flex justify-between">
                      <span className="font-semibold text-slate-700 dark:text-slate-300">
                        Year-End {it.name} ({it.billingCycle}, {it.entities}{' '}
                        {it.entities === 1 ? 'entity' : 'entities'})
                      </span>
                      <span className="font-bold text-slate-900 dark:text-white tabular-nums">
                        {formatFromNgn(
                          (it.billingCycle === 'annual'
                            ? Math.round(it.ngnMonthly * 0.8) * 12
                            : it.ngnMonthly) * it.entities
                        )}
                      </span>
                    </div>
                  ))}
                  <div className="pt-2.5 border-t border-slate-200 dark:border-slate-800 flex justify-between text-sm font-extrabold">
                    <span>Total Paid (incl. VAT)</span>
                    <span className="text-[#0866FF] dark:text-[#B7F000] tabular-nums">
                      {formatFromNgn(receiptData.totalNgn)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Sticky Modal Footer Actions */}
        <div className="px-5 sm:px-6 py-4 bg-slate-50 dark:bg-[#081224] border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 shrink-0">
          {step === 'cart' && (
            <>
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 text-xs font-bold cursor-pointer transition-colors"
              >
                Continue Viewing Plans
              </button>
              <button
                type="button"
                disabled={items.length === 0}
                onClick={() => setStep('checkout')}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#0866FF] hover:bg-[#0652CC] disabled:opacity-40 text-white text-xs sm:text-sm font-bold shadow-md transition-all cursor-pointer"
              >
                <span>Proceed to Checkout ({formatFromNgn(financials.totalPayableNgn)})</span>
                <ArrowRight className="w-4 h-4 text-[#B7F000]" />
              </button>
            </>
          )}

          {step === 'checkout' && (
            <>
              <button
                type="button"
                onClick={() => setStep('cart')}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 text-xs font-bold cursor-pointer transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to Cart</span>
              </button>
              <button
                type="submit"
                form="yearend-checkout-form"
                disabled={isProcessing}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#0866FF] hover:bg-[#0652CC] disabled:opacity-60 text-white text-xs sm:text-sm font-bold shadow-md transition-all cursor-pointer"
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Processing Payment...</span>
                  </>
                ) : (
                  <>
                    <ShieldCheck className="w-4 h-4 text-[#B7F000]" />
                    <span>Pay {formatFromNgn(financials.totalPayableNgn)} Now</span>
                  </>
                )}
              </button>
            </>
          )}

          {step === 'receipt' && (
            <>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 text-xs font-bold cursor-pointer transition-colors"
              >
                <Printer className="w-4 h-4" />
                <span>Print / Save Receipt</span>
              </button>
              <button
                type="button"
                onClick={onClose}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#0866FF] hover:bg-[#0652CC] text-white text-xs sm:text-sm font-bold shadow-md transition-all cursor-pointer"
              >
                <span>Done — Back to Year-End Page</span>
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );

  if (typeof document === 'undefined') return modalContent;
  return createPortal(modalContent, document.body);
};
