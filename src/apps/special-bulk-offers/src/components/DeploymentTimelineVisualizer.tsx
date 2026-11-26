import React, { useMemo, useState } from 'react';
import {
  CalendarClock,
  CheckCircle2,
  Clock,
  GitBranch,
  Layers,
  Rocket,
  SlidersHorizontal,
  Users,
  Warehouse,
  Zap,
  ChevronRight,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { BusinessModule } from '../types';
import {
  DeploymentPhase,
  ModuleComplexityLevel,
  OnboardingPace,
  estimateDeploymentTimeline,
} from '../utils/deploymentTimeline';

interface DeploymentTimelineVisualizerProps {
  selectedModules: BusinessModule[];
  allModules: BusinessModule[];
  users: number;
  branches: number;
  warehouses: number;
  businessTypeName?: string;
  onInspectModule?: (mod: BusinessModule) => void;
}

const PHASE_TONE_STYLES: Record<
  DeploymentPhase['tone'],
  {
    svgFill: string;
    svgStroke: string;
    activeCard: string;
    badgeText: string;
    dotBg: string;
  }
> = {
  blue: {
    svgFill: '#2563eb',
    svgStroke: '#60a5fa',
    activeCard:
      'bg-blue-50/90 dark:bg-blue-950/40 border-blue-300 dark:border-blue-700',
    badgeText: 'text-blue-700 dark:text-blue-300',
    dotBg: 'bg-blue-600 dark:bg-blue-400',
  },
  emerald: {
    svgFill: '#059669',
    svgStroke: '#34d399',
    activeCard:
      'bg-emerald-50/90 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-700',
    badgeText: 'text-emerald-700 dark:text-emerald-300',
    dotBg: 'bg-emerald-600 dark:bg-emerald-400',
  },
  amber: {
    svgFill: '#d97706',
    svgStroke: '#fbbf24',
    activeCard:
      'bg-amber-50/90 dark:bg-amber-950/40 border-amber-300 dark:border-amber-700',
    badgeText: 'text-amber-700 dark:text-amber-300',
    dotBg: 'bg-amber-600 dark:bg-amber-400',
  },
  violet: {
    svgFill: '#7c3aed',
    svgStroke: '#a78bfa',
    activeCard:
      'bg-violet-50/90 dark:bg-violet-950/40 border-violet-300 dark:border-violet-700',
    badgeText: 'text-violet-700 dark:text-violet-300',
    dotBg: 'bg-violet-600 dark:bg-violet-400',
  },
};

const COMPLEXITY_META: Record<
  ModuleComplexityLevel,
  { label: string; textClass: string; barHex: string }
> = {
  high: {
    label: 'High',
    textClass: 'text-amber-700 dark:text-amber-300',
    barHex: '#d97706',
  },
  moderate: {
    label: 'Moderate',
    textClass: 'text-blue-700 dark:text-blue-300',
    barHex: '#2563eb',
  },
  low: {
    label: 'Core / Fast',
    textClass: 'text-emerald-700 dark:text-emerald-300',
    barHex: '#059669',
  },
};

function formatDayRange(startDay: number, endDay: number): string {
  const startLabel = Math.max(1, Math.floor(startDay) + 1);
  const endLabel = Math.max(startLabel, Math.ceil(endDay));
  if (startLabel === endLabel) return `Day ${startLabel}`;
  return `Day ${startLabel}–${endLabel}`;
}

export const DeploymentTimelineVisualizer: React.FC<
  DeploymentTimelineVisualizerProps
> = ({
  selectedModules,
  allModules,
  users,
  branches,
  warehouses,
  businessTypeName,
  onInspectModule,
}) => {
  const [pace, setPace] = useState<OnboardingPace>('standard');
  const [activePhaseId, setActivePhaseId] =
    useState<DeploymentPhase['id']>('configuration');
  const [complexityFilter, setComplexityFilter] = useState<
    'all' | ModuleComplexityLevel
  >('all');
  const [showModuleBreakdown, setShowModuleBreakdown] = useState<boolean>(false);

  const estimate = useMemo(
    () =>
      estimateDeploymentTimeline({
        selectedModules,
        allModules,
        users,
        branches,
        warehouses,
        pace,
      }),
    [selectedModules, allModules, users, branches, warehouses, pace]
  );

  const activePhase = useMemo(
    () =>
      estimate.phases.find((p) => p.id === activePhaseId) || estimate.phases[0],
    [estimate.phases, activePhaseId]
  );

  const filteredProfiles = useMemo(() => {
    if (complexityFilter === 'all') return estimate.moduleProfiles;
    return estimate.moduleProfiles.filter(
      (p) => p.complexity === complexityFilter
    );
  }, [estimate.moduleProfiles, complexityFilter]);

  const maxDriverHours = useMemo(() => {
    return Math.max(1, ...estimate.drivers.map((d) => d.impactHours));
  }, [estimate.drivers]);

  // Generate cleanly spaced day axis ticks without crowding wide timelines
  const dayTicks = useMemo(() => {
    const total = estimate.totalBusinessDays;
    const maxTicks = 8;
    const step = total <= maxTicks ? 1 : Math.ceil(total / maxTicks);
    const ticks: number[] = [];
    for (let d = 1; d <= total; d += step) {
      ticks.push(d);
    }
    if (ticks[ticks.length - 1] !== total) {
      ticks.push(total);
    }
    return ticks;
  }, [estimate.totalBusinessDays]);

  const daysSavedAccelerated = Math.max(
    0,
    estimate.standardBusinessDays - estimate.acceleratedBusinessDays
  );

  const complexitySummaryColor =
    estimate.complexityTier === 'Enterprise Deployment'
      ? 'text-amber-700 dark:text-amber-300'
      : estimate.complexityTier === 'Standard Rollout'
        ? 'text-blue-700 dark:text-blue-300'
        : 'text-emerald-700 dark:text-emerald-300';

  return (
    <section
      aria-label="Deployment Timeline Visualizer"
      className="mt-10 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm overflow-hidden"
    >
      {/* Top Header & Onboarding Pace Switch */}
      <div className="p-5 sm:p-6 border-b border-slate-200 dark:border-slate-800 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-semibold text-blue-700 dark:text-blue-400">
            <CalendarClock className="w-4 h-4 shrink-0" />
            <span>Implementation &amp; Onboarding Planner</span>
            {businessTypeName && (
              <>
                <span aria-hidden="true" className="text-slate-400">
                  ·
                </span>
                <span className="text-slate-600 dark:text-slate-400">
                  {businessTypeName}
                </span>
              </>
            )}
          </div>
          <h3 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
            Deployment Timeline Visualizer
          </h3>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
            Live configuration &amp; training estimate calculated from your{' '}
            <span className="font-semibold text-slate-800 dark:text-slate-200 tabular-nums">
              {selectedModules.length} selected module
              {selectedModules.length === 1 ? '' : 's'}
            </span>
            , module dependency complexity, team size, and multi-site footprint.
          </p>
        </div>

        {/* Interactive Rollout Pace Toggle */}
        <div className="flex flex-col sm:items-end gap-1.5 shrink-0">
          <div
            role="group"
            aria-label="Select onboarding rollout pace"
            className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
          >
            <button
              type="button"
              onClick={() => setPace('standard')}
              className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                pace === 'standard'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Standard Rollout
            </button>
            <button
              type="button"
              onClick={() => setPace('accelerated')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                pace === 'accelerated'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Zap className="w-3.5 h-3.5 shrink-0" />
              <span>Accelerated Track</span>
            </button>
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
            {pace === 'accelerated'
              ? `Dedicated parallel onboarding specialists active (${daysSavedAccelerated} day${daysSavedAccelerated === 1 ? '' : 's'} faster)`
              : daysSavedAccelerated > 0
                ? `Switch to Accelerated Track to save ~${daysSavedAccelerated} business day${daysSavedAccelerated === 1 ? '' : 's'}`
                : 'Self-guided rollout with standard implementation support'}
          </p>
        </div>
      </div>

      {/* 4-Column KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-200 dark:divide-slate-800 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40">
        <div className="p-4 sm:p-5">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400">
            <Clock className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
            <span>Estimated Duration</span>
          </div>
          <div className="mt-1.5 flex items-baseline gap-2">
            <span className="text-2xl font-black text-slate-900 dark:text-white tabular-nums">
              {estimate.totalBusinessDays} Business Day
              {estimate.totalBusinessDays === 1 ? '' : 's'}
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 tabular-nums">
            ~{estimate.totalSetupHours} implementation hrs total
          </p>
        </div>

        <div className="p-4 sm:p-5">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400">
            <Layers className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            <span>Complexity Profile</span>
          </div>
          <div className={`mt-1.5 text-lg sm:text-xl font-black ${complexitySummaryColor}`}>
            {estimate.complexityTier}
          </div>
          <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 tabular-nums">
            {estimate.complexityBreakdown.highCount} high ·{' '}
            {estimate.complexityBreakdown.moderateCount} moderate ·{' '}
            {estimate.complexityBreakdown.lowCount} core
          </p>
        </div>

        <div className="p-4 sm:p-5">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400">
            <Users className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
            <span>Team &amp; Site Footprint</span>
          </div>
          <div className="mt-1.5 text-lg sm:text-xl font-black text-slate-900 dark:text-white tabular-nums">
            {users} User{users === 1 ? '' : 's'}
          </div>
          <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 flex items-center gap-2 tabular-nums">
            <span className="inline-flex items-center gap-1">
              <GitBranch className="w-3 h-3" />
              {branches} Branch{branches === 1 ? '' : 'es'}
            </span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1">
              <Warehouse className="w-3 h-3" />
              {warehouses} Warehouse{warehouses === 1 ? '' : 's'}
            </span>
          </p>
        </div>

        <div className="p-4 sm:p-5">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400">
            <Rocket className="w-3.5 h-3.5 text-violet-600 dark:text-violet-400" />
            <span>Projected Go-Live</span>
          </div>
          <div className="mt-1.5 text-lg sm:text-xl font-black text-slate-900 dark:text-white tabular-nums">
            {estimate.estimatedGoLiveShort}
          </div>
          <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 tabular-nums">
            Target cutover: {estimate.estimatedGoLiveDate}
          </p>
        </div>
      </div>

      {/* Main Timeline Body */}
      <div className="p-5 sm:p-6 space-y-6">
        {selectedModules.length === 0 && (
          <div className="rounded-xl border border-amber-200 dark:border-amber-800/70 bg-amber-50/70 dark:bg-amber-950/30 px-4 py-3 text-xs text-amber-900 dark:text-amber-200 flex flex-wrap items-center justify-between gap-2">
            <span>
              No modules are currently added to your custom bundle — showing
              baseline workspace &amp; {users}-user seat provisioning time. Add
              modules above to model full configuration effort.
            </span>
          </div>
        )}

        {/* Interactive Gantt Chart */}
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <h4 className="text-sm font-black text-slate-900 dark:text-white">
              Phased Rollout Schedule
            </h4>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Select any phase bar below to inspect onboarding tasks
            </span>
          </div>

          {/* Day Ruler Header */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-end pb-2 border-b border-slate-200 dark:border-slate-800">
            <div className="lg:col-span-4 text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Implementation Phase
            </div>
            <div className="lg:col-span-8 hidden sm:flex items-center justify-between text-[11px] font-mono text-slate-500 dark:text-slate-400 tabular-nums px-1">
              {dayTicks.map((dayNum) => (
                <span key={dayNum}>Day {dayNum}</span>
              ))}
            </div>
          </div>

          {/* 4 Phase Rows */}
          <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
            {estimate.phases.map((phase) => {
              const isSelected = activePhase.id === phase.id;
              const tone = PHASE_TONE_STYLES[phase.tone];
              const totalDaysSpan = Math.max(1, estimate.totalBusinessDays);
              const barX = Math.max(
                0,
                Math.min(960, (phase.startDay / totalDaysSpan) * 1000)
              );
              const rawBarWidth = (phase.durationDays / totalDaysSpan) * 1000;
              const barWidth = Math.max(
                48,
                Math.min(1000 - barX, rawBarWidth)
              );

              return (
                <button
                  key={phase.id}
                  type="button"
                  onClick={() => setActivePhaseId(phase.id)}
                  className={`w-full text-left py-3 px-2 sm:px-3 rounded-xl transition-colors cursor-pointer grid grid-cols-1 lg:grid-cols-12 gap-3 items-center ${
                    isSelected
                      ? `${tone.activeCard} border my-1`
                      : 'hover:bg-slate-50 dark:hover:bg-slate-800/50 border border-transparent'
                  }`}
                >
                  <div className="lg:col-span-4 flex items-center justify-between gap-2 min-w-0">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span
                          className={`text-xs font-mono font-bold tabular-nums ${tone.badgeText}`}
                        >
                          0{phase.index}.
                        </span>
                        <span className="text-sm font-bold text-slate-900 dark:text-white truncate">
                          {phase.shortTitle}
                        </span>
                      </div>
                      <div className="mt-0.5 flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                        <span>{formatDayRange(phase.startDay, phase.endDay)}</span>
                        <span aria-hidden="true">·</span>
                        <span>{phase.setupHours} hrs</span>
                      </div>
                    </div>
                    <ChevronRight
                      className={`w-4 h-4 shrink-0 transition-transform ${
                        isSelected
                          ? `${tone.badgeText} rotate-90 lg:rotate-0`
                          : 'text-slate-400'
                      }`}
                    />
                  </div>

                  {/* Proportional SVG Gantt Track (no inline CSS styles) */}
                  <div className="lg:col-span-8">
                    <svg
                      viewBox="0 0 1000 32"
                      className="w-full h-8 block"
                      role="img"
                      aria-label={`${phase.title}: ${formatDayRange(
                        phase.startDay,
                        phase.endDay
                      )}, ${phase.setupHours} hours`}
                    >
                      {/* Track background */}
                      <rect
                        x="0"
                        y="6"
                        width="1000"
                        height="20"
                        rx="6"
                        className="fill-slate-100 dark:fill-slate-800"
                      />

                      {/* Vertical day gridlines */}
                      {dayTicks.slice(1, -1).map((tick) => {
                        const gx = Math.round(
                          ((tick - 1) / totalDaysSpan) * 1000
                        );
                        return (
                          <line
                            key={tick}
                            x1={gx}
                            y1="6"
                            x2={gx}
                            y2="26"
                            className="stroke-slate-200 dark:stroke-slate-700"
                            strokeWidth="1"
                            strokeDasharray="3 3"
                          />
                        );
                      })}

                      {/* Active Phase Bar */}
                      <rect
                        x={barX}
                        y="6"
                        width={barWidth}
                        height="20"
                        rx="6"
                        fill={tone.svgFill}
                        opacity={isSelected ? 1 : 0.82}
                        stroke={isSelected ? tone.svgStroke : 'none'}
                        strokeWidth={isSelected ? 2 : 0}
                      />

                      {/* Phase duration label placed neatly inside or alongside the bar */}
                      <text
                        x={
                          barWidth >= 145
                            ? barX + 12
                            : barX + barWidth + 10 <= 910
                              ? barX + barWidth + 10
                              : Math.max(8, barX - 96)
                        }
                        y="20"
                        fontSize="11.5"
                        fontWeight="700"
                        className={
                          barWidth >= 145
                            ? 'fill-white'
                            : 'fill-slate-700 dark:fill-slate-200'
                        }
                      >
                        {phase.durationDays}d · {phase.setupHours}h
                      </text>
                    </svg>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Phase Inspector + Effort Drivers Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 pt-2 border-t border-slate-200 dark:border-slate-800">
          {/* Active Phase Checklist */}
          <div className="lg:col-span-7 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span
                  className={`text-xs font-mono font-bold tabular-nums ${
                    PHASE_TONE_STYLES[activePhase.tone].badgeText
                  }`}
                >
                  Phase 0{activePhase.index}
                </span>
                <h5 className="text-sm sm:text-base font-black text-slate-900 dark:text-white">
                  {activePhase.title}
                </h5>
              </div>
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 tabular-nums">
                {formatDayRange(activePhase.startDay, activePhase.endDay)} ·{' '}
                {activePhase.setupHours} hrs estimated
              </span>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              {activePhase.summary}
            </p>

            <ul className="space-y-2 pt-1">
              {activePhase.tasks.map((task, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2.5 text-xs text-slate-700 dark:text-slate-300"
                >
                  <CheckCircle2
                    className={`w-4 h-4 shrink-0 mt-0.5 ${
                      PHASE_TONE_STYLES[activePhase.tone].badgeText
                    }`}
                  />
                  <span>{task}</span>
                </li>
              ))}
            </ul>

            {activePhase.keyModules.length > 0 && (
              <div className="pt-2 text-[11px] text-slate-500 dark:text-slate-400">
                <span className="font-bold text-slate-700 dark:text-slate-300">
                  Key modules in this phase:{' '}
                </span>
                <span>{activePhase.keyModules.join(' · ')}</span>
              </div>
            )}
          </div>

          {/* Workload Effort Drivers */}
          <div className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <SlidersHorizontal className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                <h5 className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-wider">
                  Effort Drivers
                </h5>
              </div>
              <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 tabular-nums">
                {estimate.totalSetupHours}h total
              </span>
            </div>

            <div className="space-y-2.5">
              {estimate.drivers.map((driver) => {
                const barW = Math.max(
                  24,
                  Math.round((driver.impactHours / maxDriverHours) * 200)
                );
                return (
                  <div key={driver.id} className="space-y-1">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-slate-800 dark:text-slate-200 truncate">
                        {driver.label}
                      </span>
                      <span className="font-mono font-bold text-slate-700 dark:text-slate-300 tabular-nums shrink-0">
                        {driver.impactHours}h
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <svg
                        viewBox="0 0 200 6"
                        className="w-full h-1.5 block flex-1"
                        aria-hidden="true"
                      >
                        <rect
                          x="0"
                          y="0"
                          width="200"
                          height="6"
                          rx="3"
                          className="fill-slate-200 dark:fill-slate-800"
                        />
                        <rect
                          x="0"
                          y="0"
                          width={barW}
                          height="6"
                          rx="3"
                          className="fill-blue-600 dark:fill-blue-400"
                        />
                      </svg>
                      <span className="text-[10.5px] text-slate-500 dark:text-slate-400 truncate max-w-[155px] text-right">
                        {driver.detail}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Module Complexity Breakdown Accordion */}
        {estimate.moduleProfiles.length > 0 && (
          <div className="pt-2 border-t border-slate-200 dark:border-slate-800">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setShowModuleBreakdown((prev) => !prev)}
                className="inline-flex items-center gap-2 text-xs font-bold text-slate-800 dark:text-slate-200 hover:text-blue-600 dark:hover:text-blue-400 transition-colors cursor-pointer"
              >
                {showModuleBreakdown ? (
                  <ChevronUp className="w-4 h-4" />
                ) : (
                  <ChevronDown className="w-4 h-4" />
                )}
                <span>
                  {showModuleBreakdown ? 'Hide' : 'Inspect'} Module-by-Module
                  Complexity Breakdown ({estimate.moduleProfiles.length})
                </span>
              </button>

              {showModuleBreakdown && (
                <div
                  role="group"
                  aria-label="Filter modules by onboarding complexity"
                  className="inline-flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800"
                >
                  {(
                    [
                      { key: 'all', label: 'All' },
                      {
                        key: 'high',
                        label: `High (${estimate.complexityBreakdown.highCount})`,
                      },
                      {
                        key: 'moderate',
                        label: `Moderate (${estimate.complexityBreakdown.moderateCount})`,
                      },
                      {
                        key: 'low',
                        label: `Core (${estimate.complexityBreakdown.lowCount})`,
                      },
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab.key}
                      type="button"
                      onClick={() => setComplexityFilter(tab.key)}
                      className={`px-2.5 py-1 rounded-md text-[11px] font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
                        complexityFilter === tab.key
                          ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {showModuleBreakdown && (
              <div className="mt-3 overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 text-slate-500 dark:text-slate-400">
                      <th className="py-2.5 px-3 font-bold">Module</th>
                      <th className="py-2.5 px-3 font-bold">Complexity</th>
                      <th className="py-2.5 px-3 font-bold">Setup Driver</th>
                      <th className="py-2.5 px-3 font-bold text-right">
                        Est. Setup
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                    {filteredProfiles.length === 0 ? (
                      <tr>
                        <td
                          colSpan={4}
                          className="py-4 px-3 text-center text-slate-500 dark:text-slate-400"
                        >
                          No selected modules match this complexity level.
                        </td>
                      </tr>
                    ) : (
                      filteredProfiles.map((profile) => {
                        const meta = COMPLEXITY_META[profile.complexity];
                        return (
                          <tr
                            key={profile.module.id}
                            className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                          >
                            <td className="py-2.5 px-3 font-bold text-slate-900 dark:text-white whitespace-nowrap">
                              {onInspectModule ? (
                                <button
                                  type="button"
                                  onClick={() => onInspectModule(profile.module)}
                                  className="hover:text-blue-600 dark:hover:text-blue-400 hover:underline text-left cursor-pointer"
                                >
                                  {profile.module.name}
                                </button>
                              ) : (
                                profile.module.name
                              )}
                            </td>
                            <td
                              className={`py-2.5 px-3 font-bold whitespace-nowrap ${meta.textClass}`}
                            >
                              {meta.label}
                            </td>
                            <td className="py-2.5 px-3 text-slate-600 dark:text-slate-400 min-w-[220px]">
                              {profile.reason}
                            </td>
                            <td className="py-2.5 px-3 text-right font-mono font-bold text-slate-800 dark:text-slate-200 tabular-nums whitespace-nowrap">
                              {profile.setupHours} hrs
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
};
