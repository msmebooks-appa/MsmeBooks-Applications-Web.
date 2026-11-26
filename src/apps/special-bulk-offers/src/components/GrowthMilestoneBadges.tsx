import React from 'react';
import {
  Award,
  CheckCircle2,
  Crown,
  FlaskConical,
  Lock,
  Palette,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Zap
} from 'lucide-react';

export type DashboardSkinId =
  | 'classic'
  | 'midnight-slate'
  | 'emerald-horizon'
  | 'royal-indigo'
  | 'obsidian-gold';

export type EarlyAccessFeatureId =
  | 'kpi-sparklines'
  | 'ai-anomaly-guard'
  | 'predictive-cashflow';

export interface DashboardSkinConfig {
  id: DashboardSkinId;
  name: string;
  requiredModules: number;
  swatchClasses: string;
  chromeClasses: string;
  brandBadgeClasses: string;
  accentTextClasses: string;
  activeNavClasses: string;
  activeNavIconClasses: string;
  shellBorderClasses: string;
}

export interface EarlyAccessFeatureConfig {
  id: EarlyAccessFeatureId;
  name: string;
  description: string;
  requiredModules: number;
  badgeTag: string;
}

export interface GrowthMilestoneDefinition {
  id: string;
  level: number;
  title: string;
  requiredModules: number;
  rewardSummary: string;
  unlocksSkinId?: DashboardSkinId;
  unlocksFeatureId?: EarlyAccessFeatureId;
  accentBg: string;
  accentBorder: string;
  accentText: string;
}

export const DASHBOARD_SKINS: DashboardSkinConfig[] = [
  {
    id: 'classic',
    name: 'Classic Navy',
    requiredModules: 0,
    swatchClasses: 'bg-gradient-to-br from-slate-900 to-blue-700',
    chromeClasses: 'bg-slate-900 dark:bg-navy-950 border-slate-800',
    brandBadgeClasses: 'bg-blue-600 text-white',
    accentTextClasses: 'text-lime-400',
    activeNavClasses: 'bg-blue-700 text-white shadow-xs',
    activeNavIconClasses: 'text-lime-300',
    shellBorderClasses: 'border-slate-200 dark:border-slate-800'
  },
  {
    id: 'midnight-slate',
    name: 'Midnight Slate',
    requiredModules: 3,
    swatchClasses: 'bg-gradient-to-br from-zinc-950 to-sky-600',
    chromeClasses: 'bg-zinc-950 border-zinc-800',
    brandBadgeClasses: 'bg-sky-500 text-slate-950',
    accentTextClasses: 'text-sky-400',
    activeNavClasses: 'bg-sky-600 text-white shadow-xs',
    activeNavIconClasses: 'text-sky-200',
    shellBorderClasses: 'border-sky-300/70 dark:border-sky-800/80'
  },
  {
    id: 'emerald-horizon',
    name: 'Emerald Horizon',
    requiredModules: 5,
    swatchClasses: 'bg-gradient-to-br from-emerald-950 to-teal-500',
    chromeClasses: 'bg-emerald-950 border-emerald-900',
    brandBadgeClasses: 'bg-emerald-400 text-slate-950',
    accentTextClasses: 'text-emerald-300',
    activeNavClasses: 'bg-emerald-700 text-white shadow-xs',
    activeNavIconClasses: 'text-emerald-200',
    shellBorderClasses: 'border-emerald-300/80 dark:border-emerald-800/80'
  },
  {
    id: 'royal-indigo',
    name: 'Royal Indigo',
    requiredModules: 8,
    swatchClasses: 'bg-gradient-to-br from-indigo-950 to-violet-600',
    chromeClasses: 'bg-indigo-950 border-indigo-900',
    brandBadgeClasses: 'bg-violet-500 text-white',
    accentTextClasses: 'text-violet-300',
    activeNavClasses: 'bg-indigo-600 text-white shadow-xs',
    activeNavIconClasses: 'text-violet-200',
    shellBorderClasses: 'border-indigo-300/80 dark:border-indigo-800/80'
  },
  {
    id: 'obsidian-gold',
    name: 'Obsidian Gold',
    requiredModules: 12,
    swatchClasses: 'bg-gradient-to-br from-neutral-950 to-amber-500',
    chromeClasses: 'bg-neutral-950 border-amber-500/30',
    brandBadgeClasses: 'bg-amber-400 text-neutral-950',
    accentTextClasses: 'text-amber-300',
    activeNavClasses: 'bg-amber-500 text-neutral-950 font-extrabold shadow-xs',
    activeNavIconClasses: 'text-neutral-950',
    shellBorderClasses: 'border-amber-300/80 dark:border-amber-700/70'
  }
];

