import { BusinessModule } from '../types';

export interface RecommendedModuleItem {
  moduleId: string;
  reason: string;
  priority: 'Essential' | 'Recommended' | 'Growth';
}

export interface SalesRecommendationPayload {
  reply: string;
  recommendedPlan: 'Standard' | 'Professional' | 'Enterprise';
  planSummary: string;
  recommendedModules: RecommendedModuleItem[];
  suggestedScale: {
    users: number;
    branches: number;
    warehouses: number;
  };
  quickFollowUps: string[];
}

export const BUSINESS_SIZE_OPTIONS = [
  { id: 'micro', label: 'Micro (1–5 staff)', users: 3, branches: 1, warehouses: 1 },
  { id: 'small', label: 'Small (6–20 staff)', users: 12, branches: 2, warehouses: 1 },
  { id: 'medium', label: 'Medium (21–50 staff)', users: 28, branches: 4, warehouses: 2 },
  { id: 'enterprise', label: 'Enterprise (50+ staff)', users: 50, branches: 8, warehouses: 4 }
] as const;

export type BusinessSizeId = (typeof BUSINESS_SIZE_OPTIONS)[number]['id'];

export const INDUSTRY_OPTIONS = [
  'Retail & Supermarket',
  'Wholesale & Distribution',
  'Pharmacy & Healthcare',
  'Restaurant & Hospitality',
  'Manufacturing & Assembly',
  'Professional Services',
  'Construction & Real Estate',
  'E-Commerce & Online Store',
  'Schools & Education'
] as const;

export interface PainPointOption {
  id: string;
  title: string;
  description: string;
}

export const PAIN_POINT_OPTIONS: PainPointOption[] = [
  {
    id: 'shrinkage-expiry',
    title: 'Stockouts, Expiry Losses & Shrinkage',
    description: 'Losing inventory value to expired items, unrecorded stock movements, or sudden stockouts.'
  },
  {
    id: 'slow-checkout',
    title: 'Slow Checkout & Cashier Discrepancies',
    description: 'Long customer queues, manual receipt books, or difficulty balancing daily cashier drawers.'
  },
  {
    id: 'tax-compliance',
    title: 'VAT, WHT & Tax Audit Readiness',
    description: 'Stress preparing FIRS / KRA / GRA tax schedules, WHT credit notes, and IFRS statements.'
  },
  {
    id: 'multi-branch-sync',
    title: 'Multi-Branch & Warehouse Blind Spots',
    description: 'No unified real-time visibility across multiple stores, depots, or inter-branch transfers.'
  },
  {
    id: 'cashflow-collections',
    title: 'Unpaid Invoices & Cash Flow Gaps',
    description: 'Chasing overdue customer balances manually without clear 30/60/90-day cash forecasts.'
  },
  {
    id: 'payroll-expenses',
    title: 'Manual Payroll & Staff Expense Leaks',
    description: 'Time-consuming monthly payroll runs, statutory deductions, and unverified petty cash claims.'
  },
  {
    id: 'offline-resilience',
    title: 'Unreliable Internet & Power Drops',
    description: 'Sales and billing stall whenever local internet connectivity flickers or slows down.'
  },
  {
    id: 'supplier-procurement',
    title: 'Procurement Delays & Supplier Tracking',
    description: 'Manual purchase orders, missed reorder thresholds, and unverified supplier deliveries.'
  }
];

export interface AiRecommendationRequest {
  message: string;
  businessSize: string;
  sizeId: BusinessSizeId;
  industry: string;
  employeesCount: number;
  branchesCount: number;
  warehousesCount: number;
  painPoints?: string[];
  currentModuleIds: string[];
  modules: BusinessModule[];
  currencyCode: string;
  conversationHistory?: Array<{ sender: 'assistant' | 'user'; text: string }>;
}

