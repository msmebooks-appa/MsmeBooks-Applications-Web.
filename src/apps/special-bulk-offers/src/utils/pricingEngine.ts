import { BulkDiscountTier, CurrencyConfig, BillingCycle, BusinessModule, BasePricingConfig } from '../types';
import { isCoreModule } from './moduleTierHelper';

/**
 * Returns true if the module is a paid add-on (never a free/bundled core module).
 * Bulk discount tiers apply strictly to paid add-on modules.
 */
export function isPaidAddonModule(module: BusinessModule): boolean {
  if (isCoreModule(module)) return false;
  if (module.regularPriceMonthly <= 0 && module.regularPriceAnnual <= 0) return false;
  return true;
}

export function getPaidAddonModules(modules: BusinessModule[]): BusinessModule[] {
  return modules.filter(isPaidAddonModule);
}

export function getPaidAddonCount(modules: BusinessModule[]): number {
  return getPaidAddonModules(modules).length;
}

export function convertFromNGN(amountInNGN: number, currency: CurrencyConfig): number {
  if (currency.code === 'NGN') return amountInNGN;
  const rate = currency.exchangeRateToNGN || 1;
  const val = amountInNGN / rate;
  return Math.round(val * 100) / 100;
}

export function formatCurrency(amount: number, currency: CurrencyConfig): string {
  const isNegative = amount < 0;
  const absAmount = Math.abs(amount);
  const isFractional = currency.code === 'USD' || currency.code === 'EUR' || currency.code === 'GBP';
  const formattedNumber = new Intl.NumberFormat('en-US', {
    minimumFractionDigits: isFractional ? 2 : 0,
    maximumFractionDigits: isFractional ? 2 : 0,
  }).format(absAmount);

  return `${isNegative ? '-' : ''}${currency.symbol}${formattedNumber}`;
}

export function formatCurrencyFromNGN(amountInNGN: number, currency: CurrencyConfig): string {
  const converted = convertFromNGN(amountInNGN, currency);
  return formatCurrency(converted, currency);
}

export function getTierForCount(count: number, tiers: BulkDiscountTier[]): BulkDiscountTier {
  if (count <= 0) {
    const zeroDiscountTier = tiers.find((t) => t.discountPercentage === 0);
    return (
      zeroDiscountTier || {
        id: 'default-tier',
        minModules: 1,
        maxModules: 1,
        discountPercentage: 0,
        tierName: 'Standard',
        badgeText: 'Select Paid Add-Ons for Bulk Discount',
      }
    );
  }

  const sortedTiers = [...tiers].sort((a, b) => a.minModules - b.minModules);
  for (const tier of sortedTiers) {
    if (count >= tier.minModules && count <= tier.maxModules) {
      return tier;
    }
  }

  // If beyond maximum tier, pick the highest tier
  return sortedTiers[sortedTiers.length - 1];
}

export interface ModuleVatLineItem {
  moduleId: string;
  moduleName: string;
  isCore: boolean;
  isOneTime: boolean;
  regularPriceNGN: number;
  discountAmountNGN: number;
  netExclVatNGN: number;
  vatPercentage: number;
  vatAmountNGN: number;
  totalInclVatNGN: number;
  // In target currency
  regularPrice: number;
  discountAmount: number;
  netExclVat: number;
  vatAmount: number;
  totalInclVat: number;
}