export const EARLY_ACCESS_FEATURES: EarlyAccessFeatureConfig[] = [
  {
    id: 'kpi-sparklines',
    name: 'Executive KPI Delta Strip',
    description: 'Live 7-day margin velocity & collection speed deltas inside workspace metrics.',
    requiredModules: 5,
    badgeTag: 'Early Access'
  },
  {
    id: 'ai-anomaly-guard',
    name: 'AI Anomaly Guard Beta',
    description: 'Pre-close variance & duplicate voucher scanner directly inside your dashboard.',
    requiredModules: 8,
    badgeTag: 'Beta Preview'
  },
  {
    id: 'predictive-cashflow',
    name: '2027 Predictive Cashflow Horizon',
    description: '90-day forward liquidity runway projection calibrated from active module streams.',
    requiredModules: 12,
    badgeTag: 'VIP Preview'
  }
];

export const GROWTH_MILESTONES: GrowthMilestoneDefinition[] = [
  {
    id: 'ms-starter-stack',
    level: 1,
    title: 'Starter Stack',
    requiredModules: 3,
    rewardSummary: 'Midnight Slate Theme Skin',
    unlocksSkinId: 'midnight-slate',
    accentBg: 'bg-sky-50 dark:bg-sky-950/50',
    accentBorder: 'border-sky-200 dark:border-sky-800',
    accentText: 'text-sky-700 dark:text-sky-300'
  },
  {
    id: 'ms-workflow-operator',
    level: 2,
    title: 'Workflow Operator',
    requiredModules: 5,
    rewardSummary: 'Emerald Skin + KPI Delta Strip',
    unlocksSkinId: 'emerald-horizon',
    unlocksFeatureId: 'kpi-sparklines',
    accentBg: 'bg-emerald-50 dark:bg-emerald-950/50',
    accentBorder: 'border-emerald-200 dark:border-emerald-800',
    accentText: 'text-emerald-700 dark:text-emerald-300'
  },
  {
    id: 'ms-scale-builder',
    level: 3,
    title: 'Scale Builder',
    requiredModules: 8,
    rewardSummary: 'Royal Indigo Skin + AI Anomaly Beta',
    unlocksSkinId: 'royal-indigo',
    unlocksFeatureId: 'ai-anomaly-guard',
    accentBg: 'bg-indigo-50 dark:bg-indigo-950/50',
    accentBorder: 'border-indigo-200 dark:border-indigo-800',
    accentText: 'text-indigo-700 dark:text-indigo-300'
  },
  {
    id: 'ms-enterprise-architect',
    level: 4,
    title: 'Enterprise Architect',
    requiredModules: 12,
    rewardSummary: 'Obsidian Gold Skin + 2027 Cashflow Beta',
    unlocksSkinId: 'obsidian-gold',
    unlocksFeatureId: 'predictive-cashflow',
    accentBg: 'bg-amber-50 dark:bg-amber-950/40',
    accentBorder: 'border-amber-200 dark:border-amber-800/80',
    accentText: 'text-amber-700 dark:text-amber-300'
  }
];

interface GrowthMilestoneBadgesProps {
  activatedCount: number;
  activeSkinId: DashboardSkinId;
  onSelectSkin: (skinId: DashboardSkinId) => void;
  enabledEarlyAccessIds: EarlyAccessFeatureId[];
  onToggleEarlyAccess: (featureId: EarlyAccessFeatureId) => void;
}

