import { BusinessModule } from '../types';
import { isCoreModule } from './moduleTierHelper';
import { getDirectDependencies } from './moduleDependencies';

export type ModuleComplexityLevel = 'low' | 'moderate' | 'high';
export type OnboardingPace = 'standard' | 'accelerated';
export type ComplexityTierLabel =
  | 'Rapid Launch'
  | 'Standard Rollout'
  | 'Enterprise Deployment';

export interface ModuleComplexityProfile {
  module: BusinessModule;
  complexity: ModuleComplexityLevel;
  setupHours: number;
  reason: string;
  dependencyCount: number;
}

export interface DeploymentPhase {
  id: 'provisioning' | 'configuration' | 'onboarding' | 'golive';
  index: 1 | 2 | 3 | 4;
  title: string;
  shortTitle: string;
  summary: string;
  startDay: number;
  endDay: number;
  durationDays: number;
  setupHours: number;
  tasks: string[];
  keyModules: string[];
  tone: 'blue' | 'emerald' | 'amber' | 'violet';
}

export interface TimelineDriver {
  id: string;
  label: string;
  detail: string;
  impactHours: number;
}

export interface DeploymentTimelineEstimate {
  pace: OnboardingPace;
  totalBusinessDays: number;
  standardBusinessDays: number;
  acceleratedBusinessDays: number;
  totalSetupHours: number;
  complexityTier: ComplexityTierLabel;
  complexityBreakdown: {
    lowCount: number;
    moderateCount: number;
    highCount: number;
  };
  teamSizeHours: number;
  footprintHours: number;
  moduleSetupHours: number;
  estimatedGoLiveDate: string;
  estimatedGoLiveShort: string;
  phases: DeploymentPhase[];
  moduleProfiles: ModuleComplexityProfile[];
  drivers: TimelineDriver[];
}

const HIGH_COMPLEXITY_MODULE_IDS = new Set<string>([
  'mod-multi-company-acc',
  'mod-multi-branch-inv',
  'mod-multi-warehouse',
  'mod-payroll-core',
  'mod-hrm-biometric-attendance',
  'mod-mrp-iot-bridge',
  'mod-mrp-workcenters',
  'mod-mrp-quality',
  'mod-ecommerce-sync',
  'mod-adv-accounting',
  'mod-ind-manufacturing',
  'mod-ind-pharmacy',
  'mod-ind-supermarket',
  'mod-ind-hotel',
  'mod-ai-copilot',
  'mod-dev-webhooks',
]);

const MODERATE_COMPLEXITY_CATEGORIES = new Set<string>([
  'pos',
  'inventory',
  'purchasing',
  'ecommerce',
  'industry',
  'helpdesk',
  'subscriptions',
  'sales_crm',
  'hrm_talent',
  'marketing',
  'documents',
]);

function roundHalf(value: number): number {
  return Math.round(value * 2) / 2;
}

function roundOne(value: number): number {
  return Math.round(value * 10) / 10;
}

export function classifyModuleComplexity(
  mod: BusinessModule,
  allModules: BusinessModule[]
): ModuleComplexityProfile {
  const deps = getDirectDependencies(mod, allModules);
  const depCount = deps.length;
  const core = isCoreModule(mod);

  if (mod.categoryId === 'tax_compliance') {
    return {
      module: mod,
      complexity: 'high',
      setupHours: 6.5,
      reason: 'Statutory authority API keys, tax mapping & sandbox compliance testing',
      dependencyCount: depCount,
    };
  }

  if (mod.categoryId === 'manufacturing_mrp') {
    return {
      module: mod,
      complexity: 'high',
      setupHours: 6.5,
      reason: 'Bill-of-materials routing, workcenter calibration & shop-floor rules',
      dependencyCount: depCount,
    };
  }

  if (mod.categoryId === 'payment_gateways' || mod.isOneTime) {
    return {
      module: mod,
      complexity: 'high',
      setupHours: 5,
      reason: 'Merchant settlement credentials, webhook signing & reconciliation rules',
      dependencyCount: depCount,
    };
  }

  if (
    mod.categoryId === 'integrations_ai' ||
    mod.categoryId === 'apps_integrations'
  ) {
    return {
      module: mod,
      complexity: 'high',
      setupHours: 4.5,
      reason: 'OAuth handshakes, field schema mapping & sync cadence setup',
      dependencyCount: depCount,
    };
  }

  if (HIGH_COMPLEXITY_MODULE_IDS.has(mod.id)) {
    return {
      module: mod,
      complexity: 'high',
      setupHours: 5,
      reason:
        depCount > 0
          ? `Multi-entity workflow spanning ${depCount} connected module dependencies`
          : 'Multi-entity orchestration & granular permission calibration',
      dependencyCount: depCount,
    };
  }

  if (!core && depCount >= 3) {
    return {
      module: mod,
      complexity: 'high',
      setupHours: 4.5,
      reason: `Cross-module integration across ${depCount} prerequisite workflows`,
      dependencyCount: depCount,
    };
  }

  if (!core || MODERATE_COMPLEXITY_CATEGORIES.has(mod.categoryId)) {
    const hours = roundHalf(2 + Math.min(2, depCount * 0.45));
    return {
      module: mod,
      complexity: 'moderate',
      setupHours: hours,
      reason:
        depCount > 0
          ? `Workflow configuration & alignment with ${depCount} linked module${depCount === 1 ? '' : 's'}`
          : 'Operational rules, templates & approval workflow configuration',
      dependencyCount: depCount,
    };
  }

  const coreHours = mod.id === 'mod-general-ledger' ? 1.5 : 1;
  return {
    module: mod,
    complexity: 'low',
    setupHours: coreHours,
    reason: 'Pre-configured core workspace template with rapid activation',
    dependencyCount: depCount,
  };
}

