import React, { useEffect, useState } from 'react';
import {
  X,
  Send,
  CheckCircle2,
  Headphones,
  MessageCircle,
  ShieldCheck,
  ArrowRight,
  Building2,
  Mail,
  Phone,
  User,
  Globe,
} from 'lucide-react';
import {
  OPEN_SUPPORT_MODAL_EVENT,
  OpenSupportModalOptions,
  consumePendingSupportModal,
} from './supportModalBus';

const SUPPORT_ENQUIRY_TYPES = [
  'Technical & Software Support',
  'Pricing & Subscriptions',
  'Partner & Reseller Support',
  'PayTerminal Hardware Support',
  'Accounting & Bookkeeping',
  'General Enquiry',
  'Enterprise & Multi-Branch',
  'Billing & Invoicing',
];

const SUPPORT_COUNTRIES = [
  { name: 'Nigeria', dial: '+234' },
  { name: 'Kenya', dial: '+254' },
  { name: 'Ghana', dial: '+233' },
  { name: 'South Africa', dial: '+27' },
  { name: 'Rwanda', dial: '+250' },
  { name: 'Tanzania', dial: '+255' },
  { name: 'Uganda', dial: '+256' },
  { name: 'Zambia', dial: '+260' },
  { name: 'Egypt', dial: '+20' },
  { name: "Côte d'Ivoire", dial: '+225' },
  { name: 'Senegal', dial: '+221' },
  { name: 'Cameroon', dial: '+237' },
  { name: 'United States', dial: '+1' },
  { name: 'United Kingdom', dial: '+44' },
  { name: 'Canada', dial: '+1' },
  { name: 'Other / Global', dial: '+' },
];

const SUPPORT_INDUSTRIES = [
  'Retail Store & Supermarket',
  'Wholesale & Distribution',
  'Restaurant, Bar & Hospitality',
  'Pharmacy & Healthcare',
  'Fashion, Textiles & E-Commerce',
  'Accounting, Audit & Tax Practice',
  'IT, Software & POS Reseller',
  'Manufacturing & Logistics',
  'Professional & Corporate Services',
  'Other Industry',
];

interface GlobalSupportModalProps {
  onNavigate?: (to: string) => void;
}

