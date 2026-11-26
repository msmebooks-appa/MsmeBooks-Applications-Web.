import React from 'react';
import { 
  Building2, 
  Users, 
  Calculator, 
  FileBadge2, 
  Briefcase, 
  Layers, 
  CheckCircle2,
  ShieldCheck,
  Zap,
  TrendingUp,
  Server
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export const TrustBar: React.FC = () => {
  const { t } = useLanguage();
  const TRUST_AUDIENCES = [
    { label: 'MSMEs', desc: 'Single & Multi-store', icon: Building2 },
    { label: 'Accountants', desc: 'ICAN / ICPAK / SAICA', icon: Calculator },
    { label: 'Bookkeepers', desc: 'Daily ledger operators', icon: FileBadge2 },
    { label: 'Tax Consultants', desc: 'Statutory compliance', icon: ShieldCheck },
    { label: 'Business Owners', desc: 'Real-time visibility', icon: Briefcase },
    { label: 'Multi-Branch', desc: 'Consolidated groups', icon: Layers },
  ];

  const METRICS = [
    {
      stat: '18.5K+',
      label: t('trust.activeEnterprises'),
      sublabel: 'Empowered across 14 African nations',
      accentColor: 'from-[#0f2b5c] to-[#1e40af]',
      icon: Building2,
    },
    {
      stat: '$42M+',
      label: t('trust.monthlyVolume'),
      sublabel: 'Processed monthly with zero manual errors',
      accentColor: 'from-[#1e40af] to-[#0f2b5c]',
      icon: Zap,
    },
    {
      stat: '45+',
      label: t('trust.bankFeeds'),
      sublabel: 'Machine-assisted reconciliation matching',
      accentColor: 'from-[#65a30d] to-[#84cc16]',
      icon: CheckCircle2,
    },
    {
      stat: '99.4%',
      label: t('trust.taxComplianceRate'),
      sublabel: 'Bank-grade 99.99% uptime SLA',
      accentColor: 'from-[#0f2b5c] to-[#65a30d]',
      icon: Server,
    },
  ];

  const AFRICAN_FINANCIAL_PARTNERS = [
    { name: 'Access Bank', country: 'Pan-Africa' },
    { name: 'GTBank (Guaranty Trust)', country: 'West Africa' },
    { name: 'KCB Bank', country: 'East Africa' },
    { name: 'Standard Bank', country: 'Southern Africa' },
    { name: 'M-Pesa / Safaricom', country: 'Mobile Money' },
    { name: 'Flutterwave', country: 'Fintech Gateway' },
    { name: 'Paystack', country: 'Payment Gateway' },
    { name: 'Moniepoint', country: 'Agency Banking & POS' },
  ];

  return (
    <section 
      id="trust-section"
      className="py-12 lg:py-16 bg-white dark:bg-[#060d1a] border-y border-slate-200/80 dark:border-slate-800 relative transition-colors duration-200"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-10">
          <h2 className="text-xs uppercase tracking-widest font-extrabold text-[#0f2b5c] dark:text-[#84cc16] mb-2 font-display">
            {t('trust.trustedBy')}
          </h2>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400">
            Trusted by founders, managing directors, and chartered accountants across the continent.
          </p>
        </div>

        {/* Visual Trust Indicators / User Personas Pill Bar */}
        <div 
          id="trust-audience-badges"
          className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mb-12"
        >
          {TRUST_AUDIENCES.map((audience, idx) => {
            const Icon = audience.icon;
            return (
              <div 
                key={idx}
                className="group flex flex-col items-center text-center p-3 rounded-xl bg-slate-50 dark:bg-[#0c1628] hover:bg-blue-50/50 dark:hover:bg-[#101d36] border border-slate-200/70 dark:border-slate-800 hover:border-blue-300 dark:hover:border-blue-700 transition-all duration-200"
              >
                <div className="w-8 h-8 rounded-lg bg-white dark:bg-slate-800 shadow-2xs text-[#0f2b5c] dark:text-[#84cc16] flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
                  <Icon className="w-4 h-4 text-[#0f2b5c] dark:text-[#84cc16]" />
                </div>
                <span className="text-xs font-bold text-slate-800 dark:text-white group-hover:text-[#0f2b5c] dark:group-hover:text-[#84cc16]">
                  {audience.label}
                </span>
                <span className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">
                  {audience.desc}
                </span>
              </div>
            );
          })}
        </div>

        {/* Polished Statistics Metric Cards */}
        <div 
          id="trust-metrics-grid"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-12"
        >
          {METRICS.map((metric, idx) => {
            const Icon = metric.icon;
            return (
              <div
                key={idx}
                className="relative overflow-hidden rounded-2xl bg-gradient-to-b from-white to-slate-50/70 dark:from-[#0b1424] dark:to-[#070e1b] p-6 border border-slate-200 dark:border-slate-800 shadow-xs hover:shadow-md hover:border-blue-200 dark:hover:border-slate-700 transition-all duration-200"
              >
                {/* Top colored accent line */}
                <div className={`absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r ${metric.accentColor}`} />
                
                <div className="flex items-center justify-between mb-4">
                  <span className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0f2b5c] dark:text-white font-display">
                    {metric.stat}
                  </span>
                  <div className="w-9 h-9 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-[#0f2b5c] dark:text-blue-300 flex items-center justify-center">
                    <Icon className="w-5 h-5 text-[#0f2b5c] dark:text-blue-300" />
                  </div>
                </div>

                <div className="text-base font-bold text-slate-900 dark:text-white mb-1">
                  {metric.label}
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 font-normal leading-relaxed">
                  {metric.sublabel}
                </div>
              </div>
            );
          })}
        </div>

        {/* Bank & Ecosystem Integrations Banner */}
        <div className="pt-6 border-t border-slate-150 dark:border-slate-800">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider shrink-0">
              <span className="w-2 h-2 rounded-full bg-[#84cc16]" />
              Direct Feeds & Sync:
            </div>
            
            <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3">
              {AFRICAN_FINANCIAL_PARTNERS.map((partner, i) => (
                <div 
                  key={i} 
                  className="px-3 py-1.5 rounded-lg bg-slate-100/80 dark:bg-[#0c1628] hover:bg-slate-200 dark:hover:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-300 border border-transparent dark:border-slate-800 transition-colors flex items-center gap-1.5"
                >
                  <span>{partner.name}</span>
                  <span className="text-[10px] text-slate-400 font-normal">({partner.country})</span>
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>
    </section>
  );
};