function addBusinessDays(startDate: Date, businessDays: number): Date {
  const result = new Date(startDate.getTime());
  let remaining = Math.max(0, Math.round(businessDays));
  while (remaining > 0) {
    result.setDate(result.getDate() + 1);
    const day = result.getDay();
    if (day !== 0 && day !== 6) {
      remaining -= 1;
    }
  }
  return result;
}

export function estimateDeploymentTimeline(params: {
  selectedModules: BusinessModule[];
  allModules: BusinessModule[];
  users: number;
  branches: number;
  warehouses: number;
  pace?: OnboardingPace;
  referenceDate?: Date;
}): DeploymentTimelineEstimate {
  const {
    selectedModules,
    allModules,
    users,
    branches,
    warehouses,
    pace = 'standard',
    referenceDate = new Date(),
  } = params;

  const safeUsers = Math.max(1, Math.round(users || 1));
  const safeBranches = Math.max(1, Math.round(branches || 1));
  const safeWarehouses = Math.max(1, Math.round(warehouses || 1));

  const complexityOrder: Record<ModuleComplexityLevel, number> = {
    high: 3,
    moderate: 2,
    low: 1,
  };

  const moduleProfiles = selectedModules
    .map((mod) => classifyModuleComplexity(mod, allModules))
    .sort((a, b) => {
      const diff = complexityOrder[b.complexity] - complexityOrder[a.complexity];
      if (diff !== 0) return diff;
      return b.setupHours - a.setupHours;
    });

  let lowCount = 0;
  let moderateCount = 0;
  let highCount = 0;
  let rawModuleHours = 0;

  moduleProfiles.forEach((p) => {
    rawModuleHours += p.setupHours;
    if (p.complexity === 'high') highCount += 1;
    else if (p.complexity === 'moderate') moderateCount += 1;
    else lowCount += 1;
  });

  // Apply modest parallelization efficiency when bundling many similar modules
  const parallelFactor =
    selectedModules.length <= 6
      ? 1
      : Math.max(0.68, 1 - (selectedModules.length - 6) * 0.014);
  const moduleSetupHours = roundHalf(
    selectedModules.length === 0 ? 0 : Math.max(1.5, rawModuleHours * parallelFactor)
  );

  // Team size effort: seat provisioning + role permissions + department training
  const teamSizeHours = roundHalf(
    safeUsers <= 5
      ? safeUsers * 0.5
      : safeUsers <= 20
        ? 2.5 + (safeUsers - 5) * 0.4
        : 8.5 + Math.sqrt(safeUsers - 20) * 1.9
  );

  // Multi-branch & multi-warehouse routing / inventory node setup
  const extraBranches = Math.max(0, safeBranches - 1);
  const extraWarehouses = Math.max(0, safeWarehouses - 1);
  const footprintHours = roundHalf(
    extraBranches * 2.5 + extraWarehouses * 2.0 + (extraBranches + extraWarehouses > 0 ? 1 : 0)
  );

  // Base provisioning & verification baseline
  const baseProvisioningHours = 2.5;
  const verificationHours = roundHalf(
    2 + Math.min(8, selectedModules.length * 0.25 + highCount * 0.5 + extraBranches * 0.4)
  );

  const totalSetupHours = roundHalf(
    baseProvisioningHours + moduleSetupHours + teamSizeHours + footprintHours + verificationHours
  );

  // Compute phased day durations (6 productive implementation hours/day for standard, 8.2 for accelerated)
  const paceMultiplier = pace === 'accelerated' ? 0.72 : 1;

  const p1RawDays = Math.max(0.5, (baseProvisioningHours / 5) * paceMultiplier);
  const p2RawDays =
    selectedModules.length === 0
      ? 0.5 * paceMultiplier
      : Math.max(1, ((moduleSetupHours + extraWarehouses * 0.6) / 6) * paceMultiplier);
  const p3RawDays = Math.max(
    1,
    ((teamSizeHours + footprintHours * 0.85) / 6) * paceMultiplier
  );
  const p4RawDays = Math.max(1, (verificationHours / 5.5) * paceMultiplier);

  // Staggered phase schedule (realistic overlap between configuration, team training, and UAT)
  const p1Start = 0;
  const p1Dur = roundOne(p1RawDays);
  const p1End = roundOne(p1Start + p1Dur);

  const p2Start = roundOne(Math.max(0.3, p1End * 0.6));
  const p2Dur = roundOne(p2RawDays);
  const p2End = roundOne(p2Start + p2Dur);

  const p3Start = roundOne(p2Start + Math.min(1.5, p2Dur * 0.35));
  const p3Dur = roundOne(p3RawDays);
  const p3End = roundOne(p3Start + p3Dur);

  const p4Start = roundOne(Math.max(p2End, p3End) - Math.min(0.6, p4RawDays * 0.3));
  const p4Dur = roundOne(p4RawDays);
  const p4End = roundOne(Math.max(p2End, p3End, p4Start + p4Dur));

  const standardTotalExact = (() => {
    const stdP1 = Math.max(0.5, baseProvisioningHours / 5);
    const stdP2 =
      selectedModules.length === 0
        ? 0.5
        : Math.max(1, (moduleSetupHours + extraWarehouses * 0.6) / 6);
    const stdP3 = Math.max(1, (teamSizeHours + footprintHours * 0.85) / 6);
    const stdP4 = Math.max(1, verificationHours / 5.5);
    const s2 = Math.max(0.3, stdP1 * 0.6);
    const s3 = s2 + Math.min(1.5, stdP2 * 0.35);
    const maxMid = Math.max(s2 + stdP2, s3 + stdP3);
    const s4 = maxMid - Math.min(0.6, stdP4 * 0.3);
    return Math.max(2, Math.ceil(Math.max(maxMid, s4 + stdP4)));
  })();

  const acceleratedTotalExact = Math.max(2, Math.ceil(standardTotalExact * 0.72));
  const totalBusinessDays = Math.max(2, Math.ceil(p4End));

  const complexityTier: ComplexityTierLabel =
    totalBusinessDays >= 10 || highCount >= 4 || safeUsers >= 45 || safeBranches >= 5
      ? 'Enterprise Deployment'
      : totalBusinessDays >= 5 || highCount >= 1 || selectedModules.length >= 7 || safeUsers >= 15
        ? 'Standard Rollout'
        : 'Rapid Launch';

  const goLiveDateObj = addBusinessDays(referenceDate, totalBusinessDays);
  const estimatedGoLiveDate = goLiveDateObj.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
  const estimatedGoLiveShort = goLiveDateObj.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });

  const highModuleNames = moduleProfiles
    .filter((p) => p.complexity === 'high')
    .slice(0, 4)
    .map((p) => p.module.name);
  const moderateModuleNames = moduleProfiles
    .filter((p) => p.complexity === 'moderate')
    .slice(0, 4)
    .map((p) => p.module.name);
  const lowModuleNames = moduleProfiles
    .filter((p) => p.complexity === 'low')
    .slice(0, 4)
    .map((p) => p.module.name);

  const phases: DeploymentPhase[] = [
    {
      id: 'provisioning',
      index: 1,
      title: 'Workspace & Core Provisioning',
      shortTitle: 'Workspace Setup',
      summary: 'Cloud tenant initialization, base chart of accounts, fiscal calendar & currency setup.',
      startDay: p1Start,
      endDay: p1End,
      durationDays: p1Dur,
      setupHours: baseProvisioningHours,
      tasks: [
        'Provision isolated MsmeBooks cloud workspace & regional ledger',
        'Configure base fiscal currency, tax defaults & opening balance templates',
        ...(lowModuleNames.length > 0
          ? [`Activate ${lowModuleNames.length} foundational core template${lowModuleNames.length === 1 ? '' : 's'}`]
          : ['Prepare core accounting & approval workspace defaults']),
      ],
      keyModules: lowModuleNames,
      tone: 'blue',
    },
    {
      id: 'configuration',
      index: 2,
      title: 'Module Configuration & Integrations',
      shortTitle: 'Module Config',
      summary:
        selectedModules.length > 0
          ? `Tailor workflows, API/webhook credentials & data rules across ${selectedModules.length} selected module${selectedModules.length === 1 ? '' : 's'}.`
          : 'Configure selected business modules, automation rules & external integrations.',
      startDay: p2Start,
      endDay: p2End,
      durationDays: p2Dur,
      setupHours: moduleSetupHours,
      tasks: [
        highCount > 0
          ? `Complete specialized API, tax compliance or MRP setup for ${highCount} high-complexity module${highCount === 1 ? '' : 's'}`
          : 'Enable streamlined module workflows and approval thresholds',
        moderateCount > 0
          ? `Configure operational rules across ${moderateCount} standard workflow module${moderateCount === 1 ? '' : 's'}`
          : 'Link default cross-module journal & stock posting triggers',
        extraWarehouses > 0
          ? `Map stock transfer routes across ${safeWarehouses} storage warehouses`
          : 'Validate master product, customer & vendor import templates',
      ],
      keyModules: [...highModuleNames, ...moderateModuleNames].slice(0, 5),
      tone: 'emerald',
    },
    {
      id: 'onboarding',
      index: 3,
      title: 'Team Roles, Training & Site Rollout',
      shortTitle: 'Team & Sites',
      summary: `Provision ${safeUsers} team seat${safeUsers === 1 ? '' : 's'}, role-based access & roll out across ${safeBranches} branch${safeBranches === 1 ? '' : 'es'}.`,
      startDay: p3Start,
      endDay: p3End,
      durationDays: p3Dur,
      setupHours: roundHalf(teamSizeHours + footprintHours),
      tasks: [
        `Onboard ${safeUsers} team user${safeUsers === 1 ? '' : 's'} with department-scoped permissions`,
        safeBranches > 1
          ? `Establish branch registers & consolidated reporting across ${safeBranches} locations`
          : 'Run role-specific live walkthrough for Finance & Operations leads',
        safeWarehouses > 1
          ? `Calibrate receiving/dispatch permissions across ${safeWarehouses} warehouses`
          : 'Conduct guided day-in-the-life workflow sessions',
      ],
      keyModules: moduleProfiles
        .filter((p) =>
          ['pos', 'hrm_talent', 'operations', 'inventory', 'sales_crm'].includes(p.module.categoryId)
        )
        .slice(0, 4)
        .map((p) => p.module.name),
      tone: 'amber',
    },
    {
      id: 'golive',
      index: 4,
      title: 'Verification, UAT & Go-Live Cutover',
      shortTitle: 'Go-Live Check',
      summary: 'End-to-end transaction dry runs, audit trail checks & production cutover sign-off.',
      startDay: p4Start,
      endDay: p4End,
      durationDays: p4Dur,
      setupHours: verificationHours,
      tasks: [
        'Run parallel dry-run invoices, stock adjustments & ledger postings',
        highCount > 0
          ? 'Verify live webhook, tax authority & gateway settlement callbacks'
          : 'Validate opening balances and automated financial report accuracy',
        'Switch active operations to production with dedicated post-launch support',
      ],
      keyModules: highModuleNames.slice(0, 3),
      tone: 'violet',
    },
  ];

  const drivers: TimelineDriver[] = [
    {
      id: 'modules',
      label: 'Module Stack Complexity',
      detail:
        selectedModules.length === 0
          ? 'No modules selected yet'
          : `${highCount} high · ${moderateCount} moderate · ${lowCount} core`,
      impactHours: moduleSetupHours,
    },
    {
      id: 'team',
      label: 'Team Size & Permissions',
      detail: `${safeUsers} seat${safeUsers === 1 ? '' : 's'} & role training`,
      impactHours: teamSizeHours,
    },
    {
      id: 'footprint',
      label: 'Branch & Warehouse Scale',
      detail: `${safeBranches} branch${safeBranches === 1 ? '' : 'es'} · ${safeWarehouses} warehouse${safeWarehouses === 1 ? '' : 's'}`,
      impactHours: footprintHours,
    },
    {
      id: 'qa',
      label: 'Provisioning & Go-Live QA',
      detail: 'Tenant setup, dry runs & sign-off',
      impactHours: roundHalf(baseProvisioningHours + verificationHours),
    },
  ];

  return {
    pace,
    totalBusinessDays,
    standardBusinessDays: standardTotalExact,
    acceleratedBusinessDays: acceleratedTotalExact,
    totalSetupHours,
    complexityTier,
    complexityBreakdown: {
      lowCount,
      moderateCount,
      highCount,
    },
    teamSizeHours,
    footprintHours,
    moduleSetupHours,
    estimatedGoLiveDate,
    estimatedGoLiveShort,
    phases,
    moduleProfiles,
    drivers,
  };
}
