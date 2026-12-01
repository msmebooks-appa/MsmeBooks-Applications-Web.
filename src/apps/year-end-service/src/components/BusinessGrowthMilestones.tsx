import React, { useEffect, useMemo, useState } from 'react';
import {
  Award,
  BookCheck,
  Building2,
  Check,
  CheckCircle2,
  Clock,
  Landmark,
  Lock,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Trophy,
  Users,
  ArrowRight,
  Zap,
} from 'lucide-react';
import {
  DEFAULT_COMPLETED_MILESTONES,
  GROWTH_MILESTONE_TASKS,
  GrowthMilestoneTask,
  MilestoneIconKey,
  READINESS_RANKS,
} from '../data/growthMilestones';
import { useLanguage } from '../context/LanguageContext';

interface BusinessGrowthMilestonesProps {
  onOpenGetStarted: (planName?: string) => void;
}

const STORAGE_KEY = 'msme_growth_milestones_v1';

const ICON_COMPONENTS: Record<
  MilestoneIconKey,
  React.ComponentType<{ className?: string }>
> = {
  Building2,
  BookCheck,
  Landmark,
  ShieldCheck,
  Users,
  Award,
};

const TIER_BADGE_STYLES: Record<GrowthMilestoneTask['tier'], string> = {
  Foundation:
    'bg-blue-50 dark:bg-blue-950/60 text-[#0866FF] dark:text-blue-300 border-blue-200/80 dark:border-blue-800/80',
  'Compliance & Feeds':
    'bg-[#84cc16]/15 dark:bg-[#84cc16]/15 text-[#3f6212] dark:text-[#a3e635] border-[#84cc16]/35',
  'Audit & Scale':
    'bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 border-amber-200/80 dark:border-amber-800/70',
};

export const BusinessGrowthMilestones: React.FC<
  BusinessGrowthMilestonesProps
