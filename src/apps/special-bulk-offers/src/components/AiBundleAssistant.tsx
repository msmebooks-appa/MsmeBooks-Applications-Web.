import React, { useMemo, useState } from 'react';
import { BillingCycle, BusinessModule, CurrencyConfig } from '../types';
import { ModuleIcon } from './ModuleIcon';
import { convertFromNGN, formatCurrency } from '../utils/pricingEngine';
import {
  buildCompatibilityUpgradePath,
  BundleOptimizationResult,
  UpgradePathStage,
  WORKFLOW_GOALS,
  WorkflowGoalId,
} from '../utils/bundleOptimizer';
import {
  Sparkles,
  Plus,
  Check,
  RefreshCw,
  ArrowUpRight,
  Zap,
  Layers,
  GitMerge,
  TrendingUp,
  ArrowRight,
  ShieldCheck,
  Target,
} from 'lucide-react';

export interface AiBundleSuggestionItem {
  moduleId: string;
  pairedWithModuleName: string;
  productivityFocus: string;
  complementaryReason: string;
}

interface AiBundleAssistantProps {
  industry: string;
  selectedModuleIds: string[];
  allModules: BusinessModule[];
  currency: CurrencyConfig;
  billingCycle: BillingCycle;
  isQuickBuyMode: boolean;
  onAddModule: (moduleId: string) => void;
  onAddMultipleModules: (moduleIds: string[]) => void;
  onQuickBuyModule: (moduleId: string) => void;
  onInspectModule: (module: BusinessModule) => void;
}

