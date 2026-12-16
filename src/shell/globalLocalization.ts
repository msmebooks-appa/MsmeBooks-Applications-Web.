import {
  GLOBAL_CURRENCY_EVENT,
  GLOBAL_LANGUAGE_EVENT,
  getSavedGlobalCurrency,
  getSavedGlobalLanguage,
  type GlobalCurrencyCode,
  type GlobalLanguageCode,
} from './globalSync';

type DictModule = typeof import('./globalDictionary');

interface LoadedDict {
  mod: DictModule;
  collocationRegexes: ReadonlyArray<{ re: RegExp; tuple: readonly [string, string, string] }>;
}

let loadedDict: LoadedDict | null = null;
let dictPromise: Promise<LoadedDict> | null = null;

/**
 * Lazy-loads globalDictionary.ts (~85 KB + ~150 RegExp compilations) ONLY when
 * a non-English language (fr / pt / es) is selected. Zero cost on English!
 */
function ensureDictionaryLoaded(): Promise<LoadedDict> {
  if (loadedDict) return Promise.resolve(loadedDict);
  if (!dictPromise) {
    dictPromise = Promise.all([import('./globalDictionary'), import('./globalPagePhrases')]).then(([mod, pages]) => {
      // Page phrases extend the exact-phrase table (shell entries win on clashes).
      for (const [key, tuple] of Object.entries(pages.PAGE_PHRASES)) {
        if (!mod.EXACT_PHRASES[key]) mod.EXACT_PHRASES[key] = tuple;
      }
      const sorted = [...mod.COLLOCATIONS].sort((a, b) => b[0].length - a[0].length);
      const collocationRegexes = sorted.map(([phrase, tuple]) => ({
        re: new RegExp(`(?<![A-Za-zÀ-ÿ])${phrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![A-Za-zÀ-ÿ])`, 'gi'),
        tuple,
      }));
      loadedDict = { mod, collocationRegexes };
      return loadedDict;
    });
  }
  return dictPromise;
}

/* ============================================================================
 * Currency conversion (fallback for hardcoded static monetary strings)
 * ========================================================================== */

interface CurrencyMeta {
  code: GlobalCurrencyCode;
  symbol: string;
  ratePerUSD: number;
  zeroDecimals: boolean;
}

const TARGET_CURRENCIES: Record<GlobalCurrencyCode, CurrencyMeta> = {
  USD: { code: 'USD', symbol: '$', ratePerUSD: 1, zeroDecimals: false },
  NGN: { code: 'NGN', symbol: '₦', ratePerUSD: 1500, zeroDecimals: true },
  KES: { code: 'KES', symbol: 'KSh ', ratePerUSD: 129, zeroDecimals: true },
  EUR: { code: 'EUR', symbol: '€', ratePerUSD: 0.92, zeroDecimals: false },
  GBP: { code: 'GBP', symbol: '£', ratePerUSD: 0.79, zeroDecimals: false },
};

const SOURCE_RATES_PER_USD: Record<string, number> = {
  USD: 1,
  NGN: 1500,
  KES: 129,
  EUR: 0.92,
  GBP: 0.79,
  GHS: 15.5,
  ZAR: 18.2,
};

function detectSourceCode(prefix: string): string | null {
  const p = prefix.trim().toUpperCase();
  if (p === '$' || p === 'USD' || p === 'US$') return 'USD';
  if (p === '₦' || p === 'NGN') return 'NGN';
  if (p === 'KSH' || p === 'KES') return 'KES';
  if (p === '€' || p === 'EUR') return 'EUR';
  if (p === '£' || p === 'GBP') return 'GBP';
  if (p === 'GH₵' || p === 'GHS') return 'GHS';
  return null;
}

