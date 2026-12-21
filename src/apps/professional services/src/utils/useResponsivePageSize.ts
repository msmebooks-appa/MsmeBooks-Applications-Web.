import { useEffect, useState } from 'react';

/**
 * Returns how many cards a paged slider should show per slide so that each
 * slide matches the section's grid: 1 on phones, `tablet` from 768px and
 * `desktop` from 1024px.
 */
export function useResponsivePageSize(desktop: number, tablet = Math.min(2, desktop)): number {
  const compute = () => {
    if (typeof window === 'undefined') return desktop;
    if (window.innerWidth >= 1024) return desktop;
    if (window.innerWidth >= 768) return tablet;
    return 1;
  };
  const [size, setSize] = useState<number>(compute);

  useEffect(() => {
    const onResize = () => setSize(compute());
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [desktop, tablet]);

  return size;
}
