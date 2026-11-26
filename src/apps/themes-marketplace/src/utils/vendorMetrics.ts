import { TemplateItem } from '../types/marketplace';

/**
 * Parses a vendor average response SLA string (e.g. "8 mins", "12 mins", "1.4 hrs")
 * into numeric minutes for consistent badge and availability calculations.
 */
export function parseResponseMinutes(averageResponseTime?: string): number {
  if (!averageResponseTime) return 120;
  const raw = averageResponseTime.toLowerCase().trim();
  const numericMatch = raw.match(/(\d+(?:\.\d+)?)/);
  if (!numericMatch) return 120;

  const value = parseFloat(numericMatch[1]);
  if (Number.isNaN(value)) return 120;

  if (raw.includes('hr') || raw.includes('hour')) {
    return Math.round(value * 60);
  }
  return Math.round(value);
}

/**
 * True when vendor is eligible for the 'Fast-Track Support' pill (< 10 mins SLA).
 */
export function isFastTrackSupport(vendor: TemplateItem['vendor']): boolean {
  return parseResponseMinutes(vendor.averageResponseTime) < 10;
}

/**
 * Resolves live 'Online' dot status:
 * - If Vendor Dashboard toggles global Live Status to 'away', overrides official & live channels to Away.
 * - Otherwise, vendors with < 15 mins SLA or Official Ecosystem partners display Online when global status is 'online'.
 */
export function isVendorLiveOnline(
  vendor: TemplateItem['vendor'],
  globalVendorOnline = true
): boolean {
  if (!globalVendorOnline) return false;
  const mins = parseResponseMinutes(vendor.averageResponseTime);
  return mins < 15 || vendor.id === 'vnd-msmebooks-official' || vendor.id === 'vnd-user-01';
}

/**
 * Extracts numeric vendor satisfaction/success rate percentage (e.g. 99.2).
 */
export function getVendorSuccessRateNumber(vendor: TemplateItem['vendor']): number {
  if (!vendor.satisfactionRate) return 98.5;
  const num = parseFloat(vendor.satisfactionRate.replace(/[^0-9.]/g, ''));
  if (Number.isNaN(num)) return 98.5;
  return Math.min(100, Math.max(50, num));
}

/**
 * Produces a response speed score (0-100) for D3 gauge visualization:
 * Faster response times yield higher radial gauge fill.
 */
export function getResponseSpeedScore(averageResponseTime?: string): number {
  const mins = parseResponseMinutes(averageResponseTime);
  if (mins <= 10) return 98;
  if (mins <= 15) return 94;
  if (mins <= 30) return 88;
  if (mins <= 60) return 82;
  if (mins <= 90) return 76;
  if (mins <= 120) return 70;
  return 62;
}

/**
 * Real-time estimated wait label shown inside Ask the Expert modal.
 */
export function getEstimatedWaitLabel(
  vendor: TemplateItem['vendor'],
  isOnlineNow: boolean
): string {
  const mins = parseResponseMinutes(vendor.averageResponseTime);
  if (isOnlineNow) {
    if (mins < 10) return 'Under 6 mins (Priority Queue)';
    if (mins < 15) return `~${mins} mins (Live Agent Ready)`;
    return '~12 mins (Live Desk Online)';
  }
  return vendor.averageResponseTime
    ? `~${vendor.averageResponseTime} (Queued)`
    : 'Within 2 hrs';
}

export interface Vendor30DayTrustMetrics {
  rolling30DayRating: number;
  isTrustedVendor: boolean;
  reviewsCount: number;
  recentReviewsCount: number;
  thresholdRating: number;
}

function isReviewWithinLast30Days(rawDate: string, now = new Date()): boolean {
  const normalized = rawDate.trim().toLowerCase();
  if (!normalized) return false;
  if (
    normalized.includes('just now') ||
    normalized.includes('today') ||
    normalized.includes('yesterday') ||
    normalized.includes('hour') ||
    normalized.includes('min')
  ) {
    return true;
  }

  const daysMatch = normalized.match(/(\d+)\s*day/);
  if (daysMatch) {
    return Number(daysMatch[1]) <= 30;
  }

  const weeksMatch = normalized.match(/(\d+)\s*week/);
  if (weeksMatch) {
    return Number(weeksMatch[1]) * 7 <= 30;
  }

  const monthsMatch = normalized.match(/(\d+)\s*month/);
  if (monthsMatch) {
    return Number(monthsMatch[1]) <= 1;
  }

  const parsedMs = Date.parse(rawDate);
  if (!Number.isNaN(parsedMs)) {
    const diffDays = (now.getTime() - parsedMs) / 86_400_000;
    return diffDays >= 0 && diffDays <= 30;
  }

  return false;
}

/**
 * Fetches the vendor's rolling 30-day marketplace rating from the vendor profile,
 * catalog template ratings, and verified customer reviews within the past 30 days.
 */
export function getVendor30DayTrustMetrics(
  vendor: TemplateItem['vendor'] | undefined,
  allTemplates: TemplateItem[],
  thresholdRating = 4.5
): Vendor30DayTrustMetrics | null {
  if (!vendor) return null;

  const vendorTemplates = allTemplates.filter((t) => t.vendor.id === vendor.id);
  const templateCount = vendorTemplates.length;
  const totalReviews = vendorTemplates.reduce(
    (sum, t) => sum + (t.reviewsCount || 0),
    0
  );
  const templateRatingAvg =
    templateCount > 0
      ? vendorTemplates.reduce((sum, t) => sum + t.rating, 0) / templateCount
      : vendor.rating;

  const marketplaceBaseAvg = (templateRatingAvg + vendor.rating) / 2;

  const recentReviews = vendorTemplates.flatMap((t) =>
    (t.reviews || []).filter((rev) => isReviewWithinLast30Days(rev.date))
  );

  const rolling30DayRating =
    recentReviews.length > 0
      ? Number(
          (
            marketplaceBaseAvg * 0.65 +
            (recentReviews.reduce((sum, rev) => sum + rev.rating, 0) /
              recentReviews.length) *
              0.35
          ).toFixed(2)
        )
      : Number(marketplaceBaseAvg.toFixed(2));

  return {
    rolling30DayRating,
    isTrustedVendor: Boolean(vendor.verified && rolling30DayRating >= thresholdRating),
    reviewsCount:
      totalReviews > 0
        ? totalReviews
        : Math.max(24, Math.round(vendor.salesCount * 0.04)),
    recentReviewsCount: recentReviews.length,
    thresholdRating,
  };
}

