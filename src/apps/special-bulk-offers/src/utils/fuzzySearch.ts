import { BusinessModule } from '../types';

/**
 * Semantic intent synonyms so predictive search understands user goals
 * (e.g. searching "invoicing" surfaces accounting, tax, e-invoicing, quotations, receipts).
 */
const INTENT_SYNONYMS: Record<string, string[]> = {
  invoicing: ['accounting', 'tax', 'vat', 'quotation', 'proforma', 'receivable', 'zatca', 'firs', 'receipt', 'billing'],
  invoice: ['accounting', 'tax', 'vat', 'quotation', 'receivable', 'billing'],
  billing: ['accounting', 'invoice', 'subscription', 'recurring', 'annuity', 'retainer', 'receivable'],
  tax: ['vat', 'wht', 'firs', 'zatca', 'nrs', 'kra', 'gra', 'fbr', 'compliance', 'e-invoicing'],
  vat: ['tax', 'firs', 'wht', 'accounting', 'compliance'],
  stock: ['inventory', 'warehouse', 'transfer', 'expiry', 'batch', 'serial', 'reorder', 'barcode'],
  inventory: ['stock', 'warehouse', 'expiry', 'counting', 'barcode', 'reorder', 'damage'],
  warehouse: ['inventory', 'stock', 'transfer', 'multi-branch', 'bin', 'qr', 'ai assistant'],
  pos: ['cashier', 'retail', 'supermarket', 'pharmacy', 'restaurant', 'bakery', 'grocery', 'receipt', 'checkout'],
  cashier: ['pos', 'retail', 'receipt', 'split tender', 'barcode'],
  payroll: ['salary', 'payslip', 'paye', 'pension', 'hr', 'employee', 'attendance', 'leave'],
  hr: ['employee', 'payroll', 'attendance', 'leave', 'appraisal', 'recruitment', 'shift'],
  whatsapp: ['sms', 'messaging', 'communication', 'chat', 'notification', 'twilio', 'cloud api'],
  sms: ['whatsapp', 'twilio', 'sinch', 'textlocal', 'africas talking', 'broadcast', 'otp'],
  security: ['2fa', 'authenticator', 'sso', 'captcha', 'login', 'device', 'backup', 'audit'],
  login: ['sso', 'google', 'microsoft', 'github', 'slack', 'facebook', 'outlook', '2fa'],
  auth: ['2fa', 'sso', 'google authenticator', 'login', 'captcha', 'security'],
  payment: ['paystack', 'flutterwave', 'stripe', 'paypal', 'bank', 'mobile money', 'm-pesa', 'checkout'],
  ecommerce: ['shopify', 'woocommerce', 'jumia', 'tiktok', 'online store', 'website', 'catalog'],
  chat: ['slack', 'telegram', 'discord', 'tawk', 'live chat', 'whatsapp', 'rocket chat'],
  support: ['helpdesk', 'ticket', '24/7', 'success manager', 'consulting', 'sla'],
  calendar: ['schedule', 'appointment', 'google calendar', 'outlook', 'meeting', 'zoom', 'meet'],
  ai: ['copilot', 'forecasting', 'assistant', 'ocr', 'standard ai', 'reports'],
};

export interface PopularSearchChip {
  term: string;
  tag: string;
  trendCount: string;
}

export const COMMUNITY_POPULAR_SEARCHES: PopularSearchChip[] = [
  { term: 'invoicing', tag: 'Accounting + Tax', trendCount: '2.4k/wk' },
  { term: 'WhatsApp', tag: 'Messaging', trendCount: '1.9k/wk' },
  { term: 'POS', tag: 'Retail & Bakery', trendCount: '1.7k/wk' },
  { term: 'Expiry', tag: 'Free Inventory', trendCount: '1.5k/wk' },
  { term: '2FA', tag: 'Security & SSO', trendCount: '1.3k/wk' },
  { term: 'Payroll', tag: 'Free Core HR', trendCount: '1.2k/wk' },
  { term: 'Paystack', tag: 'Payments', trendCount: '1.1k/wk' },
  { term: 'ZATCA', tag: 'E-Invoicing', trendCount: '980/wk' },
];

/**
 * Lightweight bounded Levenshtein distance for typo-tolerant matching.
 */
