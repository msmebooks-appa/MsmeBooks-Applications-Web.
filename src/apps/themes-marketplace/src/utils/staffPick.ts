import { TemplateItem } from '../types/marketplace';

/**
 * Minimum composite internal quality score required to earn the
 * "MsmeBooks Staff Pick" badge across cards and featured showcases.
 */
export const STAFF_PICK_SCORE_THRESHOLD = 92;

/**
 * Returns a template's explicit internal quality score (0-100) or computes a
 * deterministic editorial score from rating, vendor scores, reviews, and adoption.
 */
export function getTemplateInternalScore(template: TemplateItem): number {
  if (typeof template.internalScore === 'number' && Number.isFinite(template.internalScore)) {
    return Math.max(0, Math.min(100, Math.round(template.internalScore)));
  }

  const categoryAvg = template.vendor.categoryScores
    ? (template.vendor.categoryScores.codeQuality +
        template.vendor.categoryScores.designUX +
        template.vendor.categoryScores.supportQuality +
        template.vendor.categoryScores.msmeSync) /
      4
    : template.vendor.rating;

  const ratingPoints = (template.rating / 5) * 48;
  const vendorQualityPoints = (categoryAvg / 5) * 32;
  const adoptionPoints = Math.min(14, Math.log10(Math.max(10, template.downloadsCount + 1)) * 3.8);
  const editorialBonus = (template.staffPick ? 5 : 0) + (template.featured ? 2 : 0);

  return Math.max(
    0,
    Math.min(100, Math.round(ratingPoints + vendorQualityPoints + adoptionPoints + editorialBonus))
  );
}

/**
 * Determines whether a template qualifies for the "MsmeBooks Staff Pick" badge
 * based on a high internal quality score (>= 92) or explicit staffPick curation.
 */
export function isMsmeBooksStaffPick(template: TemplateItem): boolean {
  return Boolean(template.staffPick) || getTemplateInternalScore(template) >= STAFF_PICK_SCORE_THRESHOLD;
}

/**
 * Orders templates so "MsmeBooks Staff Pick" (high internal score) entries always
 * appear first, followed by highest internal score, rating, and downloads.
 */
export function sortStaffPicksFirst(templates: TemplateItem[]): TemplateItem[] {
  return [...templates].sort((a, b) => {
    const aPick = isMsmeBooksStaffPick(a) ? 1 : 0;
    const bPick = isMsmeBooksStaffPick(b) ? 1 : 0;
    if (bPick !== aPick) return bPick - aPick;

    const aScore = getTemplateInternalScore(a);
    const bScore = getTemplateInternalScore(b);
    if (bScore !== aScore) return bScore - aScore;

    if (b.rating !== a.rating) return b.rating - a.rating;
    return b.downloadsCount - a.downloadsCount;
  });
}