const MONEY_REGEX =
  /(^|[\s(\[–—\-:/~+•·])((?:US\$|KSh|KES|GH₵|GHS|NGN|USD|EUR|GBP)\s*|[₦$€£]\s?)(\d{1,3}(?:,\d{3})+|\d+)(?:\.(\d{1,2}))?([KMBkmb]\b)?/g;

const FX_EQUATION_RE = /\b1\s*(?:USD|NGN|KES|EUR|GBP|GHS|ZAR)\s*=\s*/i;

export function hasCurrencyAmount(text: string): boolean {
  if (!text || text.length > 2000) return false;
  if (!/[₦$€£]|KSh|GH₵|\b(?:USD|NGN|KES|EUR|GBP|GHS)\s*\d/i.test(text)) return false;
  if (FX_EQUATION_RE.test(text)) return false;
  MONEY_REGEX.lastIndex = 0;
  return MONEY_REGEX.test(text);
}

function formatConvertedAmount(
  amountInUSD: number,
  target: CurrencyMeta,
  hadCompactSuffix: boolean,
  hadDecimals: boolean
): string {
  const converted = amountInUSD * target.ratePerUSD;

  if (hadCompactSuffix) {
    const abs = Math.abs(converted);
    if (abs >= 1_000_000_000) {
      return `${target.symbol}${(converted / 1_000_000_000).toFixed(1).replace(/\.0$/, '')}B`;
    }
    if (abs >= 1_000_000) {
      return `${target.symbol}${(converted / 1_000_000).toFixed(1).replace(/\.0$/, '')}M`;
    }
    if (abs >= 1_000) {
      return `${target.symbol}${(converted / 1_000).toFixed(1).replace(/\.0$/, '')}K`;
    }
    return `${target.symbol}${Math.round(converted).toLocaleString('en-US')}`;
  }

  if (target.zeroDecimals) {
    return `${target.symbol}${Math.round(converted).toLocaleString('en-US')}`;
  }

  const nearInt = Math.abs(converted - Math.round(converted)) < 0.05;
  const decimals = converted >= 100 || (!hadDecimals && nearInt) ? 0 : 2;
  const formatted = converted.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
  return `${target.symbol}${formatted}`;
}

export function convertCurrencyInText(text: string, targetCode: GlobalCurrencyCode): string {
  if (!hasCurrencyAmount(text)) return text;
  const target = TARGET_CURRENCIES[targetCode];
  if (!target) return text;

  MONEY_REGEX.lastIndex = 0;
  return text.replace(
    MONEY_REGEX,
    (fullMatch, lead: string, rawPrefix: string, intPart: string, decPart: string | undefined, suffix: string | undefined) => {
      const sourceCode = detectSourceCode(rawPrefix);
      if (!sourceCode || sourceCode === targetCode) return fullMatch;

      const sourceRate = SOURCE_RATES_PER_USD[sourceCode];
      if (!sourceRate) return fullMatch;

      const numericStr = intPart.replace(/,/g, '') + (decPart ? `.${decPart}` : '');
      const rawValue = parseFloat(numericStr);
      if (!Number.isFinite(rawValue)) return fullMatch;
      if (rawValue === 0) {
        return `${lead}${target.symbol}0`;
      }

      let multiplier = 1;
      const upperSuffix = suffix ? suffix.toUpperCase() : '';
      if (upperSuffix === 'K') multiplier = 1_000;
      else if (upperSuffix === 'M') multiplier = 1_000_000;
      else if (upperSuffix === 'B') multiplier = 1_000_000_000;

      const amountInUSD = (rawValue * multiplier) / sourceRate;
      const formatted = formatConvertedAmount(amountInUSD, target, Boolean(upperSuffix), Boolean(decPart));
      return `${lead}${formatted}`;
    }
  );
}

/* ============================================================================
 * Language translation engine (FR / PT / ES) — runs only once dictionary loads
 * ========================================================================== */

function matchCase(source: string, replacement: string): string {
  if (!source || !replacement) return replacement;
  const letters = source.replace(/[^A-Za-zÀ-ÿ]/g, '');
  if (letters.length > 1 && letters === letters.toUpperCase()) {
    return replacement.toUpperCase();
  }
  if (source[0] === source[0].toUpperCase() && source[0] !== source[0].toLowerCase()) {
    return replacement.charAt(0).toUpperCase() + replacement.slice(1);
  }
  return replacement;
}

function isProtectedToken(token: string, dict: DictModule): boolean {
  const lower = token.toLowerCase();
  if (dict.PROTECTED_WORDS.has(lower)) return true;
  if (/\d/.test(token)) return true;
  if (token.length >= 2 && token.length <= 5 && token === token.toUpperCase() && !dict.WORD_MAP[lower]) {
    return true;
  }
  return false;
}

function looksAlreadyInTargetLang(text: string, lang: Exclude<GlobalLanguageCode, 'en'>, dict: DictModule): boolean {
  const trimmed = text.trim();
  if (!trimmed || !/[A-Za-zÀ-ÿ]{2,}/.test(trimmed)) return true;

  const lowerClean = trimmed.toLowerCase().replace(/\s+/g, ' ');
  if (dict.EXACT_PHRASES[lowerClean]) return false;

  const targetMatches = trimmed.match(new RegExp(dict.TARGET_LANG_MARKERS[lang].source, 'gi')) || [];
  const englishMatches = trimmed.match(new RegExp(dict.ENGLISH_MARKERS.source, 'gi')) || [];

  const hasAccent =
    lang === 'fr'
      ? /[àâæçéèêëîïôœùûüÿ]/i.test(trimmed)
      : lang === 'pt'
      ? /[ãõáàâéêíóôúç]/i.test(trimmed)
      : /[áéíóúñü¿¡]/i.test(trimmed);

  if (hasAccent && englishMatches.length === 0) return true;
  if (targetMatches.length >= 2 && targetMatches.length > englishMatches.length) return true;
  return false;
}

const translationCache = new Map<string, string>();

export function translateText(raw: string, lang: GlobalLanguageCode): string {
  if (lang === 'en' || !loadedDict) return raw;
  if (!raw || !/[A-Za-z]{2,}/.test(raw)) return raw;

  const { mod: dict, collocationRegexes } = loadedDict;

  const cacheKey = `${lang}\x00${raw}`;
  const cached = translationCache.get(cacheKey);
  if (cached !== undefined) return cached;

  const leadMatch = raw.match(/^\s*/);
  const trailMatch = raw.match(/\s*$/);
  const lead = leadMatch ? leadMatch[0] : '';
  const trail = trailMatch ? trailMatch[0] : '';
  const core = raw.slice(lead.length, raw.length - trail.length);

  if (!core || core.length < 2) return raw;

  if (/^(https?:\/\/|www\.|[\w.+-]+@[\w.-]+\.[a-z]{2,}|\+?\d[\d\s\-()./]+)$/i.test(core)) {
    return raw;
  }

  const idx = dict.LANG_INDEX[lang];

  const punctMatch = core.match(/^(.*?)([:?!.…→•]+)$/);
  const baseForExact = (punctMatch ? punctMatch[1] : core).trim();
  const suffixPunct = punctMatch ? punctMatch[2] : '';

  const exactFull = dict.EXACT_PHRASES[core.toLowerCase().replace(/\s+/g, ' ')];
  if (exactFull) {
    const out = `${lead}${matchCase(core, exactFull[idx])}${trail}`;
    translationCache.set(cacheKey, out);
    return out;
  }
  const exactBase = dict.EXACT_PHRASES[baseForExact.toLowerCase().replace(/\s+/g, ' ')];
  if (exactBase) {
    const out = `${lead}${matchCase(baseForExact, exactBase[idx])}${suffixPunct}${trail}`;
    translationCache.set(cacheKey, out);
    return out;
  }

  if (looksAlreadyInTargetLang(core, lang, dict)) {
    return raw;
  }

  const stash: string[] = [];
  const stashToken = (val: string) => {
    const id = stash.length;
    stash.push(val);
    return `\uE000${id}\uE001`;
  };

  let working = core
    .replace(/(?:https?:\/\/[^\s]+|www\.[^\s]+|[\w.+-]+@[\w.-]+\.[a-z]{2,})/gi, stashToken)
    .replace(/\b[A-Z]{2,}-[A-Z0-9]{2,}(?:-[A-Z0-9]+)*\b/g, stashToken)
    .replace(/(?:KSh\s*|GH₵\s*|[₦$€£])\d[\d,.]*(?:[KMBkmb]\b)?/g, stashToken)
    .replace(/\b(?:MsmeBooks|PayTerminal|WhatsApp|QuickBooks|Paystack|Flutterwave|Moniepoint|Interswitch|TransactPay|Safaricom|M-Pesa|eTIMS|iOS|macOS|PayPal|LinkedIn|YouTube|GitHub)\b/g, stashToken);

  for (const { re, tuple } of collocationRegexes) {
    if (re.test(working)) {
      re.lastIndex = 0;
      working = working.replace(re, (m) => stashToken(matchCase(m, tuple[idx])));
    }
  }

  // Word-by-word fallback is only safe for short labels where every word is
  // known; anything longer (or with unknown words) would come out as a mix of
  // two languages, so it stays in English until a full phrase is added.
  let contentWords = 0;
  let unknownWords = 0;
  working = working.replace(/[A-Za-z]+(?:'[A-Za-z]+)?/g, (word) => {
    if (isProtectedToken(word, dict)) return word;
    contentWords += 1;
    const lower = word.toLowerCase();

    const direct = dict.WORD_MAP[lower];
    if (direct) return matchCase(word, direct[idx]);

    if (lower.endsWith("'s")) {
      const root = lower.slice(0, -2);
      if (dict.WORD_MAP[root]) return matchCase(word, dict.WORD_MAP[root][idx]);
    }

    if (lower.length > 4 && lower.endsWith('s') && !lower.endsWith('ss')) {
      const singular = lower.slice(0, -1);
      const entry = dict.WORD_MAP[singular];
      if (entry) {
        const trans = entry[idx];
        const pluralized =
          /[sx]$/.test(trans) || trans.includes(' ') ? trans : `${trans}s`;
        return matchCase(word, pluralized);
      }
    }

    unknownWords += 1;
    return word;
  });

  const collocationHits = stash.length; // includes protected tokens, harmless
  const totalWords = (core.match(/[A-Za-z]+/g) || []).length;
  if (unknownWords > 0 || contentWords > 4 || totalWords > 6 || (contentWords === 0 && collocationHits === 0)) {
    translationCache.set(cacheKey, raw);
    return raw;
  }

  const restored = working.replace(/\uE000(\d+)\uE001/g, (_, idStr) => stash[Number(idStr)] ?? '');
  const finalOut = `${lead}${restored}${trail}`;

  if (translationCache.size > 8000) {
    translationCache.clear();
  }
  translationCache.set(cacheKey, finalOut);
  return finalOut;
}

/* ============================================================================
 * Non-Blocking Live DOM Synchronizer (Zero-Overhead on English + Default NGN)
 * ========================================================================== */

interface TextTrack {
  baseText: string;
  originalEn: string | null;
  lastWritten: string | null;
  nativeLang: GlobalLanguageCode | null;
  nativeCurrManaged: boolean;
}

interface AttrTrack {
  base: string;
  lastWritten: string | null;
}

const SKIP_TAGS = new Set([
  'SCRIPT',
  'STYLE',
  'NOSCRIPT',
  'TEMPLATE',
  'CODE',
  'PRE',
  'SVG',
  'TEXTAREA',
  'IFRAME',
  'CANVAS',
  'META',
  'LINK',
  'TITLE',
]);

const TRANSLATABLE_ATTRS = ['placeholder', 'title', 'aria-label'] as const;

let initialized = false;
let isApplying = false;
let activeLang: GlobalLanguageCode = 'en';
let activeCurrency: GlobalCurrencyCode | null = null;
let hasUserSelectedNonDefaultCurrency = false;
let hasModifiedDom = false;
let langEventUntil = 0;
let currEventUntil = 0;
let flushTimer: number | null = null;
let delayedTimer: number | null = null;
let observer: MutationObserver | null = null;
let observerAttached = false;
let fullPassPending = false;
const pendingRoots = new Set<Node>();

const textTracks = new WeakMap<Text, TextTrack>();
const attrTracks = new WeakMap<Element, Map<string, AttrTrack>>();

/**
 * Only activate DOM walking when a non-English language is selected OR the user
 * actively switched to a foreign currency (not the default NGN/en view).
 * This guarantees 0 ms overhead on normal English clicks & route loads!
 */
function isLocalizationActive(): boolean {
  return activeLang !== 'en' || (hasUserSelectedNonDefaultCurrency && activeCurrency !== null);
}

function attachObserver(): void {
  if (!observer || observerAttached || !document.body) return;
  observer.observe(document.body, {
    childList: true,
    subtree: true,
    characterData: true,
  });
  observerAttached = true;
}

function detachObserver(): void {
  if (!observer || !observerAttached) return;
  observer.disconnect();
  observerAttached = false;
}

function hasAncestorAttr(node: Node, attrName: string): boolean {
  let el: Element | null =
    node.nodeType === Node.ELEMENT_NODE ? (node as Element) : node.parentElement;
  while (el) {
    if (el.getAttribute(attrName) === 'true') return true;
    el = el.parentElement;
  }
  return false;
}

function shouldSkipTextNode(node: Text): boolean {
  const parent = node.parentElement;
  if (!parent) return true;
  if (SKIP_TAGS.has(parent.tagName)) return true;
  if (parent.isContentEditable) return true;
  return false;
}

function isPureCurrencyChange(before: string, after: string): boolean {
  if (!hasCurrencyAmount(before) || !hasCurrencyAmount(after)) return false;
  const strip = (s: string) =>
    s
      .replace(/(?:US\$|KSh|KES|GH₵|GHS|NGN|USD|EUR|GBP)\s*\d[\d,.]*(?:[KMBkmb]\b)?/gi, '#')
      .replace(/[₦$€£]\s?\d[\d,.]*(?:[KMBkmb]\b)?/g, '#')
      .trim();
  return strip(before) === strip(after);
}

function processTextNode(node: Text): void {
  if (shouldSkipTextNode(node)) return;
  const current = node.nodeValue ?? '';
  if (!current.trim()) return;

  // Ultra-fast skip when only currency mode is active and text has no currency glyph
  if (activeLang === 'en' && !hasCurrencyAmount(current) && !textTracks.has(node)) {
    return;
  }

  const now = performance.now();
  const inLangWindow = now <= langEventUntil;
  const inCurrWindow = now <= currEventUntil;

  let track = textTracks.get(node);
  if (!track) {
    const isEnBaseline =
      activeLang === 'en' ||
      !loadedDict ||
      !looksAlreadyInTargetLang(current, activeLang, loadedDict.mod);
    track = {
      baseText: current,
      originalEn: isEnBaseline ? current : null,
      lastWritten: null,
      nativeLang: null,
      nativeCurrManaged: false,
    };
    textTracks.set(node, track);
  } else if (current !== track.lastWritten) {
    if (inCurrWindow && hasCurrencyAmount(track.baseText) && hasCurrencyAmount(current) && current !== track.baseText) {
      track.nativeCurrManaged = true;
    }
    if (inLangWindow && activeLang !== 'en') {
      if (track.originalEn !== null && current.trim() === track.originalEn.trim()) {
        track.nativeLang = null;
      } else if (current !== track.baseText && !isPureCurrencyChange(track.baseText, current)) {
        track.nativeLang = activeLang;
      }
    } else if (activeLang === 'en') {
      track.nativeLang = null;
      track.originalEn = current;
    }
    track.baseText = current;
    track.lastWritten = null;
  }

  let out = track.baseText;

  if (
    activeCurrency &&
    hasUserSelectedNonDefaultCurrency &&
    !track.nativeCurrManaged &&
    hasCurrencyAmount(out) &&
    !hasAncestorAttr(node, 'data-no-currency-convert')
  ) {
    out = convertCurrencyInText(out, activeCurrency);
  }

  if (
    activeLang !== 'en' &&
    loadedDict &&
    track.nativeLang !== activeLang &&
    !hasAncestorAttr(node, 'data-no-translate')
  ) {
    out = translateText(out, activeLang);
  }

  if (out !== current) {
    node.nodeValue = out;
    track.lastWritten = out;
    hasModifiedDom = true;
  } else if (track.lastWritten !== null && out === track.baseText) {
    track.lastWritten = null;
  }
}

function processElementAttrs(el: Element): void {
  if (SKIP_TAGS.has(el.tagName)) return;
  if (
    !el.hasAttribute('placeholder') &&
    !el.hasAttribute('title') &&
    !el.hasAttribute('aria-label')
  ) {
    return;
  }
  const skipLang = activeLang === 'en' || hasAncestorAttr(el, 'data-no-translate');
  const skipCurr = !hasUserSelectedNonDefaultCurrency || !activeCurrency || hasAncestorAttr(el, 'data-no-currency-convert');
  if (skipLang && skipCurr) return;

  for (const attr of TRANSLATABLE_ATTRS) {
    const current = el.getAttribute(attr);
    if (!current || !current.trim()) continue;
    if (skipLang && !hasCurrencyAmount(current)) continue;

    let map = attrTracks.get(el);
    if (!map) {
      map = new Map();
      attrTracks.set(el, map);
    }
    let track = map.get(attr);
    if (!track) {
      track = { base: current, lastWritten: null };
      map.set(attr, track);
    } else if (current !== track.lastWritten) {
      track.base = current;
      track.lastWritten = null;
    }

    let out = track.base;
    if (!skipCurr && activeCurrency && hasCurrencyAmount(out)) {
      out = convertCurrencyInText(out, activeCurrency);
    }
    if (!skipLang && activeLang !== 'en' && loadedDict) {
      out = translateText(out, activeLang);
    }

    if (out !== current) {
      el.setAttribute(attr, out);
      track.lastWritten = out;
      hasModifiedDom = true;
    } else if (track.lastWritten !== null && out === track.base) {
      track.lastWritten = null;
    }
  }
}

function createFastWalker(root: Node): TreeWalker {
  return document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT, {
    acceptNode(node) {
      if (node.nodeType === Node.ELEMENT_NODE) {
        const el = node as Element;
        if (SKIP_TAGS.has(el.tagName) || (el as HTMLElement).isContentEditable) {
          return NodeFilter.FILTER_REJECT;
        }
        // Reject whole subtrees marked opt-out when that mode is the only active one
        if (activeLang === 'en' && el.getAttribute('data-no-currency-convert') === 'true') {
          return NodeFilter.FILTER_REJECT;
        }
        return NodeFilter.FILTER_ACCEPT;
      }
      return NodeFilter.FILTER_ACCEPT;
    },
  });
}

function walkAndApply(root: Node): void {
  if (!root || isApplying) return;
  isApplying = true;
  try {
    if (root.nodeType === Node.TEXT_NODE) {
      processTextNode(root as Text);
      return;
    }
    const walker = createFastWalker(root);
    let node: Node | null = walker.currentNode;
    while (node) {
      if (node.nodeType === Node.TEXT_NODE) {
        processTextNode(node as Text);
      } else if (node.nodeType === Node.ELEMENT_NODE) {
        processElementAttrs(node as Element);
      }
      node = walker.nextNode();
    }
  } finally {
    isApplying = false;
  }
}

function flushPendingWalks(): void {
  if (!document.body) return;
  if (!isLocalizationActive() && !hasModifiedDom) {
    fullPassPending = false;
    pendingRoots.clear();
    detachObserver();
    return;
  }
  if (fullPassPending) {
    fullPassPending = false;
    pendingRoots.clear();
    walkAndApply(document.body);
  } else if (pendingRoots.size > 0) {
    const roots = [...pendingRoots];
    pendingRoots.clear();
    for (const r of roots) {
      if (document.body.contains(r)) {
        walkAndApply(r);
      }
    }
  }
  if (!isLocalizationActive()) {
    hasModifiedDom = false;
    detachObserver();
  }
}

function scheduleApply(immediateFollowUp = false, targetRoot?: Node): void {
  if (typeof window === 'undefined' || !document.body) return;
  if (!isLocalizationActive() && !hasModifiedDom) return;

  if (targetRoot) {
    pendingRoots.add(targetRoot);
  } else {
    fullPassPending = true;
  }

  // Defer walk slightly off the click/render critical path so UI interactions respond in 1 frame
  if (flushTimer !== null) window.clearTimeout(flushTimer);
  flushTimer = window.setTimeout(() => {
    flushTimer = null;
    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
    };
    if (typeof win.requestIdleCallback === 'function') {
      win.requestIdleCallback(() => flushPendingWalks(), { timeout: 150 });
    } else {
      flushPendingWalks();
    }
  }, 60);

  if (immediateFollowUp) {
    if (delayedTimer !== null) window.clearTimeout(delayedTimer);
    delayedTimer = window.setTimeout(() => {
      delayedTimer = null;
      fullPassPending = true;
      flushPendingWalks();
    }, 260);
  }
}

