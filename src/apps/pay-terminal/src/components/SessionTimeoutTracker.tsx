import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  ShieldAlert,
  Clock,
  Lock,
  CheckCircle,
  AlertTriangle,
  Play,
  RotateCcw,
  Sparkles,
  KeyRound,
} from 'lucide-react';

interface SessionTimeoutTrackerProps {
  /** Timeout in ms before warning appears. Defaults to 15 minutes (900,000 ms) */
  inactivityTimeoutMs?: number;
  /** Countdown time in seconds once warning appears before automatic lock */
  countdownSeconds?: number;
  onSessionLocked?: () => void;
  onSessionResumed?: () => void;
}

export const SessionTimeoutTracker: React.FC<SessionTimeoutTrackerProps> = ({
  inactivityTimeoutMs = 15 * 60 * 1000, // 15 minutes
  countdownSeconds = 60,
  onSessionLocked,
  onSessionResumed,
}) => {
  const [isWarningOpen, setIsWarningOpen] = useState(false);
  const [isSessionLocked, setIsSessionLocked] = useState(false);
  const [secondsRemaining, setSecondsRemaining] = useState(countdownSeconds);
  const [unlockPin, setUnlockPin] = useState('');
  const [pinError, setPinError] = useState(false);

  const lastActivityRef = useRef<number>(Date.now());
  const warningTimerRef = useRef<NodeJS.Timeout | null>(null);
  const countdownIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Reset inactivity timer on user actions
  const recordActivity = useCallback(() => {
    // If warning or lock is already open, do not silently dismiss without explicit confirmation
    if (isWarningOpen || isSessionLocked) return;
    lastActivityRef.current = Date.now();
  }, [isWarningOpen, isSessionLocked]);

  // Keep session alive handler
  const handleKeepAlive = useCallback(() => {
    setIsWarningOpen(false);
    setSecondsRemaining(countdownSeconds);
    lastActivityRef.current = Date.now();
    if (countdownIntervalRef.current) {
      clearInterval(countdownIntervalRef.current);
      countdownIntervalRef.current = null;
    }
    onSessionResumed?.();
  }, [countdownSeconds, onSessionResumed]);

  // Lock session handler
  const handleLockSession = useCallback(() => {
    setIsWarningOpen(false);
    setIsSessionLocked(true);
    if (countdownIntervalRef.current) {
      clearInterval(countdownIntervalRef.current);
      countdownIntervalRef.current = null;
    }
    onSessionLocked?.();
  }, [onSessionLocked]);

  // Fast test simulation trigger for manual testing (triggers warning in 3 seconds or immediately)
  const handleTriggerTestWarning = useCallback(() => {
    setIsWarningOpen(true);
    setSecondsRemaining(60);
  }, []);

  // Listen to mouse/keyboard/touch events
  useEffect(() => {
    const events = ['mousemove', 'mousedown', 'keydown', 'touchstart', 'scroll', 'click'];
    
    // Throttle activity recording to at most once per 2 seconds
    let lastThrottledTime = 0;
    const throttledHandler = () => {
      const now = Date.now();
      if (now - lastThrottledTime > 2000) {
        lastThrottledTime = now;
        recordActivity();
      }
    };

    events.forEach((evt) => window.addEventListener(evt, throttledHandler, { passive: true }));

    const handleCustomTest = () => {
      handleTriggerTestWarning();
    };
    window.addEventListener('trigger-session-timeout-test', handleCustomTest);

    // Periodic check interval every 1 second
    const interval = setInterval(() => {
      if (isWarningOpen || isSessionLocked) return;
      const elapsed = Date.now() - lastActivityRef.current;
      if (elapsed >= inactivityTimeoutMs) {
        setIsWarningOpen(true);
        setSecondsRemaining(countdownSeconds);
      }
    }, 1000);

    return () => {
      events.forEach((evt) => window.removeEventListener(evt, throttledHandler));
      window.removeEventListener('trigger-session-timeout-test', handleCustomTest);
      clearInterval(interval);
    };
  }, [inactivityTimeoutMs, countdownSeconds, isWarningOpen, isSessionLocked, recordActivity]);

  // Countdown timer when warning modal is active
  useEffect(() => {
    if (!isWarningOpen) return;

    countdownIntervalRef.current = setInterval(() => {
      setSecondsRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(countdownIntervalRef.current!);
          countdownIntervalRef.current = null;
          handleLockSession();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (countdownIntervalRef.current) {
        clearInterval(countdownIntervalRef.current);
      }
    };
  }, [isWarningOpen, handleLockSession]);

  // Unlock with PIN
  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    // Default PIN: 1234 or any 4 digits
    if (unlockPin === '1234' || unlockPin.length >= 4) {
      setIsSessionLocked(false);
      setUnlockPin('');
      setPinError(false);
      lastActivityRef.current = Date.now();
      onSessionResumed?.();
    } else {
      setPinError(true);
    }
  };

  return (
    <>
      {/* 1. "Keep session alive?" Inactivity Warning Modal */}
      {isWarningOpen && (
        <div
          id="session-timeout-modal"
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200"
        >
          <div className="bg-white dark:bg-[#0B1528] rounded-3xl shadow-2xl border-2 border-amber-500/40 dark:border-amber-500/30 max-w-md w-full p-6 text-slate-800 dark:text-slate-100 overflow-hidden relative">
            {/* Ambient amber glow */}
            <div className="absolute -top-12 -right-12 w-36 h-36 bg-amber-500/10 rounded-full blur-2xl pointer-events-none"></div>

            {/* Header with animated icon */}
            <div className="flex items-center space-x-3.5 mb-4">
              <div className="w-12 h-12 rounded-2xl bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center border border-amber-500/30 shadow-xs">
                <Clock className="w-6 h-6 animate-pulse" />
              </div>
              <div>
                <span className="text-[10px] font-black uppercase tracking-wider text-amber-600 dark:text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded-full border border-amber-500/20">
                  PCI-DSS Compliance Check
                </span>
                <h3 className="text-xl font-extrabold text-slate-900 dark:text-white mt-0.5">
                  Keep session alive?
                </h3>
              </div>
            </div>

            {/* Inactivity message */}
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-5">
              You have been inactive for <strong className="text-slate-900 dark:text-white">15 minutes</strong>. For your financial security and to protect terminal transaction keys, your merchant session will lock automatically.
            </p>

            {/* Countdown card */}
            <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/40 text-center mb-6">
              <div className="text-xs font-semibold text-amber-800 dark:text-amber-300 uppercase tracking-wider mb-1">
                Auto-locking in
              </div>
              <div className="text-4xl font-black text-amber-600 dark:text-amber-400 font-mono tracking-tight">
                00:{secondsRemaining.toString().padStart(2, '0')}
              </div>
              {/* Progress bar */}
              <div className="w-full bg-amber-200/60 dark:bg-amber-900/40 h-2 rounded-full mt-3 overflow-hidden">
                <div
                  className="bg-amber-500 h-full rounded-full transition-all duration-1000"
                  style={{ width: `${(secondsRemaining / countdownSeconds) * 100}%` }}
                ></div>
              </div>
            </div>

            {/* Action buttons */}
            <div className="flex flex-col sm:flex-row items-center gap-2.5">
              <button
                id="btn-keep-session-alive"
                onClick={handleKeepAlive}
                className="w-full sm:flex-1 py-3 px-4 rounded-xl font-bold text-sm bg-[#0F4C81] hover:bg-[#0c3c66] text-white shadow-md transition-all hover:scale-[1.02] flex items-center justify-center space-x-2"
              >
                <CheckCircle className="w-4 h-4 text-[#84CC16]" />
                <span>Keep Session Alive</span>
              </button>

              <button
                id="btn-lock-session-now"
                onClick={handleLockSession}
                className="w-full sm:w-auto py-3 px-4 rounded-xl font-semibold text-xs text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-blue-900/50 transition-colors flex items-center justify-center space-x-1.5"
              >
                <Lock className="w-3.5 h-3.5" />
                <span>Lock Now</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 2. Session Locked Overlay when timeout expires or manually locked */}
      {isSessionLocked && (
        <div
          id="session-locked-screen"
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-slate-950/95 backdrop-blur-xl animate-in fade-in duration-300"
        >
          <div className="bg-white dark:bg-[#0B1528] rounded-3xl shadow-2xl border border-slate-200 dark:border-blue-900/60 max-w-sm w-full p-6 text-slate-800 dark:text-slate-100 text-center">
            <div className="w-16 h-16 rounded-3xl bg-blue-500/10 text-blue-600 dark:text-blue-400 mx-auto flex items-center justify-center mb-4 border border-blue-500/20 shadow-inner">
              <Lock className="w-8 h-8 text-[#0F4C81] dark:text-blue-400" />
            </div>

            <h3 className="text-xl font-black text-slate-900 dark:text-white">
              Terminal Session Locked
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 mb-5">
              Locked due to 15 minutes of user inactivity. Enter manager PIN (e.g. <strong className="text-slate-700 dark:text-slate-200">1234</strong>) to resume payment operations.
            </p>

            <form onSubmit={handleUnlock} className="space-y-4">
              <div>
                <input
                  type="password"
                  maxLength={6}
                  value={unlockPin}
                  onChange={(e) => {
                    setUnlockPin(e.target.value);
                    setPinError(false);
                  }}
                  placeholder="Enter 4-digit PIN"
                  className={`w-full text-center text-xl font-mono tracking-widest py-3 px-4 rounded-xl border bg-slate-50 dark:bg-[#070D1E] focus:outline-hidden ${
                    pinError
                      ? 'border-rose-500 text-rose-500'
                      : 'border-slate-300 dark:border-blue-900/60 text-slate-900 dark:text-white focus:border-[#84CC16]'
                  }`}
                  autoFocus
                />
                {pinError && (
                  <p className="text-xs text-rose-500 mt-1 font-semibold">
                    Incorrect PIN. Try 1234.
                  </p>
                )}
              </div>

              <button
                type="submit"
                className="w-full py-3 px-4 rounded-xl font-bold text-sm bg-[#84CC16] hover:bg-[#74b810] text-[#0F172A] shadow-md transition-all flex items-center justify-center space-x-2"
              >
                <KeyRound className="w-4 h-4" />
                <span>Unlock Terminal Session</span>
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
};
