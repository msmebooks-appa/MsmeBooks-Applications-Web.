import {
  MarketplaceApp,
  PlanRequirement,
  WorkspaceProfile,
} from '../types/marketplace';

export type CompatibilityOverallStatus =
  | 'compatible'
  | 'caution'
  | 'action_required'
  | 'conflict';

export interface CompatibilityConflictFinding {
  id: string;
  relatedAppId: string;
  relatedAppName: string;
  severity: 'high' | 'medium';
  title: string;
  description: string;
  resolution: string;
}

export interface CompatibilityRequirementFinding {
  id: string;
  title: string;
  description: string;
  requiredAppIds: string[];
  requiredApps: MarketplaceApp[];
  satisfiedByApp?: MarketplaceApp;
  isSatisfied: boolean;
  requirementType: 'required' | 'recommended';
}

export interface CompatibilitySynergyFinding {
  id: string;
  relatedAppId: string;
  relatedAppName: string;
  title: string;
  description: string;
}

export interface PlanCompatibilityResult {
  passed: boolean;
  requiredPlan: PlanRequirement;
  currentPlan: WorkspaceProfile['plan'];
  message: string;
}

export interface CompatibilityReport {
  overallStatus: CompatibilityOverallStatus;
  summaryTitle: string;
  summaryDescription: string;
  conflicts: CompatibilityConflictFinding[];
  missingRequirements: CompatibilityRequirementFinding[];
  satisfiedRequirements: CompatibilityRequirementFinding[];
  planCheck: PlanCompatibilityResult;
  synergies: CompatibilitySynergyFinding[];
  installedScannedCount: number;
}

interface ConflictRule {
  id: string;
  appA: string;
  appB: string;
  severity: 'high' | 'medium';
  title: string;
  description: string;
  resolution: string;
}

interface DependencyRule {
  id: string;
  targetAppId: string;
  requiredAnyOf: string[];
  requirementType: 'required' | 'recommended';
  title: string;
  description: string;
}

interface SynergyRule {
  id: string;
  appA: string;
  appB: string;
  title: string;
  description: string;
}

const PLAN_TIER_RANK: Record<WorkspaceProfile['plan'], number> = {
  Starter: 1,
  Growth: 2,
  Enterprise: 3,
};

const REQUIRED_PLAN_MIN_RANK: Record<PlanRequirement, number> = {
  'All Plans': 0,
  'Starter & Above': 1,
  'Growth & Above': 2,
  'Enterprise Only': 3,
};

const CONFLICT_RULES: ConflictRule[] = [
  {
    id: 'conflict-paystack-flutterwave',
    appA: 'paystack-payments',
    appB: 'flutterwave-global-payments',
    severity: 'high',
    title: 'Primary Checkout Gateway Collision',
    description:
      'Both gateways register default invoice checkout payment links and settlement webhooks for NGN, GHS, and KES, which can produce duplicate ledger receipts.',
    resolution:
      'Disconnect one primary gateway or configure currency-based routing (e.g., Paystack for NGN, Flutterwave for pan-African cross-border settlements).',
  },
  {
    id: 'conflict-paystack-stripe',
    appA: 'paystack-payments',
    appB: 'stripe-cross-border',
    severity: 'medium',
    title: 'Overlapping Invoice Payment Webhook',
    description:
      'Paystack and Stripe both bind to the default MsmeBooks invoice payment callback URL unless scoped by billing currency.',
    resolution:
      'Scope Stripe strictly to USD, GBP, and EUR invoices while keeping Paystack active for African local currencies.',
  },
  {
    id: 'conflict-flutterwave-stripe',
    appA: 'flutterwave-global-payments',
    appB: 'stripe-cross-border',
    severity: 'medium',
    title: 'Dual Cross-Border Card Routing Overlap',
    description:
      'Running Flutterwave Global Checkout and Stripe simultaneously on international invoices may trigger conflicting FX settlement journal entries.',
    resolution:
      'Assign one gateway per storefront region or disconnect the redundant international processor.',
  },
  {
    id: 'conflict-paystack-moniepoint',
    appA: 'paystack-payments',
    appB: 'moniepoint-terminal-reconciliation',
    severity: 'medium',
    title: 'POS Terminal Settlement Batch Overlap',
    description:
      'Both integrations write automated POS card settlement entries into the same clearing bank account ledger.',
    resolution:
      'Enable terminal-ID filtering in Moniepoint settings so only physical Moniepoint POS terminals post to the terminal clearing ledger.',
  },
  {
    id: 'conflict-woo-shopify',
    appA: 'woocommerce-sync',
    appB: 'shopify-connector',
    severity: 'high',
    title: 'E-Commerce Stock Deduction Race Condition',
    description:
      'Connecting both WooCommerce and Shopify to the same MsmeBooks inventory catalog without SKU channel partitioning causes conflicting stock-level overrides.',
    resolution:
      'Disconnect one storefront sync or enable Multi-Warehouse SKU channel allocation before activating the second store.',
  },
  {
    id: 'conflict-barcode-fashion-sku',
    appA: 'barcode-batch-expiry',
    appB: 'fashion-variant-matrix',
    severity: 'high',
    title: 'Competing SKU Attribute Schema',
    description:
      'Barcode Batch & Expiry Matrix binds items to Lot/Expiry tracking, whereas Fashion Variant Matrix restructures SKUs around Size/Color grids.',
    resolution:
      'Keep only the inventory matrix module aligned with your primary catalog or isolate item groups into separate branches.',
  },
  {
    id: 'conflict-hotel-restaurant-pos',
    appA: 'hotel-pms-folio',
    appB: 'restaurant-pos-kds',
    severity: 'medium',
    title: 'Shared Front-Desk Register Webhook',
    description:
      'Both hospitality modules attach to MsmeBooks POS receipt numbering and daily shift closeouts.',
    resolution:
      'Configure separate terminal register IDs for Kitchen/Bar POS versus Hotel Front Desk folio postings.',
  },
];

