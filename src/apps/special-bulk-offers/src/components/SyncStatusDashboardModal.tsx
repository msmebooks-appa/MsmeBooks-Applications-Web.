import React from 'react';
import {
  X,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  WifiOff,
  ArrowLeftRight,
  Clock,
} from 'lucide-react';
import { useMsmeBooks } from '../context/MsmeBooksContext';

export const SyncStatusDashboardModal: React.FC = () => {
  const {
    isSyncDashboardOpen,
    setIsSyncDashboardOpen,
    syncConnections,
    resolveSyncConflict,
    reconnectSyncConnection,
  } = useMsmeBooks();

  if (!isSyncDashboardOpen) return null;

  const syncedCount = syncConnections.filter((c) => c.status === 'synced').length;
  const conflictCount = syncConnections.filter((c) => c.status === 'conflict').length;
  const disconnectedCount = syncConnections.filter((c) => c.status === 'disconnected').length;

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="sync-dashboard-title"
    >
      <div className="relative w-full max-w-2xl rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-2xl overflow-hidden max-h-[88vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-slate-900 text-white border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-600/30 border border-emerald-500/40 flex items-center justify-center">
              <RefreshCw className="w-5 h-5 text-emerald-400" />
            </div>
            <div>
              <h3 id="sync-dashboard-title" className="text-base font-black tracking-tight">
                Live Integration Sync & Conflict Monitor
              </h3>
              <p className="text-xs text-slate-300">
                Real-time synchronization across connected payment gateways, channels & tax feeds
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setIsSyncDashboardOpen(false)}
            aria-label="Close sync status modal"
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Health Summary Strip */}
        <div className="grid grid-cols-3 gap-3 px-6 py-4 bg-slate-50 dark:bg-slate-900/70 border-b border-slate-200 dark:border-slate-800">
          <div className="p-3 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
            <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
              Healthy Feeds
            </div>
            <div className="text-lg font-black text-emerald-600 dark:text-emerald-400 tabular-nums">
              {syncedCount}
            </div>
          </div>
          <div className="p-3 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
            <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
              Sync Conflicts
            </div>
            <div className="text-lg font-black text-amber-600 dark:text-amber-400 tabular-nums">
              {conflictCount}
            </div>
          </div>
          <div className="p-3 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
            <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
              Disconnected
            </div>
            <div className="text-lg font-black text-rose-600 dark:text-rose-400 tabular-nums">
              {disconnectedCount}
            </div>
          </div>
        </div>

        {/* Connections List */}
        <div className="p-6 overflow-y-auto space-y-3 flex-1">
          {syncConnections.map((conn) => (
            <div
              key={conn.id}
              className={`p-4 rounded-2xl border transition-all ${
                conn.status === 'conflict'
                  ? 'border-amber-300 dark:border-amber-700/80 bg-amber-50/70 dark:bg-amber-950/20'
                  : conn.status === 'disconnected'
                    ? 'border-rose-300 dark:border-rose-700/80 bg-rose-50/70 dark:bg-rose-950/20'
                    : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/50'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-black text-slate-900 dark:text-white">
                      {conn.integrationName}
                    </span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300">
                      {conn.category}
                    </span>
                    {conn.status === 'synced' && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-md bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300">
                        <CheckCircle2 className="w-3 h-3" />
                        Synced
                      </span>
                    )}
                    {conn.status === 'conflict' && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-md bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300">
                        <AlertTriangle className="w-3 h-3" />
                        Conflict ({conn.recordsPending} pending)
                      </span>
                    )}
                    {conn.status === 'disconnected' && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-md bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300">
                        <WifiOff className="w-3 h-3" />
                        Token Expired
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    Last check: {new Date(conn.lastSyncAt).toLocaleString()}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {conn.status === 'conflict' && (
                    <>
                      <button
                        type="button"
                        onClick={() => resolveSyncConflict(conn.id, 'prefer-msmebooks')}
                        className="px-3 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold transition-colors"
                      >
                        Keep Ledger Truth
                      </button>
                      <button
                        type="button"
                        onClick={() => resolveSyncConflict(conn.id, 'prefer-external')}
                        className="px-3 py-1.5 rounded-xl border border-amber-400 dark:border-amber-600 text-amber-800 dark:text-amber-200 hover:bg-amber-100 dark:hover:bg-amber-900/40 text-xs font-bold transition-colors"
                      >
                        Use External
                      </button>
                    </>
                  )}
                  {conn.status === 'disconnected' && (
                    <button
                      type="button"
                      onClick={() => reconnectSyncConnection(conn.id)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-colors"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      Reconnect OAuth
                    </button>
                  )}
                  {conn.status === 'synced' && (
                    <button
                      type="button"
                      onClick={() => reconnectSyncConnection(conn.id)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 text-xs font-bold transition-colors"
                    >
                      <RefreshCw className="w-3 h-3" />
                      Sync Now
                    </button>
                  )}
                </div>
              </div>

              {(conn.conflictSummary || conn.suggestedResolution) && (
                <div className="mt-3 pt-3 border-t border-slate-200/70 dark:border-slate-700/70 text-xs space-y-1">
                  {conn.conflictSummary && (
                    <p className="text-slate-700 dark:text-slate-200 flex items-start gap-1.5">
                      <ArrowLeftRight className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                      <span>
                        <strong>Diff:</strong> {conn.conflictSummary}
                      </span>
                    </p>
                  )}
                  {conn.suggestedResolution && (
                    <p className="text-slate-600 dark:text-slate-300 text-[11px] pl-5">
                      <strong>Recommended fix:</strong> {conn.suggestedResolution}
                    </p>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