export function computeModuleExclusiveVat(
  mod: BusinessModule,
  billingCycle: BillingCycle,
  discountPercentage: number,
  vatPercentage: number,
  currency: CurrencyConfig,
  customPriceNGN?: number
): ModuleVatLineItem {
  const core = isCoreModule(mod);
  const isOneTime = Boolean(mod.isOneTime);

  if (core) {
    return {
      moduleId: mod.id,
      moduleName: mod.name,
      isCore: true,
      isOneTime: false,
      regularPriceNGN: 0,
      discountAmountNGN: 0,
      netExclVatNGN: 0,
      vatPercentage: 0,
      vatAmountNGN: 0,
      totalInclVatNGN: 0,
      regularPrice: 0,
      discountAmount: 0,
      netExclVat: 0,
      vatAmount: 0,
      totalInclVat: 0,
    };
  }

  const regularPriceNGN =
    typeof customPriceNGN === 'number'
      ? customPriceNGN
      : isOneTime
        ? mod.regularPriceMonthly
        : billingCycle === 'annual'
          ? mod.regularPriceAnnual
          : mod.regularPriceMonthly;

  const appliedDiscountPct = isOneTime ? 0 : Math.max(0, discountPercentage);
  const discountAmountNGN = Math.round(((regularPriceNGN * appliedDiscountPct) / 100) * 100) / 100;
  const netExclVatNGN = Math.max(0, Math.round((regularPriceNGN - discountAmountNGN) * 100) / 100);
  const safeVatPct = Math.max(0, vatPercentage);
  const vatAmountNGN = Math.round(((netExclVatNGN * safeVatPct) / 100) * 100) / 100;
  const totalInclVatNGN = Math.round((netExclVatNGN + vatAmountNGN) * 100) / 100;

  return {
    moduleId: mod.id,
    moduleName: mod.name,
    isCore: false,
    isOneTime,
    regularPriceNGN,
    discountAmountNGN,
    netExclVatNGN,
    vatPercentage: safeVatPct,
    vatAmountNGN,
    totalInclVatNGN,
    regularPrice: convertFromNGN(regularPriceNGN, currency),
    discountAmount: convertFromNGN(discountAmountNGN, currency),
    netExclVat: convertFromNGN(netExclVatNGN, currency),
    vatAmount: convertFromNGN(vatAmountNGN, currency),
    totalInclVat: convertFromNGN(totalInclVatNGN, currency),
  };
}

export interface CalculationResult {
  moduleCount: number;
  paidModuleCount: number;
  freeModuleCount: number;
  vatPercentage: number;
  moduleLineItems: ModuleVatLineItem[];
  regularPriceNGN: number;
  discountPercentage: number;
  discountAmountNGN: number;
  savingsNGN: number;
  subtotalAfterDiscountNGN: number;
  taxAmountNGN: number;
  finalPriceNGN: number;
  tier: BulkDiscountTier;
  // In target currency
  regularPrice: number;
  discountAmount: number;
  savings: number;
  subtotalAfterDiscount: number;
  taxAmount: number;
  finalPrice: number;
}

export function calculateModulesCart(
  selectedModules: BusinessModule[],
  billingCycle: BillingCycle,
  tiers: BulkDiscountTier[],
  currency: CurrencyConfig,
  couponPercentage: number = 0,
  overrideVatPercentage?: number,
  customPriceByModuleNGN?: Record<string, number>
): CalculationResult {
  const moduleCount = selectedModules.length;
  const paidModuleCount = getPaidAddonCount(selectedModules);
  const freeModuleCount = Math.max(0, moduleCount - paidModuleCount);

  // Tier discount applies strictly to paid add-on modules (free core modules do not count)
  const tier = getTierForCount(paidModuleCount, tiers);
  const totalDiscountPercentage =
    paidModuleCount > 0 ? Math.min(tier.discountPercentage + couponPercentage, 60) : 0;
  const vatPercentage =
    typeof overrideVatPercentage === 'number' ? overrideVatPercentage : currency.vatPercentage || 0;

  // Compute exclusive VAT per purchased module individually
  const moduleLineItems = selectedModules.map((mod) =>
    computeModuleExclusiveVat(
      mod,
      billingCycle,
      totalDiscountPercentage,
      vatPercentage,
      currency,
      customPriceByModuleNGN?.[mod.id]
    )
  );

  const regularPriceNGN = moduleLineItems.reduce((sum, item) => sum + item.regularPriceNGN, 0);
  const discountAmountNGN = moduleLineItems.reduce((sum, item) => sum + item.discountAmountNGN, 0);
  const subtotalAfterDiscountNGN = moduleLineItems.reduce((sum, item) => sum + item.netExclVatNGN, 0);
  const taxAmountNGN =
    Math.round(moduleLineItems.reduce((sum, item) => sum + item.vatAmountNGN, 0) * 100) / 100;
  const finalPriceNGN =
    Math.round(moduleLineItems.reduce((sum, item) => sum + item.totalInclVatNGN, 0) * 100) / 100;

  // Converted to target currency
  const regularPrice = convertFromNGN(regularPriceNGN, currency);
  const discountAmount = convertFromNGN(discountAmountNGN, currency);
  const subtotalAfterDiscount = convertFromNGN(subtotalAfterDiscountNGN, currency);
  const taxAmount = convertFromNGN(taxAmountNGN, currency);
  const finalPrice = convertFromNGN(finalPriceNGN, currency);
  const savings = discountAmount;

  return {
    moduleCount,
    paidModuleCount,
    freeModuleCount,
    vatPercentage,
    moduleLineItems,
    regularPriceNGN,
    discountPercentage: totalDiscountPercentage,
    discountAmountNGN,
    savingsNGN: discountAmountNGN,
    subtotalAfterDiscountNGN,
    taxAmountNGN,
    finalPriceNGN,
    tier,
    regularPrice,
    discountAmount,
    savings,
    subtotalAfterDiscount,
    taxAmount,
    finalPrice
  };
}

