import { CartItem, MarketplaceCategory, TemplateItem } from '../types/marketplace';

export interface RecommendedCartAddon {
  template: TemplateItem;
  reason: string;
  matchedForTitle: string;
  moduleKind: 'Business Plugin' | 'Micro-Module' | 'UI Kit Add-on';
  score: number;
}

interface AddonRule {
  templateId: string;
  reason: string;
  moduleKind: 'Business Plugin' | 'Micro-Module' | 'UI Kit Add-on';
  weight: number;
}

const SPECIFIC_TEMPLATE_CROSS_SELL: Record<string, AddonRule[]> = {
  'tpl-auramart': [
    {
      templateId: 'tpl-free-pos-offline',
      reason: 'Adds offline cashier till & 58mm/80mm thermal receipts to your supermarket storefront.',
      moduleKind: 'Micro-Module',
      weight: 10,
    },
    {
      templateId: 'tpl-free-inventory-stock',
      reason: 'Reconciles shelf stock counts and inter-branch warehouse transfers automatically.',
      moduleKind: 'Business Plugin',
      weight: 9,
    },
    {
      templateId: 'tpl-african-vat-invoicing',
      reason: 'Issues FIRS, KRA eTIMS & SARS compliant VAT tax invoices on wholesale orders.',
      moduleKind: 'Business Plugin',
      weight: 8,
    },
    {
      templateId: 'tpl-msme-ui-kit',
      reason: 'Adds promo badges & regional payment icons while unlocking bundle discount tiers.',
      moduleKind: 'UI Kit Add-on',
      weight: 7,
    },
  ],
  'tpl-vogueluxe': [
    {
      templateId: 'tpl-msme-ui-kit',
      reason: 'Unlocks Figma lookbook blocks & Paystack/M-Pesa checkout icons + Bundle savings.',
      moduleKind: 'UI Kit Add-on',
      weight: 10,
    },
    {
      templateId: 'tpl-free-inventory-stock',
      reason: 'Tracks boutique size/color variant stock across showrooms and pop-up branches.',
      moduleKind: 'Business Plugin',
      weight: 9,
    },
    {
      templateId: 'tpl-free-pos-offline',
      reason: 'Accept walk-in boutique payments even during Wi-Fi drops with thermal receipts.',
      moduleKind: 'Micro-Module',
      weight: 8,
    },
  ],
  'tpl-volttech': [
    {
      templateId: 'tpl-african-vat-invoicing',
      reason: 'Generates audit-ready VAT invoices with IMEI/serial line items for tech buyers.',
      moduleKind: 'Business Plugin',
      weight: 10,
    },
    {
      templateId: 'tpl-free-vendor-ap',
      reason: 'Matches electronics supplier POs, Goods Received Notes, and payables aging.',
      moduleKind: 'Business Plugin',
      weight: 9,
    },
    {
      templateId: 'tpl-free-inventory-stock',
      reason: 'Prevents high-value gadget shrinkage across retail counters and stockrooms.',
      moduleKind: 'Micro-Module',
      weight: 8,
    },
    {
      templateId: 'tpl-msme-ui-kit',
      reason: 'Adds hardware comparison cards & regional payment UI components + bundle savings.',
      moduleKind: 'UI Kit Add-on',
      weight: 7,
    },
  ],
  'tpl-pharmaco': [
    {
      templateId: 'tpl-free-inventory-stock',
      reason: 'Tracks multi-branch pharmacy bin locations and quarantine expiry checks.',
      moduleKind: 'Business Plugin',
      weight: 10,
    },
    {
      templateId: 'tpl-free-pos-offline',
      reason: 'Keeps dispensary counter checkout and receipt printing running offline.',
      moduleKind: 'Micro-Module',
      weight: 9,
    },
    {
      templateId: 'tpl-african-vat-invoicing',
      reason: 'Automates tax-exempt & VAT healthcare dispensing invoices cleanly.',
      moduleKind: 'Business Plugin',
      weight: 8,
    },
  ],
  'tpl-grandmeridian': [
    {
      templateId: 'tpl-african-vat-invoicing',
      reason: 'Automates guest folio VAT invoices and corporate stay tax receipts.',
      moduleKind: 'Business Plugin',
      weight: 10,
    },
    {
      templateId: 'tpl-free-payroll-paye',
      reason: 'Computes hotel housekeeping & concierge shift payroll, PAYE, and pension.',
      moduleKind: 'Business Plugin',
      weight: 9,
    },
    {
      templateId: 'tpl-free-expense-pettycash',
      reason: 'Controls front-desk petty cash floats and property maintenance vouchers.',
      moduleKind: 'Micro-Module',
      weight: 8,
    },
    {
      templateId: 'tpl-msme-ui-kit',
      reason: 'Adds hospitality badges & regional payment modals + counts toward bundle savings.',
      moduleKind: 'UI Kit Add-on',
      weight: 7,
    },
  ],
  'tpl-savorybistro': [
    {
      templateId: 'tpl-free-pos-offline',
      reason: 'Adds 80mm thermal kitchen/counter receipt printing & offline till continuity.',
      moduleKind: 'Micro-Module',
      weight: 10,
    },
    {
      templateId: 'tpl-free-expense-pettycash',
      reason: 'Logs daily fresh-market kitchen purchases and receipt photos cleanly.',
      moduleKind: 'Business Plugin',
      weight: 9,
    },
    {
      templateId: 'tpl-free-payroll-paye',
      reason: 'Simplifies kitchen crew, waiter payroll, and statutory remittances.',
      moduleKind: 'Business Plugin',
      weight: 8,
    },
  ],
  'tpl-sereneglow': [
    {
      templateId: 'tpl-free-pos-offline',
      reason: 'Checks out spa retail skincare products & service deposits seamlessly.',
      moduleKind: 'Micro-Module',
      weight: 10,
    },
    {
      templateId: 'tpl-free-customer-crm',
      reason: 'Sends automated WhatsApp/SMS reminders and membership balance statements.',
      moduleKind: 'Business Plugin',
      weight: 9,
    },
    {
      templateId: 'tpl-free-payroll-paye',
      reason: 'Manages therapist commissions, PAYE deductions, and monthly payslips.',
      moduleKind: 'Business Plugin',
      weight: 8,
    },
  ],
  'tpl-apexlogistics': [
    {
      templateId: 'tpl-free-vendor-ap',
      reason: 'Tracks fleet carrier Purchase Orders, GRNs, and supplier payable aging.',
      moduleKind: 'Business Plugin',
      weight: 10,
    },
    {
      templateId: 'tpl-free-customer-crm',
      reason: 'Speeds up corporate freight client collections with Pay-Now statements.',
      moduleKind: 'Micro-Module',
      weight: 9,
    },
    {
      templateId: 'tpl-free-expense-pettycash',
      reason: 'Approves driver fuel vouchers and highway dispatch expenses from mobile.',
      moduleKind: 'Business Plugin',
      weight: 8,
    },
    {
      templateId: 'tpl-african-vat-invoicing',
      reason: 'Issues compliant waybills, commercial quotes, and VAT freight invoices.',
      moduleKind: 'Business Plugin',
      weight: 7,
    },
  ],
  'tpl-terraestate': [
    {
      templateId: 'tpl-free-customer-crm',
      reason: 'Automates tenant/buyer payment schedule statements & WhatsApp reminders.',
      moduleKind: 'Micro-Module',
      weight: 10,
    },
    {
      templateId: 'tpl-sme-cashflow-forecast',
      reason: 'Models property unit economics, cash runway, and investor return projections.',
      moduleKind: 'Business Plugin',
      weight: 9,
    },
    {
      templateId: 'tpl-african-vat-invoicing',
      reason: 'Generates agency commission invoices and statutory lease tax receipts.',
      moduleKind: 'Business Plugin',
      weight: 8,
    },
  ],
};

