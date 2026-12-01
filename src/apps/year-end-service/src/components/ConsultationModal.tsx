import React, { useState } from 'react';
import { 
  X, 
  CheckCircle2, 
  Calendar, 
  Clock, 
  User, 
  Mail, 
  Phone, 
  Building2, 
  ArrowRight,
  Sparkles,
  HelpCircle
} from 'lucide-react';

import { useLanguage } from '../context/LanguageContext';

interface ConsultationModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ConsultationModal: React.FC<ConsultationModalProps> = ({
  isOpen,
  onClose,
}) => {
  const { t } = useLanguage();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [businessType, setBusinessType] = useState('Growing SME (5-50 staff)');
  const [consultationFocus, setConsultationFocus] = useState('Year-End Accounts & Tax Audit Prep');
  const [submitted, setSubmitted] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  const handleResetAndClose = () => {
    setSubmitted(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs">
      <div 
        className="relative w-full max-w-lg rounded-3xl bg-white dark:bg-[#0b1424] shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="bg-[#0866FF] dark:bg-[#0d1a33] text-white px-6 py-4 flex items-center justify-between border-b border-transparent dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-blue-400/20 text-[#84cc16] flex items-center justify-center font-bold">
              <Calendar className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-sm">{t('modals.consultationTitle')}</h3>
              <p className="text-[11px] text-slate-300">{t('modals.consultationSubtitle')}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleResetAndClose}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-6">
          {submitted ? (
            <div className="py-6 text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-8 h-8 text-[#84cc16]" />
              </div>
              <h4 className="text-xl font-bold text-slate-900 dark:text-white font-display">
                Consultation Request Received!
              </h4>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 max-w-sm mx-auto leading-relaxed">
                Thank you, <strong className="text-[#0866FF] dark:text-[#84cc16]">{fullName}</strong>. One of our senior practice consultants 
                will contact you via <strong className="text-slate-900 dark:text-white">{email}</strong> within 4 business hours to confirm your calendar booking.
              </p>

              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#070e1b] border border-slate-200 dark:border-slate-800 text-xs text-left">
                <span className="font-bold text-slate-900 dark:text-white block mb-1">Session Agenda:</span>
                <span className="text-slate-600 dark:text-slate-400">
                  Discussion on {consultationFocus} and tailoring the MsmeBooks workflow to your operations.
                </span>
              </div>

              <button
                type="button"
                onClick={handleResetAndClose}
                className="w-full py-3.5 rounded-xl bg-[#0866FF] dark:bg-[#84cc16] hover:bg-[#0652CC] dark:hover:bg-[#9ae620] text-white dark:text-[#0b1528] font-bold text-xs sm:text-sm shadow-md transition-all"
              >
                Close Window
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Primary Area of Interest:
                </label>
                <select
                  value={consultationFocus}
                  onChange={(e) => setConsultationFocus(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-[#070e1b] rounded-xl border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white text-xs focus:outline-none focus:border-[#0866FF] dark:focus:border-[#84cc16]"
                >
                  <option value="Year-End Accounts & Tax Audit Prep">Year-End Accounts & Tax Audit Prep</option>
                  <option value="Bank Reconciliation Automation (Multi-Bank)">Bank Reconciliation Automation (Multi-Bank)</option>
                  <option value="Accounting Practice Partner Program">Accounting Practice Partner Program</option>
                  <option value="Multi-Branch & POS Inventory Sync">Multi-Branch & POS Inventory Sync</option>
                  <option value="Full Accounting System Migration">Full Accounting System Migration</option>
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Your Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Dr. Ngozi Adeleke"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-[#070e1b] rounded-xl border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white placeholder-slate-400 text-xs focus:outline-none focus:border-[#0866FF] dark:focus:border-[#84cc16]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Organization Size
                  </label>
                  <select
                    value={businessType}
                    onChange={(e) => setBusinessType(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-[#070e1b] rounded-xl border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white text-xs focus:outline-none focus:border-[#0866FF] dark:focus:border-[#84cc16]"
                  >
                    <option value="Sole Trader / Micro (1-4 staff)">Sole Trader / Micro (1-4 staff)</option>
                    <option value="Growing SME (5-50 staff)">Growing SME (5-50 staff)</option>
                    <option value="Multi-Branch Enterprise (50+ staff)">Multi-Branch Enterprise (50+ staff)</option>
                    <option value="Accounting / Audit Practice Firm">Accounting / Audit Practice Firm</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Work Email *
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="ngozi@company.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-[#070e1b] rounded-xl border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white placeholder-slate-400 text-xs focus:outline-none focus:border-[#0866FF] dark:focus:border-[#84cc16]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Phone / WhatsApp *
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="+234 / +254 / +27 ..."
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-[#070e1b] rounded-xl border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white placeholder-slate-400 text-xs focus:outline-none focus:border-[#0866FF] dark:focus:border-[#84cc16]"
                  />
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full py-3.5 rounded-xl bg-[#0866FF] dark:bg-[#84cc16] hover:bg-[#0652CC] dark:hover:bg-[#9ae620] text-white dark:text-[#0b1528] font-bold text-xs sm:text-sm shadow-md flex items-center justify-center gap-2 transition-all"
                >
                  <span>Confirm Consultation Request</span>
                  <ArrowRight className="w-4 h-4 text-[#84cc16] dark:text-[#0b1528]" />
                </button>
              </div>

              <div className="text-[10px] text-center text-slate-400 dark:text-slate-400">
                Sessions are conducted via Google Meet with real-time screen sharing.
              </div>
            </form>
          )}
        </div>

      </div>
    </div>
  );
};
