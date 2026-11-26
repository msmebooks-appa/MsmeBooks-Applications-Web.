import React from 'react';
import { RefreshCw, BarChart2, Shield, Network, Check } from 'lucide-react';

export const BenefitsSection: React.FC = () => {
  const benefits = [
    {
      title: 'Zero Double-Entry Bookkeeping',
      description:
        'When sales occur at your physical POS counter or through your online store, transactions flow into the general ledger automatically, saving hours of manual data capture.',
      icon: RefreshCw,
    },
    {
      title: 'Real-Time Multi-Branch Visibility',
      description:
        'Connect outlets across cities or states without losing oversight. Headquarters can track live sales, cash balances, and stock transfers from a unified dashboard.',
      icon: BarChart2,
    },
    {
      title: 'Automated Bank Reconciliation',
      description:
        'Payment gateway settlements (Paystack, Flutterwave, Moniepoint) match automatically with bank statement credit alerts, flagging discrepancies instantly.',
      icon: Network,
    },
    {
      title: 'Frictionless Statutory Compliance',
      description:
        'Transmit cryptographic electronic invoices to tax authorities (FIRS, KRA eTIMS, GRA) seamlessly without disrupting counter cashier operations.',
      icon: Shield,
    },
  ];

  return (
    <section className="py-16 bg-white dark:bg-[#070D1D] border-b border-slate-200/80 dark:border-slate-800 transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#0A58CA] dark:text-[#84CC16] mb-2">
            <span>OPERATIONAL OUTCOMES</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            The Benefits of a Connected Business Ecosystem.
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-2">
            See how connecting your point-of-sale, payments, and inventory to MsmeBooks drives real-world efficiency.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {benefits.map((b, idx) => {
            const Icon = b.icon;
            return (
              <div
                key={idx}
                className="p-6 bg-slate-50/70 dark:bg-[#0F1B33] rounded-2xl border border-slate-200/90 dark:border-slate-800 flex flex-col justify-between"
              >
                <div>
                  <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-[#132345] text-[#0A58CA] dark:text-blue-400 flex items-center justify-center mb-4">
                    <Icon className="w-5 h-5 text-[#0A58CA] dark:text-blue-400" />
                  </div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white mb-2">{b.title}</h3>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{b.description}</p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-200/60 dark:border-slate-800 flex items-center gap-1.5 text-[11px] font-semibold text-[#0A58CA] dark:text-[#84CC16]">
                  <Check className="w-3.5 h-3.5 text-[#84CC16]" />
                  <span>Immediate Time Savings</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