const CATEGORY_CROSS_SELL: Record<MarketplaceCategory, AddonRule[]> = {
  all: [
    {
      templateId: 'tpl-african-vat-invoicing',
      reason: 'Adds FIRS, KRA eTIMS & SARS compliant VAT invoicing and receipt workflows.',
      moduleKind: 'Business Plugin',
      weight: 5,
    },
    {
      templateId: 'tpl-free-customer-crm',
      reason: 'Accelerates receivables recovery with Paystack & M-Pesa statement links.',
      moduleKind: 'Micro-Module',
      weight: 4,
    },
  ],
  'ecommerce-templates': [
    {
      templateId: 'tpl-free-pos-offline',
      reason: 'Extends online store inventory to physical checkout counters even offline.',
      moduleKind: 'Micro-Module',
      weight: 7,
    },
    {
      templateId: 'tpl-free-inventory-stock',
      reason: 'Prevents overselling with live warehouse transfers & branch stock audits.',
      moduleKind: 'Business Plugin',
      weight: 6,
    },
    {
      templateId: 'tpl-msme-ui-kit',
      reason: 'Adds conversion-tested mobile money & badge UI blocks + Bundle discount.',
      moduleKind: 'UI Kit Add-on',
      weight: 6,
    },
    {
      templateId: 'tpl-african-vat-invoicing',
      reason: 'Pairs localized VAT receipts & tax compliance with storefront sales.',
      moduleKind: 'Business Plugin',
      weight: 5,
    },
  ],
  'booking-templates': [
    {
      templateId: 'tpl-african-vat-invoicing',
      reason: 'Issues tax-compliant booking receipts & client folios automatically.',
      moduleKind: 'Business Plugin',
      weight: 7,
    },
    {
      templateId: 'tpl-free-payroll-paye',
      reason: 'Handles staff rosters, service commissions, and PAYE/pension slips.',
      moduleKind: 'Business Plugin',
      weight: 6,
    },
    {
      templateId: 'tpl-free-expense-pettycash',
      reason: 'Keeps daily branch petty cash & supplier payouts audited in MsmeBooks.',
      moduleKind: 'Micro-Module',
      weight: 5,
    },
  ],
  'website-themes': [
    {
      templateId: 'tpl-free-customer-crm',
      reason: 'Converts site leads into paying accounts with automated follow-up links.',
      moduleKind: 'Micro-Module',
      weight: 7,
    },
    {
      templateId: 'tpl-african-vat-invoicing',
      reason: 'Adds instant quotations, proforma invoices, and VAT receipts.',
      moduleKind: 'Business Plugin',
      weight: 6,
    },
    {
      templateId: 'tpl-sme-cashflow-forecast',
      reason: 'Tracks revenue projections and break-even cash flow from day one.',
      moduleKind: 'Business Plugin',
      weight: 5,
    },
  ],
  'business-templates': [
    {
      templateId: 'tpl-free-customer-crm',
      reason: 'Accelerates receivables recovery with Paystack & M-Pesa statement links.',
      moduleKind: 'Micro-Module',
      weight: 7,
    },
    {
      templateId: 'tpl-sme-cashflow-forecast',
      reason: 'Connects financial ledgers to automated 5-year cash flow projections.',
      moduleKind: 'Business Plugin',
      weight: 6,
    },
    {
      templateId: 'tpl-free-expense-pettycash',
      reason: 'Captures branch expense vouchers directly into your accounting ledger.',
      moduleKind: 'Business Plugin',
      weight: 5,
    },
  ],
  'digital-assets': [
    {
      templateId: 'tpl-african-vat-invoicing',
      reason: 'Complete client project billing with compliant VAT & tax invoice packs.',
      moduleKind: 'Business Plugin',
      weight: 7,
    },
    {
      templateId: 'tpl-free-customer-crm',
      reason: 'Collect agency milestone retainers faster via automated statement links.',
      moduleKind: 'Micro-Module',
      weight: 6,
    },
    {
      templateId: 'tpl-sme-cashflow-forecast',
      reason: 'Model agency retainer growth, contractor costs, and runway projections.',
      moduleKind: 'Business Plugin',
      weight: 5,
    },
  ],
};

