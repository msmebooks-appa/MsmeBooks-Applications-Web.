import React, { useState, useMemo } from 'react';
import {
  X,
  Layers,
  Check,
  Sparkles,
  ArrowRight,
  Percent,
  ShoppingBag,
  Tag,
  Star,
} from 'lucide-react';
import { TemplateItem, CurrencyCode, CartItem, BundleSummaryInfo } from '../types/marketplace';
import { formatCurrency } from '../utils/currency';
import { calculateBundlePricing } from '../utils/bundle';

interface BundleBuilderModalProps {
  isOpen: boolean;
  onClose: () => void;
  templates: TemplateItem[];
  selectedCurrency: CurrencyCode;
  initialSelectedIds?: string[];
  onCheckoutBundle: (items: CartItem[], bundleInfo: BundleSummaryInfo) => void;
}

export const BundleBuilderModal: React.FC<BundleBuilderModalProps> = ({
  isOpen,
  onClose,
  templates,
  selectedCurrency,
  initialSelectedIds = [],
  onCheckoutBundle,
}) => {
  const paidTemplates = useMemo(
    () => templates.filter((t) => !t.isFree),
    [templates]
  );

  const [selectedIds, setSelectedIds] = useState<string[]>(() => {
    const valid = initialSelectedIds.filter((id) => paidTemplates.some((t) => t.id === id));
    if (valid.length > 0) return valid;
    return paidTemplates.slice(0, 2).map((t) => t.id);
  });

  const [licenseTier, setLicenseTier] = useState<'single' | 'agency' | 'lifetime'>('single');

  React.useEffect(() => {
    if (isOpen && initialSelectedIds.length > 0) {
      const valid = initialSelectedIds.filter((id) => paidTemplates.some((t) => t.id === id));
      if (valid.length > 0) {
        setSelectedIds(valid);
      }
    }
  }, [isOpen, initialSelectedIds, paidTemplates]);

  if (!isOpen) return null;

  const toggleTemplate = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const bundleItems: CartItem[] = selectedIds
    .map((id) => paidTemplates.find((t) => t.id === id))
    .filter((t): t is TemplateItem => Boolean(t))
    .map((template) => {
      let priceInUSD = template.priceUSD;
      if (licenseTier === 'agency') priceInUSD = Math.round(template.priceUSD * 2.5);
      if (licenseTier === 'lifetime') priceInUSD = Math.round(template.priceUSD * 4.2);
      return {
        template,
        licenseType: licenseTier,
        priceInUSD,
      };
    });

  const bundleSummary = calculateBundlePricing(bundleItems);
  const netTotalUSD = Math.max(0, bundleSummary.originalTotalUSD - bundleSummary.discountAmountUSD);
  const itemsNeededForMax = Math.max(0, 3 - bundleItems.length);

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 animate-fade-in">
      <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl max-w-5xl w-full max-h-[90vh] flex flex-col overflow-hidden border border-slate-200 dark:border-slate-800">
        {/* Top Header */}
        <div className="px-6 py-4 bg-gradient-to-r from-[#0A3D91] to-[#0F52BA] text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#84CC16] text-[#0A3D91] flex items-center justify-center shadow-md">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-extrabold text-base sm:text-lg text-white">
                  Custom Bundle Builder
                </h3>
                <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-[#84CC16] text-[#0A3D91]">
                  Save up to 20%
                </span>
              </div>
              <p className="text-xs text-blue-100">
                Select 2 templates for 10% off, or 3+ templates to unlock the maximum 20% Bundle Discount.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
            aria-label="Close Bundle Builder"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Bundle Tier Progress Strip */}
        <div className="px-6 py-3 bg-slate-50 dark:bg-slate-950/70 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 text-xs">
            <span
              className={`px-2.5 py-1 rounded-lg font-bold border ${
                bundleItems.length >= 2
                  ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border-emerald-300 dark:border-emerald-700'
                  : 'bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-700'
              }`}
            >
              2 Items = 10% Off
            </span>
            <span
              className={`px-2.5 py-1 rounded-lg font-bold border ${
                bundleItems.length >= 3
                  ? 'bg-[#84CC16]/25 text-[#4D7C0F] dark:text-[#84CC16] border-[#84CC16]'
                  : 'bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-700'
              }`}
            >
              3+ Items = 20% Off
            </span>
            <span className="text-slate-600 dark:text-slate-300 font-medium hidden md:inline">
              {itemsNeededForMax === 0
                ? '🎉 Maximum 20% bundle discount unlocked!'
                : `Add ${itemsNeededForMax} more template${itemsNeededForMax > 1 ? 's' : ''} to unlock 20% off`}
            </span>
          </div>

          {/* License Selector for Bundle */}
          <div className="flex items-center gap-2 text-xs">
            <span className="font-semibold text-slate-600 dark:text-slate-400">Bundle License:</span>
            <select
              value={licenseTier}
              onChange={(e) => setLicenseTier(e.target.value as 'single' | 'agency' | 'lifetime')}
              aria-label="Select bundle license tier"
              className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100 font-bold text-xs cursor-pointer"
            >
              <option value="single">Single Store</option>
              <option value="agency">Multi-Store Agency (5 Sites)</option>
              <option value="lifetime">Corporate Lifetime</option>
            </select>
          </div>
        </div>

        {/* Main Split Content */}
        <div className="flex-1 overflow-y-auto p-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left 2 Columns: Selectable Template Grid */}
          <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-3 content-start">
            {paidTemplates.map((tpl) => {
              const isSelected = selectedIds.includes(tpl.id);
              let unitPrice = tpl.priceUSD;
              if (licenseTier === 'agency') unitPrice = Math.round(tpl.priceUSD * 2.5);
              if (licenseTier === 'lifetime') unitPrice = Math.round(tpl.priceUSD * 4.2);

              return (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => toggleTemplate(tpl.id)}
                  className={`p-3 rounded-2xl border text-left transition-all flex items-start gap-3 cursor-pointer ${
                    isSelected
                      ? 'bg-blue-50/80 dark:bg-blue-950/40 border-[#0F52BA] dark:border-blue-500 ring-2 ring-[#0F52BA]/20 shadow-sm'
                      : 'bg-white dark:bg-slate-800/70 border-slate-200 dark:border-slate-700 hover:border-blue-300 dark:hover:border-slate-600'
                  }`}
                >
                  <img
                    src={tpl.thumbnail}
                    alt={tpl.title}
                    className="w-16 h-16 rounded-xl object-cover shrink-0 border border-slate-200 dark:border-slate-700"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-[10px] font-bold text-[#0F52BA] dark:text-sky-400 uppercase tracking-wide truncate">
                        {tpl.industry}
                      </span>
                      <span
                        className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 border ${
                          isSelected
                            ? 'bg-[#0F52BA] border-[#0F52BA] text-white'
                            : 'bg-slate-100 dark:bg-slate-900 border-slate-300 dark:border-slate-600'
                        }`}
                      >
                        {isSelected && <Check className="w-3.5 h-3.5 text-[#84CC16]" />}
                      </span>
                    </div>
                    <h4 className="text-xs font-bold text-slate-900 dark:text-white line-clamp-1 mt-0.5">
                      {tpl.title}
                    </h4>
                    <div className="mt-1 flex items-center gap-2 text-[11px]">
                      <span className="font-black text-slate-900 dark:text-slate-100">
                        {formatCurrency(unitPrice, selectedCurrency)}
                      </span>
                      <span className="flex items-center gap-0.5 text-amber-500 font-semibold">
                        <Star className="w-3 h-3 fill-amber-500" />
                        {tpl.rating}
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right Column: Live Bundle Summary Sidebar */}
          <div className="bg-slate-50 dark:bg-slate-950/80 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 flex flex-col justify-between h-fit sticky top-0 space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <ShoppingBag className="w-4 h-4 text-[#0F52BA] dark:text-[#84CC16]" />
                  <span>Your Bundle Pack</span>
                </h4>
                <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-blue-100 dark:bg-blue-950 text-[#0F52BA] dark:text-sky-300">
                  {bundleItems.length} selected
                </span>
              </div>

              {bundleItems.length === 0 ? (
                <p className="text-xs text-slate-500 dark:text-slate-400 py-6 text-center">
                  Select at least 2 paid templates to build a discounted bundle.
                </p>
              ) : (
                <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                  {bundleItems.map((item) => (
                    <div
                      key={item.template.id}
                      className="flex items-center justify-between gap-2 text-xs bg-white dark:bg-slate-900 p-2 rounded-xl border border-slate-200/80 dark:border-slate-800"
                    >
                      <span className="font-semibold text-slate-800 dark:text-slate-200 truncate">
                        {item.template.title}
                      </span>
                      <span className="font-bold text-slate-900 dark:text-white shrink-0">
                        {formatCurrency(item.priceInUSD, selectedCurrency)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2 text-xs">
              <div className="flex justify-between text-slate-600 dark:text-slate-400">
                <span>Standalone Value</span>
                <span className="font-semibold text-slate-900 dark:text-slate-200">
                  {formatCurrency(bundleSummary.originalTotalUSD, selectedCurrency)}
                </span>
              </div>

              <div className="flex justify-between items-center text-emerald-700 dark:text-[#84CC16] font-bold">
                <span className="flex items-center gap-1">
                  <Percent className="w-3.5 h-3.5" />
                  <span>Bundle Discount ({bundleSummary.discountPercent}%)</span>
                </span>
                <span>
                  -{formatCurrency(bundleSummary.discountAmountUSD, selectedCurrency)}
                </span>
              </div>

              <div className="flex justify-between items-baseline pt-2 border-t border-slate-200 dark:border-slate-800">
                <span className="text-sm font-black text-slate-900 dark:text-white">Bundle Total</span>
                <span className="text-lg font-black text-[#0F52BA] dark:text-sky-400">
                  {formatCurrency(netTotalUSD, selectedCurrency)}
                </span>
              </div>

              <button
                type="button"
                disabled={bundleItems.length === 0}
                onClick={() => onCheckoutBundle(bundleItems, bundleSummary)}
                className="mt-2 w-full py-3 bg-[#0F52BA] hover:bg-[#0A3D91] disabled:bg-slate-300 dark:disabled:bg-slate-700 text-white text-xs font-black rounded-xl shadow-lg flex items-center justify-center gap-2 transition-all cursor-pointer disabled:cursor-not-allowed"
              >
                <Sparkles className="w-4 h-4 text-[#84CC16]" />
                <span>
                  Checkout Bundle ({bundleItems.length} {bundleItems.length === 1 ? 'Item' : 'Items'})
                </span>
                <ArrowRight className="w-4 h-4 text-[#84CC16]" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
