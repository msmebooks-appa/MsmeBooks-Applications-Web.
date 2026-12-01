import React from 'react';
import { 
  UserPlus, 
  MessageSquare, 
  Share2, 
  AlertCircle, 
  CheckCircle2, 
  Lock, 
  ShieldCheck, 
  ArrowRight,
  Sparkles,
  Users
} from 'lucide-react';

import { useLanguage } from '../context/LanguageContext';
import collabChinyereImg from '../assets/images/collab_chinyere_advisory_1795470485441.jpg';

interface AccountantCollaborationProps {
  onOpenPartnerOnboarding: () => void;
  onOpenGetStarted: () => void;
}

export const AccountantCollaboration: React.FC<AccountantCollaborationProps> = ({
  onOpenPartnerOnboarding,
}) => {
  const { t } = useLanguage();
  const ADVISOR_CARDS = [
    {
      id: 'invite',
      title: 'Invite Your Accountant',
      description: 'Give accountants secure access to relevant business financial information without exposing banking withdrawal permissions or private director settings.',
      icon: UserPlus,
      tag: 'Granular Roles',
      stat: '0-risk permission control',
    },
    {
      id: 'collaborate',
      title: 'Collaborate in Real Time',
      description: 'Business owners and financial professionals can work from the same live financial data, eliminating messy spreadsheet versions emailed back and forth.',
      icon: MessageSquare,
      tag: 'Shared Workspaces',
      stat: 'Zero version conflicts',
    },
    {
      id: 'share',
      title: 'Share Financial Reports',
      description: 'Generate professional IFRS-compliant reports for chartered accountants, external statutory auditors, tax consultants, and management boards.',
      icon: Share2,
      tag: '1-Click Export',
      stat: 'IFRS for SMEs standard',
    },
    {
      id: 'track',
      title: 'Track Financial Issues',
      description: 'Identify missing receipts, reconciliation differences, duplicate postings, and accounting exceptions with real-time advisor notification threads.',
      icon: AlertCircle,
      tag: 'Exception Management',
      stat: 'Instant resolution logs',
    },
  ];

  return (
    <section 
      id="for-accountants"
      className="py-16 lg:py-24 bg-gradient-to-b from-white to-[#f8fafc] dark:from-[#060c18] dark:to-[#081120] border-b border-transparent dark:border-slate-800 relative overflow-hidden transition-colors duration-200"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-14">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 text-[#0866FF] dark:text-blue-300 text-xs font-bold mb-4 uppercase tracking-wider">
            <Users className="w-3.5 h-3.5 text-[#84cc16]" />
            <span>{t('collaborate.badge')}</span>
          </div>

          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#0b1528] dark:text-white tracking-tight leading-tight mb-5 font-display">
            {t('collaborate.heading')}
          </h2>

          <p className="text-base sm:text-lg text-slate-600 dark:text-slate-400 leading-relaxed">
            {t('collaborate.subtitle')}
          </p>
        </div>

        {/* Visual Collaboration Feature Grid with Authentic Photography */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch mb-16">
          
          {/* Left Column: Authentic Photography Collage (Aligned flush top-to-bottom with right cards) */}
          <div className="lg:col-span-6 relative flex flex-col">
            <div className="relative rounded-3xl overflow-hidden border border-slate-200/90 dark:border-slate-800 shadow-2xl bg-slate-900 group flex-1 min-h-[420px] h-full">
              <img
                src={collabChinyereImg}
                alt="Black African chartered accountant Chinyere Okonkwo and business owner collaborating on laptop financial reports"
                className="w-full h-full object-cover object-top group-hover:scale-102 transition-transform duration-500"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0652CC] via-[#0866FF]/35 to-transparent" />

              {/* Floating Real-time Comment Card */}
              <div className="absolute bottom-5 left-5 right-5 bg-white/95 dark:bg-[#0c1628]/95 backdrop-blur-md rounded-2xl p-4 shadow-xl border border-white/60 dark:border-slate-700">
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-full bg-[#0866FF] text-white flex items-center justify-center font-bold text-xs shrink-0">
                    CO
                  </div>
                  <div className="space-y-1 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-slate-900 dark:text-white">Chinyere Okonkwo, FCA (Apex Advisory)</span>
                      <span className="text-[10px] text-slate-400 dark:text-slate-400 shrink-0">10 mins ago</span>
                    </div>
                    <p className="text-slate-600 dark:text-slate-300">
                      “I’ve reviewed the fuel logistics expenses and reclassified voucher #4029 under Operating Cost. 
                      Your FY2025 VAT schedule is 100% balanced and ready for submission.”
                    </p>
                    <div className="flex items-center gap-2 pt-1 text-[11px] font-bold text-emerald-700 dark:text-emerald-400">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#84cc16]" />
                      <span>Ledger Adjustment Approved & Locked</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Top pill */}
              <div className="absolute top-4 left-4 flex items-center gap-2 bg-[#0866FF]/95 backdrop-blur-md text-white px-3 py-1.5 rounded-full text-xs font-semibold shadow-md">
                <ShieldCheck className="w-3.5 h-3.5 text-[#84cc16]" />
                <span>Auditor-Certified Communication Channel</span>
              </div>
            </div>
          </div>

          {/* Right Column: 4 Feature Cards explicitly requested */}
          <div className="lg:col-span-6 space-y-4">
            {ADVISOR_CARDS.map((card) => {
              const Icon = card.icon;
              return (
                <div
                  key={card.id}
                  className="rounded-2xl bg-white dark:bg-[#0b1424] p-5 border border-slate-200/80 dark:border-slate-800 hover:border-blue-300 dark:hover:border-blue-700 hover:shadow-md transition-all duration-200"
                >
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-[#0866FF] dark:text-blue-300 flex items-center justify-center shrink-0">
                      <Icon className="w-5 h-5 text-[#0866FF] dark:text-blue-300" />
                    </div>
                    <div className="space-y-1 flex-1">
                      <div className="flex items-center justify-between">
                        <h4 className="text-base font-bold text-slate-900 dark:text-white font-display">
                          {card.title}
                        </h4>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-[#84cc16]/15 text-[#3f6212] dark:text-[#a3e635]">
                          {card.tag}
                        </span>
                      </div>
                      <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                        {card.description}
                      </p>
                      <div className="text-[11px] font-semibold text-[#0866FF] dark:text-[#84cc16] pt-1">
                        • {card.stat}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

        </div>

        {/* Bottom Callout: Are you an accounting professional? */}
        <div className="rounded-3xl bg-gradient-to-r from-[#0866FF] to-[#0652CC] text-white p-8 sm:p-10 shadow-xl relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl text-left">
            <span className="text-xs uppercase font-bold tracking-wider text-[#B7F000]">
              Partner Program for Accounting Practices
            </span>
            <h3 className="text-2xl sm:text-3xl font-bold font-display">
              Are you an Accountant, Bookkeeper or Tax Consultant?
            </h3>
            <p className="text-blue-100 text-xs sm:text-sm">
              Manage all your SME clients from a single centralized practice dashboard. 
              Get partner pricing, priority support, and listing in our African Verified Advisor directory.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 shrink-0">
            <button
              type="button"
              onClick={onOpenPartnerOnboarding}
              className="px-6 py-3.5 rounded-xl bg-white hover:bg-blue-50 text-[#0866FF] font-bold text-xs sm:text-sm transition-all cursor-pointer shadow-sm"
            >
              Join Accountant Partner Network
            </button>
            <a
              href="/get-started"
              className="inline-flex items-center justify-center px-6 py-3.5 rounded-xl bg-[#84cc16] hover:bg-[#72b113] text-slate-950 font-bold text-xs sm:text-sm shadow-md transition-all"
            >
              Start Free Trial
            </a>
          </div>
        </div>

      </div>
    </section>
  );
};