export async function fetchAiSalesRecommendation(
  params: AiRecommendationRequest
): Promise<{ source: string; recommendation: SalesRecommendationPayload }> {
  const {
    message,
    businessSize,
    sizeId,
    industry,
    employeesCount,
    branchesCount,
    warehousesCount,
    painPoints = [],
    currentModuleIds,
    modules,
    currencyCode,
    conversationHistory = []
  } = params;

  const catalogSummary = modules
    .filter((m) => m.active)
    .map((m) => ({
      id: m.id,
      name: m.name,
      category: m.category,
      shortDescription: m.shortDescription,
      regularPriceMonthly: m.regularPriceMonthly
    }));

  try {
    const response = await fetch('/api/ai-sales-assistant', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message,
        businessSize,
        industry,
        employeesCount,
        branchesCount,
        warehousesCount,
        painPoints,
        currentModuleIds,
        catalogSummary,
        currencyCode,
        conversationHistory
      })
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const payload = await response.json();
    const rec = payload?.recommendation as SalesRecommendationPayload | undefined;

    if (!rec || !Array.isArray(rec.recommendedModules)) {
      throw new Error('Malformed recommendation payload');
    }

    return {
      source: payload?.source || 'ai',
      recommendation: rec
    };
  } catch {
    return {
      source: 'offline-advisor',
      recommendation: buildLocalSalesFallback({
        sizeId,
        businessSize,
        industry,
        employeesCount,
        branchesCount,
        warehousesCount,
        painPoints,
        modules
      })
    };
  }
}