export const GrowthMilestoneBadges: React.FC<GrowthMilestoneBadgesProps> = ({
  activatedCount,
  activeSkinId,
  onSelectSkin,
  enabledEarlyAccessIds,
  onToggleEarlyAccess
}) => {
  const unlockedMilestones = GROWTH_MILESTONES.filter(
    (m) => activatedCount >= m.requiredModules
  );
  const nextMilestone = GROWTH_MILESTONES.find(
    (m) => activatedCount < m.requiredModules
  );

  const progressPct = nextMilestone
    ? Math.min(96, Math.round((activatedCount / nextMilestone.requiredModules) * 100))
    : 100;

  const renderBadgeIcon = (level: number, unlocked: boolean) => {
    const baseClass = `w-4 h-4 ${unlocked ? '' : 'opacity-60'}`;
    if (level === 1) return <ShieldCheck className={baseClass} />;
    if (level === 2) return <Zap className={baseClass} />;
    if (level === 3) return <TrendingUp className={baseClass} />;
    return <Crown className={baseClass} />;
  };

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950/90 p-4 sm:p-5 space-y-4">
      {/* Header & Milestone Progress Summary */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3.5 border-b border-slate-200/80 dark:border-slate-800">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-blue-700 dark:text-lime-400">
              <Award className="w-3.5 h-3.5" />
              <span>Growth Milestones &amp; Workspace Unlocks</span>
            </span>
            <span className="text-[11px] font-mono tabular-nums font-bold px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200">
              {unlockedMilestones.length} / {GROWTH_MILESTONES.length} Badges Unlocked
            </span>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            {nextMilestone ? (
              <>
                <strong className="text-slate-900 dark:text-white tabular-nums">
                  {activatedCount}
                </strong>{' '}
                total module{activatedCount === 1 ? '' : 's'} active · Activate{' '}
                <strong className="text-blue-700 dark:text-lime-400 tabular-nums">
                  {nextMilestone.requiredModules - activatedCount} more
                </strong>{' '}
                to unlock <strong>{nextMilestone.title}</strong> ({nextMilestone.rewardSummary})
              </>
            ) : (
              <>
                All Growth Milestone badges unlocked across{' '}
                <strong className="text-emerald-700 dark:text-lime-400 tabular-nums">
                  {activatedCount} active modules
                </strong>{' '}
                — full custom skin library and early-access lab enabled.
              </>
            )}
          </p>
        </div>

        {/* Compact Progress Meter */}
        <div className="w-full md:w-56 shrink-0 space-y-1">
          <div className="flex items-center justify-between text-[10px] font-bold text-slate-500 dark:text-slate-400 tabular-nums">
            <span>
              {nextMilestone ? `Next: ${nextMilestone.title}` : 'Max Milestone Tier'}
            </span>
            <span>
              {nextMilestone
                ? `${activatedCount} / ${nextMilestone.requiredModules}`
                : 'Complete'}
            </span>
          </div>
          <div
            role="progressbar"
            aria-valuenow={progressPct}
            aria-valuemin={0}
            aria-valuemax={100}
            className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden"
          >
            <div
              style={{ width: `${progressPct}%` }}
              className="h-full rounded-full bg-gradient-to-r from-blue-600 via-indigo-500 to-emerald-500 dark:from-blue-500 dark:to-lime-400 transition-all duration-500"
            />
          </div>
        </div>
      </div>

      {/* 4 Visual Milestone Badges Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
        {GROWTH_MILESTONES.map((milestone) => {
          const isUnlocked = activatedCount >= milestone.requiredModules;
          const remaining = Math.max(0, milestone.requiredModules - activatedCount);

          return (
            <div
              key={milestone.id}
              className={`rounded-xl p-3.5 border transition-all flex flex-col justify-between gap-2.5 ${
                isUnlocked
                  ? `${milestone.accentBg} ${milestone.accentBorder}`
                  : 'bg-slate-50/80 dark:bg-slate-900/60 border-slate-200 dark:border-slate-800 opacity-85'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border ${
                      isUnlocked
                        ? `bg-white dark:bg-slate-900 ${milestone.accentBorder} ${milestone.accentText}`
                        : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-400'
                    }`}
                  >
                    {renderBadgeIcon(milestone.level, isUnlocked)}
                  </div>
                  <div className="min-w-0">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 tabular-nums">
                      Tier {milestone.level} · {milestone.requiredModules}+ Modules
                    </div>
                    <div className="text-xs font-extrabold text-slate-900 dark:text-white truncate">
                      {milestone.title}
                    </div>
                  </div>
                </div>

                {isUnlocked ? (
                  <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-emerald-600 text-white text-[10px] font-bold shrink-0">
                    <CheckCircle2 className="w-3 h-3" />
                    <span>Earned</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400 text-[10px] font-bold shrink-0 tabular-nums">
                    <Lock className="w-2.5 h-2.5" />
                    <span>+{remaining}</span>
                  </span>
                )}
              </div>

              <div className="text-[11px] font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-1.5 pt-2 border-t border-slate-200/70 dark:border-slate-800/80">
                <Sparkles
                  className={`w-3 h-3 shrink-0 ${
                    isUnlocked ? milestone.accentText : 'text-slate-400'
                  }`}
                />
                <span className="truncate">{milestone.rewardSummary}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Interactive Theme Skins & Early-Access Feature Lab */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 pt-3 border-t border-slate-200/80 dark:border-slate-800">
        {/* Custom Theme Skins Switcher */}
        <div className="lg:col-span-5 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-extrabold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
              <Palette className="w-3.5 h-3.5 text-blue-600 dark:text-lime-400" />
              <span>Dashboard Theme Skins</span>
            </span>
            <span className="text-[10px] text-slate-500 dark:text-slate-400">
              Applies live below
            </span>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {DASHBOARD_SKINS.map((skin) => {
              const unlocked = activatedCount >= skin.requiredModules;
              const isActive = activeSkinId === skin.id;

              return (
                <button
                  key={skin.id}
                  type="button"
                  disabled={!unlocked}
                  onClick={() => unlocked && onSelectSkin(skin.id)}
                  title={
                    unlocked
                      ? `Apply ${skin.name} skin`
                      : `Requires ${skin.requiredModules}+ active modules to unlock`
                  }
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-bold border transition-all ${
                    isActive
                      ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-950 border-slate-900 dark:border-white shadow-2xs cursor-pointer'
                      : unlocked
                        ? 'bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-blue-400 cursor-pointer'
                        : 'bg-slate-100/70 dark:bg-slate-900/40 text-slate-400 dark:text-slate-600 border-slate-200/70 dark:border-slate-800 cursor-not-allowed'
                  }`}
                >
                  <span
                    className={`w-3 h-3 rounded-full shrink-0 border border-white/40 ${
                      skin.swatchClasses
                    } ${unlocked ? '' : 'grayscale opacity-50'}`}
                  />
                  <span>{skin.name}</span>
                  {!unlocked && (
                    <span className="text-[9px] font-mono tabular-nums opacity-80">
                      ({skin.requiredModules}+)
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Exclusive Early-Access Features Lab */}
        <div className="lg:col-span-7 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-extrabold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
              <FlaskConical className="w-3.5 h-3.5 text-indigo-600 dark:text-lime-400" />
              <span>Early-Access Feature Lab</span>
            </span>
            <span className="text-[10px] text-slate-500 dark:text-slate-400">
              Toggle unlocked previews inside dashboard
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {EARLY_ACCESS_FEATURES.map((feat) => {
              const unlocked = activatedCount >= feat.requiredModules;
              const isEnabled = unlocked && enabledEarlyAccessIds.includes(feat.id);

              return (
                <button
                  key={feat.id}
                  type="button"
                  disabled={!unlocked}
                  onClick={() => unlocked && onToggleEarlyAccess(feat.id)}
                  title={
                    unlocked
                      ? feat.description
                      : `Unlock at ${feat.requiredModules}+ active modules`
                  }
                  className={`p-2.5 rounded-lg border text-left transition-all ${
                    isEnabled
                      ? 'bg-indigo-50 dark:bg-indigo-950/60 border-indigo-400 dark:border-indigo-600 cursor-pointer'
                      : unlocked
                        ? 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700 hover:border-indigo-400 cursor-pointer'
                        : 'bg-slate-100/60 dark:bg-slate-900/40 border-slate-200/70 dark:border-slate-800 opacity-75 cursor-not-allowed'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1.5">
                    <span className="text-[10px] font-extrabold text-slate-900 dark:text-white truncate">
                      {feat.name}
                    </span>
                    {unlocked ? (
                      <span
                        className={`text-[9px] font-black px-1.5 py-0.2 rounded shrink-0 ${
                          isEnabled
                            ? 'bg-indigo-600 text-white'
                            : 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        {isEnabled ? 'ON' : 'OFF'}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-0.5 text-[9px] font-mono tabular-nums text-slate-500 shrink-0">
                        <Lock className="w-2.5 h-2.5" />
                        {feat.requiredModules}+
                      </span>
                    )}
                  </div>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-1 line-clamp-2 leading-snug">
                    {feat.description}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
