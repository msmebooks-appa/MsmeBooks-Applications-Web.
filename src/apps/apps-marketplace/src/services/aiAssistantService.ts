import { MarketplaceApp, CurrencyCode, BillingCycle } from '../types/marketplace';
import { MARKETPLACE_APPS } from '../data/marketplaceData';
import { convertFromNGN, extractBaseAmountNGN } from '../utils/currencyRates';

export interface AssistantChatTurn {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  recommendedApps?: MarketplaceApp[];
  source?: 'gemini-3.8-flash' | 'local-intelligence';
  timestamp: string;
  filtersUsed?: {
    location: string;
    budget?: number | null;
    currency: CurrencyCode;
    billingCycle: BillingCycle;
  };
}

export interface QueryAssistantParams {
  message: string;
  history: Array<{ role: 'user' | 'model'; text: string }>;
  location: string;
  budget?: number | null;
  currency: CurrencyCode;
  billingCycle: BillingCycle;
  allApps: MarketplaceApp[];
}

export interface AssistantResponse {
  reply: string;
  recommendedApps: MarketplaceApp[];
  source: 'gemini-3.8-flash' | 'local-intelligence';
}

/**
 * Primary function that queries the server Gemini API endpoint or falls back gracefully to local matching.
 */
export async function queryMarketplaceAssistant(params: QueryAssistantParams): Promise<AssistantResponse> {
  const { message, history, location, budget, currency, billingCycle, allApps } = params;

  // 1. Try server-side Gemini 3.8 Flash API
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 12000); // 12s timeout

    const catalogPayload = allApps.map((a) => ({
      id: a.id,
      name: a.name,
      category: a.category,
      tagline: a.tagline,
      pricing: a.pricing,
      supportedRegions: a.supportedRegions,
      features: a.features,
    }));

    const response = await fetch('/api/assistant/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        message,
        history,
        location,
        budget,
        currency,
        billingCycle,
        catalog: catalogPayload,
      }),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (response.ok) {
      const data = await response.json();
      if (data && data.reply) {
        // Find matching app objects for returned IDs
        const matchedApps = (data.recommendedAppIds || [])
          .map((id: string) => allApps.find((app) => app.id === id))
          .filter((app: MarketplaceApp | undefined): app is MarketplaceApp => app !== undefined);

        return {
          reply: data.reply,
          recommendedApps: matchedApps.length > 0 ? matchedApps : getSmartKeywordMatches(message, location, budget, currency, allApps),
          source: 'gemini-3.8-flash',
        };
      }
    }
  } catch (err) {
    console.info('Server AI endpoint unavailable or offline, switching to offline local matcher', err);
  }

  // 2. Offline-First Semantic Fallback Engine
  return queryMarketplaceLocally(params);
}

/**
 * High-precision local fallback search engine that respects business needs, budget, and location.
 */
