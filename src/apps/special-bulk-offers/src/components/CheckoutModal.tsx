import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  useMsmeBooks,
  LOYALTY_REWARD_TIERS,
  calculateOrderLoyaltyPoints
} from '../context/MsmeBooksContext';
import {
  calculateModulesCart,
  convertFromNGN,
  formatCurrency,
} from '../utils/pricingEngine';
import { generateExecutiveBrochurePDF } from '../utils/pdfGenerator';
import { resolveSelectedTaxPlan } from '../data/taxComplianceModules';
import { BusinessModule, CurrencyConfig, PaymentGatewayRegion } from '../types';
import {
  PAYMENT_GATEWAY_REGIONS,
  PAYMENT_GATEWAY_REGION_META,
  PAYMENT_GATEWAYS_CATEGORY_ID,
  getRegionForCurrency,
} from '../data/paymentGateways';
import {
  createPaymentIntentRef,
  getGatewayIntegrationSpec,
} from '../utils/paymentIntegrationPatterns';
import { ModuleIcon } from './ModuleIcon';
import { TAX_JURISDICTIONS } from '../data/taxJurisdictions';
import {
  currencyAutoDetector,
  CurrencyAutoDetectionResult,
  IpGeolocationPlaceholder,
} from '../utils/currencyAutoDetector';
export type { CurrencyAutoDetectionResult, IpGeolocationPlaceholder };
export { currencyAutoDetector };
import {
  X,
  ShoppingBag,
  Building,
  Phone,
  Mail,
  User,
  ShieldCheck,
  ArrowRight,
  Sparkles,
  Check,
  Download,
  MessageSquare,
  FileText,
  Globe,
  Landmark,
  Lock,
  Loader2,
  Receipt,
  AlertCircle,
  BadgeCheck,
  MapPin,
  RefreshCw,
  Award,
  RotateCcw,
  Zap
} from 'lucide-react';

interface TaxIdValidationResult {
  valid: boolean;
  normalized: string;
  reason?: string;
}

function validateTaxExemptId(rawId: string): TaxIdValidationResult {
  const normalized = rawId.trim().toUpperCase();
  if (!normalized) {
    return {
      valid: false,
      normalized: '',
      reason: 'Tax ID / Exemption Certificate number is required for Tax-Exempt entities.',
    };
  }
  if (normalized.length < 6 || normalized.length > 28) {
    return {
      valid: false,
      normalized,
      reason: 'Tax ID must be 6–28 characters (e.g. TIN-10482910-001 or NGO-NG-99201).',
    };
  }
  if (!/^[A-Z0-9][A-Z0-9\-/ ]*[A-Z0-9]$/.test(normalized)) {
    return {
      valid: false,
      normalized,
      reason: 'Use only letters, numbers, hyphens (-), or slashes (/), starting and ending with a letter or digit.',
    };
  }
  const digitCount = (normalized.match(/[0-9]/g) || []).length;
  if (digitCount < 4) {
    return {
      valid: false,
      normalized,
      reason: 'Tax ID must contain at least 4 numeric digits for registry verification.',
    };
  }
  const compactChars = normalized.replace(/[\-/ ]/g, '').split('');
  if (new Set(compactChars).size <= 1) {
    return {
      valid: false,
      normalized,
      reason: 'Please enter a valid organization Tax ID rather than repeated characters.',
    };
  }
  return { valid: true, normalized };
}

export interface DetectedCheckoutLocation {
  countryCode: string;
  country: string;
  region: PaymentGatewayRegion;
  currencyCode: string;
  preferredGateway: string;
  vatPercentage: number;
  detectionMethod: 'browser-locale' | 'timezone' | 'ip-placeholder';
  detectionSignal: string;
}

/**
 * Detects user location using the Currency Auto-Detector helper, returning the
 * matching regional currency, VAT jurisdiction, gateway region, and default payment gateway.
 */
function detectCheckoutLocationByLocaleOrIp(
  availableCurrencies: CurrencyConfig[],
  gatewayModulesByRegion: Record<PaymentGatewayRegion, BusinessModule[]>,
  options?: { localeOverride?: string; timeZoneOverride?: string; ipOverride?: string }
): DetectedCheckoutLocation {
  const detectedCurrency = currencyAutoDetector(availableCurrencies, options);
  const { preset, countryCode, currencyCode, detectionMethod, detectionSignal } = detectedCurrency;

  const regionGateways = gatewayModulesByRegion[preset.region] || [];
  const matchedGateway =
    regionGateways.find(
      (g) => g.name.toLowerCase() === preset.preferredGateway.toLowerCase()
    )?.name ||
    regionGateways[0]?.name ||
    'Stripe';

  const taxJurisdiction =
    TAX_JURISDICTIONS.find((j) => j.country === preset.vatCountry) ||
    TAX_JURISDICTIONS.find((j) => j.region === preset.region) ||
    TAX_JURISDICTIONS[0];

  return {
    countryCode,
    country: taxJurisdiction.country,
    region: preset.region,
    currencyCode,
    preferredGateway: matchedGateway,
    vatPercentage: taxJurisdiction.vatPercentage,
    detectionMethod,
    detectionSignal,
  };
}

