import React, { Suspense, useEffect, useRef, useState, type ReactNode } from 'react';

interface LazySectionProps {
  children: ReactNode;
  minHeight?: number;
  rootMargin?: string;
  id?: string;
  /** Optional fallback skeleton height while chunk streams in. */
  fallback?: ReactNode;
}

/**
 * Defers mounting & chunk-downloading of heavy below-the-fold sections until the
 * viewport approaches them (within `rootMargin`, default 650px), so initial page
 * opens and route clicks paint the hero & interactive controls in 1–2 frames.
 */
export const LazySection: React.FC<LazySectionProps> = ({
  children,
  minHeight = 280,
  rootMargin = '650px 0px',
  id,
  fallback,
}) => {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    // If the URL has a hash, mount immediately so anchor scrolling always lands accurately
    if (window.location.hash && window.location.hash.length > 1) return true;
    return typeof IntersectionObserver === 'undefined';
  });

  useEffect(() => {
    if (visible) return;
    const onHash = () => {
      if (window.location.hash && window.location.hash.length > 1) {
        setVisible(true);
      }
    };
    window.addEventListener('hashchange', onHash);

    const el = hostRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return () => window.removeEventListener('hashchange', onHash);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin }
    );
    observer.observe(el);

    return () => {
      observer.disconnect();
      window.removeEventListener('hashchange', onHash);
    };
  }, [visible, rootMargin]);

  const placeholder = fallback ?? (
    <div style={{ minHeight }} aria-hidden="true" className="w-full" />
  );

  if (!visible) {
    return (
      <div ref={hostRef} id={id} style={{ minHeight }} className="w-full" />
    );
  }

  return (
    <Suspense fallback={placeholder}>
      {children}
    </Suspense>
  );
};
