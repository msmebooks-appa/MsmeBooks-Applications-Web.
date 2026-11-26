import React, { useState } from 'react';
import { Bell, BellRing, X, Mail, DollarSign, CheckCircle2, Trash2, Sparkles } from 'lucide-react';
import { TemplateItem, CurrencyCode, PriceAlert } from '../types/marketplace';
import { formatCurrency } from '../utils/currency';
import { CURRENCIES } from '../data/mockData';

interface PriceAlertModalProps {
  template: TemplateItem;
  selectedCurrency: CurrencyCode;
  existingAlert?: PriceAlert;
  defaultEmail?: string;
  onSaveAlert: (email: string, thresholdPriceUSD: number) => void;
  onDeleteAlert?: (templateId: string) => void;
  onClose: () => void;
}

export const PriceAlertModal: React.FC<PriceAlertModalProps> = ({
  template,
  selectedCurrency,
  existingAlert,
  defaultEmail = 'msmesbooks@gmail.com',
  onSaveAlert,
  onDeleteAlert,
  onClose,
}) => {
  const suggestedDefaultUSD = existingAlert
    ? existingAlert.thresholdPriceUSD
    : template.isFree
    ? 0
    : Math.max(5, Math.round(template.priceUSD * 0.8));

  const [email, setEmail] = useState<string>(existingAlert?.email || defaultEmail);
  const [thresholdUSD, setThresholdUSD] = useState<string>(String(suggestedDefaultUSD));
  const [error, setError] = useState<string | null>(null);

  const currencyConfig = CURRENCIES[selectedCurrency] || CURRENCIES.USD;
  const parsedThreshold = Number(thresholdUSD);
  const isValidEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!isValidEmail) {
      setError('Please enter a valid email address for price notifications.');
      return;
    }

    if (Number.isNaN(parsedThreshold) || parsedThreshold < 0) {
      setError('Please enter a valid target price.');
      return;
    }

    if (!template.isFree && parsedThreshold >= template.priceUSD) {
      setError(
        `Target price should be lower than the current price ($${template.priceUSD} USD).`
      );
      return;
    }

    onSaveAlert(email.trim(), Number(parsedThreshold.toFixed(2)));
  };

  const presetPercentages = [15, 25, 40];

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 animate-fade-in"
      onClick={onClose}
    >
      <div
        className="bg-white dark:bg-[#0F172A] rounded-3xl shadow-2xl max-w-md w-full border border-slate-200 dark:border-slate-800 overflow-hidden transition-colors"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="price-alert-modal-title"
      >
        {/* Top Header */}
        <div className="px-6 py-4 bg-slate-50 dark:bg-[#0B1120] border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-blue-100 dark:bg-blue-950/60 text-[#0F52BA] dark:text-blue-400 flex items-center justify-center">
              {existingAlert ? (
                <BellRing className="w-4.5 h-4.5 text-[#0F52BA] dark:text-blue-400" />
              ) : (
                <Bell className="w-4.5 h-4.5 text-[#0F52BA] dark:text-blue-400" />
              )}
            </div>
            <div>
              <h3 id="price-alert-modal-title" className="text-sm font-extrabold text-slate-900 dark:text-white">
                {existingAlert ? 'Manage Price Alert' : 'Set Price Drop Alert'}
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Instant notification when this template hits your budget
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-200/70 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            aria-label="Close price alert modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {/* Template Preview Snippet */}
          <div className="flex items-center gap-3 p-3 rounded-2xl bg-slate-50 dark:bg-[#1E293B]/60 border border-slate-200/80 dark:border-slate-700">
            <img
              src={template.thumbnail}
              alt={template.title}
              className="w-14 h-12 rounded-xl object-cover border border-slate-200 dark:border-slate-700 shrink-0"
            />
            <div className="min-w-0 flex-1">
              <h4 className="text-xs font-bold text-slate-900 dark:text-white truncate">{template.title}</h4>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">{template.vendor.name}</p>
              <div className="mt-1 flex items-center gap-2">
                <span className="text-xs font-black text-[#0F52BA] dark:text-blue-400">
                  Current: {template.isFree ? 'Free' : formatCurrency(template.priceUSD, selectedCurrency)}
                </span>
                {!template.isFree && selectedCurrency !== 'USD' && (
                  <span className="text-[10px] text-slate-400">(${template.priceUSD} USD)</span>
                )}
              </div>
            </div>
          </div>

          {template.isFree ? (
            <div className="p-4 rounded-2xl bg-lime-50 dark:bg-lime-950/30 border border-lime-200 dark:border-lime-800 text-xs text-lime-900 dark:text-lime-200 space-y-2">
              <div className="flex items-center gap-2 font-bold">
                <CheckCircle2 className="w-4 h-4 text-lime-700 dark:text-[#84CC16] shrink-0" />
                <span>This template is already 100% Free!</span>
              </div>
              <p className="text-[11px] text-lime-800 dark:text-lime-300 leading-relaxed">
                You can install it directly to your MsmeBooks workspace right now at zero cost, or save an email alert in case pricing plans change later.
              </p>
            </div>
          ) : null}

          {/* Email Field */}
          <div className="space-y-1.5">
            <label htmlFor="price-alert-email" className="text-xs font-bold text-slate-800 dark:text-slate-200 block">
              Notification Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="price-alert-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.com"
                className="w-full pl-10 pr-3.5 py-2.5 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#1E293B] focus:outline-hidden focus:ring-2 focus:ring-[#0F52BA]/30 focus:border-[#0F52BA] text-slate-900 dark:text-white"
              />
            </div>
          </div>

          {/* Threshold Price Field */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label htmlFor="price-alert-threshold" className="text-xs font-bold text-slate-800 dark:text-slate-200">
                Notify When Price Drops To or Below (USD)
              </label>
              {!Number.isNaN(parsedThreshold) && parsedThreshold > 0 && selectedCurrency !== 'USD' && (
                <span className="text-[11px] font-semibold text-[#0F52BA] dark:text-blue-400">
                  ≈ {formatCurrency(parsedThreshold, selectedCurrency)} ({currencyConfig.code})
                </span>
              )}
            </div>

            <div className="relative">
              <DollarSign className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="price-alert-threshold"
                type="number"
                min={0}
                step="1"
                required
                value={thresholdUSD}
                onChange={(e) => setThresholdUSD(e.target.value)}
                className="w-full pl-9 pr-14 py-2.5 text-sm font-bold rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#1E293B] focus:outline-hidden focus:ring-2 focus:ring-[#0F52BA]/30 focus:border-[#0F52BA] text-slate-900 dark:text-white"
              />
              <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">
                USD
              </span>
            </div>

            {/* Quick Discount Target Chips */}
            {!template.isFree && (
              <div className="flex items-center gap-2 pt-1">
                <span className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">Quick targets:</span>
                {presetPercentages.map((pct) => {
                  const target = Math.max(1, Math.round(template.priceUSD * (1 - pct / 100)));
                  const isSelected = Number(thresholdUSD) === target;
                  return (
                    <button
                      key={pct}
                      type="button"
                      onClick={() => setThresholdUSD(String(target))}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-[#0F52BA] text-white border-[#0F52BA]'
                          : 'bg-slate-50 dark:bg-[#1E293B] hover:bg-blue-50 dark:hover:bg-blue-950/50 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      -{pct}% (${target})
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {error && (
            <div className="p-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-xs font-semibold text-rose-700 dark:text-rose-300">
              {error}
            </div>
          )}

          {/* Footer Buttons */}
          <div className="pt-2 flex items-center gap-2.5">
            {existingAlert && onDeleteAlert && (
              <button
                type="button"
                onClick={() => {
                  onDeleteAlert(template.id);
                  onClose();
                }}
                className="px-3.5 py-2.5 bg-rose-50 dark:bg-rose-950/40 hover:bg-rose-100 dark:hover:bg-rose-900/50 text-rose-700 dark:text-rose-300 text-xs font-bold rounded-xl border border-rose-200 dark:border-rose-800 flex items-center gap-1.5 transition-colors cursor-pointer"
                title="Remove price alert"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Remove</span>
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold rounded-xl transition-colors cursor-pointer"
            >
              Cancel
            </button>

            <button
              type="submit"
              className="flex-1 py-2.5 px-4 bg-[#0F52BA] hover:bg-[#0A3D91] text-white text-xs font-bold rounded-xl shadow-md flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#84CC16]" />
              <span>{existingAlert ? 'Update Price Alert' : 'Activate Price Alert'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
