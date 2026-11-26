const QR_SCAN_STORAGE_KEY = 'msmebooks_qr_scan_counts';

const DEFAULT_TEMPLATE_SCAN_BASELINES: Record<string, number> = {
  'desk:west-africa': 428,
  'desk:east-africa': 319,
  'desk:south-africa': 247,
};

function computeDeterministicBaseline(qrKey: string, seedDownloadsCount = 120): number {
  if (DEFAULT_TEMPLATE_SCAN_BASELINES[qrKey]) {
    return DEFAULT_TEMPLATE_SCAN_BASELINES[qrKey];
  }

  let hash = 0;
  for (let i = 0; i < qrKey.length; i += 1) {
    hash = (hash * 31 + qrKey.charCodeAt(i)) % 10000;
  }

  const popularityBoost = Math.max(18, Math.round(seedDownloadsCount * 0.085));
  return popularityBoost + (hash % 75) + 24;
}

function readPersistedScanIncrements(): Record<string, number> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(QR_SCAN_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    return parsed as Record<string, number>;
  } catch {
    return {};
  }
}

/**
 * Retrieves the mock analytics count for how many times a given WhatsApp QR code
 * has been scanned, combining realistic baseline metrics with local user interactions.
 */
export function getQrScanCount(qrKey: string, seedDownloadsCount = 120): number {
  const baseline = computeDeterministicBaseline(qrKey, seedDownloadsCount);
  const increments = readPersistedScanIncrements();
  const delta = typeof increments[qrKey] === 'number' && increments[qrKey] > 0
    ? Math.floor(increments[qrKey])
    : 0;
  return baseline + delta;
}

/**
 * Increments the persisted scan analytics count for a QR target and returns the updated total.
 */
export function incrementQrScanCount(qrKey: string, seedDownloadsCount = 120): number {
  const increments = readPersistedScanIncrements();
  const currentDelta = typeof increments[qrKey] === 'number' && increments[qrKey] > 0
    ? Math.floor(increments[qrKey])
    : 0;
  const nextIncrements = {
    ...increments,
    [qrKey]: currentDelta + 1,
  };

  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(QR_SCAN_STORAGE_KEY, JSON.stringify(nextIncrements));
    } catch {
      // ignore storage errors in restricted contexts
    }
  }

  return computeDeterministicBaseline(qrKey, seedDownloadsCount) + currentDelta + 1;
}

export function formatScanCount(count: number): string {
  return count.toLocaleString();
}

export type VendorLiveStatus = 'online' | 'away';

export interface VendorLiveStatusSnapshot {
  status: VendorLiveStatus;
  activeAgents: number;
  responseEstimate: string;
  statusLabel: string;
  updatedAt: number;
}

const VENDOR_STATUS_PROFILES: Record<
  string,
  {
    baseStatus: VendorLiveStatus;
    alwaysOn?: boolean;
    onlineAgents: number;
    onlineReply: string;
    awayReply: string;
  }
> = {
  'vnd-hyperion': {
    baseStatus: 'online',
    alwaysOn: true,
    onlineAgents: 3,
    onlineReply: '~4 mins',
    awayReply: '~25 mins',
  },
  'vnd-msmebooks-official': {
    baseStatus: 'online',
    alwaysOn: true,
    onlineAgents: 4,
    onlineReply: '~3 mins',
    awayReply: '~20 mins',
  },
  'vnd-enterprise': {
    baseStatus: 'online',
    onlineAgents: 2,
    onlineReply: '~8 mins',
    awayReply: '~35 mins',
  },
  'vnd-couture': {
    baseStatus: 'away',
    onlineAgents: 2,
    onlineReply: '~12 mins',
    awayReply: '~40 mins',
  },
  'vnd-hospitality': {
    baseStatus: 'online',
    onlineAgents: 2,
    onlineReply: '~10 mins',
    awayReply: '~30 mins',
  },
  'vnd-culinary': {
    baseStatus: 'away',
    onlineAgents: 1,
    onlineReply: '~15 mins',
    awayReply: '~45 mins',
  },
  'desk:west-africa': {
    baseStatus: 'online',
    alwaysOn: true,
    onlineAgents: 5,
    onlineReply: '~5 mins',
    awayReply: '~30 mins',
  },
  'desk:east-africa': {
    baseStatus: 'online',
    onlineAgents: 3,
    onlineReply: '~9 mins',
    awayReply: '~35 mins',
  },
  'desk:south-africa': {
    baseStatus: 'away',
    onlineAgents: 2,
    onlineReply: '~12 mins',
    awayReply: '~45 mins',
  },
};

