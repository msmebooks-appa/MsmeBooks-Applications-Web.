import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  MapPin,
  Package,
  RefreshCw,
  ShoppingBag,
  SlidersHorizontal,
} from 'lucide-react';
import { Branch, Company } from '../../types';
import { CrossBranchStockItem } from '../../utils/branchInventoryMonitor';
import { useToast } from '../../context/ToastContext';

interface InventoryAlertsCardProps {
  company: Company;
  currentBranch: Branch;
  stockItems: CrossBranchStockItem[];
  onReorderItem: (stockItemId: string, addQty: number) => void;
  onReorderAllCritical: () => void;
  onUpdateThreshold: (stockItemId: string, nextMin: number) => void;
  onResetMonitor: () => void;
  onSelectBranch?: (branch: Branch) => void;
}

export const InventoryAlertsCard: React.FC<InventoryAlertsCardProps> = ({
  company,
  currentBranch,
  stockItems,
  onReorderItem,
  onReorderAllCritical,
  onUpdateThreshold,
  onResetMonitor,
  onSelectBranch,
}) => {
  const toast = useToast();
  const [selectedBranchFilter, setSelectedBranchFilter] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'alerts' | 'all'>('alerts');
  const [showThresholdControls, setShowThresholdControls] = useState(false);

  const lowStockItems = useMemo(
    () => stockItems.filter((item) => item.currentStock < item.minThreshold),
    [stockItems]
  );

  const criticalItems = useMemo(
    () =>
      lowStockItems.filter(
        (item) => item.currentStock <= Math.floor(item.minThreshold * 0.5)
      ),
    [lowStockItems]
  );

  const affectedBranchesCount = useMemo(
    () => new Set(lowStockItems.map((i) => i.branchId)).size,
    [lowStockItems]
  );

  const visibleItems = useMemo(() => {
    const base = viewMode === 'alerts' ? lowStockItems : stockItems;
    const byBranch =
      selectedBranchFilter === 'all'
        ? base
        : base.filter((i) => i.branchId === selectedBranchFilter);

    // Sort most urgent (lowest stock/threshold ratio) first
    return [...byBranch].sort((a, b) => {
      const ratioA = a.minThreshold > 0 ? a.currentStock / a.minThreshold : 1;
      const ratioB = b.minThreshold > 0 ? b.currentStock / b.minThreshold : 1;
      return ratioA - ratioB;
    });
  }, [stockItems, lowStockItems, viewMode, selectedBranchFilter]);

  const formatMoney = (val: number) =>
    `${company.currencySymbol || '₦'}${val.toLocaleString('en-US')}`;

  const handleQuickReorder = (item: CrossBranchStockItem) => {
    onReorderItem(item.id, item.suggestedReorderQty);
    const estCost = item.suggestedReorderQty * item.unitCost;
    toast.success(
      'Quick Reorder Dispatched',
      `Ordered +${item.suggestedReorderQty} ${item.unit} of ${item.name} for ${item.branchName} (${formatMoney(estCost)}).`
    );
  };

  const handleBulkReorderCritical = () => {
    if (criticalItems.length === 0) return;
    onReorderAllCritical();
    toast.success(
      'Critical Stock Replenished',
      `Dispatched ${criticalItems.length} purchase orders across affected branches.`
    );
  };

  return (
    <section
      id="inventory-alerts-card"
      aria-label="Cross-Branch Inventory Alerts"
      className="bg-white dark:bg-[#0A1F36] rounded-2xl p-3 sm:p-5 border border-slate-200 dark:border-slate-800 shadow-xs space-y-3.5 text-left transition-colors"
    >
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div className="flex items-start gap-2.5 min-w-0">
          <div
            className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
              lowStockItems.length > 0
                ? 'bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400'
                : 'bg-[#84CC16]/15 text-[#65A30D] dark:text-[#84CC16]'
            }`}
          >
            <Package className="w-4.5 h-4.5" />
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-sm sm:text-base font-extrabold text-[#072644] dark:text-white">
                Inventory Alerts
              </h3>
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 tabular-nums">
                {company.branches.length} {company.branches.length === 1 ? 'branch' : 'branches'} monitored
              </span>
            </div>

            <div className="flex items-center gap-x-2 gap-y-0.5 flex-wrap text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
              <span
                className={
                  lowStockItems.length > 0
                    ? 'font-bold text-amber-700 dark:text-amber-400'
                    : 'font-semibold text-[#65A30D] dark:text-[#84CC16]'
                }
              >
                {lowStockItems.length} below minimum threshold
              </span>
              {lowStockItems.length > 0 && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-semibold text-rose-600 dark:text-rose-400">
                    {criticalItems.length} critical
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>
                    across {affectedBranchesCount} {affectedBranchesCount === 1 ? 'branch' : 'branches'}
                  </span>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Header Actions */}
        <div className="flex flex-wrap items-center gap-2 shrink-0 self-start sm:self-center">
          <button
            type="button"
            id="btn-inventory-toggle-thresholds"
            onClick={() => setShowThresholdControls((prev) => !prev)}
            aria-expanded={showThresholdControls}
            className={`min-h-[38px] px-2.5 py-1.5 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
              showThresholdControls
                ? 'bg-[#0F4C81] border-[#0F4C81] text-white'
                : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#071626] hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200'
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>{showThresholdControls ? 'Done' : 'Thresholds'}</span>
          </button>

          {criticalItems.length > 0 ? (
            <button
              type="button"
              id="btn-inventory-reorder-all-critical"
              onClick={handleBulkReorderCritical}
              className="min-h-[38px] px-3 py-1.5 rounded-xl bg-[#0F4C81] hover:bg-[#0A365C] text-white text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shadow-xs"
            >
              <ShoppingBag className="w-3.5 h-3.5 text-[#84CC16]" />
              <span>Reorder All Critical ({criticalItems.length})</span>
            </button>
          ) : (
            <button
              type="button"
              id="btn-inventory-reset-monitor"
              onClick={onResetMonitor}
              className="min-h-[38px] px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold text-[#0F4C81] dark:text-[#9AE61C] flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Refresh Stock</span>
            </button>
          )}
        </div>
      </div>

      {/* Filter Bar: Branch Filter + Threshold View Toggle */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-1 border-t border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 sm:pb-0 text-xs">
          <button
            type="button"
            id="btn-inventory-branch-all"
            onClick={() => setSelectedBranchFilter('all')}
            className={`min-h-[34px] px-2.5 py-1 rounded-lg font-bold transition-colors cursor-pointer whitespace-nowrap border ${
              selectedBranchFilter === 'all'
                ? 'bg-[#0F4C81] border-[#0F4C81] text-white'
                : 'bg-slate-50 dark:bg-[#071626] border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:border-slate-300'
            }`}
          >
            All Branches ({lowStockItems.length})
          </button>

          {company.branches.map((b) => {
            const branchLowCount = lowStockItems.filter((i) => i.branchId === b.id).length;
            const active = selectedBranchFilter === b.id;
            return (
              <button
                key={b.id}
                type="button"
                id={`btn-inventory-branch-${b.id}`}
                onClick={() => setSelectedBranchFilter(b.id)}
                className={`min-h-[34px] px-2.5 py-1 rounded-lg font-bold transition-colors cursor-pointer whitespace-nowrap border tabular-nums ${
                  active
                    ? 'bg-[#0F4C81] border-[#0F4C81] text-white'
                    : 'bg-slate-50 dark:bg-[#071626] border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:border-slate-300'
                }`}
              >
                {b.code} ({branchLowCount})
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-1 p-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-[11px] font-bold self-start sm:self-center shrink-0">
          <button
            type="button"
            id="btn-inventory-view-alerts"
            onClick={() => setViewMode('alerts')}
            className={`min-h-[30px] px-2.5 py-1 rounded-md transition-colors cursor-pointer whitespace-nowrap ${
              viewMode === 'alerts'
                ? 'bg-white dark:bg-[#0A1F36] text-[#072644] dark:text-white shadow-2xs'
                : 'text-slate-500 dark:text-slate-400 hover:text-[#072644] dark:hover:text-white'
            }`}
          >
            Below Min ({lowStockItems.length})
          </button>
          <button
            type="button"
            id="btn-inventory-view-all"
            onClick={() => setViewMode('all')}
            className={`min-h-[30px] px-2.5 py-1 rounded-md transition-colors cursor-pointer whitespace-nowrap ${
              viewMode === 'all'
                ? 'bg-white dark:bg-[#0A1F36] text-[#072644] dark:text-white shadow-2xs'
                : 'text-slate-500 dark:text-slate-400 hover:text-[#072644] dark:hover:text-white'
            }`}
          >
            All SKUs ({stockItems.length})
          </button>
        </div>
      </div>

      {/* Monitored Stock Alert Rows */}
      <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden divide-y divide-slate-100 dark:divide-slate-800">
        {visibleItems.length === 0 ? (
          <div className="p-6 text-center space-y-2.5 bg-slate-50/40 dark:bg-[#071626]/40">
            <div className="w-10 h-10 rounded-full bg-[#84CC16]/15 text-[#65A30D] dark:text-[#84CC16] flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div className="space-y-0.5">
              <p className="text-xs sm:text-sm font-extrabold text-[#072644] dark:text-white">
                All monitored stock levels are above minimum thresholds
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                No branches currently require replenishment in this view.
              </p>
            </div>
            <div className="flex items-center justify-center gap-2 pt-1">
              {viewMode === 'alerts' && (
                <button
                  type="button"
                  onClick={() => setViewMode('all')}
                  className="min-h-[36px] px-3 py-1.5 rounded-xl bg-white dark:bg-[#0B1E33] border border-slate-200 dark:border-slate-700 text-xs font-bold text-[#0F4C81] dark:text-[#9AE61C] cursor-pointer"
                >
                  Inspect All Monitored SKUs
                </button>
              )}
              <button
                type="button"
                onClick={onResetMonitor}
                className="min-h-[36px] px-3 py-1.5 rounded-xl bg-[#0F4C81] text-white text-xs font-bold cursor-pointer"
              >
                Reset Stock Demo
              </button>
            </div>
          </div>
        ) : (
          visibleItems.map((item) => {
            const deficit = Math.max(0, item.minThreshold - item.currentStock);
            const isBelowMin = item.currentStock < item.minThreshold;
            const isCritical = item.currentStock <= Math.floor(item.minThreshold * 0.5);
            const fillPct =
              item.minThreshold > 0
                ? Math.min(100, Math.round((item.currentStock / item.minThreshold) * 100))
                : 100;
            const branchObj = company.branches.find((b) => b.id === item.branchId);
            const isCurrentBranch = item.branchId === currentBranch.id;

            return (
              <div
                key={item.id}
                id={`inventory-alert-row-${item.id}`}
                className={`p-3 sm:px-4 sm:py-3 flex flex-col lg:flex-row lg:items-center justify-between gap-3 text-xs transition-colors ${
                  isCritical
                    ? 'bg-rose-50/40 dark:bg-rose-950/15 hover:bg-rose-50/65 dark:hover:bg-rose-950/25'
                    : isBelowMin
                      ? 'bg-amber-50/35 dark:bg-amber-950/10 hover:bg-amber-50/60 dark:hover:bg-amber-950/20'
                      : 'bg-white dark:bg-[#0A1F36] hover:bg-slate-50/70 dark:hover:bg-slate-800/30'
                }`}
              >
                {/* Left: Item, Branch & Stock Level Meter */}
                <div className="min-w-0 flex-1 space-y-1.5">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-extrabold text-[#072644] dark:text-white text-xs sm:text-sm">
                      {item.name}
                    </span>
                    <span className="font-mono text-[11px] font-semibold text-[#0F4C81] dark:text-sky-300">
                      {item.sku}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 text-[11px] font-bold ${
                        isCritical
                          ? 'text-rose-600 dark:text-rose-400'
                          : isBelowMin
                            ? 'text-amber-700 dark:text-amber-400'
                            : 'text-[#65A30D] dark:text-[#84CC16]'
                      }`}
                    >
                      {isBelowMin ? (
                        <AlertTriangle className="w-3 h-3 shrink-0" />
                      ) : (
                        <CheckCircle2 className="w-3 h-3 shrink-0" />
                      )}
                      <span>
                        {isCritical ? 'Critical' : isBelowMin ? 'Below Min' : 'Healthy'}
                      </span>
                    </span>
                  </div>

                  <div className="flex items-center gap-x-2 gap-y-0.5 flex-wrap text-[11px] text-slate-500 dark:text-slate-400">
                    <span className="inline-flex items-center gap-1 font-semibold text-[#072644] dark:text-slate-200">
                      <MapPin className="w-3 h-3 text-[#0F4C81] dark:text-[#9AE61C] shrink-0" />
                      {item.branchName} ({item.branchCode})
                    </span>
                    {!isCurrentBranch && branchObj && onSelectBranch && (
                      <button
                        type="button"
                        onClick={() => onSelectBranch(branchObj)}
                        className="text-[11px] font-bold text-[#0F4C81] dark:text-[#9AE61C] hover:underline cursor-pointer"
                      >
                        Switch here
                      </button>
                    )}
                    <span aria-hidden="true">·</span>
                    <span>Supplier: {item.supplier}</span>
                  </div>

                  {/* Threshold Meter Bar */}
                  <div className="flex items-center gap-3 flex-wrap pt-0.5">
                    <div className="w-32 sm:w-44 h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden shrink-0">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          isCritical
                            ? 'bg-rose-600'
                            : isBelowMin
                              ? 'bg-amber-500'
                              : 'bg-[#84CC16]'
                        }`}
                        style={{ width: `${Math.max(4, fillPct)}%` }}
                      />
                    </div>
                    <span className="text-[11px] font-semibold text-[#072644] dark:text-slate-200 tabular-nums">
                      {item.currentStock} / {item.minThreshold} {item.unit} min
                      {deficit > 0 && (
                        <span className="text-rose-600 dark:text-rose-400 font-bold">
                          {' '}
                          (−{deficit} deficit)
                        </span>
                      )}
                    </span>
                  </div>
                </div>

                {/* Right: Optional Threshold Adjuster + Quick Reorder Action */}
                <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 shrink-0">
                  {showThresholdControls && (
                    <div className="flex items-center gap-1 px-2 py-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0B1E33] text-xs tabular-nums">
                      <span className="text-[11px] text-slate-500 dark:text-slate-400 mr-1">
                        Min:
                      </span>
                      <button
                        type="button"
                        aria-label={`Decrease minimum threshold for ${item.name} at ${item.branchCode}`}
                        onClick={() =>
                          onUpdateThreshold(item.id, Math.max(5, item.minThreshold - 5))
                        }
                        className="w-6 h-6 rounded-md bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 font-bold text-[#072644] dark:text-white cursor-pointer"
                      >
                        -
                      </button>
                      <span className="w-8 text-center font-bold text-[#072644] dark:text-white">
                        {item.minThreshold}
                      </span>
                      <button
                        type="button"
                        aria-label={`Increase minimum threshold for ${item.name} at ${item.branchCode}`}
                        onClick={() => onUpdateThreshold(item.id, item.minThreshold + 5)}
                        className="w-6 h-6 rounded-md bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 font-bold text-[#072644] dark:text-white cursor-pointer"
                      >
                        +
                      </button>
                    </div>
                  )}

                  <button
                    type="button"
                    id={`btn-quick-reorder-${item.id}`}
                    onClick={() => handleQuickReorder(item)}
                    className={`min-h-[40px] sm:min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shadow-xs tabular-nums ${
                      isBelowMin
                        ? 'bg-[#84CC16] hover:bg-[#73B512] text-[#072644]'
                        : 'bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-[#072644] dark:text-white'
                    }`}
                  >
                    <ShoppingBag className="w-3.5 h-3.5 shrink-0" />
                    <span>
                      Reorder +{item.suggestedReorderQty} ({formatMoney(item.suggestedReorderQty * item.unitCost)})
                    </span>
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
