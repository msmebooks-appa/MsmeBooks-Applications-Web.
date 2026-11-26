import React from 'react';
import {
  X,
  Scale,
  ArrowRight,
  Trash2,
  Star,
  Check,
  Plus,
  Layers,
  Eye,
} from 'lucide-react';
import { CurrencyCode, TemplateItem } from '../types/marketplace';
import { formatCurrency } from '../utils/currency';

interface CompareSideDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  selectedTemplates: TemplateItem[];
  allTemplates: TemplateItem[];
  selectedCurrency: CurrencyCode;
  onAddTemplate: (template: TemplateItem) => void;
  onRemoveTemplate: (templateId: string) => void;
  onClearAll: () => void;
  onOpenFullCompare: () => void;
  onViewDetails: (template: TemplateItem) => void;
}

export const CompareSideDrawer: React.FC<CompareSideDrawerProps> = ({
  isOpen,
  onClose,
  selectedTemplates,
  allTemplates,
  selectedCurrency,
  onAddTemplate,
  onRemoveTemplate,
  onClearAll,
  onOpenFullCompare,
  onViewDetails,
}) => {
  if (!isOpen) return null;

  const selectedIds = new Set(selectedTemplates.map((t) => t.id));
  const quickSuggestions = allTemplates
    .filter((t) => !selectedIds.has(t.id))
    .slice(0, 3);

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex justify-end animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-label="Quick Compare Side Drawer"
      onClick={onClose}
    >
      <aside
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md bg-white dark:bg-[#0F172A] h-full shadow-2xl border-l border-slate-200 dark:border-slate-800 flex flex-col"
      >
        {/* Header */}
        <div className="px-5 py-4 bg-slate-50 dark:bg-[#0B1120] border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-[#0F52BA] text-white flex items-center justify-center shrink-0">
              <Scale className="w-4 h-4 text-[#84CC16]" />
            </div>
            <div className="min-w-0">
              <h3 className="text-sm font-extrabold text-slate-900 dark:text-white truncate">
                Quick Compare ({selectedTemplates.length}/3)
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Compare pricing, MsmeBooks modules &amp; response SLA
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close comparison drawer"
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Drawer Scroll Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {selectedTemplates.length === 0 ? (
            <div className="py-12 px-4 text-center rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 space-y-2">
              <Scale className="w-8 h-8 text-slate-400 mx-auto" />
              <p className="text-xs font-bold text-slate-700 dark:text-slate-200">
                Comparison pool is empty
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Click &ldquo;Quick Compare&rdquo; on any template card or add one below.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {selectedTemplates.map((tpl) => (
                <div
                  key={tpl.id}
                  className="p-3.5 rounded-2xl bg-slate-50 dark:bg-[#1E293B]/75 border border-slate-200 dark:border-slate-700 space-y-2.5"
                >
                  <div className="flex items-start gap-3">
                    <img
                      src={tpl.thumbnail}
                      alt={tpl.title}
                      className="w-16 h-14 rounded-xl object-cover border border-slate-200 dark:border-slate-700 shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] font-bold text-[#0F52BA] dark:text-sky-400 truncate">
                          {tpl.industry}
                        </span>
                        <button
                          type="button"
                          onClick={() => onRemoveTemplate(tpl.id)}
                          aria-label={`Remove ${tpl.title}`}
                          className="p-1 rounded-md text-slate-400 hover:text-rose-500 hover:bg-white dark:hover:bg-slate-800 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <h4 className="text-xs font-extrabold text-slate-900 dark:text-white line-clamp-1">
                        {tpl.title}
                      </h4>
                      <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px]">
                        <span className="font-black text-slate-900 dark:text-white">
                          {tpl.isFree ? 'Free' : formatCurrency(tpl.priceUSD, selectedCurrency)}
                        </span>
                        <span className="text-slate-400">•</span>
                        <span className="inline-flex items-center gap-0.5 font-bold text-slate-700 dark:text-slate-200">
                          <Star className="w-3 h-3 text-amber-500 fill-amber-500" />
                          {tpl.rating}
                        </span>
                        <span className="text-slate-400">•</span>
                        <span className="text-slate-500 dark:text-slate-400">
                          Reply: {tpl.vendor.averageResponseTime || '1.8 hrs'}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Quick module preview & View link */}
                  <div className="pt-2 border-t border-slate-200/70 dark:border-slate-700 flex items-center justify-between gap-2">
                    <div className="flex flex-wrap gap-1 min-w-0">
                      {tpl.compatibleModules.slice(0, 2).map((mod) => (
                        <span
                          key={mod}
                          className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-[10px] font-semibold text-slate-600 dark:text-slate-300"
                        >
                          <Check className="w-2.5 h-2.5 text-emerald-600" />
                          <span>{mod.replace('MsmeBooks ', '')}</span>
                        </span>
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onViewDetails(tpl);
                      }}
                      className="text-[11px] font-bold text-[#0F52BA] dark:text-[#84CC16] hover:underline inline-flex items-center gap-1 shrink-0 cursor-pointer"
                    >
                      <Eye className="w-3 h-3" />
                      <span>Specs</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Add another template quickly if fewer than 3 */}
          {selectedTemplates.length < 3 && quickSuggestions.length > 0 && (
            <div className="pt-2 border-t border-slate-200 dark:border-slate-800 space-y-2.5">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-[#0F52BA] dark:text-[#84CC16]" />
                <span>Add Another to Compare ({3 - selectedTemplates.length} slots left)</span>
              </span>
              <div className="space-y-2">
                {quickSuggestions.map((item) => (
                  <div
                    key={item.id}
                    className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-slate-800 dark:text-slate-100 truncate">
                        {item.title}
                      </p>
                      <span className="text-[10px] text-slate-500 dark:text-slate-400">
                        {item.industry} ·{' '}
                        {item.isFree ? 'Free' : formatCurrency(item.priceUSD, selectedCurrency)}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onAddTemplate(item)}
                      className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-[#0F52BA] hover:text-white text-slate-700 dark:text-slate-200 text-[11px] font-bold inline-flex items-center gap-1 shrink-0 transition-colors cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                      <span>Add</span>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="p-5 bg-slate-50 dark:bg-[#0B1120] border-t border-slate-200 dark:border-slate-800 flex items-center gap-2.5 shrink-0">
          {selectedTemplates.length > 0 && (
            <button
              type="button"
              onClick={onClearAll}
              className="px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-300 hover:text-rose-600 dark:hover:text-rose-400 cursor-pointer"
            >
              Clear
            </button>
          )}
          <button
            type="button"
            disabled={selectedTemplates.length === 0}
            onClick={() => {
              onClose();
              onOpenFullCompare();
            }}
            className="flex-1 py-2.5 px-4 rounded-xl bg-[#0F52BA] hover:bg-[#0A3D91] disabled:opacity-45 text-white text-xs font-black shadow-md flex items-center justify-center gap-2 cursor-pointer transition-colors"
          >
            <span>Open Side-by-Side Matrix</span>
            <ArrowRight className="w-4 h-4 text-[#84CC16]" />
          </button>
        </div>
      </aside>
    </div>
  );
};