export const AiBundleAssistant: React.FC<AiBundleAssistantProps> = ({
  industry,
  selectedModuleIds,
  allModules,
  currency,
  billingCycle,
  isQuickBuyMode,
  onAddModule,
  onAddMultipleModules,
  onQuickBuyModule,
  onInspectModule,
}) => {
  const [workflowGoal, setWorkflowGoal] = useState<WorkflowGoalId>('balanced');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [aiEnhancedSummary, setAiEnhancedSummary] = useState<string | null>(null);
  const [aiSuggestionsOverride, setAiSuggestionsOverride] = useState<
    AiBundleSuggestionItem[] | null
  >(null);
  const [analyzedSignature, setAnalyzedSignature] = useState<string | null>(null);
  const [optimizationResult, setOptimizationResult] =
    useState<BundleOptimizationResult | null>(null);

  const selectedModules = useMemo(
    () => allModules.filter((m) => m.active && selectedModuleIds.includes(m.id)),
    [allModules, selectedModuleIds]
  );

  const currentSignature = useMemo(
    () => `${industry}::${workflowGoal}::${[...selectedModuleIds].sort().join(',')}`,
    [industry, workflowGoal, selectedModuleIds]
  );

  // Live deterministic compatibility baseline always reflects the current stack & goal
  const livePreview = useMemo(
    () =>
      buildCompatibilityUpgradePath(
        industry,
        selectedModuleIds,
        allModules,
        workflowGoal
      ),
    [industry, selectedModuleIds, allModules, workflowGoal]
  );

  const activeOptimization =
    optimizationResult && analyzedSignature === currentSignature
      ? optimizationResult
      : livePreview;

  const isSelectionChangedSinceAnalysis =
    Boolean(analyzedSignature) && analyzedSignature !== currentSignature;

  const activeGoalMeta = useMemo(
    () => WORKFLOW_GOALS.find((g) => g.id === workflowGoal) || WORKFLOW_GOALS[0],
    [workflowGoal]
  );

  const displayStages = useMemo<UpgradePathStage[]>(() => {
    const baseStages = activeOptimization.stages;
    if (
      !aiSuggestionsOverride ||
      aiSuggestionsOverride.length === 0 ||
      isSelectionChangedSinceAnalysis
    ) {
      return baseStages;
    }

    const moduleMap = new Map(allModules.filter((m) => m.active).map((m) => [m.id, m]));
    const overrideMap = new Map(aiSuggestionsOverride.map((s) => [s.moduleId, s]));
    const baseStageByModuleId = new Map(baseStages.map((s) => [s.module.id, s]));

    const stageLabels = [
      'Stage 1 · Immediate Foundation',
      'Stage 2 · Workflow Automation',
      'Stage 3 · Peak Scale Efficiency',
    ];

    const resolvedFromAi: UpgradePathStage[] = [];
    let runningScore = activeOptimization.currentEfficiencyScore;

    aiSuggestionsOverride.forEach((item, idx) => {
      const mod = moduleMap.get(item.moduleId);
      if (!mod) return;
      const existing = baseStageByModuleId.get(mod.id);
      const gainPts = existing?.efficiencyGainPoints ?? Math.max(4, 10 - idx * 2);
      runningScore = Math.min(99, runningScore + gainPts);

      resolvedFromAi.push({
        step: idx + 1,
        stageLabel: existing?.stageLabel || stageLabels[idx] || `Stage ${idx + 1}`,
        module: mod,
        pairedWithModuleName:
          item.pairedWithModuleName ||
          existing?.pairedWithModuleName ||
          'Core Ledger',
        productivityFocus:
          item.productivityFocus ||
          existing?.productivityFocus ||
          activeGoalMeta.label,
        compatibilityBoost:
          existing?.compatibilityBoost ?? Math.max(84, 95 - idx * 3),
        efficiencyGainPoints: gainPts,
        cumulativeEfficiencyScore: runningScore,
        complementaryReason:
          item.complementaryReason ||
          existing?.complementaryReason ||
          mod.shortDescription,
        resolvesMissingDependency: Boolean(existing?.resolvesMissingDependency),
      });
    });

    if (resolvedFromAi.length >= 2) {
      // Top up to 3 stages if AI returned 2 valid items and a 3rd deterministic stage exists
      for (const fallbackStage of baseStages) {
        if (resolvedFromAi.length >= 3) break;
        if (!overrideMap.has(fallbackStage.module.id)) {
          runningScore = Math.min(99, runningScore + fallbackStage.efficiencyGainPoints);
          resolvedFromAi.push({
            ...fallbackStage,
            step: resolvedFromAi.length + 1,
            stageLabel:
              stageLabels[resolvedFromAi.length] ||
              `Stage ${resolvedFromAi.length + 1}`,
            cumulativeEfficiencyScore: runningScore,
          });
        }
      }
      return resolvedFromAi;
    }

    return baseStages;
  }, [
    activeOptimization.stages,
    activeOptimization.currentEfficiencyScore,
    aiSuggestionsOverride,
    isSelectionChangedSinceAnalysis,
    allModules,
    activeGoalMeta.label,
  ]);

  const unaddedStageIds = useMemo(
    () =>
      displayStages
        .filter((s) => !selectedModuleIds.includes(s.module.id))
        .map((s) => s.module.id),
    [displayStages, selectedModuleIds]
  );

  const handleSelectWorkflowGoal = (goalId: WorkflowGoalId) => {
    setWorkflowGoal(goalId);
    setAiEnhancedSummary(null);
    setAiSuggestionsOverride(null);
  };

  const runOptimization = async () => {
    setIsLoading(true);
    setAiEnhancedSummary(null);

    const localPlan = buildCompatibilityUpgradePath(
      industry,
      selectedModuleIds,
      allModules,
      workflowGoal
    );
    setOptimizationResult(localPlan);
    setAnalyzedSignature(currentSignature);

    try {
      const catalogPayload = allModules
        .filter((m) => m.active)
        .map((m) => ({
          id: m.id,
          name: m.name,
          category: m.category,
          shortDescription: m.shortDescription,
          regularPriceMonthly: m.regularPriceMonthly,
          isCore: Boolean(m.isCore),
          industry: m.industry,
        }));

      const res = await fetch('/api/ai-bundle-assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          industry,
          workflowGoal: activeGoalMeta.label,
          selectedModuleIds,
          catalog: catalogPayload,
          currencyCode: currency.code,
        }),
      });

      if (res.ok) {
        const payload = await res.json().catch(() => ({}));
        if (typeof payload?.analysisSummary === 'string' && payload.analysisSummary.trim()) {
          setAiEnhancedSummary(payload.analysisSummary.trim());
        }
        if (Array.isArray(payload?.suggestions)) {
          setAiSuggestionsOverride(payload.suggestions);
        }
      }
    } catch {
      // Deterministic compatibility upgrade path already populated cleanly
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div
      id="ai-bundle-assistant"
      className="mt-10 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden transition-colors"
    >
      {/* Top Header Strip */}
      <div className="px-6 py-5 border-b border-slate-100 dark:border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-50/70 dark:bg-slate-950/60">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mb-1">
            <span className="font-bold text-blue-700 dark:text-lime-400 flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5" />
              <span>AI Bundle Optimizer</span>
            </span>
            <span aria-hidden="true">·</span>
            <span>Industry: {industry}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">
              {selectedModules.length} {selectedModules.length === 1 ? 'module' : 'modules'} active
            </span>
          </div>
          <h3 className="text-lg font-extrabold text-slate-900 dark:text-white tracking-tight">
            Compatibility Upgrade Path &amp; Workflow Efficiency Analyzer
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 max-w-2xl">
            Analyzes dependencies across your selected {industry.toLowerCase()} modules and maps the optimal next modules to maximize your specific business workflow efficiency.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {unaddedStageIds.length > 0 && (
            <button
              type="button"
              onClick={() => onAddMultipleModules(unaddedStageIds)}
              className="px-4 py-2.5 rounded-xl bg-lime-400 hover:bg-lime-300 text-slate-950 text-xs font-extrabold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Plus className="w-4 h-4 stroke-[2.5]" />
              <span>Apply Upgrade Path ({unaddedStageIds.length})</span>
            </button>
          )}

          <button
            type="button"
            onClick={runOptimization}
            disabled={isLoading}
            className="px-4 py-2.5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-60 disabled:cursor-not-allowed shadow-xs"
          >
            {isLoading ? (
              <>
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                <span>Optimizing Path...</span>
              </>
            ) : (
              <>
                <RefreshCw className="w-3.5 h-3.5" />
                <span>
                  {analyzedSignature && !isSelectionChangedSinceAnalysis
                    ? 'Recalculate Upgrade Path'
                    : 'Run Deep AI Optimization'}
                </span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Body Area */}
      <div className="p-6 space-y-5">
        {/* Workflow Optimization Goal Selector */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 shrink-0">
            <Target className="w-4 h-4 text-blue-600 dark:text-lime-400 shrink-0" />
            <span className="font-bold text-slate-800 dark:text-slate-100">
              Workflow Priority:
            </span>
            <span className="text-slate-500 dark:text-slate-400 hidden sm:inline">
              {activeGoalMeta.description}
            </span>
          </div>

          <div
            role="group"
            aria-label="Workflow optimization focus"
            className="flex flex-wrap items-center gap-1.5"
          >
            {WORKFLOW_GOALS.map((goal) => {
              const active = goal.id === workflowGoal;
              return (
                <button
                  key={goal.id}
                  type="button"
                  onClick={() => handleSelectWorkflowGoal(goal.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-blue-700 border-blue-700 text-white shadow-2xs'
                      : 'bg-slate-50 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-blue-400 dark:hover:border-blue-500'
                  }`}
                >
                  {goal.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Efficiency Score Banner & Workflow Pillar Uplift */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 p-4 rounded-2xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800">
          <div className="lg:col-span-7 flex flex-col justify-between gap-3 min-w-0">
            <div className="space-y-1.5">
              <div className="flex items-start gap-2 text-xs font-bold text-slate-800 dark:text-slate-100">
                <Layers className="w-4 h-4 text-blue-600 dark:text-lime-400 shrink-0 mt-0.5" />
                <span>{aiEnhancedSummary || activeOptimization.workflowSummary}</span>
              </div>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-600 dark:text-slate-400">
                {activeOptimization.compatibilityHighlights.map((hl, idx) => (
                  <span key={idx} className="inline-flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-lime-400 shrink-0" />
                    <span>{hl}</span>
                  </span>
                ))}
                {isSelectionChangedSinceAnalysis && (
                  <span className="font-bold text-amber-600 dark:text-amber-400">
                    · Stack updated (click Run Deep AI Optimization to refresh AI narrative)
                  </span>
                )}
              </div>
            </div>

            {/* Stepped Efficiency Trajectory Strip */}
            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-200/70 dark:border-slate-800 text-xs tabular-nums">
              <div className="px-3 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                <span className="text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400 block">
                  Current Fit
                </span>
                <span className="font-mono font-black text-slate-900 dark:text-white">
                  {activeOptimization.currentEfficiencyScore}%
                </span>
              </div>

              {displayStages.map((stage) => (
                <React.Fragment key={stage.module.id}>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <div className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                    <span className="text-[10px] font-bold text-blue-700 dark:text-lime-400 block">
                      + Step {stage.step}
                    </span>
                    <span className="font-mono font-extrabold text-slate-900 dark:text-white">
                      {stage.cumulativeEfficiencyScore}%
                    </span>
                  </div>
                </React.Fragment>
              ))}

              {activeOptimization.efficiencyGain > 0 && (
                <span className="ml-auto px-2.5 py-1.5 rounded-lg bg-lime-100 dark:bg-lime-950/70 border border-lime-300 dark:border-lime-700 text-lime-900 dark:text-lime-300 text-xs font-black inline-flex items-center gap-1">
                  <TrendingUp className="w-3.5 h-3.5" />
                  +{activeOptimization.efficiencyGain} pts Total Uplift
                </span>
              )}
            </div>
          </div>

          {/* Right: Workflow Pillar Coverage Uplift SVG Bars */}
          <div className="lg:col-span-5 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-3.5 space-y-2">
            <div className="flex items-center justify-between text-[11px] font-bold text-slate-700 dark:text-slate-200">
              <span>Workflow Pillar Efficiency Gain</span>
              <span className="text-[10px] font-normal text-slate-500 dark:text-slate-400">
                Current vs. After Path
              </span>
            </div>

            <div className="space-y-2">
              {activeOptimization.pillarDeltas.map((pillar) => {
                const curW = Math.round(pillar.currentScore * 2);
                const projW = Math.round(pillar.projectedScore * 2);
                return (
                  <div key={pillar.key} className="space-y-0.5 text-[11px]">
                    <div className="flex items-center justify-between gap-2 tabular-nums">
                      <span className="font-semibold text-slate-700 dark:text-slate-300 truncate">
                        {pillar.label}
                      </span>
                      <span className="font-mono text-[10.5px] font-bold text-slate-700 dark:text-slate-200 shrink-0">
                        {pillar.currentScore}%
                        {pillar.delta > 0 && (
                          <span className="text-emerald-600 dark:text-lime-400">
                            {' '}
                            → {pillar.projectedScore}%
                          </span>
                        )}
                      </span>
                    </div>
                    <svg
                      viewBox="0 0 200 6"
                      className="w-full h-1.5 block"
                      aria-hidden="true"
                    >
                      <rect
                        x="0"
                        y="0"
                        width="200"
                        height="6"
                        rx="3"
                        className="fill-slate-100 dark:fill-slate-800"
                      />
                      {pillar.delta > 0 && (
                        <rect
                          x="0"
                          y="0"
                          width={projW}
                          height="6"
                          rx="3"
                          className="fill-emerald-400 dark:fill-lime-400"
                        />
                      )}
                      <rect
                        x="0"
                        y="0"
                        width={curW}
                        height="6"
                        rx="3"
                        className="fill-blue-600 dark:fill-blue-500"
                      />
                    </svg>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Loading Skeleton */}
        {isLoading && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[0, 1, 2].map((idx) => (
              <div
                key={idx}
                className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40 space-y-3"
              >
                <div className="h-4 w-1/2 rounded bg-slate-200 dark:bg-slate-800 animate-pulse" />
                <div className="h-3 w-full rounded bg-slate-100 dark:bg-slate-800 animate-pulse" />
                <div className="h-8 w-28 rounded-lg bg-slate-200 dark:bg-slate-800 animate-pulse" />
              </div>
            ))}
          </div>
        )}

        {/* Ordered Compatibility Upgrade Path Stages */}
        {!isLoading && displayStages.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {displayStages.map((stage) => {
              const mod = stage.module;
              const isAlreadySelected = selectedModuleIds.includes(mod.id);
              const isOneTime = Boolean(mod.isOneTime);
              const rawPriceNGN = isOneTime
                ? mod.regularPriceMonthly
                : billingCycle === 'annual'
                  ? mod.regularPriceAnnual
                  : mod.regularPriceMonthly;
              const convertedPrice = convertFromNGN(rawPriceNGN, currency);

              return (
                <div
                  key={mod.id}
                  className={`p-5 rounded-xl border flex flex-col justify-between gap-4 transition-all ${
                    isAlreadySelected
                      ? 'border-lime-400 dark:border-lime-700 bg-lime-50/40 dark:bg-lime-950/20'
                      : 'border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 hover:border-blue-400 dark:hover:border-blue-600'
                  }`}
                >
                  <div className="space-y-3">
                    {/* Stage Stepper Header */}
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-[10.5px] font-black uppercase tracking-wider px-2.5 py-1 rounded-lg bg-blue-900 dark:bg-slate-800 text-lime-300">
                        <span>{stage.stageLabel}</span>
                      </span>
                      <span className="text-[11px] font-black font-mono text-emerald-700 dark:text-lime-400 tabular-nums">
                        +{stage.efficiencyGainPoints} pts → {stage.cumulativeEfficiencyScore}%
                      </span>
                    </div>

                    {/* Card Header */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-2.5 min-w-0">
                        <div className="w-10 h-10 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-blue-700 dark:text-lime-400 flex items-center justify-center shrink-0">
                          <ModuleIcon name={mod.iconName} className="w-5 h-5" />
                        </div>
                        <div className="min-w-0">
                          <div className="text-[10.5px] font-medium text-slate-500 dark:text-slate-400 truncate">
                            {mod.category}
                          </div>
                          <h4 className="text-sm font-extrabold text-slate-900 dark:text-white leading-snug">
                            {mod.name}
                          </h4>
                        </div>
                      </div>

                      <div className="text-right shrink-0 tabular-nums">
                        <span className="text-sm font-extrabold font-mono text-slate-900 dark:text-white">
                          {formatCurrency(convertedPrice, currency)}
                        </span>
                        <span className="text-[10px] text-slate-500 dark:text-slate-400 block">
                          {isOneTime ? 'one-time' : billingCycle === 'annual' ? '/year' : '/month'}
                        </span>
                      </div>
                    </div>

                    {/* Pairing & Compatibility Match */}
                    <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                      <span className="inline-flex items-center gap-1 font-bold text-blue-700 dark:text-lime-400">
                        <GitMerge className="w-3.5 h-3.5 shrink-0" />
                        <span>Pairs with {stage.pairedWithModuleName}</span>
                      </span>
                      <span className="text-slate-400" aria-hidden="true">
                        ·
                      </span>
                      <span className="font-mono font-bold text-slate-700 dark:text-slate-200 tabular-nums">
                        {stage.compatibilityBoost}% Sync Fit
                      </span>
                    </div>

                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      {stage.complementaryReason}
                    </p>
                  </div>

                  {/* Card Footer Actions */}
                  <div className="pt-3 border-t border-slate-200/80 dark:border-slate-800 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          if (!isAlreadySelected) {
                            onAddModule(mod.id);
                          }
                        }}
                        disabled={isAlreadySelected}
                        className={`px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                          isAlreadySelected
                            ? 'bg-lime-100 dark:bg-lime-950/60 text-lime-900 dark:text-lime-300 border border-lime-300 dark:border-lime-700 cursor-default'
                            : 'bg-blue-700 hover:bg-blue-800 text-white cursor-pointer'
                        }`}
                      >
                        {isAlreadySelected ? (
                          <>
                            <Check className="w-3.5 h-3.5 stroke-[3]" />
                            <span>In Bundle</span>
                          </>
                        ) : (
                          <>
                            <Plus className="w-3.5 h-3.5" />
                            <span>Add Step {stage.step}</span>
                          </>
                        )}
                      </button>

                      {isQuickBuyMode && (
                        <button
                          type="button"
                          onClick={() => onQuickBuyModule(mod.id)}
                          className="px-2.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap"
                        >
                          <Zap className="w-3.5 h-3.5 text-lime-300 fill-lime-300" />
                          <span>Buy</span>
                        </button>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => onInspectModule(mod)}
                      className="px-2.5 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-blue-700 dark:hover:text-lime-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors flex items-center gap-1 cursor-pointer whitespace-nowrap"
                    >
                      <span>Specs</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
