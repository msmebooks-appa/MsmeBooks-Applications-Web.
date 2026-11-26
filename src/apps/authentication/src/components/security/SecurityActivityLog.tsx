import React, { useState } from 'react';
import {
  Activity,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  LogIn,
  Settings,
  KeyRound,
  ShieldAlert,
  Clock,
  MapPin,
  Laptop,
  Filter,
  Bell,
  BellOff,
} from 'lucide-react';
import { SecurityEvent, SecurityEventCategory } from '../../types';
import { useToast } from '../../context/ToastContext';

export type ActivityLogNotificationPrefs = Record<SecurityEventCategory, boolean>;

export const DEFAULT_ACTIVITY_LOG_NOTIFICATIONS: ActivityLogNotificationPrefs = {
  login: true,
  settings: true,
  password: true,
  security: true,
};

interface SecurityActivityLogProps {
  logs: SecurityEvent[];
  notificationPrefs?: ActivityLogNotificationPrefs;
  onToggleNotification?: (
    category: SecurityEventCategory,
    enabled: boolean,
    notificationLabel: string
  ) => void;
}

type CategoryFilter = 'all' | SecurityEventCategory;
type StatusFilter = 'all' | 'success' | 'failed';

export const SecurityActivityLog: React.FC<SecurityActivityLogProps> = ({
  logs,
  notificationPrefs,
  onToggleNotification,
}) => {
  const toast = useToast();
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [localNotifPrefs, setLocalNotifPrefs] = useState<ActivityLogNotificationPrefs>(
    DEFAULT_ACTIVITY_LOG_NOTIFICATIONS
  );

  const activeNotifPrefs = notificationPrefs ?? localNotifPrefs;

  const handleToggleCategoryAlert = (
    category: SecurityEventCategory,
    notificationLabel: string
  ) => {
    const nextEnabled = !activeNotifPrefs[category];
    if (onToggleNotification) {
      onToggleNotification(category, nextEnabled, notificationLabel);
    } else {
      setLocalNotifPrefs((prev) => ({ ...prev, [category]: nextEnabled }));
      toast.info(
        nextEnabled ? 'Alert Notification Enabled' : 'Alert Notification Muted',
        `"${notificationLabel}" ${nextEnabled ? 'turned on' : 'turned off'}.`
      );
    }
  };

  const filteredLogs = logs.filter((log) => {
    const matchesCategory =
      categoryFilter === 'all' || (log.category || 'login') === categoryFilter;
    const isFailure =
      log.status === 'failed' || log.status === 'alert' || log.status === 'warning';
    const matchesStatus =
      statusFilter === 'all' ||
      (statusFilter === 'success' && log.status === 'success') ||
      (statusFilter === 'failed' && isFailure);
    return matchesCategory && matchesStatus;
  });

  const successCount = logs.filter((l) => l.status === 'success').length;
  const failureCount = logs.filter(
    (l) => l.status === 'failed' || l.status === 'alert' || l.status === 'warning'
  ).length;

  const categoryConfigs: {
    id: SecurityEventCategory;
    label: string;
    notifyPrompt: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    {
      id: 'login',
      label: 'Login Attempts',
      notifyPrompt: 'Notify me about failed logins',
      icon: LogIn,
    },
    {
      id: 'settings',
      label: 'Setting Changes',
      notifyPrompt: 'Notify me about setting changes',
      icon: Settings,
    },
    {
      id: 'password',
      label: 'Password Updates',
      notifyPrompt: 'Notify me about password updates',
      icon: KeyRound,
    },
    {
      id: 'security',
      label: '2FA & Security Checks',
      notifyPrompt: 'Notify me about 2FA & security checks',
      icon: ShieldAlert,
    },
  ];

  const enabledAlertsCount = categoryConfigs.filter(
    (cat) => activeNotifPrefs[cat.id]
  ).length;

  const getCategoryMeta = (category?: SecurityEventCategory) => {
    switch (category) {
      case 'settings':
        return {
          label: 'Setting Change',
          icon: <Settings className="w-3.5 h-3.5" />,
          badgeClass:
            'bg-blue-50 dark:bg-blue-950/40 text-[#0F4C81] dark:text-sky-300 border-blue-200 dark:border-blue-800/60',
        };
      case 'password':
        return {
          label: 'Password Update',
          icon: <KeyRound className="w-3.5 h-3.5" />,
          badgeClass:
            'bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800/60',
        };
      case 'security':
        return {
          label: 'Security Check',
          icon: <ShieldAlert className="w-3.5 h-3.5" />,
          badgeClass:
            'bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-800/60',
        };
      case 'login':
      default:
        return {
          label: 'Login Attempt',
          icon: <LogIn className="w-3.5 h-3.5" />,
          badgeClass:
            'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700',
        };
    }
  };

  return (
    <div id="security-activity-log-section" className="space-y-3 sm:space-y-3.5">
      {/* Header & Summary Counters */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3">
        <div className="flex items-start sm:items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-[#0F4C81]/15 text-[#0F4C81] dark:text-[#9AE61C] flex items-center justify-center shrink-0">
            <Activity className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-sm font-extrabold text-[#072644] dark:text-white">
                Security Activity Log
              </h3>
              <span className="text-[11px] font-bold text-[#65A30D] dark:text-[#84CC16] tabular-nums">
                {successCount} Success
              </span>
              {failureCount > 0 && (
                <>
                  <span className="text-slate-300 dark:text-slate-600" aria-hidden="true">
                    ·
                  </span>
                  <span className="text-[11px] font-bold text-rose-600 dark:text-rose-400 tabular-nums">
                    {failureCount} Failed / Blocked
                  </span>
                </>
              )}
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Chronological audit trail of login attempts, configuration changes, and password updates across your account.
            </p>
          </div>
        </div>

        {/* Status Quick Filter */}
        <div className="flex items-center bg-slate-100 dark:bg-slate-800/90 p-0.5 rounded-lg text-[11px] font-bold self-start sm:self-center shrink-0">
          <button
            type="button"
            id="btn-log-status-all"
            onClick={() => setStatusFilter('all')}
            className={`px-2.5 py-1.5 rounded-md transition-colors cursor-pointer tabular-nums ${
              statusFilter === 'all'
                ? 'bg-white dark:bg-[#0B1E33] text-[#072644] dark:text-white shadow-2xs'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-700'
            }`}
          >
            All ({logs.length})
          </button>
          <button
            type="button"
            id="btn-log-status-success"
            onClick={() => setStatusFilter('success')}
            className={`px-2.5 py-1.5 rounded-md transition-colors cursor-pointer tabular-nums ${
              statusFilter === 'success'
                ? 'bg-[#84CC16] text-[#072644] shadow-2xs'
                : 'text-slate-500 dark:text-slate-400 hover:text-[#65A30D]'
            }`}
          >
            Success ({successCount})
          </button>
          <button
            type="button"
            id="btn-log-status-failed"
            onClick={() => setStatusFilter('failed')}
            className={`px-2.5 py-1.5 rounded-md transition-colors cursor-pointer tabular-nums ${
              statusFilter === 'failed'
                ? 'bg-rose-600 text-white shadow-2xs'
                : 'text-slate-500 dark:text-slate-400 hover:text-rose-600'
            }`}
          >
            Failed ({failureCount})
          </button>
        </div>
      </div>

      {/* Category Filter + Individual 'Enable Notification' Toggles */}
      <div className="border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden bg-white dark:bg-[#0B1E33]">
        <div className="px-3 sm:px-4 py-2.5 border-b border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-[#071626]/70 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="inline-flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400 font-semibold">
              <Filter className="w-3.5 h-3.5" />
              <span>Filter &amp; Alert Preferences:</span>
            </span>
            <button
              type="button"
              id="btn-log-category-all"
              onClick={() => setCategoryFilter('all')}
              className={`min-h-[32px] px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-colors cursor-pointer whitespace-nowrap ${
                categoryFilter === 'all'
                  ? 'bg-[#0F4C81] text-white border-[#0F4C81] shadow-2xs'
                  : 'bg-white dark:bg-[#0A1F36] text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-slate-300'
              }`}
            >
              All Events ({logs.length})
            </button>
          </div>

          <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 tabular-nums">
            {enabledAlertsCount} of {categoryConfigs.length} category notifications active
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:gap-px bg-slate-100 dark:bg-slate-800">
          {categoryConfigs.map((cat) => {
            const Icon = cat.icon;
            const isSelected = categoryFilter === cat.id;
            const isNotifEnabled = activeNotifPrefs[cat.id];
            const categoryCount = logs.filter(
              (l) => (l.category || 'login') === cat.id
            ).length;

            return (
              <div
                key={cat.id}
                className={`p-3 sm:px-3.5 sm:py-3 flex items-center justify-between gap-3 transition-colors ${
                  isSelected
                    ? 'bg-[#0F4C81]/[0.05] dark:bg-[#0F4C81]/20'
                    : 'bg-white dark:bg-[#0B1E33]'
                }`}
              >
                {/* Category Filter Button */}
                <button
                  type="button"
                  id={`btn-log-category-${cat.id}`}
                  onClick={() =>
                    setCategoryFilter((prev) => (prev === cat.id ? 'all' : cat.id))
                  }
                  aria-pressed={isSelected}
                  className="flex items-start gap-2.5 min-w-0 flex-1 text-left cursor-pointer group focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C81] rounded-lg py-0.5"
                >
                  <div
                    className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5 transition-colors ${
                      isSelected
                        ? 'bg-[#0F4C81] text-[#84CC16]'
                        : 'bg-slate-100 dark:bg-slate-800 text-[#0F4C81] dark:text-[#9AE61C] group-hover:bg-[#0F4C81]/10'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </div>

                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span
                        className={`text-xs font-extrabold truncate ${
                          isSelected
                            ? 'text-[#0F4C81] dark:text-[#9AE61C]'
                            : 'text-[#072644] dark:text-white group-hover:text-[#0F4C81] dark:group-hover:text-[#9AE61C]'
                        }`}
                      >
                        {cat.label}
                      </span>
                      <span className="text-[11px] font-medium text-slate-400 dark:text-slate-500 tabular-nums">
                        · {categoryCount}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug mt-0.5">
                      {cat.notifyPrompt}
                    </p>
                  </div>
                </button>

                {/* Individual Enable Notification Toggle */}
                <div className="flex items-center gap-2 shrink-0">
                  <span
                    className={`hidden sm:inline-flex items-center gap-1 text-[10px] font-bold tabular-nums ${
                      isNotifEnabled
                        ? 'text-[#65A30D] dark:text-[#84CC16]'
                        : 'text-slate-400 dark:text-slate-500'
                    }`}
                  >
                    {isNotifEnabled ? (
                      <Bell className="w-3 h-3" />
                    ) : (
                      <BellOff className="w-3 h-3" />
                    )}
                    <span>{isNotifEnabled ? 'Notify On' : 'Muted'}</span>
                  </span>

                  <button
                    type="button"
                    role="switch"
                    id={`toggle-log-notify-${cat.id}`}
                    aria-checked={isNotifEnabled}
                    aria-label={`${cat.notifyPrompt} (${isNotifEnabled ? 'Enabled' : 'Disabled'})`}
                    title={`Enable Notification: ${cat.notifyPrompt}`}
                    onClick={() => handleToggleCategoryAlert(cat.id, cat.notifyPrompt)}
                    className="min-h-[44px] min-w-[44px] flex items-center justify-end cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C81] rounded-lg"
                  >
                    <span
                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-200 ${
                        isNotifEnabled
                          ? 'bg-[#0F4C81] dark:bg-[#84CC16]'
                          : 'bg-slate-200 dark:bg-slate-700'
                      }`}
                    >
                      <span
                        className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-xs transition-transform duration-200 ${
                          isNotifEnabled ? 'translate-x-5.5' : 'translate-x-0.5'
                        }`}
                      />
                    </span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Chronological Activity Log List / Table */}
      <div className="border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden bg-white dark:bg-[#071626]/70">
        {filteredLogs.length === 0 ? (
          <div className="p-4 sm:p-6 text-center text-xs text-slate-500 dark:text-slate-400 space-y-2">
            <p className="font-semibold text-slate-700 dark:text-slate-300">
              No security events match the selected filters.
            </p>
            <button
              type="button"
              onClick={() => {
                setCategoryFilter('all');
                setStatusFilter('all');
              }}
              className="px-3 py-1 rounded-lg bg-[#0F4C81]/10 text-[#0F4C81] dark:text-[#9AE61C] font-bold hover:underline cursor-pointer"
            >
              Reset Activity Filters
            </button>
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {filteredLogs.map((log) => {
              const meta = getCategoryMeta(log.category);
              const isSuccess = log.status === 'success';
              const isFailed = log.status === 'failed' || log.status === 'alert';

              return (
                <div
                  key={log.id}
                  id={`security-log-row-${log.id}`}
                  className={`p-3 sm:px-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-3 text-xs transition-colors ${
                    isFailed
                      ? 'bg-rose-50/40 dark:bg-rose-950/15 hover:bg-rose-50/70 dark:hover:bg-rose-950/25'
                      : 'hover:bg-slate-50/80 dark:hover:bg-slate-800/40'
                  }`}
                >
                  {/* Left: Status Icon + Event & Metadata */}
                  <div className="flex items-start gap-2.5 sm:gap-3 min-w-0">
                    <div
                      className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${
                        isSuccess
                          ? 'bg-[#84CC16]/20 text-[#65A30D] dark:text-[#84CC16]'
                          : isFailed
                          ? 'bg-rose-100 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400'
                          : 'bg-amber-100 dark:bg-amber-900/50 text-amber-700 dark:text-amber-300'
                      }`}
                    >
                      {isSuccess ? (
                        <CheckCircle2 className="w-4 h-4" />
                      ) : isFailed ? (
                        <XCircle className="w-4 h-4" />
                      ) : (
                        <AlertTriangle className="w-4 h-4" />
                      )}
                    </div>

                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-bold text-[#072644] dark:text-white">
                          {log.event}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-bold border ${meta.badgeClass}`}
                        >
                          {meta.icon}
                          <span>{meta.label}</span>
                        </span>
                      </div>

                      {log.details && (
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
                          {log.details}
                        </p>
                      )}

                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-500 dark:text-slate-400">
                        <span className="inline-flex items-center gap-1">
                          <Laptop className="w-3 h-3 shrink-0" />
                          {log.device}
                        </span>
                        {log.ipAddress && (
                          <span className="font-mono text-[10px] px-1.5 py-0.2 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 tabular-nums">
                            {log.ipAddress}
                          </span>
                        )}
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="w-3 h-3 shrink-0" />
                          {log.location}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Right: Timestamp & Success/Failure Status */}
                  <div className="flex sm:flex-col items-center sm:items-end justify-between gap-1.5 shrink-0 pl-10 sm:pl-0">
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-extrabold text-[10px] uppercase tracking-wider ${
                        isSuccess
                          ? 'bg-[#84CC16]/20 text-[#65A30D] dark:text-[#84CC16] border border-[#84CC16]/30'
                          : isFailed
                          ? 'bg-rose-100 dark:bg-rose-950/70 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800/70'
                          : 'bg-amber-100 dark:bg-amber-900/40 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800/60'
                      }`}
                    >
                      {isSuccess ? 'Success' : isFailed ? 'Failed' : 'Challenged'}
                    </span>

                    <span className="inline-flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400 font-medium tabular-nums">
                      <Clock className="w-3 h-3 shrink-0" />
                      {log.timestamp}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
