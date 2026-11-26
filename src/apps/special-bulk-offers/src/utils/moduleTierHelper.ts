import { BusinessModule } from '../types';

/**
 * Standard list of core modules included/bundled free with the base subscription.
 */
export const CORE_MODULE_IDS = new Set<string>([
  'mod-general-ledger',
  'mod-accounts-payable',
  'mod-accounts-receivable',
  'mod-bank-reconciliation',
  'mod-expense-management',
  'mod-cashflow-management',
  'mod-financial-reporting',
  'mod-quotations',
  'mod-sales-orders',
  'mod-customer-portal',
  'mod-mobile-pos',
  'mod-stock-transfer',
  'mod-purchase-orders',
  'mod-task-project',
  'mod-tax-management',
  'mod-budget-management',
  'mod-finance-goal',
  'mod-acc-quotation',
  'mod-acc-ai-reports',
  'mod-hrm-standard-payroll',
  'mod-hrm-career-board',
  'mod-hrm-lms',
  'mod-payroll-core',
  'mod-staff-expenses',
  'mod-ops-self-service',
  'mod-ops-activity-log',
  'mod-doc-notice-board',
  'mod-doc-sticky-notes',
  'mod-doc-suggestions-box',
  // Inventory Free Core updates & additions
  'mod-batch-serial',
  'mod-expiry-management',
  'mod-stock-adjustment',
  'mod-stock-counting',
  'mod-inv-alert-management',
  'mod-inv-movement-transfer',
  'mod-inv-damage-waste',
  'mod-inv-promotion-coupon',
  // Communication Free Core
  'mod-comm-calendar',
  'mod-comm-todo',
  // Security & Access Control Free Core (6)
  'mod-sec-google-captcha',
  'mod-sec-backup-restore',
  'mod-sec-system-health',
  'mod-sec-login-device',
  'mod-sec-signin-google',
  'mod-sec-signin-gmail'
]);

/**
 * Returns true if the module is a foundational core module (bundled free in base plan),
 * or false if it is a paid extra add-on module.
 */
export function isCoreModule(module: BusinessModule): boolean {
  if (typeof module.isCore === 'boolean') {
    return module.isCore;
  }
  return CORE_MODULE_IDS.has(module.id);
}

/**
 * Returns user-facing badge configuration for the module.
 */
export function getModuleTierConfig(module: BusinessModule) {
  const core = isCoreModule(module);
  if (core) {
    return {
      isCore: true,
      badgeText: 'BUNDLED FREE',
      shortLabel: 'FREE',
      fullLabel: 'CORE • BUNDLED FREE',
      pricingLabel: 'Included Free with Base Plan',
      description: 'Pre-bundled into every MsmeBooks core subscription at ₦0 additional fee.'
    };
  } else {
    return {
      isCore: false,
      badgeText: 'PAID ADD-ON',
      shortLabel: 'PAID',
      fullLabel: 'PAID EXTRA ADD-ON',
      pricingLabel: 'Eligible for Bulk Bundle Discounts',
      description: 'Modular add-on. Unlocks up to 40% volume discount when bundled with 2+ modules.'
    };
  }
}
