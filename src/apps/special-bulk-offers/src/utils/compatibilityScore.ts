import { BusinessModule } from '../types';
import { buildModuleDependencySubgraph } from './moduleDependencies';
import { isCoreModule } from './moduleTierHelper';
import { getModuleTechnicalRequirements } from './moduleTechnicalSpecs';

export interface CompatibilityFactor {
  label: string;
  score: number;
  maxScore: number;
  detail: string;
}

export interface CompatibilityResult {
  score: number; // 0 - 100
  tierLabel: 'Seamless Fit' | 'High Compatibility' | 'Needs Prerequisites';
  summary: string;
  installedCountAnalyzed: number;
  matchedModules: BusinessModule[];
  missingPrerequisites: BusinessModule[];
  factors: CompatibilityFactor[];
}

const COMPLEMENTARY_CATEGORY_MAP: Record<string, string[]> = {
  accounting: ['pos', 'inventory', 'purchasing', 'tax_compliance', 'payment_gateways', 'operations'],
  pos: ['inventory', 'accounting', 'sales_crm', 'payment_gateways', 'communication_messaging'],
  inventory: ['pos', 'purchasing', 'accounting', 'ecommerce', 'manufacturing_mrp'],
  sales_crm: ['marketing', 'ecommerce', 'helpdesk', 'communication_messaging', 'accounting'],
  purchasing: ['inventory', 'accounting', 'operations'],
  ecommerce: ['inventory', 'payment_gateways', 'sales_crm', 'marketing'],
  operations: ['accounting', 'hrm_talent', 'documents', 'security_access'],
  hrm_talent: ['operations', 'accounting', 'documents'],
  tax_compliance: ['accounting', 'pos', 'ecommerce'],
  payment_gateways: ['accounting', 'ecommerce', 'pos', 'subscriptions'],
  integrations_ai: ['accounting', 'inventory', 'sales_crm', 'purchasing'],
  security_access: ['operations', 'accounting', 'pos'],
  communication_messaging: ['sales_crm', 'operations', 'helpdesk', 'ecommerce'],
};

export function computeModuleCompatibility(
  targetModule: BusinessModule,
  allModules: BusinessModule[],
  selectedModuleIds: string[],
  purchasedModuleIds: string[]
): CompatibilityResult {
  // Build user's active existing setup from installed (purchased) + selected + core included modules
  const coreIds = allModules.filter((m) => m.active && isCoreModule(m)).map((m) => m.id);
  const effectiveSetupSet = new Set<string>([
    ...purchasedModuleIds,
    ...selectedModuleIds,
    ...coreIds,
  ]);
  // Analyze integration against *other* modules in the user's setup
  effectiveSetupSet.delete(targetModule.id);

  const setupIds = Array.from(effectiveSetupSet);
  const setupModules = allModules.filter((m) => effectiveSetupSet.has(m.id));

  const subgraph = buildModuleDependencySubgraph(targetModule, allModules, setupIds);
  const directPrereqs = allModules.filter((m) =>
    subgraph.directPrerequisiteIds.includes(m.id)
  );
  const satisfiedPrereqs = directPrereqs.filter((m) => effectiveSetupSet.has(m.id));
  const missingPrerequisites = directPrereqs.filter(
    (m) => !effectiveSetupSet.has(m.id) && !isCoreModule(m)
  );

  // 1. Prerequisite Readiness (50 pts)
  let prereqScore = 50;
  let prereqDetail = 'Standalone module — zero external prerequisites required.';
  if (directPrereqs.length > 0) {
    const ratio = satisfiedPrereqs.length / directPrereqs.length;
    prereqScore = Math.round(50 * ratio);
    prereqDetail =
      missingPrerequisites.length === 0
        ? `All ${directPrereqs.length} prerequisite link${directPrereqs.length === 1 ? '' : 's'} already active in your setup.`
        : `${satisfiedPrereqs.length} of ${directPrereqs.length} prerequisites active (${missingPrerequisites.length} recommended).`;
  }

  // 2. Category & Workflow Synergy (25 pts)
  const complementaryCats = new Set(COMPLEMENTARY_CATEGORY_MAP[targetModule.categoryId] || ['accounting']);
  const connectedDependents = allModules.filter(
    (m) => subgraph.directDependentIds.includes(m.id) && effectiveSetupSet.has(m.id)
  );
  const complementaryInstalled = setupModules.filter(
    (m) => m.categoryId === targetModule.categoryId || complementaryCats.has(m.categoryId)
  );

  let synergyScore = 14;
  if (connectedDependents.length > 0 || complementaryInstalled.length >= 4) {
    synergyScore = 25;
  } else if (complementaryInstalled.length >= 2) {
    synergyScore = 22;
  } else if (complementaryInstalled.length === 1) {
    synergyScore = 18;
  }

  const synergyDetail =
    connectedDependents.length > 0
      ? `Feeds live data into ${connectedDependents.length} module${connectedDependents.length === 1 ? '' : 's'} you already use.`
      : complementaryInstalled.length > 0
        ? `Pairs cleanly with ${complementaryInstalled.length} complementary module${complementaryInstalled.length === 1 ? '' : 's'} in your stack.`
        : 'Connects cleanly via the MsmeBooks unified cloud ledger.';

  // 3. Technical & Sync Compatibility (25 pts)
  const targetTech = getModuleTechnicalRequirements(targetModule);
  const offlineMatches = setupModules.filter(
    (m) => getModuleTechnicalRequirements(m).offlineCapable === targetTech.offlineCapable
  );
  let techScore = 21;
  if (targetTech.apiAccess && targetTech.multiBranchReady) {
    techScore = offlineMatches.length > 0 ? 25 : 23;
  }
  const techDetail = `${targetTech.offlineCapable ? 'Offline-resilient sync' : 'Cloud real-time API'} & multi-branch permissions aligned.`;

  const totalScore = Math.max(40, Math.min(100, prereqScore + synergyScore + techScore));

  let tierLabel: CompatibilityResult['tierLabel'] = 'High Compatibility';
  let summary = `Strong integration readiness with your ${setupModules.length} active setup modules.`;
  if (totalScore >= 90) {
    tierLabel = 'Seamless Fit';
    summary = `Ready for plug-and-play activation across your ${setupModules.length} active modules with zero conflicts.`;
  } else if (missingPrerequisites.length > 0 && totalScore < 80) {
    tierLabel = 'Needs Prerequisites';
    summary = `Integrates smoothly once ${missingPrerequisites.length} recommended prerequisite module${missingPrerequisites.length === 1 ? ' is' : 's are'} included.`;
  }

  // Deduplicated matched modules to display as badges
  const matchedMap = new Map<string, BusinessModule>();
  [...satisfiedPrereqs, ...connectedDependents, ...complementaryInstalled].forEach((m) => {
    if (!matchedMap.has(m.id)) matchedMap.set(m.id, m);
  });

  return {
    score: totalScore,
    tierLabel,
    summary,
    installedCountAnalyzed: setupModules.length,
    matchedModules: Array.from(matchedMap.values()).slice(0, 4),
    missingPrerequisites,
    factors: [
      { label: 'Prerequisites', score: prereqScore, maxScore: 50, detail: prereqDetail },
      { label: 'Workflow Synergy', score: synergyScore, maxScore: 25, detail: synergyDetail },
      { label: 'Tech & Sync Fit', score: techScore, maxScore: 25, detail: techDetail },
    ],
  };
}