> = ({ onOpenGetStarted }) => {
  const { t } = useLanguage();

  const [completedIds, setCompletedIds] = useState<string[]>(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          const validIds = new Set(GROWTH_MILESTONE_TASKS.map((item) => item.id));
          return parsed.filter(
            (id): id is string => typeof id === 'string' && validIds.has(id)
          );
        }
      }
    } catch {
      // Fallback safely if localStorage is unavailable
    }
    return DEFAULT_COMPLETED_MILESTONES;
  });

  const [recentlyUnlockedId, setRecentlyUnlockedId] = useState<string | null>(
    null
  );
  const [selectedBadgeId, setSelectedBadgeId] = useState<string>(
    GROWTH_MILESTONE_TASKS[0].id
  );

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(completedIds));
    } catch {
      // Ignore storage write restrictions
    }
  }, [completedIds]);

  useEffect(() => {
    if (!recentlyUnlockedId) return;
    const timer = window.setTimeout(() => {
      setRecentlyUnlockedId(null);
    }, 4500);
    return () => window.clearTimeout(timer);
  }, [recentlyUnlockedId]);

  const completedSet = useMemo(() => new Set(completedIds), [completedIds]);

  const totalPoints = useMemo(
    () =>
      GROWTH_MILESTONE_TASKS.reduce(
        (sum, task) => (completedSet.has(task.id) ? sum + task.points : sum),
        0
      ),
    [completedSet]
  );

  const maxPoints = useMemo(
    () => GROWTH_MILESTONE_TASKS.reduce((sum, task) => sum + task.points, 0),
    []
  );

  const completionPercent = Math.round((totalPoints / maxPoints) * 100);
  const completedCount = completedIds.length;
  const totalCount = GROWTH_MILESTONE_TASKS.length;

  const currentRank = useMemo(() => {
    let matched = READINESS_RANKS[0];
    for (const rank of READINESS_RANKS) {
      if (completionPercent >= rank.minPercent) {
        matched = rank;
      }
    }
    return matched;
  }, [completionPercent]);

  const nextPendingTask = useMemo(
    () => GROWTH_MILESTONE_TASKS.find((task) => !completedSet.has(task.id)),
    [completedSet]
  );

  const recentlyUnlockedTask = useMemo(
    () =>
      GROWTH_MILESTONE_TASKS.find((task) => task.id === recentlyUnlockedId) ||
      null,
    [recentlyUnlockedId]
  );

  const inspectedBadgeTask = useMemo(
    () =>
      GROWTH_MILESTONE_TASKS.find((task) => task.id === selectedBadgeId) ||
      GROWTH_MILESTONE_TASKS[0],
    [selectedBadgeId]
  );

  const toggleMilestone = (taskId: string) => {
    setSelectedBadgeId(taskId);
    setCompletedIds((prev) => {
      const exists = prev.includes(taskId);
      if (exists) {
        if (recentlyUnlockedId === taskId) {
          setRecentlyUnlockedId(null);
        }
        return prev.filter((id) => id !== taskId);
      }
      setRecentlyUnlockedId(taskId);
      return [...prev, taskId];
    });
  };

  const handleCompleteNext = () => {
    if (!nextPendingTask) return;
    setSelectedBadgeId(nextPendingTask.id);
    setRecentlyUnlockedId(nextPendingTask.id);
    setCompletedIds((prev) =>
      prev.includes(nextPendingTask.id) ? prev : [...prev, nextPendingTask.id]
    );
  };

  const handleResetProgress = () => {
    setRecentlyUnlockedId(null);
    setCompletedIds([]);
    setSelectedBadgeId(GROWTH_MILESTONE_TASKS[0].id);
  };

  // SVG circular gauge geometry
  const gaugeSize = 96;
  const gaugeStroke = 8;
  const gaugeRadius = (gaugeSize - gaugeStroke) / 2;
  const gaugeCircumference = 2 * Math.PI * gaugeRadius;
  const gaugeOffset = gaugeCircumference * (1 - completionPercent / 100);

  return (
    <section
      id="growth-milestones"
      className="py-16 lg:py-24 bg-[#f8fafc] dark:bg-[#070e1b] border-t border-b border-slate-200 dark:border-slate-800 relative overflow-hidden transition-colors duration-200"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header (Full-width expanded) */}
        <div className="flex flex-col gap-5 mb-10">
          <div className="w-full">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#0866FF]/10 dark:bg-blue-950/60 border border-[#0866FF]/20 dark:border-blue-800 text-[#0866FF] dark:text-blue-300 text-xs font-bold mb-3 uppercase tracking-wider">
              <Trophy className="w-3.5 h-3.5 text-[#84cc16]" />
              <span>
                {t('milestones.badge', 'Business Growth Milestones')}
              </span>
            </div>

            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
              <div className="flex-1">
                <h2 className="text-3xl sm:text-4xl lg:text-[40px] font-extrabold text-[#0b1528] dark:text-white tracking-tight leading-tight mb-3 font-display">
                  {t(
                    'milestones.heading',
                    'Track Accounting Setup Milestones & Unlock Readiness Badges.'
                  )}
                </h2>

                <p className="text-base sm:text-lg text-slate-600 dark:text-slate-400 leading-relaxed max-w-4xl">
                  {t(
                    'milestones.subtitle',
                    'Check off core accounting setup steps below to preview your progress markers, earn compliance badges, and build an audit-ready African MSME ledger.'
                  )}
                </p>
              </div>

              {/* Interactive Quick Actions */}
              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                {nextPendingTask ? (
                  <button
                    type="button"
                    onClick={handleCompleteNext}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0866FF] dark:bg-[#84cc16] hover:bg-[#0652CC] dark:hover:bg-[#9ae620] text-white dark:text-[#0b1528] text-xs font-bold shadow-md transition-all cursor-pointer"
                  >
                    <Zap className="w-3.5 h-3.5 text-[#84cc16] dark:text-[#0b1528]" />
                    <span>Complete Step {nextPendingTask.stepNumber}</span>
                  </button>
                ) : (
                  <a
                    href="/get-started"
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#84cc16] hover:bg-[#9ae620] text-[#0b1528] text-xs font-extrabold shadow-md transition-all"
                  >
                    <span>Launch Configured Workspace</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </a>
                )}

                <button
                  type="button"
                  onClick={handleResetProgress}
                  disabled={completedCount === 0}
                  aria-label="Reset milestone progress"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#0b1424] border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:border-slate-300 dark:hover:border-slate-600 text-xs font-semibold transition-colors disabled:opacity-40 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Newly Unlocked Badge Toast Banner */}
        {recentlyUnlockedTask && (
          <div
            role="status"
            aria-live="polite"
            className="mb-6 rounded-2xl bg-[#0866FF] dark:bg-[#0f1f3d] border border-[#84cc16]/50 px-5 py-3.5 text-white shadow-lg flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-all duration-300"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-[#84cc16] text-[#0b1528] flex items-center justify-center shrink-0 shadow-xs">
                <Trophy className="w-4.5 h-4.5" />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-extrabold text-[#a3e635] uppercase tracking-wider">
                  Badge Unlocked · +{recentlyUnlockedTask.points} Readiness Pts
                </div>
                <div className="text-sm font-bold text-white truncate">
                  {recentlyUnlockedTask.badgeTitle} —{' '}
                  <span className="font-normal text-slate-200">
                    {recentlyUnlockedTask.unlockBenefit}
                  </span>
                </div>
              </div>
            </div>
            <span className="text-xs font-bold text-[#84cc16] shrink-0 tabular-nums">
              {completedCount}/{totalCount} Completed
            </span>
          </div>
        )}

        {/* Main 2-Column Milestone Workbench (Aligned flush with zero trailing whitespace) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left Column: Interactive Setup Task Checklist */}
          <div className="lg:col-span-7 flex flex-col justify-between gap-2.5">
            {GROWTH_MILESTONE_TASKS.map((task) => {
              const isCompleted = completedSet.has(task.id);
              const isJustUnlocked = recentlyUnlockedId === task.id;
              const IconComponent = ICON_COMPONENTS[task.icon];

              return (
                <button
                  key={task.id}
                  type="button"
                  role="checkbox"
                  aria-checked={isCompleted}
                  onClick={() => toggleMilestone(task.id)}
                  className={`w-full text-left group rounded-2xl p-4 sm:p-5 border transition-all duration-200 flex items-start gap-3.5 sm:gap-4 cursor-pointer ${
                    isJustUnlocked
                      ? 'bg-[#f7fee7] dark:bg-[#112214] border-[#84cc16] shadow-md ring-2 ring-[#84cc16]/30'
                      : isCompleted
                        ? 'bg-white dark:bg-[#0b1628] border-[#84cc16]/60 dark:border-[#84cc16]/40 shadow-xs'
                        : 'bg-white dark:bg-[#0b1424] border-slate-200/90 dark:border-slate-800 hover:border-blue-300 dark:hover:border-blue-700 hover:shadow-md'
                  }`}
                >
                  {/* Custom Interactive Check Marker */}
                  <div
                    className={`mt-0.5 w-6 h-6 rounded-lg border-2 flex items-center justify-center shrink-0 transition-all duration-200 ${
                      isCompleted
                        ? 'bg-[#84cc16] border-[#65a30d] dark:border-[#84cc16] text-[#0b1528] scale-105'
                        : 'bg-slate-50 dark:bg-[#081020] border-slate-300 dark:border-slate-600 group-hover:border-[#0866FF] dark:group-hover:border-[#84cc16]'
                    }`}
                  >
                    {isCompleted ? (
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                    ) : (
                      <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 tabular-nums">
                        {task.stepNumber}
                      </span>
                    )}
                  </div>

                  {/* Task Content */}
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                      <div className="flex flex-wrap items-center gap-2 min-w-0">
                        <span
                          className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md border ${TIER_BADGE_STYLES[task.tier]}`}
                        >
                          {task.tier}
                        </span>
                        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                          <Clock className="w-3 h-3" />
                          <span>{task.estimatedTime}</span>
                        </span>
                      </div>

                      {/* Reward Badge Chip */}
                      <span
                        className={`inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-md border transition-colors ${
                          isCompleted
                            ? 'bg-[#84cc16]/20 text-[#3f6212] dark:text-[#a3e635] border-[#84cc16]/40'
                            : 'bg-slate-100 dark:bg-slate-800/80 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-700'
                        }`}
                      >
                        <IconComponent className="w-3 h-3" />
                        <span>{task.badgeTitle}</span>
                        <span className="tabular-nums opacity-80">
                          +{task.points}
                        </span>
                      </span>
                    </div>

                    <h3
                      className={`text-sm sm:text-base font-bold font-display transition-colors ${
                        isCompleted
                          ? 'text-[#0b1528] dark:text-white'
                          : 'text-slate-800 dark:text-slate-100'
                      }`}
                    >
                      {task.title}
                    </h3>

                    <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed mt-1">
                      {task.summary}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right Column: Readiness Gauge & Virtual Badges Showcase (Full Height) */}
          <div className="lg:col-span-5 rounded-3xl bg-white dark:bg-[#0b1424] border border-slate-200/90 dark:border-slate-800 p-5 sm:p-6 shadow-sm flex flex-col justify-between h-full">
            {/* Top Readiness Summary + Circular Gauge */}
            <div className="flex items-center gap-4 pb-5 border-b border-slate-100 dark:border-slate-800">
              <div
                className="relative w-24 h-24 shrink-0 flex items-center justify-center"
                role="progressbar"
                aria-valuenow={completionPercent}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label={`Accounting readiness progress: ${completionPercent}%`}
              >
                <svg
                  width={gaugeSize}
                  height={gaugeSize}
                  viewBox={`0 0 ${gaugeSize} ${gaugeSize}`}
                  className="-rotate-90"
                  aria-hidden="true"
                >
                  <circle
                    cx={gaugeSize / 2}
                    cy={gaugeSize / 2}
                    r={gaugeRadius}
                    fill="none"
                    strokeWidth={gaugeStroke}
                    className="stroke-slate-200 dark:stroke-slate-800"
                  />
                  <circle
                    cx={gaugeSize / 2}
                    cy={gaugeSize / 2}
                    r={gaugeRadius}
                    fill="none"
                    strokeWidth={gaugeStroke}
                    strokeLinecap="round"
                    strokeDasharray={gaugeCircumference}
                    strokeDashoffset={gaugeOffset}
                    className="stroke-[#65a30d] dark:stroke-[#84cc16] transition-[stroke-dashoffset] duration-500 ease-out"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className="text-xl font-extrabold text-[#0b1528] dark:text-white tabular-nums leading-none">
                    {completionPercent}%
                  </span>
                  <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 mt-1 tabular-nums">
                    {totalPoints}/{maxPoints} pts
                  </span>
                </div>
              </div>

              <div className="min-w-0 flex-1">
                <div className="text-[10px] font-bold uppercase tracking-wider text-[#65a30d] dark:text-[#84cc16]">
                  Current Readiness Status
                </div>
                <h3 className="text-lg sm:text-xl font-extrabold text-[#0b1528] dark:text-white font-display mt-0.5 truncate">
                  {currentRank.title}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed mt-1">
                  {currentRank.description}
                </p>
              </div>
            </div>

            {/* 6-Marker Progress Stepper */}
            <div className="py-4 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center justify-between text-xs font-semibold mb-2">
                <span className="text-slate-700 dark:text-slate-300">
                  Progress Markers
                </span>
                <span className="text-[#0866FF] dark:text-[#84cc16] font-bold tabular-nums">
                  {completedCount} of {totalCount} Milestones
                </span>
              </div>
              <div className="grid grid-cols-6 gap-1.5">
                {GROWTH_MILESTONE_TASKS.map((task) => {
                  const done = completedSet.has(task.id);
                  return (
                    <button
                      key={task.id}
                      type="button"
                      onClick={() => toggleMilestone(task.id)}
                      title={`${task.stepNumber}. ${task.badgeTitle}`}
                      aria-label={`Toggle milestone ${task.stepNumber}: ${task.title}`}
                      className={`h-2.5 rounded-full transition-all duration-300 cursor-pointer ${
                        done
                          ? 'bg-[#84cc16] shadow-xs'
                          : 'bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700'
                      }`}
                    />
                  );
                })}
              </div>
            </div>

            {/* Virtual Badges Vault */}
            <div className="pt-4">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  <Sparkles className="w-3.5 h-3.5 text-[#84cc16]" />
                  <span>Virtual Compliance Badges</span>
                </div>
                <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 tabular-nums">
                  {completedCount} Earned
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {GROWTH_MILESTONE_TASKS.map((task) => {
                  const unlocked = completedSet.has(task.id);
                  const isSelected = selectedBadgeId === task.id;
                  const IconComponent = ICON_COMPONENTS[task.icon];

                  return (
                    <button
                      key={task.id}
                      type="button"
                      onClick={() => setSelectedBadgeId(task.id)}
                      className={`rounded-2xl p-3 text-center border transition-all duration-200 flex flex-col items-center cursor-pointer ${
                        unlocked
                          ? 'bg-gradient-to-b from-[#0866FF] to-[#0046B8] dark:from-[#122a52] dark:to-[#0a162d] border-[#84cc16]/60 text-white shadow-sm'
                          : 'bg-slate-50 dark:bg-[#081020] border-slate-200 dark:border-slate-800 text-slate-400 dark:text-slate-500 hover:border-slate-300 dark:hover:border-slate-700'
                      } ${
                        isSelected
                          ? 'ring-2 ring-[#84cc16] ring-offset-2 ring-offset-white dark:ring-offset-[#0b1424]'
                          : ''
                      }`}
                    >
                      <div
                        className={`w-10 h-10 rounded-full flex items-center justify-center mb-2 transition-transform ${
                          unlocked
                            ? 'bg-[#84cc16] text-[#0b1528] shadow-md scale-100'
                            : 'bg-slate-200/80 dark:bg-slate-800 text-slate-400 dark:text-slate-500 scale-95'
                        }`}
                      >
                        {unlocked ? (
                          <IconComponent className="w-5 h-5" />
                        ) : (
                          <Lock className="w-4 h-4" />
                        )}
                      </div>

                      <div
                        className={`text-xs font-bold leading-tight ${
                          unlocked
                            ? 'text-white'
                            : 'text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        {task.badgeTitle}
                      </div>

                      <div
                        className={`text-[10px] mt-0.5 font-medium ${
                          unlocked
                            ? 'text-[#a3e635]'
                            : 'text-slate-400 dark:text-slate-500'
                        }`}
                      >
                        {unlocked ? 'Unlocked' : `Step ${task.stepNumber}`}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Inspected Badge Reward Detail */}
              <div className="mt-4 p-3.5 rounded-2xl bg-slate-50 dark:bg-[#081020] border border-slate-200/80 dark:border-slate-800">
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="text-xs font-bold text-[#0b1528] dark:text-white">
                    {inspectedBadgeTask.badgeTitle} ·{' '}
                    <span className="text-slate-500 dark:text-slate-400 font-medium">
                      {inspectedBadgeTask.badgeSubtitle}
                    </span>
                  </span>
                  {completedSet.has(inspectedBadgeTask.id) ? (
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#4d7c0f] dark:text-[#a3e635]">
                      <CheckCircle2 className="w-3 h-3" />
                      <span>Active</span>
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => toggleMilestone(inspectedBadgeTask.id)}
                      className="text-[11px] font-bold text-[#0866FF] dark:text-[#84cc16] hover:underline cursor-pointer"
                    >
                      Unlock now
                    </button>
                  )}
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  {inspectedBadgeTask.unlockBenefit}.
                </p>
              </div>

              {/* Audit Readiness Checklist Summary (balances panel cleanly to align flush with Step 06) */}
              <div className="mt-4 p-4 rounded-2xl bg-blue-50/70 dark:bg-[#0c1a33] border border-blue-200/70 dark:border-blue-900/60 space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-[#0866FF] dark:text-[#84cc16] flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>Year-End Deployment Impact</span>
                  </span>
                  <span className="text-[11px] font-bold text-slate-600 dark:text-slate-300 tabular-nums">
                    {completionPercent}% Ready
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2 text-[11px]">
                  <div className="p-2.5 rounded-xl bg-white dark:bg-[#081020] border border-slate-200/70 dark:border-slate-800">
                    <div className="text-slate-400 font-semibold">Est. Time to Close</div>
                    <div className="text-sm font-extrabold text-[#0b1528] dark:text-white mt-0.5">
                      {completionPercent >= 80 ? '< 4 Days' : 'Under 7 Days'}
                    </div>
                  </div>
                  <div className="p-2.5 rounded-xl bg-white dark:bg-[#081020] border border-slate-200/70 dark:border-slate-800">
                    <div className="text-slate-400 font-semibold">Audit Binder Status</div>
                    <div className="text-sm font-extrabold text-emerald-700 dark:text-[#84cc16] mt-0.5">
                      {completedCount === totalCount ? 'IFRS Locked' : `${totalCount - completedCount} Steps Left`}
                    </div>
                  </div>
                </div>
              </div>

              {/* Bottom CTA Footer */}
              <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  {completionPercent === 100
                    ? 'All 6 milestones ready to deploy!'
                    : 'Save & activate this setup in MsmeBooks'}
                </div>
                <a
                  href="/get-started"
                  className="shrink-0 inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0866FF] dark:bg-[#84cc16] hover:bg-[#0652CC] dark:hover:bg-[#9ae620] text-white dark:text-[#0b1528] text-xs font-bold transition-colors shadow-xs"
                >
                  <span>Apply Setup</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
