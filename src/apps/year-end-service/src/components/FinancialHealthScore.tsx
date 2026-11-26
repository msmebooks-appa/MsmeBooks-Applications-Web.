import React, { useEffect, useMemo, useState } from 'react';
import {
  PolarAngleAxis,
  RadialBar,
  RadialBarChart,
  ResponsiveContainer,
} from 'recharts';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  ChevronDown,
  ListChecks,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  TrendingUp,
  Wrench,
} from 'lucide-react';
import {
  analyzeFinancialHealth,
  BOOKKEEPING_HABITS,
  buildStepByStepActionPlan,
  DEFAULT_HABIT_SELECTIONS,
  HabitId,
  HabitLevelIndex,
  HabitSelectionMap,
  HEALTH_PRESET_PROFILES,
} from '../data/financialHealth';
import { useCurrency } from '../context/CurrencyContext';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';
import {
  PREFERENCE_STORAGE_KEYS,
  readStorage,
  writeStorage,
} from '../utils/storage';

interface FinancialHealthScoreProps {
  onOpenGetStarted: (planName?: string) => void;
}

const VALID_HABIT_IDS: HabitId[] = BOOKKEEPING_HABITS.map((h) => h.id);

const loadStoredHabits = (): HabitSelectionMap => {
  const raw = readStorage(PREFERENCE_STORAGE_KEYS.healthHabits);
  if (!raw) return DEFAULT_HABIT_SELECTIONS;
  try {
    const parsed = JSON.parse(raw) as Partial<Record<HabitId, number>>;
    if (!parsed || typeof parsed !== 'object') return DEFAULT_HABIT_SELECTIONS;
    const next: HabitSelectionMap = { ...DEFAULT_HABIT_SELECTIONS };
    for (const id of VALID_HABIT_IDS) {
      const val = parsed[id];
      if (typeof val === 'number' && Number.isInteger(val) && val >= 0 && val <= 3) {
        next[id] = val as HabitLevelIndex;
      }
    }
    return next;
  } catch {
    return DEFAULT_HABIT_SELECTIONS;
  }
};

