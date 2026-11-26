import { BusinessModule } from '../types';

export interface IndustryFilterChip {
  id: string;
  label: string;
}

export const INDUSTRY_FILTER_CHIPS: IndustryFilterChip[] = [
  { id: 'all', label: 'All Industries' },
  { id: 'Retail', label: 'Retail' },
  { id: 'Service', label: 'Service' },
  { id: 'Manufacturing', label: 'Manufacturing' },
  { id: 'Wholesale', label: 'Wholesale' },
  { id: 'Logistics', label: 'Logistics' },
  { id: 'Hospitality', label: 'Hospitality' },
  { id: 'Healthcare', label: 'Healthcare' },
];

export type ModuleTypeFilter =
  | 'all'
  | 'financial'
  | 'operational'
  | 'hr'
  | 'ecommerce'
  | 'compliance';

export interface ModuleTypeChip {
  id: ModuleTypeFilter;
  label: string;
}

export const MODULE_TYPE_CHIPS: ModuleTypeChip[] = [
  { id: 'all', label: 'All Types' },
  { id: 'financial', label: 'Financial' },
  { id: 'operational', label: 'Operational' },
  { id: 'hr', label: 'HR & Payroll' },
  { id: 'ecommerce', label: 'E-Commerce & Sales' },
  { id: 'compliance', label: 'Compliance & Security' },
];

const INDUSTRY_KEYWORD_MAP: Record<string, string[]> = {
  retail: ['retail', 'supermarket', 'pos', 'store', 'grocery', 'fashion', 'bakery', 'loyalty', 'barcode'],
  service: ['service', 'consulting', 'legal', 'agency', 'appointment', 'retainer', 'ticket', 'contract', 'helpdesk'],
  manufacturing: ['manufacturing', 'mrp', 'workcenter', 'quality', 'bom', 'assembly', 'maintenance', 'production'],
  wholesale: ['wholesale', 'distribution', 'warehouse', 'bulk', 'reorder', 'stock transfer', 'purchase'],
  logistics: ['logistics', 'delivery', 'courier', 'parcel', 'fleet', 'dispatch', 'warehouse', 'transfer'],
  hospitality: ['hospitality', 'restaurant', 'hotel', 'kitchen', 'canteen', 'lounge', 'room'],
  healthcare: ['healthcare', 'pharmacy', 'clinic', 'expiry', 'fefo', 'dispensing', 'batch'],
};

export function matchesIndustryChip(mod: BusinessModule, selectedIndustry: string): boolean {
  if (selectedIndustry === 'all') return true;
  if (selectedIndustry === 'core') {
    return !mod.industry;
  }

  const targetLower = selectedIndustry.toLowerCase();
  const modIndLower = (mod.industry || '').toLowerCase();

  if (modIndLower === targetLower || modIndLower.includes(targetLower)) {
    return true;
  }

  const blob = `${mod.name} ${mod.category} ${mod.shortDescription} ${mod.keyFeatures.join(' ')}`.toLowerCase();
  if (blob.includes(targetLower)) {
    return true;
  }

  const aliases = INDUSTRY_KEYWORD_MAP[targetLower];
  if (aliases) {
    return aliases.some((kw) => blob.includes(kw));
  }

  return false;
}

const MODULE_TYPE_CATEGORY_MAP: Record<Exclude<ModuleTypeFilter, 'all'>, string[]> = {
  financial: ['accounting', 'payment_gateways', 'subscriptions'],
  operational: ['inventory', 'purchasing', 'operations', 'industry', 'manufacturing_mrp', 'documents', 'helpdesk'],
  hr: ['hrm_talent', 'operations'],
  ecommerce: ['ecommerce', 'pos', 'sales_crm', 'marketing'],
  compliance: ['tax_compliance', 'security_access', 'integrations_ai', 'apps_integrations', 'communication_messaging', 'expert_support'],
};

const MODULE_TYPE_KEYWORDS: Record<Exclude<ModuleTypeFilter, 'all'>, string[]> = {
  financial: ['ledger', 'accounting', 'invoice', 'payment', 'cashflow', 'budget', 'expense', 'reconciliation', 'billing', 'asset'],
  operational: ['inventory', 'warehouse', 'stock', 'purchase', 'workflow', 'project', 'manufacturing', 'delivery', 'helpdesk', 'bar'],
  hr: ['payroll', 'employee', 'hr', 'attendance', 'leave', 'recruitment', 'appraisal', 'shift', 'roster', 'staff', 'training', 'lms'],
  ecommerce: ['pos', 'store', 'crm', 'sales', 'lead', 'quotation', 'marketing', 'shopify', 'woocommerce', 'loyalty', 'commerce'],
  compliance: ['tax', 'vat', 'wht', 'firs', 'kra', 'zatca', 'audit', 'security', '2fa', 'authenticator', 'backup', 'webhook'],
};

export function matchesModuleType(mod: BusinessModule, moduleType: ModuleTypeFilter): boolean {
  if (moduleType === 'all') return true;

  const cat = (mod.categoryId || '').toLowerCase();
  const allowedCats = MODULE_TYPE_CATEGORY_MAP[moduleType];
  if (allowedCats.includes(cat)) {
    // Refine shared 'operations' category so HR & Operational stay cleanly distinct when matching operations
    if (cat === 'operations') {
      const blob = `${mod.name} ${mod.shortDescription}`.toLowerCase();
      const isHrOps = MODULE_TYPE_KEYWORDS.hr.some((kw) => blob.includes(kw));
      if (moduleType === 'hr') return isHrOps;
      if (moduleType === 'operational') return !isHrOps;
    }
    return true;
  }

  const text = `${mod.name} ${mod.shortDescription} ${mod.keyFeatures.join(' ')}`.toLowerCase();
  return MODULE_TYPE_KEYWORDS[moduleType].some((kw) => text.includes(kw));
}
