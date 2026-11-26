import React, { useState, useEffect, useRef } from 'react';
import {
  Bell,
  CalendarClock,
  Sparkles,
  X,
  CheckCheck,
  ArrowUpRight,
  BellOff,
} from 'lucide-react';

export interface ComplianceNotification {
  id: string;
  type: 'deadline' | 'feature';
  regionFlag: string;
  authority: string;
  title: string;
  message: string;
  dueLabel: string;
  targetHref: string;
}

export const COMPLIANCE_ALERTS: ComplianceNotification[] = [
  {
    id: 'ng-vat-wht-21',
    type: 'deadline',
    regionFlag: '🇳🇬',
    authority: 'FIRS TaxPro-Max',
    title: 'Nigeria Monthly VAT & WHT Cutoff',
    message:
      '7.5% VAT and WHT schedules are due by the 21st. Auto-export your TaxPro-Max pack to avoid ₦50,000 late filing penalties.',
    dueLabel: 'Due 21st monthly',
    targetHref: '#solution-tax',
  },
  {
    id: 'ke-etims-sync',
    type: 'feature',
    regionFlag: '🇰🇪',
    authority: 'KRA eTIMS Ready',
    title: 'New: Automated KRA eTIMS Invoice Check',
    message:
      'MsmeBooks now flags supplier bills missing a Control Unit (CU) QR code before payment so 100% of expenses stay CIT-deductible.',
    dueLabel: 'New Feature',
    targetHref: '#solution-tax',
  },
  {
    id: 'za-emp201-7',
    type: 'deadline',
    regionFlag: '🇿🇦',
    authority: 'SARS eFiling',
    title: 'South Africa EMP201 & VAT201 Reminder',
    message:
      'EMP201 (PAYE/UIF/SDL) closes on the 7th and VAT201 on the 25th. Review live payroll control accounts ahead of submission.',
    dueLabel: 'Due 7th & 25th',
    targetHref: '#solution-tax',
  },
  {
    id: 'ci-syscohada-revise',
    type: 'feature',
    regionFlag: '🇨🇮',
    authority: 'DGI • SYSCOHADA',
    title: 'New: OHADA SYSCOHADA Révisé Mapping',
    message:
      'Sync Wave and Orange Money settlements directly into SYSCOHADA-compliant journals and export annual États Financiers.',
    dueLabel: 'Regional Update',
    targetHref: '#regional-stories',
  },
  {
    id: 'gh-gra-levies',
    type: 'deadline',
    regionFlag: '🇬🇭',
    authority: 'GRA Portal',
    title: 'Ghana PAYE & Straight Levies Cutoff',
    message:
      'WHT & PAYE returns are due by the 15th; cascading 15% VAT + NHIL/GETFund/COVID schedules close at month-end.',
    dueLabel: 'Due 15th & Month-End',
    targetHref: '#solution-tax',
  },
  {
    id: 'rw-ebm-15',
    type: 'feature',
    regionFlag: '🇷🇼',
    authority: 'RRA EBM v2',
    title: 'Rwanda EBM v2 & 18% VAT Schedule Sync',
    message:
      'Keep quarterly prepayments and EBM v2 receipt logs audit-ready ahead of the 15th monthly RRA filing cutoff.',
    dueLabel: 'Due 15th monthly',
    targetHref: '#solution-tax',
  },
];

