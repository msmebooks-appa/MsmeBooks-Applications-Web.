import { BusinessModule } from '../types';
import { getDirectDependencies } from './moduleDependencies';
import { computeOperationalCoverage } from './industryRecommendations';
import { isCoreModule } from './moduleTierHelper';

export type WorkflowGoalId =
  | 'balanced'
  | 'finance-tax'
  | 'inventory-fulfillment'
  | 'sales-cx'
  | 'hr-operations';

export interface WorkflowGoalOption {
  id: WorkflowGoalId;
  label: string;
  description: string;
  boostedCategories: string[];
  boostedModuleIds: string[];
}

export const WORKFLOW_GOALS: WorkflowGoalOption[] = [
  {
    id: 'balanced',
    label: 'Balanced Full-Stack',
    description: 'Closes your biggest cross-departmental gaps and missing dependencies first.',
    boostedCategories: [],
    boostedModuleIds: [],
  },
  {
    id: 'finance-tax',
    label: 'Finance & Tax',
    description: 'Prioritizes automated ledger reconciliation, VAT compliance & cashflow controls.',
    boostedCategories: ['accounting', 'tax_compliance', 'payment_gateways'],
    boostedModuleIds: ['mod-financial-reporting', 'mod-bank-reconciliation', 'mod-tax-management', 'mod-cashflow-management', 'mod-approval-workflows'],
  },
  {
    id: 'inventory-fulfillment',
    label: 'Inventory & Supply',
    description: 'Maximizes multi-warehouse transfers, automated reordering, MRP & POS stock sync.',
    boostedCategories: ['inventory', 'purchasing', 'manufacturing_mrp', 'pos'],
    boostedModuleIds: ['mod-adv-inventory', 'mod-multi-warehouse', 'mod-stock-transfer', 'mod-reorder-management', 'mod-purchase-orders'],
  },
  {
    id: 'sales-cx',
    label: 'Sales & Omnichannel CX',
    description: 'Connects CRM pipeline, quotations, e-commerce sync & customer loyalty.',
    boostedCategories: ['sales_crm', 'ecommerce', 'marketing', 'helpdesk', 'subscriptions'],
    boostedModuleIds: ['mod-crm-core', 'mod-quotations', 'mod-sales-orders', 'mod-online-store', 'mod-customer-loyalty', 'mod-mkt-sms-whatsapp'],
  },
  {
    id: 'hr-operations',
    label: 'Team & Operations',
    description: 'Streamlines staff payroll, attendance tracking, approvals & security audit logs.',
    boostedCategories: ['hrm_talent', 'operations', 'documents', 'security_access'],
    boostedModuleIds: ['mod-payroll-core', 'mod-approval-workflows', 'mod-task-project', 'mod-ops-activity-log', 'mod-dev-backup-audit'],
  },
];

export interface WorkflowPillarDelta {
  key: string;
  label: string;
  currentScore: number;
  projectedScore: number;
  delta: number;
}

export interface UpgradePathStage {
  step: number;
  stageLabel: string;
  module: BusinessModule;
  pairedWithModuleName: string;
  productivityFocus: string;
  compatibilityBoost: number;
  efficiencyGainPoints: number;
  cumulativeEfficiencyScore: number;
  complementaryReason: string;
  resolvesMissingDependency: boolean;
}

export interface BundleOptimizationResult {
  industry: string;
  workflowGoal: WorkflowGoalId;
  currentEfficiencyScore: number;
  projectedEfficiencyScore: number;
  efficiencyGain: number;
  workflowSummary: string;
  compatibilityHighlights: string[];
  pillarDeltas: WorkflowPillarDelta[];
  stages: UpgradePathStage[];
}

export type CompatibilityTier = 'ideal' | 'strong' | 'moderate';

export interface ModuleCompatibilityScore {
  score: number;
  tier: CompatibilityTier;
  label: string;
  reason: string;
  missingDepsCount: number;
}

interface WorkflowChainRule {
  industryKeywords: string[];
  orderedModuleIds: string[];
  label: string;
}