export function queryMarketplaceLocally(params: QueryAssistantParams): AssistantResponse {
  const { message, location, budget, currency, billingCycle, allApps } = params;
  const q = message.toLowerCase();

  // Score each app
  const scoredApps: Array<{ app: MarketplaceApp; score: number; reasons: string[] }> = [];

  for (const app of allApps) {
    let score = 0;
    const reasons: string[] = [];

    // 1. Location matching
    const supportsLocation =
      location === 'All' ||
      location === 'Global' ||
      app.supportedRegions.some((r) => r.toLowerCase().includes(location.toLowerCase())) ||
      app.supportedRegions.some((r) => r.toLowerCase().includes('global'));

    if (location !== 'All' && location !== 'Global') {
      if (supportsLocation) {
        score += 30;
        reasons.push(`Verified regional support in ${location}`);
      } else {
        // Heavily penalize apps without regional support
        score -= 100;
      }
    }

    // 2. Budget matching in active currency
    const baseAmountNGN = app.pricing.baseAmountNGN ?? extractBaseAmountNGN(app.pricing.priceDisplay);
    let effectiveCost = 0;

    if (baseAmountNGN !== null && baseAmountNGN > 0) {
      const discount = billingCycle === 'yearly' ? 0.8 : 1.0;
      const discountedNGN = baseAmountNGN * discount;
      effectiveCost = convertFromNGN(discountedNGN, currency);
    }

    const isFree =
      app.pricing.model === 'Free' ||
      app.pricing.model === 'Included in Core' ||
      effectiveCost === 0;

    if (budget !== null && budget !== undefined && budget > 0) {
      if (isFree) {
        score += 25;
        reasons.push('Free to connect with zero baseline fee');
      } else if (effectiveCost <= budget) {
        score += 20;
        reasons.push(`Fits within your ${budget} ${currency} budget`);
      } else {
        // Exceeds specified budget
        score -= 40;
      }
    }

    if (q.includes('free') && isFree) {
      score += 40;
      reasons.push('100% Free / Core module');
    }

    // 3. Specific Business Need / Workflow Keywords
    const nameMatch = app.name.toLowerCase().includes(q);
    const taglineMatch = app.tagline.toLowerCase().includes(q);
    const descMatch = app.fullDescription.toLowerCase().includes(q);
    const categoryMatch = app.category.toLowerCase().includes(q);
    const featureMatch = app.features.some((f) => f.toLowerCase().includes(q));
    const industryMatch = app.industryTags.some((tag) => tag.toLowerCase().includes(q));

    if (nameMatch) score += 35;
    if (taglineMatch) score += 25;
    if (categoryMatch) score += 30;
    if (descMatch) score += 15;
    if (featureMatch) score += 20;
    if (industryMatch) score += 25;

    // Cross-term semantic concepts
    if (q.includes('pos') || q.includes('point of sale') || q.includes('cashier') || q.includes('supermarket') || q.includes('retail') || q.includes('barcode')) {
      if (app.category.includes('Point of Sale') || app.id.includes('pos') || app.features.some(f => f.toLowerCase().includes('barcode'))) {
        score += 45;
        reasons.push('Equipped for retail cashier and barcode processing');
      }
    }

    if (q.includes('whatsapp') || q.includes('receipt') || q.includes('pdf') || q.includes('message') || q.includes('sms')) {
      if (app.id.includes('whatsapp') || app.category.includes('Messaging') || app.name.includes('WhatsApp')) {
        score += 50;
        reasons.push('Automates instant WhatsApp invoices & payment receipts');
      }
    }

    if (q.includes('pay') || q.includes('card') || q.includes('bank') || q.includes('m-pesa') || q.includes('transfer') || q.includes('gateway')) {
      if (app.category.includes('Payment Gateways') || app.id.includes('paystack') || app.id.includes('flutterwave') || app.id.includes('moniepoint')) {
        score += 45;
        reasons.push('Direct payment gateway with automated ledger reconciliation');
      }
    }

    if (q.includes('payroll') || q.includes('salary') || q.includes('staff') || q.includes('employee') || q.includes('pension') || q.includes('paye')) {
      if (app.category.includes('Payroll') || app.id.includes('payroll') || app.id.includes('hr')) {
        score += 50;
        reasons.push('Automated payroll, tax computation and staff payslips');
      }
    }

    if (q.includes('inventory') || q.includes('warehouse') || q.includes('stock') || q.includes('batch') || q.includes('expiry') || q.includes('pharmacy')) {
      if (app.id.includes('warehouse') || app.id.includes('inventory') || app.features.some(f => f.toLowerCase().includes('stock') || f.toLowerCase().includes('batch'))) {
        score += 45;
        reasons.push('Multi-branch inventory and batch expiry control');
      }
    }

    if (q.includes('ai') || q.includes('analyst') || q.includes('insight') || q.includes('predict') || q.includes('report')) {
      if (app.id.includes('ai') || app.category.includes('AI') || app.features.some(f => f.toLowerCase().includes('anomaly'))) {
        score += 45;
        reasons.push('AI-powered predictive forecasting and ledger analysis');
      }
    }

    // Popular and featured bonus
    if (app.isPopular) score += 10;
    if (app.isFeatured) score += 5;

    if (score > 0) {
      scoredApps.push({ app, score, reasons });
    }
  }

  // Sort descending by score
  scoredApps.sort((a, b) => b.score - a.score);

  // Take top 3 apps
  const topRecommendations = scoredApps.slice(0, 3).map((item) => item.app);

  // Build natural language reply
  let reply = '';
  if (topRecommendations.length === 0) {
    reply = `I searched the MsmeBooks ecosystem for "${message}" with location set to **${location}** and budget filter of **${budget ? `${budget} ${currency}` : 'Flexible'}**, but didn't find an exact match meeting all criteria. 

Try broadening your location filter to **Global** or checking general accounting categories. Below are our most popular universal connectors:`;
    topRecommendations.push(...allApps.filter((a) => a.isPopular).slice(0, 2));
  } else {
    const appNames = topRecommendations.map((a) => `**${a.name}**`).join(', ');
    const locationNote = location !== 'All' ? `with certified operations in **${location}**` : 'globally available across Africa and international regions';
    const cadenceNote = billingCycle === 'yearly' ? ' (benefiting from your **20% annual discount**)' : '';

    reply = `Based on your request for *"${message}"*, I have evaluated your business needs, budget, and location requirements ${locationNote}. 

Here are the top recommended solutions: ${appNames}.

### Tailored Recommendations:
${topRecommendations
  .map((a) => {
    const reasons = scoredApps.find((s) => s.app.id === a.id)?.reasons || [];
    const reasonText = reasons.length > 0 ? reasons.join(' · ') : 'Direct fit for your operational needs';
    return `• **${a.name}** (${a.category})
  *Commercials:* ${a.pricing.priceDisplay}${cadenceNote}
  *Coverage:* ${a.supportedRegions.join(', ')}
  *Why it fits:* ${reasonText}. ${a.tagline}`;
  })
  .join('\n\n')}

You can inspect technical documentation or connect any of these tools directly to your MsmeBooks workspace below:`;
  }

  return {
    reply,
    recommendedApps: topRecommendations,
    source: 'local-intelligence',
  };
}

function getSmartKeywordMatches(
  message: string,
  location: string,
  budget: number | null | undefined,
  currency: CurrencyCode,
  allApps: MarketplaceApp[]
): MarketplaceApp[] {
  const result = queryMarketplaceLocally({
    message,
    history: [],
    location,
    budget,
    currency,
    billingCycle: 'monthly',
    allApps,
  });
  return result.recommendedApps;
}