function editDistance(a: string, b: string): number {
  if (a === b) return 0;
  if (Math.abs(a.length - b.length) > 2) return 99;
  const m = a.length;
  const n = b.length;
  const dp: number[] = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) {
    let prev = dp[0];
    dp[0] = i;
    for (let j = 1; j <= n; j++) {
      const temp = dp[j];
      if (a[i - 1] === b[j - 1]) {
        dp[j] = prev;
      } else {
        dp[j] = 1 + Math.min(prev, dp[j], dp[j - 1]);
      }
      prev = temp;
    }
  }
  return dp[n];
}

function subsequenceMatch(query: string, target: string): boolean {
  if (query.length < 3) return false;
  let qi = 0;
  for (let ti = 0; ti < target.length && qi < query.length; ti++) {
    if (target[ti] === query[qi]) qi++;
  }
  return qi === query.length;
}

export function getIntentExpandedTerms(rawQuery: string): string[] {
  const q = rawQuery.trim().toLowerCase();
  if (!q) return [];
  const words = q.split(/\s+/).filter(Boolean);
  const expanded = new Set<string>();
  words.forEach((word) => {
    Object.entries(INTENT_SYNONYMS).forEach(([key, syns]) => {
      if (key === word || key.startsWith(word) || (word.length >= 4 && editDistance(word, key) <= 1)) {
        syns.forEach((s) => expanded.add(s));
      }
    });
  });
  return Array.from(expanded);
}

/**
 * Computes a predictive relevance score for a BusinessModule.
 * Returns 0 when the module does not match at all.
 */
export function scoreModuleSearch(module: BusinessModule, rawQuery: string): number {
  const q = rawQuery.trim().toLowerCase();
  if (!q) return 1;

  const nameLower = module.name.toLowerCase();
  const catLower = module.category.toLowerCase();
  const shortLower = module.shortDescription.toLowerCase();
  const fullLower = (module.fullDescription || '').toLowerCase();
  const featuresLower = (module.keyFeatures || []).join(' ').toLowerCase();
  const industryLower = (module.industry || '').toLowerCase();
  const subGroupLower = (module.subGroup || '').toLowerCase();
  const regionLower = (module.region || '').toLowerCase();
  const countriesLower = (module.supportedCountries || []).join(' ').toLowerCase();
  const currenciesLower = (module.supportedCurrencies || []).join(' ').toLowerCase();
  const combinedText = `${nameLower} ${catLower} ${shortLower} ${fullLower} ${featuresLower} ${industryLower} ${subGroupLower} ${regionLower} ${countriesLower} ${currenciesLower}`;

  let score = 0;

  // Exact & prefix matches on title
  if (nameLower === q) score += 120;
  else if (nameLower.startsWith(q)) score += 95;
  else if (nameLower.includes(q)) score += 75;

  // Direct phrase matches on category / features / region / countries / currencies / description
  if (catLower.includes(q)) score += 45;
  if (industryLower.includes(q)) score += 45;
  if (subGroupLower.includes(q)) score += 40;
  if (regionLower.includes(q) || countriesLower.includes(q) || currenciesLower.includes(q)) score += 42;
  if (featuresLower.includes(q)) score += 38;
  if (shortLower.includes(q)) score += 32;
  if (fullLower.includes(q)) score += 20;

  // Token & typo-tolerant fuzzy match
  const queryTokens = q.split(/\s+/).filter(Boolean);
  const nameWords = nameLower.split(/[\s/,&-]+/).filter(Boolean);

  if (score === 0 && queryTokens.length > 0) {
    let matchedTokens = 0;
    queryTokens.forEach((tok) => {
      if (combinedText.includes(tok)) {
        matchedTokens += 1;
        score += 24;
      } else if (tok.length >= 4) {
        const fuzzyHit = nameWords.some((nw) => nw.length >= 4 && editDistance(tok, nw) <= (tok.length >= 6 ? 2 : 1));
        if (fuzzyHit) {
          matchedTokens += 1;
          score += 28;
        } else if (subsequenceMatch(tok, nameLower)) {
          matchedTokens += 1;
          score += 18;
        }
      }
    });
    if (matchedTokens === 0) score = 0;
  }

  // Semantic intent expansion (e.g. 'invoicing' -> accounting & tax)
  const intentTerms = getIntentExpandedTerms(q);
  if (intentTerms.length > 0) {
    let intentHits = 0;
    intentTerms.forEach((syn) => {
      if (nameLower.includes(syn)) intentHits += 2;
      else if (
        catLower.includes(syn) ||
        shortLower.includes(syn) ||
        featuresLower.includes(syn) ||
        countriesLower.includes(syn)
      ) {
        intentHits += 1;
      }
    });
    if (intentHits > 0) {
      score += Math.min(42, intentHits * 11);
    }
  }

  // Popularity tie-breaker nudge
  if (score > 0 && module.isPopular) {
    score += 4;
  }

  return score;
}

