import React, { useMemo } from 'react';
import { BillingCycle, BusinessModule, CurrencyConfig, ModuleCategory } from '../types';
import { ModuleIcon } from './ModuleIcon';
import { isCoreModule } from '../utils/moduleTierHelper';
import { convertFromNGN, formatCurrency } from '../utils/pricingEngine';
import {
  Check,
  Plus,
  Zap,
  ArrowRight,
  Layers,
  X,
  ExternalLink,
} from 'lucide-react';

interface CategoryExplorerPopoverProps {
  categoryId: string;
  category: ModuleCategory | null;
  categoryLabel: string;
  categoryDescription: string;
  modules: BusinessModule[];
  selectedModuleIds: string[];
  isQuickBuyMode: boolean;
  billingCycle: BillingCycle;
  selectedCurrency: CurrencyConfig;
  anchorLeftPx: number;
  containerWidthPx: number;
  onMouseEnter: () => void;
  onMouseLeave: () => void;
  onSelectCategory: (categoryId: string) => void;
  onQuickAddTop3: (categoryId: string) => void;
  onPrimaryModuleAction: (module: BusinessModule, e: React.MouseEvent<HTMLButtonElement>) => void;
  onInspectModule: (module: BusinessModule) => void;
  onClose: () => void;
}

export const CategoryExplorerPopover: React.FC<CategoryExplorerPopoverProps> = ({
  categoryId,
  category,
  categoryLabel,
  categoryDescription,
  modules,
  selectedModuleIds,
  isQuickBuyMode,
  billingCycle,
  selectedCurrency,
  anchorLeftPx,
  containerWidthPx,
  onMouseEnter,
  onMouseLeave,
  onSelectCategory,
  onQuickAddTop3,
  onPrimaryModuleAction,
  onInspectModule,
  onClose,
}) => {
  const categoryStats = useMemo(() => {
    const active = modules.filter((m) => m.active);
    const coreCount = active.filter((m) => isCoreModule(m)).length;
    const addonCount = active.length - coreCount;
    return {
      total: active.length,
      coreCount,
      addonCount,
    };
  }, [modules]);

  // Rank top 3 modules in this category: popular & best sellers first, then add-ons/core
  const featuredModules = useMemo(() => {
    const active = modules.filter((m) => m.active);
    const ranked = [...active].sort((a, b) => {
      const score = (m: BusinessModule) =>
        (m.isPopular ? 5 : 0) +
        (m.badge === 'Best Seller' ? 4 : m.badge === 'Popular' ? 3 : m.badge === 'New' ? 2 : 0) +
        (m.keyFeatures.length >= 4 ? 1 : 0);
      return score(b) - score(a);
    });
    return ranked.slice(0, 3);
  }, [modules]);

  // Extract distinct standout capabilities across the category beyond the featured cards
  const standoutCapabilities = useMemo(() => {
    const seen = new Set<string>();
    const list: string[] = [];
    for (const mod of modules) {
      if (!mod.active) continue;
      for (const feat of mod.keyFeatures) {
        const clean = feat.trim();
        if (clean && !seen.has(clean.toLowerCase())) {
          seen.add(clean.toLowerCase());
          list.push(clean);
          if (list.length >= 6) return list;
        }
      }
    }
    return list;
  }, [modules]);

  if (featuredModules.length === 0) return null;

  const popoverWidth = Math.min(820, Math.max(320, containerWidthPx || 820));
  const clampedLeft =
    containerWidthPx > 0
      ? Math.max(0, Math.min(anchorLeftPx, Math.max(0, containerWidthPx - popoverWidth)))
      : 0;

  return (
    <div
      role="region"
      aria-label={`${categoryLabel} interactive feature preview`}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      style={{
        left: `${clampedLeft}px`,
        width: containerWidthPx > 0 ? `${popoverWidth}px` : '100%',
      }}
      className="hidden sm:block absolute top-full mt-1.5 z-40 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-2xl overflow-hidden transition-opacity duration-150"
    >
      {/* Top Category Summary Header */}
      <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex items-start justify-between gap-4 bg-slate-50/70 dark:bg-slate-950/60">
        <div className="flex items-start gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/80 border border-blue-100 dark:border-blue-900 text-blue-700 dark:text-lime-400 flex items-center justify-center shrink-0">
            {category ? (
              <ModuleIcon name={category.iconName} className="w-5 h-5" />
            ) : (
              <Layers className="w-5 h-5" />
            )}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-extrabold text-slate-900 dark:text-white truncate">
                {categoryLabel}
              </h3>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 line-clamp-1">
              {categoryDescription}
            </p>
            <div className="mt-1 flex items-center gap-2 text-[11px] font-medium text-slate-500 dark:text-slate-400 tabular-nums">
              <span>{categoryStats.total} active modules</span>
              <span aria-hidden="true">·</span>
              <span>{categoryStats.coreCount} bundled in Core</span>
              <span aria-hidden="true">·</span>
              <span>{categoryStats.addonCount} modular add-ons</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              onQuickAddTop3(categoryId);
              onClose();
            }}
            className="px-3 py-1.5 rounded-lg bg-lime-400 hover:bg-lime-300 text-slate-950 text-xs font-extrabold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Zap className="w-3.5 h-3.5" />
            <span>Add Top 3</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onSelectCategory(categoryId);
              onClose();
            }}
            className="px-3 py-1.5 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <span>Open Category</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close category preview"
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Top 3 Modules & Key Features Grid (Hairline Divided Columns) */}
      <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-slate-100 dark:divide-slate-800">
        {featuredModules.map((mod) => {
          const isSelected = selectedModuleIds.includes(mod.id);
          const isCore = isCoreModule(mod);
          const isOneTime = Boolean(mod.isOneTime);
          const rawPriceNGN = isOneTime
            ? mod.regularPriceMonthly
            : billingCycle === 'annual'
              ? mod.regularPriceAnnual
              : mod.regularPriceMonthly;
          const convertedPrice = convertFromNGN(rawPriceNGN, selectedCurrency);

          return (
            <div key={mod.id} className="p-4 flex flex-col justify-between gap-3">
              <div>
                {/* Module Header */}
                <div className="flex items-start justify-between gap-2.5">
                  <div className="flex items-start gap-2.5 min-w-0">
                    <div className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 text-blue-700 dark:text-lime-400 flex items-center justify-center shrink-0">
                      <ModuleIcon name={mod.iconName} className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <h4 className="text-xs font-extrabold text-slate-900 dark:text-white leading-snug line-clamp-1">
                        {mod.name}
                      </h4>
                      <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 tabular-nums mt-0.5">
                        {isCore ? (
                          <span className="text-emerald-700 dark:text-lime-400">Included in Core</span>
                        ) : isOneTime ? (
                          <span>{formatCurrency(convertedPrice, selectedCurrency)} once</span>
                        ) : (
                          <span>
                            {formatCurrency(convertedPrice, selectedCurrency)}
                            /{billingCycle === 'annual' ? 'yr' : 'mo'}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                <p className="mt-2 text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed line-clamp-2">
                  {mod.shortDescription}
                </p>

                {/* Top Key Features List */}
                <ul className="mt-3 space-y-1.5">
                  {mod.keyFeatures.slice(0, 3).map((feature, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-1.5 text-[11px] text-slate-700 dark:text-slate-300 leading-snug"
                    >
                      <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-lime-400 shrink-0 mt-0.5" />
                      <span className="line-clamp-2">{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Quick Actions */}
              <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={(e) => onPrimaryModuleAction(mod, e)}
                  className={`flex-1 py-1.5 px-2.5 rounded-lg text-[11px] font-bold flex items-center justify-center gap-1 transition-colors cursor-pointer whitespace-nowrap ${
                    isQuickBuyMode
                      ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
                      : isSelected
                        ? 'bg-lime-400 hover:bg-lime-500 text-slate-950'
                        : 'bg-blue-50 dark:bg-blue-950/60 hover:bg-blue-100 dark:hover:bg-blue-900/70 text-blue-800 dark:text-lime-300'
                  }`}
                >
                  {isQuickBuyMode ? (
                    <>
                      <Zap className="w-3 h-3" />
                      <span>Quick Buy</span>
                    </>
                  ) : isSelected ? (
                    <>
                      <Check className="w-3 h-3 stroke-[3]" />
                      <span>In Bundle</span>
                    </>
                  ) : (
                    <>
                      <Plus className="w-3 h-3" />
                      <span>Add to Bundle</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onInspectModule(mod);
                    onClose();
                  }}
                  title="Open full module specifications"
                  className="py-1.5 px-2.5 rounded-lg text-[11px] font-semibold text-slate-600 dark:text-slate-300 hover:text-blue-700 dark:hover:text-lime-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
                >
                  <span>Specs</span>
                  <ExternalLink className="w-3 h-3" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Category Top Capabilities Footer Strip */}
      {standoutCapabilities.length > 0 && (
        <div className="px-5 py-2.5 border-t border-slate-100 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/40 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-600 dark:text-slate-400">
          <span className="font-bold text-slate-800 dark:text-slate-200 whitespace-nowrap">
            Top category capabilities:
          </span>
          {standoutCapabilities.slice(0, 4).map((cap, idx) => (
            <React.Fragment key={cap}>
              {idx > 0 && <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">·</span>}
              <span className="truncate max-w-[180px]">{cap}</span>
            </React.Fragment>
          ))}
        </div>
      )}
    </div>
  );
};
