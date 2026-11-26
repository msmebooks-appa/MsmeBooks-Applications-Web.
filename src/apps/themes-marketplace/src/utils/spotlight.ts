import { TemplateItem } from '../types/marketplace';
import { getTemplateInternalScore, isMsmeBooksStaffPick } from './staffPick';

export interface SpotlightVendorEntry {
  vendor: TemplateItem['vendor'];
  templates: TemplateItem[];
  featuredTemplates: TemplateItem[];
  totalReviews: number;
  totalDownloads: number;
  avgScore: number;
  responseTime: string;
}

export function getSpotlightVendors(
  catalogTemplates: TemplateItem[]
): SpotlightVendorEntry[] {
  const grouped = new Map<
    string,
    {
      vendor: TemplateItem['vendor'];
      templates: TemplateItem[];
      totalReviews: number;
      totalDownloads: number;
    }
  >();

  catalogTemplates.forEach((tpl) => {
    const existing = grouped.get(tpl.vendor.id);
    if (existing) {
      existing.templates.push(tpl);
      existing.totalReviews += tpl.reviewsCount || 0;
      existing.totalDownloads += tpl.downloadsCount || 0;
    } else {
      grouped.set(tpl.vendor.id, {
        vendor: tpl.vendor,
        templates: [tpl],
        totalReviews: tpl.reviewsCount || 0,
        totalDownloads: tpl.downloadsCount || 0,
      });
    }
  });

  return Array.from(grouped.values())
    .map((entry) => {
      const sortedTemplates = [...entry.templates].sort((a, b) => {
        const aPick = isMsmeBooksStaffPick(a) ? 1 : 0;
        const bPick = isMsmeBooksStaffPick(b) ? 1 : 0;
        if (bPick !== aPick) return bPick - aPick;

        const aScore = getTemplateInternalScore(a);
        const bScore = getTemplateInternalScore(b);
        if (bScore !== aScore) return bScore - aScore;

        const aPriority = (a.featured ? 2 : 0) + (a.bestSeller ? 1 : 0);
        const bPriority = (b.featured ? 2 : 0) + (b.bestSeller ? 1 : 0);
        if (bPriority !== aPriority) return bPriority - aPriority;
        if (b.rating !== a.rating) return b.rating - a.rating;
        return b.downloadsCount - a.downloadsCount;
      });

      const templateRatingAvg =
        sortedTemplates.reduce((sum, item) => sum + item.rating, 0) /
        Math.max(1, sortedTemplates.length);

      return {
        vendor: entry.vendor,
        templates: sortedTemplates,
        featuredTemplates: sortedTemplates.slice(0, 3),
        totalReviews: entry.totalReviews,
        totalDownloads: entry.totalDownloads,
        avgScore: Number(((entry.vendor.rating + templateRatingAvg) / 2).toFixed(2)),
        responseTime: entry.vendor.averageResponseTime || '1.8 hrs',
      };
    })
    .sort((a, b) => {
      if (b.vendor.rating !== a.vendor.rating) return b.vendor.rating - a.vendor.rating;
      return b.vendor.salesCount - a.vendor.salesCount;
    });
}
