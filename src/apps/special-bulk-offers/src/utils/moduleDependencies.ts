import { BusinessModule } from '../types';
import { isCoreModule } from './moduleTierHelper';

/**
 * Curated dependency map: key = moduleId, value = array of moduleIds it depends on
 * directly to function smoothly in production.
 */
const EXPLICIT_MODULE_DEPENDENCIES: Record<string, string[]> = {
  // Accounting & Finance
  'mod-adv-accounting': ['mod-general-ledger', 'mod-acc-vouchers'],
  'mod-general-ledger': [],
  'mod-accounts-payable': ['mod-general-ledger', 'mod-supplier-invoices'],
  'mod-accounts-receivable': ['mod-general-ledger', 'mod-sales-orders'],
  'mod-expense-management': ['mod-general-ledger', 'mod-approval-workflows'],
  'mod-budget-management': ['mod-general-ledger', 'mod-expense-management', 'mod-financial-reporting'],
  'mod-finance-goal': ['mod-general-ledger', 'mod-cashflow-management', 'mod-financial-reporting'],
  'mod-acc-quotation': ['mod-general-ledger', 'mod-accounts-receivable'],
  'mod-financial-reporting': ['mod-general-ledger', 'mod-accounts-payable', 'mod-accounts-receivable'],
  'mod-cashflow-management': ['mod-general-ledger', 'mod-bank-reconciliation', 'mod-financial-reporting'],
  'mod-bank-reconciliation': ['mod-general-ledger', 'mod-accounts-payable', 'mod-accounts-receivable'],
  'mod-tax-management': ['mod-general-ledger', 'mod-financial-reporting'],
  'mod-fixed-assets': ['mod-general-ledger', 'mod-expense-management', 'mod-financial-reporting'],
  'mod-acc-annuity-billing': ['mod-general-ledger', 'mod-accounts-receivable'],
  'mod-acc-contract-management': ['mod-general-ledger', 'mod-accounts-receivable', 'mod-approval-workflows'],
  'mod-acc-retainer': ['mod-general-ledger', 'mod-accounts-receivable'],
  'mod-acc-quickbooks-sync': ['mod-general-ledger', 'mod-accounts-payable', 'mod-accounts-receivable'],
  'mod-acc-sage-sync': ['mod-general-ledger', 'mod-accounts-payable', 'mod-accounts-receivable'],
  'mod-acc-xero-sync': ['mod-general-ledger', 'mod-bank-reconciliation', 'mod-multi-currency'],
  'mod-acc-plaid-sync': ['mod-general-ledger', 'mod-bank-reconciliation', 'mod-cashflow-management'],
  'mod-acc-advance-procurement': ['mod-budget-management', 'mod-purchase-orders', 'mod-accounts-payable'],
  'mod-acc-vouchers': ['mod-general-ledger', 'mod-approval-workflows', 'mod-accounts-payable'],
  'mod-acc-asset-borrow-rent': ['mod-fixed-assets', 'mod-accounts-receivable'],
  'mod-acc-ai-reports': ['mod-general-ledger', 'mod-financial-reporting', 'mod-cashflow-management'],
  'mod-acc-google-sheets': ['mod-general-ledger', 'mod-financial-reporting'],
  'mod-multi-currency': ['mod-general-ledger', 'mod-bank-reconciliation', 'mod-financial-reporting'],
  'mod-multi-company-acc': ['mod-general-ledger', 'mod-financial-reporting', 'mod-multi-currency'],

  // POS & Retail
  'mod-adv-pos': ['mod-adv-inventory', 'mod-general-ledger', 'mod-receipt-printing'],
  'mod-restaurant-pos': ['mod-adv-pos', 'mod-adv-inventory', 'mod-receipt-printing'],
  'mod-supermarket-pos': ['mod-adv-pos', 'mod-adv-inventory', 'mod-barcode-management', 'mod-discount-promotions'],
  'mod-pharmacy-pos': ['mod-adv-pos', 'mod-adv-inventory', 'mod-expiry-management', 'mod-batch-serial'],
  'mod-mobile-pos': ['mod-adv-pos', 'mod-adv-inventory'],
  'mod-self-service-pos': ['mod-adv-pos', 'mod-online-payments', 'mod-receipt-printing'],
  'mod-barcode-management': ['mod-adv-inventory'],
  'mod-receipt-printing': [],
  'mod-customer-loyalty': ['mod-adv-pos', 'mod-crm-core'],
  'mod-discount-promotions': ['mod-adv-pos', 'mod-adv-inventory'],

  // Inventory & Warehouse
  'mod-adv-inventory': ['mod-general-ledger'],
  'mod-multi-warehouse': ['mod-adv-inventory', 'mod-stock-transfer'],
  'mod-multi-branch-inv': ['mod-adv-inventory', 'mod-multi-warehouse', 'mod-stock-transfer'],
  'mod-stock-transfer': ['mod-adv-inventory'],
  'mod-batch-serial': ['mod-adv-inventory'],
  'mod-expiry-management': ['mod-adv-inventory', 'mod-batch-serial'],
  'mod-stock-adjustment': ['mod-adv-inventory', 'mod-approval-workflows'],
  'mod-stock-counting': ['mod-adv-inventory', 'mod-barcode-management', 'mod-stock-adjustment'],
  'mod-supplier-management': ['mod-accounts-payable'],
  'mod-reorder-management': ['mod-adv-inventory', 'mod-purchase-orders', 'mod-supplier-management'],

  // Sales & CRM
  'mod-crm-core': [],
  'mod-lead-management': ['mod-crm-core'],
  'mod-sales-pipeline': ['mod-crm-core', 'mod-lead-management'],
  'mod-quotations': ['mod-crm-core', 'mod-adv-inventory'],
  'mod-sales-orders': ['mod-crm-core', 'mod-quotations', 'mod-adv-inventory', 'mod-accounts-receivable'],
  'mod-customer-portal': ['mod-crm-core', 'mod-sales-orders', 'mod-accounts-receivable'],
  'mod-marketing-campaigns': ['mod-crm-core', 'mod-lead-management'],
  'mod-sales-commission': ['mod-sales-orders', 'mod-payroll-core'],
  'mod-crm-google-leads': ['mod-crm-core', 'mod-lead-management'],
  'mod-crm-salesforce-sync': ['mod-crm-core', 'mod-sales-pipeline', 'mod-accounts-receivable'],

  // Purchasing & Procurement
  'mod-purchase-requests': ['mod-approval-workflows', 'mod-adv-inventory'],
  'mod-purchase-orders': ['mod-purchase-requests', 'mod-supplier-management', 'mod-adv-inventory'],
  'mod-goods-receiving': ['mod-purchase-orders', 'mod-adv-inventory'],
  'mod-supplier-portal': ['mod-supplier-management', 'mod-purchase-orders'],
  'mod-supplier-invoices': ['mod-purchase-orders', 'mod-goods-receiving', 'mod-general-ledger'],
  'mod-supplier-payments': ['mod-supplier-invoices', 'mod-accounts-payable', 'mod-bank-reconciliation'],

  // E-Commerce & Digital Storefront
  'mod-online-store': ['mod-product-catalogue', 'mod-online-payments'],
  'mod-product-catalogue': ['mod-adv-inventory'],
  'mod-online-payments': ['mod-general-ledger', 'mod-bank-reconciliation'],
  'mod-ecommerce-sync': ['mod-online-store', 'mod-adv-inventory', 'mod-multi-warehouse'],
  'mod-delivery-management': ['mod-online-store', 'mod-sales-orders'],
  'mod-customer-accounts-web': ['mod-online-store', 'mod-crm-core'],
  'mod-ecom-woocommerce-sync': ['mod-online-store', 'mod-adv-inventory', 'mod-general-ledger'],
  'mod-ecom-shopify-sync': ['mod-online-store', 'mod-adv-inventory', 'mod-general-ledger'],
  'mod-ecom-sella-sync': ['mod-online-store', 'mod-adv-inventory', 'mod-accounts-receivable'],
  'mod-ecom-prestashop-sync': ['mod-online-store', 'mod-adv-inventory', 'mod-general-ledger'],
  'mod-ecom-jumia-sync': ['mod-adv-inventory', 'mod-delivery-management', 'mod-accounts-receivable'],
  'mod-ecom-meta-commerce-sync': ['mod-online-store', 'mod-adv-inventory'],
  'mod-ecom-tiktokshop-sync': ['mod-online-store', 'mod-adv-inventory'],
  'mod-ecom-website-builder': ['mod-online-store'],
  'mod-ecom-elearning': ['mod-online-store', 'mod-online-payments', 'mod-customer-accounts-web'],

  // HR & Operations
  'mod-employee-management': ['mod-general-ledger'],
  'mod-attendance-leave': ['mod-employee-management'],
  'mod-payroll-core': ['mod-employee-management', 'mod-attendance-leave', 'mod-general-ledger', 'mod-tax-management'],
  'mod-staff-expenses': ['mod-employee-management', 'mod-expense-management', 'mod-approval-workflows'],
  'mod-task-project': ['mod-employee-management'],
  'mod-approval-workflows': ['mod-employee-management'],
  'mod-ops-self-service': ['mod-employee-management', 'mod-payroll-core'],
  'mod-ops-reminder': ['mod-task-project'],
  'mod-ops-support-ticket': ['mod-employee-management', 'mod-ops-self-service'],
  'mod-ops-project-templates': ['mod-task-project'],
  'mod-ops-esignature': ['mod-employee-management', 'mod-approval-workflows'],
  'mod-ops-custom-alert': ['mod-general-ledger', 'mod-ops-activity-log'],
  'mod-ops-activity-log': ['mod-employee-management'],

  // Industry Verticals
  'mod-ind-pharmacy': ['mod-pharmacy-pos', 'mod-adv-inventory', 'mod-expiry-management', 'mod-batch-serial'],
  'mod-ind-healthcare': ['mod-pharmacy-pos', 'mod-accounts-receivable', 'mod-hd-appointments'],
  'mod-ind-restaurant': ['mod-restaurant-pos', 'mod-adv-inventory', 'mod-expense-management'],
  'mod-ind-hotel': ['mod-restaurant-pos', 'mod-multi-currency', 'mod-accounts-receivable', 'mod-hd-appointments'],
  'mod-ind-supermarket': ['mod-supermarket-pos', 'mod-adv-inventory', 'mod-barcode-management', 'mod-multi-branch-inv'],
  'mod-ind-fashion': ['mod-adv-pos', 'mod-adv-inventory', 'mod-barcode-management', 'mod-online-store'],
  'mod-ind-electronics': ['mod-adv-pos', 'mod-batch-serial', 'mod-hd-warranty-rma'],
  'mod-ind-wholesale': ['mod-multi-warehouse', 'mod-stock-transfer', 'mod-quotations', 'mod-sales-orders'],
  'mod-ind-hardware': ['mod-adv-pos', 'mod-multi-warehouse', 'mod-reorder-management'],
  'mod-ind-construction': ['mod-task-project', 'mod-budget-management', 'mod-purchase-orders'],
  'mod-ind-beauty': ['mod-adv-pos', 'mod-hd-appointments', 'mod-customer-loyalty'],
  'mod-ind-books': ['mod-adv-pos', 'mod-barcode-management', 'mod-adv-inventory'],
  'mod-ind-automobile': ['mod-adv-inventory', 'mod-batch-serial', 'mod-purchase-orders', 'mod-ind-garage-workshop'],
  'mod-ind-services': ['mod-task-project', 'mod-crm-core', 'mod-quotations', 'mod-accounts-receivable'],
  'mod-ind-realestate': ['mod-sub-contracts', 'mod-accounts-receivable', 'mod-doc-esign', 'mod-expense-management'],
  'mod-ind-schools': ['mod-accounts-receivable', 'mod-employee-management', 'mod-sub-installments'],
  'mod-ind-logistics': ['mod-delivery-management', 'mod-fixed-assets', 'mod-expense-management'],
  'mod-ind-manufacturing': ['mod-adv-inventory', 'mod-purchase-orders', 'mod-mrp-workcenters'],
  'mod-ind-gym-fitness': ['mod-sub-recurring', 'mod-crm-core', 'mod-hd-appointments'],
  'mod-ind-garage-workshop': ['mod-adv-inventory', 'mod-quotations', 'mod-task-project'],
  'mod-ind-courier-parcel': ['mod-delivery-management', 'mod-barcode-management', 'mod-online-payments'],
  'mod-ind-legal-practice': ['mod-doc-dms', 'mod-doc-esign', 'mod-task-project', 'mod-accounts-receivable'],
  'mod-ind-agriculture': ['mod-adv-inventory', 'mod-batch-serial', 'mod-multi-warehouse'],
  'mod-ind-cleaning-facility': ['mod-sub-contracts', 'mod-hd-field-service', 'mod-hrm-shift-roster'],

  // Marketing & Omnichannel
  'mod-mkt-email': ['mod-crm-core', 'mod-lead-management'],
  'mod-mkt-social': ['mod-crm-core', 'mod-mkt-email'],
  'mod-mkt-sms-whatsapp': ['mod-crm-core', 'mod-sales-orders'],
  'mod-mkt-events': ['mod-online-payments', 'mod-barcode-management', 'mod-crm-core'],
  'mod-mkt-surveys-referral': ['mod-crm-core', 'mod-customer-loyalty'],
  'mod-mkt-mailchimp-sync': ['mod-crm-core', 'mod-lead-management'],
  'mod-mkt-msmebooks-marketing': ['mod-crm-core', 'mod-mkt-email', 'mod-mkt-sms-whatsapp'],

  // Subscriptions & Recurring
  'mod-sub-recurring': ['mod-accounts-receivable', 'mod-online-payments', 'mod-crm-core'],
  'mod-sub-rental': ['mod-fixed-assets', 'mod-adv-inventory', 'mod-sub-contracts'],
  'mod-sub-contracts': ['mod-crm-core', 'mod-doc-esign', 'mod-accounts-receivable'],
  'mod-sub-installments': ['mod-sales-orders', 'mod-accounts-receivable', 'mod-online-payments'],

  // Helpdesk & Field Service
  'mod-hd-ticketing': ['mod-crm-core', 'mod-customer-portal'],
  'mod-hd-field-service': ['mod-hd-ticketing', 'mod-task-project', 'mod-employee-management'],
  'mod-hd-appointments': ['mod-crm-core', 'mod-online-store'],
  'mod-hd-livechat': ['mod-hd-ticketing', 'mod-crm-core'],
  'mod-hd-warranty-rma': ['mod-batch-serial', 'mod-hd-ticketing', 'mod-adv-inventory'],

  // Documents & BI
  'mod-doc-dms': ['mod-approval-workflows'],
  'mod-doc-ocr': ['mod-doc-dms', 'mod-supplier-invoices', 'mod-expense-management'],
  'mod-doc-esign': ['mod-doc-dms', 'mod-quotations'],
  'mod-doc-knowledge': ['mod-doc-dms', 'mod-hd-ticketing'],
  'mod-doc-spreadsheet-bi': ['mod-general-ledger', 'mod-financial-reporting', 'mod-adv-inventory'],
  'mod-doc-file-sharing': ['mod-doc-dms'],
  'mod-doc-google-drive': ['mod-doc-dms'],
  'mod-doc-video-hub': ['mod-doc-knowledge', 'mod-employee-management'],
  'mod-doc-template': ['mod-doc-dms', 'mod-quotations'],
  'mod-doc-innovation-center': ['mod-task-project', 'mod-employee-management'],
  'mod-doc-onedrive': ['mod-doc-dms'],
  'mod-doc-dropbox': ['mod-doc-dms'],
  'mod-doc-box': ['mod-doc-dms', 'mod-approval-workflows'],
  'mod-doc-google-doc': ['mod-doc-dms', 'mod-quotations'],
  'mod-doc-google-sheet': ['mod-general-ledger', 'mod-financial-reporting'],
  'mod-doc-portfolio': ['mod-task-project', 'mod-budget-management'],
  'mod-doc-notice-board': ['mod-employee-management'],
  'mod-doc-sticky-notes': ['mod-general-ledger'],
  'mod-doc-suggestions-box': ['mod-employee-management'],

  // Apps Integrations
  'mod-app-zapier': ['mod-general-ledger', 'mod-crm-core'],
  'mod-app-webhook': ['mod-general-ledger'],
  'mod-app-n8n': ['mod-general-ledger', 'mod-adv-inventory'],
  'mod-app-pabbly-connect': ['mod-general-ledger', 'mod-crm-core'],
  'mod-app-whmcs': ['mod-general-ledger', 'mod-accounts-receivable', 'mod-tax-management'],
  'mod-app-google-analytics': ['mod-online-store', 'mod-sales-orders'],
  'mod-app-make': ['mod-general-ledger', 'mod-crm-core'],
  'mod-app-indiamart': ['mod-crm-core', 'mod-lead-management'],
  'mod-app-trello': ['mod-task-project', 'mod-sales-orders'],
  'mod-app-clicksend': ['mod-crm-core', 'mod-accounts-receivable'],
  'mod-app-asana': ['mod-task-project', 'mod-employee-management'],
  'mod-app-jira': ['mod-task-project', 'mod-hd-ticketing'],
  'mod-app-onenote': ['mod-task-project', 'mod-crm-core'],
  'mod-app-vonage-sms': ['mod-crm-core', 'mod-sales-orders'],
  'mod-app-sendinblue': ['mod-crm-core', 'mod-mkt-email'],
  'mod-app-ms91': ['mod-crm-core', 'mod-sales-orders'],
  'mod-app-plivo-sms': ['mod-crm-core', 'mod-accounts-receivable'],
  'mod-app-hubspot-ticket': ['mod-crm-core', 'mod-hd-ticketing'],
  'mod-app-pipedrive': ['mod-crm-core', 'mod-quotations'],
  'mod-app-fast2sms': ['mod-crm-core', 'mod-sales-orders'],
  'mod-app-microsoft-todo': ['mod-task-project', 'mod-employee-management'],
  'mod-app-zita-sms': ['mod-crm-core', 'mod-accounts-receivable'],
  'mod-app-telesian-sms': ['mod-crm-core', 'mod-sales-orders'],
  'mod-app-africas-talking': ['mod-crm-core', 'mod-accounts-receivable'],
  'mod-app-bulk-sms': ['mod-crm-core', 'mod-lead-management'],

  // Manufacturing MRP & IoT
  'mod-mrp-workcenters': ['mod-adv-inventory', 'mod-task-project'],
  'mod-mrp-quality': ['mod-mrp-workcenters', 'mod-batch-serial', 'mod-goods-receiving'],
  'mod-mrp-maintenance': ['mod-fixed-assets', 'mod-mrp-workcenters'],
  'mod-mrp-plm': ['mod-doc-dms', 'mod-mrp-workcenters'],
  'mod-mrp-iot-bridge': ['mod-adv-pos', 'mod-barcode-management', 'mod-mrp-workcenters'],

  // Talent & HRM
  'mod-hrm-recruitment': ['mod-employee-management'],
  'mod-hrm-appraisal': ['mod-employee-management', 'mod-task-project'],
  'mod-hrm-training': ['mod-employee-management', 'mod-doc-knowledge'],
  'mod-hrm-shift-roster': ['mod-employee-management', 'mod-attendance-leave', 'mod-payroll-core'],
  'mod-hrm-standard-payroll': ['mod-employee-management', 'mod-general-ledger'],
  'mod-hrm-biometric-attendance': ['mod-employee-management', 'mod-hrm-standard-payroll'],
  'mod-hrm-career-board': ['mod-employee-management'],
  'mod-hrm-time-tracker': ['mod-employee-management', 'mod-task-project'],
  'mod-hrm-team-workload': ['mod-employee-management', 'mod-task-project'],
  'mod-hrm-lms': ['mod-employee-management'],
  'mod-hrm-exam-certificates': ['mod-hrm-lms', 'mod-employee-management'],

  // AI & Developer
  'mod-ai-copilot': ['mod-general-ledger', 'mod-adv-inventory', 'mod-financial-reporting'],
  'mod-dev-webhooks': ['mod-general-ledger'],
  'mod-dev-report-studio': ['mod-financial-reporting', 'mod-quotations'],
  'mod-dev-backup-audit': ['mod-general-ledger', 'mod-doc-dms'],

  // Africa & Global Tax Compliance
  'mod-tax-zatca': ['mod-tax-management', 'mod-general-ledger', 'mod-accounts-receivable'],
  'mod-tax-fbr': ['mod-tax-management', 'mod-general-ledger', 'mod-accounts-receivable'],
  'mod-tax-nrs': ['mod-tax-management', 'mod-general-ledger', 'mod-accounts-receivable'],
  'mod-tax-kra': ['mod-tax-management', 'mod-general-ledger', 'mod-adv-inventory'],
  'mod-tax-gra': ['mod-tax-management', 'mod-general-ledger', 'mod-accounts-receivable'],
  'mod-tax-sa': ['mod-tax-management', 'mod-general-ledger', 'mod-financial-reporting'],
  'mod-tax-eu': ['mod-tax-management', 'mod-general-ledger', 'mod-multi-currency'],

  // Expanded Apps, POS, Inventory, Communication, Security, Expert Support
  'mod-app-sinch-sms': ['mod-crm-core', 'mod-sales-orders'],
  'mod-inv-bar-qr-labels': ['mod-adv-inventory', 'mod-barcode-management'],
  'mod-inv-warehouse-ai': ['mod-adv-inventory', 'mod-multi-warehouse', 'mod-reorder-management'],
  'mod-pos-retail-store': ['mod-adv-pos', 'mod-adv-inventory'],
  'mod-pos-canteen': ['mod-adv-pos', 'mod-employee-management'],
  'mod-pos-bakery-store': ['mod-adv-pos', 'mod-adv-inventory'],
  'mod-pos-laundry': ['mod-adv-pos', 'mod-crm-core'],
  'mod-pos-library': ['mod-adv-pos', 'mod-adv-inventory'],
  'mod-pos-grocery': ['mod-adv-pos', 'mod-adv-inventory', 'mod-barcode-management'],
  'mod-pos-warehouse': ['mod-adv-pos', 'mod-multi-warehouse'],
  'mod-pos-jewelry': ['mod-adv-pos', 'mod-batch-serial'],
  'mod-pos-salon': ['mod-adv-pos', 'mod-employee-management'],
  'mod-pos-electronics-shop': ['mod-adv-pos', 'mod-batch-serial'],
  'mod-comm-whatsapp-cloud-api': ['mod-crm-core', 'mod-sales-orders'],
  'mod-comm-twilio': ['mod-crm-core', 'mod-sec-google-authenticator'],
  'mod-comm-google-calendar': ['mod-comm-calendar', 'mod-task-project'],
  'mod-comm-outlook-calendar': ['mod-comm-calendar', 'mod-task-project'],
  'mod-comm-google-meet': ['mod-comm-calendar', 'mod-crm-core'],
  'mod-comm-zoom-meeting': ['mod-comm-calendar', 'mod-crm-core'],
  'mod-sec-google-authenticator': ['mod-sec-login-device', 'mod-employee-management'],
  'mod-sec-signin-microsoft': ['mod-employee-management', 'mod-sec-login-device'],
  'mod-sup-priority-24-7': ['mod-ops-support-ticket'],
  'mod-sup-success-manager': ['mod-general-ledger', 'mod-sup-priority-24-7'],
  'mod-sup-custom-consulting': ['mod-dev-webhooks', 'mod-general-ledger']
};