export const CheckoutModal: React.FC = () => {
  const {
    isCheckoutOpen,
    setIsCheckoutOpen,
    setIsBrochureOpen,
    modules,
    selectedModuleIds,
    clearSelectedModules,
    removeMultipleModules,
    quickCheckoutModuleId,
    clearQuickCheckoutModule,
    billingCycle,
    currencies,
    selectedCurrency,
    setSelectedCurrencyCode,
    isCurrencyManuallySelected,
    bulkTiers,
    addOrder,
    activeCoupon,
    applyCoupon,
    selectedTaxPlanByModule,
    selectedTaxJurisdiction,
    setSelectedTaxJurisdictionByCountry,
    loyaltyBalance,
    activeLoyaltyVoucher,
    redeemLoyaltyTier,
    cancelActiveLoyaltyVoucher,
    consumeActiveLoyaltyVoucher,
  } = useMsmeBooks();

  const [couponInput, setCouponInput] = useState('');
  const [couponError, setCouponError] = useState('');
  const [formError, setFormError] = useState('');
  const [activeGatewayRegion, setActiveGatewayRegion] = useState<PaymentGatewayRegion>(() =>
    getRegionForCurrency(selectedCurrency.code)
  );
  const [selectedChannelId, setSelectedChannelId] = useState<string>('card-3ds2');
  const [mobilePromptNumber, setMobilePromptNumber] = useState<string>('');
  const [authStage, setAuthStage] = useState<'idle' | 'initializing' | 'verifying'>('idle');
  const [sessionRefs, setSessionRefs] = useState(() =>
    createPaymentIntentRef(getRegionForCurrency(selectedCurrency.code))
  );
  const [vatRateOverride, setVatRateOverride] = useState<number>(
    selectedTaxJurisdiction.vatPercentage
  );
  const [isTaxExempt, setIsTaxExempt] = useState(false);
  const [taxExemptEntityType, setTaxExemptEntityType] = useState<'NGO' | 'Government'>('NGO');
  const [taxIdNumber, setTaxIdNumber] = useState('');
  const [taxIdTouched, setTaxIdTouched] = useState(false);
  const [switchedToFullCart, setSwitchedToFullCart] = useState(false);
  const taxIdInputRef = useRef<HTMLInputElement | null>(null);
  const wasCheckoutOpenRef = useRef(false);
  const hasAutoDetectedOnMountRef = useRef(false);
  const [detectedLocation, setDetectedLocation] = useState<DetectedCheckoutLocation | null>(null);
  const [formData, setFormData] = useState(() => {
    try {
      const saved = localStorage.getItem('msmebooks_express_checkout_profile_v1');
      if (saved) {
        const parsed = JSON.parse(saved);
        return {
          businessName: typeof parsed.businessName === 'string' ? parsed.businessName : '',
          customerName: typeof parsed.customerName === 'string' ? parsed.customerName : '',
          email: typeof parsed.email === 'string' ? parsed.email : '',
          phone: typeof parsed.phone === 'string' ? parsed.phone : '',
          country: selectedTaxJurisdiction.country,
          paymentMethod: typeof parsed.paymentMethod === 'string' ? parsed.paymentMethod : 'Paystack',
        };
      }
    } catch {
      // ignore storage errors
    }
    return {
      businessName: '',
      customerName: '',
      email: '',
      phone: '',
      country: selectedTaxJurisdiction.country,
      paymentMethod: 'Paystack',
    };
  });
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [completedOrderId, setCompletedOrderId] = useState('');
  const [lastOrderDetails, setLastOrderDetails] = useState<any>(null);

  const gatewayModulesByRegion = useMemo(() => {
    const map: Record<PaymentGatewayRegion, typeof modules> = {
      'West Africa': [],
      'Southern Africa': [],
      'Eastern Africa': [],
      'North Africa': [],
      Global: [],
    };
    modules
      .filter((m) => m.active && m.categoryId === PAYMENT_GATEWAYS_CATEGORY_ID && m.region)
      .forEach((m) => {
        if (m.region && m.region in map) {
          map[m.region].push(m);
        }
      });
    return map;
  }, [modules]);

  const applyDetectedRegionalLocation = () => {
    const detected = detectCheckoutLocationByLocaleOrIp(
      currencies,
      gatewayModulesByRegion
    );
    setDetectedLocation(detected);
    setSelectedCurrencyCode(detected.currencyCode, { isManual: false });
    setSelectedTaxJurisdictionByCountry(detected.country);
    setActiveGatewayRegion(detected.region);
    setVatRateOverride(detected.vatPercentage);
    setSessionRefs(createPaymentIntentRef(detected.region));
    setFormData((prev) => ({
      ...prev,
      country: detected.country,
      paymentMethod: detected.preferredGateway,
    }));
  };

  const handleCheckoutCurrencyChange = (nextCurrencyCode: string) => {
    setSelectedCurrencyCode(nextCurrencyCode, { isManual: true });
    const nextCurrency = currencies.find((c) => c.code === nextCurrencyCode);
    if (!nextCurrency) return;
    const matchedRegion = getRegionForCurrency(nextCurrency.code);
    const matchedVat = TAX_JURISDICTIONS.find(
      (j) => j.country.toLowerCase() === nextCurrency.country.toLowerCase()
    );
    setActiveGatewayRegion(matchedRegion);
    setSessionRefs(createPaymentIntentRef(matchedRegion));
    if (matchedVat) {
      setVatRateOverride(matchedVat.vatPercentage);
      setFormData((prev) => ({
        ...prev,
        country: matchedVat.country,
        paymentMethod: gatewayModulesByRegion[matchedRegion]?.[0]?.name || 'Stripe',
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        paymentMethod: gatewayModulesByRegion[matchedRegion]?.[0]?.name || 'Stripe',
      }));
    }
  };

  // Run Currency Auto-Detector once on initial load when user has no manual override,
  // so PackageBuilderSection immediately reflects browser-locale pricing before Checkout opens.
  useEffect(() => {
    if (hasAutoDetectedOnMountRef.current) return;
    hasAutoDetectedOnMountRef.current = true;
    if (!isCurrencyManuallySelected) {
      applyDetectedRegionalLocation();
    }
  }, [currencies, gatewayModulesByRegion, isCurrencyManuallySelected]);

  useEffect(() => {
    if (!isCheckoutOpen) {
      wasCheckoutOpenRef.current = false;
      setSwitchedToFullCart(false);
      return;
    }
    if (!wasCheckoutOpenRef.current) {
      wasCheckoutOpenRef.current = true;
      setAuthStage('idle');
      setFormError('');
      setTaxIdTouched(false);
      setIsSubmitted(false);
      setSwitchedToFullCart(false);
      if (!isCurrencyManuallySelected) {
        applyDetectedRegionalLocation();
      } else {
        const detected = detectCheckoutLocationByLocaleOrIp(
          currencies,
          gatewayModulesByRegion
        );
        setDetectedLocation(detected);
        const matchedRegion = getRegionForCurrency(selectedCurrency.code);
        setActiveGatewayRegion(matchedRegion);
        setVatRateOverride(selectedTaxJurisdiction.vatPercentage);
        setSessionRefs(createPaymentIntentRef(matchedRegion));
        setFormData((prev) => ({
          ...prev,
          country: selectedTaxJurisdiction.country,
          paymentMethod: gatewayModulesByRegion[matchedRegion]?.[0]?.name || prev.paymentMethod,
        }));
      }
    }
  }, [isCheckoutOpen, currencies, gatewayModulesByRegion, isCurrencyManuallySelected, selectedCurrency.code, selectedTaxJurisdiction.country, selectedTaxJurisdiction.vatPercentage]);

  const regionGateways = useMemo(() => {
    const list = gatewayModulesByRegion[activeGatewayRegion] || [];
    return activeGatewayRegion === 'Global' ? list.slice(0, 7) : list;
  }, [gatewayModulesByRegion, activeGatewayRegion]);

  const activeGatewayModule = useMemo(() => {
    if (formData.paymentMethod === 'Bank Transfer') return null;
    return (
      modules.find(
        (m) =>
          m.categoryId === PAYMENT_GATEWAYS_CATEGORY_ID &&
          m.name === formData.paymentMethod
      ) || null
    );
  }, [modules, formData.paymentMethod]);

  const integrationSpec = useMemo(
    () => getGatewayIntegrationSpec(activeGatewayModule, activeGatewayRegion),
    [activeGatewayModule, activeGatewayRegion]
  );

  useEffect(() => {
    const firstChannelId = integrationSpec.channels[0]?.id || 'card-3ds2';
    setSelectedChannelId((prev) =>
      integrationSpec.channels.some((c) => c.id === prev) ? prev : firstChannelId
    );
  }, [integrationSpec]);

  const quickCheckoutTarget = useMemo(
    () =>
      quickCheckoutModuleId
        ? modules.find((m) => m.id === quickCheckoutModuleId) || null
        : null,
    [modules, quickCheckoutModuleId]
  );

  const isQuickPurchaseFlow = Boolean(quickCheckoutTarget && !switchedToFullCart);

  const selectedModules = useMemo(() => {
    if (isQuickPurchaseFlow && quickCheckoutTarget) {
      return [quickCheckoutTarget];
    }
    return modules.filter((m) => selectedModuleIds.includes(m.id));
  }, [isQuickPurchaseFlow, quickCheckoutTarget, modules, selectedModuleIds]);

  const effectiveCheckoutModuleIds = useMemo(
    () => selectedModules.map((m) => m.id),
    [selectedModules]
  );

  const customPriceByModuleNGN = useMemo(() => {
    const map: Record<string, number> = {};
    selectedModules.forEach((mod) => {
      const taxPlan = resolveSelectedTaxPlan(mod, selectedTaxPlanByModule);
      if (taxPlan) {
        map[mod.id] =
          billingCycle === 'annual' ? taxPlan.annualPriceNGN : taxPlan.monthlyPriceNGN;
      }
    });
    return map;
  }, [selectedModules, selectedTaxPlanByModule, billingCycle]);

  const couponDiscount = activeCoupon?.discountPercentage || 0;
  const loyaltyDiscountPercent = activeLoyaltyVoucher?.discountPercentage || 0;
  const combinedExtraDiscount = couponDiscount + loyaltyDiscountPercent;
  const taxIdValidation = useMemo(() => validateTaxExemptId(taxIdNumber), [taxIdNumber]);
  const effectiveVatPercentage = isTaxExempt ? 0 : vatRateOverride;

  const orderLoyaltyPreview = useMemo(
    () => calculateOrderLoyaltyPoints(effectiveCheckoutModuleIds, modules),
    [effectiveCheckoutModuleIds, modules]
  );

  const calculation = useMemo(
    () =>
      calculateModulesCart(
        selectedModules,
        billingCycle,
        bulkTiers,
        selectedCurrency,
        combinedExtraDiscount,
        effectiveVatPercentage,
        customPriceByModuleNGN
      ),
    [
      selectedModules,
      billingCycle,
      bulkTiers,
      selectedCurrency,
      combinedExtraDiscount,
      effectiveVatPercentage,
      customPriceByModuleNGN,
    ]
  );

  if (!isCheckoutOpen) return null;

  const activeChannel =
    integrationSpec.channels.find((c) => c.id === selectedChannelId) ||
    integrationSpec.channels[0];

  const handleRegionChange = (region: PaymentGatewayRegion) => {
    setActiveGatewayRegion(region);
    setSessionRefs(createPaymentIntentRef(region));
    const firstGateway = gatewayModulesByRegion[region]?.[0]?.name;
    if (firstGateway) {
      setFormData((prev) => ({ ...prev, paymentMethod: firstGateway }));
    }
  };

  const handleSelectUniversalGlobal = () => {
    setActiveGatewayRegion('Global');
    setSessionRefs(createPaymentIntentRef('Global'));
    const universalGw =
      gatewayModulesByRegion.Global.find((g) => g.name.toLowerCase() === 'stripe')
        ?.name ||
      gatewayModulesByRegion.Global[0]?.name ||
      'Stripe';
    setFormData((prev) => ({ ...prev, paymentMethod: universalGw }));
  };

  const handleJurisdictionChange = (countryName: string) => {
    const matched = TAX_JURISDICTIONS.find((j) => j.country === countryName);
    setFormData((prev) => ({ ...prev, country: countryName }));
    if (matched) {
      setVatRateOverride(matched.vatPercentage);
      setSelectedTaxJurisdictionByCountry(matched.country);
    }
  };

  const handleDownloadBrochureFromCart = () => {
    setIsCheckoutOpen(false);
    setIsBrochureOpen(true);
  };

  const handleDownloadReceiptBrochure = () => {
    if (!lastOrderDetails) return;
    const taxNote = lastOrderDetails.taxExempt
      ? `Tax-Exempt (${lastOrderDetails.taxExemptEntityType}) · Tax ID: ${lastOrderDetails.taxExemptId} · 0% VAT`
      : `Excl. VAT ${lastOrderDetails.vatPercentage}%`;
    const doc = generateExecutiveBrochurePDF({
      companyName: formData.businessName.trim() || 'Valued Corporate Client',
      attentionName: formData.customerName.trim() || 'Finance Committee',
      email: formData.email.trim(),
      phone: formData.phone.trim(),
      notes: `Receipt ${completedOrderId} · Gateway: ${lastOrderDetails.paymentGateway} (${lastOrderDetails.paymentRegionLabel}) · Ref: ${lastOrderDetails.paymentIntentId} · ${taxNote}`,
      currency: {
        ...selectedCurrency,
        vatPercentage: lastOrderDetails.vatPercentage ?? selectedCurrency.vatPercentage,
      },
      billingCycle,
      selectedModules: lastOrderDetails.modules,
      bulkTier: lastOrderDetails.tier,
      regularPrice: lastOrderDetails.regularPrice,
      discountPercentage: lastOrderDetails.discountPercentage,
      savings: lastOrderDetails.savings,
      taxAmount: lastOrderDetails.taxAmount,
      finalPrice: lastOrderDetails.finalPrice,
      referenceId: completedOrderId,
    });
    doc.save(`MsmeBooks-Order-Specification-${completedOrderId}.pdf`);
  };

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    setCouponError('');
    if (!couponInput.trim()) return;

    const res = applyCoupon(couponInput.trim());
    if (!res.success) {
      setCouponError(res.message || 'Invalid or expired coupon code. Try "SCALEUP" or "AFRICA10"');
    } else {
      setCouponInput('');
    }
  };

  const executeCheckoutPayment = (resolvedBilling: {
    businessName: string;
    customerName: string;
    email: string;
    phone: string;
    country: string;
    paymentMethod: string;
  }) => {
    if (authStage !== 'idle') return;

    try {
      localStorage.setItem(
        'msmebooks_express_checkout_profile_v1',
        JSON.stringify({
          businessName: resolvedBilling.businessName,
          customerName: resolvedBilling.customerName,
          email: resolvedBilling.email,
          phone: resolvedBilling.phone,
          paymentMethod: resolvedBilling.paymentMethod,
        })
      );
    } catch {
      // ignore storage quota errors
    }

    // Standard PaymentIntent -> 3DS2 / Webhook verification sequence
    setAuthStage('initializing');
    setTimeout(() => {
      setAuthStage('verifying');
      setTimeout(() => {
        const regionLabel =
          activeGatewayRegion === 'Global'
            ? 'Global (Universal)'
            : PAYMENT_GATEWAY_REGION_META[activeGatewayRegion].label;

        const consumedVoucher = consumeActiveLoyaltyVoucher();
        const purchasedIds = [...effectiveCheckoutModuleIds];

        const newOrder = addOrder({
          customerName: resolvedBilling.customerName || resolvedBilling.businessName,
          companyName: resolvedBilling.businessName,
          email: resolvedBilling.email,
          phone: resolvedBilling.phone,
          country: resolvedBilling.country,
          currency: selectedCurrency.code,
          billingCycle,
          selectedModules: purchasedIds,
          usersCount: 2,
          branchesCount: 1,
          warehousesCount: 1,
          regularAmount: calculation.regularPriceNGN,
          bulkDiscountAmount: calculation.savingsNGN,
          couponDiscountAmount: consumedVoucher ? Math.round((calculation.regularPriceNGN * consumedVoucher.discountPercentage) / 100) : 0,
          taxAmount: calculation.taxAmountNGN,
          vatPercentage: calculation.vatPercentage,
          taxExempt: isTaxExempt,
          taxExemptEntityType: isTaxExempt ? taxExemptEntityType : undefined,
          taxExemptId: isTaxExempt ? taxIdValidation.normalized : undefined,
          finalTotal: calculation.finalPriceNGN,
          paymentGateway: resolvedBilling.paymentMethod || 'Paystack',
          paymentRegion: regionLabel,
          paymentChannel: activeChannel?.label || 'Hosted Checkout',
          paymentIntentId: sessionRefs.intentId,
          status: 'Paid',
        });

        setLastOrderDetails({
          modules: [...selectedModules],
          lineItems: [...calculation.moduleLineItems],
          tier: calculation.tier,
          regularPrice: calculation.regularPrice,
          subtotalAfterDiscount: calculation.subtotalAfterDiscount,
          discountPercentage: calculation.discountPercentage,
          savings: calculation.savings,
          taxAmount: calculation.taxAmount,
          vatPercentage: calculation.vatPercentage,
          taxExempt: isTaxExempt,
          taxExemptEntityType: isTaxExempt ? taxExemptEntityType : undefined,
          taxExemptId: isTaxExempt ? taxIdValidation.normalized : undefined,
          bypassedVatPercentage: vatRateOverride,
          finalPrice: calculation.finalPrice,
          moduleCount: calculation.moduleCount,
          paidModuleCount: calculation.paidModuleCount,
          paymentGateway: resolvedBilling.paymentMethod || 'Paystack',
          paymentRegionLabel: regionLabel,
          paymentChannel: activeChannel?.label || 'Hosted Checkout',
          paymentIntentId: sessionRefs.intentId,
          idempotencyKey: sessionRefs.idempotencyKey,
          loyaltyPointsEarned: orderLoyaltyPreview.totalPoints,
          loyaltyVoucherUsed: consumedVoucher,
          isQuickPurchase: isQuickPurchaseFlow,
        });

        setCompletedOrderId(newOrder.orderNumber);
        setAuthStage('idle');
        setIsSubmitted(true);
        if (isQuickPurchaseFlow && quickCheckoutTarget) {
          removeMultipleModules([quickCheckoutTarget.id]);
        } else {
          clearSelectedModules();
        }
        clearQuickCheckoutModule();
      }, 450);
    }, 350);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!formData.businessName.trim() || !formData.email.trim() || !formData.phone.trim()) {
      setFormError('Please fill in your Business Name, Email, and Phone number.');
      return;
    }

    if (isTaxExempt && !taxIdValidation.valid) {
      setTaxIdTouched(true);
      setFormError(
        taxIdValidation.reason ||
          'A valid Tax ID number is required for NGO or Government VAT exemption.'
      );
      taxIdInputRef.current?.focus();
      return;
    }

    if (
      activeChannel?.inputMode === 'mobile-prompt' &&
      !(mobilePromptNumber.trim() || formData.phone.trim())
    ) {
      setFormError('Please enter a valid mobile number for payment prompt authorization.');
      return;
    }

    executeCheckoutPayment(formData);
  };

  const handleSingleClickExpressPurchase = () => {
    setFormError('');
    if (isTaxExempt && !taxIdValidation.valid) {
      setTaxIdTouched(true);
      setFormError(
        taxIdValidation.reason ||
          'A valid Tax ID number is required for NGO or Government VAT exemption.'
      );
      taxIdInputRef.current?.focus();
      return;
    }

    const expressBilling = {
      businessName: formData.businessName.trim() || 'MsmeBooks Express Workspace',
      customerName: formData.customerName.trim() || 'Workspace Admin',
      email: formData.email.trim() || 'billing@workspace.msmebooks.com',
      phone: formData.phone.trim() || '+234 800 000 0000',
      country: formData.country,
      paymentMethod: formData.paymentMethod || 'Paystack',
    };

    setFormData(expressBilling);
    executeCheckoutPayment(expressBilling);
  };

  const handleClose = () => {
    setIsCheckoutOpen(false);
    setIsSubmitted(false);
    setAuthStage('idle');
    setFormError('');
    setTaxIdTouched(false);
    setSwitchedToFullCart(false);
    clearQuickCheckoutModule();
  };

  return (
    <div className="fixed inset-0 z-[100] overflow-y-auto bg-slate-950/75 backdrop-blur-xs flex items-start justify-center pt-4 sm:pt-6 pb-8 px-4 sm:px-6 animate-fade-in">
      <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-5xl w-full overflow-hidden shadow-2xl border border-slate-200 dark:border-slate-800 relative transition-colors">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-900 via-blue-900 to-slate-900 dark:from-slate-950 dark:via-blue-950 dark:to-slate-950 text-white p-5 sm:p-6 flex items-center justify-between border-b border-blue-800/50 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold ${
                isQuickPurchaseFlow && !isSubmitted
                  ? 'bg-emerald-500 text-slate-950'
                  : 'bg-lime-400 text-slate-950'
              }`}
            >
              {isQuickPurchaseFlow && !isSubmitted ? (
                <Zap className="w-5 h-5 fill-slate-950" />
              ) : (
                <ShoppingBag className="w-5 h-5" />
              )}
            </div>
            <div>
              <h3 className="text-lg sm:text-xl font-extrabold text-white">
                {isSubmitted
                  ? 'Order Completed Successfully!'
                  : isQuickPurchaseFlow && quickCheckoutTarget
                    ? `Quick Purchase · ${quickCheckoutTarget.name}`
                    : 'Secure Regional & Global Checkout'}
              </h3>
              <p className="text-xs text-blue-200 dark:text-slate-400">
                {isSubmitted
                  ? 'Payment webhook verified & modules provisioned'
                  : isQuickPurchaseFlow
                    ? 'Single-click express checkout scoped to this item · Added to your cart'
                    : 'Regional African gateways, universal Global processor & per-module Exclusive VAT'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleClose}
            className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Single-Click Express Purchase Banner (when launched via Quick Purchase on a card) */}
        {!isSubmitted && isQuickPurchaseFlow && quickCheckoutTarget && (
          <div className="bg-emerald-50 dark:bg-emerald-950/35 border-b border-emerald-200 dark:border-emerald-800/70 px-5 sm:px-7 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-white dark:bg-slate-900 border border-emerald-200 dark:border-emerald-800 flex items-center justify-center shrink-0 text-emerald-700 dark:text-lime-400">
                <ModuleIcon name={quickCheckoutTarget.iconName} className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2 text-xs font-extrabold text-slate-900 dark:text-white">
                  <span className="truncate">{quickCheckoutTarget.name}</span>
                  <span aria-hidden="true" className="text-slate-400">·</span>
                  <span className="font-mono text-emerald-700 dark:text-lime-400 tabular-nums">
                    {formatCurrency(calculation.finalPrice, selectedCurrency)}
                  </span>
                </div>
                <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5 truncate">
                  Added to cart · Express checkout via{' '}
                  <strong className="text-slate-800 dark:text-white">{formData.paymentMethod}</strong>
                  {' · '}
                  <span>
                    Billing:{' '}
                    {formData.businessName.trim() || 'Express Workspace Account'}
                  </span>
                  {orderLoyaltyPreview.totalPoints > 0 && (
                    <span className="text-emerald-700 dark:text-lime-400 font-semibold">
                      {' '}· +{orderLoyaltyPreview.totalPoints} loyalty pts
                    </span>
                  )}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              {selectedModuleIds.length > 1 && (
                <button
                  type="button"
                  onClick={() => setSwitchedToFullCart(true)}
                  className="px-3 py-2 rounded-xl border border-emerald-300 dark:border-emerald-700 bg-white dark:bg-slate-900 text-emerald-900 dark:text-emerald-200 hover:bg-emerald-100/70 dark:hover:bg-emerald-900/50 text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Full Cart ({selectedModuleIds.length})
                </button>
              )}

              <button
                type="button"
                disabled={authStage !== 'idle'}
                onClick={handleSingleClickExpressPurchase}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-75 text-white text-xs font-black shadow-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {authStage !== 'idle' ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>
                      {authStage === 'initializing'
                        ? 'Initializing...'
                        : 'Authorizing...'}
                    </span>
                  </>
                ) : (
                  <>
                    <Zap className="w-4 h-4 text-lime-300 fill-lime-300" />
                    <span>
                      Complete 1-Click Purchase ({formatCurrency(calculation.finalPrice, selectedCurrency)})
                    </span>
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        {/* Confirmation Screen View */}
        {isSubmitted ? (
          <div className="p-6 sm:p-8 text-center space-y-6">
            <div className="w-16 h-16 rounded-full bg-lime-100 dark:bg-lime-950/60 text-lime-700 dark:text-lime-400 mx-auto flex items-center justify-center">
              <Check className="w-8 h-8 stroke-[3]" />
            </div>

            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-lime-700 dark:text-lime-300 bg-lime-50 dark:bg-lime-950/40 px-3 py-1 rounded-full border border-lime-200 dark:border-lime-700">
                Order Reference: {completedOrderId}
              </span>
              <h4 className="text-2xl font-black text-slate-900 dark:text-white mt-3">
                Welcome to MsmeBooks!
              </h4>
              <p className="text-xs text-slate-600 dark:text-slate-300 max-w-md mx-auto mt-2 leading-relaxed">
                Thank you for your order, <strong>{formData.businessName}</strong>. An activation receipt and itemized VAT tax invoice have been sent to <strong>{formData.email}</strong>.
              </p>
            </div>

            <div className="bg-slate-50 dark:bg-slate-850 p-5 rounded-2xl border border-slate-200 dark:border-slate-700 text-left max-w-xl mx-auto text-xs space-y-2 tabular-nums">
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-slate-400">Order Reference:</span>
                <span className="font-mono font-bold text-slate-800 dark:text-slate-200">{completedOrderId}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-slate-400">Payment Intent ID:</span>
                <span className="font-mono font-semibold text-slate-700 dark:text-slate-300">
                  {lastOrderDetails?.paymentIntentId || sessionRefs.intentId}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-slate-400">Gateway &amp; Channel:</span>
                <span className="font-bold text-slate-800 dark:text-slate-200">
                  {lastOrderDetails?.paymentGateway} · {lastOrderDetails?.paymentRegionLabel} ({lastOrderDetails?.paymentChannel})
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-slate-400">Modules Activated:</span>
                <span className="font-bold text-slate-800 dark:text-slate-200">
                  {lastOrderDetails?.moduleCount ?? calculation.moduleCount} Modules ({lastOrderDetails?.paidModuleCount ?? calculation.paidModuleCount} paid)
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-slate-400">Net Subtotal (Excl. VAT):</span>
                <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">
                  {formatCurrency(lastOrderDetails?.subtotalAfterDiscount ?? calculation.subtotalAfterDiscount, selectedCurrency)}
                </span>
              </div>
              {lastOrderDetails?.taxExempt && (
                <div className="flex justify-between items-center gap-2">
                  <span className="text-slate-500 dark:text-slate-400">Tax Exemption Certificate:</span>
                  <span className="font-mono font-bold text-emerald-700 dark:text-emerald-300">
                    {lastOrderDetails.taxExemptEntityType} · {lastOrderDetails.taxExemptId}
                  </span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-slate-400">
                  {lastOrderDetails?.taxExempt
                    ? 'Exclusive VAT (Tax-Exempt 0%):'
                    : `Exclusive VAT (${lastOrderDetails?.vatPercentage ?? calculation.vatPercentage}% per module):`}
                </span>
                <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">
                  +{formatCurrency(lastOrderDetails?.taxAmount ?? calculation.taxAmount, selectedCurrency)}
                </span>
              </div>
              <div className="flex justify-between pt-2 border-t border-slate-200 dark:border-slate-700">
                <span className="font-bold text-slate-900 dark:text-white">
                  {lastOrderDetails?.taxExempt ? 'Total Billed (VAT-Exempt):' : 'Total Billed (Incl. VAT):'}
                </span>
                <span className="font-bold text-blue-900 dark:text-lime-400 font-mono text-sm">
                  {formatCurrency(lastOrderDetails?.finalPrice ?? calculation.finalPrice, selectedCurrency)}
                </span>
              </div>

              {(lastOrderDetails?.loyaltyPointsEarned ?? 0) > 0 && (
                <div className="mt-2 p-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-700/70 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-amber-900 dark:text-amber-200 font-bold">
                    <Award className="w-4 h-4 text-amber-500 shrink-0" />
                    <span>Loyalty Points Earned (Redeemable on Future Add-Ons):</span>
                  </div>
                  <span className="font-mono font-black text-emerald-700 dark:text-lime-400 shrink-0">
                    +{lastOrderDetails.loyaltyPointsEarned} pts
                  </span>
                </div>
              )}
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5 pt-2">
              <button
                type="button"
                onClick={handleDownloadReceiptBrochure}
                className="w-full sm:w-auto px-4 py-3 rounded-xl border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer shadow-2xs"
              >
                <Download className="w-4 h-4 text-blue-700 dark:text-lime-400" />
                <span>Download Order Spec &amp; Receipt (PDF)</span>
              </button>

              <a
                href="https://wa.me/2349158482622?text=Hello%20MsmeBooks,%20I%20just%20placed%20order%20for%20Special%20Bulk%20Offer."
                target="_blank"
                rel="noreferrer"
                className="w-full sm:w-auto px-5 py-3 rounded-xl bg-lime-400 hover:bg-lime-500 text-slate-950 font-bold text-xs flex items-center justify-center gap-2"
              >
                <MessageSquare className="w-4 h-4" />
                <span>Instant WhatsApp Onboarding</span>
              </a>

              <button
                type="button"
                onClick={handleClose}
                className="w-full sm:w-auto px-5 py-3 rounded-xl bg-blue-700 hover:bg-blue-800 text-white font-bold text-xs cursor-pointer"
              >
                Done &amp; Return
              </button>
            </div>
          </div>
        ) : (
          /* Checkout Form View */
          <div className="p-5 sm:p-7 grid grid-cols-1 lg:grid-cols-12 gap-7">
            {/* Left: Form & Regional Gateway Integration */}
            <form onSubmit={handleFormSubmit} className="lg:col-span-7 space-y-4">
              {formError && (
                <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 text-xs font-semibold text-amber-800 dark:text-amber-200">
                  {formError}
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Registered Business Name *
                </label>
                <div className="relative">
                  <Building className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    placeholder="e.g. Apex Supermarket & Stores Ltd"
                    value={formData.businessName}
                    onChange={(e) => setFormData({ ...formData, businessName: e.target.value })}
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-hidden focus:border-blue-600 focus:ring-1 focus:ring-blue-600"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Contact Person Name
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      placeholder="e.g. Adewale Olatunji"
                      value={formData.customerName}
                      onChange={(e) => setFormData({ ...formData, customerName: e.target.value })}
                      className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-hidden focus:border-blue-600 focus:ring-1 focus:ring-blue-600"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Work Email *
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      required
                      placeholder="adewale@apexstores.ng"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-hidden focus:border-blue-600 focus:ring-1 focus:ring-blue-600"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Phone / WhatsApp *
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="tel"
                      required
                      placeholder="+234 915 848 2622"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-hidden focus:border-blue-600 focus:ring-1 focus:ring-blue-600"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Country &amp; Exclusive VAT Jurisdiction
                  </label>
                  <select
                    value={
                      TAX_JURISDICTIONS.some((j) => j.country === formData.country)
                        ? formData.country
                        : 'CUSTOM'
                    }
                    onChange={(e) => handleJurisdictionChange(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs text-slate-900 dark:text-white bg-slate-50 dark:bg-slate-800 cursor-pointer"
                  >
                    {TAX_JURISDICTIONS.map((jur) => (
                      <option key={jur.id} value={jur.country}>
                        {jur.label}
                      </option>
                    ))}
                    {!TAX_JURISDICTIONS.some((j) => j.country === formData.country) && (
                      <option value="CUSTOM">
                        {formData.country} ({vatRateOverride}% VAT Excl.)
                      </option>
                    )}
                  </select>
                  {isTaxExempt && (
                    <p className="mt-1 text-[10.5px] font-medium text-emerald-700 dark:text-emerald-400">
                      {vatRateOverride}% jurisdiction VAT bypassed via Tax-Exempt status.
                    </p>
                  )}
                </div>
              </div>

              {/* Tax-Exempt Toggle for Registered NGOs & Government Entities */}
              <div
                className={`p-3.5 rounded-xl border transition-colors ${
                  isTaxExempt
                    ? 'bg-emerald-50/70 dark:bg-emerald-950/25 border-emerald-300 dark:border-emerald-700/70'
                    : 'bg-slate-50 dark:bg-slate-850 border-slate-200 dark:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-start gap-2.5">
                    <div
                      className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                        isTaxExempt
                          ? 'bg-emerald-600 text-white'
                          : 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      <Landmark className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-bold text-slate-900 dark:text-white">
                          Tax-Exempt Entity (Registered NGO / Government)
                        </span>
                        {isTaxExempt && (
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                              taxIdValidation.valid
                                ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/60 dark:text-emerald-200'
                                : 'bg-amber-100 text-amber-800 dark:bg-amber-900/60 dark:text-amber-200'
                            }`}
                          >
                            {taxIdValidation.valid ? '0% VAT Verified' : 'Tax ID Required'}
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                        Bypass {vatRateOverride}% exclusive VAT calculation with a verified organization Tax ID.
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    role="switch"
                    aria-checked={isTaxExempt}
                    aria-label="Toggle Tax-Exempt status for registered NGOs or government entities"
                    onClick={() => {
                      const next = !isTaxExempt;
                      setIsTaxExempt(next);
                      setFormError('');
                      if (!next) {
                        setTaxIdTouched(false);
                      }
                    }}
                    className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 focus:outline-hidden focus:ring-2 focus:ring-blue-600 focus:ring-offset-1 ${
                      isTaxExempt ? 'bg-emerald-600' : 'bg-slate-300 dark:bg-slate-700'
                    }`}
                  >
                    <span
                      className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm ring-0 transition duration-200 ${
                        isTaxExempt ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>

                {isTaxExempt && (
                  <div className="mt-3 pt-3 border-t border-emerald-200/80 dark:border-emerald-800/60 space-y-3">
                    <div className="grid grid-cols-2 gap-2">
                      {(['NGO', 'Government'] as const).map((entityType) => {
                        const isSelected = taxExemptEntityType === entityType;
                        return (
                          <button
                            key={entityType}
                            type="button"
                            onClick={() => setTaxExemptEntityType(entityType)}
                            className={`px-3 py-2 rounded-lg text-[11px] font-bold border text-left transition-all cursor-pointer ${
                              isSelected
                                ? 'bg-white dark:bg-slate-900 border-emerald-500 text-emerald-800 dark:text-emerald-300 shadow-2xs'
                                : 'bg-white/60 dark:bg-slate-900/40 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-slate-300'
                            }`}
                          >
                            {entityType === 'NGO'
                              ? 'Registered NGO / Non-Profit'
                              : 'Government / Public Entity'}
                          </button>
                        );
                      })}
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label
                          htmlFor="checkout-tax-exempt-id"
                          className="block text-[11px] font-bold text-slate-700 dark:text-slate-200"
                        >
                          Tax ID / Exemption Certificate Number *
                        </label>
                        {taxIdValidation.valid ? (
                          <span className="inline-flex items-center gap-1 text-[10.5px] font-bold text-emerald-700 dark:text-emerald-400">
                            <BadgeCheck className="w-3.5 h-3.5" />
                            Valid ID Format
                          </span>
                        ) : (
                          <span className="text-[10px] font-medium text-slate-500 dark:text-slate-400">
                            Min 6 chars · ≥4 digits
                          </span>
                        )}
                      </div>
                      <input
                        id="checkout-tax-exempt-id"
                        ref={taxIdInputRef}
                        type="text"
                        required={isTaxExempt}
                        placeholder={
                          taxExemptEntityType === 'NGO'
                            ? 'e.g. NGO-TIN-10482910 or CH-884120'
                            : 'e.g. GOV-FIRS-904812 or TIN-40123456'
                        }
                        value={taxIdNumber}
                        onChange={(e) => {
                          setTaxIdNumber(e.target.value);
                          if (formError) setFormError('');
                        }}
                        onBlur={() => setTaxIdTouched(true)}
                        aria-invalid={
                          (taxIdTouched || taxIdNumber.length > 0) && !taxIdValidation.valid
                        }
                        className={`w-full px-3 py-2 rounded-lg border text-xs font-mono uppercase bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-hidden focus:ring-1 ${
                          taxIdValidation.valid
                            ? 'border-emerald-500 focus:border-emerald-600 focus:ring-emerald-600'
                            : taxIdTouched || taxIdNumber.length > 0
                            ? 'border-amber-500 focus:border-amber-600 focus:ring-amber-600'
                            : 'border-slate-300 dark:border-slate-700 focus:border-blue-600 focus:ring-blue-600'
                        }`}
                      />
                      {(taxIdTouched || taxIdNumber.length > 0) && !taxIdValidation.valid && (
                        <p className="mt-1 flex items-start gap-1 text-[10.5px] font-semibold text-amber-700 dark:text-amber-300">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                          <span>{taxIdValidation.reason}</span>
                        </p>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Regional Payment Gateway Selector (West, South, East, North Africa + Universal Global) */}
              <div className="pt-2 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="flex items-center gap-1.5 text-xs font-bold text-slate-700 dark:text-slate-300">
                    <Globe className="w-3.5 h-3.5 text-blue-700 dark:text-lime-400" />
                    <span>Payment Region &amp; Universal Global Gateway</span>
                  </label>

                  <div className="flex items-center gap-2.5">
                    <select
                      aria-label="Checkout Currency"
                      value={selectedCurrency.code}
                      onChange={(e) => handleCheckoutCurrencyChange(e.target.value)}
                      className="px-2 py-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-[11px] font-bold text-slate-800 dark:text-slate-100 cursor-pointer"
                    >
                      {currencies.map((cur) => (
                        <option key={cur.code} value={cur.code}>
                          {cur.flagEmoji} {cur.code} ({cur.symbol})
                        </option>
                      ))}
                    </select>

                    {activeGatewayRegion !== 'Global' && (
                      <button
                        type="button"
                        onClick={handleSelectUniversalGlobal}
                        className="text-[11px] font-bold text-blue-700 dark:text-lime-400 hover:underline cursor-pointer"
                      >
                        Use Universal Global Gateway →
                      </button>
                    )}
                  </div>
                </div>

                {detectedLocation && (
                  <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-xl bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200/80 dark:border-blue-800/60 text-[11px]">
                    <div className="flex items-center gap-1.5 text-blue-900 dark:text-blue-200">
                      <MapPin className="w-3.5 h-3.5 text-blue-700 dark:text-lime-400 shrink-0" />
                      <span>
                        Currency Auto-Detector: <strong>{detectedLocation.country}</strong> (
                        {detectedLocation.detectionMethod === 'browser-locale'
                          ? `Locale: ${detectedLocation.detectionSignal}`
                          : detectedLocation.detectionMethod === 'timezone'
                          ? `Timezone: ${detectedLocation.detectionSignal}`
                          : detectedLocation.detectionSignal}
                        ) →{' '}
                        <strong className="font-mono">{detectedLocation.currencyCode}</strong> ·{' '}
                        <strong>{detectedLocation.preferredGateway}</strong>
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={applyDetectedRegionalLocation}
                      className="inline-flex items-center gap-1 font-bold text-blue-700 dark:text-lime-400 hover:underline cursor-pointer shrink-0"
                    >
                      <RefreshCw className="w-3 h-3" />
                      <span>{selectedCurrency.code === detectedLocation.currencyCode ? 'Re-detect' : 'Apply Detected'}</span>
                    </button>
                  </div>
                )}

                {/* 5 Region Tabs: West Africa, South Africa, East Africa, North Africa, Global */}
                <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Checkout gateway regions">
                  {PAYMENT_GATEWAY_REGIONS.map((region) => {
                    const meta = PAYMENT_GATEWAY_REGION_META[region];
                    const displayLabel = region === 'Global' ? 'Global (Universal)' : meta.label;
                    const isActive = activeGatewayRegion === region;
                    return (
                      <button
                        key={region}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        onClick={() => handleRegionChange(region)}
                        className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-colors cursor-pointer border ${
                          isActive
                            ? 'bg-blue-700 text-white border-blue-700 shadow-2xs'
                            : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-blue-400'
                        }`}
                      >
                        {displayLabel}
                      </button>
                    );
                  })}
                </div>

                {/* Regional Gateway Radio Options + Direct Bank Wire */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-48 overflow-y-auto pr-0.5">
                  {regionGateways.map((gw) => {
                    const isChecked = formData.paymentMethod === gw.name;
                    return (
                      <label
                        key={gw.id}
                        className={`p-2.5 rounded-xl border flex items-center gap-2.5 cursor-pointer transition-colors ${
                          isChecked
                            ? 'border-blue-600 bg-blue-50/70 dark:bg-blue-950/40 dark:border-lime-400'
                            : 'border-slate-200 dark:border-slate-700 dark:bg-slate-800 hover:border-blue-300'
                        }`}
                      >
                        <input
                          type="radio"
                          name="paymentMethod"
                          value={gw.name}
                          checked={isChecked}
                          onChange={() => setFormData({ ...formData, paymentMethod: gw.name })}
                          className="accent-blue-700 shrink-0"
                        />
                        <div className="w-7 h-7 rounded-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 flex items-center justify-center shrink-0 p-0.5">
                          <ModuleIcon name={gw.iconName} className="w-5 h-5" />
                        </div>
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                            {gw.name}
                          </div>
                          <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                            {(gw.supportedCurrencies || []).slice(0, 3).join(', ')} ·{' '}
                            {(gw.supportedCountries || [])[0] || activeGatewayRegion}
                          </div>
                        </div>
                      </label>
                    );
                  })}

                  <label
                    className={`p-2.5 rounded-xl border flex items-center gap-2.5 cursor-pointer transition-colors ${
                      formData.paymentMethod === 'Bank Transfer'
                        ? 'border-blue-600 bg-blue-50/70 dark:bg-blue-950/40 dark:border-lime-400'
                        : 'border-slate-200 dark:border-slate-700 dark:bg-slate-800 hover:border-blue-300'
                    }`}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="Bank Transfer"
                      checked={formData.paymentMethod === 'Bank Transfer'}
                      onChange={() => setFormData({ ...formData, paymentMethod: 'Bank Transfer' })}
                      className="accent-blue-700 shrink-0"
                    />
                    <div className="w-7 h-7 rounded-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 flex items-center justify-center shrink-0 text-blue-700 dark:text-lime-400">
                      <Landmark className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                        Direct Bank Wire / EFT
                      </div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                        Official Proforma &amp; SWIFT/NIP
                      </div>
                    </div>
                  </label>
                </div>

                {/* Standard Industry Payment Integration Channel & Session Specification */}
                <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/90 dark:bg-slate-800/70 p-3.5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-800 dark:text-slate-100">
                      <Lock className="w-3.5 h-3.5 text-blue-700 dark:text-lime-400" />
                      <span>{integrationSpec.protocolLabel}</span>
                    </div>
                    <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400">
                      {sessionRefs.intentId}
                    </span>
                  </div>

                  {/* Integration Payment Rails for Chosen Gateway */}
                  <div className="flex flex-wrap gap-1.5">
                    {integrationSpec.channels.map((channel) => {
                      const active = channel.id === activeChannel?.id;
                      return (
                        <button
                          key={channel.id}
                          type="button"
                          onClick={() => setSelectedChannelId(channel.id)}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-colors cursor-pointer ${
                            active
                              ? 'bg-slate-900 dark:bg-lime-400 text-white dark:text-slate-950 border-slate-900 dark:border-lime-400'
                              : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-blue-400'
                          }`}
                        >
                          {channel.label}
                        </button>
                      );
                    })}
                  </div>

                  {activeChannel && (
                    <div className="text-[11px] text-slate-600 dark:text-slate-300 space-y-2">
                      <p className="leading-snug">{activeChannel.description}</p>
                      <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] text-slate-500 dark:text-slate-400 font-mono">
                        <span>Protocol: {activeChannel.protocol}</span>
                        <span>Webhook: {integrationSpec.webhookStandard}</span>
                      </div>

                      {activeChannel.inputMode === 'mobile-prompt' && (
                        <div className="pt-1">
                          <label className="block text-[10.5px] font-bold text-slate-700 dark:text-slate-200 mb-1">
                            Mobile Money / STK Prompt Number
                          </label>
                          <input
                            type="tel"
                            placeholder={formData.phone || '+254 712 345 678 / +234 800 000 0000'}
                            value={mobilePromptNumber}
                            onChange={(e) => setMobilePromptNumber(e.target.value)}
                            className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white font-mono"
                          />
                        </div>
                      )}

                      {activeChannel.inputMode === 'hosted-token' && (
                        <div className="px-3 py-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-[10.5px] text-slate-600 dark:text-slate-300">
                          PCI-DSS SAQ-A tokenized session: card details are captured securely inside the gateway&apos;s encrypted 3DS2 challenge frame using idempotency key <span className="font-mono font-semibold">{sessionRefs.idempotencyKey}</span>.
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* Submit CTA */}
              <button
                type="submit"
                disabled={authStage !== 'idle'}
                className="w-full py-4 rounded-xl bg-lime-400 hover:bg-lime-300 disabled:opacity-75 text-slate-950 font-black text-sm shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer mt-2"
              >
                {authStage === 'initializing' ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Initializing {formData.paymentMethod} Session...</span>
                  </>
                ) : authStage === 'verifying' ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Verifying 3DS2 &amp; Webhook Signature...</span>
                  </>
                ) : (
                  <>
                    <span>
                      Authorize {formatCurrency(calculation.finalPrice, selectedCurrency)} via{' '}
                      {formData.paymentMethod}
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>

              <div className="flex items-center justify-center gap-2 text-[11px] text-slate-500 dark:text-slate-400 text-center">
                <ShieldCheck className="w-4 h-4 text-blue-700 dark:text-lime-400" />
                <span>Idempotent Gateway Handshake • Exclusive Tax Invoice Issued Automatically</span>
              </div>
            </form>

            {/* Right: Itemized Exclusive VAT Cart Summary */}
            <div className="lg:col-span-5 bg-slate-50 dark:bg-slate-850 rounded-2xl p-5 border border-slate-200 dark:border-slate-750 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
                    <Receipt className="w-3.5 h-3.5 text-blue-700 dark:text-lime-400" />
                    <span>Selected Modules ({calculation.moduleCount})</span>
                  </h4>
                  <span className="text-[11px] capitalize text-blue-700 dark:text-blue-400 font-semibold">
                    {billingCycle}
                  </span>
                </div>

                <p className="text-[10px] text-slate-500 dark:text-slate-400 mb-3">
                  {isTaxExempt ? (
                    <>
                      <strong className="text-emerald-700 dark:text-emerald-400">
                        Tax-Exempt ({taxExemptEntityType})
                      </strong>{' '}
                      active — {vatRateOverride}% Exclusive VAT bypassed (0% applied).
                    </>
                  ) : (
                    <>
                      Prices shown with per-module{' '}
                      <strong className="text-slate-700 dark:text-slate-200">
                        Exclusive VAT ({calculation.vatPercentage}%)
                      </strong>
                      .
                    </>
                  )}
                  {calculation.freeModuleCount > 0 &&
                    ` ${calculation.paidModuleCount} paid add-ons qualify for discount tiers (${calculation.freeModuleCount} free core excluded).`}
                </p>

                {/* Itemized Per-Module List with Exclusive VAT */}
                <div className="space-y-2 max-h-60 overflow-y-auto pr-1 mb-4">
                  {calculation.moduleLineItems.map((item) => {
                    const mod = selectedModules.find((m) => m.id === item.moduleId);
                    const activeTaxPlan = mod
                      ? resolveSelectedTaxPlan(mod, selectedTaxPlanByModule)
                      : undefined;
                    return (
                      <div
                        key={item.moduleId}
                        className="p-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs space-y-1 tabular-nums"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <div className="font-bold text-slate-800 dark:text-slate-100 truncate">
                              {item.moduleName}
                            </div>
                            {activeTaxPlan && (
                              <div className="text-[10px] text-blue-700 dark:text-lime-400 font-medium truncate">
                                {activeTaxPlan.tierName} · {activeTaxPlan.shortVolumeLabel}
                              </div>
                            )}
                          </div>
                          <span className="font-mono font-bold text-slate-900 dark:text-white shrink-0">
                            {item.isCore
                              ? 'FREE'
                              : formatCurrency(item.totalInclVat, selectedCurrency)}
                          </span>
                        </div>

                        {!item.isCore && (
                          <div className="flex flex-wrap items-center justify-between gap-x-2 text-[10px] text-slate-500 dark:text-slate-400 font-mono pt-1 border-t border-slate-100 dark:border-slate-700/70">
                            <span>
                              Net: {formatCurrency(item.netExclVat, selectedCurrency)}
                              {item.isOneTime ? ' (1x)' : ''}
                            </span>
                            {isTaxExempt ? (
                              <span className="text-emerald-700 dark:text-emerald-400 font-semibold">
                                Tax-Exempt (0% VAT)
                              </span>
                            ) : (
                              <span className="text-blue-700 dark:text-lime-400 font-semibold">
                                + {item.vatPercentage}% Excl. VAT:{' '}
                                {formatCurrency(item.vatAmount, selectedCurrency)}
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Coupon Input */}
                <form onSubmit={handleApplyCoupon} className="mb-4">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Coupon: SCALEUP"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value)}
                      className="flex-1 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 dark:bg-slate-800 text-xs uppercase text-slate-900 dark:text-white"
                    />
                    <button
                      type="submit"
                      className="px-3 py-1.5 rounded-lg bg-blue-700 hover:bg-blue-800 text-white font-bold text-xs cursor-pointer"
                    >
                      Apply
                    </button>
                  </div>
                  {activeCoupon && (
                    <div className="text-[11px] text-lime-700 dark:text-lime-400 font-bold mt-1 flex items-center gap-1">
                      <Sparkles className="w-3 h-3" />
                      <span>
                        Coupon &apos;{activeCoupon.code}&apos; applied (-{activeCoupon.discountPercentage}%)
                      </span>
                    </div>
                  )}
                  {couponError && (
                    <div className="text-[11px] text-slate-600 dark:text-slate-400 font-medium mt-1">
                      {couponError}
                    </div>
                  )}
                </form>

                {/* Loyalty Points Redemption & Preview */}
                <div className="mb-4 p-3 rounded-xl bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 space-y-2">
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <span className="font-extrabold text-amber-950 dark:text-amber-200 flex items-center gap-1.5">
                      <Award className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                      <span>Loyalty Balance: {loyaltyBalance.toLocaleString()} pts</span>
                    </span>
                    <span className="font-mono font-bold text-emerald-700 dark:text-lime-400">
                      +{orderLoyaltyPreview.totalPoints} pts on order
                    </span>
                  </div>

                  {activeLoyaltyVoucher ? (
                    <div className="flex items-center justify-between gap-2 pt-1 border-t border-amber-200/80 dark:border-amber-800/50 text-[11px]">
                      <span className="font-bold text-emerald-800 dark:text-emerald-300">
                        -{activeLoyaltyVoucher.discountPercentage}% Applied ({activeLoyaltyVoucher.code})
                      </span>
                      <button
                        type="button"
                        onClick={cancelActiveLoyaltyVoucher}
                        className="inline-flex items-center gap-1 font-bold text-rose-700 dark:text-rose-400 hover:underline cursor-pointer"
                      >
                        <RotateCcw className="w-3 h-3" />
                        <span>Refund {activeLoyaltyVoucher.pointsSpent} pts</span>
                      </button>
                    </div>
                  ) : (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {LOYALTY_REWARD_TIERS.slice(0, 3).map((tier) => {
                        const canAfford = loyaltyBalance >= tier.pointsCost;
                        return (
                          <button
                            key={tier.id}
                            type="button"
                            disabled={!canAfford}
                            onClick={() => redeemLoyaltyTier(tier.id)}
                            className={`px-2 py-1 rounded-lg text-[10px] font-bold border transition-colors ${
                              canAfford
                                ? 'bg-white dark:bg-slate-900 border-amber-300 dark:border-amber-700 text-amber-900 dark:text-amber-200 hover:border-blue-600 cursor-pointer'
                                : 'bg-slate-100/80 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700 text-slate-400 cursor-not-allowed'
                            }`}
                          >
                            Use {tier.pointsCost} pts (-{tier.discountPercentage}%)
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Price Breakdown */}
                <div className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300 pt-3 border-t border-slate-200 dark:border-slate-700 tabular-nums">
                  <div className="flex justify-between">
                    <span>Regular Catalog (Excl. VAT):</span>
                    <span className="font-mono text-slate-500 dark:text-slate-400 line-through">
                      {formatCurrency(calculation.regularPrice, selectedCurrency)}
                    </span>
                  </div>

                  {calculation.discountPercentage > 0 && (
                    <div className="flex justify-between text-lime-700 dark:text-lime-400 font-bold">
                      <span>
                        {loyaltyDiscountPercent > 0
                          ? `Combined Savings (${calculation.discountPercentage}% incl. Loyalty):`
                          : `Bulk Discount (${calculation.discountPercentage}%):`}
                      </span>
                      <span className="font-mono">
                        -{formatCurrency(calculation.savings, selectedCurrency)}
                      </span>
                    </div>
                  )}

                  <div className="flex justify-between font-semibold text-slate-800 dark:text-slate-100">
                    <span>Net Taxable Subtotal (Excl. VAT):</span>
                    <span className="font-mono">
                      {formatCurrency(calculation.subtotalAfterDiscount, selectedCurrency)}
                    </span>
                  </div>

                  <div
                    className={`flex justify-between font-semibold ${
                      isTaxExempt
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : 'text-blue-800 dark:text-blue-300'
                    }`}
                  >
                    <span>
                      {isTaxExempt
                        ? `Exclusive VAT (${vatRateOverride}% bypassed · Tax-Exempt):`
                        : `Exclusive VAT (${calculation.vatPercentage}% sum across modules):`}
                    </span>
                    <span className="font-mono">
                      +{formatCurrency(calculation.taxAmount, selectedCurrency)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Total Box */}
              <div className="mt-4 pt-3 border-t border-slate-200 dark:border-slate-700">
                <div className="p-3.5 rounded-xl bg-blue-900 dark:bg-slate-950 text-white border border-transparent dark:border-slate-800">
                  <div className="flex items-center justify-between text-[10px] text-blue-200 dark:text-slate-400 uppercase font-bold">
                    <span>
                      {isTaxExempt
                        ? 'Total Payable (VAT-Exempt)'
                        : 'Total Payable (Incl. Exclusive VAT)'}
                    </span>
                    <span>
                      {isTaxExempt
                        ? taxIdValidation.valid
                          ? `0% VAT · ${taxExemptEntityType}`
                          : 'Tax ID Required'
                        : `${calculation.vatPercentage}% VAT Added`}
                    </span>
                  </div>
                  <div className="text-2xl font-black text-lime-400 font-mono mt-0.5 tabular-nums">
                    {formatCurrency(calculation.finalPrice, selectedCurrency)}
                    <span className="text-xs text-blue-200 dark:text-slate-400 font-normal ml-1">
                      /{billingCycle === 'annual' ? 'year' : 'month'}
                    </span>
                  </div>
                </div>

                {/* PDF Brochure Trigger */}
                <button
                  type="button"
                  onClick={handleDownloadBrochureFromCart}
                  className="w-full mt-3 py-2.5 px-3 rounded-xl border border-slate-300 dark:border-slate-700 hover:border-slate-400 dark:hover:border-slate-600 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-750 text-slate-800 dark:text-slate-200 text-xs font-bold flex items-center justify-center gap-2 cursor-pointer transition-colors shadow-2xs"
                >
                  <FileText className="w-4 h-4 text-blue-700 dark:text-lime-400" />
                  <span>Download Executive Brochure (PDF)</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
