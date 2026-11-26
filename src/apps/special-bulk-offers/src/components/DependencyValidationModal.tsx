import React from 'react';
import { X, GitBranch, CheckCircle2, AlertTriangle, PlusCircle } from 'lucide-react';
import { BusinessModule } from '../types';
import { useMsmeBooks } from '../context/MsmeBooksContext';

interface DependencyValidationModalProps {
  pendingModule: BusinessModule | null;
  missingPrerequisites: BusinessModule[];
  onIncludeAll: () => void;
  onAddAlone: () => void;
  onClose: () => void;
}

export const DependencyValidationModal: React.FC<DependencyValidationModalProps> = ({
  pendingModule,
  missingPrerequisites,
  onIncludeAll,
  onAddAlone,
  onClose,
}) => {
  const { formatPrice, billingCycle } = useMsmeBooks();

  if (!pendingModule || missingPrerequisites.length === 0) return null;

  const getModPrice = (m: BusinessModule) =>
    m.isCore ? 0 : billingCycle === 'annual' ? m.regularPriceAnnual : m.regularPriceMonthly;

  const totalMissingCost = missingPrerequisites.reduce((acc, m) => acc + getModPrice(m), 0);

  return (
    <div
      className="fixed inset-0 z-[85] flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-sm animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="dep-validation-title"
    >
      <div className="w-full max-w-lg rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 bg-slate-900 text-white border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-amber-500/20 border border-amber-400/40 flex items-center justify-center">
              <GitBranch className="w-4 h-4 text-amber-300" />
            </div>
            <div>
              <h4 id="dep-validation-title" className="text-sm font-black">
                Prerequisite Modules Recommended
              </h4>
              <p className="text-[11px] text-slate-300">
                Ensure full workflow synchronization for {pendingModule.name}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dependency check modal"
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 flex items-start gap-2.5 text-xs text-amber-900 dark:text-amber-200">
            <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              <strong>{pendingModule.name}</strong> connects directly with{' '}
              {missingPrerequisites.length} prerequisite module
              {missingPrerequisites.length === 1 ? '' : 's'} not yet in your bundle. Adding them
              together increases your bulk tier discount automatically.
            </p>
          </div>

          <div className="space-y-2 max-h-48 overflow-y-auto">
            {missingPrerequisites.map((req) => (
              <div
                key={req.id}
                className="flex items-center justify-between p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/60"
              >
                <div>
                  <div className="text-xs font-black text-slate-900 dark:text-white">{req.name}</div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    {req.category} • {req.shortDescription}
                  </div>
                </div>
                <span className="text-xs font-black text-blue-700 dark:text-blue-400 tabular-nums shrink-0 ml-3">
                  {req.isCore ? 'Core Free' : formatPrice(getModPrice(req))}
                </span>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs">
            <span className="font-bold text-slate-600 dark:text-slate-300">
              Prerequisites Subtotal ({billingCycle})
            </span>
            <span className="font-black text-slate-900 dark:text-white tabular-nums">
              +{formatPrice(totalMissingCost)}
            </span>
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
            <button
              type="button"
              onClick={onIncludeAll}
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-black shadow-sm transition-colors"
            >
              <CheckCircle2 className="w-4 h-4" />
              Include Prerequisites & Add
            </button>
            <button
              type="button"
              onClick={onAddAlone}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-bold transition-colors"
            >
              <PlusCircle className="w-4 h-4" />
              Add Only {pendingModule.name}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
