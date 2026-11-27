import React, { useState } from 'react';
import { CurrencyCode } from '../types';
import { CURRENCIES } from '../data/currencies';
import { useLanguage } from '../context/LanguageContext';
import { Check, ShieldCheck, Zap, Sparkles, Building2, ArrowRight } from 'lucide-react';

interface PricingSectionProps {
  selectedCurrency?: CurrencyCode;
  onSelectCurrency?: (code: CurrencyCode) => void;
  onOpenGetStarted: (planName?: string) => void;
  onOpenConsultation: () => void;
}

export const PricingSection: React.FC<PricingSectionProps> = ({
  selectedCurrency = 'NGN',
  onSelectCurrency,
  onOpenGetStarted,
  onOpenConsultation,
}) => {
  const { t } = useLanguage();
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'annual'>('annual');

  const curr = CURRENCIES[selectedCurrency] || CURRENCIES.NGN;

  // Base pricing in USD
  const plans = [
    {
      id: 'starter',
      name: t('pricing.starterTitle', 'Starter'),
      tagline: t('pricing.starterTagline', 'Ideal for sole proprietors, micro-businesses, and early-stage traders.'),
      usdMonthly: 15,
      usdAnnual: 12,
      popular: false,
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
      id: 'growth',
      name: t('pricing.growthTitle', 'Growth'),
      tagline: t('pricing.growthTagline', 'For growing businesses needing multi-user access, bank feeds, and tax readiness.'),
      usdMonthly: 35,
      usdAnnual: 28,
      popular: true,
      features: [
        'Up to 5 team users with role permissions',
        'Up to 5 automated bank feeds & M-Pesa/POS',
        'Guided 5-step Year-End account close',
        'Full VAT, WHT & PAYE compliance reports',
        'Multi-currency ledger support',
        'Direct CPA / Accountant portal access',
        'Priority live chat support',
      ],
    },
    {
      id: 'professional',
      name: t('pricing.proTitle', 'Professional'),
      tagline: t('pricing.proTagline', 'For multi-branch enterprises, high transaction volume, and full CPA collaboration.'),
      usdMonthly: 70,
      usdAnnual: 56,
      popular: false,
      features: [
        'Unlimited users & multi-branch locations',
        'Unlimited bank, POS & gateway feeds',
        'Full audit-ready trial balance export',
        'Custom approval workflows & audit trail',
        'Automated fixed asset depreciation',
        'Dedicated account manager & SLA support',
      ],
    },
    {
      id: 'practice',
      name: t('pricing.enterpriseTitle', 'Accounting Practice'),
      tagline: t('pricing.enterpriseTagline', 'For audit firms, CPAs, and advisory agencies managing multiple client businesses.'),
      usdMonthly: 120,
      usdAnnual: 96,
      popular: false,
      features: [
        'Multi-client dashboard (unlimited SME files)',
        'Bulk client year-end close orchestration',
        'White-label financial statement exports',
        'SYSCOHADA & IFRS compliant ledger templates',
        'Partner revenue share & API access',
        'Dedicated onboarding specialist',
      ],
    },
  ];

  const formatPrice = (usdAmount: number) => {
    if (selectedCurrency === 'NGN') {
      const ngn = usdAmount * 1450;
      return curr.format(ngn, { compact: false });
    }
    if (selectedCurrency === 'USD') {
      return `$${usdAmount}`;
    }
    const ngnEquiv = usdAmount * 1450;
    const localAmount = ngnEquiv / (curr.rateToNGN || 1);
    return curr.format(localAmount, { compact: false });
  };

  return (
    <section id="pricing" className="py-24 bg-white dark:bg-[#070e1a] border-t border-slate-200/80 dark:border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-12">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-blue-100 dark:bg-blue-950/60 text-[#0f2b5c] dark:text-blue-300 border border-blue-300 dark:border-blue-700/60 uppercase tracking-wider mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            {t('pricing.badge', 'Transparent Pan-African Pricing')}
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            {t('pricing.heading', 'Simple, predictable plans tailored to your growth stage.')}
          </h2>
          <p className="mt-3 text-base text-slate-600 dark:text-slate-400">
            {t('pricing.subtitle', 'Pay in your local African currency or USD. All plans include automated bank reconciliation, mobile money feeds, and year-end closing support.')}
          </p>

          {/* Billing Switcher */}
          <div className="mt-8 inline-flex items-center p-1.5 rounded-2xl bg-slate-100 dark:bg-[#0d1d33] border border-slate-200 dark:border-slate-700">
            <button
              type="button"
              onClick={() => setBillingCycle('monthly')}
              className={`px-5 py-2 rounded-xl text-xs font-bold transition-all ${
                billingCycle === 'monthly'
                  ? 'bg-white dark:bg-blue-600 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
            >
              {t('pricing.billingMonthly', 'Monthly Billing')}
            </button>
            <button
              type="button"
              onClick={() => setBillingCycle('annual')}
              className={`inline-flex items-center gap-1.5 px-5 py-2 rounded-xl text-xs font-bold transition-all ${
                billingCycle === 'annual'
                  ? 'bg-white dark:bg-blue-600 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
            >
              <span>{t('pricing.billingAnnual', 'Annual Billing')}</span>
              <span className="px-1.5 py-0.5 rounded-full text-[10px] font-black bg-lime-400 text-slate-950">
                {t('pricing.saveBadge', 'Save 20%')}
              </span>
            </button>
          </div>
        </div>

        {/* Pricing Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {plans.map((p) => {
            const price = billingCycle === 'annual' ? p.usdAnnual : p.usdMonthly;
            return (
              <div
                key={p.id}
                className={`rounded-2xl p-6 transition-all flex flex-col justify-between relative ${
                  p.popular
                    ? 'bg-gradient-to-b from-blue-50/70 to-white dark:from-[#0d223f] dark:to-[#071324] border-2 border-[#1e40af] dark:border-blue-500 shadow-xl shadow-blue-500/10'
                    : 'bg-white dark:bg-[#0A1B30] border border-slate-200/80 dark:border-slate-800 shadow-xs hover:border-slate-300'
                }`}
              >
                {p.popular && (
                  <div className="absolute -top-3.5 left-1/2 -translate-x-1/2">
                    <span className="px-3 py-1 rounded-full text-[11px] font-extrabold uppercase tracking-wider bg-lime-400 text-slate-950 shadow-md">
                      {t('pricing.popular', 'MOST POPULAR')}
                    </span>
                  </div>
                )}

                <div>
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                    {p.name}
                  </h3>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 min-h-[36px]">
                    {p.tagline}
                  </p>

                  <div className="mt-5 pb-5 border-b border-slate-100 dark:border-slate-800">
                    <div className="flex items-baseline gap-1">
                      <span className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white">
                        {formatPrice(price)}
                      </span>
                      <span className="text-xs text-slate-500 dark:text-slate-400">
                        {t('pricing.perMonth', '/ month')}
                      </span>
                    </div>
                    <span className="text-[11px] text-slate-400 dark:text-slate-500 mt-1 block">
                      {billingCycle === 'annual' ? t('pricing.billedAnnually', 'billed annually') : 'Flexible monthly cancel'}
                    </span>
                  </div>

                  <ul className="mt-5 space-y-2.5">
                    {p.features.map((f, idx) => (
                      <li key={idx} className="flex items-start gap-2.5 text-xs text-slate-700 dark:text-slate-300">
                        <Check className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-8 pt-4">
                  <button
                    type="button"
                    onClick={() => onOpenGetStarted(p.name)}
                    className={`w-full py-3 px-4 rounded-xl font-bold text-xs transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                      p.popular
                        ? 'bg-[#0f2b5c] dark:bg-blue-600 hover:bg-[#1e40af] dark:hover:bg-blue-500 text-white shadow-md'
                        : 'bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200'
                    }`}
                  >
                    <span>{t('pricing.getStarted', 'Get Started with')} {p.name}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Custom enterprise inquiry footer */}
        <div className="mt-12 p-6 rounded-2xl bg-slate-50 dark:bg-[#0c1e34] border border-slate-200/80 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Building2 className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            <div>
              <p className="text-sm font-bold text-slate-900 dark:text-white">
                {t('pricing.needCustom', 'Need a customized plan for a multi-entity group or enterprise conglomerate?')}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {t('pricing.moneyBackGuarantee', '14-day risk-free money-back guarantee. No questions asked.')}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onOpenConsultation}
            className="px-5 py-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-800 dark:text-slate-200 hover:bg-slate-100 cursor-pointer transition-colors shrink-0"
          >
            Talk to an Accounting Specialist
          </button>
        </div>
      </div>
    </section>
  );
};
