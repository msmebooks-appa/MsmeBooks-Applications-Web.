import React, { useState, useEffect } from 'react';
import {
  X,
  Trash2,
  ShoppingCart,
  ArrowRight,
  Tag,
  ShieldCheck,
  Check,
  CheckCircle2,
  Layers,
  PackagePlus,
  Wrench,
  Minus,
  Plus,
  Building2,
  Send,
  Clock,
  BadgePercent,
  Puzzle,
} from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  CartItem,
  CurrencyCode,
  LanguageCode,
  BundleSummaryInfo,
  BulkLicenseInquiry,
  TemplateItem,
} from '../types/marketplace';
import { formatCurrency, calculateTax } from '../utils/currency';
import { calculateBundlePricing } from '../utils/bundle';
import { getRecommendedCartAddons } from '../utils/cartAddons';
import { TEMPLATES_DATA } from '../data/mockData';
import { getTranslations } from '../i18n/translations';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  onRemoveItem: (templateId: string) => void;
  onUpdateLicense: (templateId: string, license: 'single' | 'agency' | 'lifetime') => void;
  onUpdateQuantity?: (templateId: string, quantity: number) => void;
  onSubmitBulkInquiry?: (templateId: string, inquiry: BulkLicenseInquiry) => void;
  onToggleImplementation?: (templateId: string) => void;
  selectedCurrency: CurrencyCode;
  language?: LanguageCode;
  catalogTemplates?: TemplateItem[];
  onAddAddon?: (template: TemplateItem) => void;
  onPreviewAddon?: (template: TemplateItem) => void;
  onOpenBundleBuilder?: () => void;
  onProceedToCheckout: (
    appliedDiscount: number,
    discountCode: string,
    selectedItemsForCheckout?: CartItem[],
    bundleInfo?: BundleSummaryInfo
  ) => void;
}

