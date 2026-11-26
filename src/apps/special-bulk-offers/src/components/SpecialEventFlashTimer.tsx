import React, { useEffect, useState } from 'react';
import { SpecialEventConfig, SpecialEventTheme } from '../types';
import {
  Zap,
  Gift,
  CalendarClock,
  Check,
  Copy,
  ArrowRight,
  Flame,
} from 'lucide-react';

export interface SpecialEventFlashTimerProps {
  event: SpecialEventConfig;
  onClaimOffer?: () => void;
  className?: string;
}

interface FlashRemaining {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isExpired: boolean;
}

function getThemeStyles(theme: SpecialEventTheme) {
  switch (theme) {
    case 'holiday':
      return {
        wrapper:
          'bg-gradient-to-r from-rose-950/95 via-amber-950/90 to-rose-950/95 border-amber-400/35 text-amber-50',
        badge:
          'bg-amber-400 text-slate-950 shadow-xs shadow-amber-400/20',
        highlightPill:
          'bg-rose-500/25 border-rose-300/40 text-amber-200',
        timerBox:
          'bg-slate-950/85 border-amber-400/35 text-amber-300',
        ctaBtn:
          'bg-amber-400 hover:bg-amber-300 text-slate-950',
        Icon: Gift,
      };
    case 'flash-surge':
      return {
        wrapper:
          'bg-gradient-to-r from-indigo-950/95 via-blue-950/95 to-indigo-950/95 border-cyan-400/35 text-cyan-50',
        badge:
          'bg-cyan-400 text-slate-950 shadow-xs shadow-cyan-400/20',
        highlightPill:
          'bg-indigo-500/25 border-cyan-300/40 text-cyan-200',
        timerBox:
          'bg-slate-950/85 border-cyan-400/35 text-cyan-300',
        ctaBtn:
          'bg-cyan-400 hover:bg-cyan-300 text-slate-950',
        Icon: Flame,
      };
    case 'fiscal-year-end':
    default:
      return {
        wrapper:
          'bg-gradient-to-r from-emerald-950/95 via-slate-950/95 to-emerald-950/95 border-lime-400/35 text-emerald-50',
        badge:
          'bg-lime-400 text-slate-950 shadow-xs shadow-lime-400/20',
        highlightPill:
          'bg-emerald-500/20 border-lime-400/40 text-lime-300',
        timerBox:
          'bg-slate-950/85 border-lime-400/35 text-lime-300',
        ctaBtn:
          'bg-lime-400 hover:bg-lime-300 text-slate-950',
        Icon: CalendarClock,
      };
  }
}

export const SpecialEventFlashTimer: React.FC<SpecialEventFlashTimerProps> = ({
  event,
  onClaimOffer,
  className = '',
}) => {
  const [copiedCode, setCopiedCode] = useState(false);
  const [remaining, setRemaining] = useState<FlashRemaining>({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
    isExpired: false,
  });

  useEffect(() => {
    if (!event.enabled) return;
    const targetMs = new Date(event.endDate).getTime();

    const tick = () => {
      const diff = targetMs - Date.now();
      if (!Number.isFinite(diff) || diff <= 0) {
        setRemaining({
          days: 0,
          hours: 0,
          minutes: 0,
          seconds: 0,
          isExpired: true,
        });
        return;
      }

      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);

      setRemaining({ days, hours, minutes, seconds, isExpired: false });
    };

    tick();
    const interval = window.setInterval(tick, 1000);
    return () => window.clearInterval(interval);
  }, [event.enabled, event.endDate]);

  if (!event.enabled || remaining.isExpired) {
    return null;
  }

  const styles = getThemeStyles(event.theme);
  const EventIcon = styles.Icon;

  const handleCopyCode = async () => {
    if (!event.promoCode) return;
    try {
      await navigator.clipboard.writeText(event.promoCode);
    } catch {
      // fallback silently if clipboard restricted
    }
    setCopiedCode(true);
    window.setTimeout(() => setCopiedCode(false), 2200);
  };

  const handleClaim = () => {
    if (onClaimOffer) {
      onClaimOffer();
      return;
    }
    const target = document.getElementById('package-builder');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div
      role="region"
      aria-label={event.badgeLabel}
      className={`rounded-xl border px-3 py-2 backdrop-blur-sm ${styles.wrapper} ${className}`}
    >
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2.5">
        {/* Event Label + Headline + Bonus Highlight */}
        <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2 min-w-0">
          <span
            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider shrink-0 ${styles.badge}`}
          >
            <EventIcon className="w-3 h-3 shrink-0" />
            <span>{event.badgeLabel}</span>
          </span>

          <span className="text-xs font-semibold text-white truncate max-w-md">
            {event.eventTitle}
          </span>

          <span
            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-[10.5px] font-extrabold shrink-0 ${styles.highlightPill}`}
          >
            <Zap className="w-3 h-3 shrink-0" />
            <span>{event.discountHighlight}</span>
          </span>

          {event.promoCode && (
            <button
              type="button"
              onClick={handleCopyCode}
              title={`Copy promo code ${event.promoCode}`}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-white/10 hover:bg-white/20 border border-white/20 text-[10.5px] font-mono font-bold text-white cursor-pointer transition-colors shrink-0"
            >
              <span>Code: {event.promoCode}</span>
              {copiedCode ? (
                <Check className="w-3 h-3 text-lime-300" />
              ) : (
                <Copy className="w-3 h-3 opacity-80" />
              )}
            </button>
          )}
        </div>

        {/* Live Flash-Sale Countdown + Claim Action */}
        <div className="flex flex-wrap items-center justify-center lg:justify-end gap-2 shrink-0">
          <div className="flex items-center gap-1 text-[11px] font-mono font-extrabold tabular-nums">
            <span className="inline-flex items-center gap-1 text-[10px] font-sans font-bold uppercase tracking-wider opacity-85 mr-1">
              <span className="w-1.5 h-1.5 rounded-full bg-rose-400 animate-ping" />
              <span>Ends in</span>
            </span>

            {remaining.days > 0 && (
              <>
                <span className={`px-1.5 py-0.5 rounded-md border ${styles.timerBox}`}>
                  {String(remaining.days).padStart(2, '0')}d
                </span>
                <span className="opacity-70">:</span>
              </>
            )}

            <span className={`px-1.5 py-0.5 rounded-md border ${styles.timerBox}`}>
              {String(remaining.hours).padStart(2, '0')}h
            </span>
            <span className="opacity-70">:</span>
            <span className={`px-1.5 py-0.5 rounded-md border ${styles.timerBox}`}>
              {String(remaining.minutes).padStart(2, '0')}m
            </span>
            <span className="opacity-70">:</span>
            <span className={`px-1.5 py-0.5 rounded-md border ${styles.timerBox}`}>
              {String(remaining.seconds).padStart(2, '0')}s
            </span>
          </div>

          <button
            type="button"
            onClick={handleClaim}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-extrabold shadow-xs transition-all cursor-pointer shrink-0 ${styles.ctaBtn}`}
          >
            <span>{event.ctaLabel || 'Claim Flash Rate'}</span>
            <ArrowRight className="w-3 h-3" />
          </button>
        </div>
      </div>
    </div>
  );
};
