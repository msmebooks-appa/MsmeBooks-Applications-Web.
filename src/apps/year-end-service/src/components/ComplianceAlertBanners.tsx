import React from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  BellRing,
  Bot,
  CheckCircle2,
  Clock,
  X,
} from 'lucide-react';
import {
  CriticalDeadlineAlert,
  useComplianceAlerts,
} from '../context/ComplianceAlertContext';
import { useTaxRegion } from '../context/TaxRegionContext';

function formatUrgencyCountdown(daysRemaining: number): string {
  if (daysRemaining <= 0) return 'Due today';
  if (daysRemaining === 1) return 'Due tomorrow (1d)';
  return `Due in ${daysRemaining} days`;
}

export const ComplianceAlertBanners: React.FC = () => {
  const { setSelectedTaxRegion, openAssistantWithTaxTopic } = useTaxRegion();
  const {
    complianceAlertingEnabled,
    activePushAlerts,
    previewAlert,
    dismissAlert,
    dismissPreviewAlert,
    updateObligationStatus,
    canEditCompliance,
  } = useComplianceAlerts();

  if (!complianceAlertingEnabled) {
    return null;
  }

  const combinedAlerts: CriticalDeadlineAlert[] = previewAlert
    ? [
        previewAlert,
        ...activePushAlerts.filter(
          (item) => item.deadline.id !== previewAlert.deadline.id
        ),
      ]
    : activePushAlerts;

  if (combinedAlerts.length === 0) {
    return null;
  }

  const visibleAlerts = combinedAlerts.slice(0, 2);
  const hiddenCount = Math.max(0, combinedAlerts.length - visibleAlerts.length);

  const handleJumpToDashboard = (regionCode: CriticalDeadlineAlert['regionProfile']['code']) => {
    setSelectedTaxRegion(regionCode);
    const target = document.getElementById('regulatory-compliance-dashboard');
    if (target) {
      const top = target.getBoundingClientRect().top + window.scrollY - 88;
      window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
    }
  };

  return (
    <aside
      aria-label="Real-time tax compliance push notifications"
      aria-live="polite"
      className="fixed top-[76px] sm:top-[84px] right-3 sm:right-6 z-40 w-[calc(100vw-1.5rem)] max-w-md flex flex-col gap-2.5 pointer-events-none"
    >
      {visibleAlerts.map((item, idx) => {
        const isImmediate = item.deadline.daysRemaining <= 2;
        return (
          <div
            key={item.alertKey}
            role="alert"
            className={`pointer-events-auto rounded-2xl bg-white/95 dark:bg-[#0b1424]/95 backdrop-blur-md border shadow-xl dark:shadow-black/55 p-4 transition-all duration-200 ${
              idx > 0 ? 'hidden sm:block' : ''
            } ${
              isImmediate
                ? 'border-red-300/90 dark:border-red-800/80'
                : 'border-amber-300/90 dark:border-amber-800/80'
            }`}
          >
            <div className="flex items-start gap-3">
              <div
                className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5 border ${
                  isImmediate
                    ? 'bg-red-50 dark:bg-red-950/50 text-red-700 dark:text-red-400 border-red-200/80 dark:border-red-800/60'
                    : 'bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-400 border-amber-200/80 dark:border-amber-800/60'
                }`}
              >
                {isImmediate ? (
                  <AlertTriangle className="w-4 h-4" />
                ) : (
                  <Clock className="w-4 h-4" />
                )}
              </div>

              <div className="flex-1 min-w-0">
                {/* Metadata row */}
                <div className="flex items-start justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                    <span aria-hidden="true">{item.regionProfile.flag}</span>
                    <span className="text-[#0866FF] dark:text-[#84cc16] font-bold">
                      {item.regionProfile.country} · {item.deadline.authority}
                    </span>
                    <span aria-hidden="true" className="text-slate-400">
                      ·
                    </span>
                    <span
                      className={`font-bold tabular-nums ${
                        isImmediate
                          ? 'text-red-700 dark:text-red-400'
                          : 'text-amber-700 dark:text-amber-400'
                      }`}
                    >
                      {formatUrgencyCountdown(item.deadline.daysRemaining)}
                    </span>
                    {item.isPreview && (
                      <>
                        <span aria-hidden="true" className="text-slate-400">
                          ·
                        </span>
                        <span className="text-slate-500 dark:text-slate-400">
                          Preview
                        </span>
                      </>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      item.isPreview
                        ? dismissPreviewAlert()
                        : dismissAlert(item.alertKey)
                    }
                    aria-label={`Dismiss ${item.deadline.title} notification`}
                    className="p-1 -mr-1 -mt-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shrink-0 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Title */}
                <div className="text-sm font-bold text-slate-900 dark:text-white mt-1 leading-snug">
                  {item.deadline.title}
                </div>

                {/* Statutory Date & Penalty Warning */}
                <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                  Cutoff: {item.deadline.formattedDate} · {item.deadline.portal}
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-1.5 leading-relaxed line-clamp-2">
                  Risk: {item.deadline.penaltyRisk}
                </p>

                {/* Actions */}
                <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      disabled={!item.isPreview && !canEditCompliance}
                      onClick={() => {
                        if (item.isPreview) {
                          dismissPreviewAlert();
                        } else {
                          updateObligationStatus(item.deadline.id, 'filed');
                        }
                      }}
                      title={
                        item.isPreview || canEditCompliance
                          ? 'Mark obligation as Filed / Compliant'
                          : 'View Only permission: Edit access required to mark filed'
                      }
                      className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 dark:text-[#84cc16] hover:underline whitespace-nowrap cursor-pointer disabled:opacity-45 disabled:no-underline disabled:cursor-not-allowed"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>
                        {item.isPreview
                          ? 'Dismiss Preview'
                          : canEditCompliance
                          ? 'Mark Filed'
                          : 'View Only'}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        openAssistantWithTaxTopic(
                          item.regionProfile.code,
                          item.deadline.assistantQuestion,
                          'ai'
                        )
                      }
                      className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-[#0866FF] dark:hover:text-white whitespace-nowrap cursor-pointer"
                    >
                      <Bot className="w-3.5 h-3.5" />
                      <span>Tax AI</span>
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      handleJumpToDashboard(item.regionProfile.code)
                    }
                    className="inline-flex items-center gap-1 text-xs font-bold text-[#0866FF] dark:text-[#38bdf8] hover:underline whitespace-nowrap cursor-pointer"
                  >
                    <span>Open Dashboard</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        );
      })}

      {hiddenCount > 0 && (
        <div className="pointer-events-auto rounded-xl bg-white/95 dark:bg-[#0b1424]/95 backdrop-blur-md border border-slate-200 dark:border-slate-700 shadow-lg px-3.5 py-2 flex items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 text-slate-700 dark:text-slate-200 font-semibold tabular-nums">
            <BellRing className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
            <span>
              +{hiddenCount} more critical{' '}
              {hiddenCount === 1 ? 'deadline' : 'deadlines'} within 7 days
            </span>
          </div>
          <button
            type="button"
            onClick={() =>
              handleJumpToDashboard(
                combinedAlerts[0].regionProfile.code
              )
            }
            className="font-bold text-[#0866FF] dark:text-[#84cc16] hover:underline whitespace-nowrap cursor-pointer"
          >
            Review all
          </button>
        </div>
      )}
    </aside>
  );
};
