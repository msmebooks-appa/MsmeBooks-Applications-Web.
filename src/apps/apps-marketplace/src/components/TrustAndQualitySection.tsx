import React from 'react';
import { ShieldCheck, Lock, CheckCircle, RefreshCcw, FileText, Server } from 'lucide-react';

export const TrustAndQualitySection: React.FC = () => {
  const pillars = [
    {
      title: 'Scoped Permissions & Zero Token Leakage',
      description:
        'Every third-party integration operates strictly on least-privilege API scopes. Apps can never read your personal banking passwords or unapproved account ledgers.',
      icon: Lock,
    },
    {
      title: 'Certified Partner Review Process',
      description:
        'Third-party software providers undergo technical architecture audits and security checks before their connector is certified for public marketplace discovery.',
      icon: ShieldCheck,
    },
    {
      title: 'Transparent Commercial Terms',
      description:
        'Zero hidden fees or ambiguous recurring charges. Every listing discloses billing cadence, supported currencies, and exact cancellation terms upfront.',
      icon: FileText,
    },
    {
      title: 'Multi-Branch Architectural Isolation',
      description:
        'Built to support enterprise operations. Run distinct inventory and POS permissions per retail branch or centralize group oversight safely.',
      icon: Server,
    },
  ];

  return (
    <section className="py-16 bg-slate-50/70 dark:bg-[#080E20] border-b border-slate-200/80 dark:border-slate-800 transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#0A58CA] dark:text-[#84CC16] mb-2">
            <span>ENTERPRISE INTEGRITY</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Built for Confidence. Designed for Business Growth.
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-2">
            Connecting your accounting and point of sale to third-party tools should enhance your control, not introduce risk.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {pillars.map((p, idx) => {
            const Icon = p.icon;
            return (
              <div
                key={idx}
                className="bg-white dark:bg-[#0F1B33] rounded-2xl border border-slate-200/90 dark:border-slate-800 p-6 shadow-xs flex flex-col justify-between"
              >
                <div>
                  <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-[#132345] text-[#0A58CA] dark:text-blue-400 flex items-center justify-center mb-4">
                    <Icon className="w-5 h-5 text-[#0A58CA] dark:text-blue-400" />
                  </div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-2">{p.title}</h3>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{p.description}</p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center gap-1.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                  <CheckCircle className="w-3.5 h-3.5 text-[#84CC16]" />
                  <span>Verified Standard</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
