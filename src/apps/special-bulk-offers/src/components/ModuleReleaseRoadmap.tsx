import React, { useMemo, useState } from 'react';
import { BusinessModule } from '../types';
import {
  getModuleReleaseRoadmap,
  ModuleRoadmapItem,
  RoadmapStatus
} from '../data/moduleUpdates';
import {
  Calendar, CheckCircle2, ShieldCheck, Sparkles, Bell, BellRing,
  Clock, ArrowUpRight, History
} from 'lucide-react';

interface ModuleReleaseRoadmapProps {
  module: BusinessModule;
  currentVersion?: string;
  onViewHistory?: () => void;
}

const ROADMAP_WATCH_STORAGE_KEY = 'msmebooks_roadmap_watches_v1';

function loadWatchedMilestoneIds(): string[] {
  try {
    const raw = localStorage.getItem(ROADMAP_WATCH_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export const ModuleReleaseRoadmap: React.FC<ModuleReleaseRoadmapProps> = ({
  module,
  currentVersion = 'v4.8.0',
  onViewHistory
}) => {
  const roadmapItems = useMemo(() => getModuleReleaseRoadmap(module), [module]);
  const [statusFilter, setStatusFilter] = useState<'all' | RoadmapStatus>('all');
  const [watchedIds, setWatchedIds] = useState<string[]>(() => loadWatchedMilestoneIds());

  const toggleWatch = (milestoneId: string) => {
    setWatchedIds((prev) => {
      const exists = prev.includes(milestoneId);
      const next = exists ? prev.filter((id) => id !== milestoneId) : [...prev, milestoneId];
      try {
        localStorage.setItem(ROADMAP_WATCH_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage quota errors
      }
      return next;
    });
  };

  const filteredItems = useMemo(() => {
    if (statusFilter === 'all') return roadmapItems;
    return roadmapItems.filter((item) => item.status === statusFilter);
  }, [roadmapItems, statusFilter]);

  const nextRelease = roadmapItems[0];

  const getStatusBadgeClasses = (status: RoadmapStatus) => {
    if (status === 'in-qa') {
      return 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800/70';
    }
    if (status === 'in-development') {
      return 'bg-blue-100 dark:bg-blue-950/60 text-blue-800 dark:text-blue-300 border-blue-200 dark:border-blue-800/70';
    }
    return 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700';
  };

  const getDotColor = (status: RoadmapStatus) => {
    if (status === 'in-qa') return 'bg-emerald-500';
    if (status === 'in-development') return 'bg-blue-500';
    return 'bg-indigo-500';
  };

  const getPillarBadgeClasses = (pillar: ModuleRoadmapItem['pillar']) => {
    if (pillar === 'security') {
      return 'bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300';
    }
    if (pillar === 'performance') {
      return 'bg-indigo-100 dark:bg-indigo-950/60 text-indigo-800 dark:text-indigo-300';
    }
    return 'bg-lime-100 dark:bg-lime-950/60 text-lime-900 dark:text-lime-300';
  };

  return (
    <div className="space-y-5">
      {/* Transparency & Commitment Summary Header */}
      <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-blue-600 dark:text-lime-400" />
              <h4 className="text-sm font-black text-slate-900 dark:text-white tracking-tight">
                {module.name} · Public Release Roadmap
              </h4>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
              Upcoming scheduled enhancements and target delivery windows. All upgrades ship with zero downtime and zero extra upgrade fees under an active plan.
            </p>
          </div>

          {onViewHistory && (
            <button
              type="button"
              onClick={onViewHistory}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-blue-400 text-[11px] font-bold text-slate-700 dark:text-slate-200 shrink-0 transition-colors cursor-pointer"
            >
              <History className="w-3.5 h-3.5 text-blue-600 dark:text-lime-400" />
              <span>View Past Releases</span>
            </button>
          )}
        </div>

        {/* 3-Metric Horizon Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 block">
              Current Live Release
            </span>
            <div className="mt-1 flex items-center gap-2">
              <span className="text-base font-black font-mono tabular-nums text-slate-900 dark:text-white">
                {currentVersion}
              </span>
              <span className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                Production Stable
              </span>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 block">
              Next Scheduled Drop
            </span>
            <div className="mt-1 flex items-center gap-2">
              <span className="text-base font-black font-mono tabular-nums text-blue-700 dark:text-lime-400">
                {nextRelease?.version}
              </span>
              <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 tabular-nums">
                {nextRelease?.anticipatedDate}
              </span>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 block">
              Committed Horizon
            </span>
            <div className="mt-1 flex items-center gap-2">
              <span className="text-base font-black tabular-nums text-slate-900 dark:text-white">
                {roadmapItems.length} Releases
              </span>
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                Through Q2 2027
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Stage Filter Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { id: 'all' as const, label: `All Milestones (${roadmapItems.length})` },
            { id: 'in-qa' as const, label: 'In QA · Upcoming' },
            { id: 'in-development' as const, label: 'In Development · Q1 2027' },
            { id: 'planned' as const, label: 'Planned · Q2 2027' }
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStatusFilter(tab.id)}
              className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                statusFilter === tab.id
                  ? 'bg-blue-700 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <span className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-lime-400" />
          Backward-compatible schema guarantee
        </span>
      </div>

      {/* Upcoming Releases Timeline */}
      <div className="relative pl-5 border-l-2 border-slate-200 dark:border-slate-700 space-y-4">
        {filteredItems.map((item) => {
          const isWatched = watchedIds.includes(item.id);
          const interestCount = item.initialInterestCount + (isWatched ? 1 : 0);

          return (
            <div
              key={item.id}
              className="relative p-4 sm:p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-3"
            >
              {/* Timeline marker dot */}
              <span
                className={`absolute -left-[25px] top-6 w-3 h-3 rounded-full ring-4 ring-white dark:ring-slate-900 ${getDotColor(
                  item.status
                )}`}
              />

              {/* Top metadata row */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2 py-0.5 rounded-md bg-slate-900 dark:bg-slate-950 text-lime-400 font-mono text-[11px] font-black tabular-nums">
                    {item.version}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-md text-[10px] font-bold border ${getStatusBadgeClasses(
                      item.status
                    )}`}
                  >
                    {item.statusLabel}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase ${getPillarBadgeClasses(
                      item.pillar
                    )}`}
                  >
                    {item.pillar}
                  </span>
                </div>

                <div className="inline-flex items-center gap-1.5 text-[11px] font-mono tabular-nums font-bold text-slate-600 dark:text-slate-300">
                  <Clock className="w-3.5 h-3.5 text-blue-600 dark:text-lime-400" />
                  <span>Target: {item.anticipatedDate}</span>
                  <span className="text-slate-400">·</span>
                  <span>{item.targetWindow}</span>
                </div>
              </div>

              {/* Milestone title & description */}
              <div>
                <h5 className="text-sm font-black text-slate-900 dark:text-white">
                  {item.title}
                </h5>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                  {item.summary}
                </p>
              </div>

              {/* Planned Deliverables */}
              <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-200">
                {item.deliverables.map((deliverable, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-blue-600 dark:text-lime-400 shrink-0 mt-0.5" />
                    <span>{deliverable}</span>
                  </li>
                ))}
              </ul>

              {/* Customer Outcome + Priority/Notify Action */}
              <div className="pt-2.5 border-t border-slate-200 dark:border-slate-700/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                  <Sparkles className="w-3.5 h-3.5 shrink-0" />
                  <span>Expected impact: {item.customerBenefit}</span>
                </div>

                <button
                  type="button"
                  onClick={() => toggleWatch(item.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-bold transition-colors cursor-pointer self-start sm:self-auto ${
                    isWatched
                      ? 'bg-blue-700 text-white'
                      : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:border-blue-400'
                  }`}
                >
                  {isWatched ? (
                    <BellRing className="w-3.5 h-3.5 text-lime-300" />
                  ) : (
                    <Bell className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
                  )}
                  <span>{isWatched ? 'Following Release' : 'Notify on Release'}</span>
                  <span
                    className={`ml-0.5 px-1.5 py-0.2 rounded font-mono tabular-nums text-[10px] ${
                      isWatched
                        ? 'bg-blue-900/70 text-lime-300'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {interestCount}
                  </span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Footer note */}
      <div className="p-3.5 rounded-xl bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800/60 flex items-center justify-between gap-3 text-[11px]">
        <div className="text-slate-700 dark:text-slate-300">
          <strong className="text-slate-900 dark:text-white">Release Cadence Transparency:</strong>{' '}
          Target dates reflect engineering QA readiness and may shift slightly for regional tax compliance updates.
        </div>
        <ArrowUpRight className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0 hidden sm:block" />
      </div>
    </div>
  );
};
