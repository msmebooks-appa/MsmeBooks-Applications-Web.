import { useEffect, useRef, useState } from 'react';
import { ArrowUp } from 'lucide-react';

const SHOW_AFTER_PX = 400;

/**
 * Site-wide "back to top" arrow. Appears after the visitor scrolls down and
 * sits bottom-left so it never collides with the chat / support widgets that
 * pages place on the bottom-right.
 */
export function ScrollToTopButton({ routeKey }: { routeKey?: string }) {
  const [visible, setVisible] = useState(false);
  const [progress, setProgress] = useState(0);
  const [lift, setLift] = useState<number | null>(null);
  const btnRef = useRef<HTMLButtonElement>(null);

  // Pages can pin full-width bars to the bottom (sticky CTA, compare tray,
  // reading progress). If one covers the arrow's corner, sit just above it.
  useEffect(() => {
    if (!visible) return;
    const check = () => {
      const phone = window.matchMedia('(max-width: 767px)').matches;
      const baseLeft = phone ? 14 : 20;
      const baseBottom = phone ? 16 : 20;
      const size = phone ? 42 : 46;
      const x = baseLeft + size / 2;
      let top = Infinity;
      for (const y of [window.innerHeight - baseBottom - 4, window.innerHeight - baseBottom - size / 2]) {
        for (const el of document.elementsFromPoint(x, y)) {
          if (btnRef.current && (el === btnRef.current || btnRef.current.contains(el))) continue;
          let root: Element | null = null;
          for (let p: Element | null = el; p && p !== document.body; p = p.parentElement) {
            if (getComputedStyle(p).position === 'fixed') root = p;
          }
          if (!root) break; // regular page content under the corner: fine
          const r = root.getBoundingClientRect();
          // Ignore full-screen layers (modals have their own close controls).
          if (r.height > window.innerHeight * 0.6) break;
          top = Math.min(top, r.top);
          break;
        }
      }
      setLift(Number.isFinite(top) ? Math.round(window.innerHeight - top + 10) : null);
    };
    check();
    const id = window.setInterval(check, 700);
    window.addEventListener('resize', check);
    return () => {
      window.clearInterval(id);
      window.removeEventListener('resize', check);
    };
  }, [visible, routeKey]);

  useEffect(() => {
    const update = () => {
      const y = window.scrollY;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setVisible(y > SHOW_AFTER_PX);
      setProgress(max > 0 ? Math.min(1, y / max) : 0);
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [routeKey]);

  const scrollToTop = () => {
    const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
  };

  // Progress ring around the arrow (r = 20 -> circumference ~125.7)
  const circumference = 2 * Math.PI * 20;

  return (
    <button
      type="button"
      id="msme-scroll-top"
      ref={btnRef}
      style={lift !== null ? { bottom: `${lift}px` } : undefined}
      className={visible ? 'is-visible' : ''}
      onClick={scrollToTop}
      aria-label="Back to top"
      title="Back to top"
      tabIndex={visible ? 0 : -1}
      aria-hidden={!visible}
    >
      <svg className="msme-scroll-top-ring" viewBox="0 0 44 44" aria-hidden="true">
        <circle className="msme-scroll-top-track" cx="22" cy="22" r="20" />
        <circle
          className="msme-scroll-top-progress"
          cx="22"
          cy="22"
          r="20"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - progress)}
        />
      </svg>
      <ArrowUp className="msme-scroll-top-icon" aria-hidden="true" />
    </button>
  );
}
