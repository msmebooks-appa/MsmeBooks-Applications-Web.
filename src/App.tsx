import { Component, Suspense, lazy, useCallback, useEffect, useRef, useState, type ComponentType, type ErrorInfo, type ReactNode } from 'react';
import {
  ROUTES,
  internalPathForUrl,
  isRouteLoaded,
  loadRoute,
  matchRoute,
  prefetchRoute,
  schedulePrimaryRoutePrefetch,
} from './routes';
import type { PageProps } from './shell/definePage';
import { applyDocumentMeta } from './shell/definePage';
import { GlobalHeader } from './shell/GlobalHeader';
import { PageTopBar } from './shell/PageTopBar';
import { YearEndPromoBar } from './shell/YearEndPromoBar';
import { GlobalOfflineBanner } from './shell/GlobalOfflineBanner';
import { ScrollToTopButton } from './shell/ScrollToTopButton';
import { MobileFloatingManager } from './shell/MobileFloatingManager';
import { GlobalCurrencyMismatchBanner } from './shell/GlobalCurrencyMismatchBanner';
import { OPEN_DEMO_MODAL_EVENT, openBookDemoModal } from './shell/demoModalBus';
import { OPEN_SUPPORT_MODAL_EVENT } from './shell/supportModalBus';
import { initGlobalLocalization, triggerGlobalLocalizationRefresh } from './shell/globalLocalization';
import './shell/shell.css';

const loadDemoModal = () =>
  import('./shell/GlobalDemoModal').then((m) => ({ default: m.GlobalDemoModal }));
const loadSupportModal = () =>
  import('./shell/GlobalSupportModal').then((m) => ({ default: m.GlobalSupportModal }));

const GlobalDemoModal = lazy(loadDemoModal);
const GlobalSupportModal = lazy(loadSupportModal);

const PAGES: Record<string, ComponentType<PageProps>> = Object.fromEntries(
  ROUTES.map((route) => [route.id, lazy(() => loadRoute(route))]),
);

function currentPath() {
  return window.location.pathname || '/';
}

/* -------------------------------------------------------------------------- */
/* Error boundary - one broken page must not take the whole site down          */
/* -------------------------------------------------------------------------- */
const STALE_RELOAD_KEY = 'msme-stale-bundle-reload';

function isStaleBundleError(error: unknown) {
  const msg = String((error as Error)?.message || error || '');
  return /dynamically imported module|Importing a module script failed|error loading dynamically imported|ChunkLoadError|Loading chunk [\w-]+ failed|Unable to preload CSS/i.test(msg);
}

function staleReloadAlreadyTried() {
  try {
    const at = Number(sessionStorage.getItem(STALE_RELOAD_KEY) || 0);
    return Date.now() - at < 60_000;
  } catch {
    return true;
  }
}

/** Reloads the page once per minute at most; returns false if a reload was just tried. */
function reloadOnceForStaleBundle() {
  if (staleReloadAlreadyTried()) return false;
  try {
    sessionStorage.setItem(STALE_RELOAD_KEY, String(Date.now()));
  } catch {
    return false;
  }
  window.location.reload();
  return true;
}

if (typeof window !== 'undefined') {
  // Vite fires this when a preloaded chunk of a lazily loaded page fails to load.
  window.addEventListener('vite:preloadError', (event) => {
    if (reloadOnceForStaleBundle()) event.preventDefault();
  });
}
class PageErrorBoundary extends Component<{ label: string; children: ReactNode }, { error: Error | null }> {
  state = { error: null as Error | null };

  static getDerivedStateFromError(error: Error) {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error(`[MsmeBooks] The "${this.props.label}" page crashed:`, error, info.componentStack);
    // After a new deploy, an open tab can ask for a page bundle that no longer
    // exists. Reload once to pick up the new version instead of showing an error.
    if (isStaleBundleError(error) && reloadOnceForStaleBundle()) return;
  }

  private retry = () => {
    this.setState({ error: null });
  };

