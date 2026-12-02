import React, { useState, useEffect } from 'react';
import { CurrencyCode } from '../types';
import { CURRENCIES } from '../data/currencies';
import { useLanguage } from '../context/LanguageContext';
import { Check, Sparkles, Building2, ArrowRight, ShoppingCart, CreditCard } from 'lucide-react';
import {
  YearEndSubscriptionModal,
  YearEndPlanDefinition,
  YearEndCartItem,
} from './YearEndSubscriptionModal';

interface PricingSectionProps {
  selectedCurrency?: CurrencyCode;
  onSelectCurrency?: (code: CurrencyCode) => void;
  onOpenGetStarted: (planName?: string) => void;
  onOpenConsultation: () => void;
}

const YEAREND_CART_STORAGE_KEY = 'msmebooks-yearend-cart';

export const PricingSection: React.FC<PricingSectionProps> = ({
  selectedCurrency = 'NGN',
  onOpenConsultation,
}) => {
  const { t } = useLanguage();
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'annual'>('monthly');
  const [isCartModalOpen, setIsCartModalOpen] = useState(false);
  const [cartItems, setCartItems] = useState<YearEndCartItem[]>(() => {
    try {
      const saved = localStorage.getItem(YEAREND_CART_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return [];
  });

  useEffect(() => {
    try {
      localStorage.setItem(YEAREND_CART_STORAGE_KEY, JSON.stringify(cartItems));
    } catch {
      // ignore storage errors
    }
  }, [cartItems]);

  const curr = CURRENCIES[selectedCurrency] || CURRENCIES.NGN;

  const plans: YearEndPlanDefinition[] = [
    {
      id: 'year-end-starter',
      tierLabel: '1 USER • 1 ENTITY',
      name: 'Starter (Micro)',
      tagline: 'Ideal for sole entrepreneurs, shops & freelancers starting digital bookkeeping.',
      ngnMonthly: 150000,
      popular: false,
      trialLabel: 'Start 14-Day Free Trial',
      features: [
        'Single legal entity & 1 user account',
        'Mobile & web receipt scanner',
        '1 automated bank or mobile money feed',
        'Invoicing & statutory VAT schedule',
        'Year-End balance sheet generator',
        'Email & community support',
      ],
    },
    {
      id: 'year-end-growth',
      tierLabel: 'UP TO 5 USERS • UP TO 3 BRANCHES',
      name: 'Growth (SME)',
      tagline: 'Complete financial command for growing businesses, retail stores & restaurants.',
      ngnMonthly: 350000,
      popular: true,
      trialLabel: 'Start Free Trial (Most Popular)',
      features: [
        'Up to 5 team users & up to 3 branches',
        'Automated bank feeds & M-Pesa/POS sync',
        'Guided 5-step Year-End account close',
        'Full IFRS for SMEs Balance Sheet & Cash Flow',
        'Full VAT, WHT & PAYE compliance reports',
        'Direct CPA / Accountant portal access',
        'Priority live chat support',
      ],
    },
    {
      id: 'year-end-pro',
      tierLabel: 'UNLIMITED USERS • MULTI-ENTITY HOLDING',
      name: 'Pro & Practices',
      tagline: 'For multi-branch enterprises, high-volume companies & accounting consulting firms.',
      ngnMonthly: 700000,
      popular: false,
      trialLabel: 'Get Started with Pro',
      features: [
        'Unlimited users & multi-entity consolidation',
        'Unlimited bank, POS & payment gateway feeds',
        'Full audit-ready trial balance & statutory pack',
        'Custom approval workflows & immutable audit trail',
        'SYSCOHADA & IFRS compliant ledger templates',
        'Priority phone & on-site implementation support',
      ],
    },
  ];

  const getActiveNgnPrice = (monthlyNgn: number) =>
    billingCycle === 'annual' ? Math.round(monthlyNgn * 0.8) : monthlyNgn;

  const formatFromNgn = (ngnAmount: number) => {
    if (selectedCurrency === 'NGN') {
      return `₦${Math.round(ngnAmount).toLocaleString('en-NG')}`;
    }
    const ngnPerUsd = CURRENCIES.NGN.rateAgainstUSD || 1550;
    const usdEquiv = ngnAmount / ngnPerUsd;
    const converted = usdEquiv * (curr.rateAgainstUSD || 1);
    return curr.format(Math.round(converted), { compact: false });
  };

  const handleAddPlanToCart = (
    plan: YearEndPlanDefinition,
    cycle: 'monthly' | 'annual' = billingCycle
  ) => {
    setCartItems((prev) => {
      const existing = prev.find((item) => item.planId === plan.id);
      if (existing) {
        return prev.map((item) =>
          item.planId === plan.id ? { ...item, billingCycle: cycle } : item
        );
      }
      return [
        {
          planId: plan.id,
          name: plan.name,
          tierLabel: plan.tierLabel,
          billingCycle: cycle,
          ngnMonthly: plan.ngnMonthly,
          entities: 1,
          cpaSignOffAddon: false,
          extraBranchCount: 0,
        },
        ...prev,
      ];
    });
    setIsCartModalOpen(true);
  };

  const handleRemoveCartItem = (planId: YearEndPlanDefinition['id']) => {
    setCartItems((prev) => prev.filter((item) => item.planId !== planId));
  };

  const handleUpdateCartItem = (
    planId: YearEndPlanDefinition['id'],
    patch: Partial<YearEndCartItem>
  ) => {
    setCartItems((prev) =>
      prev.map((item) => (item.planId === planId ? { ...item, ...patch } : item))
    );
  };

  const handleClearCart = () => {
    setCartItems([]);
  };

  return (
    <section
      id="pricing"
      className="py-24 bg-white dark:bg-[#070e1a] border-t border-slate-200/80 dark:border-slate-800 transition-colors duration-200"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-12">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-blue-50 dark:bg-blue-950/60 text-[#0866FF] dark:text-blue-300 border border-blue-200 dark:border-blue-700/60 uppercase tracking-wider mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            {t('pricing.badge', 'Transparent Pan-African Pricing')}
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight font-display">
            {t('pricing.heading', 'Simple, predictable plans tailored to your growth stage.')}
          </h2>
          <p className="mt-3 text-base text-slate-600 dark:text-slate-400">
            {t(
              'pricing.subtitle',
              'Pay in your local African currency or USD. All plans include automated bank reconciliation, mobile money feeds, and year-end closing support.'
            )}
          </p>

          {/* Billing Switcher & Active Cart Pill */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <div className="inline-flex items-center p-1.5 rounded-2xl bg-slate-100 dark:bg-[#0d1d33] border border-slate-200 dark:border-slate-700">
              <button
                type="button"
                onClick={() => setBillingCycle('monthly')}
                className={`px-5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  billingCycle === 'monthly'
                    ? 'bg-[#0866FF] text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {t('pricing.billingMonthly', 'Monthly Billing')}
              </button>
              <button
                type="button"
                onClick={() => setBillingCycle('annual')}
                className={`inline-flex items-center gap-1.5 px-5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  billingCycle === 'annual'
                    ? 'bg-[#0866FF] text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <span>{t('pricing.billingAnnual', 'Annual Billing')}</span>
                <span className="px-1.5 py-0.5 rounded-full text-[10px] font-black bg-[#B7F000] text-slate-950">
                  {t('pricing.saveBadge', 'Save 20%')}
                </span>
              </button>
            </div>

            {cartItems.length > 0 && (
              <button
                type="button"
                onClick={() => setIsCartModalOpen(true)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-[#0866FF] hover:bg-[#0652CC] text-white text-xs font-bold shadow-sm transition-all cursor-pointer"
              >
                <ShoppingCart className="w-3.5 h-3.5 text-[#B7F000]" />
                <span>View Cart</span>
                <span className="px-1.5 py-0.5 rounded-full text-[10px] font-black bg-[#B7F000] text-slate-950">
                  {cartItems.length}
                </span>
              </button>
            )}
          </div>
        </div>

        {/* 3 Pricing Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
          {plans.map((p) => {
            const activeNgn = getActiveNgnPrice(p.ngnMonthly);
            return (
              <div
                key={p.id}
                className={`rounded-3xl p-6 sm:p-7 transition-all flex flex-col justify-between relative ${
                  p.popular
                    ? 'bg-gradient-to-b from-blue-50/70 to-white dark:from-[#0d223f] dark:to-[#071324] border-2 border-[#0866FF] shadow-xl shadow-[#0866FF]/10'
                    : 'bg-white dark:bg-[#0A1B30] border border-slate-200/90 dark:border-slate-800 shadow-xs hover:border-[#0866FF]/50'
                }`}
              >
                {p.popular && (
                  <div className="absolute -top-3.5 left-1/2 -translate-x-1/2">
                    <span className="px-3.5 py-1 rounded-full text-[11px] font-extrabold uppercase tracking-wider bg-[#84cc16] text-slate-950 shadow-md">
                      {t('pricing.popular', 'MOST POPULAR')}
                    </span>
                  </div>
                )}

                <div>
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                    {p.tierLabel}
                  </div>
                  <h3 className="text-2xl font-extrabold text-slate-900 dark:text-white font-display">
                    {p.name}
                  </h3>
                  <p className="mt-1.5 text-xs sm:text-sm text-slate-600 dark:text-slate-400 min-h-[42px] leading-relaxed">
                    {p.tagline}
                  </p>

                  <div className="mt-5 pb-5 border-b border-slate-200/80 dark:border-slate-800">
                    <div className="flex items-baseline gap-1.5 flex-wrap">
                      <span className="text-3xl sm:text-4xl font-extrabold text-[#0866FF] dark:text-white tabular-nums">
                        {formatFromNgn(activeNgn)}
                      </span>
                      <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                        {t('pricing.perMonth', '/ month')}
                      </span>
                    </div>
                    <span className="text-[11px] font-semibold text-emerald-700 dark:text-[#84cc16] mt-1 block">
                      {billingCycle === 'annual'
                        ? `billed annually (Save 20% · Reg. ${formatFromNgn(p.ngnMonthly)}/mo)`
                        : 'Billed monthly · Cancel anytime'}
                    </span>
                  </div>

                  <ul className="mt-5 space-y-2.5">
                    {p.features.map((f, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300"
                      >
                        <Check className="w-4 h-4 text-[#84cc16] shrink-0 mt-0.5 stroke-[2.5]" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Subscription Box (Linked to Main Payment Checkout & Cart) + Free Trial Link (/get-started) */}
                <div className="mt-8 pt-4 space-y-3">
                  {/* Subscription Box */}
                  <div className="p-3 rounded-2xl bg-blue-50/80 dark:bg-[#0d1f3d] border border-[#0866FF]/25 dark:border-blue-700/60 space-y-2">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-bold text-[#0866FF] dark:text-blue-300 flex items-center gap-1.5">
                        <CreditCard className="w-3.5 h-3.5" />
                        <span>Instant Subscription</span>
                      </span>
                      <span className="font-extrabold text-slate-800 dark:text-white tabular-nums">
                        {formatFromNgn(activeNgn)}/mo
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleAddPlanToCart(p, billingCycle)}
                      className="w-full py-2.5 px-4 rounded-xl bg-[#0866FF] hover:bg-[#0652CC] text-white font-bold text-xs shadow-sm transition-all cursor-pointer flex items-center justify-center gap-2"
                    >
                      <ShoppingCart className="w-3.5 h-3.5 text-[#B7F000]" />
                      <span>
                        {cartItems.some((item) => item.planId === p.id)
                          ? 'In Cart · Open Checkout'
                          : 'Subscribe & Add to Cart'}
                      </span>
                    </button>
                  </div>

                  {/* Updated Sign Up / Sign In CTA */}
                  <a
                    href="/get-started"
                    className={`w-full py-3.5 px-4 rounded-xl font-bold text-xs sm:text-sm transition-all flex items-center justify-center gap-2 ${
                      p.popular
                        ? 'bg-[#0866FF] hover:bg-[#0652CC] text-white shadow-md'
                        : 'bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-900 dark:text-white'
                    }`}
                  >
                    <span>{p.trialLabel}</span>
                    <ArrowRight
                      className={`w-4 h-4 ${p.popular ? 'text-[#B7F000]' : 'text-[#84cc16]'}`}
                    />
                  </a>

                  <p className="text-center text-[11px] text-slate-400 dark:text-slate-500">
                    14-day free trial • No credit card required
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Accounting Practice Specialist Bar */}
        <div className="mt-12 p-6 sm:p-7 rounded-2xl bg-slate-50 dark:bg-[#0c1e34] border border-slate-200/90 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-xs">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-blue-50 dark:bg-blue-950/60 border border-blue-200/80 dark:border-blue-800 flex items-center justify-center shrink-0">
              <Building2 className="w-5 h-5 text-[#0866FF] dark:text-blue-400" />
            </div>
            <div>
              <p className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white">
                Are you an Accounting Practice managing 10+ SME clients?
              </p>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-0.5">
                Contact our practice team for bespoke multi-client firm licenses, dedicated account managers, and white-label reporting.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onOpenConsultation}
            className="px-6 py-3 rounded-xl bg-[#0866FF] hover:bg-[#0652CC] text-white text-xs sm:text-sm font-bold shadow-md hover:shadow-lg cursor-pointer transition-all shrink-0 whitespace-nowrap"
          >
            Speak to Practice Specialist
          </button>
        </div>
      </div>

      {/* In-Page Subscription Cart & Checkout Modal */}
      <YearEndSubscriptionModal
        isOpen={isCartModalOpen}
        onClose={() => setIsCartModalOpen(false)}
        items={cartItems}
        allPlans={plans}
        currencyCode={selectedCurrency}
        formatFromNgn={formatFromNgn}
        onAddPlan={handleAddPlanToCart}
        onRemoveItem={handleRemoveCartItem}
        onUpdateItem={handleUpdateCartItem}
        onClearCart={handleClearCart}
      />
    </section>
  );
};