export const FinancialHealthScore: React.FC<FinancialHealthScoreProps> = ({
  onOpenGetStarted,
}) => {
  const { t } = useLanguage();
  const { theme } = useTheme();
  const { formatFromUSD, currencyConfig } = useCurrency();
  const isDark = theme === 'dark';

  const [selections, setSelections] =
    useState<HabitSelectionMap>(loadStoredHabits);
  const [lastAppliedHabitId, setLastAppliedHabitId] = useState<HabitId | null>(
    null
  );

  useEffect(() => {
    writeStorage(PREFERENCE_STORAGE_KEYS.healthHabits, JSON.stringify(selections));
  }, [selections]);

  useEffect(() => {
    if (!lastAppliedHabitId) return;
    const timer = window.setTimeout(() => setLastAppliedHabitId(null), 2400);
    return () => window.clearTimeout(timer);
  }, [lastAppliedHabitId]);

  const analysis = useMemo(() => analyzeFinancialHealth(selections), [selections]);
  const actionPlan = useMemo(
    () => buildStepByStepActionPlan(analysis),
    [analysis]
  );

  const [expandedStepIds, setExpandedStepIds] = useState<string[]>(() =>
    actionPlan.length > 0 ? [actionPlan[0].id] : []
  );

  // When the score band shifts, automatically open the first step of the tailored plan
  useEffect(() => {
    setExpandedStepIds((prev) => {
      const validExisting = prev.filter((id) =>
        actionPlan.some((step) => step.id === id)
      );
      if (validExisting.length > 0) return validExisting;
      return actionPlan.length > 0 ? [actionPlan[0].id] : [];
    });
  }, [actionPlan]);

  const toggleStepExpanded = (stepId: string) => {
    setExpandedStepIds((prev) =>
      prev.includes(stepId)
        ? prev.filter((id) => id !== stepId)
        : [...prev, stepId]
    );
  };

  const allStepsExpanded =
    actionPlan.length > 0 &&
    actionPlan.every((step) => expandedStepIds.includes(step.id));

  const toggleExpandAllSteps = () => {
    if (allStepsExpanded) {
      setExpandedStepIds([]);
    } else {
      setExpandedStepIds(actionPlan.map((step) => step.id));
    }
  };

  const handleJumpToTool = (
    event: React.MouseEvent<HTMLAnchorElement>,
    href: string
  ) => {
    const targetId = href.replace(/^#/, '');
    const targetEl = document.getElementById(targetId);
    if (!targetEl) return;
    event.preventDefault();
    const navbarOffset = 88;
    const top =
      targetEl.getBoundingClientRect().top + window.scrollY - navbarOffset;
    window.scrollTo({
      top: Math.max(0, top),
      behavior: 'smooth',
    });
  };

  const activeColor = isDark
    ? analysis.band.colorDark
    : analysis.band.colorLight;
  const trackFill = isDark ? '#1e293b' : '#e2e8f0';

  const gaugeData = useMemo(
    () => [
      {
        name: 'Financial Health',
        score: analysis.overallScore,
        fill: activeColor,
      },
    ],
    [analysis.overallScore, activeColor]
  );

  const activePresetId = useMemo(() => {
    const matched = HEALTH_PRESET_PROFILES.find((preset) =>
      VALID_HABIT_IDS.every(
        (id) => preset.selections[id] === selections[id]
      )
    );
    return matched?.id ?? null;
  }, [selections]);

  const handleSelectHabitLevel = (habitId: HabitId, level: HabitLevelIndex) => {
    setSelections((prev) => ({
      ...prev,
      [habitId]: level,
    }));
  };

  const handleApplyPreset = (presetSelections: HabitSelectionMap) => {
    setSelections({ ...presetSelections });
    setLastAppliedHabitId(null);
  };

  const handleApplyRecommendation = (habitId: HabitId) => {
    setSelections((prev) => ({
      ...prev,
      [habitId]: 3,
    }));
    setLastAppliedHabitId(habitId);
  };

  const handleApplyAllOptimizations = () => {
    setSelections({
      entryFrequency: 3,
      bankSync: 3,
      complianceAccuracy: 3,
      receiptDiscipline: 3,
      closingCadence: 3,
    });
    setLastAppliedHabitId('complianceAccuracy');
  };

  const handleReset = () => {
    setSelections({ ...DEFAULT_HABIT_SELECTIONS });
    setLastAppliedHabitId(null);
  };

  const renderBandIcon = () => {
    switch (analysis.band.id) {
      case 'critical':
        return <ShieldAlert className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0" />;
      case 'developing':
        return <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />;
      case 'healthy':
        return <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />;
      case 'excellent':
        return <ShieldCheck className="w-4 h-4 text-[#4d7c0f] dark:text-[#84cc16] shrink-0" />;
    }
  };

  return (
    <section
      id="financial-health-score"
      className="py-16 lg:py-24 bg-white dark:bg-[#060c18] border-b border-slate-200 dark:border-slate-800 transition-colors duration-200"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#0f2b5c] dark:text-[#84cc16] mb-3">
              <Activity className="w-4 h-4" />
              <span>{t('healthScore.badge', 'Financial Health Diagnostic')}</span>
              <span aria-hidden="true" className="text-slate-400">·</span>
              <span className="text-slate-500 dark:text-slate-400 font-medium">
                {t('healthScore.kickerSub', 'Bookkeeping & Compliance Readiness')}
              </span>
            </div>

            <h2 className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold text-[#0b1528] dark:text-white tracking-tight leading-tight mb-4 font-display text-balance">
              {t(
                'healthScore.heading',
                'Measure Your Business Financial Health Score in Real Time.'
              )}
            </h2>

            <p className="text-base sm:text-lg text-slate-600 dark:text-slate-400 leading-relaxed">
              {t(
                'healthScore.subtitle',
                'Select your current bookkeeping cadence, bank reconciliation habits, and tax filing accuracy to benchmark your audit readiness and uncover high-impact improvements.'
              )}
            </p>
          </div>

          {/* Preset Profiles Bar */}
          <div className="flex flex-col sm:items-end gap-2 shrink-0">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Load sample business profile
            </span>
            <div
              className="flex flex-wrap items-center gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-[#0b1424] border border-slate-200 dark:border-slate-800"
              role="group"
              aria-label="Sample bookkeeping profiles"
            >
              {HEALTH_PRESET_PROFILES.map((preset) => {
                const isActive = activePresetId === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handleApplyPreset(preset.selections)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-[#0f2b5c] dark:bg-[#84cc16] text-white dark:text-[#0b1528] shadow-xs'
                        : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-white/70 dark:hover:bg-slate-800/70'
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
              <button
                type="button"
                onClick={handleReset}
                title="Reset habits to baseline"
                aria-label="Reset bookkeeping habits to baseline"
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-white/70 dark:hover:bg-slate-800/70 transition-colors cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            </div>
          </div>
        </div>

        {/* Main 12-Column Diagnostic Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left Column: Recharts Color-Coded Score Gauge & Key Telemetry */}
          <div className="lg:col-span-5 rounded-2xl bg-[#f8fafc] dark:bg-[#0b1424] border border-slate-200 dark:border-slate-800 p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-3 mb-2">
                <h3 className="text-base font-bold text-[#0b1528] dark:text-white font-display">
                  Composite Financial Health
                </h3>
                <div className="flex items-center gap-1.5 text-xs font-semibold">
                  {renderBandIcon()}
                  <span className={analysis.band.badgeTextClass}>
                    {analysis.band.label}
                  </span>
                </div>
              </div>

              <div className="text-xs text-slate-500 dark:text-slate-400 mb-4">
                <span>Weighted across 5 habits</span>
                <span aria-hidden="true" className="mx-1.5">·</span>
                <span>{analysis.band.readinessLabel}</span>
              </div>

              {/* Recharts Radial Gauge */}
              <div className="relative w-full h-[240px] flex items-center justify-center">
                <ResponsiveContainer width="100%" height={240} minWidth={220}>
                  <RadialBarChart
                    cx="50%"
                    cy="55%"
                    innerRadius="74%"
                    outerRadius="98%"
                    barSize={20}
                    data={gaugeData}
                    startAngle={215}
                    endAngle={-35}
                  >
                    <PolarAngleAxis
                      type="number"
                      domain={[0, 100]}
                      angleAxisId={0}
                      tick={false}
                    />
                    <RadialBar
                      background={{ fill: trackFill }}
                      dataKey="score"
                      cornerRadius={12}
                      isAnimationActive={true}
                      animationDuration={600}
                    />
                  </RadialBarChart>
                </ResponsiveContainer>

                {/* Center Score Readout */}
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none pt-3">
                  <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    Health Index
                  </span>
                  <div className="flex items-baseline gap-1 mt-0.5">
                    <span
                      className="text-5xl font-extrabold tracking-tight font-display tabular-nums transition-colors duration-200"
                      style={{ color: activeColor }}
                    >
                      {analysis.overallScore}
                    </span>
                    <span className="text-sm font-semibold text-slate-400 dark:text-slate-500 tabular-nums">
                      / 100
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 mt-2 text-xs font-semibold">
                    {renderBandIcon()}
                    <span className={analysis.band.badgeTextClass}>
                      {analysis.band.readinessLabel}
                    </span>
                  </div>
                </div>
              </div>

              {/* Color-Coded Scale Legend */}
              <div className="grid grid-cols-4 gap-2 text-center text-[11px] text-slate-500 dark:text-slate-400 pt-2 pb-5 border-b border-slate-200 dark:border-slate-800">
                <div>
                  <span className="inline-block w-full h-1.5 rounded-full bg-red-600 dark:bg-red-500 mb-1" />
                  <span className="tabular-nums font-medium">0–49 Risk</span>
                </div>
                <div>
                  <span className="inline-block w-full h-1.5 rounded-full bg-amber-500 mb-1" />
                  <span className="tabular-nums font-medium">50–74 Fair</span>
                </div>
                <div>
                  <span className="inline-block w-full h-1.5 rounded-full bg-emerald-600 dark:bg-emerald-500 mb-1" />
                  <span className="tabular-nums font-medium">75–89 Good</span>
                </div>
                <div>
                  <span className="inline-block w-full h-1.5 rounded-full bg-[#4d7c0f] dark:bg-[#84cc16] mb-1" />
                  <span className="tabular-nums font-medium">90+ Ready</span>
                </div>
              </div>

              {/* Diagnostic Summary & Exposure */}
              <div className="py-5 space-y-4 border-b border-slate-200 dark:border-slate-800">
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {analysis.band.summary}
                </p>

                <div className="grid grid-cols-2 gap-4 pt-1">
                  <div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      Protected Value ({currencyConfig.code})
                    </div>
                    <div className="text-lg sm:text-xl font-extrabold text-[#0b1528] dark:text-white tabular-nums mt-0.5 font-display">
                      {formatFromUSD(analysis.totalAnnualProtectedUSD)}
                      <span className="text-xs font-medium text-slate-400"> / yr</span>
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      Recoverable Leakage
                    </div>
                    <div
                      className={`text-lg sm:text-xl font-extrabold tabular-nums mt-0.5 font-display ${
                        analysis.totalAnnualExposureUSD > 0
                          ? 'text-amber-700 dark:text-amber-400'
                          : 'text-emerald-700 dark:text-[#84cc16]'
                      }`}
                    >
                      {formatFromUSD(analysis.totalAnnualExposureUSD)}
                      <span className="text-xs font-medium text-slate-400"> / yr</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Step-by-Step Action Plan (Expandable, Score-Specific) */}
              <div className="py-5 border-b border-slate-200 dark:border-slate-800">
                <div className="flex items-center justify-between gap-2 mb-3">
                  <div className="flex items-center gap-2 min-w-0">
                    <ListChecks className="w-4 h-4 text-[#0f2b5c] dark:text-[#84cc16] shrink-0" />
                    <h4 className="text-xs sm:text-sm font-bold text-[#0b1528] dark:text-white font-display truncate">
                      Step-by-Step Action Plan
                    </h4>
                  </div>
                  <button
                    type="button"
                    onClick={toggleExpandAllSteps}
                    className="text-[11px] font-semibold text-[#0f2b5c] dark:text-[#84cc16] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {allStepsExpanded ? 'Collapse all' : 'Expand all'}
                  </button>
                </div>

                <div className="text-[11px] text-slate-500 dark:text-slate-400 mb-3">
                  <span>Tailored for {analysis.band.label}</span>
                  <span aria-hidden="true" className="mx-1.5">·</span>
                  <span className="tabular-nums">{actionPlan.length} guided steps</span>
                </div>

                <div className="divide-y divide-slate-200 dark:divide-slate-800 rounded-xl bg-white dark:bg-[#070e1b] border border-slate-200 dark:border-slate-800">
                  {actionPlan.map((step) => {
                    const isExpanded = expandedStepIds.includes(step.id);
                    return (
                      <div key={step.id}>
                        <button
                          type="button"
                          id={`action-plan-toggle-${step.id}`}
                          aria-expanded={isExpanded}
                          aria-controls={`action-plan-panel-${step.id}`}
                          onClick={() => toggleStepExpanded(step.id)}
                          className="w-full px-3.5 py-3 flex items-center justify-between gap-2.5 text-left hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors cursor-pointer"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span
                              className="text-xs font-mono font-bold tabular-nums shrink-0"
                              style={{ color: activeColor }}
                            >
                              {step.stepNumber}
                            </span>
                            <div className="min-w-0">
                              <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                                {step.title}
                              </div>
                              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                                {step.timeframe}
                              </div>
                            </div>
                          </div>
                          <ChevronDown
                            className={`w-4 h-4 text-slate-400 shrink-0 transition-transform duration-200 ${
                              isExpanded ? 'rotate-180 text-[#0f2b5c] dark:text-[#84cc16]' : ''
                            }`}
                          />
                        </button>

                        {isExpanded && (
                          <div
                            id={`action-plan-panel-${step.id}`}
                            role="region"
                            aria-labelledby={`action-plan-toggle-${step.id}`}
                            className="px-3.5 pb-3.5 pt-1 space-y-3 border-t border-slate-100 dark:border-slate-800/70"
                          >
                            <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                              {step.tips.map((tip, tipIdx) => (
                                <li key={tipIdx} className="flex items-start gap-2">
                                  <span
                                    aria-hidden="true"
                                    className="mt-1.5 w-1 h-1 rounded-full bg-slate-400 dark:bg-slate-500 shrink-0"
                                  />
                                  <span>{tip}</span>
                                </li>
                              ))}
                            </ul>

                            <div className="flex flex-wrap items-center gap-2 pt-1">
                              <a
                                href={step.primaryTool.href}
                                onClick={(e) =>
                                  handleJumpToTool(e, step.primaryTool.href)
                                }
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#0f2b5c] dark:bg-[#84cc16] hover:bg-[#153e85] dark:hover:bg-[#9ae620] text-white dark:text-[#0b1528] text-[11px] font-bold transition-colors whitespace-nowrap"
                              >
                                <span>{step.primaryTool.label}</span>
                                <ArrowUpRight className="w-3 h-3" />
                              </a>

                              {step.secondaryTool && (
                                <a
                                  href={step.secondaryTool.href}
                                  onClick={(e) =>
                                    handleJumpToTool(
                                      e,
                                      step.secondaryTool!.href
                                    )
                                  }
                                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-[11px] font-semibold transition-colors whitespace-nowrap"
                                >
                                  <span>{step.secondaryTool.label}</span>
                                  <ArrowUpRight className="w-3 h-3" />
                                </a>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* 5-Pillar Weight Breakdown */}
              <div className="py-5 space-y-3">
                <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Pillar Contributions
                </div>
                {analysis.metrics.map(({ habit, selectedLevel, weightedScore, maxWeightedScore }) => {
                  const pct = selectedLevel.score;
                  const barColor =
                    pct < 50
                      ? 'bg-red-600 dark:bg-red-500'
                      : pct < 75
                      ? 'bg-amber-500'
                      : pct < 90
                      ? 'bg-emerald-600 dark:bg-emerald-500'
                      : 'bg-[#4d7c0f] dark:bg-[#84cc16]';
                  return (
                    <div key={habit.id} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-slate-700 dark:text-slate-300 font-medium truncate pr-2">
                          {habit.title}
                        </span>
                        <span className="font-mono text-[11px] font-semibold text-slate-600 dark:text-slate-400 tabular-nums shrink-0">
                          {Math.round(weightedScore)}/{maxWeightedScore} pts
                        </span>
                      </div>
                      <div className="h-1.5 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-300 ${barColor}`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <button
              type="button"
              onClick={() =>
                onOpenGetStarted(
                  `Financial Health Plan (${analysis.overallScore}/100)`
                )
              }
              className="w-full mt-2 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#0f2b5c] dark:bg-[#84cc16] hover:bg-[#153e85] dark:hover:bg-[#9ae620] text-white dark:text-[#0b1528] text-xs font-bold shadow-sm transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>Automate These Habits in MsmeBooks</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* Right Column: Bookkeeping Habit Inputs & Prioritized Action Plan */}
          <div className="lg:col-span-7 rounded-2xl bg-[#f8fafc] dark:bg-[#0b1424] border border-slate-200 dark:border-slate-800 p-6 sm:p-8 flex flex-col justify-between gap-8">
            {/* Habit Controls */}
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-200 dark:border-slate-800">
                <div>
                  <h3 className="text-base font-bold text-[#0b1528] dark:text-white font-display">
                    Your Bookkeeping & Compliance Habits
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Adjust any habit below to see real-time impact on your score and compliance risk.
                  </p>
                </div>
                <span className="text-xs font-mono font-semibold text-slate-500 dark:text-slate-400 tabular-nums">
                  5 Factors · 100 pts max
                </span>
              </div>

              <div className="divide-y divide-slate-200 dark:divide-slate-800">
                {analysis.metrics.map(({ habit, selectedLevel }) => {
                  const isRecentlyImproved = lastAppliedHabitId === habit.id;
                  return (
                    <div key={habit.id} className="py-4 first:pt-5 last:pb-2">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 mb-2">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-bold text-slate-900 dark:text-white">
                              {habit.title}
                            </span>
                            {isRecentlyImproved && (
                              <span className="text-[11px] font-semibold text-emerald-700 dark:text-[#84cc16]">
                                · Updated
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                            {selectedLevel.description}
                          </p>
                        </div>
                        <div className="text-xs font-mono font-semibold text-slate-600 dark:text-slate-300 tabular-nums shrink-0">
                          {selectedLevel.score}/100 · {habit.weightPercent}% wt
                        </div>
                      </div>

                      <div
                        className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 p-1 rounded-xl bg-white dark:bg-[#070e1b] border border-slate-200 dark:border-slate-800"
                        role="group"
                        aria-label={`${habit.title} maturity level`}
                      >
                        {habit.levels.map((level) => {
                          const isSelected = selectedLevel.index === level.index;
                          return (
                            <button
                              key={level.index}
                              type="button"
                              aria-pressed={isSelected}
                              onClick={() =>
                                handleSelectHabitLevel(habit.id, level.index)
                              }
                              className={`px-2.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap truncate transition-colors cursor-pointer ${
                                isSelected
                                  ? 'bg-[#0f2b5c] dark:bg-blue-600 text-white shadow-xs'
                                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70'
                              }`}
                              title={level.label}
                            >
                              {level.shortLabel}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Prioritized Actionable Recommendations */}
            <div className="pt-6 border-t border-slate-200 dark:border-slate-800">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <div className="flex items-center gap-2">
                  <Wrench className="w-4 h-4 text-[#0f2b5c] dark:text-[#84cc16]" />
                  <h3 className="text-base font-bold text-[#0b1528] dark:text-white font-display">
                    Priority Actions to Improve Business Health
                  </h3>
                </div>
                {analysis.recommendations.length > 0 && (
                  <button
                    type="button"
                    onClick={handleApplyAllOptimizations}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0f2b5c] dark:text-[#84cc16] hover:underline cursor-pointer whitespace-nowrap"
                  >
                    <TrendingUp className="w-3.5 h-3.5" />
                    <span>Simulate Optimal Workflow</span>
                  </button>
                )}
              </div>

              {analysis.recommendations.length === 0 ? (
                <div className="rounded-xl bg-white dark:bg-[#070e1b] border border-emerald-200 dark:border-emerald-900/60 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <ShieldCheck className="w-5 h-5 text-emerald-600 dark:text-[#84cc16] shrink-0 mt-0.5" />
                    <div>
                      <div className="text-sm font-bold text-slate-900 dark:text-white">
                        100/100 Peak Financial Hygiene Achieved
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                        All 5 bookkeeping and tax compliance habits are operating at institutional grade. Your ledger is structured for zero-penalty filings and commercial lending readiness.
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenGetStarted('Optimal Financial Health')}
                    className="px-4 py-2 rounded-xl bg-[#84cc16] hover:bg-[#9ae620] text-[#0b1528] text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Lock In With MsmeBooks
                  </button>
                </div>
              ) : (
                <div className="divide-y divide-slate-200 dark:divide-slate-800 rounded-xl bg-white dark:bg-[#070e1b] border border-slate-200 dark:border-slate-800">
                  {analysis.recommendations.map((rec, idx) => (
                    <div
                      key={rec.habit.id}
                      className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 mb-1">
                          <span className="font-bold text-[#0f2b5c] dark:text-[#84cc16] tabular-nums">
                            0{idx + 1}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="font-semibold text-slate-700 dark:text-slate-300">
                            {rec.habit.title}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono font-semibold text-emerald-700 dark:text-[#84cc16] tabular-nums">
                            +{rec.potentialScoreGain} pts
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono tabular-nums">
                            Save {formatFromUSD(rec.estimatedSavingsGainUSD)}/yr
                          </span>
                        </div>
                        <div className="text-sm font-bold text-slate-900 dark:text-white">
                          {rec.habit.actionTitle}
                        </div>
                        <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                          {rec.habit.actionDetail}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleApplyRecommendation(rec.habit.id)}
                        className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-[#0f2b5c] dark:hover:bg-[#84cc16] text-slate-800 dark:text-slate-100 hover:text-white dark:hover:text-[#0b1528] text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <span>Apply Improvement</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