const VENDOR_LIVE_STATUS_STORAGE_KEY = 'msmebooks_vendor_live_status_overrides';

function readLiveStatusOverrides(): Record<string, VendorLiveStatus> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(VENDOR_LIVE_STATUS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    return parsed as Record<string, VendorLiveStatus>;
  } catch {
    return {};
  }
}

function hashVendorKey(key: string): number {
  let hash = 0;
  for (let i = 0; i < key.length; i += 1) {
    hash = (hash * 31 + key.charCodeAt(i)) % 10007;
  }
  return hash;
}

/**
 * Retrieves the vendor's simulated 'live status' from mock analytics,
 * reflecting per-vendor shift availability and dynamic time-window transitions.
 */
export function getVendorLiveStatusSnapshot(
  vendorKey?: string,
  fallbackStatus: VendorLiveStatus = 'online'
): VendorLiveStatusSnapshot {
  const safeKey = vendorKey?.trim() || 'desk:west-africa';
  const overrides = readLiveStatusOverrides();
  const profile = VENDOR_STATUS_PROFILES[safeKey];
  const hash = hashVendorKey(safeKey);

  // Rotate status slowly every 90s for non-24/7 vendors so live status polling reflects shifts
  const windowBucket = Math.floor(Date.now() / 90_000);
  const rotatedShiftAway =
    profile && !profile.alwaysOn
      ? (windowBucket + (hash % 4)) % 4 === 3
      : !profile && ((hash + windowBucket) % 3 === 2);

  let status: VendorLiveStatus = fallbackStatus;
  if (overrides[safeKey] === 'online' || overrides[safeKey] === 'away') {
    status = overrides[safeKey];
  } else if (profile) {
    if (profile.alwaysOn) {
      status = profile.baseStatus;
    } else if (profile.baseStatus === 'away') {
      // Away-baseline teams come online during 1 out of 4 windows
      status = (windowBucket + (hash % 4)) % 4 === 0 ? 'online' : 'away';
    } else {
      status = rotatedShiftAway ? 'away' : 'online';
    }
  } else {
    status = rotatedShiftAway ? 'away' : fallbackStatus;
  }

  const activeAgents =
    status === 'online'
      ? profile?.onlineAgents ?? ((hash % 3) + 1)
      : 0;

  const responseEstimate =
    status === 'online'
      ? profile?.onlineReply ?? '~10 mins'
      : profile?.awayReply ?? '~40 mins';

  return {
    status,
    activeAgents,
    responseEstimate,
    statusLabel: status === 'online' ? 'Online' : 'Away',
    updatedAt: Date.now(),
  };
}

export function getVendorLiveStatus(
  vendorKey?: string,
  fallbackStatus: VendorLiveStatus = 'online'
): VendorLiveStatus {
  return getVendorLiveStatusSnapshot(vendorKey, fallbackStatus).status;
}

export type SupportResponseTier = 'instant' | 'fast' | 'standard' | 'after_hours';

export interface SupportResponseTimeEstimate {
  isWithinHours: boolean;
  is24x7: boolean;
  tier: SupportResponseTier;
  estimatedReply: string;
  windowLabel: string;
  scheduleSummary: string;
}

const TIMEZONE_UTC_OFFSETS: Record<string, number> = {
  GMT: 0,
  UTC: 0,
  WET: 0,
  WAT: 1,
  CET: 1,
  SAST: 2,
  CAT: 2,
  EET: 2,
  EAT: 3,
};

function parseTimeTokenToMinutes(rawToken: string): number | null {
  const token = rawToken.trim().toLowerCase();
  const twentyFour = token.match(/^(\d{1,2}):(\d{2})$/);
  if (twentyFour) {
    const h = Number(twentyFour[1]);
    const m = Number(twentyFour[2]);
    if (h >= 0 && h <= 24 && m >= 0 && m < 60) {
      return h * 60 + m;
    }
    return null;
  }

  const twelveHour = token.match(/^(\d{1,2})(?::(\d{2}))?\s*(am|pm)$/);
  if (twelveHour) {
    let h = Number(twelveHour[1]);
    const m = twelveHour[2] ? Number(twelveHour[2]) : 0;
    const meridiem = twelveHour[3];
    if (h < 1 || h > 12 || m < 0 || m >= 60) return null;
    if (meridiem === 'am') {
      h = h === 12 ? 0 : h;
    } else {
      h = h === 12 ? 12 : h + 12;
    }
    return h * 60 + m;
  }

  return null;
}

