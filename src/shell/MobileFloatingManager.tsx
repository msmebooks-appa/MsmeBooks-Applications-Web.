import { useEffect } from 'react';

/**
 * Phone-only tidy-up for the floating launchers that each page brings
 * ("Live Chat", "Support Chat", "Partner Support Desk", ...).
 *
 * On screens up to 639px, a labelled launcher pinned to the bottom of the
 * viewport becomes a compact 52px icon button (icon and unread badge stay,
 * the text label is hidden), so it stops covering page content and CTAs.
 * Wide bottom bars (sticky CTAs, compare trays), open chat windows and form
 * controls are left alone. The label stays available as the accessible name.
 */
const PHONE_QUERY = '(max-width: 639px)';
const ATTR = 'data-msme-fab-compact';
const LIFT_ATTR = 'data-msme-fab-lifted';

function clearLifts() {
  document.querySelectorAll<HTMLElement>(`[${LIFT_ATTR}]`).forEach((el) => {
    el.style.translate = '';
    el.removeAttribute(LIFT_ATTR);
  });
}

function isShown(el: HTMLElement): boolean {
  const s = getComputedStyle(el);
  return s.display !== 'none' && s.visibility !== 'hidden' && Number(s.opacity) > 0.05;
}

/**
 * Small floating widgets in the bottom corners must not sit on top of a
 * full-width bottom bar (sticky CTA, compare tray) or on top of each other.
 */
function resolveOverlaps(vw: number, vh: number) {
  clearLifts();
  const roots = new Set<HTMLElement>();
  document.querySelectorAll<HTMLElement>('[class*="fixed"], [id]').forEach((el) => {
    if (getComputedStyle(el).position !== 'fixed') return;
    if (el.closest('#msme-global-header, #msme-page-topbar, #msme-scroll-top')) return;
    // outermost fixed element only
    for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
      if (getComputedStyle(p).position === 'fixed') return;
    }
    if (!isShown(el)) return;
    roots.add(el);
  });

  const bars: DOMRect[] = [];
  const fabs: { el: HTMLElement; r: DOMRect }[] = [];
  roots.forEach((el) => {
    const r = el.getBoundingClientRect();
    if (!r.width || !r.height || r.top > vh || r.bottom < 0) return;
    if (r.width > vw * 0.6 && r.height < 160 && r.bottom >= vh - 100) bars.push(r);
    else if (r.width <= vw * 0.45 && r.height <= 150 && r.bottom >= vh - 170 && el.querySelector('button, a')) {
      fabs.push({ el, r });
    }
  });
  if (!fabs.length) return;

  // Lowest widgets first so the ones above them get stacked upwards.
  fabs.sort((a, b) => b.r.bottom - a.r.bottom);
  const placed: DOMRect[] = [];
  for (const { el, r } of fabs) {
    let shift = 0;
    const overlapsX = (o: DOMRect) => r.left < o.right && r.right > o.left;
    for (const bar of bars) {
      if (overlapsX(bar) && r.bottom - shift > bar.top - 8) shift = r.bottom - (bar.top - 8);
    }
    let moved = true;
    while (moved) {
      moved = false;
      for (const o of placed) {
        const top = r.top - shift;
        const bottom = r.bottom - shift;
        if (overlapsX(o) && top < o.bottom && bottom > o.top) {
          shift = r.bottom - (o.top - 8);
          moved = true;
        }
      }
    }
    if (shift > 0) {
      el.style.translate = `0 -${Math.round(shift)}px`;
      el.setAttribute(LIFT_ATTR, '');
    }
    placed.push(new DOMRect(r.left, r.top - shift, r.width, r.height));
  }
}

function hasRealLabel(el: HTMLElement): boolean {
  const text = (el.innerText || '').replace(/\s+/g, ' ').trim();
  // Ignore pure counters like "1" or "3".
  return /[A-Za-z]{3,}/.test(text);
}

function fixedRoot(el: HTMLElement): HTMLElement | null {
  for (let p: HTMLElement | null = el; p && p !== document.body; p = p.parentElement) {
    if (getComputedStyle(p).position === 'fixed') return p;
  }
  return null;
}

function scan() {
  const phone = window.matchMedia(PHONE_QUERY).matches;
  const marked = document.querySelectorAll<HTMLElement>(`[${ATTR}]`);
  if (!phone) {
    marked.forEach((el) => el.removeAttribute(ATTR));
    clearLifts();
    return;
  }

  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const candidates = new Set<HTMLElement>();
  document.querySelectorAll<HTMLElement>('[class*="fixed"]').forEach((root) => {
    if (root.closest('#msme-global-header, #msme-page-topbar, #msme-scroll-top')) return;
    root.querySelectorAll<HTMLElement>('button, a').forEach((b) => candidates.add(b));
    if (root.matches('button, a')) candidates.add(root);
  });

  candidates.forEach((btn) => {
    if (btn.hasAttribute(ATTR)) return;
    if (btn.closest('form, [role="dialog"], [aria-modal="true"]')) return;
    if (!btn.querySelector('svg')) return;
    const root = fixedRoot(btn);
    if (!root) return;
    const rootRect = root.getBoundingClientRect();
    // Full-width bars (sticky CTA, compare tray, progress) are not launchers.
    if (rootRect.width > vw * 0.6) return;
    const r = btn.getBoundingClientRect();
    if (!r.width || !r.height) return;
    if (r.bottom < vh - 130 || r.height > 72 || r.width <= 64) return;
    // Skip buttons that sit inside an open panel (chat window etc.).
    for (let p = btn.parentElement; p && p !== root.parentElement; p = p.parentElement) {
      const pr = p.getBoundingClientRect();
      if (pr.height > 200) return;
      if (p.querySelector('input, textarea, select')) return;
    }
    if (!hasRealLabel(btn)) return;
    if (!btn.getAttribute('aria-label')) {
      btn.setAttribute('aria-label', (btn.innerText || '').replace(/\s+/g, ' ').trim());
    }
    btn.setAttribute(ATTR, '');
  });

  // Let the compact styles apply before measuring positions.
  window.requestAnimationFrame(() => resolveOverlaps(vw, vh));
}

export function MobileFloatingManager({ routeKey }: { routeKey?: string }) {
  useEffect(() => {
    let timer = 0;
    const schedule = () => {
      if (timer) return;
      timer = window.setTimeout(() => {
        timer = 0;
        scan();
      }, 300);
    };
    schedule();
    const t2 = window.setTimeout(schedule, 2500);
    // Bars can also appear through class changes (no DOM insertions), so
    // re-check periodically on phones only.
    const poll = window.setInterval(() => {
      if (window.matchMedia(PHONE_QUERY).matches) schedule();
    }, 1500);
    const observer = new MutationObserver(schedule);
    observer.observe(document.body, { childList: true, subtree: true });
    window.addEventListener('resize', schedule);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', schedule);
      window.clearTimeout(t2);
      window.clearInterval(poll);
      if (timer) window.clearTimeout(timer);
    };
  }, [routeKey]);

  return null;
}
