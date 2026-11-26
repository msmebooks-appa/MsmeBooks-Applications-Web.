import {
  MarketplaceCategory,
  PurchasedProduct,
  TemplateItem,
} from '../types/marketplace';

export type RecommendationReasonType =
  | 'industry'
  | 'adjacent-industry'
  | 'category'
  | 'tag'
  | 'popular';

export interface RecommendedTemplateEntry {
  template: TemplateItem;
  score: number;
  reasonType: RecommendationReasonType;
  matchedLabel: string;
  basedOnTitle?: string;
}

export interface PurchasedIndustrySummary {
  industry: string;
  count: number;
  sourceTitles: string[];
}

const CATEGORY_LABELS: Record<string, string> = {
  all: 'All Categories',
  'website-themes': 'Website Themes',
  'ecommerce-templates': 'Ecommerce & POS',
  'booking-templates': 'Booking & Hospitality',
  'business-templates': 'Business & VAT',
  'digital-assets': 'Digital Assets',
};

const ADJACENT_INDUSTRY_GRAPH: Record<string, string[]> = {
  'Retail & Supermarket': [
    'Restaurant & Food',
    'Electronics & Gadgets',
    'Logistics & Transportation',
    'Fashion & Apparel',
  ],
  'Fashion & Apparel': ['Beauty & Spa', 'Retail & Supermarket', 'Portfolio & Agency'],
  'Electronics & Gadgets': ['Retail & Supermarket', 'Logistics & Transportation'],
  'Restaurant & Food': ['Hotel & Hospitality', 'Retail & Supermarket', 'Booking & Appointments'],
  'Hotel & Hospitality': ['Restaurant & Food', 'Booking & Appointments', 'Beauty & Spa'],
  'Booking & Appointments': ['Beauty & Spa', 'Hotel & Hospitality', 'Healthcare & Pharmacy'],
  'Real Estate': ['Construction & Engineering', 'Professional Services'],
  'Beauty & Spa': ['Booking & Appointments', 'Fashion & Apparel', 'Healthcare & Pharmacy'],
  'Healthcare & Pharmacy': ['Booking & Appointments', 'Retail & Supermarket'],
  'Professional Services': ['Education & Training', 'Portfolio & Agency', 'Real Estate'],
  'Construction & Engineering': ['Real Estate', 'Logistics & Transportation'],
  'Logistics & Transportation': ['Retail & Supermarket', 'Construction & Engineering'],
  'Education & Training': ['Professional Services', 'Booking & Appointments'],
  'Portfolio & Agency': ['Professional Services', 'Fashion & Apparel'],
};

/**
 * Extracts distinct industries derived from the user's purchased templates,
 * ordered by purchase count and recency.
 */
export function getPurchasedIndustryProfile(
  allTemplates: TemplateItem[],
  purchasedProducts: PurchasedProduct[]
): PurchasedIndustrySummary[] {
  const byIndustry = new Map<string, PurchasedIndustrySummary>();

  purchasedProducts.forEach((purchase) => {
    const matched = allTemplates.find((tpl) => tpl.id === purchase.templateId);
    if (!matched) return;

    const existing = byIndustry.get(matched.industry);
    if (existing) {
      existing.count += 1;
      if (!existing.sourceTitles.includes(matched.title)) {
        existing.sourceTitles.push(matched.title);
      }
    } else {
      byIndustry.set(matched.industry, {
        industry: matched.industry,
        count: 1,
        sourceTitles: [matched.title],
      });
    }
  });

  return Array.from(byIndustry.values()).sort((a, b) => b.count - a.count);
}

/**
 * Computes template recommendations driven primarily by the customer's
 * purchased industry profile, adjacent complementary industries, categories,
 * shared modules, and tags.
 */