/**
 * Fallback prerequisite module IDs by category for any custom or future modules.
 */
const CATEGORY_DEFAULT_DEPS: Record<string, string[]> = {
  accounting: ['mod-general-ledger'],
  pos: ['mod-adv-pos', 'mod-adv-inventory'],
  inventory: ['mod-adv-inventory'],
  sales_crm: ['mod-crm-core'],
  purchasing: ['mod-purchase-orders', 'mod-accounts-payable'],
  ecommerce: ['mod-online-store', 'mod-adv-inventory'],
  operations: ['mod-employee-management'],
  industry: ['mod-general-ledger', 'mod-adv-inventory'],
  marketing: ['mod-crm-core'],
  subscriptions: ['mod-accounts-receivable', 'mod-crm-core'],
  helpdesk: ['mod-crm-core'],
  documents: ['mod-general-ledger'],
  manufacturing_mrp: ['mod-adv-inventory', 'mod-ind-manufacturing'],
  hrm_talent: ['mod-employee-management'],
  integrations_ai: ['mod-general-ledger'],
  tax_compliance: ['mod-tax-management', 'mod-general-ledger'],
  payment_gateways: ['mod-general-ledger', 'mod-accounts-receivable'],
  apps_integrations: ['mod-general-ledger', 'mod-crm-core'],
  communication_messaging: ['mod-crm-core', 'mod-comm-calendar'],
  security_access: ['mod-sec-login-device'],
  expert_support: ['mod-general-ledger']
};

