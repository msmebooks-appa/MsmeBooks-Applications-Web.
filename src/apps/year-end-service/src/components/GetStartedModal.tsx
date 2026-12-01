import React, { useState } from 'react';
import { 
  X, 
  CheckCircle2, 
  Building2, 
  Mail, 
  User, 
  Phone, 
  Globe, 
  Sparkles, 
  ArrowRight,
  ShieldCheck
} from 'lucide-react';
import { CurrencyCode } from '../types';
import { CURRENCIES } from '../data/currencies';
import { useLanguage } from '../context/LanguageContext';

interface GetStartedModalProps {
  isOpen: boolean;
  onClose: () => void;
  prefilledPlan?: string;
  selectedCurrency: CurrencyCode;
}

export const GetStartedModal: React.FC<GetStartedModalProps> = ({
  isOpen,
  onClose,
  prefilledPlan,
  selectedCurrency,
}) => {
  const { t } = useLanguage();
  const [businessName, setBusinessName] = useState('');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [country, setCountry] = useState('Nigeria');
  const [role, setRole] = useState<'business_owner' | 'accountant'>('business_owner');
  const [industry, setIndustry] = useState('Retail & FMCG');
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
        className="relative w-full max-w-lg rounded-3xl bg-white dark:bg-[#0b1424] shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden transition-colors duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Top Bar */}
        <div className="bg-[#0866FF] dark:bg-[#0d1a33] text-white px-6 py-4 flex items-center justify-between border-b border-transparent dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#84cc16] text-[#0866FF] flex items-center justify-center font-bold text-sm">
              MB
            </div>
            <div>
              <h3 className="font-bold text-sm">{t('modals.getStartedTitle')}</h3>
              <p className="text-[11px] text-slate-300">{t('modals.getStartedSubtitle')}</p>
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

        {/* Modal Body */}
        <div className="p-6">
          {submitted ? (
            <div className="py-6 text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-8 h-8 text-[#84cc16]" />
              </div>
              <h4 className="text-xl font-bold text-slate-900 dark:text-white font-display">
                Welcome to MsmeBooks, {fullName || 'Founder'}!
              </h4>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 max-w-sm mx-auto leading-relaxed">
                Your workspace for <strong className="text-[#0866FF] dark:text-[#38bdf8]">{businessName || 'Your Business'}</strong> is ready. 
                We have initialized your Chart of Accounts tailored for {country} ({industry}).
              </p>

              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-850 dark:bg-[#0e192d] border border-slate-200 dark:border-slate-700 text-xs text-left space-y-1.5">
                <div className="font-bold text-slate-900 dark:text-slate-100">Next Steps:</div>
                <div className="text-slate-600 dark:text-slate-300 flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#84cc16]" />
                  <span>Check your email ({email || 'your registered address'}) for instant login credentials.</span>
                </div>
                <div className="text-slate-600 dark:text-slate-300 flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#84cc16]" />
                  <span>Bank feeds can be connected right inside the setup wizard.</span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleResetAndClose}
                className="w-full py-3.5 rounded-xl bg-[#0866FF] dark:bg-blue-600 hover:bg-[#0652CC] dark:hover:bg-blue-500 text-white font-bold text-xs sm:text-sm shadow-md transition-all"
              >
                Go to Live Dashboard
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {prefilledPlan && (
                <div className="p-2.5 rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900/60 text-xs text-[#0866FF] dark:text-blue-300 flex items-center justify-between font-semibold">
                  <span>Selected Configuration:</span>
                  <span className="font-bold text-emerald-800 dark:text-[#84cc16]">{prefilledPlan}</span>
                </div>
              )}

              {/* Role Toggle */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  I am a:
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setRole('business_owner')}
                    className={`py-2 px-3 rounded-xl text-xs font-bold border transition-all ${
                      role === 'business_owner'
                        ? 'bg-[#0866FF] dark:bg-blue-600 text-white border-[#0866FF] dark:border-blue-500 shadow-xs'
                        : 'bg-slate-50 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-750'
                    }`}
                  >
                    Business Owner / SME
                  </button>
                  <button
                    type="button"
                    onClick={() => setRole('accountant')}
                    className={`py-2 px-3 rounded-xl text-xs font-bold border transition-all ${
                      role === 'accountant'
                        ? 'bg-[#0866FF] dark:bg-blue-600 text-white border-[#0866FF] dark:border-blue-500 shadow-xs'
                        : 'bg-slate-50 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-750'
                    }`}
                  >
                    Accountant / Consultant
                  </button>
                </div>
              </div>

              {/* Business Name */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Business or Practice Name *
                </label>
                <div className="relative">
                  <Building2 className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    placeholder="e.g. Lagos Retail Group or Apex Advisory"
                    value={businessName}
                    onChange={(e) => setBusinessName(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 bg-slate-50 dark:bg-slate-800/90 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 text-xs focus:outline-none focus:border-[#0866FF] dark:focus:border-blue-400 focus:bg-white dark:focus:bg-slate-800"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Full Name */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Your Name *
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      placeholder="e.g. Samuel Adeleke"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full pl-9 pr-3 py-2 bg-slate-50 dark:bg-slate-800/90 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 text-xs focus:outline-none focus:border-[#0866FF] dark:focus:border-blue-400 focus:bg-white dark:focus:bg-slate-800"
                    />
                  </div>
                </div>

                {/* Country */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Country of Operation
                  </label>
                  <select
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800/90 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 text-xs focus:outline-none focus:border-[#0866FF] dark:focus:border-blue-400 focus:bg-white dark:focus:bg-slate-800"
                  >
                    <option value="Nigeria">🇳🇬 Nigeria (FIRS & VAT)</option>
                    <option value="Kenya">🇰🇪 Kenya (KRA & eTIMS)</option>
                    <option value="Ghana">🇬🇭 Ghana (GRA & VAT)</option>
                    <option value="South Africa">🇿🇦 South Africa (SARS)</option>
                    <option value="Rwanda">🇷🇼 Rwanda (RRA)</option>
                    <option value="Uganda">🇺🇬 Uganda (URA)</option>
                    <option value="Other">🌍 Other African Market</option>
                  </select>
                </div>
              </div>

              {/* Work Email */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Work Email Address *
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    placeholder="samuel@business.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 bg-slate-50 dark:bg-slate-800/90 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 text-xs focus:outline-none focus:border-[#0866FF] dark:focus:border-blue-400 focus:bg-white dark:focus:bg-slate-800"
                  />
                </div>
              </div>

              {/* Submit CTA */}
              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full py-3.5 rounded-xl bg-[#84cc16] hover:bg-[#74b810] text-[#0866FF] font-extrabold text-xs sm:text-sm shadow-md flex items-center justify-center gap-2 transition-all"
                >
                  <span>{t('modals.submitBtn')}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              <div className="text-[10px] text-center text-slate-400 dark:text-slate-500">
                By registering, you agree to MsmeBooks Terms of Service. No credit card required.
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
