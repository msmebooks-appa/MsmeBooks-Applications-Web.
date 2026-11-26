import React, { useMemo, useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  Circle,
  Clock,
  AlertTriangle,
  SlidersHorizontal,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { Company } from '../../types';
import {
  FISCAL_MONTHS,
  FiscalMilestone,
  FiscalQuarter,
  buildFiscalYearSummary,
  formatFiscalDateLong,
  getDaysInMonth,
  parseFiscalStartDate,
} from '../../utils/fiscalCalendarUtils';
import { useToast } from '../../context/ToastContext';

interface FiscalYearCalendarWidgetProps {
  company: Company;
  onUpdateFiscalYearStart?: (companyId: string, nextStart: string) => void;
  onMilestoneToggle?: (milestoneTitle: string, completed: boolean) => void;
}

const COMPLETED_STORAGE_KEY = 'msmebooks_fiscal_milestones_v1';

function loadCompletedMilestones(): Record<string, Record<string, boolean>> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(COMPLETED_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export const FiscalYearCalendarWidget: React.FC<FiscalYearCalendarWidgetProps> = ({
  company,
  onUpdateFiscalYearStart,
  onMilestoneToggle,
}) => {
  const toast = useToast();
  const [quarterFilter, setQuarterFilter] = useState<'ALL' | FiscalQuarter>('ALL');
  const [showAllMilestones, setShowAllMilestones] = useState(false);
  const [isEditingStartDate, setIsEditingStartDate] = useState(false);
  const [completedStore, setCompletedStore] = useState<Record<string, Record<string, boolean>>>(
    loadCompletedMilestones
  );

  const effectiveStartString = company.financialYearStart || '01 January 2026';
  const storageBucketKey = `${company.id}::${effectiveStartString}`;
  const companyCompleted = completedStore[storageBucketKey] || {};

  const parsedAnchor = useMemo(
    () => parseFiscalStartDate(effectiveStartString),
    [effectiveStartString]
  );

  const summary = useMemo(
    () =>
      buildFiscalYearSummary(
        effectiveStartString,
        company.country,
        companyCompleted
      ),
    [effectiveStartString, company.country, companyCompleted]
  );

  const years = useMemo(() => {
    const list: number[] = [];
    for (let y = 2020; y <= 2032; y += 1) {
      list.push(y);
    }
    return list;
  }, []);

  const maxDaysInAnchorMonth = useMemo(
    () => getDaysInMonth(parsedAnchor.month, parsedAnchor.year),
    [parsedAnchor.month, parsedAnchor.year]
  );

  const handleApplyFiscalDate = (day: number, month: number, year: number) => {
    const clampedDay = Math.min(Math.max(1, day), getDaysInMonth(month, year));
    const formatted = formatFiscalDateLong(clampedDay, month, year);
    onUpdateFiscalYearStart?.(company.id, formatted);
    toast.success(
      'Fiscal Year Start Updated',
      `Tax and reporting deadlines recalculated from ${formatted}.`
    );
  };

  const handleToggleMilestone = (milestone: FiscalMilestone) => {
    const nextCompleted = !milestone.completed;
    const nextCompanyBucket = {
      ...companyCompleted,
      [milestone.id]: nextCompleted,
    };
    const nextStore = {
      ...completedStore,
      [storageBucketKey]: nextCompanyBucket,
    };
    setCompletedStore(nextStore);
    try {
      window.localStorage.setItem(COMPLETED_STORAGE_KEY, JSON.stringify(nextStore));
    } catch {
      // Ignore storage quota / privacy mode errors
    }

    onMilestoneToggle?.(milestone.title, nextCompleted);
    toast.info(
      nextCompleted ? 'Milestone Marked Filed' : 'Milestone Reopened',
      `${milestone.title} (${milestone.dueDateLabel})`
    );
  };

  const filteredMilestones = useMemo(() => {
    const byQuarter =
      quarterFilter === 'ALL'
        ? summary.milestones
        : summary.milestones.filter((m) => m.quarter === quarterFilter);

    if (showAllMilestones) return byQuarter;

    // Prioritize pending/upcoming/due-soon milestones, keeping up to 4 visible by default
    const prioritized = [...byQuarter].sort((a, b) => {
      if (a.completed !== b.completed) return a.completed ? 1 : -1;
      return a.dueDate.getTime() - b.dueDate.getTime();
    });
    return prioritized.slice(0, 4);
  }, [summary.milestones, quarterFilter, showAllMilestones]);

  const urgentCount = summary.milestones.filter(
    (m) => !m.completed && (m.status === 'due-soon' || m.status === 'overdue')
  ).length;
  const completedCount = summary.milestones.filter((m) => m.completed).length;

  const getCountdownText = (m: FiscalMilestone) => {
    if (m.completed) return 'Filed';
    if (m.daysDelta === 0) return 'Due today';
    if (m.daysDelta < 0) return `${Math.abs(m.daysDelta)}d overdue`;
    if (m.daysDelta <= 30) return `Due in ${m.daysDelta}d`;
    return `In ${m.daysDelta}d`;
  };

  return (
    <section
      id="fiscal-year-calendar-widget"
      aria-label="Fiscal Year Calendar and Tax Deadlines"
      className="bg-white dark:bg-[#0A1F36] rounded-2xl p-3 sm:p-5 border border-slate-200 dark:border-slate-800 shadow-xs space-y-3.5 text-left transition-colors"
    >
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div className="flex items-start gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-[#0F4C81]/12 text-[#0F4C81] dark:text-[#9AE61C] flex items-center justify-center shrink-0">
            <Calendar className="w-4.5 h-4.5" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-sm sm:text-base font-extrabold text-[#072644] dark:text-white">
                Fiscal Year Calendar
              </h3>
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 tabular-nums">
                {summary.cycleStartLabel} – {summary.cycleEndLabel}
              </span>
            </div>
            <div className="flex items-center gap-x-2 gap-y-0.5 flex-wrap text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
              <span className="font-semibold text-[#0F4C81] dark:text-[#9AE61C]">
                {summary.currentQuarter} Active
              </span>
              <span aria-hidden="true">·</span>
              <span>{summary.progressPercent}% elapsed</span>
              <span aria-hidden="true">·</span>
              <span>{summary.daysRemaining} days left</span>
              <span aria-hidden="true">·</span>
              <span
                className={
                  urgentCount > 0
                    ? 'font-bold text-amber-600 dark:text-amber-400'
                    : 'font-semibold text-[#65A30D] dark:text-[#84CC16]'
                }
              >
                {urgentCount > 0
                  ? `${urgentCount} urgent deadline${urgentCount === 1 ? '' : 's'}`
                  : `${completedCount}/${summary.milestones.length} milestones filed`}
              </span>
            </div>
          </div>
        </div>

        <button
          type="button"
          id="btn-toggle-fiscal-start-editor"
          onClick={() => setIsEditingStartDate((prev) => !prev)}
          aria-expanded={isEditingStartDate}
          className="min-h-[40px] px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#071626] hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-bold text-[#0F4C81] dark:text-[#9AE61C] flex items-center justify-center gap-1.5 transition-colors cursor-pointer shrink-0 whitespace-nowrap"
        >
          <SlidersHorizontal className="w-3.5 h-3.5" />
          <span>{isEditingStartDate ? 'Done' : 'Change Start Date'}</span>
        </button>
      </div>

      {/* Inline Fiscal Year Start Date Customizer */}
      {isEditingStartDate && (
        <div
          id="fiscal-start-editor-panel"
          className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2.5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-bold text-[#072644] dark:text-white">
              Fiscal Year Start Date (Day / Month / Year)
            </span>
            <div className="flex flex-wrap items-center gap-1.5">
              {[
                { label: 'Jan 1', day: 1, month: 0 },
                { label: 'Apr 1', day: 1, month: 3 },
                { label: 'Jul 1', day: 1, month: 6 },
                { label: 'Oct 1', day: 1, month: 9 },
              ].map((preset) => {
                const isPresetActive =
                  parsedAnchor.day === preset.day && parsedAnchor.month === preset.month;
                return (
                  <button
                    key={preset.label}
                    type="button"
                    id={`btn-fiscal-preset-${preset.label.toLowerCase().replace(/\s+/g, '-')}`}
                    onClick={() =>
                      handleApplyFiscalDate(preset.day, preset.month, parsedAnchor.year)
                    }
                    className={`min-h-[32px] px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors cursor-pointer whitespace-nowrap ${
                      isPresetActive
                        ? 'bg-[#0F4C81] text-white'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div>
              <label
                htmlFor="dashboard-fiscal-day"
                className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1"
              >
                Day
              </label>
              <select
                id="dashboard-fiscal-day"
                value={parsedAnchor.day}
                onChange={(e) =>
                  handleApplyFiscalDate(
                    Number(e.target.value),
                    parsedAnchor.month,
                    parsedAnchor.year
                  )
                }
                className="w-full min-h-[42px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#071626] px-2.5 py-1.5 text-xs sm:text-sm font-semibold tabular-nums text-[#072644] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0F4C81]/20 cursor-pointer"
              >
                {Array.from({ length: maxDaysInAnchorMonth }, (_, i) => i + 1).map((d) => (
                  <option key={d} value={d}>
                    {String(d).padStart(2, '0')}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="dashboard-fiscal-month"
                className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1"
              >
                Month
              </label>
              <select
                id="dashboard-fiscal-month"
                value={parsedAnchor.month}
                onChange={(e) =>
                  handleApplyFiscalDate(
                    parsedAnchor.day,
                    Number(e.target.value),
                    parsedAnchor.year
                  )
                }
                className="w-full min-h-[42px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#071626] px-2.5 py-1.5 text-xs sm:text-sm font-semibold text-[#072644] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0F4C81]/20 cursor-pointer"
              >
                {FISCAL_MONTHS.map((m, idx) => (
                  <option key={m} value={idx}>
                    {m}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="dashboard-fiscal-year"
                className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1"
              >
                Year
              </label>
              <select
                id="dashboard-fiscal-year"
                value={parsedAnchor.year}
                onChange={(e) =>
                  handleApplyFiscalDate(
                    parsedAnchor.day,
                    parsedAnchor.month,
                    Number(e.target.value)
                  )
                }
                className="w-full min-h-[42px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#071626] px-2.5 py-1.5 text-xs sm:text-sm font-semibold tabular-nums text-[#072644] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0F4C81]/20 cursor-pointer"
              >
                {years.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      )}

      {/* Fiscal Year Progress Bar & 12-Month Timeline */}
      <div className="space-y-2">
        <div className="w-full h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#0F4C81] to-[#84CC16] transition-all duration-500"
            style={{ width: `${summary.progressPercent}%` }}
          />
        </div>

        <div className="grid grid-cols-4 sm:grid-cols-6 lg:grid-cols-12 gap-1.5">
          {summary.monthsGrid.map((cell) => {
            const quarterSelected = quarterFilter === cell.quarter;
            return (
              <button
                key={`${cell.shortName}-${cell.year}`}
                type="button"
                onClick={() =>
                  setQuarterFilter((prev) =>
                    prev === cell.quarter ? 'ALL' : cell.quarter
                  )
                }
                title={`${cell.shortName} ${cell.year} (${cell.quarter})${
                  cell.deadlineCount > 0 ? ` — ${cell.deadlineCount} open deadline(s)` : ''
                }`}
                className={`min-h-[46px] px-1.5 py-1.5 rounded-xl border text-center flex flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer ${
                  cell.isCurrentMonth
                    ? 'bg-[#0F4C81] border-[#0F4C81] text-white shadow-xs'
                    : quarterSelected
                      ? 'bg-[#84CC16]/15 border-[#84CC16] text-[#072644] dark:text-white'
                      : 'bg-slate-50/70 dark:bg-[#071626]/70 border-slate-200/80 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-[#0F4C81]/40'
                }`}
              >
                <span
                  className={`text-[9px] font-bold uppercase tracking-wider ${
                    cell.isCurrentMonth
                      ? 'text-[#9AE61C]'
                      : 'text-slate-400 dark:text-slate-500'
                  }`}
                >
                  {cell.quarter}
                </span>
                <span className="text-[11px] font-extrabold leading-none">
                  {cell.shortName}
                </span>
                <span
                  className={`text-[9px] font-mono tabular-nums leading-none ${
                    cell.hasUrgentDeadline
                      ? cell.isCurrentMonth
                        ? 'text-amber-300 font-bold'
                        : 'text-amber-600 dark:text-amber-400 font-bold'
                      : cell.deadlineCount > 0
                        ? cell.isCurrentMonth
                          ? 'text-slate-200'
                          : 'text-[#0F4C81] dark:text-[#9AE61C] font-semibold'
                        : 'opacity-60'
                  }`}
                >
                  {cell.deadlineCount > 0 ? `${cell.deadlineCount} due` : String(cell.year).slice(-2)}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Quarter Filter Bar */}
      <div className="flex items-center justify-between gap-2 pt-1 border-t border-slate-100 dark:border-slate-800 flex-wrap">
        <div className="flex items-center gap-1 p-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-[11px] font-bold">
          {(['ALL', 'Q1', 'Q2', 'Q3', 'Q4'] as const).map((q) => (
            <button
              key={q}
              type="button"
              id={`btn-fiscal-quarter-${q.toLowerCase()}`}
              onClick={() => setQuarterFilter(q)}
              className={`min-h-[30px] px-2.5 py-1 rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                quarterFilter === q
                  ? 'bg-white dark:bg-[#0A1F36] text-[#072644] dark:text-white shadow-2xs'
                  : 'text-slate-500 dark:text-slate-400 hover:text-[#072644] dark:hover:text-white'
              }`}
            >
              {q === 'ALL' ? 'All Quarters' : q}
            </button>
          ))}
        </div>

        <button
          type="button"
          id="btn-fiscal-toggle-all-milestones"
          onClick={() => setShowAllMilestones((prev) => !prev)}
          className="text-xs font-bold text-[#0F4C81] dark:text-[#9AE61C] hover:underline flex items-center gap-1 cursor-pointer whitespace-nowrap"
        >
          <span>
            {showAllMilestones
              ? 'Show Next Deadlines'
              : `View All ${summary.milestones.length} Milestones`}
          </span>
          {showAllMilestones ? (
            <ChevronUp className="w-3.5 h-3.5" />
          ) : (
            <ChevronDown className="w-3.5 h-3.5" />
          )}
        </button>
      </div>

      {/* Tax & Reporting Deadlines List */}
      <div className="divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
        {filteredMilestones.length === 0 ? (
          <div className="p-4 text-center text-xs text-slate-500 dark:text-slate-400">
            No milestones scheduled in {quarterFilter}.
          </div>
        ) : (
          filteredMilestones.map((m) => {
            const isOverdue = m.status === 'overdue';
            const isDueSoon = m.status === 'due-soon';

            return (
              <div
                key={m.id}
                id={`fiscal-milestone-${m.id}`}
                className={`p-2.5 sm:px-3.5 sm:py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs transition-colors ${
                  m.completed
                    ? 'bg-slate-50/60 dark:bg-[#071626]/40 opacity-75'
                    : isOverdue
                      ? 'bg-rose-50/50 dark:bg-rose-950/15'
                      : isDueSoon
                        ? 'bg-amber-50/50 dark:bg-amber-950/15'
                        : 'bg-white dark:bg-[#0A1F36]'
                }`}
              >
                <div className="flex items-start gap-2.5 min-w-0 flex-1">
                  <button
                    type="button"
                    id={`btn-toggle-milestone-${m.id}`}
                    onClick={() => handleToggleMilestone(m)}
                    aria-label={
                      m.completed
                        ? `Mark ${m.title} as pending`
                        : `Mark ${m.title} as filed`
                    }
                    className="min-h-[36px] min-w-[36px] -ml-1 flex items-center justify-center rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
                  >
                    {m.completed ? (
                      <CheckCircle2 className="w-4.5 h-4.5 text-[#65A30D] dark:text-[#84CC16]" />
                    ) : (
                      <Circle className="w-4.5 h-4.5 text-slate-300 dark:text-slate-600" />
                    )}
                  </button>

                  <div className="min-w-0 space-y-0.5">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span
                        className={`font-bold ${
                          m.completed
                            ? 'line-through text-slate-500 dark:text-slate-400'
                            : 'text-[#072644] dark:text-white'
                        }`}
                      >
                        {m.title}
                      </span>
                    </div>
                    <div className="flex items-center gap-x-2 gap-y-0.5 flex-wrap text-[11px] text-slate-500 dark:text-slate-400">
                      <span className="font-semibold text-[#0F4C81] dark:text-sky-300">
                        {m.quarter}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{m.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className="truncate">{m.description}</span>
                    </div>
                  </div>
                </div>

                {/* Right: Exact Due Date & Explicit Status */}
                <div className="flex sm:flex-col items-center sm:items-end justify-between gap-1 shrink-0 pl-9 sm:pl-0 tabular-nums">
                  <span className="font-mono text-[11px] font-bold text-[#072644] dark:text-white">
                    {m.dueDateLabel}
                  </span>

                  <span
                    className={`inline-flex items-center gap-1 text-[11px] font-bold ${
                      m.completed
                        ? 'text-[#65A30D] dark:text-[#84CC16]'
                        : isOverdue
                          ? 'text-rose-600 dark:text-rose-400'
                          : isDueSoon
                            ? 'text-amber-700 dark:text-amber-400'
                            : 'text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    {m.completed ? (
                      <CheckCircle2 className="w-3 h-3 shrink-0" />
                    ) : isOverdue || isDueSoon ? (
                      <AlertTriangle className="w-3 h-3 shrink-0" />
                    ) : (
                      <Clock className="w-3 h-3 shrink-0" />
                    )}
                    <span>{getCountdownText(m)}</span>
                  </span>
                </div>
              </div>
            );
          })
        )}
      </div>
    </section>
  );
};