const getEstimatedVolumeDiscount = (units: number): number => {
  if (units >= 25) return 30;
  if (units >= 10) return 22;
  if (units >= 5) return 15;
  return 0;
};

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  onClose,
  items,
  onRemoveItem,
  onUpdateLicense,
  onUpdateQuantity,
  onSubmitBulkInquiry,
  onToggleImplementation,
  selectedCurrency,
  language = 'en',
  catalogTemplates = TEMPLATES_DATA,
  onAddAddon,
  onPreviewAddon,
  onOpenBundleBuilder,
  onProceedToCheckout,
}) => {
  const [promoCode, setPromoCode] = useState<string>('');
  const [appliedDiscountPercent, setAppliedDiscountPercent] = useState<number>(0);
  const [discountError, setDiscountError] = useState<string>('');
  const [discountSuccess, setDiscountSuccess] = useState<string>('');
  const [bundleSelectedIds, setBundleSelectedIds] = useState<string[]>(() =>
    items.map((i) => i.template.id)
  );

  // Bulk Licensing inline inquiry state
  const [activeBulkFormId, setActiveBulkFormId] = useState<string | null>(null);
  const [bulkOrgName, setBulkOrgName] = useState<string>('MsmeBooks Enterprise Stores');
  const [bulkEmail, setBulkEmail] = useState<string>('procurement@msmebooks.africa');
  const [bulkNotes, setBulkNotes] = useState<string>('');
  const [bulkFormError, setBulkFormError] = useState<string>('');
  const [localInquiries, setLocalInquiries] = useState<Record<string, BulkLicenseInquiry>>({});

  const t = getTranslations(language);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    setBundleSelectedIds((prev) => {
      const currentIds = items.map((i) => i.template.id);
      const retained = prev.filter((id) => currentIds.includes(id));
      const newlyAdded = currentIds.filter((id) => !prev.includes(id));
      return [...retained, ...newlyAdded];
    });
  }, [items]);

  const toggleBundleSelection = (templateId: string) => {
    setBundleSelectedIds((prev) =>
      prev.includes(templateId)
        ? prev.filter((id) => id !== templateId)
        : [...prev, templateId]
    );
  };

  const handleApplyPromo = () => {
    setDiscountError('');
    setDiscountSuccess('');
    const code = promoCode.trim().toUpperCase();

    if (code === 'MSMEPROMO20') {
      setAppliedDiscountPercent(20);
      setDiscountSuccess('20% MsmeBooks Ecosystem discount applied!');
    } else if (code === 'AFRICABIZ') {
      setAppliedDiscountPercent(15);
      setDiscountSuccess('15% African SME Expansion discount applied!');
    } else {
      setDiscountError('Invalid promo code. Try "MSMEPROMO20" for 20% off.');
    }
  };

  const handleOpenBulkForm = (item: CartItem) => {
    const existing = item.bulkInquiry || localInquiries[item.template.id];
    setActiveBulkFormId(item.template.id);
    setBulkFormError('');
    if (existing) {
      setBulkOrgName(existing.organizationName);
      setBulkEmail(existing.contactEmail);
      setBulkNotes(existing.notes || '');
    } else {
      setBulkNotes(
        `Requesting volume licensing quote for ${item.quantity ?? 1} branches / store deployments.`
      );
    }
  };

  const handleSendBulkInquiry = (item: CartItem) => {
    const qty = Math.max(5, item.quantity ?? 1);
    const trimmedOrg = bulkOrgName.trim();
    const trimmedEmail = bulkEmail.trim();

    if (!trimmedOrg) {
      setBulkFormError('Please enter your company or organization name.');
      return;
    }
    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      setBulkFormError('Please provide a valid work email address.');
      return;
    }

    const inquiry: BulkLicenseInquiry = {
      referenceId: `BULK-${Math.floor(1000 + Math.random() * 9000)}`,
      organizationName: trimmedOrg,
      contactEmail: trimmedEmail,
      requestedUnits: qty,
      licenseType: item.licenseType,
      notes: bulkNotes.trim() || undefined,
      estimatedDiscountPercent: getEstimatedVolumeDiscount(qty),
      submittedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setLocalInquiries((prev) => ({
      ...prev,
      [item.template.id]: inquiry,
    }));
    onSubmitBulkInquiry?.(item.template.id, inquiry);
    setActiveBulkFormId(null);
    setBulkFormError('');
  };

  const activeBundleItems = items.filter((i) =>
    bundleSelectedIds.includes(i.template.id)
  );
  const checkoutItems = activeBundleItems.length > 0 ? activeBundleItems : items;
  const bundleSummary = calculateBundlePricing(checkoutItems);

  const totalCartUnits = items.reduce((acc, item) => acc + (item.quantity ?? 1), 0);
  const checkoutUnits = checkoutItems.reduce((acc, item) => acc + (item.quantity ?? 1), 0);

  const themeSubtotalUSD = checkoutItems.reduce(
    (acc, item) => acc + item.priceInUSD * (item.quantity ?? 1),
    0
  );
  const implementationTotalUSD = checkoutItems.reduce((acc, item) => {
    const implFee = item.implementationCostUSD ?? item.template.implementationCostUSD ?? 0;
    return acc + (item.includeImplementation && implFee > 0 ? implFee : 0);
  }, 0);
  const bundleDiscountUSD = bundleSummary.discountAmountUSD;
  const promoDiscountUSD = ((themeSubtotalUSD - bundleDiscountUSD) * appliedDiscountPercent) / 100;
  const totalDiscountUSD = bundleDiscountUSD + promoDiscountUSD;
  const discountedThemeSubtotalUSD = Math.max(0, themeSubtotalUSD - totalDiscountUSD);
  const netSubtotalUSD = discountedThemeSubtotalUSD + implementationTotalUSD;

  const { taxAmountInUSD, taxRatePercent } = calculateTax(
    netSubtotalUSD,
    selectedCurrency
  );
  const finalTotalUSD = netSubtotalUSD + taxAmountInUSD;

  const recommendedAddons = React.useMemo(
    () => getRecommendedCartAddons(items, catalogTemplates, 3),
    [items, catalogTemplates]
  );

  const transitionEase = [0.16, 1, 0.3, 1] as const;

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 overflow-hidden" role="dialog" aria-modal="true" aria-label={t.cart.title}>
          <motion.div
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0 }}
            transition={{ duration: shouldReduceMotion ? 0 : 0.2 }}
            className="absolute inset-0 bg-slate-900/60 backdrop-blur-xs"
            onClick={onClose}
          />

          <div className="fixed inset-y-0 right-0 max-w-full flex pl-10 pointer-events-none">
            <motion.div
              initial={shouldReduceMotion ? { x: 0 } : { x: '100%' }}
              animate={{ x: 0 }}
              exit={shouldReduceMotion ? { x: 0, opacity: 0 } : { x: '100%' }}
              transition={{ duration: shouldReduceMotion ? 0 : 0.24, ease: transitionEase }}
              className="w-screen max-w-md bg-white dark:bg-slate-900 shadow-2xl flex flex-col justify-between border-l border-slate-200 dark:border-slate-800 pointer-events-auto"
            >
          {/* Cart Header */}
          <div className="px-6 py-4 bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShoppingCart className="w-5 h-5 text-[#0F52BA] dark:text-[#84CC16]" />
              <h3 className="font-extrabold text-base text-slate-900 dark:text-white">
                {t.cart.title} ({totalCartUnits})
              </h3>
            </div>
            <button
              onClick={onClose}
              aria-label="Close shopping cart"
              className="p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-800 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Bundle Builder Strip Inside Cart */}
          <div className="px-6 py-3 bg-gradient-to-r from-blue-50 to-lime-50/70 dark:from-blue-950/60 dark:to-lime-950/30 border-b border-slate-200 dark:border-slate-800 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-extrabold text-[#0A3D91] dark:text-sky-300 flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-[#84CC16]" />
                <span>In-Cart Bundle Builder</span>
              </span>
              {bundleSummary.isBundle ? (
                <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-[#84CC16] text-[#0A3D91]">
                  {bundleSummary.discountPercent}% OFF ACTIVE
                </span>
              ) : (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                  Save up to 20%
                </span>
              )}
            </div>
            <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-snug">
              {t.cart.bundleSelectHint}
            </p>
            {onOpenBundleBuilder && (
              <button
                type="button"
                onClick={onOpenBundleBuilder}
                className="w-full py-1.5 px-3 bg-white dark:bg-slate-900 hover:bg-blue-50 dark:hover:bg-slate-800 text-[#0F52BA] dark:text-[#84CC16] text-[11px] font-bold rounded-lg border border-blue-200 dark:border-slate-700 flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <PackagePlus className="w-3.5 h-3.5" />
                <span>{t.cart.openBundleBuilder}</span>
              </button>
            )}
          </div>

          {/* Cart Items List */}
          <div className="flex-1 overflow-y-auto overflow-x-hidden p-6 divide-y divide-slate-100 dark:divide-slate-800">
            <AnimatePresence mode="popLayout" initial={false}>
              {items.length === 0 ? (
                <motion.div
                  key="cart-empty"
                  initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 12, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -8, scale: 0.97 }}
                  transition={{ duration: shouldReduceMotion ? 0 : 0.2, ease: transitionEase }}
                  className="py-14 text-center space-y-4"
                >
                  <div className="w-16 h-16 rounded-2xl bg-blue-50 dark:bg-blue-950/60 text-[#0F52BA] dark:text-[#84CC16] flex items-center justify-center mx-auto">
                    <ShoppingCart className="w-8 h-8" />
                  </div>
                  <h4 className="font-bold text-slate-900 dark:text-white text-sm">
                    {t.cart.emptyTitle}
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 max-w-xs mx-auto">
                    {t.cart.emptyDesc}
                  </p>
                  <button
                    onClick={onClose}
                    className="px-4 py-2 bg-[#0F52BA] text-white text-xs font-bold rounded-xl cursor-pointer"
                  >
                    {t.cart.browseTemplates}
                  </button>
                </motion.div>
              ) : (
                items.map((item) => {
                  const isSelectedForBundle = bundleSelectedIds.includes(item.template.id);
                  const qty = item.quantity ?? 1;
                  const lineTotalUSD = item.priceInUSD * qty;
                  const isBulkEligible = qty >= 5;
                  const estVolumeDiscount = getEstimatedVolumeDiscount(qty);
                  const estSavingsUSD = Number(
                    ((lineTotalUSD * estVolumeDiscount) / 100).toFixed(2)
                  );
                  const submittedInquiry =
                    item.bulkInquiry || localInquiries[item.template.id];
                  const isFormOpen = activeBulkFormId === item.template.id;

                  return (
                    <motion.div
                      key={item.template.id}
                      layout={!shouldReduceMotion}
                      initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, x: 24, scale: 0.98 }}
                      animate={{ opacity: isSelectedForBundle ? 1 : 0.6, x: 0, scale: 1 }}
                      exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, x: 28, scale: 0.96 }}
                      transition={{ duration: shouldReduceMotion ? 0 : 0.2, ease: transitionEase }}
                      className="py-4 first:pt-0 last:pb-0 space-y-3"
                    >
                    <div className="flex gap-3 items-start">
                      {/* Bundle Checkbox Selector */}
                      <button
                        type="button"
                        onClick={() => toggleBundleSelection(item.template.id)}
                        aria-label={`Include ${item.template.title} in checkout bundle`}
                        className={`mt-1 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 cursor-pointer transition-colors ${
                          isSelectedForBundle
                            ? 'bg-[#0F52BA] border-[#0F52BA] text-white'
                            : 'bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-600'
                        }`}
                      >
                        {isSelectedForBundle && (
                          <Check className="w-3.5 h-3.5 text-[#84CC16]" />
                        )}
                      </button>

                      <img
                        src={item.template.thumbnail}
                        alt={item.template.title}
                        className="w-14 h-14 rounded-xl object-cover border border-slate-200 dark:border-slate-700 shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-1">
                          <h4 className="text-xs font-bold text-slate-900 dark:text-white line-clamp-1">
                            {item.template.title}
                          </h4>
                          <button
                            onClick={() => onRemoveItem(item.template.id)}
                            className="text-slate-400 hover:text-rose-600 transition-colors cursor-pointer"
                            title="Remove item"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                          {item.template.industry}
                        </p>

                        <div className="mt-1 flex items-baseline justify-between gap-2">
                          <div>
                            <span className="text-xs font-black text-slate-900 dark:text-white">
                              {item.template.isFree
                                ? `${t.card.themeCostLabel}: ${t.card.freeLabel}`
                                : formatCurrency(lineTotalUSD, selectedCurrency)}
                            </span>
                            {!item.template.isFree && qty > 1 && (
                              <span className="block text-[10px] text-slate-500 dark:text-slate-400">
                                {qty} units × {formatCurrency(item.priceInUSD, selectedCurrency)}
                              </span>
                            )}
                          </div>
                          <span className="text-[10px] text-slate-400 shrink-0">
                            By {item.template.vendor.name}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* License Selector + Unit Quantity Stepper */}
                    <div className="space-y-2">
                      {!item.template.isFree && (
                        <div className="flex items-center justify-between text-xs bg-slate-50 dark:bg-slate-800/80 p-2 rounded-lg border border-slate-200/80 dark:border-slate-700">
                          <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                            License Tier:
                          </span>
                          <select
                            value={item.licenseType}
                            onChange={(e) =>
                              onUpdateLicense(
                                item.template.id,
                                e.target.value as 'single' | 'agency' | 'lifetime'
                              )
                            }
                            aria-label="Change template license tier"
                            className="text-[11px] font-bold text-[#0F52BA] dark:text-[#84CC16] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded px-2 py-0.5 cursor-pointer"
                          >
                            <option value="single">Single Store</option>
                            <option value="agency">Multi-Store (5 Sites)</option>
                            <option value="lifetime">Corporate Lifetime</option>
                          </select>
                        </div>
                      )}

                      {onUpdateQuantity && (
                        <div className="flex items-center justify-between gap-2 text-xs bg-slate-50 dark:bg-slate-800/80 p-2 rounded-lg border border-slate-200/80 dark:border-slate-700">
                          <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                            License Units:
                          </span>
                          <div className="flex items-center gap-1.5">
                            {qty < 5 && (
                              <button
                                type="button"
                                onClick={() => onUpdateQuantity(item.template.id, 5)}
                                className="px-2 py-1 text-[10px] font-extrabold rounded-md bg-blue-50 dark:bg-blue-950/70 text-[#0F52BA] dark:text-sky-300 border border-blue-200 dark:border-blue-800 hover:bg-blue-100 dark:hover:bg-blue-900/70 transition-colors cursor-pointer"
                                title="Set to 5 units to unlock Bulk Licensing discount inquiry"
                              >
                                5+ Bulk Rate
                              </button>
                            )}
                            <div className="inline-flex items-center rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 overflow-hidden">
                              <button
                                type="button"
                                onClick={() =>
                                  onUpdateQuantity(item.template.id, Math.max(1, qty - 1))
                                }
                                disabled={qty <= 1}
                                aria-label={`Decrease units for ${item.template.title}`}
                                className="px-2 py-1 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                              >
                                <Minus className="w-3 h-3" />
                              </button>
                              <input
                                type="number"
                                min={1}
                                max={500}
                                value={qty}
                                onChange={(e) => {
                                  const parsed = parseInt(e.target.value, 10);
                                  onUpdateQuantity(
                                    item.template.id,
                                    Number.isNaN(parsed) ? 1 : parsed
                                  );
                                }}
                                aria-label={`Unit quantity for ${item.template.title}`}
                                className="w-11 text-center text-[11px] font-black text-slate-900 dark:text-white bg-transparent focus:outline-hidden [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                              />
                              <button
                                type="button"
                                onClick={() => onUpdateQuantity(item.template.id, qty + 1)}
                                aria-label={`Increase units for ${item.template.title}`}
                                className="px-2 py-1 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                              >
                                <Plus className="w-3 h-3" />
                              </button>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Bulk Licensing Option (Unlocked at 5+ units of same template) */}
                    <AnimatePresence initial={false}>
                      {isBulkEligible && (
                        <motion.div
                          key={`bulk-${item.template.id}`}
                          initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: -8, scale: 0.98 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -6, scale: 0.98 }}
                          transition={{ duration: shouldReduceMotion ? 0 : 0.18, ease: transitionEase }}
                          className="p-3 rounded-xl bg-blue-50/80 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800/70 space-y-2.5"
                        >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-1.5">
                            <Building2 className="w-4 h-4 text-[#0F52BA] dark:text-[#84CC16] shrink-0" />
                            <span className="text-[11px] font-extrabold text-[#0A3D91] dark:text-white uppercase tracking-wide">
                              Bulk Licensing ({qty} Units)
                            </span>
                          </div>
                          {!item.template.isFree ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-black bg-[#84CC16] text-[#0A3D91] shrink-0">
                              <BadgePercent className="w-3 h-3" />
                              Est. {estVolumeDiscount}% Off
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-black bg-[#84CC16] text-[#0A3D91] shrink-0">
                              Enterprise Rollout
                            </span>
                          )}
                        </div>

                        {!isFormOpen && !submittedInquiry && (
                          <div className="space-y-2">
                            <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-snug">
                              {item.template.isFree ? (
                                <>
                                  Deploying <strong>{qty} units</strong>? Request dedicated multi-branch
                                  onboarding &amp; custom white-label SLA directly from{' '}
                                  <strong>{item.template.vendor.name}</strong>.
                                </>
                              ) : (
                                <>
                                  Qualifies for vendor volume pricing (potential savings of{' '}
                                  <strong className="text-[#0F52BA] dark:text-[#84CC16]">
                                    ~{formatCurrency(estSavingsUSD, selectedCurrency)}
                                  </strong>
                                  ). Ask <strong>{item.template.vendor.name}</strong> for a custom
                                  bulk invoice.
                                </>
                              )}
                            </p>
                            <div className="flex items-center justify-between gap-2 text-[10px] text-slate-500 dark:text-slate-400">
                              <span className="inline-flex items-center gap-1">
                                <Clock className="w-3 h-3 text-[#0F52BA] dark:text-[#84CC16]" />
                                Vendor avg. reply: {item.template.vendor.averageResponseTime ?? 'Within 2 hrs'}
                              </span>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleOpenBulkForm(item)}
                              className="w-full py-2 px-3 bg-[#0F52BA] hover:bg-[#0A3D91] text-white text-[11px] font-extrabold rounded-lg flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                            >
                              <Send className="w-3.5 h-3.5 text-[#84CC16]" />
                              <span>Request Volume Discount Inquiry</span>
                            </button>
                          </div>
                        )}

                        {isFormOpen && (
                          <div className="space-y-2 pt-1 border-t border-blue-200/70 dark:border-blue-800/60">
                            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                              Volume Quote Request → {item.template.vendor.name}
                            </p>
                            <input
                              type="text"
                              value={bulkOrgName}
                              onChange={(e) => setBulkOrgName(e.target.value)}
                              placeholder="Company / Organization Name"
                              aria-label="Organization name for bulk licensing inquiry"
                              className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-[#0F52BA]"
                            />
                            <input
                              type="email"
                              value={bulkEmail}
                              onChange={(e) => setBulkEmail(e.target.value)}
                              placeholder="Work / Procurement Email"
                              aria-label="Work email for bulk licensing inquiry"
                              className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-[#0F52BA]"
                            />
                            <textarea
                              rows={2}
                              value={bulkNotes}
                              onChange={(e) => setBulkNotes(e.target.value)}
                              placeholder="Optional rollout details (store count, regions, timeline)..."
                              aria-label="Rollout notes for bulk licensing inquiry"
                              className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-[#0F52BA] resize-none"
                            />
                            {bulkFormError && (
                              <p className="text-[11px] font-semibold text-rose-600 dark:text-rose-400">
                                {bulkFormError}
                              </p>
                            )}
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => handleSendBulkInquiry(item)}
                                className="flex-1 py-1.5 px-3 bg-[#0F52BA] hover:bg-[#0A3D91] text-white text-[11px] font-extrabold rounded-lg flex items-center justify-center gap-1.5 cursor-pointer"
                              >
                                <Send className="w-3 h-3 text-[#84CC16]" />
                                <span>Send to Vendor</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setActiveBulkFormId(null);
                                  setBulkFormError('');
                                }}
                                className="px-2.5 py-1.5 text-[11px] font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800 rounded-lg cursor-pointer"
                              >
                                Cancel
                              </button>
                            </div>
                          </div>
                        )}

                        {!isFormOpen && submittedInquiry && (
                          <div className="p-2.5 rounded-lg bg-emerald-50/90 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/70 space-y-1.5">
                            <div className="flex items-center justify-between gap-2">
                              <span className="inline-flex items-center gap-1 text-[11px] font-extrabold text-emerald-800 dark:text-emerald-300">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                Inquiry Sent • {submittedInquiry.referenceId}
                              </span>
                              <button
                                type="button"
                                onClick={() => handleOpenBulkForm(item)}
                                className="text-[10px] font-bold text-[#0F52BA] dark:text-[#84CC16] hover:underline cursor-pointer"
                              >
                                Edit
                              </button>
                            </div>
                            <p className="text-[11px] text-slate-700 dark:text-slate-200 leading-snug">
                              Dispatched to <strong>{item.template.vendor.name}</strong> for{' '}
                              <strong>{submittedInquiry.requestedUnits} units</strong> (
                              {submittedInquiry.organizationName}). Reply to{' '}
                              <span className="font-mono">{submittedInquiry.contactEmail}</span>{' '}
                              typically within {item.template.vendor.averageResponseTime ?? '2 hrs'}.
                            </p>
                          </div>
                        )}
                        </motion.div>
                      )}
                    </AnimatePresence>

                    {/* Separated Optional Implementation Cost Toggle */}
                    {(item.template.implementationCostUSD || 0) > 0 && (
                      <div className="p-2.5 rounded-lg bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-800/60 flex items-start justify-between gap-2">
                        <label className="flex items-start gap-2 cursor-pointer text-[11px] text-slate-700 dark:text-slate-200">
                          <input
                            type="checkbox"
                            checked={Boolean(item.includeImplementation)}
                            onChange={() => onToggleImplementation?.(item.template.id)}
                            className="mt-0.5 rounded border-amber-400 text-[#0F52BA] cursor-pointer"
                          />
                          <span>
                            <span className="font-bold flex items-center gap-1 text-amber-900 dark:text-amber-200">
                              <Wrench className="w-3 h-3" />
                              {t.card.implementationFeeLabel} (Separated)
                            </span>
                            {item.template.implementationScope && (
                              <span className="block text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">
                                {item.template.implementationScope}
                              </span>
                            )}
                          </span>
                        </label>
                        <span className="text-xs font-extrabold text-amber-800 dark:text-amber-300 shrink-0">
                          +
                          {formatCurrency(
                            item.implementationCostUSD ?? item.template.implementationCostUSD!,
                            selectedCurrency
                          )}
                        </span>
                      </div>
                    )}
                    </motion.div>
                  );
                })
              )}
            </AnimatePresence>

            {/* Recommended Add-ons (Dynamic Cross-Sell Micro-Modules & Plugins) */}
            <AnimatePresence initial={false}>
              {items.length > 0 && recommendedAddons.length > 0 && onAddAddon && (
                <motion.section
                  key="cart-recommended-addons"
                  aria-label="Recommended Add-ons"
                  initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 6 }}
                  transition={{ duration: shouldReduceMotion ? 0 : 0.2, ease: transitionEase }}
                  className="pt-5 mt-5 space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <Puzzle className="w-4 h-4 text-[#0F52BA] dark:text-[#84CC16]" />
                      <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-900 dark:text-white">
                        Recommended Add-ons
                      </h4>
                    </div>
                    <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                      Companion plugins
                    </span>
                  </div>

                  <div className="space-y-2.5">
                    {recommendedAddons.map((addon) => (
                      <motion.div
                        key={addon.template.id}
                        layout={!shouldReduceMotion}
                        initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, x: 16 }}
                        transition={{ duration: shouldReduceMotion ? 0 : 0.18, ease: transitionEase }}
                        className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/90 dark:bg-slate-800/50 hover:border-blue-300 dark:hover:border-slate-700 transition-colors"
                      >
                        <div className="flex items-start gap-2.5">
                          <img
                            src={addon.template.thumbnail}
                            alt={addon.template.title}
                            className="w-11 h-11 rounded-lg object-cover border border-slate-200 dark:border-slate-700 shrink-0"
                          />

                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[10px] font-bold text-[#0F52BA] dark:text-[#84CC16]">
                                {addon.moduleKind} • For {addon.matchedForTitle}
                              </span>
                              <span className="text-[11px] font-black text-slate-900 dark:text-white tabular-nums shrink-0">
                                {addon.template.isFree
                                  ? t.card.freeLabel
                                  : formatCurrency(addon.template.priceUSD, selectedCurrency)}
                              </span>
                            </div>

                            {onPreviewAddon ? (
                              <button
                                type="button"
                                onClick={() => onPreviewAddon(addon.template)}
                                className="text-left text-xs font-bold text-slate-900 dark:text-white hover:text-[#0F52BA] dark:hover:text-[#84CC16] line-clamp-1 mt-0.5 transition-colors cursor-pointer"
                              >
                                {addon.template.title}
                              </button>
                            ) : (
                              <h5 className="text-xs font-bold text-slate-900 dark:text-white line-clamp-1 mt-0.5">
                                {addon.template.title}
                              </h5>
                            )}

                            <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-snug line-clamp-2 mt-0.5">
                              {addon.reason}
                            </p>

                            <div className="mt-2 flex items-center justify-between gap-2">
                              <span className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                                {addon.template.compatibleModules.slice(0, 2).join(' • ')}
                              </span>
                              <button
                                type="button"
                                onClick={() => onAddAddon(addon.template)}
                                aria-label={`Add ${addon.template.title} add-on to cart`}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#0F52BA] hover:bg-[#0A3D91] text-white text-[11px] font-extrabold transition-colors shrink-0 cursor-pointer"
                              >
                                <Plus className="w-3 h-3 text-[#84CC16]" />
                                <span>Add</span>
                              </button>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </motion.section>
              )}
            </AnimatePresence>
          </div>

          {/* Cart Bottom Summary & Checkout */}
          <AnimatePresence initial={false}>
            {items.length > 0 && (
              <motion.div
                key="cart-checkout-summary"
                initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 16 }}
                transition={{ duration: shouldReduceMotion ? 0 : 0.2, ease: transitionEase }}
                className="p-6 bg-slate-50 dark:bg-slate-950 border-t border-slate-200 dark:border-slate-800 space-y-4"
              >
              {/* Promo Code Input */}
              <div>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <input
                      type="text"
                      value={promoCode}
                      onChange={(e) => setPromoCode(e.target.value)}
                      placeholder={t.cart.promoPlaceholder}
                      className="w-full pl-8 pr-3 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-hidden uppercase font-mono"
                    />
                    <Tag className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
                  </div>
                  <button
                    onClick={handleApplyPromo}
                    className="px-3.5 py-2 bg-slate-800 hover:bg-slate-900 dark:bg-slate-800 dark:hover:bg-slate-700 text-white text-xs font-bold rounded-xl transition-colors cursor-pointer"
                  >
                    {t.cart.apply}
                  </button>
                </div>

                {discountSuccess && (
                  <p className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 mt-1 flex items-center gap-1">
                    <Check className="w-3 h-3" /> {discountSuccess}
                  </p>
                )}
                {discountError && (
                  <p className="text-[11px] font-semibold text-rose-600 dark:text-rose-400 mt-1">
                    {discountError}
                  </p>
                )}
              </div>

              {/* Price Calculations */}
              <div className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300 pt-2 border-t border-slate-200/80 dark:border-slate-800">
                <div className="flex justify-between">
                  <span>
                    {t.card.themeCostLabel} ({checkoutUnits}{' '}
                    {checkoutUnits === 1 ? 'unit' : 'units'})
                  </span>
                  <span className="font-semibold text-slate-900 dark:text-white">
                    {formatCurrency(themeSubtotalUSD, selectedCurrency)}
                  </span>
                </div>

                {implementationTotalUSD > 0 && (
                  <div className="flex justify-between text-amber-800 dark:text-amber-300 font-semibold">
                    <span className="flex items-center gap-1">
                      <Wrench className="w-3 h-3" />
                      {t.card.implementationFeeLabel}
                    </span>
                    <span>+{formatCurrency(implementationTotalUSD, selectedCurrency)}</span>
                  </div>
                )}

                {bundleSummary.isBundle && (
                  <div className="flex justify-between text-emerald-700 dark:text-[#84CC16] font-bold">
                    <span>
                      {t.cart.bundleDiscount} ({bundleSummary.discountPercent}%)
                    </span>
                    <span>-{formatCurrency(bundleDiscountUSD, selectedCurrency)}</span>
                  </div>
                )}

                {appliedDiscountPercent > 0 && (
                  <div className="flex justify-between text-emerald-700 dark:text-emerald-400 font-semibold">
                    <span>
                      {t.cart.promoDiscount} ({appliedDiscountPercent}%)
                    </span>
                    <span>-{formatCurrency(promoDiscountUSD, selectedCurrency)}</span>
                  </div>
                )}

                <div className="flex justify-between text-slate-500 dark:text-slate-400">
                  <span>
                    {t.cart.vatTax} ({taxRatePercent}%)
                  </span>
                  <span>{formatCurrency(taxAmountInUSD, selectedCurrency)}</span>
                </div>

                <div className="flex justify-between text-sm font-black text-slate-900 dark:text-white pt-2 border-t border-slate-200 dark:border-slate-800">
                  <span>{t.cart.estimatedTotal}</span>
                  <span className="text-base text-[#0F52BA] dark:text-[#84CC16]">
                    {formatCurrency(finalTotalUSD, selectedCurrency)}
                  </span>
                </div>
              </div>

              {/* Checkout Trigger */}
              <button
                onClick={() =>
                  onProceedToCheckout(
                    appliedDiscountPercent,
                    promoCode,
                    checkoutItems,
                    bundleSummary.isBundle ? bundleSummary : undefined
                  )
                }
                className="w-full py-3.5 bg-[#0F52BA] hover:bg-[#0A3D91] text-white text-sm font-black rounded-xl shadow-lg flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                <span>{t.cart.proceedCheckout}</span>
                <ArrowRight className="w-4 h-4 text-[#84CC16]" />
              </button>

                <div className="flex items-center justify-center gap-2 text-[11px] text-slate-400">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-[#84CC16]" />
                  <span>MsmeBooks Gateways: Paystack, M-Pesa, Ozow, Fawry & Stripe</span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
            </motion.div>
          </div>
        </div>
      )}
    </AnimatePresence>
  );
};