const MODULE_SYNERGY_RULES: Array<{
  requiresModule: string;
  rule: AddonRule;
}> = [
  {
    requiresModule: 'MsmeBooks POS',
    rule: {
      templateId: 'tpl-free-pos-offline',
      reason: 'Adds offline resilience & Bluetooth thermal receipt formatting for POS.',
      moduleKind: 'Micro-Module',
      weight: 4,
    },
  },
  {
    requiresModule: 'MsmeBooks Inventory',
    rule: {
      templateId: 'tpl-free-inventory-stock',
      reason: 'Enables mobile bin stock-takes & inter-warehouse transfer tracking.',
      moduleKind: 'Business Plugin',
      weight: 4,
    },
  },
  {
    requiresModule: 'MsmeBooks Invoicing',
    rule: {
      templateId: 'tpl-african-vat-invoicing',
      reason: 'Extends Invoicing with regional FIRS, KRA eTIMS & SARS tax packs.',
      moduleKind: 'Business Plugin',
      weight: 4,
    },
  },
  {
    requiresModule: 'MsmeBooks Accounting',
    rule: {
      templateId: 'tpl-sme-cashflow-forecast',
      reason: 'Feeds live Accounting chart balances into 3-statement forecasts.',
      moduleKind: 'Business Plugin',
      weight: 3,
    },
  },
  {
    requiresModule: 'MsmeBooks CRM',
    rule: {
      templateId: 'tpl-free-customer-crm',
      reason: 'Automates debtor aging alerts & WhatsApp Pay-Now links in CRM.',
      moduleKind: 'Micro-Module',
      weight: 4,
    },
  },
];

