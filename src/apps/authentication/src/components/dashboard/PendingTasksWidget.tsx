import React, { useEffect, useState, useCallback, useMemo } from 'react';
import {
  ClipboardCheck,
  DollarSign,
  Package,
  RefreshCw,
  Check,
  AlertTriangle,
  ExternalLink,
  CheckCircle2,
  RotateCcw,
} from 'lucide-react';
import { Branch, Company, UserRole } from '../../types';
import {
  InventoryAlertSummary,
  PendingTaskCategory,
  PendingTaskItem,
  buildBranchPendingTasks,
  canUserApproveFinancialTask,
  fetchPendingTasksForBranch,
} from '../../utils/pendingTasksService';
import { useToast } from '../../context/ToastContext';

interface PendingTasksWidgetProps {
  company: Company;
  branch: Branch;
  role: UserRole;
  inventoryItems: InventoryAlertSummary[];
  onRestockInventory: (inventoryId: string) => void;
  onOpenLinkedModal: (modal: 'payroll' | 'expense' | 'invoice') => void;
  onTaskActioned?: (summary: string) => void;
}

const RESOLVED_STORAGE_KEY = 'msmebooks_resolved_pending_tasks_v1';

function loadResolvedMap(): Record<string, string[]> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(RESOLVED_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export const PendingTasksWidget: React.FC<PendingTasksWidgetProps> = ({
  company,
  branch,
  role,
  inventoryItems,
  onRestockInventory,
  onOpenLinkedModal,
  onTaskActioned,
}) => {
  const toast = useToast();
  const [tasks, setTasks] = useState<PendingTaskItem[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [filterCategory, setFilterCategory] = useState<'all' | PendingTaskCategory>('all');
  const [resolvedMap, setResolvedMap] = useState<Record<string, string[]>>(loadResolvedMap);

  const bucketKey = `${company.id}::${branch.id}`;
  const resolvedIds = resolvedMap[bucketKey] || [];
  const inventoryRef = React.useRef(inventoryItems);
  inventoryRef.current = inventoryItems;

  const loadTasks = useCallback(
    async (delayMs = 240) => {
      setIsLoading(true);
      try {
        const fetched = await fetchPendingTasksForBranch(
          company,
          branch,
          inventoryRef.current,
          delayMs
        );
        setTasks(fetched);
      } finally {
        setIsLoading(false);
      }
    },
    [company, branch]
  );

  useEffect(() => {
    loadTasks(220);
  }, [loadTasks]);

  useEffect(() => {
    if (!isLoading) {
      setTasks(buildBranchPendingTasks(company, branch, inventoryItems));
    }
  }, [inventoryItems, company, branch, isLoading]);

  const markTaskResolved = (taskId: string) => {
    setResolvedMap((prev) => {
      const current = prev[bucketKey] || [];
      if (current.includes(taskId)) return prev;
      const next = { ...prev, [bucketKey]: [...current, taskId] };
      try {
        window.localStorage.setItem(RESOLVED_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage quota errors
      }
      return next;
    });
  };

  const restoreTask = (taskId: string) => {
    setResolvedMap((prev) => {
      const current = prev[bucketKey] || [];
      const next = {
        ...prev,
        [bucketKey]: current.filter((id) => id !== taskId),
      };
      try {
        window.localStorage.setItem(RESOLVED_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage quota errors
      }
      return next;
    });
  };

  const handleResetResolved = () => {
    setResolvedMap((prev) => {
      const next = { ...prev, [bucketKey]: [] };
      try {
        window.localStorage.setItem(RESOLVED_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage quota errors
      }
      return next;
    });
    loadTasks(200);
  };

  const handlePrimaryAction = (task: PendingTaskItem) => {
    if (task.requiresFinancialRole && !canUserApproveFinancialTask(role)) {
      toast.error(
        'Approval Permission Required',
        `Your current role (${role.replace('_', ' ')}) cannot approve financial releases. Switch to Finance Manager or Business Owner.`
      );
      return;
    }

    if (task.category === 'inventory' && task.linkedInventoryId) {
      onRestockInventory(task.linkedInventoryId);
      markTaskResolved(task.id);
      onTaskActioned?.(`Restocked ${task.reference}`);
      toast.success(
        'Reorder PO Dispatched',
        `${task.title} replenished (+50 units added to ${branch.name} catalog).`,
        {
          action: {
            label: 'Undo',
            onClick: () => restoreTask(task.id),
          },
        }
      );
      return;
    }

    markTaskResolved(task.id);
    onTaskActioned?.(`Approved ${task.reference}`);
    toast.success(
      'Financial Approval Completed',
      `${task.reference} (${task.amountOrStock}) approved for ${branch.name}.`,
      {
        action: {
          label: 'Undo',
          onClick: () => restoreTask(task.id),
        },
      }
    );
  };

  const handleSecondaryAction = (task: PendingTaskItem) => {
    if (task.linkedModal) {
      onTaskActioned?.(`Inspected ${task.reference}`);
      onOpenLinkedModal(task.linkedModal);
      return;
    }

    markTaskResolved(task.id);
    onTaskActioned?.(`Acknowledged ${task.reference}`);
    toast.info(
      'Inventory Alert Acknowledged',
      `${task.reference} marked as reviewed for ${branch.name}.`,
      {
        action: {
          label: 'Undo',
          onClick: () => restoreTask(task.id),
        },
      }
    );
  };

  const activeTasks = useMemo(
    () => tasks.filter((t) => !resolvedIds.includes(t.id)),
    [tasks, resolvedIds]
  );

  const financialCount = activeTasks.filter((t) => t.category === 'financial').length;
  const inventoryCount = activeTasks.filter((t) => t.category === 'inventory').length;
  const criticalCount = activeTasks.filter((t) => t.priority === 'critical').length;

  const visibleTasks = useMemo(() => {
    if (filterCategory === 'all') return activeTasks;
    return activeTasks.filter((t) => t.category === filterCategory);
  }, [activeTasks, filterCategory]);

  return (
    <section
      id="pending-tasks-widget"
      aria-label="Pending Tasks and High-Priority Approvals"
      className="bg-white dark:bg-[#0A1F36] rounded-2xl p-3 sm:p-5 border border-slate-200 dark:border-slate-800 shadow-xs space-y-3.5 text-left transition-colors"
    >
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div className="flex items-start gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-[#0F4C81]/12 text-[#0F4C81] dark:text-[#9AE61C] flex items-center justify-center shrink-0">
            <ClipboardCheck className="w-4.5 h-4.5" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-sm sm:text-base font-extrabold text-[#072644] dark:text-white">
                Pending Tasks
              </h3>
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 tabular-nums">
                {activeTasks.length} open for {branch.code}
              </span>
            </div>
            <div className="flex items-center gap-x-2 gap-y-0.5 flex-wrap text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
              <span
                className={
                  criticalCount > 0
                    ? 'font-bold text-rose-600 dark:text-rose-400'
                    : 'font-semibold text-[#65A30D] dark:text-[#84CC16]'
                }
              >
                {criticalCount} critical priority
              </span>
              <span aria-hidden="true">·</span>
              <span>{financialCount} financial approvals</span>
              <span aria-hidden="true">·</span>
              <span>{inventoryCount} stock alerts</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0 self-start sm:self-center">
          {resolvedIds.length > 0 && (
            <button
              type="button"
              id="btn-pending-tasks-restore"
              onClick={handleResetResolved}
              className="min-h-[38px] px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold text-slate-600 dark:text-slate-300 flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Restore ({resolvedIds.length})</span>
            </button>
          )}
          <button
            type="button"
            id="btn-pending-tasks-refresh"
            onClick={() => loadTasks(260)}
            disabled={isLoading}
            className="min-h-[38px] px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#071626] hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-bold text-[#0F4C81] dark:text-[#9AE61C] flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap disabled:opacity-60"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            <span>{isLoading ? 'Syncing...' : 'Refresh'}</span>
          </button>
        </div>
      </div>

      {/* Category Filter Tabs */}
      <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800/90 text-xs font-bold overflow-x-auto">
        {[
          { id: 'all' as const, label: `All Tasks (${activeTasks.length})` },
          { id: 'financial' as const, label: `Financial Approvals (${financialCount})` },
          { id: 'inventory' as const, label: `Inventory Alerts (${inventoryCount})` },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            id={`btn-pending-filter-${tab.id}`}
            onClick={() => setFilterCategory(tab.id)}
            className={`min-h-[34px] px-3 py-1.5 rounded-lg transition-colors cursor-pointer whitespace-nowrap tabular-nums ${
              filterCategory === tab.id
                ? 'bg-white dark:bg-[#0A1F36] text-[#072644] dark:text-white shadow-2xs'
                : 'text-slate-600 dark:text-slate-300 hover:text-[#072644] dark:hover:text-white'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Task List Body: Loading Skeleton / Empty State / Populated Rows */}
      <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden divide-y divide-slate-100 dark:divide-slate-800">
        {isLoading ? (
          <div aria-busy="true" aria-label="Loading pending tasks" className="divide-y divide-slate-100 dark:divide-slate-800">
            {[1, 2, 3].map((row) => (
              <div
                key={row}
                className="p-3 sm:px-4 sm:py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-pulse"
              >
                <div className="flex items-start gap-3 flex-1">
                  <div className="w-8 h-8 rounded-lg bg-slate-200 dark:bg-slate-800 shrink-0" />
                  <div className="space-y-2 flex-1">
                    <div className="h-3.5 w-3/4 max-w-xs rounded bg-slate-200 dark:bg-slate-800" />
                    <div className="h-3 w-1/2 max-w-sm rounded bg-slate-100 dark:bg-slate-800/70" />
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <div className="h-9 w-28 rounded-xl bg-slate-200 dark:bg-slate-800" />
                  <div className="h-9 w-24 rounded-xl bg-slate-100 dark:bg-slate-800/70" />
                </div>
              </div>
            ))}
          </div>
        ) : visibleTasks.length === 0 ? (
          <div className="p-6 text-center space-y-2.5 bg-slate-50/40 dark:bg-[#071626]/40">
            <div className="w-10 h-10 rounded-full bg-[#84CC16]/15 text-[#65A30D] dark:text-[#84CC16] flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div className="space-y-0.5">
              <p className="text-xs sm:text-sm font-extrabold text-[#072644] dark:text-white">
                {filterCategory === 'all'
                  ? `All pending approvals & alerts cleared for ${branch.name}`
                  : `No pending ${filterCategory === 'financial' ? 'financial approvals' : 'inventory alerts'} right now`}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                New branch requisitions, credit overrides, and low-stock triggers appear here automatically.
              </p>
            </div>
            <div className="flex items-center justify-center gap-2 pt-1">
              {filterCategory !== 'all' && (
                <button
                  type="button"
                  onClick={() => setFilterCategory('all')}
                  className="min-h-[36px] px-3 py-1.5 rounded-xl bg-white dark:bg-[#0B1E33] border border-slate-200 dark:border-slate-700 text-xs font-bold text-[#0F4C81] dark:text-[#9AE61C] cursor-pointer"
                >
                  View All Categories
                </button>
              )}
              {resolvedIds.length > 0 && (
                <button
                  type="button"
                  onClick={handleResetResolved}
                  className="min-h-[36px] px-3 py-1.5 rounded-xl bg-[#0F4C81] text-white text-xs font-bold cursor-pointer"
                >
                  Restore Demo Queue
                </button>
              )}
            </div>
          </div>
        ) : (
          visibleTasks.map((task) => {
            const isFinancial = task.category === 'financial';
            const isCritical = task.priority === 'critical';

            return (
              <div
                key={task.id}
                id={`pending-task-row-${task.id}`}
                className={`p-3 sm:px-4 sm:py-3.5 flex flex-col lg:flex-row lg:items-center justify-between gap-3 text-xs transition-colors ${
                  isCritical
                    ? 'bg-amber-50/35 dark:bg-amber-950/10 hover:bg-amber-50/60 dark:hover:bg-amber-950/20'
                    : 'bg-white dark:bg-[#0A1F36] hover:bg-slate-50/70 dark:hover:bg-slate-800/30'
                }`}
              >
                {/* Left: Category Icon, Task Details & Metadata */}
                <div className="flex items-start gap-3 min-w-0 flex-1">
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${
                      isFinancial
                        ? 'bg-[#0F4C81]/12 text-[#0F4C81] dark:text-[#9AE61C]'
                        : 'bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400'
                    }`}
                  >
                    {isFinancial ? (
                      <DollarSign className="w-4.5 h-4.5" />
                    ) : (
                      <Package className="w-4.5 h-4.5" />
                    )}
                  </div>

                  <div className="min-w-0 space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-extrabold text-[#072644] dark:text-white text-xs sm:text-sm">
                        {task.title}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 text-[11px] font-bold ${
                          isCritical
                            ? 'text-rose-600 dark:text-rose-400'
                            : 'text-amber-700 dark:text-amber-400'
                        }`}
                      >
                        <AlertTriangle className="w-3 h-3 shrink-0" />
                        <span>{isCritical ? 'Critical' : 'High Priority'}</span>
                      </span>
                    </div>

                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-snug">
                      {task.subtitle}
                    </p>

                    <div className="flex items-center gap-x-2 gap-y-0.5 flex-wrap text-[11px] text-slate-500 dark:text-slate-400">
                      <span className="font-mono font-bold text-[#0F4C81] dark:text-sky-300 tabular-nums">
                        {task.reference}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-extrabold text-[#072644] dark:text-white tabular-nums">
                        {task.amountOrStock}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>Requested by {task.requestedBy}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-semibold text-amber-700 dark:text-amber-400">
                        {task.dueLabel}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Right: Direct Action Buttons */}
                <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 shrink-0 pl-12 lg:pl-0">
                  <button
                    type="button"
                    id={`btn-task-secondary-${task.id}`}
                    onClick={() => handleSecondaryAction(task)}
                    className="min-h-[40px] sm:min-h-[38px] px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0B1E33] hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    {task.linkedModal && <ExternalLink className="w-3.5 h-3.5 text-slate-400" />}
                    <span>{task.secondaryActionLabel}</span>
                  </button>

                  <button
                    type="button"
                    id={`btn-task-primary-${task.id}`}
                    onClick={() => handlePrimaryAction(task)}
                    className={`min-h-[40px] sm:min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shadow-xs ${
                      isFinancial
                        ? 'bg-[#0F4C81] hover:bg-[#0A365C] text-white'
                        : 'bg-[#84CC16] hover:bg-[#73B512] text-[#072644]'
                    }`}
                  >
                    <Check className="w-3.5 h-3.5 shrink-0 stroke-[2.5]" />
                    <span>{task.primaryActionLabel}</span>
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </section>
  );
};