export const GlobalSupportModal: React.FC<GlobalSupportModalProps> = ({ onNavigate }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [ticketRef, setTicketRef] = useState('');
  const [fullName, setFullName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [email, setEmail] = useState('');
  const [country, setCountry] = useState('Nigeria');
  const [dialCode, setDialCode] = useState('+234');
  const [phone, setPhone] = useState('');
  const [industry, setIndustry] = useState(SUPPORT_INDUSTRIES[0]);
  const [enquiryType, setEnquiryType] = useState(SUPPORT_ENQUIRY_TYPES[0]);
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [consent, setConsent] = useState(true);

  useEffect(() => {
    const openWithDetail = (detail: OpenSupportModalOptions) => {
      if (detail.enquiryType && SUPPORT_ENQUIRY_TYPES.includes(detail.enquiryType)) {
        setEnquiryType(detail.enquiryType);
      } else {
        setEnquiryType(SUPPORT_ENQUIRY_TYPES[0]);
      }
      setSubmitted(false);
      setIsOpen(true);
    };
    const onOpen = (e: Event) => {
      consumePendingSupportModal();
      openWithDetail((e as CustomEvent<OpenSupportModalOptions>).detail || {});
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    window.addEventListener(OPEN_SUPPORT_MODAL_EVENT, onOpen);
    window.addEventListener('keydown', onKey);
    const pending = consumePendingSupportModal();
    if (pending) openWithDetail(pending);
    return () => {
      window.removeEventListener(OPEN_SUPPORT_MODAL_EVENT, onOpen);
      window.removeEventListener('keydown', onKey);
    };
  }, []);

  if (!isOpen) return null;

  const handleCountryChange = (name: string) => {
    setCountry(name);
    const match = SUPPORT_COUNTRIES.find((c) => c.name === name);
    if (match) setDialCode(match.dial);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const ref = `MSME-SUP-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    setTicketRef(ref);
    setSubmitted(true);
  };

  const handleResetAndClose = () => {
    setIsOpen(false);
    setSubmitted(false);
    setFullName('');
    setCompanyName('');
    setEmail('');
    setPhone('');
    setSubject('');
    setMessage('');
  };

  const whatsappText = encodeURIComponent(
    `Hello MsmeBooks Support (${enquiryType}), my name is ${fullName || 'a customer'}${companyName ? ` from ${companyName}` : ''}. ${subject || message || 'I need assistance with MsmeBooks.'}`,
  );

  return (
    <div
      className="fixed inset-0 z-[9600] flex items-center justify-center p-3 sm:p-4 bg-slate-950/70 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="MsmeBooks Main Support Form"
      onClick={() => setIsOpen(false)}
    >
      <div
        className="w-full max-w-2xl bg-white dark:bg-[#0B172B] text-slate-900 dark:text-slate-100 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden flex flex-col max-h-[92vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-[#07235C] via-[#0A3D91] to-[#0866FF] px-6 py-5 text-white flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/15 border border-white/20 flex items-center justify-center shrink-0">
              <Headphones className="w-5 h-5 text-[#B7F000]" />
            </div>
            <div>
              <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#B7F000]">
                MsmeBooks Customer &amp; Technical Support Desk
              </div>
              <h3 className="text-lg sm:text-xl font-extrabold leading-tight">
                Send a Message to Our Support Team
              </h3>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setIsOpen(false)}
            aria-label="Close support form"
            className="w-9 h-9 rounded-xl bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 sm:p-6 overflow-y-auto">
          {submitted ? (
            <div className="py-6 text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-950/70 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-9 h-9" />
              </div>
              <h4 className="text-2xl font-extrabold text-slate-900 dark:text-white">
                Support Ticket Received!
              </h4>
              <p className="text-sm text-slate-600 dark:text-slate-300 max-w-md mx-auto">
                Thank you, <strong>{fullName || 'Valued Client'}</strong>. Your ticket{' '}
                <span className="font-mono font-bold text-[#0866FF] dark:text-[#B7F000]">
                  {ticketRef}
                </span>{' '}
                has been routed to our <strong>{enquiryType}</strong> specialists. Expect a response at{' '}
                <strong>{email}</strong> shortly.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <a
                  href={`https://wa.me/2349052446787?text=${whatsappText}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#25D366] hover:bg-[#1ebe5d] text-slate-950 font-bold text-xs transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Continue on WhatsApp</span>
                </a>
                <button
                  type="button"
                  onClick={handleResetAndClose}
                  className="px-6 py-2.5 rounded-xl bg-[#0866FF] hover:bg-[#0752D4] text-white font-bold text-xs cursor-pointer transition-colors"
                >
                  Done
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4 text-xs sm:text-sm">
              {/* Row 1: Name & Company */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Full Name *
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="e.g. Chinedu Okafor"
                      className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0866FF]"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Company / Business Name *
                  </label>
                  <div className="relative">
                    <Building2 className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      placeholder="e.g. Savannah Retail Ltd"
                      className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0866FF]"
                    />
                  </div>
                </div>
              </div>

              {/* Row 2: Email & Country */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Business Email *
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@company.com"
                      className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0866FF]"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Country / Region *
                  </label>
                  <div className="relative">
                    <Globe className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <select
                      value={country}
                      onChange={(e) => handleCountryChange(e.target.value)}
                      className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0866FF]"
                    >
                      {SUPPORT_COUNTRIES.map((c) => (
                        <option key={c.name} value={c.name}>
                          {c.name} ({c.dial})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* Row 3: Phone & Support Category */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Telephone / WhatsApp Number *
                  </label>
                  <div className="flex gap-1.5">
                    <span className="inline-flex items-center px-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-mono text-xs font-bold shrink-0">
                      {dialCode}
                    </span>
                    <div className="relative flex-1">
                      <Phone className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="803 000 0000"
                        className="w-full pl-8 pr-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0866FF]"
                      />
                    </div>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Enquiry / Support Department *
                  </label>
                  <select
                    value={enquiryType}
                    onChange={(e) => setEnquiryType(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0866FF]"
                  >
                    {SUPPORT_ENQUIRY_TYPES.map((type) => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Row 4: Industry & Subject */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Business Industry
                  </label>
                  <select
                    value={industry}
                    onChange={(e) => setIndustry(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0866FF]"
                  >
                    {SUPPORT_INDUSTRIES.map((ind) => (
                      <option key={ind} value={ind}>
                        {ind}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Subject *
                  </label>
                  <input
                    type="text"
                    required
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="How can we help your business?"
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0866FF]"
                  />
                </div>
              </div>

              {/* Message */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Message / Support Details *
                </label>
                <textarea
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Describe your question, technical issue, billing inquiry, or onboarding request..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0866FF] resize-y min-h-[104px]"
                />
              </div>

              {/* Consent */}
              <label className="flex items-start gap-2.5 text-xs text-slate-600 dark:text-slate-400 cursor-pointer">
                <input
                  type="checkbox"
                  required
                  checked={consent}
                  onChange={(e) => setConsent(e.target.checked)}
                  className="mt-0.5 w-4 h-4 rounded accent-[#0866FF]"
                />
                <span>
                  I agree to MsmeBooks processing this support request under the{' '}
                  <a
                    href="/privacy-policy"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#0866FF] dark:text-[#B7F000] font-semibold underline"
                  >
                    Privacy Policy
                  </a>
                  .
                </span>
              </label>

              {/* Actions */}
              <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                <button
                  type="submit"
                  className="flex-1 inline-flex items-center justify-center gap-2 py-3 px-5 rounded-xl bg-[#0866FF] hover:bg-[#0752D4] text-white font-extrabold text-xs sm:text-sm shadow-lg shadow-blue-600/25 transition-all cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  <span>Submit Support Request</span>
                </button>
                <a
                  href={`https://wa.me/2349052446787?text=${whatsappText}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 hover:bg-emerald-100 dark:hover:bg-emerald-900/70 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 font-bold text-xs transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>WhatsApp Support</span>
                </a>
              </div>

              <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#84CC16]" />
                  <span>Average response under 15 minutes across African hubs</span>
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setIsOpen(false);
                    if (onNavigate) onNavigate('/contact-us');
                    else window.location.href = '/contact-us';
                  }}
                  className="inline-flex items-center gap-1 font-bold text-[#0866FF] dark:text-[#B7F000] hover:underline cursor-pointer"
                >
                  <span>Open Full Contact Us Page</span>
                  <ArrowRight className="w-3 h-3" />
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