export function useComplianceNotifications() {
  const [unreadIds, setUnreadIds] = useState<string[]>(() =>
    COMPLIANCE_ALERTS.slice(0, 3).map((a) => a.id)
  );
  const [activeToast, setActiveToast] = useState<ComplianceNotification | null>(null);
  const [alertsPaused, setAlertsPaused] = useState(false);
  const indexRef = useRef(0);

  // Trigger non-intrusive periodic regulatory & compliance feature toasts
  useEffect(() => {
    if (alertsPaused) return;

    let hideTimer: ReturnType<typeof setTimeout> | undefined;

    const triggerNextToast = () => {
      const nextAlert =
        COMPLIANCE_ALERTS[indexRef.current % COMPLIANCE_ALERTS.length];
      indexRef.current += 1;

      setActiveToast(nextAlert);
      setUnreadIds((prev) =>
        prev.includes(nextAlert.id) ? prev : [nextAlert.id, ...prev]
      );

      if (hideTimer) clearTimeout(hideTimer);
      hideTimer = setTimeout(() => {
        setActiveToast(null);
      }, 6500);
    };

    // Subtle initial reminder after visitor settles on page
    const initialTimer = setTimeout(triggerNextToast, 6500);
    // Periodic non-intrusive rotation
    const intervalTimer = setInterval(triggerNextToast, 28000);

    return () => {
      clearTimeout(initialTimer);
      clearInterval(intervalTimer);
      if (hideTimer) clearTimeout(hideTimer);
    };
  }, [alertsPaused]);

  const dismissToast = () => setActiveToast(null);

  const markAsRead = (id: string) => {
    setUnreadIds((prev) => prev.filter((item) => item !== id));
  };

  const markAllRead = () => {
    setUnreadIds([]);
  };

  return {
    alerts: COMPLIANCE_ALERTS,
    unreadIds,
    unreadCount: unreadIds.length,
    activeToast,
    dismissToast,
    markAsRead,
    markAllRead,
    alertsPaused,
    setAlertsPaused,
  };
}

interface ComplianceNotificationBellProps {
  id?: string;
  alerts: ComplianceNotification[];
  unreadIds: string[];
  unreadCount: number;
  onMarkAsRead: (id: string) => void;
  onMarkAllRead: () => void;
  alertsPaused: boolean;
  onTogglePause: () => void;
  onOpenTaxAssistant?: () => void;
}

export const ComplianceNotificationBell: React.FC<
  ComplianceNotificationBellProps