const DEPENDENCY_RULES: DependencyRule[] = [
  {
    id: 'dep-predictive-stock-warehouse',
    targetAppId: 'predictive-stock-ai',
    requiredAnyOf: ['multi-warehouse-operations'],
    requirementType: 'required',
    title: 'Requires Multi-Warehouse & Transfer Operations',
    description:
      'Predictive Stock Replenishment AI relies on warehouse stock-level telemetry and inter-branch transfer logs to calculate automated reorder points.',
  },
  {
    id: 'dep-wholesale-van-warehouse',
    targetAppId: 'wholesale-van-sales',
    requiredAnyOf: ['multi-warehouse-operations'],
    requirementType: 'required',
    title: 'Requires Multi-Warehouse & Transfer Operations',
    description:
      'Field delivery vans are modeled as mobile sub-warehouses and require Multi-Warehouse & Transfer Operations to load and reconcile van stock.',
  },
  {
    id: 'dep-sendy-ecommerce',
    targetAppId: 'sendy-kwik-logistics',
    requiredAnyOf: ['woocommerce-sync', 'shopify-connector'],
    requirementType: 'required',
    title: 'Requires an Online Storefront Connector',
    description:
      'Automated waybill generation and dispatch rider pickup require live order webhooks from either WooCommerce Store Synchronizer or Shopify Omnichannel Connector.',
  },
  {
    id: 'dep-loyalty-payment-or-whatsapp',
    targetAppId: 'customer-loyalty-rewards',
    requiredAnyOf: [
      'paystack-payments',
      'flutterwave-global-payments',
      'moniepoint-terminal-reconciliation',
      'whatsapp-business-connector',
    ],
    requirementType: 'required',
    title: 'Requires Customer Payment or Messaging Channel',
    description:
      'Customer Loyalty & Points Redemption requires an active checkout or WhatsApp messaging integration to award and notify customers of earned points.',
  },
  {
    id: 'dep-hotel-pms-branch',
    targetAppId: 'hotel-pms-folio',
    requiredAnyOf: ['multi-branch-consolidated'],
    requirementType: 'required',
    title: 'Requires Multi-Branch Consolidated Accounting',
    description:
      'Hotel PMS room folios, departmental revenue centers (Rooms, F&B, Spa), and city-ledger taxes require Multi-Branch Consolidated Accounting.',
  },
  {
    id: 'dep-construction-branch',
    targetAppId: 'construction-job-costing',
    requiredAnyOf: ['multi-branch-consolidated'],
    requirementType: 'required',
    title: 'Requires Multi-Branch Consolidated Accounting',
    description:
      'Project site cost centers and BOQ variance tracking require Multi-Branch Consolidated Accounting for per-site P&L isolation.',
  },
  {
    id: 'dep-restaurant-payment',
    targetAppId: 'restaurant-pos-kds',
    requiredAnyOf: [
      'paystack-payments',
      'moniepoint-terminal-reconciliation',
      'flutterwave-global-payments',
    ],
    requirementType: 'required',
    title: 'Requires a Connected Payment or POS Terminal Integration',
    description:
      'Table split-billing and QR pay-at-table settlements depend on an active payment gateway or POS terminal reconciliation connector.',
  },
  {
    id: 'dep-einvoicing-payment-rec',
    targetAppId: 'firs-nrs-einvoicing',
    requiredAnyOf: [
      'paystack-payments',
      'flutterwave-global-payments',
      'moniepoint-terminal-reconciliation',
    ],
    requirementType: 'recommended',
    title: 'Recommended Payment Settlement Feed',
    description:
      'Connect a payment gateway so fiscalized VAT invoices are automatically marked settled with matching bank remittance timestamps.',
  },
];