function buildLocalSalesFallback(params: {
  sizeId: BusinessSizeId;
  businessSize: string;
  industry: string;
  employeesCount: number;
  branchesCount: number;
  warehousesCount: number;
  painPoints: string[];
  modules: BusinessModule[];
}): SalesRecommendationPayload {
  const { sizeId, businessSize, industry, employeesCount, branchesCount, warehousesCount, painPoints, modules } = params;
  const indLower = industry.toLowerCase();
  const painLower = painPoints.join(' ').toLowerCase();

  let ids: Array<{ id: string; reason: string; priority: 'Essential' | 'Recommended' | 'Growth' }> = [];

  if (indLower.includes('pharmacy')) {
    ids = [
      { id: 'mod-ind-pharmacy', reason: 'Enforces prescription checks and FEFO dispensing.', priority: 'Essential' },
      { id: 'mod-expiry-management', reason: 'Triggers 90/60/30-day alerts to cut expiry losses.', priority: 'Essential' },
      { id: 'mod-batch-serial', reason: 'Tracks batch lots from supplier receipt to checkout.', priority: 'Recommended' },
      { id: 'mod-pharmacy-pos', reason: 'High-speed dispensary counter billing.', priority: 'Recommended' }
    ];
  } else if (indLower.includes('wholesale')) {
    ids = [
      { id: 'mod-ind-wholesale', reason: 'Supports carton/unit pricing and dealer credit terms.', priority: 'Essential' },
      { id: 'mod-multi-warehouse', reason: 'Real-time visibility across depots and hubs.', priority: 'Essential' },
      { id: 'mod-stock-transfer', reason: 'Tracks inter-warehouse dispatches and waybills.', priority: 'Recommended' },
      { id: 'mod-quotations', reason: 'Converts RFQs into proformas and orders in one click.', priority: 'Growth' }
    ];
  } else if (indLower.includes('manufactur')) {
    ids = [
      { id: 'mod-ind-manufacturing', reason: 'Manages Bills of Materials (BOM) and production costing.', priority: 'Essential' },
      { id: 'mod-adv-inventory', reason: 'Separates raw materials, WIP, and finished goods.', priority: 'Essential' },
      { id: 'mod-purchase-orders', reason: 'Streamlines raw material procurement and approvals.', priority: 'Recommended' },
      { id: 'mod-batch-serial', reason: 'Full quality lot traceability across batches.', priority: 'Growth' }
    ];
  } else if (indLower.includes('service')) {
    ids = [
      { id: 'mod-ind-services', reason: 'Automates retainers, billable hours, and project margins.', priority: 'Essential' },
      { id: 'mod-crm-core', reason: 'Tracks client leads, proposals, and follow-ups.', priority: 'Essential' },
      { id: 'mod-task-project', reason: 'Connects deliverables to milestone billing.', priority: 'Recommended' },
      { id: 'mod-adv-accounting', reason: 'Delivers IFRS statements and recurring journals.', priority: 'Growth' }
    ];
  } else if (indLower.includes('restaurant') || indLower.includes('hospitality')) {
    ids = [
      { id: 'mod-ind-restaurant', reason: 'Unifies table layouts, recipe costing, and bar stock.', priority: 'Essential' },
      { id: 'mod-restaurant-pos', reason: 'Instant Kitchen Order Tickets (KOT) & split bills.', priority: 'Essential' },
      { id: 'mod-adv-inventory', reason: 'Tracks daily kitchen ingredient depletion.', priority: 'Recommended' },
      { id: 'mod-expense-management', reason: 'Controls petty cash floats and market purchase receipts.', priority: 'Growth' }
    ];
  } else {
    ids = [
      { id: 'mod-adv-pos', reason: 'Fast offline-resilient checkout for busy retail lanes.', priority: 'Essential' },
      { id: 'mod-adv-inventory', reason: 'Real-time SKU stock levels and low-stock alerts.', priority: 'Essential' },
      { id: 'mod-barcode-management', reason: 'Rapid barcode scanning and shelf label printing.', priority: 'Recommended' },
      { id: 'mod-adv-accounting', reason: 'Posts daily sales cleanly into double-entry ledgers.', priority: 'Growth' }
    ];
  }

  if (painLower.includes('tax') || painLower.includes('vat') || painLower.includes('audit')) {
    if (!ids.some((i) => i.id === 'mod-tax-management')) {
      ids.push({ id: 'mod-tax-management', reason: 'Automates VAT, WHT, and regional tax filings.', priority: 'Essential' });
    }
  }
  if (painLower.includes('cash') || painLower.includes('unpaid') || painLower.includes('invoice')) {
    if (!ids.some((i) => i.id === 'mod-accounts-receivable')) {
      ids.push({ id: 'mod-accounts-receivable', reason: 'Automates debtor reminders and customer credit limits.', priority: 'Essential' });
    }
  }
  if (painLower.includes('branch') || painLower.includes('warehouse')) {
    if (!ids.some((i) => i.id === 'mod-multi-branch-inv')) {
      ids.push({ id: 'mod-multi-branch-inv', reason: 'Synchronizes inventory across every branch in real time.', priority: 'Essential' });
    }
  }
  if (painLower.includes('payroll') || painLower.includes('staff')) {
    if (!ids.some((i) => i.id === 'mod-payroll-core')) {
      ids.push({ id: 'mod-payroll-core', reason: 'Automates monthly payroll, PAYE, and statutory schedules.', priority: 'Recommended' });
    }
  }

  const grounded = ids
    .filter((item) => modules.some((m) => m.id === item.id))
    .slice(0, 6)
    .map((item) => ({
      moduleId: item.id,
      reason: item.reason,
      priority: item.priority
    }));

  const recommendedPlan: 'Standard' | 'Professional' | 'Enterprise' =
    sizeId === 'micro' && branchesCount <= 1
      ? 'Standard'
      : sizeId === 'small' && branchesCount <= 4
      ? 'Professional'
      : 'Enterprise';

  return {
    reply: `Based on your ${businessSize} operation in ${industry}${painPoints.length ? ` and ${painPoints.length} priority pain point${painPoints.length > 1 ? 's' : ''}` : ''}, we curated the MsmeBooks ${recommendedPlan} package with ${grounded.length} high-impact add-on modules.`,
    recommendedPlan,
    planSummary:
      recommendedPlan === 'Standard'
        ? 'Ideal for single-shop teams launching fast with essential POS, inventory, and accounting.'
        : recommendedPlan === 'Professional'
        ? 'Built for growing multi-branch businesses needing synchronized stock, tax compliance, and 25%–35% bulk savings.'
        : 'Designed for multi-location scale with consolidated financial reporting and up to 40% bulk savings.',
    recommendedModules: grounded,
    suggestedScale: {
      users: employeesCount,
      branches: branchesCount,
      warehouses: warehousesCount
    },
    quickFollowUps: [
      'Include VAT & WHT tax automation',
      'Show annual vs monthly savings'
    ]
  };
}
