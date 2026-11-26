import React, { useMemo, useState } from 'react';
import {
  Compass,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  MapPin,
  BarChart2,
  X,
} from 'lucide-react';
import { Branch, Company } from '../../types';
import {
  analyzeBranchActivity,
  formatRelativeAccessTime,
} from '../../utils/branchActivityTracker';

interface SmartBranchSuggestionProps {
  company: Company;
  currentBranch: Branch;
  activityTick: number;
  onQuickSelectBranch: (branch: Branch) => void;
  onOpenBranchDirectory: () => void;
}

export const SmartBranchSuggestion: React.FC<SmartBranchSuggestionProps> = ({
  company,
  currentBranch,
  activityTick,
  onQuickSelectBranch,
  onOpenBranchDirectory,
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isDismissed, setIsDismissed] = useState(false);

  const analysis = useMemo(
    () => analyzeBranchActivity(company, currentBranch.id),
    [company, currentBranch.id, activityTick]
  );

  if (!analysis.mostFrequent || company.branches.length === 0) {
    return null;
  }

  const { mostFrequent, alternatives, allRanked, totalVisits, shouldSuggestSwitch } = analysis;

  if (isDismissed) {
    return (
      <div
        id="smart-branch-collapsed-bar"
        className="bg-white dark:bg-[#0A1F36] rounded-xl px-3 py-2 border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2 text-xs"
      >
        <div className="flex items-center gap-2 min-w-0 text-slate-600 dark:text-slate-300">
          <Compass className="w-3.5 h-3.5 text-[#0F4C81] dark:text-[#9AE61C] shrink-0" />
          <span className="truncate">
            Smart Branch: Top node is{' '}
            <strong className="text-[#072644] dark:text-white">{mostFrequent.branch.name}</strong>
          </span>
        </div>
        <button
          type="button"
          id="btn-restore-smart-branch"
          onClick={() => setIsDismissed(false)}
          className="text-xs font-bold text-[#0F4C81] dark:text-[#9AE61C] hover:underline shrink-0 cursor-pointer"
        >
          Show suggestion
        </button>
      </div>
    );
  }

  return (
    <section
      id="smart-branch-suggestion"
      aria-label="Smart Branch Activity Suggestion"
      className="bg-white dark:bg-[#0A1F36] rounded-2xl p-3 sm:p-4 border border-slate-200 dark:border-slate-800 shadow-xs space-y-3 text-left transition-colors"
    >
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        {/* Left: Highlighted Most Frequently Accessed Branch Summary */}
        <div className="flex items-start gap-3 min-w-0">
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
              shouldSuggestSwitch
                ? 'bg-[#0F4C81] text-[#84CC16]'
                : 'bg-[#84CC16]/15 text-[#65A30D] dark:text-[#84CC16]'
            }`}
          >
            {shouldSuggestSwitch ? (
              <Compass className="w-5 h-5" />
            ) : (
              <CheckCircle2 className="w-5 h-5" />
            )}
          </div>

          <div className="min-w-0 space-y-1">
            <div className="flex items-center gap-2 flex-wrap text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              <span className="text-[#0F4C81] dark:text-[#9AE61C] font-bold">
                Smart Branch
              </span>
              <span aria-hidden="true">·</span>
              <span>
                {shouldSuggestSwitch
                  ? 'Most frequently accessed branch'
                  : currentBranch.id === 'all_branches'
                    ? 'Consolidated view active'
                    : 'Active on your top branch'}
              </span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{totalVisits} recent visits analyzed</span>
            </div>

            <div className="flex items-baseline gap-2 flex-wrap">
              <h2 className="text-sm sm:text-base font-extrabold text-[#072644] dark:text-white truncate">
                {mostFrequent.branch.name}
              </h2>
              <span className="text-xs font-mono font-semibold text-[#0F4C81] dark:text-[#9AE61C] tabular-nums">
                {mostFrequent.branch.code}
              </span>
            </div>

            <div className="flex items-center gap-x-2 gap-y-0.5 flex-wrap text-xs text-slate-600 dark:text-slate-300">
              <span className="truncate">{mostFrequent.branch.location}</span>
              <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">
                ·
              </span>
              <span className="font-semibold text-[#072644] dark:text-white tabular-nums">
                {mostFrequent.visitCount} visits / {mostFrequent.actionCount} actions
              </span>
              <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">
                ·
              </span>
              <span className="tabular-nums font-semibold text-[#65A30D] dark:text-[#84CC16]">
                {mostFrequent.sharePercent}% activity share
              </span>
              <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">
                ·
              </span>
              <span className="tabular-nums text-slate-500 dark:text-slate-400">
                {formatRelativeAccessTime(mostFrequent.lastAccessedAt)} ({mostFrequent.recentActionLabel})
              </span>
            </div>
          </div>
        </div>

        {/* Right: 1-Click Direct Switch & Activity Controls */}
        <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 shrink-0">
          {shouldSuggestSwitch ? (
            <button
              type="button"
              id="btn-smart-branch-switch"
              onClick={() => onQuickSelectBranch(mostFrequent.branch)}
              className="w-full sm:w-auto min-h-[44px] sm:min-h-[40px] px-4 py-2 rounded-xl bg-[#0F4C81] hover:bg-[#0A365C] text-white text-xs font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap shadow-xs"
            >
              <span>Switch to {mostFrequent.branch.code}</span>
              <ArrowRight className="w-3.5 h-3.5 text-[#84CC16] shrink-0" />
            </button>
          ) : (
            alternatives.slice(0, 1).map((alt) => (
              <button
                key={alt.branch.id}
                type="button"
                id={`btn-smart-branch-alt-${alt.branch.id}`}
                onClick={() => onQuickSelectBranch(alt.branch)}
                className="w-full sm:w-auto min-h-[44px] sm:min-h-[40px] px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-[#072644] dark:text-slate-100 text-xs font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap border border-slate-200 dark:border-slate-700"
              >
                <span>Jump to {alt.branch.name}</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#0F4C81] dark:text-[#9AE61C] shrink-0" />
              </button>
            ))
          )}

          <button
            type="button"
            id="btn-smart-branch-breakdown"
            onClick={() => setIsExpanded((prev) => !prev)}
            aria-expanded={isExpanded}
            className="flex-1 sm:flex-initial min-h-[44px] sm:min-h-[40px] px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#071626] hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap border border-slate-200 dark:border-slate-700"
          >
            <BarChart2 className="w-3.5 h-3.5 text-[#0F4C81] dark:text-[#9AE61C] shrink-0" />
            <span>Frequency</span>
            {isExpanded ? (
              <ChevronUp className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            )}
          </button>

          <button
            type="button"
            id="btn-dismiss-smart-branch"
            onClick={() => setIsDismissed(true)}
            aria-label="Dismiss smart branch suggestion"
            title="Hide suggestion"
            className="min-h-[44px] sm:min-h-[40px] min-w-[44px] sm:min-w-[40px] p-2 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Expandable Multi-Branch Activity Frequency Breakdown */}
      {isExpanded && (
        <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="font-bold text-[#072644] dark:text-white">
              Recent Branch Access Ranking ({company.branches.length} branches)
            </span>
            <button
              type="button"
              onClick={onOpenBranchDirectory}
              className="font-bold text-[#0F4C81] dark:text-[#9AE61C] hover:underline cursor-pointer whitespace-nowrap"
            >
              Open Full Directory
            </button>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
            {allRanked.map((entry, idx) => (
              <div
                key={entry.branch.id}
                className={`px-3 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs ${
                  entry.isTopFrequent
                    ? 'bg-[#84CC16]/[0.06] dark:bg-[#84CC16]/[0.08]'
                    : 'bg-white dark:bg-[#0A1F36]'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0 flex-1">
                  <span className="w-5 text-center font-mono font-bold text-slate-400 tabular-nums shrink-0">
                    0{idx + 1}.
                  </span>
                  <MapPin
                    className={`w-3.5 h-3.5 shrink-0 ${
                      entry.isTopFrequent
                        ? 'text-[#65A30D] dark:text-[#84CC16]'
                        : 'text-slate-400'
                    }`}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-bold text-[#072644] dark:text-white truncate">
                        {entry.branch.name}
                      </span>
                      <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                        {entry.branch.code}
                      </span>
                      {entry.isTopFrequent && (
                        <span className="text-[11px] font-bold text-[#65A30D] dark:text-[#84CC16]">
                          · Most Frequent
                        </span>
                      )}
                      {entry.isCurrent && (
                        <span className="text-[11px] font-bold text-[#0F4C81] dark:text-sky-300">
                          · Current
                        </span>
                      )}
                    </div>
                    <div className="mt-1 flex items-center gap-2">
                      <div className="w-24 sm:w-32 h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden shrink-0">
                        <div
                          className={`h-full rounded-full ${
                            entry.isTopFrequent
                              ? 'bg-[#84CC16]'
                              : 'bg-[#0F4C81]/70 dark:bg-sky-400/70'
                          }`}
                          style={{ width: `${Math.min(100, Math.max(8, entry.sharePercent))}%` }}
                        />
                      </div>
                      <span className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums truncate">
                        {entry.sharePercent}% · {entry.visitCount} visits · {entry.actionCount} actions · {formatRelativeAccessTime(entry.lastAccessedAt)}
                      </span>
                    </div>
                  </div>
                </div>

                {!entry.isCurrent ? (
                  <button
                    type="button"
                    id={`btn-smart-rank-switch-${entry.branch.id}`}
                    onClick={() => onQuickSelectBranch(entry.branch)}
                    className="min-h-[36px] px-3 py-1.5 rounded-lg bg-[#0F4C81]/10 hover:bg-[#0F4C81] text-[#0F4C81] hover:text-white dark:bg-[#84CC16]/15 dark:hover:bg-[#84CC16] dark:text-[#9AE61C] dark:hover:text-[#072644] font-bold transition-colors cursor-pointer whitespace-nowrap self-end sm:self-center shrink-0"
                  >
                    Switch
                  </button>
                ) : (
                  <span className="text-[11px] font-bold text-slate-400 dark:text-slate-500 px-2 self-end sm:self-center shrink-0">
                    Active
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
};
