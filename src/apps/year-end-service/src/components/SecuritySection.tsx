import React from 'react';
import { 
  ShieldCheck, 
  Lock, 
  KeyRound, 
  UserCheck, 
  History, 
  HardDriveDownload, 
  FileLock2, 
  Server,
  Sparkles,
  CheckCircle2
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export const SecuritySection: React.FC = () => {
  const { t } = useLanguage();
  const SECURITY_PILLARS = [
    {
      title: 'Secure Cloud Infrastructure',
      desc: 'Hosted in tier-4 ISO/IEC 27001 certified data centers with 99.99% uptime and DDoS mitigation.',
      icon: Server,
    },
    {
      title: 'Role-Based Access Control',
      desc: 'Segregate permissions for cashiers, managers, owners, and external auditors with strict privileges.',
      icon: Lock,
    },
    {
      title: 'Data Protection & Encryption',
      desc: '256-bit TLS encryption in transit and AES-256 encryption at rest protecting every financial record.',
      icon: ShieldCheck,
    },
    {
      title: 'Controlled Accountant Access',
      desc: 'Invite chartered advisors with read-and-adjust permissions without giving banking transaction rights.',
      icon: UserCheck,
    },
    {
      title: 'Immutable Activity History',
      desc: 'Comprehensive tamper-proof audit trails record who entered, updated, or approved every voucher.',
      icon: History,
    },
    {
      title: 'Automated Secure Backups',
      desc: 'Automated hourly offsite snapshots with multi-region redundancy to ensure zero business data loss.',
      icon: HardDriveDownload,
    },
    {
      title: 'Permission Management',
      desc: 'Granular controls over who can view bank statements, export P&L reports, or lock year-end periods.',
      icon: KeyRound,
    },
  ];

  return (
    <section 
      id="security-trust-section"
      className="py-16 lg:py-24 bg-[#0a192f] text-white relative overflow-hidden"
    >
      {/* Background ambient lighting */}
      <div className="absolute -top-40 right-10 w-96 h-96 bg-[#1e40af]/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-40 left-10 w-96 h-96 bg-[#84cc16]/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-14">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 text-[#84cc16] text-xs font-bold mb-4 uppercase tracking-wider">
            <ShieldCheck className="w-3.5 h-3.5 text-[#84cc16]" />
            <span>{t('security.badge')}</span>
          </div>

          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-tight mb-5 font-display">
            {t('security.heading')}
          </h2>

          {/* Professional Trust Statement */}
          <p className="text-base sm:text-lg text-slate-300 leading-relaxed font-medium">
            {t('security.subtitle')}
          </p>
        </div>

        {/* Security Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          {SECURITY_PILLARS.map((sec, idx) => {
            const Icon = sec.icon;
            return (
              <div
                key={idx}
                className="rounded-2xl bg-white/5 border border-white/10 p-6 hover:bg-white/10 hover:border-white/20 transition-all duration-200 flex flex-col justify-between"
              >
                <div>
                  <div className="w-10 h-10 rounded-xl bg-[#84cc16]/20 border border-[#84cc16]/40 text-[#84cc16] flex items-center justify-center mb-4">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-bold text-white mb-2 font-display">
                    {sec.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                    {sec.desc}
                  </p>
                </div>

                <div className="pt-4 mt-4 border-t border-white/10 flex items-center gap-1.5 text-[11px] font-bold text-[#84cc16]">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Enterprise Guard Active</span>
                </div>
              </div>
            );
          })}

          {/* Final Certificate Card */}
          <div className="rounded-2xl bg-gradient-to-br from-[#1e40af] to-[#0f2b5c] border border-white/20 p-6 flex flex-col justify-between">
            <div>
              <div className="w-10 h-10 rounded-xl bg-white text-[#0f2b5c] flex items-center justify-center font-bold mb-4">
                <FileLock2 className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-white mb-2 font-display">
                African Regulatory Compliance
              </h3>
              <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                Full compliance with Nigeria Data Protection Act (NDPA 2023), South Africa POPIA, and Kenyan Data Protection Act.
              </p>
            </div>

            <div className="pt-4 mt-4 border-t border-white/20 text-xs font-bold text-white flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#84cc16]" />
              <span>Statutory Legal Conformity</span>
            </div>
          </div>
        </div>

        {/* Security badges banner */}
        <div className="p-6 rounded-2xl bg-black/40 border border-white/10 flex flex-wrap items-center justify-around gap-6 text-xs text-slate-300 text-center">
          <div>
            <div className="text-sm font-bold text-white">AES-256 Bit</div>
            <span>At-Rest Storage Encryption</span>
          </div>
          <div className="w-px h-6 bg-white/20 hidden sm:block" />
          <div>
            <div className="text-sm font-bold text-white">TLS 1.3 Strict</div>
            <span>In-Transit SSL Protocol</span>
          </div>
          <div className="w-px h-6 bg-white/20 hidden sm:block" />
          <div>
            <div className="text-sm font-bold text-white">NDPA & POPIA</div>
            <span>Data Sovereignty Assured</span>
          </div>
          <div className="w-px h-6 bg-white/20 hidden sm:block" />
          <div>
            <div className="text-sm font-bold text-white">99.99% Cloud SLA</div>
            <span>Disaster Recovery Ready</span>
          </div>
        </div>

      </div>
    </section>
  );
};
