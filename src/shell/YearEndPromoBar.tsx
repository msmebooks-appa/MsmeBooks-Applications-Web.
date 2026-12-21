import React, { useEffect, useState } from 'react';
import { ArrowRight, CalendarClock, X } from 'lucide-react';

/**
 * Site-wide Year-End promotion strip.
 * Shown on every page until the end of 31 January 2027 (West Africa Time),
 * then it disappears on its own. Visitors can hide it for the current session.
 */
const PROMO_END = new Date('2027-01-31T23:59:59+01:00').getTime();
const DISMISS_KEY = 'msme-yearend-promo-dismissed';

function timeLeft(now: number) {
  const ms = Math.max(0, PROMO_END - now);
  const days = Math.floor(ms / 86_400_000);
  const hours = Math.floor((ms % 86_400_000) / 3_600_000);
  const minutes = Math.floor((ms % 3_600_000) / 60_000);
  return { ms, days, hours, minutes };
}

function readDismissed() {
  try {
    return sessionStorage.getItem(DISMISS_KEY) === '1';
  } catch {
    return false;
  }
}

export const YearEndPromoBar: React.FC<{ onNavigate: (to: string) => void; routeId: string | null }> = ({
  onNavigate,
  routeId,
}) => {
  const [now, setNow] = useState(() => Date.now());
  const [dismissed, setDismissed] = useState(readDismissed);

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 30_000);
    return () => window.clearInterval(id);
  }, []);

  const left = timeLeft(now);
  if (dismissed || left.ms <= 0) return null;

  const onYearEndPage = routeId === 'year-end-service';

  const dismiss = () => {
    setDismissed(true);
    try {
      sessionStorage.setItem(DISMISS_KEY, '1');
    } catch {
      /* private mode: hide for this page view only */
    }
  };

  return (
    <div id="msme-yearend-promo" role="region" aria-label="Year-end promotion">
      <div className="msme-ye-inner">
        <CalendarClock className="msme-ye-ico" aria-hidden="true" />
        <span className="msme-ye-tag">Year-End Promo</span>
        <span className="msme-ye-text">Close your books, file your taxes and save on MsmeBooks plans.</span>
        <span className="msme-ye-ends">Offer ends 31 Jan 2027</span>
        <span className="msme-ye-count" data-no-translate="true" aria-label={`${left.days} days ${left.hours} hours left`}>
          {left.days}d {String(left.hours).padStart(2, '0')}h {String(left.minutes).padStart(2, '0')}m
        </span>
        {!onYearEndPage && (
          <a
            href="/year-end-service"
            className="msme-ye-cta"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/year-end-service');
            }}
          >
            <span>Claim Offer</span>
            <ArrowRight className="msme-ye-cta-ico" aria-hidden="true" />
          </a>
        )}
      </div>
      <button type="button" className="msme-ye-close" aria-label="Dismiss promotion" onClick={dismiss}>
        <X className="msme-ye-close-ico" aria-hidden="true" />
      </button>
    </div>
  );
};
