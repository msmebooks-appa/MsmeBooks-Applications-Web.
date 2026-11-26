import { useState, useEffect, useCallback, useRef } from 'react';

export interface UseInactivityTimeoutOptions {
  /** Whether tracking is currently active (e.g. only when user is signed in) */
  enabled: boolean;
  /** Inactivity threshold in minutes before warning modal triggers (default: 15) */
  timeoutMinutes?: number;
  /** Countdown duration in seconds once warning modal appears (default: 60) */
  warningDurationSeconds?: number;
  /** Callback invoked when countdown hits 0 */
  onTimeoutLogout: () => void;
}

export function useInactivityTimeout({
  enabled,
  timeoutMinutes = 15,
  warningDurationSeconds = 60,
  onTimeoutLogout,
}: UseInactivityTimeoutOptions) {
  const [isWarningOpen, setIsWarningOpen] = useState(false);
  const [remainingSeconds, setRemainingSeconds] = useState(warningDurationSeconds);

  const idleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const countdownIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const onTimeoutRef = useRef(onTimeoutLogout);
  onTimeoutRef.current = onTimeoutLogout;

  const clearTimers = useCallback(() => {
    if (idleTimerRef.current) {
      clearTimeout(idleTimerRef.current);
      idleTimerRef.current = null;
    }
    if (countdownIntervalRef.current) {
      clearInterval(countdownIntervalRef.current);
      countdownIntervalRef.current = null;
    }
  }, []);

  const startCountdown = useCallback(() => {
    clearTimers();
    setIsWarningOpen(true);
    setRemainingSeconds(warningDurationSeconds);

    countdownIntervalRef.current = setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev <= 1) {
          clearTimers();
          setIsWarningOpen(false);
          onTimeoutRef.current();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  }, [clearTimers, warningDurationSeconds]);

  const resetTimer = useCallback(() => {
    if (!enabled) {
      clearTimers();
      setIsWarningOpen(false);
      return;
    }
    clearTimers();
    setIsWarningOpen(false);
    setRemainingSeconds(warningDurationSeconds);

    const idleMs = Math.max(1, timeoutMinutes) * 60 * 1000;
    idleTimerRef.current = setTimeout(() => {
      startCountdown();
    }, idleMs);
  }, [enabled, timeoutMinutes, warningDurationSeconds, clearTimers, startCountdown]);

  const staySignedIn = useCallback(() => {
    resetTimer();
  }, [resetTimer]);

  const triggerIdleWarningNow = useCallback(() => {
    if (!enabled) return;
    startCountdown();
  }, [enabled, startCountdown]);

  useEffect(() => {
    if (!enabled) {
      clearTimers();
      setIsWarningOpen(false);
      return;
    }

    resetTimer();

    const activityEvents: Array<keyof WindowEventMap> = [
      'mousemove',
      'mousedown',
      'keydown',
      'touchstart',
      'scroll',
    ];

    const handleActivity = () => {
      // Only reset timer when warning modal is not already open
      if (!isWarningOpen) {
        resetTimer();
      }
    };

    activityEvents.forEach((evt) =>
      window.addEventListener(evt, handleActivity, { passive: true })
    );

    return () => {
      clearTimers();
      activityEvents.forEach((evt) => window.removeEventListener(evt, handleActivity));
    };
  }, [enabled, isWarningOpen, resetTimer, clearTimers]);

  return {
    isWarningOpen,
    remainingSeconds,
    staySignedIn,
    triggerIdleWarningNow,
    resetTimer,
  };
}
