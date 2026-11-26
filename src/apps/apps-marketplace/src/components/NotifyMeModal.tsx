import React, { useState, useEffect } from 'react';
import { MarketplaceApp } from '../types/marketplace';
import { DynamicIcon } from './DynamicIcon';
import { X, Bell, CheckCircle2, ShieldCheck, Mail, Sparkles } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

interface NotifyMeModalProps {
  isOpen: boolean;
  app: MarketplaceApp | null;
  onClose: () => void;
  onSuccess: (app: MarketplaceApp, email: string) => void;
  initialEmail?: string;
  isAlreadyNotified?: boolean;
}

export const NotifyMeModal: React.FC<NotifyMeModalProps> = ({
  isOpen,
  app,
  onClose,
  onSuccess,
  initialEmail = 'francis.erikefe@gmail.com',
  isAlreadyNotified = false,
}) => {
  const { t, tCategory } = useLanguage();
  const [email, setEmail] = useState(initialEmail);
  const [wantBeta, setWantBeta] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setEmail(initialEmail);
      setIsSubmitted(isAlreadyNotified);
      setError(null);
      setIsSubmitting(false);
    }
  }, [isOpen, initialEmail, isAlreadyNotified]);

  if (!isOpen || !app) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !email.includes('@') || !email.includes('.')) {
      setError('Please provide a valid work or personal email address.');
      return;
    }

    setError(null);
    setIsSubmitting(true);

    setTimeout(() => {
      setIsSubmitting(false);
      setIsSubmitted(true);
      onSuccess(app, email);
    }, 600);
  };

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 dark:bg-black/75 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-white dark:bg-[#0B152B] rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden text-slate-800 dark:text-slate-100 transition-colors"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="p-5 sm:p-6 border-b border-slate-200 dark:border-slate-800 flex items-start justify-between bg-slate-50/70 dark:bg-[#0E1B36]">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-xl bg-blue-100 dark:bg-blue-950/70 border border-blue-200 dark:border-blue-900/50 flex items-center justify-center text-[#0A58CA] dark:text-[#84CC16] p-2.5 shrink-0">
              <DynamicIcon name={app.iconName} className="w-7 h-7" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-black uppercase tracking-wider bg-amber-100 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-800/80 px-2 py-0.5 rounded-full">
                  Coming Soon
                </span>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  {tCategory(app.category)}
                </span>
              </div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white mt-1">
                {app.name}
              </h2>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-slate-800 rounded-lg transition-colors"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 sm:p-6">
          {isSubmitted ? (
            <div className="text-center py-4 space-y-4">
              <div className="w-14 h-14 rounded-full bg-emerald-100 dark:bg-emerald-950/70 text-emerald-600 dark:text-[#84CC16] border border-emerald-300 dark:border-emerald-800 flex items-center justify-center mx-auto animate-in zoom-in-75 duration-200">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  You&apos;re on the Launch List!
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 max-w-sm mx-auto leading-relaxed">
                  We will send a direct release alert to <strong className="text-slate-900 dark:text-white">{email}</strong> as soon as <span className="font-semibold">{app.name}</span> is published or available for beta trial.
                </p>
              </div>

              <div className="p-3 bg-slate-50 dark:bg-[#0F1B33] border border-slate-200 dark:border-slate-800 rounded-xl text-left text-xs space-y-1 text-slate-600 dark:text-slate-400 max-w-sm mx-auto">
                <div className="flex items-center gap-1.5 text-slate-700 dark:text-slate-300 font-semibold">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#84CC16]" />
                  <span>Notification Guarantee</span>
                </div>
                <p className="text-[11px]">
                  Zero spam. You will only receive official launch notes and compatibility documentation for this integration.
                </p>
              </div>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="w-full sm:w-auto px-6 py-2.5 bg-[#0A58CA] text-white text-xs font-semibold rounded-xl hover:bg-[#07419A] transition-colors"
                >
                  Done
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed mb-3">
                  This tool is currently undergoing security audits and partner beta integration. Sign up to receive an instant email invitation the moment it becomes available for your workspace.
                </p>

                <div className="p-3 bg-blue-50/70 dark:bg-blue-950/40 border border-blue-200/80 dark:border-blue-900/60 rounded-xl flex items-start gap-2.5 text-xs text-blue-950 dark:text-blue-200">
                  <Sparkles className="w-4 h-4 text-[#0A58CA] dark:text-[#84CC16] shrink-0 mt-0.5" />
                  <div className="leading-relaxed text-[11px]">
                    <strong>Developer:</strong> {app.developer.name} · Planned compatibility with MsmeBooks {app.compatibility.minMsmeBooksVersion}.
                  </div>
                </div>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="notify-email"
                  className="block text-xs font-bold text-slate-700 dark:text-slate-200"
                >
                  Notification Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    id="notify-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@yourcompany.com"
                    className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0F1B33] text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0A58CA] dark:focus:ring-[#84CC16]"
                  />
                </div>
                {error && <p className="text-[11px] text-red-500">{error}</p>}
              </div>

              <label className="flex items-start gap-2 text-xs text-slate-600 dark:text-slate-300 cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={wantBeta}
                  onChange={(e) => setWantBeta(e.target.checked)}
                  className="mt-0.5 rounded border-slate-300 dark:border-slate-700 text-[#0A58CA] focus:ring-[#0A58CA]"
                />
                <span className="text-[11px] leading-relaxed">
                  Include me in early beta previews and developer sandbox invites before public release.
                </span>
              </label>

              <div className="pt-2 flex items-center justify-end gap-2.5 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex items-center gap-1.5 px-5 py-2 text-xs font-semibold text-white bg-[#0A58CA] hover:bg-[#07419A] active:bg-[#053275] rounded-xl shadow-2xs transition-all disabled:opacity-75 cursor-pointer"
                >
                  {isSubmitting ? (
                    <>
                      <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span>Adding to Waitlist...</span>
                    </>
                  ) : (
                    <>
                      <Bell className="w-3.5 h-3.5" />
                      <span>Notify Me at Launch</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
