import React, { useEffect, useState } from 'react';
import { ArrowRight, CalendarClock, Sparkles } from 'lucide-react';

/**
 * Site-wide Year-End promotion strip.
 * Shown on every page (it cannot be dismissed) until the end of 31 January 2027
 * (West Africa Time), then it disappears on its own.
 * The message scrolls continuously; hovering or focusing it pauses the scroll.
 */
const PROMO_END = new Date('2027-01-31T23:59:59+01:00').getTime();


export const YearEndPromoBar: React.FC<{ onNavigate: (to: string) => void; routeId: string | null }> = ({
  onNavigate,
  routeId,
}) => {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    // Re-check once a minute so the strip disappears when the offer ends.
    const id = window.setInterval(() => setNow(Date.now()), 60_000);
    return () => window.clearInterval(id);
  }, []);

  if (now > PROMO_END) return null;

  const onYearEndPage = routeId === 'year-end-service';

  // One copy of the scrolling message (repeated below for a seamless loop).
  const message = (copy: number) => (
    <span className="msme-ye-group" aria-hidden={copy > 0 ? 'true' : undefined}>
      {/* On phones the fixed label is hidden and the tag scrolls with the message instead */}
      <span className="msme-ye-tag msme-ye-tag-inline">Year-End Promo</span>
      <span className="msme-ye-text">Close your books, file your taxes and save on MsmeBooks plans.</span>
      <Sparkles className="msme-ye-sep" aria-hidden="true" />
      <span className="msme-ye-ends">Offer ends 31 Jan 2027</span>
      <Sparkles className="msme-ye-sep" aria-hidden="true" />
    </span>
  );

  return (
    <div id="msme-yearend-promo" role="region" aria-label="Year-end promotion">
      <span className="msme-ye-label">
        <CalendarClock className="msme-ye-ico" aria-hidden="true" />
        <span className="msme-ye-tag">Year-End Promo</span>
      </span>

      <div className="msme-ye-marquee" tabIndex={0} aria-label="Year-end promo, offer ends 31 January 2027">
        {/* 8 identical copies: the track scrolls by half its width, so the loop is seamless
            and still fills very wide screens. */}
        <div className="msme-ye-track">
          {Array.from({ length: 8 }, (_, i) => (
            <React.Fragment key={i}>{message(i)}</React.Fragment>
          ))}
        </div>
      </div>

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
  );
};