const SYNERGY_RULES: SynergyRule[] = [
  {
    id: 'syn-paystack-ai',
    appA: 'paystack-payments',
    appB: 'ai-business-analyst',
    title: 'Real-Time Settlement Cashflow Forecasting',
    description:
      'Live Paystack payout inflows feed directly into AI Business Analyst cash-runway projections.',
  },
  {
    id: 'syn-whatsapp-einvoicing',
    appA: 'whatsapp-business-connector',
    appB: 'firs-nrs-einvoicing',
    title: 'Instant Fiscalized Receipt Delivery',
    description:
      'Automatically dispatches QR-verified FIRS/NRS e-invoices to customers on WhatsApp.',
  },
  {
    id: 'syn-warehouse-barcode',
    appA: 'multi-warehouse-operations',
    appB: 'barcode-batch-expiry',
    title: 'Branch-Level Batch & Expiry Tracking',
    description:
      'Tracks FEFO expiry batches separately across every active depot warehouse.',
  },
  {
    id: 'syn-warehouse-predictive',
    appA: 'multi-warehouse-operations',
    appB: 'predictive-stock-ai',
    title: 'Automated Inter-Depot Reorder Transfers',
    description:
      'Generates transfer suggestions from overstocked depots before branch stockouts occur.',
  },
  {
    id: 'syn-whatsapp-loyalty',
    appA: 'whatsapp-business-connector',
    appB: 'customer-loyalty-rewards',
    title: 'Automated Points Balance Alerts',
    description:
      'Sends cashback vouchers and points-balance updates straight to customers via WhatsApp.',
  },
  {
    id: 'syn-ai-ocr-analyst',
    appA: 'ai-receipt-voucher-ocr',
    appB: 'ai-business-analyst',
    title: 'Automated Expense-to-Margin Intelligence',
    description:
      'Scanned supplier receipts enrich AI Business Analyst margin and expense-spike anomaly alerts.',
  },
];