const INDUSTRY_WORKFLOW_CHAINS: WorkflowChainRule[] = [
  {
    industryKeywords: ['retail', 'supermarket', 'shop', 'store', 'fashion'],
    label: 'High-Velocity Retail & Checkout-to-Ledger Sync',
    orderedModuleIds: [
      'mod-adv-pos',
      'mod-adv-inventory',
      'mod-barcode-management',
      'mod-customer-loyalty',
      'mod-bank-reconciliation',
      'mod-tax-management',
      'mod-financial-reporting',
    ],
  },
  {
    industryKeywords: ['logistics', 'courier', 'delivery', 'fleet', 'freight', 'supply'],
    label: 'Dispatch Fleet Tracking, Multi-Depot Stock & Waybill Settlement',
    orderedModuleIds: [
      'mod-ind-logistics',
      'mod-delivery-management',
      'mod-multi-warehouse',
      'mod-stock-transfer',
      'mod-fixed-assets',
      'mod-expense-management',
      'mod-accounts-receivable',
    ],
  },
  {
    industryKeywords: ['service', 'consulting', 'agency', 'legal', 'professional'],
    label: 'Quote-to-Retainer Billing, Project Time & Client Portal',
    orderedModuleIds: [
      'mod-ind-services',
      'mod-crm-core',
      'mod-quotations',
      'mod-task-project',
      'mod-accounts-receivable',
      'mod-acc-retainer',
      'mod-payroll-core',
    ],
  },
  {
    industryKeywords: ['wholesale', 'distribution', 'fmcg'],
    label: 'Bulk Tier Pricing, Warehouse Allocation & Automated Reorder',
    orderedModuleIds: [
      'mod-ind-wholesale',
      'mod-multi-warehouse',
      'mod-stock-transfer',
      'mod-quotations',
      'mod-sales-orders',
      'mod-purchase-orders',
      'mod-accounts-payable',
    ],
  },
  {
    industryKeywords: ['pharmacy', 'health', 'clinic', 'medical'],
    label: 'FEFO Batch Expiry Control & Regulated Dispensing',
    orderedModuleIds: [
      'mod-ind-pharmacy',
      'mod-pharmacy-pos',
      'mod-batch-serial',
      'mod-expiry-management',
      'mod-tax-management',
      'mod-reorder-management',
    ],
  },
  {
    industryKeywords: ['restaurant', 'hospitality', 'hotel', 'lodge', 'catering'],
    label: 'Guest Check-In, Kitchen Order Routing & Shift Cost Control',
    orderedModuleIds: [
      'mod-restaurant-pos',
      'mod-ind-restaurant',
      'mod-adv-inventory',
      'mod-expense-management',
      'mod-employee-management',
      'mod-payroll-core',
    ],
  },
  {
    industryKeywords: ['manufacturing', 'factory', 'assembly', 'production'],
    label: 'BOM Workcenter Routing, Raw Material Procurement & QA',
    orderedModuleIds: [
      'mod-ind-manufacturing',
      'mod-mrp-workcenters',
      'mod-adv-inventory',
      'mod-purchase-orders',
      'mod-mrp-quality',
      'mod-cost-accounting',
      'mod-fixed-assets',
    ].filter((id) => id !== 'mod-cost-accounting'),
  },
  {
    industryKeywords: ['construction', 'real estate', 'property'],
    label: 'Site BOQ Budgeting, Milestone Progress & Vendor Controls',
    orderedModuleIds: [
      'mod-ind-construction',
      'mod-budget-management',
      'mod-task-project',
      'mod-purchase-orders',
      'mod-approval-workflows',
      'mod-accounts-payable',
    ],
  },
];

const DEFAULT_WORKFLOW_CHAIN = [
  'mod-adv-accounting',
  'mod-financial-reporting',
  'mod-tax-management',
  'mod-bank-reconciliation',
  'mod-cashflow-management',
  'mod-crm-core',
  'mod-payroll-core',
];

const AXIS_RECOMMENDATIONS: Record<string, string[]> = {
  finance: ['mod-financial-reporting', 'mod-bank-reconciliation', 'mod-cashflow-management', 'mod-tax-management'],
  operations: ['mod-approval-workflows', 'mod-purchase-orders', 'mod-task-project', 'mod-payroll-core'],
  sales_crm: ['mod-crm-core', 'mod-quotations', 'mod-sales-orders', 'mod-customer-loyalty'],
  inventory: ['mod-adv-inventory', 'mod-multi-warehouse', 'mod-barcode-management', 'mod-reorder-management'],
  marketing: ['mod-marketing-campaigns', 'mod-mkt-sms-whatsapp', 'mod-customer-loyalty'],
  security: ['mod-dev-backup-audit', 'mod-sec-google-authenticator', 'mod-ops-activity-log'],
};

