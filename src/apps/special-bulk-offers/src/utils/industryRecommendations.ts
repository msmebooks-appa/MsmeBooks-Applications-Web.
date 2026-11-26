import { BusinessModule } from '../types';

export interface OperationalCoverageAxis {
  key: 'finance' | 'operations' | 'sales_crm' | 'inventory' | 'marketing' | 'security';
  label: string;
  score: number;
  selectedCount: number;
  totalCount: number;
}

export interface OperationalCoverageResult {
  axes: OperationalCoverageAxis[];
  overallScore: number;
  strongestAxis: OperationalCoverageAxis;
  weakestAxis: OperationalCoverageAxis;
}

const AXIS_CATEGORY_MAP: Record<OperationalCoverageAxis['key'], string[]> = {
  finance: ['accounting', 'tax_compliance', 'payment_gateways', 'subscriptions'],
  operations: ['operations', 'purchasing', 'hrm_talent', 'manufacturing_mrp', 'documents', 'helpdesk'],
  sales_crm: ['sales_crm', 'pos', 'ecommerce'],
  inventory: ['inventory', 'industry'],
  marketing: ['marketing', 'communication_messaging'],
  security: ['security_access', 'integrations_ai', 'apps_integrations', 'expert_support'],
};

const AXIS_LABELS: Record<OperationalCoverageAxis['key'], string> = {
  finance: 'Finance',
  operations: 'Operations',
  sales_crm: 'Sales & CRM',
  inventory: 'Inventory',
  marketing: 'Marketing',
  security: 'Security',
};

export function computeOperationalCoverage(
  selectedModuleIds: string[],
  allModules: BusinessModule[]
): OperationalCoverageResult {
  const selectedSet = new Set(selectedModuleIds);
  const axisKeys: OperationalCoverageAxis['key'][] = [
    'finance',
    'operations',
    'sales_crm',
    'inventory',
    'marketing',
    'security',
  ];

  const axes: OperationalCoverageAxis[] = axisKeys.map((key) => {
    const categoryIds = new Set(AXIS_CATEGORY_MAP[key]);
    const matching = allModules.filter((m) => categoryIds.has(m.categoryId));
    const selected = matching.filter((m) => selectedSet.has(m.id));
    const coreIncluded = matching.filter((m) => m.isCore).length;

    // Baseline core readiness (18% when core modules exist in pillar) + weighted add-on progression up to 100%
    const effectiveSelected = selected.length + Math.min(coreIncluded, 2) * 0.65;
    const targetDenominator = Math.max(4, Math.min(matching.length * 0.35, 8));
    const rawScore = Math.round(
      Math.min(100, (selected.length === 0 ? 15 : 22) + (effectiveSelected / targetDenominator) * 78)
    );

    return {
      key,
      label: AXIS_LABELS[key],
      score: Math.max(12, Math.min(100, rawScore)),
      selectedCount: selected.length,
      totalCount: matching.length,
    };
  });

  const overallScore = Math.round(
    axes.reduce((sum, axis) => sum + axis.score, 0) / axes.length
  );

  const sortedByScore = [...axes].sort((a, b) => b.score - a.score);
  return {
    axes,
    overallScore,
    strongestAxis: sortedByScore[0],
    weakestAxis: sortedByScore[sortedByScore.length - 1],
  };
}

export interface QuickStartRecommendation {
  planName: string;
  summary: string;
  recommendedModuleIds: string[];
  recommendedScale: {
    users: number;
    branches: number;
    warehouses: number;
    businessType: string;
  };
  estimatedHoursSavedWeekly: number;
}

export type QuickStartTeamSize = 'solo' | 'growing' | 'midmarket' | 'enterprise';
export type QuickStartIndustry =
  | 'retail_pos'
  | 'wholesale_dist'
  | 'pharmacy_health'
  | 'hospitality_food'
  | 'services_agency'
  | 'ecommerce_brand';
export type QuickStartGoal =
  | 'automate_tax_books'
  | 'control_inventory'
  | 'scale_sales_crm'
  | 'hr_payroll_security';