function resolveTimezoneOffsetHours(hoursString: string): number {
  const upper = hoursString.toUpperCase();
  for (const [tz, offset] of Object.entries(TIMEZONE_UTC_OFFSETS)) {
    const regex = new RegExp(`\\b${tz}\\b`);
    if (regex.test(upper)) {
      return offset;
    }
  }
  return 1; // Default to WAT (UTC+1)
}

function isDayWithinSchedule(dayIndex: number, hoursString: string): boolean {
  const lower = hoursString.toLowerCase();
  if (lower.includes('24/7') || lower.includes('daily') || lower.includes('mon–sun') || lower.includes('mon-sun')) {
    return true;
  }
  if (lower.includes('mon–sat') || lower.includes('mon-sat')) {
    return dayIndex >= 1 && dayIndex <= 6;
  }
  if (lower.includes('mon–fri') || lower.includes('mon-fri')) {
    return dayIndex >= 1 && dayIndex <= 5;
  }
  return dayIndex >= 1 && dayIndex <= 6;
}

function formatNormalizedSla(rawSla?: string): string {
  const cleaned = (rawSla || '').trim();
  if (!cleaned) return '';
  return cleaned.startsWith('~') ? cleaned : `~${cleaned}`;
}

/**
 * Computes the vendor support team's estimated response time visually from their
 * supportOperatingHours metadata, regional timezone window, average SLA, and live status.
 */
export function evaluateSupportResponseTime(params: {
  supportOperatingHours?: string;
  averageResponseTime?: string;
  fallbackEstimate?: string;
  liveStatus?: VendorLiveStatus;
  now?: Date;
}): SupportResponseTimeEstimate {
  const {
    supportOperatingHours = 'Mon–Fri · 08:30–18:00 WAT',
    averageResponseTime,
    fallbackEstimate,
    liveStatus = 'online',
    now = new Date(),
  } = params;

  const trimmedHours = supportOperatingHours.trim();
  const is24x7 = /24\/7|24\s*x\s*7/i.test(trimmedHours);
  const normalizedSla = formatNormalizedSla(averageResponseTime);

  if (is24x7) {
    return {
      isWithinHours: true,
      is24x7: true,
      tier: 'instant',
      estimatedReply: normalizedSla || fallbackEstimate || '~5 mins',
      windowLabel: '24/7 Priority Hours',
      scheduleSummary: trimmedHours,
    };
  }

  const tzOffset = resolveTimezoneOffsetHours(trimmedHours);
  const localNow = new Date(now.getTime() + tzOffset * 3_600_000);
  const dayIndex = localNow.getUTCDay();
  const currentMinutes = localNow.getUTCHours() * 60 + localNow.getUTCMinutes();

  const operatingDay = isDayWithinSchedule(dayIndex, trimmedHours);
  const timeRangeMatch = trimmedHours.match(
    /(\d{1,2}(?::\d{2})?\s*(?:am|pm)?)\s*[–-]\s*(\d{1,2}(?::\d{2})?\s*(?:am|pm)?)/i
  );

  let isWithinWindow = operatingDay;
  if (operatingDay && timeRangeMatch) {
    const startMinutes = parseTimeTokenToMinutes(timeRangeMatch[1]);
    const endMinutes = parseTimeTokenToMinutes(timeRangeMatch[2]);
    if (startMinutes !== null && endMinutes !== null) {
      isWithinWindow =
        endMinutes > startMinutes
          ? currentMinutes >= startMinutes && currentMinutes < endMinutes
          : currentMinutes >= startMinutes || currentMinutes < endMinutes;
    }
  }

  if (isWithinWindow) {
    if (liveStatus === 'away') {
      return {
        isWithinHours: true,
        is24x7: false,
        tier: 'standard',
        estimatedReply: fallbackEstimate || normalizedSla || '~30 mins',
        windowLabel: 'Support Hours · High Queue',
        scheduleSummary: trimmedHours,
      };
    }

    const isMinuteSla = Boolean(averageResponseTime && /min/i.test(averageResponseTime));
    return {
      isWithinHours: true,
      is24x7: false,
      tier: 'fast',
      estimatedReply: isMinuteSla
        ? normalizedSla
        : fallbackEstimate || normalizedSla || '~10 mins',
      windowLabel: 'Within Support Hours',
      scheduleSummary: trimmedHours,
    };
  }

  const afterHoursEstimate =
    averageResponseTime && /hr/i.test(averageResponseTime)
      ? `${normalizedSla} (Next window)`
      : '~2–4 hrs (Next open window)';

  return {
    isWithinHours: false,
    is24x7: false,
    tier: 'after_hours',
    estimatedReply: afterHoursEstimate,
    windowLabel: 'Outside Support Hours',
    scheduleSummary: trimmedHours,
  };
}