> = ({
  id = 'navbar-notification-bell',
  alerts,
  unreadIds,
  unreadCount,
  onMarkAsRead,
  onMarkAllRead,
  alertsPaused,
  onTogglePause,
  onOpenTaxAssistant,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  return (
    <div ref={containerRef} className="relative">
      <button
        id={id}
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label={`Compliance notifications${unreadCount > 0 ? ` (${unreadCount} unread)` : ''}`}
        title="Regional deadlines & compliance updates"
        className="relative p-1.5 sm:p-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/70 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition-colors focus:outline-none focus:ring-2 focus:ring-[#84cc16]/60"
      >
        <Bell className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
        {unreadCount > 0 && (
          <span
            aria-hidden="true"
            className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-[#84cc16] text-[#0b1528] text-[9px] font-extrabold flex items-center justify-center ring-2 ring-white dark:ring-[#070e1a]"
          >
            {unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div
          role="dialog"
          aria-label="Regulatory Deadlines and Compliance Updates"
          className="absolute right-0 mt-2.5 w-[310px] sm:w-[360px] rounded-2xl bg-white dark:bg-[#0d1728] border border-slate-200 dark:border-slate-800 shadow-2xl dark:shadow-black/60 z-50 overflow-hidden"
        >
          {/* Header */}
          <div className="px-4 py-3 bg-slate-50 dark:bg-[#081020] border-b border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
            <div>
              <div className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                <span>Regulatory & Compliance Feed</span>
                {unreadCount > 0 && (
                  <span className="text-[10px] font-bold text-[#0f2b5c] dark:text-[#84cc16]">
                    ({unreadCount} new)
                  </span>
                )}
              </div>
              <div className="text-[10px] text-slate-500 dark:text-slate-400">
                African filing cutoffs & new regional tools
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={onMarkAllRead}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] font-bold text-[#0f2b5c] dark:text-[#84cc16] hover:bg-slate-200/70 dark:hover:bg-slate-800 transition-colors"
                  title="Mark all notifications as read"
                >
                  <CheckCheck className="w-3 h-3" />
                  <span>Read all</span>
                </button>
              )}
              <button
                type="button"
                onClick={onTogglePause}
                className={`p-1.5 rounded-lg text-[10px] font-semibold transition-colors ${
                  alertsPaused
                    ? 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300'
                    : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
                }`}
                title={
                  alertsPaused
                    ? 'Resume periodic toast reminders'
                    : 'Mute periodic toast reminders'
                }
              >
                <BellOff className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Alerts List */}
          <div className="max-h-80 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/80">
            {alerts.map((alert) => {
              const isUnread = unreadIds.includes(alert.id);
              return (
                <a
                  key={alert.id}
                  href={alert.targetHref}
                  onClick={() => {
                    onMarkAsRead(alert.id);
                    setIsOpen(false);
                  }}
                  className={`block px-4 py-3 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors ${
                    isUnread ? 'bg-blue-50/40 dark:bg-blue-950/20' : ''
                  }`}
                >
                  <div className="flex items-start gap-2.5">
                    <div
                      className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${
                        alert.type === 'deadline'
                          ? 'bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400'
                          : 'bg-[#84cc16]/15 text-[#4d7c0f] dark:text-[#84cc16]'
                      }`}
                    >
                      {alert.type === 'deadline' ? (
                        <CalendarClock className="w-3.5 h-3.5" />
                      ) : (
                        <Sparkles className="w-3.5 h-3.5" />
                      )}
                    </div>

                    <div className="flex-1 min-w-0 space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] font-bold text-[#0f2b5c] dark:text-[#84cc16] truncate">
                          {alert.regionFlag} {alert.authority}
                        </span>
                        <span className="text-[9px] font-semibold text-slate-400 shrink-0 tabular-nums">
                          {alert.dueLabel}
                        </span>
                      </div>

                      <div className="text-xs font-bold text-slate-900 dark:text-white leading-snug flex items-center gap-1.5">
                        {isUnread && (
                          <span className="w-1.5 h-1.5 rounded-full bg-[#84cc16] shrink-0" />
                        )}
                        <span className="truncate">{alert.title}</span>
                      </div>

                      <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-2">
                        {alert.message}
                      </p>
                    </div>
                  </div>
                </a>
              );
            })}
          </div>

          {/* Footer shortcut to Local Tax Law Assistant */}
          <div className="px-4 py-2.5 bg-slate-50 dark:bg-[#081020] border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
            <span className="text-[10px] text-slate-500 dark:text-slate-400">
              {alertsPaused ? 'Toast alerts muted' : 'Periodic reminders active'}
            </span>
            <button
              type="button"
              onClick={() => {
                setIsOpen(false);
                onOpenTaxAssistant?.();
              }}
              className="inline-flex items-center gap-1 text-[11px] font-bold text-[#0f2b5c] dark:text-[#84cc16] hover:underline"
            >
              <span>Ask Tax Assistant</span>
              <ArrowUpRight className="w-3 h-3" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

interface ComplianceToastProps {
  toast: ComplianceNotification | null;
  onDismiss: () => void;
  onAction?: (toast: ComplianceNotification) => void;
}

export const ComplianceToast: React.FC<ComplianceToastProps> = ({
  toast,
  onDismiss,
  onAction,
}) => {
  if (!toast) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed top-[74px] sm:top-[82px] right-3 sm:right-6 z-40 w-[calc(100vw-1.5rem)] max-w-sm rounded-2xl bg-white/95 dark:bg-[#0d1728]/95 backdrop-blur-md border border-slate-200/90 dark:border-slate-700/80 shadow-xl dark:shadow-black/50 p-3.5 transition-all duration-300 animate-in fade-in slide-in-from-top-2"
    >
      <div className="flex items-start gap-3">
        <div
          className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${
            toast.type === 'deadline'
              ? 'bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 border border-amber-200/70 dark:border-amber-800/60'
              : 'bg-[#84cc16]/20 text-[#4d7c0f] dark:text-[#84cc16] border border-[#84cc16]/40'
          }`}
        >
          {toast.type === 'deadline' ? (
            <CalendarClock className="w-4 h-4" />
          ) : (
            <Sparkles className="w-4 h-4" />
          )}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#0f2b5c] dark:text-[#84cc16]">
              {toast.regionFlag} {toast.authority} · {toast.dueLabel}
            </span>
            <button
              type="button"
              onClick={onDismiss}
              aria-label="Dismiss compliance notification"
              className="p-0.5 rounded-md text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="text-xs font-bold text-slate-900 dark:text-white mt-0.5 leading-snug">
            {toast.title}
          </div>

          <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-1 leading-relaxed line-clamp-2">
            {toast.message}
          </p>

          <div className="mt-2 flex items-center justify-between">
            <a
              href={toast.targetHref}
              onClick={() => {
                onAction?.(toast);
                onDismiss();
              }}
              className="inline-flex items-center gap-1 text-[11px] font-bold text-[#0f2b5c] dark:text-[#84cc16] hover:underline"
            >
              <span>Review compliance workflow</span>
              <ArrowUpRight className="w-3 h-3" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