export function triggerGlobalLocalizationRefresh(): void {
  if (typeof window === 'undefined') return;
  activeLang = getSavedGlobalLanguage() || 'en';
  activeCurrency = getSavedGlobalCurrency();
  hasUserSelectedNonDefaultCurrency = Boolean(activeCurrency && activeCurrency !== 'NGN');

  if (!isLocalizationActive() && !hasModifiedDom) {
    detachObserver();
    return;
  }
  if (activeLang !== 'en' && !loadedDict) {
    ensureDictionaryLoaded().then(() => {
      attachObserver();
      scheduleApply(true);
    });
    return;
  }
  attachObserver();
  scheduleApply(true);
}

export function initGlobalLocalization(): () => void {
  if (typeof window === 'undefined' || initialized) {
    return () => {};
  }
  initialized = true;

  activeLang = getSavedGlobalLanguage() || 'en';
  activeCurrency = getSavedGlobalCurrency();
  hasUserSelectedNonDefaultCurrency = Boolean(activeCurrency && activeCurrency !== 'NGN');
  document.documentElement.lang = activeLang;

  const onLanguage = (e: Event) => {
    const code = String((e as CustomEvent<string>).detail || '').toLowerCase() as GlobalLanguageCode;
    if (code === 'en' || code === 'fr' || code === 'pt' || code === 'es') {
      activeLang = code;
      document.documentElement.lang = code;
      langEventUntil = performance.now() + 350;
      if (code !== 'en') {
        ensureDictionaryLoaded().then(() => {
          attachObserver();
          scheduleApply(true);
        });
      } else {
        scheduleApply(false);
      }
    }
  };

  const onCurrency = (e: Event) => {
    const code = String((e as CustomEvent<string>).detail || '').toUpperCase() as GlobalCurrencyCode;
    if (code in TARGET_CURRENCIES) {
      activeCurrency = code;
      hasUserSelectedNonDefaultCurrency = code !== 'NGN' || hasModifiedDom;
      currEventUntil = performance.now() + 350;
      if (isLocalizationActive() || hasModifiedDom) {
        attachObserver();
        scheduleApply(true);
      }
    }
  };

  window.addEventListener(GLOBAL_LANGUAGE_EVENT, onLanguage);
  window.addEventListener(GLOBAL_CURRENCY_EVENT, onCurrency);

  observer = new MutationObserver((mutations) => {
    if (isApplying || (!isLocalizationActive() && !hasModifiedDom)) return;
    let addedCount = 0;
    for (const m of mutations) {
      if (m.type === 'childList' && m.addedNodes.length > 0) {
        for (const n of m.addedNodes) {
          if (n.nodeType === Node.ELEMENT_NODE && SKIP_TAGS.has((n as Element).tagName)) continue;
          pendingRoots.add(n);
          addedCount++;
        }
      } else if (m.type === 'characterData' && m.target) {
        pendingRoots.add(m.target);
        addedCount++;
      }
    }
    if (addedCount > 0) {
      // Never escalate to full document.body scan on regular UI clicks; walk only the mutated subtrees
      if (flushTimer !== null) window.clearTimeout(flushTimer);
      flushTimer = window.setTimeout(() => {
        flushTimer = null;
        flushPendingWalks();
      }, 90);
    }
  });

  if (document.body && isLocalizationActive()) {
    if (activeLang !== 'en') {
      ensureDictionaryLoaded().then(() => {
        attachObserver();
        scheduleApply(true);
      });
    } else {
      attachObserver();
      scheduleApply(true);
    }
  }

  return () => {
    window.removeEventListener(GLOBAL_LANGUAGE_EVENT, onLanguage);
    window.removeEventListener(GLOBAL_CURRENCY_EVENT, onCurrency);
    detachObserver();
    observer = null;
    if (flushTimer !== null) window.clearTimeout(flushTimer);
    if (delayedTimer !== null) window.clearTimeout(delayedTimer);
    pendingRoots.clear();
    fullPassPending = false;
    initialized = false;
  };
}