export interface PackageBuilderCalculation {
  paidModuleCount: number;
  freeModuleCount: number;
  vatPercentage: number;
  moduleVatLineItems: ModuleVatLineItem[];
  baseCostNGN: number;
  modulesCostNGN: number;
  usersCostNGN: number;
  branchesCostNGN: number;
  warehousesCostNGN: number;
  grossRegularNGN: number;
  bulkDiscountPercent: number;
  bulkDiscountAmountNGN: number;
  annualDiscountPercent: number;
  annualDiscountAmountNGN: number;
  totalDiscountNGN: number;
  netBeforeTaxNGN: number;
  modulesVatAmountNGN: number;
  planVatAmountNGN: number;
  taxAmountNGN: number;
  finalTotalNGN: number;
  // Target currency
  baseCost: number;
  modulesCost: number;
  usersCost: number;
  branchesCost: number;
  warehousesCost: number;
  grossRegular: number;
  totalDiscount: number;
  netBeforeTax: number;
  modulesVatAmount: number;
  planVatAmount: number;
  taxAmount: number;
  finalTotal: number;
}

export function calculateCustomPackage(
  params: {
    users: number;
    branches: number;
    warehouses: number;
    selectedModules: BusinessModule[];
    billingCycle: BillingCycle;
  },
  basePricing: BasePricingConfig,
  tiers: BulkDiscountTier[],
  currency: CurrencyConfig,
  overrideVatPercentage?: number,
  customPriceByModuleNGN?: Record<string, number>
): PackageBuilderCalculation {
  const isAnnual = params.billingCycle === 'annual';
  const multiplier = isAnnual ? 12 : 1;

  // Base subscription
  const baseCostNGN = basePricing.baseMonthlySubscriptionNGN * multiplier;

  // Additional Users (assume 2 users included free in base, extra users charged)
  const billableUsers = Math.max(0, params.users - 2);
  const usersCostNGN = billableUsers * basePricing.pricePerUserMonthlyNGN * multiplier;

  // Additional Branches (1 branch included free)
  const billableBranches = Math.max(0, params.branches - 1);
  const branchesCostNGN = billableBranches * basePricing.pricePerBranchMonthlyNGN * multiplier;

  // Additional Warehouses (1 warehouse included free)
  const billableWarehouses = Math.max(0, params.warehouses - 1);
  const warehousesCostNGN = billableWarehouses * basePricing.pricePerWarehouseMonthlyNGN * multiplier;

  const paidModuleCount = getPaidAddonCount(params.selectedModules);
  const freeModuleCount = Math.max(0, params.selectedModules.length - paidModuleCount);

  // Modules cost (core modules are bundled free; one-time integration modules stay flat)
  let recurringModulesCostNGN = 0;
  let oneTimeModulesCostNGN = 0;
  params.selectedModules.forEach(mod => {
    if (isCoreModule(mod)) {
      return; // Bundled free
    }
    const customPrice = customPriceByModuleNGN?.[mod.id];
    if (mod.isOneTime) {
      oneTimeModulesCostNGN += typeof customPrice === 'number' ? customPrice : mod.regularPriceMonthly;
      return;
    }
    recurringModulesCostNGN +=
      typeof customPrice === 'number'
        ? customPrice
        : isAnnual
          ? mod.regularPriceAnnual
          : mod.regularPriceMonthly;
  });

  const modulesCostNGN = recurringModulesCostNGN + oneTimeModulesCostNGN;
  const grossRegularNGN = baseCostNGN + usersCostNGN + branchesCostNGN + warehousesCostNGN + modulesCostNGN;

  // Tier bulk discount applies strictly to paid add-on modules (free core modules do not count)
  const tier = getTierForCount(paidModuleCount, tiers);
  const bulkDiscountPercent = tier.discountPercentage;
  const bulkDiscountAmountNGN = (recurringModulesCostNGN * bulkDiscountPercent) / 100;

  // Annual discount applies to base + resources if annual
  const annualDiscountPercent = isAnnual ? basePricing.annualDiscountPercentage : 0;
  const infrastructureCosts = baseCostNGN + usersCostNGN + branchesCostNGN + warehousesCostNGN;
  const annualDiscountAmountNGN = (infrastructureCosts * annualDiscountPercent) / 100;

  const totalDiscountNGN = bulkDiscountAmountNGN + annualDiscountAmountNGN;
  const netBeforeTaxNGN = Math.max(0, grossRegularNGN - totalDiscountNGN);

  const vatPercentage =
    typeof overrideVatPercentage === 'number'
      ? Math.max(0, overrideVatPercentage)
      : Math.max(0, currency.vatPercentage || 0);

  // Per-module Exclusive VAT breakdown
  const moduleVatLineItems = params.selectedModules.map((mod) =>
    computeModuleExclusiveVat(
      mod,
      params.billingCycle,
      bulkDiscountPercent,
      vatPercentage,
      currency,
      customPriceByModuleNGN?.[mod.id]
    )
  );
  const modulesVatAmountNGN =
    Math.round(moduleVatLineItems.reduce((sum, item) => sum + item.vatAmountNGN, 0) * 100) / 100;
  const netInfrastructureNGN = Math.max(0, infrastructureCosts - annualDiscountAmountNGN);
  const planVatAmountNGN =
    Math.round(((netInfrastructureNGN * vatPercentage) / 100) * 100) / 100;
  const taxAmountNGN = Math.round((modulesVatAmountNGN + planVatAmountNGN) * 100) / 100;
  const finalTotalNGN = netBeforeTaxNGN + taxAmountNGN;

  return {
    paidModuleCount,
    freeModuleCount,
    vatPercentage,
    moduleVatLineItems,
    baseCostNGN,
    modulesCostNGN,
    usersCostNGN,
    branchesCostNGN,
    warehousesCostNGN,
    grossRegularNGN,
    bulkDiscountPercent,
    bulkDiscountAmountNGN,
    annualDiscountPercent,
    annualDiscountAmountNGN,
    totalDiscountNGN,
    netBeforeTaxNGN,
    modulesVatAmountNGN,
    planVatAmountNGN,
    taxAmountNGN,
    finalTotalNGN,
    baseCost: convertFromNGN(baseCostNGN, currency),
    modulesCost: convertFromNGN(modulesCostNGN, currency),
    usersCost: convertFromNGN(usersCostNGN, currency),
    branchesCost: convertFromNGN(branchesCostNGN, currency),
    warehousesCost: convertFromNGN(warehousesCostNGN, currency),
    grossRegular: convertFromNGN(grossRegularNGN, currency),
    totalDiscount: convertFromNGN(totalDiscountNGN, currency),
    netBeforeTax: convertFromNGN(netBeforeTaxNGN, currency),
    modulesVatAmount: convertFromNGN(modulesVatAmountNGN, currency),
    planVatAmount: convertFromNGN(planVatAmountNGN, currency),
    taxAmount: convertFromNGN(taxAmountNGN, currency),
    finalTotal: convertFromNGN(finalTotalNGN, currency)
  };
}
