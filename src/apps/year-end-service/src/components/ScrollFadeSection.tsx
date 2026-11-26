import React, { useEffect, useRef, useState } from 'react';

interface ScrollFadeSectionProps {
  children: React.ReactNode;
  immediate?: boolean;
  className?: string;
}

export const ScrollFadeSection: React.FC<ScrollFadeSectionProps> = ({
  children,
  immediate = false,
  className = '',
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [isVisible, setIsVisible] = useState<boolean>(immediate);
  const [hasSettled, setHasSettled] = useState<boolean>(immediate);

  useEffect(() => {
    if (immediate) {
      setIsVisible(true);
      setHasSettled(true);
      return;
    }

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      setIsVisible(true);
      setHasSettled(true);
      return;
    }

    const el = containerRef.current;
    if (!el) return;

    const reveal = () => {
      setIsVisible(true);
    };

    // Reveal immediately if already within or above the viewport on mount
    const rect = el.getBoundingClientRect();
    const vh = window.innerHeight || 800;
    if (rect.top <= vh * 0.96) {
      reveal();
      return;
    }

    if (typeof IntersectionObserver === 'undefined') {
      reveal();
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting || entry.boundingClientRect.top <= vh * 0.96) {
            reveal();
            observer.disconnect();
            break;
          }
        }
      },
      {
        threshold: 0.01,
        rootMargin: '0px 0px -28px 0px',
      }
    );

    observer.observe(el);

    return () => {
      observer.disconnect();
    };
  }, [immediate]);

  useEffect(() => {
    if (!isVisible || hasSettled) return;
    const timer = window.setTimeout(() => {
      setHasSettled(true);
    }, 750);
    return () => window.clearTimeout(timer);
  }, [isVisible, hasSettled]);

  const motionClasses = hasSettled
    ? 'opacity-100'
    : isVisible
      ? 'opacity-100 translate-y-0 transition-[opacity,transform] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none motion-reduce:opacity-100 motion-reduce:translate-y-0'
      : 'opacity-0 translate-y-5 transition-[opacity,transform] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none motion-reduce:opacity-100 motion-reduce:translate-y-0';

  return (
    <div ref={containerRef} className={`${motionClasses} ${className}`.trim()}>
      {children}
    </div>
  );
};
