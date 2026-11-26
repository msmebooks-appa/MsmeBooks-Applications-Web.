import { BillingCycle } from '../types';

export interface SharedBundlePayload {
  v: 1;
  m: string[]; // Selected module IDs
  t?: string; // Business type id
  u?: number; // Users
  b?: number; // Branches
  w?: number; // Warehouses
  c?: BillingCycle; // Billing cycle
  cur?: string; // Currency code
  exp?: number; // Expiration epoch ms (temporary link)
}

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64UrlToBytes(base64Url: string): Uint8Array {
  const normalized = base64Url.replace(/-/g, '+').replace(/_/g, '/');
  const padLength = (4 - (normalized.length % 4)) % 4;
  const padded = normalized + '='.repeat(padLength);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

export function encodeBundleToBase64(input: {
  moduleIds: string[];
  businessTypeId?: string;
  users?: number;
  branches?: number;
  warehouses?: number;
  billingCycle?: BillingCycle;
  currencyCode?: string;
}): string {
  const payload: SharedBundlePayload = {
    v: 1,
    m: Array.from(new Set(input.moduleIds)),
    t: input.businessTypeId,
    u: input.users,
    b: input.branches,
    w: input.warehouses,
    c: input.billingCycle,
    cur: input.currencyCode,
    exp: Date.now() + SEVEN_DAYS_MS,
  };
  const json = JSON.stringify(payload);
  const bytes = new TextEncoder().encode(json);
  return bytesToBase64Url(bytes);
}

export function buildBundleShareUrl(
  input: Parameters<typeof encodeBundleToBase64>[0]
): { url: string; encoded: string; expiresAt: Date } {
  const encoded = encodeBundleToBase64(input);
  const expiresAt = new Date(Date.now() + SEVEN_DAYS_MS);
  if (typeof window === 'undefined') {
    return {
      url: `?bundle=${encoded}#package-builder`,
      encoded,
      expiresAt,
    };
  }
  const urlObj = new URL(window.location.href);
  urlObj.searchParams.set('bundle', encoded);
  urlObj.hash = 'package-builder';
  return {
    url: urlObj.toString(),
    encoded,
    expiresAt,
  };
}

export function decodeBundleFromBase64(
  encoded: string
): { payload: SharedBundlePayload | null; isExpired: boolean } {
  try {
    if (!encoded || encoded.length > 8192) {
      return { payload: null, isExpired: false };
    }
    const bytes = base64UrlToBytes(encoded.trim());
    const json = new TextDecoder().decode(bytes);
    const parsed = JSON.parse(json) as Partial<SharedBundlePayload>;
    if (!parsed || !Array.isArray(parsed.m)) {
      return { payload: null, isExpired: false };
    }
    const cleanIds = parsed.m.filter((id): id is string => typeof id === 'string' && id.length > 0);
    if (cleanIds.length === 0) {
      return { payload: null, isExpired: false };
    }
    const isExpired = typeof parsed.exp === 'number' && Date.now() > parsed.exp;
    return {
      payload: {
        v: 1,
        m: Array.from(new Set(cleanIds)),
        t: typeof parsed.t === 'string' ? parsed.t : undefined,
        u: typeof parsed.u === 'number' && parsed.u >= 1 ? Math.min(1000, Math.round(parsed.u)) : undefined,
        b: typeof parsed.b === 'number' && parsed.b >= 1 ? Math.min(500, Math.round(parsed.b)) : undefined,
        w: typeof parsed.w === 'number' && parsed.w >= 0 ? Math.min(500, Math.round(parsed.w)) : undefined,
        c: parsed.c === 'annual' || parsed.c === 'monthly' ? parsed.c : undefined,
        cur: typeof parsed.cur === 'string' ? parsed.cur : undefined,
        exp: typeof parsed.exp === 'number' ? parsed.exp : undefined,
      },
      isExpired,
    };
  } catch {
    return { payload: null, isExpired: false };
  }
}

export function extractBundleParamFromUrl(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    const searchParams = new URLSearchParams(window.location.search);
    const fromQuery = searchParams.get('bundle');
    if (fromQuery) return fromQuery;

    if (window.location.hash.includes('bundle=')) {
      const hashQuery = window.location.hash.split('bundle=')[1]?.split('&')[0];
      return hashQuery ? decodeURIComponent(hashQuery) : null;
    }
    return null;
  } catch {
    return null;
  }
}
