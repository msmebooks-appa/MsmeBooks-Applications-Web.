import React, { useState, useEffect } from 'react';
import { useMsmeBooks } from '../context/MsmeBooksContext';
import { SpecialEventConfig } from '../types';
import { SpecialEventFlashTimer } from './SpecialEventFlashTimer';
import { Clock, Sparkles, AlertCircle, ArrowRight } from 'lucide-react';

interface CountdownBannerProps {
  specialEventOverride?: SpecialEventConfig;
  specialEventSlot?: React.ReactNode;
}

export const CountdownBanner: React.FC<CountdownBannerProps> = ({
  specialEventOverride,
  specialEventSlot,
}) => {
  const { countdown, setIsQuoteModalOpen } = useMsmeBooks();

  const [timeLeft, setTimeLeft] = useState<{
    days: number;
    hours: number;
    minutes: number;
    seconds: number;
    isExpired: boolean;
  }>({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
    isExpired: false
  });

  useEffect(() => {
    if (!countdown.enabled) return;

    const targetDate = new Date(countdown.endDate).getTime();

    const updateTimer = () => {
      const now = new Date().getTime();
      const difference = targetDate - now;

      if (difference <= 0) {
        setTimeLeft({
          days: 0,
          hours: 0,
          minutes: 0,
          seconds: 0,
          isExpired: true
        });
        return;
      }

      const days = Math.floor(difference / (1000 * 60 * 60 * 24));
      const hours = Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((difference % (1000 * 60)) / 1000);

      setTimeLeft({
        days,
        hours,
        minutes,
        seconds,
        isExpired: false
      });
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, [countdown]);

  const activeSpecialEvent = specialEventOverride ?? countdown.specialEvent;
  const injectedSpecialEventNode =
    specialEventSlot ??
    (activeSpecialEvent?.enabled ? (
      <SpecialEventFlashTimer event={activeSpecialEvent} />
    ) : null);

  if (!countdown.enabled && !injectedSpecialEventNode) {
    return null;
  }

  if (countdown.enabled && (timeLeft.isExpired || countdown.isExpired)) {
    return (
      <div className="bg-slate-900 text-slate-100 py-2.5 px-4 text-center text-xs font-medium border-b border-slate-800 space-y-2">
        <div className="max-w-7xl mx-auto flex items-center justify-center gap-3">
          <AlertCircle className="w-4 h-4 text-lime-400 shrink-0" />
          <span>Offer Expired — Contact Sales for Current Bulk Pricing</span>
          <button
            onClick={() => setIsQuoteModalOpen(true)}
            className="underline font-semibold hover:text-lime-300 ml-1 inline-flex items-center gap-1 cursor-pointer"
          >
            <span>Contact Sales</span>
            <ArrowRight className="w-3 h-3" />
          </button>
        </div>
        {injectedSpecialEventNode && (
          <div className="max-w-7xl mx-auto">{injectedSpecialEventNode}</div>
        )}
      </div>
    );
  }

  return (
    <div className="bg-gradient-to-r from-blue-900 via-blue-900 to-blue-950 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 text-white py-3 px-4 border-b border-blue-800 dark:border-slate-850 shadow-inner">
      <div className="max-w-7xl mx-auto space-y-2.5">
        {countdown.enabled && (
          <div className="grid grid-cols-1 md:grid-cols-3 items-center gap-3 text-center md:text-left">
            {/* Left: Banner Info */}
            <div className="flex items-center gap-2.5 justify-center md:justify-start">
              <span className="p-1.5 rounded-lg bg-blue-800/80 dark:bg-slate-800 text-lime-400 shrink-0">
                <Clock className="w-4 h-4" />
              </span>
              <div>
                <div className="text-xs font-bold text-lime-300 uppercase tracking-wider flex items-center gap-1.5 justify-center md:justify-start">
                  <Sparkles className="w-3 h-3" />
                  <span>{countdown.title}</span>
                </div>
                <p className="text-xs text-blue-100 dark:text-slate-300 font-normal">
                  {countdown.promoMessage}
                </p>
              </div>
            </div>

            {/* Middle: Centered Digits Display (Exactly where user highlighted) */}
            <div className="flex items-center justify-center">
              <div className="flex items-center gap-1.5">
                <div className="bg-slate-900/90 dark:bg-slate-950 border border-blue-700/50 dark:border-slate-750 rounded-lg px-2.5 py-1 text-center min-w-12 shadow-xs">
                  <span className="text-base font-extrabold text-lime-400 font-mono">
                    {String(timeLeft.days).padStart(2, '0')}
                  </span>
                  <span className="block text-[9px] uppercase tracking-wider text-slate-400">Days</span>
                </div>
                <span className="text-lime-400 font-bold">:</span>
                <div className="bg-slate-900/90 dark:bg-slate-950 border border-blue-700/50 dark:border-slate-750 rounded-lg px-2.5 py-1 text-center min-w-12 shadow-xs">
                  <span className="text-base font-extrabold text-lime-400 font-mono">
                    {String(timeLeft.hours).padStart(2, '0')}
                  </span>
                  <span className="block text-[9px] uppercase tracking-wider text-slate-400">Hours</span>
                </div>
                <span className="text-lime-400 font-bold">:</span>
                <div className="bg-slate-900/90 dark:bg-slate-950 border border-blue-700/50 dark:border-slate-750 rounded-lg px-2.5 py-1 text-center min-w-12 shadow-xs">
                  <span className="text-base font-extrabold text-lime-400 font-mono">
                    {String(timeLeft.minutes).padStart(2, '0')}
                  </span>
                  <span className="block text-[9px] uppercase tracking-wider text-slate-400">Mins</span>
                </div>
                <span className="text-lime-400 font-bold">:</span>
                <div className="bg-slate-900/90 dark:bg-slate-950 border border-blue-700/50 dark:border-slate-750 rounded-lg px-2.5 py-1 text-center min-w-12 shadow-xs">
                  <span className="text-base font-extrabold text-lime-400 font-mono">
                    {String(timeLeft.seconds).padStart(2, '0')}
                  </span>
                  <span className="block text-[9px] uppercase tracking-wider text-slate-400">Secs</span>
                </div>
              </div>
            </div>

            {/* Right: Quick Action / Lock In Rate Button */}
            <div className="flex items-center justify-center md:justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  const el = document.getElementById('package-builder');
                  if (el) el.scrollIntoView({ behavior: 'smooth' });
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-lime-400 hover:bg-lime-300 text-slate-950 font-bold text-xs transition-colors shadow-xs cursor-pointer"
              >
                <span>Lock In Rate</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* Injected Special Event Flash-Sale Timer */}
        {injectedSpecialEventNode}
      </div>
    </div>
  );
};
