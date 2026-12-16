import { useEffect, useState } from 'react';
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