export interface DependencyGraphNode {
  id: string;
  name: string;
  shortName: string;
  category: string;
  categoryId: string;
  iconName: string;
  isCore: boolean;
  isSelected: boolean;
  role: 'focus' | 'prerequisite' | 'dependent';
  module: BusinessModule;
}

export interface DependencyGraphLink {
  source: string; // dependent module id
  target: string; // prerequisite module id
  relation: 'requires';
}

export interface ModuleDependencySubgraph {
  nodes: DependencyGraphNode[];
  links: DependencyGraphLink[];
  directPrerequisiteIds: string[];
  directDependentIds: string[];
  missingPaidPrerequisiteIds: string[];
}

export function getDirectDependencies(mod: BusinessModule, allModules: BusinessModule[]): string[] {
  const validIds = new Set(allModules.map(m => m.id));
  const explicit = EXPLICIT_MODULE_DEPENDENCIES[mod.id];
  if (explicit) {
    return explicit.filter(id => id !== mod.id && validIds.has(id));
  }
  const fallback = CATEGORY_DEFAULT_DEPS[mod.categoryId] || ['mod-general-ledger'];
  return fallback.filter(id => id !== mod.id && validIds.has(id));
}

function truncateLabel(name: string, maxLen = 22): string {
  if (name.length <= maxLen) return name;
  return `${name.slice(0, maxLen - 1).trimEnd()}…`;
}