function findBestWorkflowChain(industry: string): WorkflowChainRule | null {
  const lower = industry.toLowerCase();
  return (
    INDUSTRY_WORKFLOW_CHAINS.find((chain) =>
      chain.industryKeywords.some((kw) => lower.includes(kw))
    ) || null
  );
}

export function buildCompatibilityUpgradePath(
  industry: string,
  selectedModuleIds: string[],
  allModules: BusinessModule[],
  workflowGoal: WorkflowGoalId = 'balanced'
): BundleOptimizationResult {
  const activeModules = allModules.filter((m) => m.active);
  const moduleMap = new Map(activeModules.map((m) => [m.id, m]));
  const selectedSet = new Set(selectedModuleIds);
  const goalConfig = WORKFLOW_GOALS.find((g) => g.id === workflowGoal) || WORKFLOW_GOALS[0];
  const goalCategorySet = new Set(goalConfig.boostedCategories);
  const goalModuleSet = new Set(goalConfig.boostedModuleIds);

  const selectedModules = activeModules.filter((m) => selectedSet.has(m.id));
  const currentCoverage = computeOperationalCoverage(selectedModuleIds, activeModules);

  // Track which prerequisites are missing for currently selected modules
  const missingDepMap = new Map<string, string[]>(); // missingDepId -> list of selected parent module names
  selectedModules.forEach((mod) => {
    const deps = getDirectDependencies(mod, activeModules);
    deps.forEach((depId) => {
      const depMod = moduleMap.get(depId);
      if (depMod && !selectedSet.has(depId) && !isCoreModule(depMod)) {
        const list = missingDepMap.get(depId) || [];
        list.push(mod.name);
        missingDepMap.set(depId, list);
      }
    });
  });

  // Score every unselected candidate module based on compatibility & workflow impact
  const chainRule = findBestWorkflowChain(industry);
  const chainIds = chainRule ? chainRule.orderedModuleIds : DEFAULT_WORKFLOW_CHAIN;
  const weakestAxes = [...currentCoverage.axes].sort((a, b) => a.score - b.score).slice(0, 2);
  const weakestAxisBoostIds = new Set(
    weakestAxes.flatMap((ax) => AXIS_RECOMMENDATIONS[ax.key] || [])
  );

  interface ScoredCandidate {
    module: BusinessModule;
    score: number;
    resolvesMissingDependency: boolean;
    pairedWithModuleName: string;
    productivityFocus: string;
    complementaryReason: string;
  }

  const candidates: ScoredCandidate[] = [];

  activeModules.forEach((mod) => {
    if (selectedSet.has(mod.id)) return;
    if (isCoreModule(mod)) return; // Core modules are already bundled free

    let score = 0;
    const deps = getDirectDependencies(mod, activeModules);
    const matchedSelectedDeps = deps.filter((dId) => {
      const dMod = moduleMap.get(dId);
      return selectedSet.has(dId) || (dMod && isCoreModule(dMod));
    });

    // Does a selected module directly depend on THIS candidate? (Highest priority!)
    const parentsNeedingThis = missingDepMap.get(mod.id) || [];
    const resolvesMissingDependency = parentsNeedingThis.length > 0;
    if (resolvesMissingDependency) {
      score += 120 + parentsNeedingThis.length * 25;
    }

    // Selected workflow goal alignment
    if (workflowGoal !== 'balanced') {
      if (goalModuleSet.has(mod.id)) score += 62;
      if (goalCategorySet.has(mod.categoryId)) score += 38;
    }

    // Industry workflow chain affinity
    const chainIndex = chainIds.indexOf(mod.id);
    if (chainIndex >= 0) {
      score += 70 - chainIndex * 5;
    }

    // Operational coverage gap closure (weakest workflow pillar)
    if (weakestAxisBoostIds.has(mod.id)) {
      score += 42;
    }

    // Compatibility with currently selected modules
    score += matchedSelectedDeps.length * 14;

    // Popularity tiebreaker
    if (mod.isPopular) score += 10;

    if (score <= 15) return;

    const pairedName =
      parentsNeedingThis[0] ||
      (matchedSelectedDeps
        .map((id) => moduleMap.get(id)?.name)
        .find((name): name is string => Boolean(name && !name.includes('General Ledger'))) ||
        selectedModules[0]?.name ||
        'Core Ledger');

    const focus = resolvesMissingDependency
      ? 'Prerequisite Data Bridge'
      : chainIndex >= 0
        ? `${industry.split('&')[0].trim()} Workflow Velocity`
        : `${weakestAxes[0]?.label || 'Operational'} Gap Closure`;

    const reason = resolvesMissingDependency
      ? `Unlocks full automated sync for ${parentsNeedingThis.slice(0, 2).join(' & ')} by eliminating manual data imports.`
      : chainIndex >= 0
        ? `Next recommended step in the ${chainRule?.label || 'MSME workflow'} blueprint—integrates directly with ${pairedName}.`
        : `Elevates your lowest workflow pillar (${weakestAxes[0]?.label || 'Operations'}) and connects seamlessly with ${pairedName}.`;

    candidates.push({
      module: mod,
      score,
      resolvesMissingDependency,
      pairedWithModuleName: pairedName,
      productivityFocus: focus,
      complementaryReason: reason,
    });
  });

  candidates.sort((a, b) => b.score - a.score);
  const top3 = candidates.slice(0, 3);

  const stageNames = [
    'Stage 1 · Immediate Foundation',
    'Stage 2 · Workflow Automation',
    'Stage 3 · Peak Scale Efficiency',
  ];

  // Compute simulated efficiency scores before and after adding all stages
  const baseEfficiency = Math.min(96, Math.max(24, currentCoverage.overallScore));
  const projectedIds = [...selectedModuleIds, ...top3.map((c) => c.module.id)];
  const projectedCoverage = computeOperationalCoverage(projectedIds, activeModules);
  const rawProjected = Math.min(99, Math.max(baseEfficiency + top3.length * 6, projectedCoverage.overallScore + top3.length * 3));
  const efficiencyGain = Math.max(0, rawProjected - baseEfficiency);

  let runningGainLeft = efficiencyGain;
  let runningScore = baseEfficiency;
  const stages: UpgradePathStage[] = top3.map((item, idx) => {
    const isLast = idx === top3.length - 1;
    const stepGain = isLast
      ? Math.max(2, runningGainLeft)
      : Math.max(3, Math.round(efficiencyGain / Math.max(1, top3.length)));
    runningGainLeft = Math.max(0, runningGainLeft - stepGain);
    runningScore = Math.min(99, runningScore + stepGain);

    return {
      step: idx + 1,
      stageLabel: stageNames[idx] || `Stage ${idx + 1}`,
      module: item.module,
      pairedWithModuleName: item.pairedWithModuleName,
      productivityFocus: item.productivityFocus,
      compatibilityBoost: Math.min(99, 86 + (item.resolvesMissingDependency ? 12 : 7) - idx * 2),
      efficiencyGainPoints: stepGain,
      cumulativeEfficiencyScore: runningScore,
      complementaryReason: item.complementaryReason,
      resolvesMissingDependency: item.resolvesMissingDependency,
    };
  });

  const pillarDeltas: WorkflowPillarDelta[] = currentCoverage.axes.map((curAxis) => {
    const projAxis = projectedCoverage.axes.find((a) => a.key === curAxis.key);
    const projectedScore = projAxis ? projAxis.score : curAxis.score;
    return {
      key: curAxis.key,
      label: curAxis.label,
      currentScore: curAxis.score,
      projectedScore,
      delta: Math.max(0, projectedScore - curAxis.score),
    };
  });

  const highlights: string[] = [];
  if (missingDepMap.size > 0) {
    highlights.push(
      `${missingDepMap.size} prerequisite connection${missingDepMap.size === 1 ? '' : 's'} identified to prevent manual ledger handoffs`
    );
  } else {
    highlights.push('All selected modules have clean base dependencies');
  }
  highlights.push(
    `Strongest pillar: ${currentCoverage.strongestAxis.label} (${currentCoverage.strongestAxis.score}%) · Biggest upside: ${currentCoverage.weakestAxis.label} (${currentCoverage.weakestAxis.score}%)`
  );

  const workflowSummary =
    stages.length > 0
      ? `For ${goalConfig.label} (${industry}), this ${stages.length}-stage compatibility upgrade path raises workflow efficiency from ${baseEfficiency}% to ${rawProjected}% (+${efficiencyGain} pts).`
      : `Your ${industry} stack already covers all key ${goalConfig.label.toLowerCase()} workflow stages at ${baseEfficiency}% efficiency.`;

  return {
    industry,
    workflowGoal,
    currentEfficiencyScore: baseEfficiency,
    projectedEfficiencyScore: rawProjected,
    efficiencyGain,
    workflowSummary,
    compatibilityHighlights: highlights,
    pillarDeltas,
    stages,
  };
}