/**
 * Dynamically derives companion micro-modules and business plugins based on the
 * templates currently sitting in the user's cart using explicit cross-sell rules.
 */
export function getRecommendedCartAddons(
  cartItems: CartItem[],
  catalogTemplates: TemplateItem[],
  limit = 3
): RecommendedCartAddon[] {
  if (cartItems.length === 0 || catalogTemplates.length === 0) {
    return [];
  }

  const inCartIds = new Set(cartItems.map((item) => item.template.id));
  const templateById = new Map<string, TemplateItem>();
  catalogTemplates.forEach((tpl) => {
    templateById.set(tpl.id, tpl);
  });

  const aggregated = new Map<
    string,
    {
      template: TemplateItem;
      score: number;
      bestWeight: number;
      reason: string;
      matchedForTitle: string;
      moduleKind: 'Business Plugin' | 'Micro-Module' | 'UI Kit Add-on';
    }
  >();

  const registerMatch = (rule: AddonRule, sourceTitle: string) => {
    if (inCartIds.has(rule.templateId)) return;
    const candidate = templateById.get(rule.templateId);
    if (!candidate) return;

    const existing = aggregated.get(rule.templateId);
    if (!existing) {
      aggregated.set(rule.templateId, {
        template: candidate,
        score: rule.weight,
        bestWeight: rule.weight,
        reason: rule.reason,
        matchedForTitle: sourceTitle,
        moduleKind: rule.moduleKind,
      });
    } else {
      existing.score += rule.weight * 0.65;
      if (rule.weight > existing.bestWeight) {
        existing.bestWeight = rule.weight;
        existing.reason = rule.reason;
        existing.matchedForTitle = sourceTitle;
        existing.moduleKind = rule.moduleKind;
      }
    }
  };

  cartItems.forEach((cartItem) => {
    const tpl = cartItem.template;
    const shortTitle = tpl.title.split(' ').slice(0, 3).join(' ');

    // 1. Direct template-specific cross-sell rules
    const directRules = SPECIFIC_TEMPLATE_CROSS_SELL[tpl.id] || [];
    directRules.forEach((rule) => registerMatch(rule, shortTitle));

    // 2. Category fallback rules
    const categoryRules = CATEGORY_CROSS_SELL[tpl.category] || [];
    categoryRules.forEach((rule) => registerMatch(rule, shortTitle));

    // 3. Shared MsmeBooks module synergy rules
    MODULE_SYNERGY_RULES.forEach(({ requiresModule, rule }) => {
      if (tpl.compatibleModules?.includes(requiresModule)) {
        registerMatch(rule, shortTitle);
      }
    });
  });

  // 4. Boost paid UI Kit subtly if cart currently has 1 paid item (unlocks 10% Duo Bundle savings)
  const paidCount = cartItems.filter((i) => !i.template.isFree && i.priceInUSD > 0).length;
  const uiKitEntry = aggregated.get('tpl-msme-ui-kit');
  if (paidCount === 1 && uiKitEntry) {
    uiKitEntry.score += 3;
    uiKitEntry.reason =
      'Pair with your cart item to unlock 10% Duo Bundle savings + payment UI blocks.';
  }

  return Array.from(aggregated.values())
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return b.template.rating - a.template.rating;
    })
    .slice(0, limit)
    .map((entry) => ({
      template: entry.template,
      reason: entry.reason,
      matchedForTitle: entry.matchedForTitle,
      moduleKind: entry.moduleKind,
      score: entry.score,
    }));
}
