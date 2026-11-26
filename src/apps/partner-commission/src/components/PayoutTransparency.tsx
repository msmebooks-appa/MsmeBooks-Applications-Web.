import React, { useState } from 'react';
import {
  ShieldCheck,
  CreditCard,
  Building2,
  Calendar,
  RotateCcw,
  CheckCircle2,
  Clock,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { useCurrency } from '../context/CurrencyContext';

export const PayoutTransparency: React.FC = () => {
  const { formatFromNGN, currencyConfig } = useCurrency();
  const [slideIndex, setSlideIndex] = useState<number>(0);
  const pageSize = 3;

  const lifecycleSteps = [
    { step: 1, title: 'Referral Registered', desc: 'Customer registers via partner link or enters partner code.' },
    { step: 2, title: 'Customer Subscribes', desc: 'SME selects and pays for qualifying MsmeBooks plan.' },
    { step: 3, title: 'Payment Confirmed', desc: 'Transaction clears through approved payment gateway.' },
    { step: 4, title: 'Commission Calculated', desc: 'Tier percentage (15%–40%) automatically logged in ledger.' },
    { step: 5, title: 'Commission Approved', desc: 'Standard 30-day clearance period clears refund window.' },
    { step: 6, title: 'Payout Processed', desc: 'Disbursed to partner bank account on scheduled payout cycle.' }
  ];

  const policyCards = [
    {
      id: 'calculation-basis',
      title: 'Commission Calculation Basis',
      icon: CreditCard,
      iconBg: 'bg-blue-100/60 dark:bg-blue-950/60 text-[#1261B5] dark:text-[#B9E51C]',
      body: (
        <>
          Commissions are calculated on <strong className="text-[#142D4E] dark:text-white">net eligible subscription revenue</strong> received by MsmeBooks. Statutory sales taxes (such as VAT or consumption tax) and payment processing gateway fees are deducted prior to rate application.
        </>
      )
    },
    {
      id: 'eligible-products',
      title: 'Eligible Products & Plans',
      icon: CheckCircle2,
      iconBg: 'bg-emerald-100/60 dark:bg-emerald-950/60 text-emerald-700 dark:text-[#B9E51C]',
      body: (
        <>
          Eligible subscriptions include <strong className="text-[#142D4E] dark:text-white">MsmeBooks Accounting Pro, Point of Sale (POS) Retail, Multi-Location Inventory, and Payroll</strong> plans. Third-party add-ons and subsidized physical hardware are excluded unless specified.
        </>
      )
    },
    {
      id: 'approval-conditions',
      title: 'Approval Conditions & Cycles',
      icon: Clock,
      iconBg: 'bg-blue-100/60 dark:bg-blue-950/60 text-[#1261B5] dark:text-[#B9E51C]',
      body: (
        <>
          Earned commissions clear into available balances following a <strong className="text-[#142D4E] dark:text-white">30-day clearance window</strong>. This standard reconciliation protocol ensures the customer transaction is settled and protects against early subscription cancellations.
        </>
      )
    },
    {
      id: 'payout-cycles',
      title: 'Payout Cycles & Minimums',
      icon: Calendar,
      iconBg: 'bg-purple-100/60 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300',
      body: (
        <>
          Disbursements occur twice monthly (on the <strong className="text-[#142D4E] dark:text-white">15th and end of each month</strong>). The default minimum withdrawal threshold is <strong className="text-[#142D4E] dark:text-white">{formatFromNGN(20000)}</strong> ({currencyConfig.code}). Unclaimed balances roll forward automatically.
        </>
      )
    },
    {
      id: 'payment-rails',
      title: 'Supported Banking & Payout Rails',
      icon: Building2,
      iconBg: 'bg-emerald-100/60 dark:bg-emerald-950/60 text-emerald-700 dark:text-[#B9E51C]',
      body: (
        <>
          Direct automated clearing into Nigerian commercial banks (via NIP/ACH), international wire transfer, mobile money (M-Pesa, MTN MoMo, Airtel Money), and verified regional payout partners (Flutterwave & Paystack).
        </>
      )
    },
    {
      id: 'refunds-compliance',
      title: 'Refunds, Reversals & Compliance',
      icon: RotateCcw,
      iconBg: 'bg-amber-100/60 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400',
      body: (
        <>
          If an attributed customer requests a verified refund or issues a payment chargeback, the associated commission is debited from future balances. Withholding Tax (WHT) certificates are provided for corporate partners where required.
        </>
      )
    }
  ];

  const totalSlides = Math.max(1, Math.ceil(policyCards.length / pageSize));
  const safeSlideIndex = Math.min(slideIndex, totalSlides - 1);
  const visibleCards = policyCards.slice(
    safeSlideIndex * pageSize,
    (safeSlideIndex + 1) * pageSize
  );

  const handlePrevSlide = () => {
    setSlideIndex((prev) => (prev <= 0 ? totalSlides - 1 : prev - 1));
  };

  const handleNextSlide = () => {
    setSlideIndex((prev) => (prev >= totalSlides - 1 ? 0 : prev + 1));
  };

  return (
    <section id="payouts" className="py-20 lg:py-28 bg-white dark:bg-[#0E1A30] border-b border-slate-200 dark:border-slate-800 transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#1261B5] dark:text-[#B9E51C] uppercase tracking-wider">
            <span>Payment Transparency</span>
            <span aria-hidden="true">·</span>
            <span>Audited & Predictable</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-[#142D4E] dark:text-white tracking-tight">
            Transparent Earnings. Clear Commission Tracking.
          </h2>
          <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            We operate an immutable, transparent financial ledger. Every subscription payment from your clients is attributed, calculated, and paid out on reliable commercial schedules.
          </p>
        </div>

        {/* 6-Step Visual Lifecycle Timeline */}
        <div className="mb-16">
          <h3 className="text-sm font-bold text-[#142D4E] dark:text-white uppercase tracking-wider text-center mb-8">
            The Commission Settlement Lifecycle
          </h3>

          <div className="grid grid-cols-2 md:grid-cols-6 gap-3 relative">
            {lifecycleSteps.map((item, idx) => (
              <div
                key={item.step}
                className="bg-slate-50 dark:bg-[#14233c] border border-slate-200 dark:border-slate-700/80 rounded-xl p-4 flex flex-col justify-between hover:border-[#1261B5]/40 transition-colors"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="w-6 h-6 rounded-full bg-[#1261B5] text-white text-[11px] font-bold flex items-center justify-center font-mono">
                      {item.step}
                    </span>
                    {idx < 5 && (
                      <span className="text-slate-300 dark:text-slate-600 hidden md:inline text-xs">&rarr;</span>
                    )}
                  </div>
                  <h4 className="text-xs font-bold text-[#142D4E] dark:text-white mb-1.5">{item.title}</h4>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-normal">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Top-Right Slider Controls */}
        <div className="flex items-center justify-end gap-2 mb-6">
          <button
            type="button"
            onClick={handlePrevSlide}
            aria-label="Previous payout transparency slide"
            className="p-2 rounded-xl bg-slate-50 dark:bg-[#14233c] border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 hover:border-[#1261B5] transition-all shadow-xs cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <div className="flex items-center gap-1.5 px-1.5">
            {Array.from({ length: totalSlides }).map((_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setSlideIndex(idx)}
                aria-label={`Payout transparency slide ${idx + 1}`}
                className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                  safeSlideIndex === idx
                    ? 'w-6 bg-[#1261B5] dark:bg-[#B9E51C]'
                    : 'w-2 bg-slate-300 dark:bg-slate-700 hover:bg-slate-400'
                }`}
              />
            ))}
          </div>
          <button
            type="button"
            onClick={handleNextSlide}
            aria-label="Next payout transparency slide"
            className="p-2 rounded-xl bg-slate-50 dark:bg-[#14233c] border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 hover:border-[#1261B5] transition-all shadow-xs cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* 6 Core Informational Cards Slider (3 per slide) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {visibleCards.map((card) => {
            const CardIcon = card.icon;
            return (
              <div
                key={card.id}
                className="rounded-2xl border border-slate-200 dark:border-slate-700/80 p-6 bg-[#F7FAFC] dark:bg-[#14233c] space-y-3"
              >
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${card.iconBg}`}>
                  <CardIcon className="w-5 h-5" />
                </div>
                <h4 className="text-base font-bold text-[#142D4E] dark:text-white">{card.title}</h4>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {card.body}
                </p>
              </div>
            );
          })}
        </div>

        {/* Policy Notice Footer */}
        <div className="mt-10 p-4 bg-slate-50 dark:bg-[#14233c] border border-slate-200 dark:border-slate-700 rounded-xl text-center text-xs text-slate-500 dark:text-slate-400">
          <span>Official Program Policy: Payout schedules, minimum balances, and payment methods are governed by approved MsmeBooks Financial Terms. No unapproved payout guarantees are made.</span>
        </div>
      </div>
    </section>
  );
};
