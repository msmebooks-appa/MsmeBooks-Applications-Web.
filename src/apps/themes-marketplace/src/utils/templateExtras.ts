import {
  Industry,
  TemplateItem,
  TemplateSpecialOffer,
  TemplateVersionEntry,
} from '../types/marketplace';

const CORE_CERTIFIED_MODULES = ['POS', 'Accounting', 'Inventory', 'Invoicing'];

export interface TechStackGroup {
  id: 'modules' | 'frameworks' | 'payments';
  label: string;
  items: {
    label: string;
    searchTag: string;
    kind: 'module' | 'plugin' | 'api';
  }[];
}

export interface VendorAiSuggestion {
  suggestedTags: string[];
  suggestedModules: string[];
  rationale: string;
}

/**
 * Checks whether a template is Mobile-Optimized based on tags, features, or responsive spec.
 */
export function isMobileOptimizedTemplate(template: TemplateItem): boolean {
  const tagHit = (template.tags ?? []).some((tg) =>
    /mobile|responsive|touch|qr-ordering|pwa/i.test(tg)
  );
  const featureHit = (template.features ?? []).some((feat) =>
    /mobile|touch|tablet|responsive|android|smartphone/i.test(feat)
  );
  return tagHit || featureHit;
}

/**
 * Checks whether a template includes core MsmeBooks Pro enterprise modules
 * such as POS, Accounting, Inventory, or Invoicing.
 */
export function getProModuleCertification(template: TemplateItem): {
  certified: boolean;
  label: string;
  matchedCoreModules: string[];
} {
  const modules = template.compatibleModules ?? [];
  const matched = CORE_CERTIFIED_MODULES.filter((core) =>
    modules.some((mod) => mod.toLowerCase().includes(core.toLowerCase()))
  );
  if (matched.length === 0) {
    return { certified: false, label: '', matchedCoreModules: [] };
  }
  const hasPosOrAccounting =
    matched.includes('POS') || matched.includes('Accounting');
  return {
    certified: true,
    label: hasPosOrAccounting ? 'MsmeBooks Pro Ready' : 'Module Certified',
    matchedCoreModules: matched,
  };
}

/**
 * Determines whether a template aligns with the user's past purchase industry data.
 */
export function isAiRecommendedForBuyer(
  template: TemplateItem,
  purchasedIndustries: Industry[],
  purchasedTemplateIds: string[] = []
): boolean {
  if (purchasedTemplateIds.includes(template.id)) return false;
  if (purchasedIndustries.length === 0) return false;

  if (purchasedIndustries.includes(template.industry)) {
    return true;
  }

  // Complementary financial & cross-industry suites aligned with existing retail/operations buyers
  if (
    template.industry === 'All Industries' &&
    template.rating >= 4.9 &&
    template.compatibleModules.some((m) =>
      ['MsmeBooks Accounting', 'MsmeBooks Invoicing', 'MsmeBooks POS'].includes(m)
    )
  ) {
    return true;
  }

  return false;
}

/**
 * Returns vendor usage & deployment best-practice tips for a template.
 */
export function getTemplateUsageTips(template: TemplateItem): string[] {
  if (template.usageTips && template.usageTips.length > 0) return template.usageTips;
  if (template.tips && template.tips.length > 0) return template.tips;

  const primaryMod = template.compatibleModules[0] || 'MsmeBooks Workspace';
  return [
    `Bind ${primaryMod} before publishing custom domain DNS so live SKUs and pricing stay synchronized automatically.`,
    `Configure regional tax/VAT defaults and enable at least two local payment rails (e.g., Paystack + M-Pesa STK or Ozow) to lift mobile checkout conversion.`,
    `Use the built-in Dark/Light token preset inside the Customization Studio to match your storefront receipts and digital invoices.`,
    `Verify thermal receipt or PDF letterhead logos with a quick sandbox test order prior to going live with branches.`,
  ];
}

/**
 * Returns structured version changelog history for a template.
 */
