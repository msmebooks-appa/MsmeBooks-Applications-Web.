import { BusinessModule } from '../types';
import { getDirectDependencies } from './moduleDependencies';
import { isCoreModule } from './moduleTierHelper';

export interface BundleValidationWarning {
  id: string;
  kind: 'missing-dependency' | 'overlap';
  title: string;
  detail: string;
  relatedModuleIds: string[];
  missingModuleIds?: string[];
}

interface OverlapGroupRule {
  id: string;
  label: string;
  moduleIds: string[];
  reason: string;
}

const OVERLAP_GROUPS: OverlapGroupRule[] = [
  {
    id: 'pos-verticals',
    label: 'Specialized POS Counters',
    moduleIds: [
      'mod-restaurant-pos',
      'mod-supermarket-pos',
      'mod-pharmacy-pos',
      'mod-pos-retail-store',
      'mod-pos-grocery',
      'mod-pos-bakery-store',
      'mod-pos-salon',
      'mod-pos-laundry',
      'mod-pos-canteen',
      'mod-pos-library',
      'mod-pos-warehouse',
      'mod-pos-jewelry',
      'mod-pos-electronics-shop',
    ],
    reason: 'Both modules provide specialized checkout counter interfaces; most single-concept stores only need one.',
  },
  {
    id: 'external-accounting-sync',
    label: 'External Accounting Bridges',
    moduleIds: ['mod-acc-quickbooks-sync', 'mod-acc-sage-sync', 'mod-acc-xero-sync'],
    reason: 'Syncing multiple external accounting platforms simultaneously can duplicate ledger postings.',
  },
  {
    id: 'payroll-engines',
    label: 'Payroll Processing',
    moduleIds: ['mod-payroll-core', 'mod-hrm-standard-payroll'],
    reason: 'Both modules calculate staff payroll and statutory deductions; select one primary payroll engine.',
  },
  {
    id: 'quotation-engines',
    label: 'Quotation & Proforma Tools',
    moduleIds: ['mod-acc-quotation', 'mod-quotations'],
    reason: 'Both modules issue customer quotes and proforma invoices.',
  },
  {
    id: 'ecommerce-storefront-bridges',
    label: 'Storefront Sync Connectors',
    moduleIds: [
      'mod-ecom-woocommerce-sync',
      'mod-ecom-shopify-sync',
      'mod-ecom-prestashop-sync',
    ],
    reason: 'Multiple external storefront bridges active; verify you operate separate stores before keeping all.',
  },
  {
    id: 'support-ticketing',
    label: 'Helpdesk Ticketing Queues',
    moduleIds: ['mod-ops-support-ticket', 'mod-hd-ticketing', 'mod-app-hubspot-ticket'],
    reason: 'These modules manage overlapping support ticket queues.',
  },
  {
    id: 'calendar-sync',
    label: 'Calendar Synchronization',
    moduleIds: ['mod-comm-google-calendar', 'mod-comm-outlook-calendar'],
    reason: 'Running dual calendar bridges can duplicate meeting invites unless teams split workspaces.',
  },
];

/**
 * Validates the currently selected PackageBuilder modules for:
 * 1. Missing required non-core base/prerequisite modules
 * 2. Overlapping module capabilities (never flagging a direct dependency pair)
 */
export function validatePackageBundle(
  selectedModuleIds: string[],
  allModules: BusinessModule[]
): BundleValidationWarning[] {
  if (selectedModuleIds.length === 0) return [];

  const moduleMap = new Map<string, BusinessModule>();
  for (const mod of allModules) {
    moduleMap.set(mod.id, mod);
  }

  const selectedSet = new Set(selectedModuleIds);
  const warnings: BundleValidationWarning[] = [];

  // 1. Check required non-core base modules
  const missingDependentsMap = new Map<string, Set<string>>();

  for (const modId of selectedModuleIds) {
    const mod = moduleMap.get(modId);
    if (!mod) continue;
    const directDeps = getDirectDependencies(mod, allModules);
    for (const depId of directDeps) {
      const depMod = moduleMap.get(depId);
      if (!depMod) continue;
      // Core modules are always bundled free in the Base Plan, so only flag missing non-core base add-ons
      if (!isCoreModule(depMod) && !selectedSet.has(depId)) {
        const dependents = missingDependentsMap.get(depId) || new Set<string>();
        dependents.add(mod.name);
        missingDependentsMap.set(depId, dependents);
      }
    }
  }

  if (missingDependentsMap.size > 0) {
    const missingIds = Array.from(missingDependentsMap.keys());
    const missingNames = missingIds
      .map((id) => moduleMap.get(id)?.name)
      .filter((name): name is string => Boolean(name));

    const dependentNamesSet = new Set<string>();
    missingDependentsMap.forEach((names) => {
      names.forEach((n) => dependentNamesSet.add(n));
    });
    const dependentNames = Array.from(dependentNamesSet);

    const previewDeps =
      dependentNames.length <= 2
        ? dependentNames.join(' and ')
        : `${dependentNames.slice(0, 2).join(', ')} (+${dependentNames.length - 2} more)`;

    const previewMissing =
      missingNames.length <= 2
        ? missingNames.join(' & ')
        : `${missingNames.slice(0, 2).join(', ')} (+${missingNames.length - 2} more)`;

    warnings.push({
      id: `missing:${missingIds.slice().sort().join(',')}`,
      kind: 'missing-dependency',
      title:
        missingIds.length === 1
          ? 'Required Base Module Missing'
          : `${missingIds.length} Required Base Modules Missing`,
      detail: `${previewDeps} require${dependentNames.length === 1 ? 's' : ''} ${previewMissing} to function properly.`,
      relatedModuleIds: selectedModuleIds,
      missingModuleIds: missingIds,
    });
  }

  // 2. Check curated overlapping capability groups (skipping direct dependency relationships)
  for (const group of OVERLAP_GROUPS) {
    const matchedIds = group.moduleIds.filter((id) => selectedSet.has(id));
    if (matchedIds.length < 2) continue;

    // Exclude pairs where one directly depends on the other
    const hasNonDependencyOverlap = matchedIds.some((idA, idx) =>
      matchedIds.slice(idx + 1).some((idB) => {
        const modA = moduleMap.get(idA);
        const modB = moduleMap.get(idB);
        if (!modA || !modB) return false;
        const depsA = getDirectDependencies(modA, allModules);
        const depsB = getDirectDependencies(modB, allModules);
        return !depsA.includes(idB) && !depsB.includes(idA);
      })
    );

    if (!hasNonDependencyOverlap) continue;

    const matchedNames = matchedIds
      .map((id) => moduleMap.get(id)?.name)
      .filter((n): n is string => Boolean(n));

    const namesText =
      matchedNames.length <= 2
        ? matchedNames.join(' & ')
        : `${matchedNames.slice(0, 2).join(', ')} (+${matchedNames.length - 2} more)`;

    warnings.push({
      id: `overlap:${group.id}:${matchedIds.slice().sort().join(',')}`,
      kind: 'overlap',
      title: `Overlapping Functionality: ${group.label}`,
      detail: `${namesText}: ${group.reason}`,
      relatedModuleIds: matchedIds,
    });
  }

  return warnings;
}