/**
 * Builds an ego-centric D3 dependency subgraph around `focusModule`:
 * - Focus node (center)
 * - Direct prerequisites (`focusModule` depends on them)
 * - Direct dependents (other modules that depend on `focusModule`)
 * - Cross-edges between visible nodes so the topology is faithful
 */
export function buildModuleDependencySubgraph(
  focusModule: BusinessModule,
  allModules: BusinessModule[],
  selectedModuleIds: string[]
): ModuleDependencySubgraph {
  const moduleMap = new Map<string, BusinessModule>();
  allModules.forEach(m => moduleMap.set(m.id, m));

  const selectedSet = new Set(selectedModuleIds);

  // Build adjacency: moduleId -> prerequisiteIds
  const depsByModule = new Map<string, string[]>();
  allModules.forEach(m => {
    depsByModule.set(m.id, getDirectDependencies(m, allModules));
  });

  const directPrerequisiteIds = depsByModule.get(focusModule.id) || [];

  // Direct dependents: modules whose prerequisite list contains focusModule.id
  const allDirectDependents = allModules
    .filter(m => m.id !== focusModule.id && (depsByModule.get(m.id) || []).includes(focusModule.id))
    .map(m => m.id);

  // Cap visible dependents cleanly so ultra-foundational modules (e.g. General Ledger) remain readable
  const directDependentIds = allDirectDependents.slice(0, 7);

  const visibleIds = new Set<string>([
    focusModule.id,
    ...directPrerequisiteIds,
    ...directDependentIds
  ]);

  const nodes: DependencyGraphNode[] = [];
  visibleIds.forEach(id => {
    const mod = moduleMap.get(id);
    if (!mod) return;
    let role: DependencyGraphNode['role'] = 'dependent';
    if (id === focusModule.id) {
      role = 'focus';
    } else if (directPrerequisiteIds.includes(id)) {
      role = 'prerequisite';
    }
    const core = isCoreModule(mod);
    nodes.push({
      id: mod.id,
      name: mod.name,
      shortName: truncateLabel(mod.name),
      category: mod.category,
      categoryId: mod.categoryId,
      iconName: mod.iconName,
      isCore: core,
      isSelected: core || selectedSet.has(mod.id),
      role,
      module: mod
    });
  });

  // Collect all directed edges between visible nodes: source requires target
  const links: DependencyGraphLink[] = [];
  const edgeKeys = new Set<string>();
  visibleIds.forEach(srcId => {
    const reqs = depsByModule.get(srcId) || [];
    reqs.forEach(tgtId => {
      if (visibleIds.has(tgtId) && srcId !== tgtId) {
        const key = `${srcId}->${tgtId}`;
        if (!edgeKeys.has(key)) {
          edgeKeys.add(key);
          links.push({
            source: srcId,
            target: tgtId,
            relation: 'requires'
          });
        }
      }
    });
  });

  const missingPaidPrerequisiteIds = directPrerequisiteIds.filter(id => {
    const mod = moduleMap.get(id);
    return mod && !isCoreModule(mod) && !selectedSet.has(id);
  });

  return {
    nodes,
    links,
    directPrerequisiteIds,
    directDependentIds,
    missingPaidPrerequisiteIds
  };
}