export type SearchMatchField =
  | 'Title'
  | 'Category'
  | 'Feature'
  | 'Description'
  | 'Industry'
  | 'Coverage'
  | 'Specs';

export interface ModuleSearchMatchInfo {
  /** Direct search phrase & individual typed terms (plus typo-matched title words) */
  directHighlightTerms: string[];
  /** Related semantic synonym terms that actually appeared in this module */
  intentHighlightTerms: string[];
  /** Fields where a match was detected */
  matchedFields: SearchMatchField[];
  /** Classification of the primary match type */
  matchType: 'exact' | 'direct' | 'fuzzy' | 'intent';
  /** Human-readable explanation of why this module appeared */
  reasonSummary: string;
  /** Indices of module.keyFeatures that matched so they can be prioritized in card view */
  matchingFeatureIndices: number[];
  /** Optional excerpt from fullDescription when match isn't already in shortDescription/name */
  fullSpecsSnippet: string | null;
}

function buildExcerptAroundTerm(source: string, term: string, radius = 48): string | null {
  const lower = source.toLowerCase();
  const idx = lower.indexOf(term.toLowerCase());
  if (idx === -1) return null;
  const start = Math.max(0, idx - radius);
  const end = Math.min(source.length, idx + term.length + radius);
  let excerpt = source.slice(start, end).trim();
  if (start > 0) excerpt = `…${excerpt}`;
  if (end < source.length) excerpt = `${excerpt}…`;
  return excerpt;
}

/**
 * Analyzes why a BusinessModule matches a search query, returning exact highlight terms,
 * matched fields, prioritized key-feature indices, and a concise explanation label.
 */