  render() {
    if (this.state.error) {
      if (isStaleBundleError(this.state.error) && !staleReloadAlreadyTried()) {
        return <PageLoader />;
      }
      return (
        <div id="msme-shell-message">
          <h1>Something went wrong on “{this.props.label}”.</h1>
          <p>Please try again, refresh the page or pick another page from the menu.</p>
          <div className="msme-shell-message-actions">
            <button type="button" onClick={this.retry}>
              Try again
            </button>
            <button type="button" onClick={() => window.location.reload()}>
              Reload page
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function PageLoader() {
  return (
    <>
      <div id="msme-nav-progress" aria-hidden="true" />
      <div id="msme-shell-loader" role="status" aria-live="polite">
        <span className="msme-shell-spinner" aria-hidden="true" />
        <span>Loading page…</span>
      </div>
    </>
  );
}

function NotFound({ onNavigate }: { onNavigate: (path: string) => void }) {
  useEffect(() => {
    applyDocumentMeta({ title: 'Page not found | MsmeBooks' });
  }, []);
  return (
    <div id="msme-shell-message">
      <h1>Page not found</h1>
      <p>The page you are looking for does not exist. Try one of these instead:</p>
      <ul>
        {ROUTES.map((r) => (
          <li key={r.id}>
            <a
              href={r.path}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(r.path);
              }}
            >
              {r.label}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* App shell                                                                   */
/* -------------------------------------------------------------------------- */
export default function App() {
  const [path, setPath] = useState(currentPath);
  const [demoModalMounted, setDemoModalMounted] = useState(false);
  const [supportModalMounted, setSupportModalMounted] = useState(false);
  const skipNextPopRef = useRef(false);
  const match = matchRoute(path);
  const route = match?.route ?? null;

  // Mount lazy shell modals on first request (each modal consumes its pending trigger payload on mount)
  useEffect(() => {
    if (demoModalMounted) return;
    const onOpenDemo = () => {
      void loadDemoModal();
      setDemoModalMounted(true);
    };
    window.addEventListener(OPEN_DEMO_MODAL_EVENT, onOpenDemo);
    return () => window.removeEventListener(OPEN_DEMO_MODAL_EVENT, onOpenDemo);
  }, [demoModalMounted]);

  useEffect(() => {
    if (supportModalMounted) return;
    const onOpenSupport = () => {
      void loadSupportModal();
      setSupportModalMounted(true);
    };
    window.addEventListener(OPEN_SUPPORT_MODAL_EVENT, onOpenSupport);
    return () => window.removeEventListener(OPEN_SUPPORT_MODAL_EVENT, onOpenSupport);
  }, [supportModalMounted]);

  // Alias URLs (e.g. /about -> /about-us) are rewritten to the canonical path.
  useEffect(() => {
    if (match?.redirectTo) {
      window.history.replaceState(window.history.state, '', match.redirectTo + window.location.search + window.location.hash);
      setPath(match.redirectTo);
    }
  }, [match?.redirectTo]);

  const navigate = useCallback((to: string) => {
    const target = new URL(to, window.location.origin);
    const samePath = target.pathname === window.location.pathname;
    if (target.pathname + target.search + target.hash === window.location.pathname + window.location.search + window.location.hash) {
      if (target.hash) {
        const el = document.getElementById(target.hash.slice(1));
        if (el) {
          el.scrollIntoView({ behavior: 'smooth' });
          return;
        }
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    // Kick off chunk download immediately if not yet in memory
    const targetRoute = matchRoute(target.pathname)?.route;
    if (targetRoute && !isRouteLoaded(targetRoute.id)) {
      prefetchRoute(targetRoute.id);
    }

    window.history.pushState({}, '', target.pathname + target.search + target.hash);
    // Notify internal sub-app listeners (e.g. query string changes on /get-started) without double-updating App's path
    skipNextPopRef.current = true;
    window.dispatchEvent(new PopStateEvent('popstate'));
    skipNextPopRef.current = false;

    // Update immediately (no silent startTransition freeze) so either the cached page
    // renders in 1 frame or the lightweight progress indicator appears instantly.
    setPath(target.pathname);

    if (samePath && target.hash) {
      setTimeout(() => {
        const el = document.getElementById(target.hash.slice(1));
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    }
  }, []);

  // Browser back / forward.
  useEffect(() => {
    const onPop = () => {
      if (skipNextPopRef.current) return;
      setPath(currentPath());
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  // Speculatively prefetch internal pages on hover/focus across the entire website
  useEffect(() => {
    const prefetchFromTarget = (target: EventTarget | null) => {
      const el = target as Element | null;
      const btn = el?.closest?.('button');
      if (btn) {
        const txt = (btn.textContent || '').toLowerCase();
        if (txt.includes('support')) void loadSupportModal();
        else if (txt.includes('demo')) void loadDemoModal();
        return;
      }
      const anchor = el?.closest?.('a[href]') as HTMLAnchorElement | null;
      if (!anchor || anchor.hasAttribute('download') || anchor.target === '_blank') return;
      try {
        const url = new URL(anchor.href, window.location.href);
        const norm = url.pathname.replace(/\/+$/, '').toLowerCase();
        if (url.hash.toLowerCase() === '#demo' || norm === '/demo' || norm === '/book-demo' || norm === '/request-demo') {
          void loadDemoModal();
          return;
        }
        if (url.origin === window.location.origin && url.pathname === window.location.pathname && url.hash) return;
        const internal = internalPathForUrl(url);
        if (internal) prefetchRoute(internal);
      } catch {
        /* ignore malformed URLs */
      }
    };
    const onPointerOver = (e: PointerEvent) => prefetchFromTarget(e.target);
    const onTouchStart = (e: TouchEvent) => prefetchFromTarget(e.target);
    const onFocusIn = (e: FocusEvent) => prefetchFromTarget(e.target);
    document.addEventListener('pointerover', onPointerOver, { passive: true });
    document.addEventListener('touchstart', onTouchStart, { passive: true });
    document.addEventListener('focusin', onFocusIn, { passive: true });
    return () => {
      document.removeEventListener('pointerover', onPointerOver);
      document.removeEventListener('touchstart', onTouchStart);
      document.removeEventListener('focusin', onFocusIn);
    };
  }, []);

  // Gently warm the main navigation routes during idle time after initial load
  useEffect(() => {
    return schedulePrimaryRoutePrefetch(route?.id);
  }, [route?.id]);

  // Open links to other merged pages in-app instead of reloading / leaving the site.
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const anchor = (e.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null;
      if (!anchor || anchor.hasAttribute('download') || anchor.target === '_blank') return;
      let url: URL;
      try {
        url = new URL(anchor.href, window.location.href);
      } catch {
        return;
      }
      // Intercept any #demo, /demo, /book-demo, or /request-demo links site-wide to open the unified Book a Demo modal.
      const normalizedPath = url.pathname.replace(/\/+$/, '').toLowerCase();
      if (
        url.hash.toLowerCase() === '#demo' ||
        normalizedPath === '/demo' ||
        normalizedPath === '/book-demo' ||
        normalizedPath === '/request-demo'
      ) {
        e.preventDefault();
        openBookDemoModal({ source: window.location.pathname });
        return;
      }
      // Pure in-page anchors (#section) are left to the page itself.
      if (url.origin === window.location.origin && url.pathname === window.location.pathname && url.hash) return;
      const internal = internalPathForUrl(url);
      if (!internal) return;
      e.preventDefault();
      navigate(internal);
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, [navigate]);

  // Initialize global whole-page language translation and fallback currency synchronization.
  useEffect(() => {
    return initGlobalLocalization();
  }, []);

  // Start every newly opened page at the top (or scroll to target hash section once loaded).
  useEffect(() => {
    triggerGlobalLocalizationRefresh();
    if (!window.location.hash) {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
    } else {
      const id = window.location.hash.slice(1);
      const timer = setTimeout(() => {
        const el = document.getElementById(id);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }, 150);
      return () => clearTimeout(timer);
    }
  }, [route?.id]);

  const Page = route ? PAGES[route.id] : null;

  return (
    <>
      <YearEndPromoBar routeId={route?.id ?? null} onNavigate={navigate} />
      <PageTopBar routeId={route?.id ?? null} onNavigate={navigate} />
      <GlobalHeader currentPath={path} onNavigate={navigate} />
      <GlobalCurrencyMismatchBanner routeId={route?.id ?? null} />
      <GlobalOfflineBanner routeId={route?.id ?? null} />
      <div id="msme-page-root">
        {route && Page ? (
          // Suspense sits outside the keyed boundary so that, during a navigation
          // (a transition), the current page stays visible until the next one is loaded.
          <Suspense fallback={<PageLoader />}>
            <PageErrorBoundary key={route.id} label={route.label}>
              <Page meta={route.meta} />
            </PageErrorBoundary>
          </Suspense>
        ) : (
          <NotFound onNavigate={navigate} />
        )}
      </div>
      <ScrollToTopButton routeKey={route?.id} />
      <MobileFloatingManager routeKey={route?.id} />
      {demoModalMounted && (
        <Suspense fallback={null}>
          <GlobalDemoModal />
        </Suspense>
      )}
      {supportModalMounted && (
        <Suspense fallback={null}>
          <GlobalSupportModal onNavigate={navigate} />
        </Suspense>
      )}
    </>
  );
}
