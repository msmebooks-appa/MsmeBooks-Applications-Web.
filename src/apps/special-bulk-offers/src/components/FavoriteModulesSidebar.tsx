import React from 'react';
import { useMsmeBooks } from '../context/MsmeBooksContext';
import { ModuleIcon } from './ModuleIcon';
import { isCoreModule } from '../utils/moduleTierHelper';
import { convertFromNGN, formatCurrency } from '../utils/pricingEngine';
import {
  Star,
  X,
  Plus,
  Check,
  Trash2,
  Eye,
  ShoppingBag,
  Sparkles,
  ArrowRight,
} from 'lucide-react';

export const FavoriteModulesSidebar: React.FC = () => {
  const {
    modules,
    favoriteModuleIds,
    toggleFavoriteModule,
    clearFavoriteModules,
    isFavoritesSidebarOpen,
    setIsFavoritesSidebarOpen,
    selectedModuleIds,
    toggleModule,
    selectMultipleModules,
    setInspectingModule,
    selectedCurrency,
    billingCycle,
    setIsCheckoutOpen,
  } = useMsmeBooks();

  const favoriteModules = modules.filter(
    (m) => m.active && favoriteModuleIds.includes(m.id)
  );

  const unaddedFavoriteIds = favoriteModules
    .filter((m) => !selectedModuleIds.includes(m.id))
    .map((m) => m.id);

  const scrollToMarketplace = () => {
    setIsFavoritesSidebarOpen(false);
    document.getElementById('marketplace')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <>
      {/* Persistent Docked Right-Edge Quick-Access Tab (visible when sidebar is closed) */}
      {!isFavoritesSidebarOpen && (
        <button
          type="button"
          onClick={() => setIsFavoritesSidebarOpen(true)}
          aria-label={`Open Favorite Modules sidebar (${favoriteModules.length} starred)`}
          className="no-print fixed right-0 top-1/2 -translate-y-1/2 z-30 flex flex-col items-center gap-1.5 px-2 py-3 rounded-l-2xl bg-slate-900 dark:bg-slate-800 hover:bg-blue-900 text-white border border-r-0 border-slate-700 shadow-xl transition-all cursor-pointer group"
        >
          <Star
            className={`w-4 h-4 transition-transform group-hover:scale-110 ${
              favoriteModules.length > 0
                ? 'text-amber-400 fill-amber-400'
                : 'text-slate-300'
            }`}
          />
          <span className="text-[10px] font-extrabold tracking-wide [writing-mode:vertical-rl] rotate-180">
            Favorites
          </span>
          <span
            className={`min-w-[18px] h-[18px] px-1 rounded-full text-[10px] font-black flex items-center justify-center tabular-nums ${
              favoriteModules.length > 0
                ? 'bg-amber-400 text-slate-950'
                : 'bg-slate-700 text-slate-200'
            }`}
          >
            {favoriteModules.length}
          </span>
        </button>
      )}

      {/* Slide-Over Sidebar Drawer */}
      {isFavoritesSidebarOpen && (
        <div
          className="no-print fixed inset-0 z-50 flex justify-end bg-slate-950/60 backdrop-blur-xs animate-fade-in"
          role="dialog"
          aria-modal="true"
          aria-label="Favorite Modules Sidebar"
          onClick={() => setIsFavoritesSidebarOpen(false)}
        >
          <aside
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md h-full bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col overflow-hidden"
          >
            {/* Sidebar Header */}
            <div className="px-5 py-4 bg-gradient-to-r from-slate-900 via-blue-950 to-slate-900 text-white flex items-center justify-between border-b border-slate-800 shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-amber-400 text-slate-950 flex items-center justify-center shadow-sm">
                  <Star className="w-4 h-4 fill-slate-950" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-extrabold tracking-tight text-white">
                      Favorite Modules
                    </h3>
                    <span className="px-2 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[10px] font-black tabular-nums">
                      {favoriteModules.length}
                    </span>
                  </div>
                  <p className="text-[11px] text-blue-200/90">
                    Starred modules saved persistently for quick access
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsFavoritesSidebarOpen(false)}
                aria-label="Close Favorite Modules sidebar"
                className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Action Sub-bar */}
            {favoriteModules.length > 0 && (
              <div className="px-5 py-2.5 bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2 text-xs shrink-0">
                <span className="text-slate-600 dark:text-slate-400 font-medium">
                  {unaddedFavoriteIds.length > 0
                    ? `${unaddedFavoriteIds.length} ready to add to bundle`
                    : 'All starred modules in bundle'}
                </span>
                <button
                  type="button"
                  onClick={clearFavoriteModules}
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-600 dark:text-rose-400 hover:underline cursor-pointer"
                >
                  <Trash2 className="w-3 h-3" />
                  <span>Clear All</span>
                </button>
              </div>
            )}

            {/* Sidebar Module List */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {favoriteModules.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center px-6 py-12">
                  <div className="w-14 h-14 rounded-2xl bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 text-amber-500 flex items-center justify-center mb-4">
                    <Star className="w-7 h-7" />
                  </div>
                  <h4 className="text-sm font-extrabold text-slate-900 dark:text-white">
                    No Favorite Modules Starred Yet
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 leading-relaxed max-w-xs">
                    Click the star icon on any module card in the marketplace to bookmark it here across sessions.
                  </p>
                  <button
                    type="button"
                    onClick={scrollToMarketplace}
                    className="mt-5 px-4 py-2.5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-lime-300" />
                    <span>Explore Marketplace</span>
                  </button>
                </div>
              ) : (
                favoriteModules.map((mod) => {
                  const isInBundle = selectedModuleIds.includes(mod.id);
                  const isCore = isCoreModule(mod);
                  const isOneTime = Boolean(mod.isOneTime);
                  const rawPriceNGN = isOneTime
                    ? mod.regularPriceMonthly
                    : billingCycle === 'annual'
                      ? mod.regularPriceAnnual
                      : mod.regularPriceMonthly;
                  const formattedPrice = formatCurrency(
                    convertFromNGN(rawPriceNGN, selectedCurrency),
                    selectedCurrency
                  );

                  return (
                    <div
                      key={mod.id}
                      className={`p-3.5 rounded-xl border transition-all ${
                        isInBundle
                          ? 'bg-blue-50/60 dark:bg-blue-950/30 border-blue-400 dark:border-blue-700'
                          : 'bg-slate-50/80 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start gap-2.5 min-w-0">
                          <div className="w-9 h-9 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-blue-700 dark:text-lime-400 flex items-center justify-center shrink-0">
                            <ModuleIcon name={mod.iconName} className="w-4.5 h-4.5" />
                          </div>
                          <div className="min-w-0">
                            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 truncate">
                              {mod.category}
                            </div>
                            <h4 className="text-xs font-extrabold text-slate-900 dark:text-white truncate">
                              {mod.name}
                            </h4>
                            <p className="text-[11px] text-slate-600 dark:text-slate-300 line-clamp-2 mt-0.5 leading-snug">
                              {mod.shortDescription}
                            </p>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => toggleFavoriteModule(mod.id)}
                          title="Remove from Favorites"
                          aria-label={`Unstar ${mod.name}`}
                          className="p-1.5 rounded-lg text-amber-500 hover:bg-amber-100 dark:hover:bg-amber-950/60 transition-colors cursor-pointer shrink-0"
                        >
                          <Star className="w-4 h-4 fill-amber-400" />
                        </button>
                      </div>

                      <div className="mt-3 pt-2.5 border-t border-slate-200/80 dark:border-slate-700/80 flex items-center justify-between gap-2">
                        <div className="font-mono text-xs font-extrabold text-slate-900 dark:text-lime-400 tabular-nums">
                          {isCore ? (
                            <span className="text-emerald-700 dark:text-lime-400">Core Free</span>
                          ) : (
                            <>
                              {formattedPrice}
                              <span className="text-[10px] font-normal text-slate-500 dark:text-slate-400 ml-0.5">
                                {isOneTime ? 'once' : billingCycle === 'annual' ? '/yr' : '/mo'}
                              </span>
                            </>
                          )}
                        </div>

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setInspectingModule(mod);
                              setIsFavoritesSidebarOpen(false);
                            }}
                            className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-[11px] font-bold text-slate-700 dark:text-slate-200 hover:border-blue-400 inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Eye className="w-3 h-3" />
                            <span>Inspect</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => toggleModule(mod.id)}
                            className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer transition-colors ${
                              isInBundle
                                ? 'bg-lime-400 text-slate-950'
                                : 'bg-blue-700 hover:bg-blue-800 text-white'
                            }`}
                          >
                            {isInBundle ? (
                              <>
                                <Check className="w-3 h-3 stroke-[3]" />
                                <span>Added</span>
                              </>
                            ) : (
                              <>
                                <Plus className="w-3 h-3" />
                                <span>Add</span>
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Sidebar Footer */}
            {favoriteModules.length > 0 && (
              <div className="p-4 bg-slate-50 dark:bg-slate-950 border-t border-slate-200 dark:border-slate-800 space-y-2 shrink-0">
                {unaddedFavoriteIds.length > 0 && (
                  <button
                    type="button"
                    onClick={() => selectMultipleModules(unaddedFavoriteIds)}
                    className="w-full py-2.5 rounded-xl bg-lime-400 hover:bg-lime-300 text-slate-950 text-xs font-extrabold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Plus className="w-4 h-4 stroke-[2.5]" />
                    <span>Add All Starred ({unaddedFavoriteIds.length}) to Bundle</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    setIsFavoritesSidebarOpen(false);
                    setIsCheckoutOpen(true);
                  }}
                  className="w-full py-2.5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <ShoppingBag className="w-3.5 h-3.5" />
                  <span>Review Bundle & Checkout ({selectedModuleIds.length})</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </aside>
        </div>
      )}
    </>
  );
};