export function getRecommendedTemplates(
  allTemplates: TemplateItem[],
  purchasedProducts: PurchasedProduct[],
  limit = 9,
  focusIndustry?: string | null
): RecommendedTemplateEntry[] {
  const purchasedIds = new Set(purchasedProducts.map((p) => p.templateId));
  const purchasedTemplates = purchasedProducts
    .map((purchase) => allTemplates.find((tpl) => tpl.id === purchase.templateId))
    .filter((tpl): tpl is TemplateItem => Boolean(tpl));

  const categoryWeights = new Map<MarketplaceCategory, number>();
  const industryWeights = new Map<string, number>();
  const adjacentIndustrySources = new Map<string, { weight: number; sourceIndustry: string; sourceTitle: string }>();
  const tagWeights = new Map<string, number>();
  const moduleWeights = new Map<string, number>();

  purchasedTemplates.forEach((tpl) => {
    if (focusIndustry && tpl.industry !== focusIndustry) return;

    categoryWeights.set(tpl.category, (categoryWeights.get(tpl.category) || 0) + 1);
    industryWeights.set(tpl.industry, (industryWeights.get(tpl.industry) || 0) + 1);

    (ADJACENT_INDUSTRY_GRAPH[tpl.industry] || []).forEach((adjInd, idx) => {
      const bonus = Math.max(0.4, 1 - idx * 0.2);
      const prev = adjacentIndustrySources.get(adjInd);
      if (!prev || bonus > prev.weight) {
        adjacentIndustrySources.set(adjInd, {
          weight: (prev?.weight || 0) + bonus,
          sourceIndustry: tpl.industry,
          sourceTitle: tpl.title,
        });
      }
    });

    tpl.tags?.forEach((tag) => {
      tagWeights.set(tag, (tagWeights.get(tag) || 0) + 1);
    });
    tpl.compatibleModules?.forEach((mod) => {
      moduleWeights.set(mod, (moduleWeights.get(mod) || 0) + 1);
    });
  });

  const candidates = allTemplates.filter((tpl) => !purchasedIds.has(tpl.id));
  const pool = candidates.length > 0 ? candidates : allTemplates;

  const scored: RecommendedTemplateEntry[] = pool.map((tpl) => {
    const directIndustryWeight = industryWeights.get(tpl.industry) || 0;
    const adjacentMatch = adjacentIndustrySources.get(tpl.industry);
    const categoryWeight = categoryWeights.get(tpl.category) || 0;

    const matchedTags = (tpl.tags || []).filter((tag) => (tagWeights.get(tag) || 0) > 0);
    const tagScore = matchedTags.reduce((sum, tag) => sum + (tagWeights.get(tag) || 0) * 1.4, 0);

    const matchedModules = (tpl.compatibleModules || []).filter(
      (mod) => (moduleWeights.get(mod) || 0) > 0
    );
    const moduleScore = matchedModules.length * 1.1;

    const industryScore = directIndustryWeight * 8;
    const adjacentScore = directIndustryWeight === 0 && adjacentMatch ? adjacentMatch.weight * 5.2 : 0;
    const categoryScore = categoryWeight * 3.5;
    const popularityTieBreaker = tpl.rating * 0.4 + Math.min(tpl.downloadsCount / 10000, 1);

    const totalScore =
      industryScore + adjacentScore + categoryScore + tagScore + moduleScore + popularityTieBreaker;

    let reasonType: RecommendationReasonType = 'popular';
    let matchedLabel: string = tpl.industry;
    let basedOnTitle: string | undefined;

    if (industryScore > 0) {
      reasonType = 'industry';
      matchedLabel = tpl.industry;
      basedOnTitle = purchasedTemplates.find((p) => p.industry === tpl.industry)?.title;
    } else if (adjacentScore > 0 && adjacentMatch) {
      reasonType = 'adjacent-industry';
      matchedLabel = `${adjacentMatch.sourceIndustry} → ${tpl.industry}`;
      basedOnTitle = adjacentMatch.sourceTitle;
    } else if (categoryScore > 0) {
      reasonType = 'category';
      matchedLabel = CATEGORY_LABELS[tpl.category] || tpl.category;
      basedOnTitle = purchasedTemplates.find((p) => p.category === tpl.category)?.title;
    } else if (matchedTags.length > 0) {
      reasonType = 'tag';
      matchedLabel = matchedTags[0];
      basedOnTitle = purchasedTemplates.find((p) => p.tags?.includes(matchedTags[0]))?.title;
    }

    return {
      template: tpl,
      score: totalScore,
      reasonType,
      matchedLabel,
      basedOnTitle,
    };
  });

  return scored.sort((a, b) => b.score - a.score).slice(0, limit);
}
