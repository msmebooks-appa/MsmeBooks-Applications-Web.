import React from 'react';
import { Clock, ShieldAlert, LogOut, CheckCircle2 } from 'lucide-react';

interface IdleSessionWarningModalProps {
  isOpen: boolean;
  remainingSeconds: number;
  timeoutMinutes: number;
  onStaySignedIn: () => void;
  onLogoutNow: () => void;
}

export const IdleSessionWarningModal: React.FC<IdleSessionWarningModalProps> = ({
  isOpen,
  remainingSeconds,
  timeoutMinutes,
  onStaySignedIn,
  onLogoutNow,
}) => {
  if (!isOpen) return null;

  const progressPct = Math.max(0, Math.min(100, (remainingSeconds / 60) * 100));

  return (
    <div
      id="idle-session-warning-modal"
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="idle-warning-title"
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/65 backdrop-blur-xs animate-in fade-in duration-200"
    >
      <div className="w-full max-w-md bg-white dark:bg-[#0B1E33] border border-amber-300 dark:border-amber-800/70 rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
        {/* Top Countdown Progress Bar */}
        <div className="h-1.5 w-full bg-slate-100 dark:bg-slate-800">
          <div
            className="h-full bg-gradient-to-r from-amber-500 to-rose-500 transition-all duration-1000 ease-linear"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        <div className="p-6 text-center space-y-4">
          <div className="mx-auto w-14 h-14 rounded-2xl bg-amber-100 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center relative">
            <ShieldAlert className="w-7 h-7" />
            <span className="absolute -bottom-1 -right-1 px-1.5 py-0.5 rounded-full bg-rose-600 text-white text-[10px] font-black tabular-nums shadow-sm">
              {remainingSeconds}s
            </span>
          </div>

          <div className="space-y-1.5">
            <h3
              id="idle-warning-title"
              className="text-lg font-extrabold text-[#072644] dark:text-white"
            >
              Idle Session Warning
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              You have been inactive for <strong className="text-[#072644] dark:text-white">{timeoutMinutes} minutes</strong>. To protect your MsmeBooks financial records, your session will automatically lock and sign out in:
            </p>
          </div>

          {/* Live Countdown Clock */}
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60">
            <Clock className="w-4 h-4 text-amber-600 dark:text-amber-400 animate-pulse" />
            <span className="text-xl font-black font-mono text-[#072644] dark:text-white tabular-nums">
              00:{String(remainingSeconds).padStart(2, '0')}
            </span>
          </div>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
            <button
              type="button"
              id="btn-idle-stay-signed-in"
              onClick={onStaySignedIn}
              className="flex-1 py-2.5 px-4 rounded-xl bg-[#0F4C81] hover:bg-[#072644] text-white text-xs font-bold shadow-sm flex items-center justify-center gap-1.5 transition-all cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4 text-[#84CC16]" />
              <span>Stay Signed In</span>
            </button>

            <button
              type="button"
              id="btn-idle-logout-now"
              onClick={onLogoutNow}
              className="py-2.5 px-4 rounded-xl border border-rose-200 dark:border-rose-900/60 bg-rose-50/70 dark:bg-rose-950/30 hover:bg-rose-100 dark:hover:bg-rose-950/60 text-rose-700 dark:text-rose-300 text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Logout Now</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