const INDUSTRY_MODULE_SEEDS: Record<QuickStartIndustry, string[]> = {
  retail_pos: [
    'mod-adv-pos',
    'mod-supermarket-pos',
    'mod-adv-inventory',
    'mod-barcode-management',
    'mod-customer-loyalty',
    'mod-bank-reconciliation',
  ],
  wholesale_dist: [
    'mod-adv-inventory',
    'mod-multi-warehouse',
    'mod-purchase-orders',
    'mod-accounts-payable',
    'mod-accounts-receivable',
    'mod-sales-orders',
  ],
  pharmacy_health: [
    'mod-pharmacy-pos',
    'mod-adv-inventory',
    'mod-batch-serial',
    'mod-expiry-management',
    'mod-tax-management',
    'mod-accounts-receivable',
  ],
  hospitality_food: [
    'mod-restaurant-pos',
    'mod-adv-inventory',
    'mod-expense-management',
    'mod-employee-management',
    'mod-payroll-core',
    'mod-customer-loyalty',
  ],
  services_agency: [
    'mod-crm-core',
    'mod-quotations',
    'mod-accounts-receivable',
    'mod-task-project',
    'mod-payroll-core',
    'mod-financial-reporting',
  ],
  ecommerce_brand: [
    'mod-online-store',
    'mod-online-payments',
    'mod-ecommerce-sync',
    'mod-adv-inventory',
    'mod-delivery-management',
    'mod-marketing-campaigns',
  ],
};

const GOAL_MODULE_SEEDS: Record<QuickStartGoal, string[]> = {
  automate_tax_books: [
    'mod-adv-accounting',
    'mod-tax-management',
    'mod-bank-reconciliation',
    'mod-financial-reporting',
  ],
  control_inventory: [
    'mod-adv-inventory',
    'mod-multi-warehouse',
    'mod-reorder-management',
    'mod-stock-counting',
  ],
  scale_sales_crm: [
    'mod-crm-core',
    'mod-sales-pipeline',
    'mod-marketing-campaigns',
    'mod-customer-loyalty',
  ],
  hr_payroll_security: [
    'mod-employee-management',
    'mod-payroll-core',
    'mod-approval-workflows',
    'mod-attendance-leave',
  ],
};

const INDUSTRY_LABELS: Record<QuickStartIndustry, string> = {
  retail_pos: 'Retail & Supermarket',
  wholesale_dist: 'Wholesale & Distribution',
  pharmacy_health: 'Pharmacy & Healthcare',
  hospitality_food: 'Restaurant & Hospitality',
  services_agency: 'Professional Services & B2B',
  ecommerce_brand: 'E-Commerce & Omnichannel',
};

export function getQuickStartRecommendation(
  teamSize: QuickStartTeamSize,
  industry: QuickStartIndustry,
  goal: QuickStartGoal,
  allModules: BusinessModule[]
): QuickStartRecommendation {
  const validIds = new Set(allModules.filter((m) => m.active).map((m) => m.id));
  const combined = Array.from(
    new Set([...INDUSTRY_MODULE_SEEDS[industry], ...GOAL_MODULE_SEEDS[goal]])
  ).filter((id) => validIds.has(id));

  // Ensure at least 5 modules by falling back to popular active add-ons if needed
  if (combined.length < 5) {
    const popularExtras = allModules
      .filter((m) => m.active && !m.isCore && m.isPopular && !combined.includes(m.id))
      .slice(0, 6 - combined.length)
      .map((m) => m.id);
    combined.push(...popularExtras);
  }

  const targetCount = teamSize === 'solo' ? 5 : teamSize === 'growing' ? 6 : 8;
  const recommendedModuleIds = combined.slice(0, targetCount);

  const scaleMap: Record<QuickStartTeamSize, { users: number; branches: number; warehouses: number }> = {
    solo: { users: 2, branches: 1, warehouses: 1 },
    growing: { users: 8, branches: 2, warehouses: 1 },
    midmarket: { users: 20, branches: 5, warehouses: 3 },
    enterprise: { users: 45, branches: 10, warehouses: 5 },
  };

  const hoursMap: Record<QuickStartTeamSize, number> = {
    solo: 11,
    growing: 18,
    midmarket: 28,
    enterprise: 42,
  };

  const scale = scaleMap[teamSize];
  const businessType = INDUSTRY_LABELS[industry];

  return {
    planName: `${businessType} ${teamSize === 'solo' ? 'Starter' : teamSize === 'growing' ? 'Growth' : teamSize === 'midmarket' ? 'Scale' : 'Enterprise'} Stack`,
    summary: `Tailored ${recommendedModuleIds.length}-module bundle engineered for ${businessType.toLowerCase()} workflows with automated finance sync and role-based security.`,
    recommendedModuleIds,
    recommendedScale: {
      ...scale,
      businessType,
    },
    estimatedHoursSavedWeekly: hoursMap[teamSize],
  };
}
