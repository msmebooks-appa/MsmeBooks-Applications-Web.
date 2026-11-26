import React, { useMemo } from 'react';
import { BulkDiscountTier } from '../types';
import { getTierForCount } from '../utils/pricingEngine';
import { Award, CheckCircle2, Lock, Sparkles, TrendingUp } from 'lucide-react';

interface BulkDiscountProgressBarProps {
  moduleCount: number;
  freeModuleCount?: number;
  bulkTiers: BulkDiscountTier[];
  contextLabel?: string;
  onQuickAddModules?: (neededCount: number, targetTier: BulkDiscountTier) => void;
}

export const BulkDiscountProgressBar: React.FC<BulkDiscountProgressBarProps> = ({
  moduleCount,
  freeModuleCount = 0,
  bulkTiers,
  contextLabel = 'Bundle Discount Milestones',
  onQuickAddModules
}) => {
  const {
    sortedDiscountTiers,
    currentTier,
    nextTier,
    modulesRemaining,
    progressPct,
    milestoneFillPct,
    isMaxTier
  } = useMemo(() => {
    const sorted = [...bulkTiers].sort((a, b) => a.minModules - b.minModules);
    const activeTier = getTierForCount(moduleCount, sorted);
    const upcoming =
      sorted.find(
        (t) => t.minModules > moduleCount && t.discountPercentage > activeTier.discountPercentage
      ) || sorted.find((t) => t.minModules > moduleCount);

    const discountOnlyTiers = sorted.filter((t) => t.discountPercentage > 0);
    const totalStops = discountOnlyTiers.length;

    // Piecewise progress along evenly spaced visual milestone nodes (each stop = 100 / totalStops %)
    let visualPct = 0;
    if (totalStops > 0 && moduleCount > 0) {
      let achievedStops = 0;
      for (let i = 0; i < totalStops; i++) {
        if (moduleCount >= discountOnlyTiers[i].minModules) {
          achievedStops = i + 1;
        }
      }

      if (achievedStops >= totalStops) {
        visualPct = 100;
      } else {
        const prevMin = achievedStops === 0 ? 0 : discountOnlyTiers[achievedStops - 1].minModules;
        const nextMin = discountOnlyTiers[achievedStops].minModules;
        const segmentSpan = Math.max(1, nextMin - prevMin);
        const withinSegment = Math.max(0, Math.min(1, (moduleCount - prevMin) / segmentSpan));
        const stopStep = 100 / totalStops;
        visualPct = Math.round((achievedStops + withinSegment) * stopStep);
      }
    }

    if (!upcoming) {
      return {
        sortedDiscountTiers: discountOnlyTiers,
        currentTier: activeTier,
        nextTier: null,
        modulesRemaining: 0,
        progressPct: 100,
        milestoneFillPct: 100,
        isMaxTier: true
      };
    }

    const remaining = Math.max(1, upcoming.minModules - moduleCount);
    const pct =
      moduleCount <= 0
        ? 0
        : Math.min(98, Math.max(8, Math.round((moduleCount / upcoming.minModules) * 100)));

    return {
      sortedDiscountTiers: discountOnlyTiers,
      currentTier: activeTier,
      nextTier: upcoming,
      modulesRemaining: remaining,
      progressPct: pct,
      milestoneFillPct: Math.min(100, Math.max(moduleCount > 0 ? 6 : 0, visualPct)),
      isMaxTier: false
    };
  }, [moduleCount, bulkTiers]);

  return (
    <div
      className="rounded-xl border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-900/90 p-3.5 sm:p-4 space-y-4 transition-colors"
      aria-label="Bulk discount threshold milestones progress"
    >
      {/* Top Status & Counter Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="flex items-start sm:items-center gap-2 min-w-0">
          <div
            className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 border ${
              isMaxTier
                ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-lime-400'
                : 'bg-blue-50 dark:bg-blue-950/60 border-blue-200 dark:border-blue-800 text-blue-700 dark:text-lime-400'
            }`}
          >
            {isMaxTier ? (
              <Award className="w-3.5 h-3.5" />
            ) : (
              <TrendingUp className="w-3.5 h-3.5" />
            )}
          </div>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              <span>{contextLabel}</span>
              <span className="text-slate-400 dark:text-slate-500 normal-case font-medium">
                · Paid add-ons only
                {freeModuleCount > 0 ? ` (${freeModuleCount} free core excluded)` : ''}
              </span>
            </div>
            <p className="text-xs font-bold text-slate-900 dark:text-white leading-snug">
              {isMaxTier ? (
                <>
                  Maximum{' '}
                  <span className="text-emerald-700 dark:text-lime-400 font-extrabold">
                    {currentTier.discountPercentage}% OFF
                  </span>{' '}
                  ({currentTier.tierName}) unlocked
                </>
              ) : nextTier ? (
                <>
                  Add{' '}
                  <span className="text-blue-700 dark:text-lime-400 font-extrabold tabular-nums">
                    {modulesRemaining}
                  </span>{' '}
                  more paid {modulesRemaining === 1 ? 'add-on' : 'add-ons'} to unlock{' '}
                  <span className="text-emerald-700 dark:text-lime-400 font-extrabold tabular-nums">
                    {nextTier.discountPercentage}% OFF
                  </span>{' '}
                  <span className="text-slate-600 dark:text-slate-300 font-semibold">
                    ({nextTier.tierName})
                  </span>
                </>
              ) : null}
            </p>
          </div>
        </div>

        {/* Numeric Counter & Active Discount */}
        <div className="flex items-center gap-2 shrink-0 self-start sm:self-center font-mono tabular-nums text-[11px]">
          {currentTier.discountPercentage > 0 && moduleCount > 0 ? (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-lime-400 border border-emerald-200 dark:border-emerald-800 font-bold">
              <Sparkles className="w-3 h-3" />
              {currentTier.discountPercentage}% Saved
            </span>
          ) : (
            <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-semibold">
              0% Saved
            </span>
          )}
          <span className="font-bold text-slate-700 dark:text-slate-200">
            {isMaxTier
              ? `${moduleCount} paid`
              : `${moduleCount} / ${nextTier?.minModules ?? moduleCount} paid`}
          </span>
        </div>
      </div>

      {/* Visual Milestone Track with Positioned Checkpoint Nodes */}
      <div className="pt-2 pb-1">
        <div className="relative flex items-center">
          {/* Background Track */}
          <div
            role="progressbar"
            aria-valuenow={progressPct}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={
              nextTier
                ? `${moduleCount} of ${nextTier.minModules} paid add-ons toward ${nextTier.discountPercentage}% bulk discount`
                : `Maximum ${currentTier.discountPercentage}% bulk discount unlocked`
            }
            className="w-full h-3 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden border border-slate-200/80 dark:border-slate-700/80"
          >
            <div
              style={{ width: `${milestoneFillPct}%` }}
              className={`h-full rounded-full transition-all duration-500 ease-out ${
                isMaxTier
                  ? 'bg-gradient-to-r from-emerald-600 to-lime-500'
                  : 'bg-gradient-to-r from-blue-700 via-blue-500 to-emerald-500 dark:from-blue-500 dark:via-emerald-400 dark:to-lime-400'
              }`}
            />
          </div>

          {/* Positioned Tier Milestone Checkpoints */}
          {sortedDiscountTiers.map((tier, idx) => {
            const leftPct = ((idx + 1) / Math.max(1, sortedDiscountTiers.length)) * 100;
            const isUnlocked = moduleCount >= tier.minModules;
            const isCurrent = currentTier.id === tier.id && moduleCount > 0;
            const isNext = nextTier?.id === tier.id;

            return (
              <div
                key={`node-${tier.id}`}
                style={{ left: `${leftPct}%` }}
                className="absolute -translate-x-full sm:-translate-x-1/2 flex flex-col items-center pointer-events-none"
                title={`${tier.tierName}: ${tier.minModules}${tier.maxModules < 900 ? `–${tier.maxModules}` : '+'} modules unlocks ${tier.discountPercentage}% OFF`}
              >
                <div
                  className={`w-6 h-6 rounded-full border-2 flex items-center justify-center shadow-xs transition-all ${
                    isCurrent
                      ? 'bg-lime-400 border-slate-900 dark:border-white text-slate-950 scale-110'
                      : isUnlocked
                        ? 'bg-emerald-600 border-white dark:border-slate-900 text-white'
                        : isNext
                          ? 'bg-white dark:bg-slate-900 border-blue-600 dark:border-lime-400 text-blue-700 dark:text-lime-400'
                          : 'bg-slate-100 dark:bg-slate-800 border-slate-300 dark:border-slate-600 text-slate-400'
                  }`}
                >
                  {isUnlocked ? (
                    <CheckCircle2 className="w-3.5 h-3.5 stroke-[2.5]" />
                  ) : (
                    <Lock className="w-2.5 h-2.5" />
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Tier Milestone Cards Highlighting Module Thresholds & Savings Percentages */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 tabular-nums">
        {sortedDiscountTiers.map((tier) => {
          const isUnlocked = moduleCount >= tier.minModules;
          const isCurrent = currentTier.id === tier.id && moduleCount > 0;
          const isNextTarget = nextTier?.id === tier.id;
          const needed = Math.max(0, tier.minModules - moduleCount);
          const rangeLabel =
            tier.maxModules < 900
              ? `${tier.minModules}–${tier.maxModules} modules`
              : `${tier.minModules}+ modules`;

          return (
            <div
              key={tier.id}
              className={`rounded-xl p-2.5 border transition-all flex flex-col justify-between gap-1 ${
                isCurrent
                  ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-500 dark:border-lime-400 ring-1 ring-emerald-500/30'
                  : isUnlocked
                    ? 'bg-emerald-50/50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800/80'
                    : isNextTarget
                      ? 'bg-blue-50/80 dark:bg-blue-950/40 border-blue-400 dark:border-blue-600'
                      : 'bg-slate-50/80 dark:bg-slate-800/50 border-slate-200 dark:border-slate-800'
              }`}
            >
              <div className="flex items-center justify-between gap-1">
                <span
                  className={`text-xs font-black font-mono ${
                    isUnlocked
                      ? 'text-emerald-700 dark:text-lime-400'
                      : isNextTarget
                        ? 'text-blue-800 dark:text-blue-300'
                        : 'text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {tier.discountPercentage}% OFF
                </span>
                {isUnlocked ? (
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-lime-400 shrink-0" />
                ) : (
                  <span className="text-[9.5px] font-bold text-slate-400 dark:text-slate-500">
                    +{needed}
                  </span>
                )}
              </div>

              <div className="text-[10.5px] font-bold text-slate-800 dark:text-slate-200 truncate">
                {rangeLabel}
              </div>

              <div className="flex items-center justify-between gap-1 pt-0.5">
                <span
                  className={`text-[9.5px] font-semibold truncate ${
                    isCurrent
                      ? 'text-emerald-700 dark:text-lime-300'
                      : isUnlocked
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : isNextTarget
                          ? 'text-blue-700 dark:text-blue-300'
                          : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {isCurrent
                    ? 'Active Savings'
                    : isUnlocked
                      ? 'Milestone Met'
                      : isNextTarget
                        ? `${needed} away`
                        : tier.tierName}
                </span>

                {!isUnlocked && onQuickAddModules && needed <= 5 && (
                  <button
                    type="button"
                    onClick={() => onQuickAddModules(needed, tier)}
                    className="text-[9.5px] font-extrabold text-blue-700 dark:text-lime-400 hover:underline cursor-pointer shrink-0"
                  >
                    +Fill
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