export function analyzeModuleSearchMatch(
  module: BusinessModule,
  rawQuery: string
): ModuleSearchMatchInfo | null {
  const trimmed = rawQuery.trim();
  if (!trimmed) return null;
  const q = trimmed.toLowerCase();
  const tokens = Array.from(
    new Set([trimmed, ...trimmed.split(/\s+/).filter((tok) => tok.length >= 2)])
  );
  const lowerTokens = tokens.map((t) => t.toLowerCase());

  const nameLower = module.name.toLowerCase();
  const catLower = `${module.category} ${module.subGroup || ''}`.toLowerCase();
  const shortLower = module.shortDescription.toLowerCase();
  const fullText = module.fullDescription || '';
  const fullLower = fullText.toLowerCase();
  const industryLower = (module.industry || '').toLowerCase();
  const coverageLower = [
    module.region || '',
    ...(module.supportedCountries || []),
    ...(module.supportedCurrencies || []),
  ]
    .join(' ')
    .toLowerCase();

  const directHighlightSet = new Set<string>();
  const intentHighlightSet = new Set<string>();
  const matchedFieldsSet = new Set<SearchMatchField>();
  const matchingFeatureIndices: number[] = [];

  let hasDirectHit = false;
  let hasFuzzyHit = false;

  // 1. Check direct typed terms across fields
  lowerTokens.forEach((tok, tokIdx) => {
    const rawTok = tokens[tokIdx];
    let tokMatchedDirectly = false;

    if (nameLower.includes(tok)) {
      matchedFieldsSet.add('Title');
      tokMatchedDirectly = true;
    }
    if (catLower.includes(tok)) {
      matchedFieldsSet.add('Category');
      tokMatchedDirectly = true;
    }
    if (shortLower.includes(tok)) {
      matchedFieldsSet.add('Description');
      tokMatchedDirectly = true;
    }
    if (industryLower.includes(tok)) {
      matchedFieldsSet.add('Industry');
      tokMatchedDirectly = true;
    }
    if (coverageLower.includes(tok)) {
      matchedFieldsSet.add('Coverage');
      tokMatchedDirectly = true;
    }
    if (fullLower.includes(tok)) {
      matchedFieldsSet.add('Specs');
      tokMatchedDirectly = true;
    }

    (module.keyFeatures || []).forEach((feat, fIdx) => {
      if (feat.toLowerCase().includes(tok)) {
        matchedFieldsSet.add('Feature');
        if (!matchingFeatureIndices.includes(fIdx)) {
          matchingFeatureIndices.push(fIdx);
        }
        tokMatchedDirectly = true;
      }
    });

    if (tokMatchedDirectly) {
      hasDirectHit = true;
      directHighlightSet.add(rawTok);
    } else if (tok.length >= 4) {
      // Fuzzy / typo match against individual words in the module title
      const rawWords = module.name.split(/[\s/,&-]+/).filter(Boolean);
      rawWords.forEach((w) => {
        const wl = w.toLowerCase();
        if (
          (wl.length >= 4 && editDistance(tok, wl) <= (tok.length >= 6 ? 2 : 1)) ||
          subsequenceMatch(tok, wl)
        ) {
          hasFuzzyHit = true;
          matchedFieldsSet.add('Title');
          directHighlightSet.add(w);
        }
      });
    }
  });

  // 2. Check semantic intent synonyms that actually appear on this module
  const intentTerms = getIntentExpandedTerms(q);
  const matchedIntentTerms: string[] = [];

  intentTerms.forEach((syn) => {
    const synLower = syn.toLowerCase();
    if (lowerTokens.includes(synLower)) return;

    let synHit = false;
    if (nameLower.includes(synLower)) {
      matchedFieldsSet.add('Title');
      synHit = true;
    }
    if (catLower.includes(synLower)) {
      matchedFieldsSet.add('Category');
      synHit = true;
    }
    if (shortLower.includes(synLower)) {
      matchedFieldsSet.add('Description');
      synHit = true;
    }
    if (coverageLower.includes(synLower)) {
      matchedFieldsSet.add('Coverage');
      synHit = true;
    }
    (module.keyFeatures || []).forEach((feat, fIdx) => {
      if (feat.toLowerCase().includes(synLower)) {
        matchedFieldsSet.add('Feature');
        if (!matchingFeatureIndices.includes(fIdx)) {
          matchingFeatureIndices.push(fIdx);
        }
        synHit = true;
      }
    });
    if (fullLower.includes(synLower)) {
      matchedFieldsSet.add('Specs');
      synHit = true;
    }

    if (synHit) {
      matchedIntentTerms.push(syn);
      intentHighlightSet.add(syn);
    }
  });

  const matchedFields = Array.from(matchedFieldsSet);
  const matchType: ModuleSearchMatchInfo['matchType'] =
    nameLower === q
      ? 'exact'
      : hasDirectHit
        ? 'direct'
        : hasFuzzyHit
          ? 'fuzzy'
          : 'intent';

  // Extract a fullDescription snippet only when Specs matched and Title/Description didn't already show the hit
  let fullSpecsSnippet: string | null = null;
  if (
    matchedFieldsSet.has('Specs') &&
    !matchedFieldsSet.has('Title') &&
    !matchedFieldsSet.has('Description') &&
    fullText
  ) {
    const candidateTerms = [...Array.from(directHighlightSet), ...matchedIntentTerms];
    for (const term of candidateTerms) {
      const snippet = buildExcerptAroundTerm(fullText, term);
      if (snippet) {
        fullSpecsSnippet = snippet;
        break;
      }
    }
  }

  let reasonSummary = '';
  if (matchType === 'exact') {
    reasonSummary = 'Exact title match';
  } else if (matchType === 'fuzzy') {
    reasonSummary = `Close spelling match in Title`;
  } else if (matchType === 'intent') {
    const topSyns = matchedIntentTerms.slice(0, 3).join(', ');
    reasonSummary = topSyns
      ? `Related to "${trimmed}" via ${topSyns}`
      : `Related workflow match for "${trimmed}"`;
  } else if (matchedFields.length > 0) {
    reasonSummary = `Matched in ${matchedFields.slice(0, 3).join(' · ')}`;
    if (matchedIntentTerms.length > 0) {
      reasonSummary += ` (+ related: ${matchedIntentTerms.slice(0, 2).join(', ')})`;
    }
  } else {
    reasonSummary = `Matched "${trimmed}"`;
  }

  return {
    directHighlightTerms: Array.from(directHighlightSet),
    intentHighlightTerms: Array.from(intentHighlightSet),
    matchedFields,
    matchType,
    reasonSummary,
    matchingFeatureIndices,
    fullSpecsSnippet,
  };
}