const BRIDGE_MODULE_IDS = new Set([
  'mod-financial-reporting',
  'mod-tax-management',
  'mod-bank-reconciliation',
  'mod-adv-inventory',
  'mod-crm-core',
  'mod-payroll-core',
  'mod-approval-workflows',
  'mod-cashflow-management',
]);

function clampCompatibilityScore(value: number): number {
  return Math.max(52, Math.min(99, Math.round(value)));
}

export function computeCompatibilityScoreMap(
  selectedModuleIds: string[],
  allModules: BusinessModule[],
  industry?: string
): Map<string, ModuleCompatibilityScore> {
  const result = new Map<string, ModuleCompatibilityScore>();
  if (allModules.length === 0) return result;

  const moduleMap = new Map(allModules.map((m) => [m.id, m]));
  const selectedSet = new Set(selectedModuleIds);
  const selectedModules = allModules.filter((m) => selectedSet.has(m.id));

  // Reverse dependency index: which selected modules directly depend on a given moduleId
  const requiredBySelectedMap = new Map<string, string[]>();
  const selectedCategoryCounts = new Map<string, number>();

  selectedModules.forEach((selMod) => {
    selectedCategoryCounts.set(
      selMod.categoryId,
      (selectedCategoryCounts.get(selMod.categoryId) || 0) + 1
    );
    const deps = getDirectDependencies(selMod, allModules);
    deps.forEach((depId) => {
      if (depId === selMod.id) return;
      const list = requiredBySelectedMap.get(depId) || [];
      list.push(selMod.name);
      requiredBySelectedMap.set(depId, list);
    });
  });

  const normalizedIndustry = (industry || '').trim();
  const chainRule = normalizedIndustry ? findBestWorkflowChain(normalizedIndustry) : null;
  const chainSet = new Set(chainRule ? chainRule.orderedModuleIds : DEFAULT_WORKFLOW_CHAIN);
  const industryTokens = normalizedIndustry
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((token) => token.length >= 3);

  allModules.forEach((mod) => {
    const isCore = isCoreModule(mod);
    const deps = getDirectDependencies(mod, allModules).filter((d) => d !== mod.id);

    const satisfiedNames: string[] = [];
    const missingNonCoreNames: string[] = [];

    deps.forEach((depId) => {
      const depMod = moduleMap.get(depId);
      if (!depMod) return;
      if (selectedSet.has(depId) || isCoreModule(depMod)) {
        satisfiedNames.push(depMod.name);
      } else {
        missingNonCoreNames.push(depMod.name);
      }
    });

    const missingDepsCount = missingNonCoreNames.length;

    // Empty bundle baseline scoring (measured against included MsmeBooks core foundation)
    if (selectedModules.length === 0) {
      let base = isCore ? 96 : deps.length === 0 ? 79 : 74;
      if (!isCore) {
        if (chainSet.has(mod.id)) base += 8;
        if (BRIDGE_MODULE_IDS.has(mod.id)) base += 4;
        if (mod.isPopular) base += 3;
        if (missingDepsCount > 0) base -= Math.min(18, missingDepsCount * 7);
      }
      const score = clampCompatibilityScore(base);
      const tier: ModuleCompatibilityScore['tier'] =
        score >= 88 ? 'ideal' : score >= 74 ? 'strong' : 'moderate';
      const label =
        isCore
          ? 'Core Sync'
          : missingDepsCount > 0
            ? 'Needs Prereq'
            : tier === 'ideal'
              ? 'Ideal Fit'
              : tier === 'strong'
                ? 'Strong Sync'
                : 'Moderate Fit';

      const reason = isCore
        ? 'Included free in the MsmeBooks core ledger foundation with instant zero-config sync.'
        : missingDepsCount > 0
          ? `Baseline integration readiness; pairs best after adding ${missingNonCoreNames.slice(0, 2).join(' & ')}.`
          : chainSet.has(mod.id) && normalizedIndustry
            ? `Aligned with the ${normalizedIndustry} workflow blueprint and core accounting engine.`
            : 'Ready for plug-and-play integration with the MsmeBooks core ledger.';

      result.set(mod.id, { score, tier, label, reason, missingDepsCount });
      return;
    }

    // Active bundle compatibility scoring
    let rawScore = isCore ? 84 : 62;

    // 1. Prerequisite readiness
    if (deps.length === 0) {
      rawScore += 14;
    } else {
      const satRatio = satisfiedNames.length / deps.length;
      rawScore += Math.round(satRatio * 20);
      if (missingDepsCount > 0) {
        rawScore -= Math.min(18, missingDepsCount * 7);
      }
    }

    // 2. Downstream / reverse synergy (already-selected modules directly depend on this module)
    const downstreamDependents = (requiredBySelectedMap.get(mod.id) || []).filter(
      (name) => name !== mod.name
    );
    if (downstreamDependents.length > 0) {
      rawScore += Math.min(24, 15 + (downstreamDependents.length - 1) * 5);
    }

    // 3. Category & bridge synergy with selected bundle
    const sameCatCount =
      (selectedCategoryCounts.get(mod.categoryId) || 0) - (selectedSet.has(mod.id) ? 1 : 0);
    if (sameCatCount > 0) {
      rawScore += Math.min(8, 5 + sameCatCount);
    }
    if (BRIDGE_MODULE_IDS.has(mod.id)) {
      rawScore += 4;
    }

    // 4. Industry & workflow blueprint alignment
    const modIndustryLower = (mod.industry || '').toLowerCase();
    const matchesSelectedIndustry =
      industryTokens.length > 0 && industryTokens.some((tok) => modIndustryLower.includes(tok));
    if (chainSet.has(mod.id)) {
      rawScore += 8;
    }
    if (matchesSelectedIndustry) {
      rawScore += 6;
    }

    // 5. Already active inside user's bundle cleanly
    if (selectedSet.has(mod.id) && missingDepsCount === 0) {
      rawScore += 4;
    }

    const score = clampCompatibilityScore(rawScore);
    const tier: ModuleCompatibilityScore['tier'] =
      score >= 88 ? 'ideal' : score >= 74 ? 'strong' : 'moderate';
    const label =
      missingDepsCount > 0 && score < 88
        ? 'Needs Prereq'
        : tier === 'ideal'
          ? 'Ideal Fit'
          : tier === 'strong'
            ? 'Strong Sync'
            : 'Moderate Fit';

    let reason = `Integrates cleanly with your ${selectedModules.length}-module bundle.`;
    if (missingDepsCount > 0) {
      reason = `Missing prerequisite: pair with ${missingNonCoreNames.slice(0, 2).join(' & ')} for full sync.`;
    } else if (downstreamDependents.length > 0) {
      reason = `Direct integration bridge for ${downstreamDependents.slice(0, 2).join(' & ')} in your bundle.`;
    } else if (satisfiedNames.length > 0) {
      reason = `Syncs directly with ${satisfiedNames.slice(0, 2).join(' & ')} in your active stack.`;
    } else if (chainSet.has(mod.id) && normalizedIndustry) {
      reason = `Recommended workflow match for your ${normalizedIndustry} bundle.`;
    }

    result.set(mod.id, { score, tier, label, reason, missingDepsCount });
  });

  return result;
}

export function computeModuleCompatibilityScore(
  module: BusinessModule,
  selectedModuleIds: string[],
  allModules: BusinessModule[],
  industry?: string
): ModuleCompatibilityScore {
  const map = computeCompatibilityScoreMap(selectedModuleIds, allModules, industry);
  return (
    map.get(module.id) || {
      score: 75,
      tier: 'strong',
      label: 'Strong Sync',
      reason: 'Integrates cleanly with the MsmeBooks ledger.',
      missingDepsCount: 0,
    }
  );
}
