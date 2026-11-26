import React from 'react';
import { Scale, X, ArrowRight, Trash2 } from 'lucide-react';
import { TemplateItem, CurrencyCode } from '../types/marketplace';
import { formatCurrency } from '../utils/currency';

interface CompareFloatingBarProps {
  selectedTemplates: TemplateItem[];
  selectedCurrency: CurrencyCode;
  onRemoveTemplate: (templateId: string) => void;
  onClearAll: () => void;
  onOpenCompareModal: () => void;
}

export const CompareFloatingBar: React.FC<CompareFloatingBarProps> = ({
  selectedTemplates,
  selectedCurrency,
  onRemoveTemplate,
  onClearAll,
  onOpenCompareModal,
}) => {
  if (selectedTemplates.length === 0) return null;

  const slots = [0, 1, 2];

  return (
    <div
      className="fixed bottom-3 inset-x-0 z-40 px-3 sm:px-6 pointer-events-none"
      role="region"
      aria-label="Template comparison dock"
    >
      <div className="max-w-4xl mx-auto bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border border-slate-200 dark:border-slate-700 rounded-2xl shadow-2xl px-3.5 py-2.5 sm:px-5 sm:py-3 pointer-events-auto">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          {/* Selected Slots */}
          <div className="flex items-center gap-2 sm:gap-3 overflow-x-auto pb-0.5 sm:pb-0">
            <div className="flex items-center gap-1.5 shrink-0 pr-1">
              <Scale className="w-4 h-4 text-[#0F52BA] dark:text-[#84CC16]" />
              <span className="text-xs font-extrabold text-slate-900 dark:text-white whitespace-nowrap tabular-nums">
                Compare ({selectedTemplates.length}/3)
              </span>
            </div>

            <div className="flex items-center gap-2 min-w-0">
              {slots.map((slotIndex) => {
                const tpl = selectedTemplates[slotIndex];
                if (!tpl) {
                  return (
                    <div
                      key={`empty-${slotIndex}`}
                      className="hidden md:flex items-center justify-center px-3 py-1.5 rounded-lg border border-dashed border-slate-300 dark:border-slate-700 text-[11px] font-medium text-slate-400 dark:text-slate-500 whitespace-nowrap"
                    >
                      + Select template {slotIndex + 1}
                    </div>
                  );
                }

                return (
                  <div
                    key={tpl.id}
                    className="flex items-center gap-2 pl-1.5 pr-2 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 max-w-[175px] shrink-0"
                  >
                    <img
                      src={tpl.thumbnail}
                      alt={tpl.title}
                      referrerPolicy="no-referrer"
                      className="w-6 h-6 rounded object-cover shrink-0 bg-slate-200 dark:bg-slate-700"
                    />
                    <div className="min-w-0">
                      <p className="text-[11px] font-bold text-slate-800 dark:text-slate-100 truncate">
                        {tpl.title}
                      </p>
                      <p className="text-[10px] text-slate-500 dark:text-slate-400 tabular-nums leading-none">
                        {tpl.isFree ? 'Free' : formatCurrency(tpl.priceUSD, selectedCurrency)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onRemoveTemplate(tpl.id)}
                      aria-label={`Remove ${tpl.title} from comparison`}
                      className="p-0.5 rounded text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-white dark:hover:bg-slate-700 transition-colors cursor-pointer shrink-0"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-2 shrink-0">
            <button
              type="button"
              onClick={onClearAll}
              className="px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear</span>
            </button>

            <button
              type="button"
              onClick={onOpenCompareModal}
              className="px-4 py-2 rounded-xl bg-[#0F52BA] hover:bg-[#0A3D91] text-white text-xs font-extrabold shadow-sm flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Compare Side-by-Side</span>
              <ArrowRight className="w-3.5 h-3.5 text-[#84CC16]" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
