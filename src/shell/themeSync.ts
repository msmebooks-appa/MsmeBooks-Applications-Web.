/**
 * Site-wide dark-mode sync.
 *
 * The merged pages were built as separate apps, and each one keeps its theme
 * under its own localStorage key (`msmebooks_theme`, `msme-theme`, `theme`,
 * `msmebooks_theme_mode`, ...). The site switcher uses the global key
 * `msmebooks-theme` plus the `msme:theme` event. Without this module, a page
 * could start in its own stored or default theme and ignore the user's choice,
 * and a toggle inside a page would not reach the header or the other pages.
 *
 * This module:
 *  1. seeds every per-page key from the global theme before a page renders, so
 *     each page's initial state matches the site (see `seedPageThemeKeys`);
 *  2. treats a page writing a different value to its own key as a user toggle,
 *     and promotes it to the global key with an `msme:theme` broadcast;
 *  3. keeps the `dark` class on <html> equal to the global theme, undoing
 *     page-level resets (for example a default theme or `meta.htmlClass`).
 */

export const GLOBAL_THEME_KEY = 'msmebooks-theme';
export const GLOBAL_THEME_EVENT = 'msme:theme';

type ThemeValue = 'dark' | 'light';

/** Per-page keys that store 'dark' / 'light'. */
const STRING_KEYS = [
  'msmebooks_theme',
  'msme-theme',
  'theme',
  'msmebooks_theme_mode',
  'msmebooks_theme_preference',
  'msmebooks_theme_pref_v1',
];
/** Per-page keys that store 'true' / 'false' (true = dark). */
const BOOLEAN_KEYS = ['msmebooks_theme_dark_v2'];

let nativeSetItem: ((this: Storage, key: string, value: string) => void) | null = null;
let installed = false;

function rawSet(key: string, value: string) {
  try {
    (nativeSetItem ?? Storage.prototype.setItem).call(window.localStorage, key, value);
  } catch {
    /* storage unavailable (private mode / quota) */
  }
}

export function getGlobalTheme(): ThemeValue {
  try {
    const saved = window.localStorage.getItem(GLOBAL_THEME_KEY);
    if (saved === 'dark' || saved === 'light') return saved;
  } catch {
    /* ignore */
  }
  return 'light';
}

/** Write the global theme into every per-page key (does not count as a toggle). */
export function seedPageThemeKeys(theme: ThemeValue = getGlobalTheme()): void {
  if (typeof window === 'undefined') return;
  for (const key of STRING_KEYS) rawSet(key, theme);
  for (const key of BOOLEAN_KEYS) rawSet(key, theme === 'dark' ? 'true' : 'false');
}

function applyHtmlClass(theme: ThemeValue) {
  const root = document.documentElement;
  const wantDark = theme === 'dark';
  if (root.classList.contains('dark') !== wantDark) root.classList.toggle('dark', wantDark);
  root.style.colorScheme = theme;
}

function pageKeyToTheme(key: string, value: string): ThemeValue | null {
  if (STRING_KEYS.includes(key)) return value === 'dark' || value === 'light' ? value : null;
  if (BOOLEAN_KEYS.includes(key)) return value === 'true' ? 'dark' : value === 'false' ? 'light' : null;
  return null;
}

let broadcastQueued = false;
function promoteToGlobal(theme: ThemeValue) {
  rawSet(GLOBAL_THEME_KEY, theme);
  seedPageThemeKeys(theme);
  applyHtmlClass(theme);
  if (broadcastQueued) return;
  broadcastQueued = true;
  queueMicrotask(() => {
    broadcastQueued = false;
    window.dispatchEvent(new CustomEvent(GLOBAL_THEME_EVENT, { detail: getGlobalTheme() }));
  });
}

export function installThemeSync(): void {
  if (installed || typeof window === 'undefined') return;
  installed = true;

  seedPageThemeKeys();
  applyHtmlClass(getGlobalTheme());

  // 2. A page writing its own theme key with a new value is a user toggle.
  nativeSetItem = Storage.prototype.setItem;
  const native = nativeSetItem;
  Storage.prototype.setItem = function patchedSetItem(this: Storage, key: string, value: string) {
    native.call(this, key, value);
    if (this !== window.localStorage) return;
    if (key === GLOBAL_THEME_KEY) {
      if (value === 'dark' || value === 'light') {
        seedPageThemeKeys(value);
        applyHtmlClass(value);
      }
      return;
    }
    const theme = pageKeyToTheme(key, String(value));
    if (theme && theme !== getGlobalTheme()) promoteToGlobal(theme);
  };

  // The shell's own switchers broadcast the event; keep page keys in step.
  window.addEventListener(GLOBAL_THEME_EVENT, (e) => {
    const detail = (e as CustomEvent<string>).detail;
    if (detail === 'dark' || detail === 'light') {
      if (detail !== getGlobalTheme()) rawSet(GLOBAL_THEME_KEY, detail);
      seedPageThemeKeys(detail);
      applyHtmlClass(detail);
    }
  });

  // 3. Keep <html class="dark"> equal to the global theme.
  const observer = new MutationObserver(() => applyHtmlClass(getGlobalTheme()));
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });

  // Other tabs.
  window.addEventListener('storage', (e) => {
    if (e.key === GLOBAL_THEME_KEY && (e.newValue === 'dark' || e.newValue === 'light')) {
      seedPageThemeKeys(e.newValue);
      applyHtmlClass(e.newValue);
      window.dispatchEvent(new CustomEvent(GLOBAL_THEME_EVENT, { detail: e.newValue }));
    }
  });
}
