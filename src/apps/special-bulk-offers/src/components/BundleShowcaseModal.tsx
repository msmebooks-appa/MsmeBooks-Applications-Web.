import React, { useState } from 'react';
import { X, Award, Copy, Check, Download, ShieldCheck, Layers, Sparkles } from 'lucide-react';
import { BusinessModule, BillingCycle, BulkDiscountTier, CurrencyConfig } from '../types';
import { formatCurrency } from '../utils/pricingEngine';

interface BundleShowcaseModalProps {
  isOpen: boolean;
  onClose: () => void;
  businessType: string;
  users: number;
  branches: number;
  warehouses: number;
  billingCycle: BillingCycle;
  currency: CurrencyConfig;
  bundledModules: BusinessModule[];
  bulkTier: BulkDiscountTier;
  coverageScore: number;
  totalDiscount: number;
  finalTotal: number;
  onDownloadQuotePDF: () => void;
}

export const BundleShowcaseModal: React.FC<BundleShowcaseModalProps> = ({
  isOpen,
  onClose,
  businessType,
  users,
  branches,
  warehouses,
  billingCycle,
  currency,
  bundledModules,
  bulkTier,
  coverageScore,
  totalDiscount,
  finalTotal,
  onDownloadQuotePDF,
}) => {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const shareSummaryText = [
    `MsmeBooks Custom ERP Bundle — ${businessType}`,
    `Scale: ${users} Users • ${branches} Branch(es) • ${warehouses} Warehouse(s)`,
    `Modules (${bundledModules.length}): ${bundledModules.map((m) => m.name).join(', ')}`,
    `Operational Coverage: ${coverageScore}% | Bulk Tier: ${bulkTier.tierName} (${bulkTier.discountPercentage}% OFF)`,
    `Total Savings: ${formatCurrency(totalDiscount, currency)} | Net ${billingCycle === 'annual' ? 'Annual' : 'Monthly'} Total: ${formatCurrency(finalTotal, currency)}`,
  ].join('\n');

  const handleCopySummary = async () => {
    try {
      await navigator.clipboard.writeText(shareSummaryText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[85] flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-sm animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="bundle-showcase-title"
    >
      <div className="w-full max-w-xl rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-2xl overflow-hidden max-h-[88vh] flex flex-col">
        <div className="px-6 py-5 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-lime-400/20 border border-lime-400/40 flex items-center justify-center">
              <Award className="w-5 h-5 text-lime-400" />
            </div>
            <div>
              <h3 id="bundle-showcase-title" className="text-base font-black">
                Executive Bundle Showcase
              </h3>
              <p className="text-xs text-slate-300">
                Shareable configuration summary for finance & stakeholder sign-off
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close bundle showcase modal"
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-5">
          {/* Metrics Highlight */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="p-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60">
              <div className="text-[11px] font-bold text-emerald-700 dark:text-emerald-300 flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5" /> Coverage
              </div>
              <div className="text-xl font-black text-emerald-900 dark:text-emerald-100 tabular-nums mt-1">
                {coverageScore}%
              </div>
            </div>
            <div className="p-3.5 rounded-2xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800/60">
              <div className="text-[11px] font-bold text-blue-700 dark:text-blue-300 flex items-center gap-1">
                <Layers className="w-3.5 h-3.5" /> Bulk Tier
              </div>
              <div className="text-xl font-black text-blue-900 dark:text-blue-100 tabular-nums mt-1">
                {bulkTier.discountPercentage}% OFF
              </div>
            </div>
            <div className="p-3.5 rounded-2xl bg-slate-900 dark:bg-slate-800 text-white">
              <div className="text-[11px] font-bold text-lime-400 flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5" /> Net Total
              </div>
              <div className="text-lg font-black tabular-nums mt-1">
                {formatCurrency(finalTotal, currency)}
              </div>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-black text-slate-900 dark:text-white">{businessType}</span>
              <span className="font-bold text-emerald-600 dark:text-emerald-400">
                Saved {formatCurrency(totalDiscount, currency)}
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {users} Users • {branches} Branch(es) • {warehouses} Warehouse(s) • Billed{' '}
              {billingCycle}
            </p>
            <div className="flex flex-wrap gap-1.5 pt-2">
              {bundledModules.map((mod) => (
                <span
                  key={mod.id}
                  className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-[11px] font-bold text-slate-700 dark:text-slate-200"
                >
                  {mod.name}
                </span>
              ))}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              onClick={handleCopySummary}
              className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 dark:hover:bg-slate-700 text-white text-xs font-black transition-colors"
            >
              {copied ? <Check className="w-4 h-4 text-lime-400" /> : <Copy className="w-4 h-4" />}
              {copied ? 'Executive Summary Copied!' : 'Copy Share Summary'}
            </button>
            <button
              type="button"
              onClick={onDownloadQuotePDF}
              className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-black shadow-sm transition-colors"
            >
              <Download className="w-4 h-4" />
              Download PDF Quote
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