export function getTemplateVersionHistory(template: TemplateItem): TemplateVersionEntry[] {
  if (template.history && template.history.length > 0) return template.history;

  const parts = template.version.split('.').map((n) => parseInt(n, 10));
  const major = Number.isNaN(parts[0]) ? 2 : parts[0];
  const minor = Number.isNaN(parts[1]) ? 1 : parts[1];
  const prevMinor = minor > 0 ? `${major}.${minor - 1}.0` : `${Math.max(1, major - 1)}.9.0`;
  const patchBase = `${major}.${Math.max(0, minor - 1)}.1`;

  return [
    {
      version: template.version,
      date: template.lastUpdated || 'November 2026',
      type: 'major',
      notes: [
        `Full telemetry & real-time webhook bridge upgrade for ${template.compatibleModules.slice(0, 2).join(' and ')}.`,
        `Enhanced mobile viewport breakpoints (375px & 768px) with sub-second catalog hydration.`,
        `Updated localized VAT & regional gateway settlement schemas (NGN, KES, GHS, ZAR).`,
      ],
    },
    {
      version: patchBase,
      date: 'September 2026',
      type: 'patch',
      notes: [
        'Accessibility contrast improvements for Dark Mode dashboard components.',
        'Hardened offline retry queue for flaky 3G/4G branch connections.',
      ],
    },
    {
      version: prevMinor,
      date: 'July 2026',
      type: 'minor',
      notes: [
        `Added multi-currency live switcher and initial ${template.industry} demo presets.`,
      ],
    },
  ];
}

/**
 * Returns promotional bundle deals or seasonal discounts for the template.
 */
export function getTemplateSpecialOffers(template: TemplateItem): TemplateSpecialOffer[] {
  if (template.specialOffers && template.specialOffers.length > 0) {
    return template.specialOffers;
  }

  if (template.isFree) {
    return [
      {
        id: `${template.id}-offer-free`,
        badge: 'Ecosystem Perk',
        title: 'Zero-Cost Community License + Free Back-Office Binding',
        description: `Connect directly to your MsmeBooks workspace at zero software cost${
          template.implementationCostUSD
            ? `, or add optional expert setup for $${template.implementationCostUSD} USD.`
            : '.'
        }`,
        discountText: '100% Free License',
        validUntil: 'Ongoing Partner Grant',
      },
    ];
  }

  const offers: TemplateSpecialOffer[] = [];
  if (template.originalPriceUSD && template.originalPriceUSD > template.priceUSD) {
    const pct = Math.round(
      ((template.originalPriceUSD - template.priceUSD) / template.originalPriceUSD) * 100
    );
    offers.push({
      id: `${template.id}-seasonal`,
      badge: `Seasonal ${pct}% Off`,
      title: `${template.vendor.name} Q4 Growth Launch Pricing`,
      description: `Save ${pct}% immediately on Commercial & Multi-Store tiers when deploying to an active MsmeBooks tenant.`,
      discountText: `Save ${pct}% Today`,
      validUntil: 'Ends Nov 30, 2026',
    });
  }

  offers.push({
    id: `${template.id}-bundle`,
    badge: 'Bundle Bonus',
    title: 'Multi-Template Pack & Priority Code Discount',
    description:
      'Pair 2+ templates via Custom Bundle Builder or apply checkout promo MSME20 for extra savings across your workspace rollout.',
    promoCode: 'MSME20',
    discountText: 'Up to 20% Stackable',
    validUntil: 'Valid across Africa regions',
  });

  return offers;
}

/**
 * Groups compatible plugins, MsmeBooks modules, frameworks, and API integrations into categorized pills.
 */
