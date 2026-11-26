import React, { useEffect, useId, useState } from 'react';

interface ScrollProgressBarProps {
  label?: string;
}

export const ScrollProgressBar: React.FC<ScrollProgressBarProps> = ({
  label = 'Page scroll progress',
}) => {
  const [progress, setProgress] = useState(0);
  const gradientId = useId();

  useEffect(() => {
    let frameId: number | null = null;

    const computeProgress = () => {
      frameId = null;
      const docEl = document.documentElement;
      const scrollTop = window.scrollY || docEl.scrollTop || 0;
      const maxScroll = docEl.scrollHeight - docEl.clientHeight;
      const next = maxScroll > 0 ? Math.min(100, Math.max(0, (scrollTop / maxScroll) * 100)) : 0;
      setProgress((prev) => (Math.abs(prev - next) < 0.05 ? prev : next));
    };

    const scheduleUpdate = () => {
      if (frameId !== null) return;
      frameId = window.requestAnimationFrame(computeProgress);
    };

    computeProgress();
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate, { passive: true });

    const resizeObserver =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(scheduleUpdate)
        : null;
    resizeObserver?.observe(document.documentElement);

    return () => {
      if (frameId !== null) {
        window.cancelAnimationFrame(frameId);
      }
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
      resizeObserver?.disconnect();
    };
  }, []);

  const roundedPercent = Math.round(progress);
  const rectWidth = Number((progress * 10).toFixed(2));

  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={roundedPercent}
      className="fixed top-0 left-0 right-0 z-[45] h-[3px] bg-slate-200/70 dark:bg-slate-800/80 pointer-events-none overflow-hidden"
    >
      <svg
        className="w-full h-full block"
        viewBox="0 0 1000 3"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#0F52BA" />
            <stop offset="55%" stopColor="#38BDF8" />
            <stop offset="100%" stopColor="#84CC16" />
          </linearGradient>
        </defs>
        <rect
          x="0"
          y="0"
          width={rectWidth}
          height="3"
          fill={`url(#${gradientId})`}
        />
      </svg>
    </div>
  );
};
