import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import {
  X,
  Headphones,
  User,
  Mail,
  Phone,
  Building2,
  Send,
  Briefcase,
  CheckCircle2,
  MessageCircle,
} from 'lucide-react';

export type ExpertTabId = 'advisory' | 'outsourcing';

interface ExpertConsultationModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTab?: ExpertTabId;
}

const WHATSAPP_NUMBER = '2349158482622';

export const ExpertConsultationModal: React.FC<ExpertConsultationModalProps> = ({
  isOpen,
  onClose,
  initialTab = 'advisory',
}) => {
  const [activeTab, setActiveTab] = useState<ExpertTabId>(initialTab);
  const [fullName, setFullName] = useState('');
  const [workEmail, setWorkEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [companyHeadcount, setCompanyHeadcount] = useState('');
  const [message, setMessage] = useState('');
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (isOpen) {
      setActiveTab(initialTab);
      setSubmittedRef(null);
      setErrorMsg('');
    }
  }, [isOpen, initialTab]);

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const isOutsourcing = activeTab === 'outsourcing';

  const badgeText = isOutsourcing
    ? 'Senior Bookkeeping & Accounting Outsourcing Specialists'
    : 'Senior Software Advisory Specialists';

  const headingText = isOutsourcing
    ? 'Talk to an Accounting & Payroll Outsourcing Expert'
    : 'Talk to a Software Advisory Expert';

  const subtitleText = isOutsourcing
    ? 'Discuss your organizational challenges, multi-Branch or Country Compliance, or evaluate fully managed Accounting and Payroll services with our Outsourcing Advisory Team or Director.'
    : 'Discuss your organizational challenges, multi-Branch or Country Compliance, or evaluate fully managed Accounting and Payroll services with our Software Advisory Team or Director.';

  const placeholderText =
    'E.g. we are expanding to 3 countries and multiple Branches, we need Fully Managed Accountancy Service with a qualified Accountant, with compliant payroll processing and leave management.';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !workEmail.trim()) {
      setErrorMsg('Please enter your name and work email address.');
      return;
    }
    setErrorMsg('');
    const refId = `MSME-EXP-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 90000)}`;
    setSubmittedRef(refId);
  };

  const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
    `Hello MsmeBooks ${isOutsourcing ? 'Outsourcing Advisory' : 'Software Advisory'} Team, my name is ${
      fullName || 'a prospective client'
    }${companyHeadcount ? ` (${companyHeadcount})` : ''}. I would like to schedule an expert consultation.`
  )}`;

  const modalNode = (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={headingText}
      onClick={onClose}
      className="fixed inset-0 z-[9100] bg-slate-950/75 backdrop-blur-sm flex items-start sm:items-center justify-center p-3 sm:p-5 pt-20 sm:pt-5 overflow-y-auto animate-in fade-in duration-200"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-[540px] max-h-[90vh] overflow-y-auto rounded-3xl bg-white dark:bg-[#0B1528] text-slate-900 dark:text-slate-100 shadow-2xl border border-slate-200 dark:border-slate-800 p-6 sm:p-7"
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close expert consultation modal"
          className="absolute top-5 right-5 w-9 h-9 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {submittedRef ? (
          <div className="py-6 text-center space-y-5">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-600 dark:text-[#84CC16] flex items-center justify-center">
              <CheckCircle2 className="w-8 h-8" />
            </div>

            <div className="space-y-1.5">
              <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">
                Expert Consultation Requested
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 max-w-md mx-auto leading-relaxed">
                Thank you, <strong>{fullName}</strong>. Our{' '}
                {isOutsourcing ? 'Outsourcing Advisory Team' : 'Software Advisory Team'} has received your
                request and will contact <strong>{workEmail}</strong> shortly.
              </p>
              <p className="text-xs font-mono font-bold text-[#0866FF] dark:text-[#84CC16] pt-1">
                Reference ID: {submittedRef}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5 pt-2">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#25D366] hover:bg-[#1EBE5D] text-slate-950 font-bold text-xs shadow-sm transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Continue on WhatsApp</span>
              </a>
              <button
                type="button"
                onClick={onClose}
                className="w-full sm:w-auto px-5 py-3 rounded-xl bg-[#0866FF] hover:bg-[#0652CC] text-white font-bold text-xs transition-colors cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-5">
            {/* Top Specialist Badge */}
            <div className="pr-10">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-950/70 border border-blue-200/80 dark:border-blue-800 text-[#0866FF] dark:text-blue-300 text-xs font-bold mb-3">
                <Headphones className="w-3.5 h-3.5 text-[#84CC16] shrink-0" />
                <span>{badgeText}</span>
              </div>

              <h3 className="text-2xl font-extrabold tracking-tight text-slate-950 dark:text-white leading-snug">
                {headingText}
              </h3>

              <p className="mt-2 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {subtitleText}
              </p>
            </div>

            {/* 2-Tab Segmented Switcher */}
            <div
              role="tablist"
              aria-label="Consultation track"
              className="grid grid-cols-2 p-1 rounded-2xl bg-slate-100 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'advisory'}
                onClick={() => setActiveTab('advisory')}
                className={`py-2.5 px-3 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                  activeTab === 'advisory'
                    ? 'bg-white dark:bg-[#0866FF] text-[#0866FF] dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Software &amp; Advisory
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'outsourcing'}
                onClick={() => setActiveTab('outsourcing')}
                className={`py-2.5 px-3 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                  activeTab === 'outsourcing'
                    ? 'bg-white dark:bg-[#0866FF] text-[#0866FF] dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Fully Managed Outsourcing
              </button>
            </div>

            {errorMsg && (
              <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs font-semibold">
                {errorMsg}
              </div>
            )}

            {/* Consultation Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1.5">
                    Your Name
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="e.g. Marcus Sterling"
                      className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0866FF]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1.5">
                    Work Email
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="email"
                      required
                      value={workEmail}
                      onChange={(e) => setWorkEmail(e.target.value)}
                      placeholder="marcus@enterprise.com"
                      className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0866FF]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1.5">
                    Phone Number
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+234 915 848 2622"
                      className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0866FF]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1.5">
                    Company &amp; Headcount
                  </label>
                  <div className="relative">
                    <Building2 className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      value={companyHeadcount}
                      onChange={(e) => setCompanyHeadcount(e.target.value)}
                      placeholder="Acme Corp (~120 people)"
                      className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0866FF]"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1.5">
                  How can our specialists assist you?
                </label>
                <textarea
                  rows={5}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder={placeholderText}
                  className="w-full min-h-[126px] px-3.5 py-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm leading-relaxed text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0866FF] resize-y"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3.5 px-5 rounded-xl bg-[#0866FF] hover:bg-[#0652CC] text-white font-extrabold text-sm shadow-lg shadow-[#0866FF]/25 flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                <Send className="w-4 h-4 text-[#B7F000]" />
                <span>Request Expert Consultation</span>
              </button>

              <div className="pt-1 flex items-center justify-center gap-2 text-xs text-slate-500 dark:text-slate-400 font-medium">
                <Briefcase className="w-3.5 h-3.5 text-[#84CC16] shrink-0" />
                <span>Direct access to certified Accountants Consultants &amp; Payroll Managers</span>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );

  if (typeof document === 'undefined') return modalNode;
  return createPortal(modalNode, document.body);
};
