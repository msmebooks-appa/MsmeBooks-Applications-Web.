import React from 'react';
import { useMsmeBooks } from '../context/MsmeBooksContext';
import { useLanguage } from '../context/LanguageContext';
import { ModuleIcon } from './ModuleIcon';
import { Scale, X, ArrowRight, AlertCircle, Trash2 } from 'lucide-react';

export const CompareDockBar: React.FC = () => {
  const { t } = useLanguage();
  const {
    comparingModuleIds,
    toggleCompareModule,
    clearComparingModules,
    modules,
    setIsCompareModalOpen,
    compareWarningMessage,
    dismissCompareWarning
  } = useMsmeBooks();

  if (comparingModuleIds.length === 0 && !compareWarningMessage) {
    return null;
  }

  const comparedModules = modules.filter(m => comparingModuleIds.includes(m.id));

  return (
    <div
      role="region"
      aria-label="Module Comparison Dock"
      className="fixed bottom-20 md:bottom-24 left-1/2 -translate-x-1/2 z-40 w-full max-w-xl px-4 pointer-events-none"
    >
      <div className="pointer-events-auto bg-slate-900/95 dark:bg-slate-900/95 text-white backdrop-blur-md rounded-2xl p-3 sm:p-3.5 shadow-2xl border border-blue-500/40 shadow-blue-950/60 space-y-2 animate-in slide-in-from-bottom-3 duration-200">
        
        {/* Warning Toast if user tried to select > 8 */}
        {compareWarningMessage && (
          <div className="flex items-center justify-between gap-2 px-3 py-1.5 rounded-xl bg-amber-500/20 border border-amber-400/40 text-amber-200 text-xs animate-in fade-in duration-200">
            <div className="flex items-center gap-1.5 font-medium">
              <AlertCircle className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span>{compareWarningMessage}</span>
            </div>
            <button
              onClick={dismissCompareWarning}
              className="text-amber-300 hover:text-white p-0.5 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Main Dock Bar */}
        {comparingModuleIds.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-3">
            
            {/* Left: Selected Modules chips */}
            <div className="flex items-center gap-2 flex-wrap">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-200 mr-1">
                <Scale className="w-4 h-4 text-lime-400" />
                <span className="hidden sm:inline">{t('marketplace.compareCheckbox')}:</span>
                <span className="px-1.5 py-0.5 rounded-full bg-lime-400 text-slate-950 font-black text-[10px]">
                  {comparingModuleIds.length}/8
                </span>
              </div>

              {comparedModules.map((module) => (
                <div
                  key={module.id}
                  className="flex items-center gap-1.5 bg-slate-800/90 hover:bg-slate-800 border border-slate-700/80 rounded-xl px-2.5 py-1 text-xs text-slate-200 transition-colors"
                >
                  <div className="w-4 h-4 text-lime-400 flex items-center justify-center shrink-0">
                    <ModuleIcon name={module.iconName} className="w-3.5 h-3.5" />
                  </div>
                  <span className="font-semibold max-w-[100px] truncate text-[11px]">
                    {module.name}
                  </span>
                  <button
                    onClick={() => toggleCompareModule(module.id)}
                    className="text-slate-400 hover:text-rose-400 transition-colors ml-0.5 cursor-pointer"
                    title={`Remove ${module.name} from comparison`}
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>

            {/* Right: Actions */}
            <div className="flex items-center gap-2 ml-auto">
              <button
                onClick={clearComparingModules}
                className="text-[11px] font-semibold text-slate-400 hover:text-rose-400 transition-colors px-2 py-1 cursor-pointer flex items-center gap-1"
                title="Clear comparison list"
              >
                <Trash2 className="w-3 h-3" />
                <span className="hidden sm:inline">{t('common.cancel')}</span>
              </button>

              <button
                onClick={() => setIsCompareModalOpen(true)}
                className="px-4 py-1.5 rounded-xl bg-lime-400 hover:bg-lime-300 text-slate-950 font-black text-xs transition-all shadow-md shadow-lime-400/20 flex items-center gap-1.5 cursor-pointer transform hover:-translate-y-0.5"
              >
                <span>{t('selectorBar.compareDock')}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

          </div>
        )}

      </div>
    </div>
  );
};
