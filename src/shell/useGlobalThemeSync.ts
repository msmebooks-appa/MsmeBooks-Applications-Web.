import { useEffect, useRef } from 'react';
import { GLOBAL_THEME_EVENT } from './themeSync';

/**
 * Keeps a page's own theme state in step with the site-wide switcher
 * (header / top bar / footer), which broadcasts `msme:theme`.
 */
export function useGlobalThemeSync(onTheme: (theme: 'dark' | 'light') => void): void {
  const cb = useRef(onTheme);
  cb.current = onTheme;
  useEffect(() => {
    const handler = (e: Event) => {
      const detail = (e as CustomEvent<string>).detail;
      if (detail === 'dark' || detail === 'light') cb.current(detail);
    };
    window.addEventListener(GLOBAL_THEME_EVENT, handler);
    return () => window.removeEventListener(GLOBAL_THEME_EVENT, handler);
  }, []);
}