export function analyzeAppCompatibility(
  targetApp: MarketplaceApp,
  installedApps: MarketplaceApp[],
  allApps: MarketplaceApp[],
  workspace: WorkspaceProfile
): CompatibilityReport {
  const installedIds = new Set(installedApps.map((a) => a.id));
  const appLookup = new Map(allApps.map((a) => [a.id, a]));

  // 1. Check Workspace Plan Compatibility
  const currentRank = PLAN_TIER_RANK[workspace.plan];
  const minRequiredRank = REQUIRED_PLAN_MIN_RANK[targetApp.compatibility.requiredPlan];
  const planPassed = currentRank >= minRequiredRank;

  const planCheck: PlanCompatibilityResult = {
    passed: planPassed,
    requiredPlan: targetApp.compatibility.requiredPlan,
    currentPlan: workspace.plan,
    message: planPassed
      ? `Your ${workspace.plan} plan satisfies the "${targetApp.compatibility.requiredPlan}" requirement.`
      : `This app requires the ${targetApp.compatibility.requiredPlan} tier, but your workspace is currently on ${workspace.plan}.`,
  };

  // 2. Check Conflicts with Installed Apps
  const conflicts: CompatibilityConflictFinding[] = [];
  for (const rule of CONFLICT_RULES) {
    let conflictingId: string | null = null;
    if (rule.appA === targetApp.id && installedIds.has(rule.appB)) {
      conflictingId = rule.appB;
    } else if (rule.appB === targetApp.id && installedIds.has(rule.appA)) {
      conflictingId = rule.appA;
    }

    if (conflictingId) {
      const relatedApp = appLookup.get(conflictingId);
      if (relatedApp) {
        conflicts.push({
          id: rule.id,
          relatedAppId: relatedApp.id,
          relatedAppName: relatedApp.name,
          severity: rule.severity,
          title: rule.title,
          description: rule.description,
          resolution: rule.resolution,
        });
      }
    }
  }

  // 3. Check Required / Recommended Dependencies
  const missingRequirements: CompatibilityRequirementFinding[] = [];
  const satisfiedRequirements: CompatibilityRequirementFinding[] = [];

  for (const rule of DEPENDENCY_RULES) {
    if (rule.targetAppId !== targetApp.id) continue;

    const requiredApps = rule.requiredAnyOf
      .map((id) => appLookup.get(id))
      .filter((a): a is MarketplaceApp => Boolean(a));

    if (requiredApps.length === 0) continue;

    const satisfiedApp = requiredApps.find((reqApp) => installedIds.has(reqApp.id));
    const finding: CompatibilityRequirementFinding = {
      id: rule.id,
      title: rule.title,
      description: rule.description,
      requiredAppIds: rule.requiredAnyOf,
      requiredApps,
      satisfiedByApp: satisfiedApp,
      isSatisfied: Boolean(satisfiedApp),
      requirementType: rule.requirementType,
    };

    if (satisfiedApp) {
      satisfiedRequirements.push(finding);
    } else {
      missingRequirements.push(finding);
    }
  }

  // 4. Check Synergies with Currently Installed Apps
  const synergies: CompatibilitySynergyFinding[] = [];
  for (const rule of SYNERGY_RULES) {
    let partnerId: string | null = null;
    if (rule.appA === targetApp.id && installedIds.has(rule.appB)) {
      partnerId = rule.appB;
    } else if (rule.appB === targetApp.id && installedIds.has(rule.appA)) {
      partnerId = rule.appA;
    }

    if (partnerId) {
      const partnerApp = appLookup.get(partnerId);
      if (partnerApp) {
        synergies.push({
          id: rule.id,
          relatedAppId: partnerApp.id,
          relatedAppName: partnerApp.name,
          title: rule.title,
          description: rule.description,
        });
      }
    }
  }

  // 5. Compute Overall Status & Summary
  const hardMissing = missingRequirements.filter((r) => r.requirementType === 'required');
  const softMissing = missingRequirements.filter((r) => r.requirementType === 'recommended');
  const highConflicts = conflicts.filter((c) => c.severity === 'high');

  let overallStatus: CompatibilityOverallStatus = 'compatible';
  let summaryTitle = 'Compatible with Your Workspace';
  let summaryDescription = `Checked against ${installedApps.length} installed integration${
    installedApps.length === 1 ? '' : 's'
  } and your ${workspace.plan} plan. No conflicts or missing prerequisites found.`;

  if (highConflicts.length > 0 || (conflicts.length > 0 && hardMissing.length > 0)) {
    overallStatus = 'conflict';
    summaryTitle =
      conflicts.length === 1
        ? `Potential Conflict with ${conflicts[0].relatedAppName}`
        : `${conflicts.length} Compatibility Conflicts Detected`;
    summaryDescription =
      conflicts[0].description;
  } else if (hardMissing.length > 0 || !planPassed) {
    overallStatus = 'action_required';
    if (hardMissing.length > 0 && !planPassed) {
      summaryTitle = 'Prerequisite Integration & Plan Upgrade Required';
      summaryDescription = `${hardMissing[0].title} and requires ${targetApp.compatibility.requiredPlan}.`;
    } else if (hardMissing.length > 0) {
      summaryTitle = hardMissing[0].title;
      summaryDescription = hardMissing[0].description;
    } else {
      summaryTitle = `Requires ${targetApp.compatibility.requiredPlan} Workspace Plan`;
      summaryDescription = planCheck.message;
    }
  } else if (conflicts.length > 0 || softMissing.length > 0) {
    overallStatus = 'caution';
    if (conflicts.length > 0) {
      summaryTitle = `Routing Caution: Overlaps with ${conflicts[0].relatedAppName}`;
      summaryDescription = conflicts[0].resolution;
    } else {
      summaryTitle = softMissing[0].title;
      summaryDescription = softMissing[0].description;
    }
  }

  return {
    overallStatus,
    summaryTitle,
    summaryDescription,
    conflicts,
    missingRequirements,
    satisfiedRequirements,
    planCheck,
    synergies,
    installedScannedCount: installedApps.length,
  };
}