export function getGroupedTechStack(template: TemplateItem): TechStackGroup[] {
  const moduleItems = (template.compatibleModules ?? []).map((mod) => ({
    label: mod,
    searchTag: mod.replace(/^MsmeBooks\s+/i, ''),
    kind: 'module' as const,
  }));

  const rawFrameworkTokens = template.techSpecs.framework
    .split(/[/,+]/)
    .map((s) => s.trim())
    .filter(Boolean);

  const pluginItems = [
    ...rawFrameworkTokens.map((fw) => ({
      label: fw,
      searchTag: fw,
      kind: 'plugin' as const,
    })),
    ...(template.tags ?? []).map((tg) => ({
      label: `#${tg}`,
      searchTag: tg,
      kind: 'plugin' as const,
    })),
  ];

  const apiItems: { label: string; searchTag: string; kind: 'api' }[] = [
    { label: 'Paystack & Flutterwave API', searchTag: 'Paystack', kind: 'api' },
    { label: 'Safaricom M-Pesa STK Hook', searchTag: 'M-Pesa', kind: 'api' },
    ...(template.techSpecs.multiCurrency
      ? [{ label: 'FX Multi-Currency Feed', searchTag: 'Multi-Currency', kind: 'api' as const }]
      : []),
    ...(template.techSpecs.seoOptimized
      ? [{ label: 'Schema.org JSON-LD', searchTag: 'SEO', kind: 'api' as const }]
      : []),
  ];

  return [
    { id: 'modules', label: 'MsmeBooks Core Modules', items: moduleItems },
    { id: 'frameworks', label: 'UI Stack & Plugins', items: pluginItems },
    { id: 'payments', label: 'Payment & Webhook APIs', items: apiItems },
  ];
}

/**
 * AI-powered tag & compatible-module suggester for VendorDashboard template submissions.
 */
export function suggestTagsAndModules(
  title: string,
  tagline: string,
  industry: Industry
): VendorAiSuggestion {
  const combined = `${title} ${tagline} ${industry}`.toLowerCase();

  const tagSet = new Set<string>(['Mobile-First', 'SaaS']);
  const moduleSet = new Set<string>(['MsmeBooks Accounting']);

  if (/pos|retail|supermarket|grocery|barcode|cashier|till|pharmacy|shop/.test(combined)) {
    tagSet.add('POS-Ready');
    tagSet.add('E-Commerce');
    moduleSet.add('MsmeBooks POS');
    moduleSet.add('MsmeBooks Inventory');
  }

  if (/store|commerce|fashion|apparel|electronics|gadget|catalog|checkout|lookbook/.test(combined)) {
    tagSet.add('E-Commerce');
    tagSet.add('Multi-Currency');
    moduleSet.add('MsmeBooks Ecommerce');
    moduleSet.add('MsmeBooks Inventory');
  }

  if (/book|appointment|salon|spa|hotel|hospitality|resort|room|table|restaurant|food/.test(combined)) {
    tagSet.add('Booking');
    moduleSet.add('MsmeBooks Booking');
  }

  if (/restaurant|food|menu|qr|kitchen|cafe|bistro/.test(combined)) {
    tagSet.add('QR-Ordering');
    moduleSet.add('MsmeBooks POS');
  }

  if (/vat|tax|invoice|payroll|firs|etims|sars|gra|accounting|ledger|expense/.test(combined)) {
    tagSet.add('Tax-Compliant');
    tagSet.add('Analytics');
    moduleSet.add('MsmeBooks Invoicing');
    moduleSet.add('MsmeBooks Accounting');
  }

  if (/crm|debt|lead|customer|agency|real estate|property|logistics|freight/.test(combined)) {
    tagSet.add('CRM');
    moduleSet.add('MsmeBooks CRM');
    moduleSet.add('MsmeBooks Invoicing');
  }

  if (/health|clinic|pharma|med/.test(combined)) {
    tagSet.add('Healthcare');
    moduleSet.add('MsmeBooks Inventory');
  }

  if (tagSet.size <= 2) {
    tagSet.add('Multi-Currency');
    tagSet.add('Analytics');
  }
  if (moduleSet.size === 1) {
    moduleSet.add('MsmeBooks Invoicing');
    moduleSet.add('MsmeBooks CRM');
  }

  return {
    suggestedTags: Array.from(tagSet).slice(0, 6),
    suggestedModules: Array.from(moduleSet),
    rationale: `Detected ${industry} domain signals & workflow keywords from your title and pitch.`,
  };
}
