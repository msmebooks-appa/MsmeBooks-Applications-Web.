import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useMsmeBooks } from '../context/MsmeBooksContext';
import { useLanguage } from '../context/LanguageContext';
import { calculateCustomPackage, convertFromNGN, formatCurrency, getTierForCount, getPaidAddonCount, isPaidAddonModule } from '../utils/pricingEngine';
import { PackageDashboardPreview } from './PackageDashboardPreview';
import { OperationalCoverageRadar } from './OperationalCoverageRadar';
import { BundleShowcaseModal } from './BundleShowcaseModal';
import { AiBundleAssistant } from './AiBundleAssistant';
import { BulkDiscountProgressBar } from './BulkDiscountProgressBar';
import { DeploymentTimelineVisualizer } from './DeploymentTimelineVisualizer';
import { computeOperationalCoverage } from '../utils/industryRecommendations';
import { fireTierUnlockedConfetti } from '../utils/confettiRewards';
import { TAX_JURISDICTIONS } from '../data/taxJurisdictions';
import { resolveSelectedTaxPlan } from '../data/taxComplianceModules';
import { validatePackageBundle, BundleValidationWarning } from '../utils/bundleValidation';
import {
  buildBundleShareUrl,
  decodeBundleFromBase64,
  extractBundleParamFromUrl,
} from '../utils/bundleShareLink';
import heroAfricanEntrepreneurImg from '../assets/images/hero_african_entrepreneur_1794684841555.jpg';
import {
  Wand2, Users, Warehouse, GitBranch,
  CheckCircle2, ArrowRight, Sparkles,
  FileText, Download,
  Plus, Check, RotateCcw, ShoppingBag, Trash2, Award, Upload,
  RefreshCw, ShieldAlert, Receipt, Globe, ChevronDown, ChevronUp,
  AlertTriangle, X, Printer, Bookmark, ArrowRightLeft, Share2, Copy, Link2
} from 'lucide-react';

const BUSINESS_TYPES = [
  {
    id: 'retail',
    shortTag: 'Retail',
    name: 'Retail & Supermarket',
    rationale: 'High-speed checkout counter, stock level alerts & barcode printing.',
    recommendedMods: ['mod-adv-pos', 'mod-adv-inventory', 'mod-barcode-management']
  },
  {
    id: 'wholesale',
    shortTag: 'Wholesale',
    name: 'Wholesale & Distribution',
    rationale: 'Bulk pricing tiers, multi-depot transfers & proforma quotations.',
    recommendedMods: ['mod-ind-wholesale', 'mod-multi-warehouse', 'mod-stock-transfer', 'mod-quotations']
  },
  {
    id: 'restaurant',
    shortTag: 'Hospitality',
    name: 'Restaurant, Bar & Lounge',
    rationale: 'Table & KOT ordering, kitchen workflows & daily expense float.',
    recommendedMods: ['mod-restaurant-pos', 'mod-ind-restaurant', 'mod-expense-management']
  },
  {
    id: 'pharmacy',
    shortTag: 'Healthcare',
    name: 'Pharmacy & Healthcare',
    rationale: 'Dispensing controls, FEFO expiry alerts & batch/serial tracking.',
    recommendedMods: ['mod-ind-pharmacy', 'mod-expiry-management', 'mod-batch-serial']
  },
  {
    id: 'services',
    shortTag: 'Service',
    name: 'Professional Services & Consulting',
    rationale: 'Client retainers, project task billing & CRM deal pipelines.',
    recommendedMods: ['mod-ind-services', 'mod-task-project', 'mod-crm-core']
  },
  {
    id: 'manufacturing',
    shortTag: 'Manufacturing',
    name: 'Manufacturing & Assembly',
    rationale: 'Bills of materials (BOM), raw material stock & supplier POs.',
    recommendedMods: ['mod-ind-manufacturing', 'mod-adv-inventory', 'mod-purchase-orders']
  },
  {
    id: 'hospitality',
    shortTag: 'Hotels',
    name: 'Hospitality & Hotel PMS',
    rationale: 'Room occupancy PMS, dining POS & multi-currency guest billing.',
    recommendedMods: ['mod-ind-hotel', 'mod-restaurant-pos', 'mod-multi-currency']
  },
  {
    id: 'construction',
    shortTag: 'Construction',
    name: 'Construction & Real Estate',
    rationale: 'Site BOQ costing, tenant leases & strict departmental budgets.',
    recommendedMods: ['mod-ind-construction', 'mod-ind-realestate', 'mod-budget-management']
  },
  {
    id: 'logistics',
    shortTag: 'Logistics',
    name: 'Logistics & Courier Fleet',
    rationale: 'Waybill dispatch tracking, multi-depot transfers & fleet asset maintenance.',
    recommendedMods: ['mod-ind-logistics', 'mod-delivery-management', 'mod-multi-warehouse', 'mod-fixed-assets']
  },
  {
    id: 'other',
    shortTag: 'General SME',
    name: 'Other Growing SME',
    rationale: 'Automated double-entry accounting, VAT/WHT tax & cash runway.',
    recommendedMods: ['mod-adv-accounting', 'mod-tax-management', 'mod-cashflow-management']
  }
];

interface IndustryPresetConfig {
  id: string;
  label: string;
  businessTypeId: string;
  businessTypeName: string;
  recommendedMods: string[];
  suggestedScale: { users: number; branches: number; warehouses: number };
}

const INDUSTRY_PRESETS: IndustryPresetConfig[] = [
  {
    id: 'retail',
    label: 'Retail — POS, Inventory, Barcodes & Loyalty',
    businessTypeId: 'retail',
    businessTypeName: 'Retail & Supermarket',
    recommendedMods: ['mod-adv-pos', 'mod-adv-inventory', 'mod-barcode-management', 'mod-customer-loyalty', 'mod-bank-reconciliation'],
    suggestedScale: { users: 6, branches: 2, warehouses: 1 },
  },
  {
    id: 'logistics',
    label: 'Logistics — Dispatch, Multi-Depot & Fleet Assets',
    businessTypeId: 'logistics',
    businessTypeName: 'Logistics & Courier Fleet',
    recommendedMods: ['mod-ind-logistics', 'mod-delivery-management', 'mod-multi-warehouse', 'mod-stock-transfer', 'mod-fixed-assets'],
    suggestedScale: { users: 10, branches: 3, warehouses: 3 },
  },
  {
    id: 'services',
    label: 'Professional Services — CRM, Projects & Retainers',
    businessTypeId: 'services',
    businessTypeName: 'Professional Services & Consulting',
    recommendedMods: ['mod-ind-services', 'mod-crm-core', 'mod-task-project', 'mod-quotations', 'mod-acc-retainer'],
    suggestedScale: { users: 8, branches: 1, warehouses: 1 },
  },
  {
    id: 'wholesale',
    label: 'Wholesale & Distribution — Multi-Warehouse & Reorder',
    businessTypeId: 'wholesale',
    businessTypeName: 'Wholesale & Distribution',
    recommendedMods: ['mod-ind-wholesale', 'mod-multi-warehouse', 'mod-stock-transfer', 'mod-quotations', 'mod-purchase-orders'],
    suggestedScale: { users: 12, branches: 3, warehouses: 4 },
  },
  {
    id: 'manufacturing',
    label: 'Manufacturing — BOM Workcenters & Quality Assurance',
    businessTypeId: 'manufacturing',
    businessTypeName: 'Manufacturing & Assembly',
    recommendedMods: ['mod-ind-manufacturing', 'mod-mrp-workcenters', 'mod-adv-inventory', 'mod-purchase-orders', 'mod-mrp-quality'],
    suggestedScale: { users: 15, branches: 2, warehouses: 3 },
  },
  {
    id: 'pharmacy',
    label: 'Pharmacy & Healthcare — FEFO Expiry & Batch Serial',
    businessTypeId: 'pharmacy',
    businessTypeName: 'Pharmacy & Healthcare',
    recommendedMods: ['mod-ind-pharmacy', 'mod-pharmacy-pos', 'mod-expiry-management', 'mod-batch-serial', 'mod-tax-management'],
    suggestedScale: { users: 6, branches: 2, warehouses: 1 },
  },
  {
    id: 'restaurant',
    label: 'Hospitality & Dining — Table KOT POS & Expenses',
    businessTypeId: 'restaurant',
    businessTypeName: 'Restaurant, Bar & Lounge',
    recommendedMods: ['mod-restaurant-pos', 'mod-ind-restaurant', 'mod-expense-management', 'mod-adv-inventory'],
    suggestedScale: { users: 8, branches: 2, warehouses: 1 },
  },
];

const QUICK_ADD_MODULE_IDS = [
  'mod-tax-management',
  'mod-financial-reporting',
  'mod-payroll-core',
  'mod-online-store',
  'mod-crm-core',
  'mod-purchase-orders'
];

export const PackageBuilderSection: React.FC = () => {
  const {
    modules,
    basePricing,
    bulkTiers,
    currencies,
    selectedCurrency,
    setSelectedCurrencyCode,
    packageBuilder,
    setPackageBuilder,
    selectedModuleIds,
    selectMultipleModules,
    removeMultipleModules,
    setIsCheckoutOpen,
    setIsBrochureOpen,
    setInspectingModule,
    isQuickBuyMode,
    quickBuyModule,
    appliedUpdateIds,
    applyModuleUpdates,
    selectedTaxPlanByModule,
    selectedTaxJurisdiction,
    setSelectedTaxJurisdictionByCountry,
    savedForLaterIds,
    saveModuleForLater,
    moveSavedToCart,
    removeFromSavedForLater,
    moveAllSavedToCart,
    clearSavedForLater
  } = useMsmeBooks();
  const { t } = useLanguage();

  const [isDesktopLayout, setIsDesktopLayout] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true
  );
  const [leftColHeight, setLeftColHeight] = useState<number>(0);
  const [rightScrollState, setRightScrollState] = useState<{ canUp: boolean; canDown: boolean; progress: number }>({
    canUp: false,
    canDown: true,
    progress: 0,
  });
  const leftColRef = useRef<HTMLDivElement | null>(null);
  const rightScrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onResize = () => setIsDesktopLayout(window.innerWidth >= 1024);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    const el = leftColRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const syncHeight = () => {
      const h = Math.round(el.getBoundingClientRect().height);
      if (h > 0) setLeftColHeight(h);
    };
    syncHeight();
    const ro = new ResizeObserver(syncHeight);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const syncRightScrollMetrics = () => {
    const el = rightScrollRef.current;
    if (!el) return;
    const maxScroll = el.scrollHeight - el.clientHeight;
    const top = el.scrollTop;
    const progress = maxScroll > 0 ? Math.min(100, Math.max(0, Math.round((top / maxScroll) * 100))) : 0;
    setRightScrollState({
      canUp: top > 8,
      canDown: maxScroll > 8 && top < maxScroll - 8,
      progress,
    });
  };

  useEffect(() => {
    syncRightScrollMetrics();
  }, [leftColHeight, selectedModuleIds.length]);

  const scrollRightPanel = (direction: 'up' | 'down') => {
    const el = rightScrollRef.current;
    if (!el) return;
    el.scrollBy({ top: direction === 'down' ? 360 : -360, behavior: 'smooth' });
  };

  const [selectedType, setSelectedType] = useState<string>(BUSINESS_TYPES[0].id);
  const [isIndustryAutoRecommend, setIsIndustryAutoRecommend] = useState<boolean>(true);
  const [builderModuleIds, setBuilderModuleIds] = useState<string[]>(BUSINESS_TYPES[0].recommendedMods);
  const [pdfQuoteDownloaded, setPdfQuoteDownloaded] = useState<boolean>(false);
  const [batchRemoveIds, setBatchRemoveIds] = useState<string[]>([]);
  const [isBatchConfirmOpen, setIsBatchConfirmOpen] = useState<boolean>(false);
  const [isDragOverDropzone, setIsDragOverDropzone] = useState<boolean>(false);
  const [isShowcaseOpen, setIsShowcaseOpen] = useState<boolean>(false);
  const [isApplyingUpdates, setIsApplyingUpdates] = useState<boolean>(false);
  const [updateAppliedNotice, setUpdateAppliedNotice] = useState<string | null>(null);
  const [isVatBreakdownExpanded, setIsVatBreakdownExpanded] = useState<boolean>(true);
  const [isPrintViewOpen, setIsPrintViewOpen] = useState<boolean>(false);
  const [selectedPresetId, setSelectedPresetId] = useState<string>('retail');
  const [activeWarningToast, setActiveWarningToast] = useState<BundleValidationWarning | null>(null);
  const [shareBundlePanelOpen, setShareBundlePanelOpen] = useState<boolean>(false);
  const [shareBundleCopied, setShareBundleCopied] = useState<boolean>(false);
  const [sharedBundleNotice, setSharedBundleNotice] = useState<{
    status: 'loaded' | 'expired';
    moduleCount: number;
  } | null>(null);
  const lastWarningSignatureRef = useRef<string>('');
  const hasInteractedBuilderRef = useRef<boolean>(false);
  const hasHydratedShareLinkRef = useRef<boolean>(false);

  useEffect(() => {
    if (hasHydratedShareLinkRef.current) return;
    const encoded = extractBundleParamFromUrl();
    if (!encoded) {
      hasHydratedShareLinkRef.current = true;
      return;
    }
    hasHydratedShareLinkRef.current = true;
    const { payload, isExpired } = decodeBundleFromBase64(encoded);
    if (!payload) return;

    const validIds = payload.m.filter((id) => modules.some((m) => m.id === id && m.active));
    if (validIds.length === 0) return;

    if (isExpired) {
      setSharedBundleNotice({ status: 'expired', moduleCount: validIds.length });
      return;
    }

    const matchedType = payload.t ? BUSINESS_TYPES.find((b) => b.id === payload.t) : undefined;
    const matchedPreset = payload.t
      ? INDUSTRY_PRESETS.find((p) => p.businessTypeId === payload.t)
      : undefined;

    if (matchedType) {
      setSelectedType(matchedType.id);
    }
    if (matchedPreset) {
      setSelectedPresetId(matchedPreset.id);
    }

    setIsIndustryAutoRecommend(false);
    setBuilderModuleIds(validIds);
    selectMultipleModules(validIds);

    setPackageBuilder((prev) => ({
      ...prev,
      businessType: matchedType ? matchedType.name : prev.businessType,
      users: payload.u ?? prev.users,
      branches: payload.b ?? prev.branches,
      warehouses: payload.w ?? prev.warehouses,
      billingCycle: payload.c ?? prev.billingCycle,
    }));

    if (payload.cur && currencies.some((c) => c.code === payload.cur)) {
      setSelectedCurrencyCode(payload.cur, { isManual: true });
    }

    setSharedBundleNotice({ status: 'loaded', moduleCount: validIds.length });

    window.setTimeout(() => {
      const sectionEl = document.getElementById('package-builder');
      if (sectionEl) {
        sectionEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 150);
  }, [modules, currencies, selectMultipleModules, setPackageBuilder, setSelectedCurrencyCode]);

  const liveShareBundle = useMemo(
    () =>
      buildBundleShareUrl({
        moduleIds: builderModuleIds,
        businessTypeId: selectedType,
        users: packageBuilder.users,
        branches: packageBuilder.branches,
        warehouses: packageBuilder.warehouses,
        billingCycle: packageBuilder.billingCycle,
        currencyCode: selectedCurrency.code,
      }),
    [
      builderModuleIds,
      selectedType,
      packageBuilder.users,
      packageBuilder.branches,
      packageBuilder.warehouses,
      packageBuilder.billingCycle,
      selectedCurrency.code,
    ]
  );

  useEffect(() => {
    if (typeof document === 'undefined') return;
    if (isPrintViewOpen) {
      document.body.classList.add('printing-quote-sheet');
    } else {
      document.body.classList.remove('printing-quote-sheet');
    }
    return () => {
      document.body.classList.remove('printing-quote-sheet');
    };
  }, [isPrintViewOpen]);

  const validationWarnings = useMemo(
    () => validatePackageBundle(builderModuleIds, modules),
    [builderModuleIds, modules]
  );

  useEffect(() => {
    const signature = validationWarnings.map((w) => w.id).join('|');
    if (validationWarnings.length === 0) {
      lastWarningSignatureRef.current = '';
      setActiveWarningToast(null);
      return;
    }

    if (!hasInteractedBuilderRef.current) {
      lastWarningSignatureRef.current = signature;
      return;
    }

    if (signature !== lastWarningSignatureRef.current) {
      lastWarningSignatureRef.current = signature;
      setActiveWarningToast(validationWarnings[0]);
    }
  }, [validationWarnings]);

  useEffect(() => {
    if (!activeWarningToast) return;
    const timer = window.setTimeout(() => {
      setActiveWarningToast(null);
    }, 7000);
    return () => window.clearTimeout(timer);
  }, [activeWarningToast]);

  const handleAddMissingBaseModules = (missingIds: string[]) => {
    if (missingIds.length === 0) return;
    hasInteractedBuilderRef.current = true;
    setIsIndustryAutoRecommend(false);
    setBuilderModuleIds((prev) => Array.from(new Set([...prev, ...missingIds])));
  };

  // Filter modules selected in builder or grab recommendations
  const activeTypeConfig = BUSINESS_TYPES.find(b => b.id === selectedType) || BUSINESS_TYPES[0];
  
  // Pick active modules matching builderModuleIds
  const currentSelectedModules = modules.filter(m => builderModuleIds.includes(m.id));
  const pendingUpdateModules = currentSelectedModules.filter(
    m => Boolean(m.latestUpdate) && !appliedUpdateIds.includes(m.latestUpdate!.id)
  );
  const securityPendingCount = pendingUpdateModules.filter(
    m => m.latestUpdate?.updateType === 'security'
  ).length;
  const featurePendingCount = pendingUpdateModules.length - securityPendingCount;
  const upToDateCount = currentSelectedModules.length - pendingUpdateModules.length;
  const coverageSummary = computeOperationalCoverage(builderModuleIds, modules);
  const extraQuickModules = modules.filter(
    m => QUICK_ADD_MODULE_IDS.includes(m.id) && !activeTypeConfig.recommendedMods.includes(m.id)
  );
  const customExtraModules = modules.filter(
    m =>
      builderModuleIds.includes(m.id) &&
      !activeTypeConfig.recommendedMods.includes(m.id) &&
      !QUICK_ADD_MODULE_IDS.includes(m.id)
  );

  const toggleBuilderModule = (modId: string) => {
    hasInteractedBuilderRef.current = true;
    setBuilderModuleIds(prev => {
      const next = prev.includes(modId) ? prev.filter(id => id !== modId) : [...prev, modId];
      const matchesRecommended =
        next.length === activeTypeConfig.recommendedMods.length &&
        activeTypeConfig.recommendedMods.every(id => next.includes(id));
      setIsIndustryAutoRecommend(matchesRecommended);
      return next;
    });
  };

  const handleToggleIndustryAutoRecommend = () => {
    hasInteractedBuilderRef.current = true;
    const nextEnabled = !isIndustryAutoRecommend;
    setIsIndustryAutoRecommend(nextEnabled);
    if (nextEnabled) {
      setBuilderModuleIds(activeTypeConfig.recommendedMods);
    }
  };

  const handleSelectBusinessType = (type: (typeof BUSINESS_TYPES)[number]) => {
    hasInteractedBuilderRef.current = true;
    setSelectedType(type.id);
    const matchingPreset = INDUSTRY_PRESETS.find((p) => p.businessTypeId === type.id);
    if (matchingPreset) {
      setSelectedPresetId(matchingPreset.id);
    }
    setPackageBuilder(prev => ({ ...prev, businessType: type.name }));
    if (isIndustryAutoRecommend) {
      setBuilderModuleIds(type.recommendedMods);
    }
  };

  const handleApplyIndustryPreset = (presetId: string) => {
    const preset = INDUSTRY_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    hasInteractedBuilderRef.current = true;
    setSelectedPresetId(preset.id);
    setSelectedType(preset.businessTypeId);
    setIsIndustryAutoRecommend(true);
    setPackageBuilder((prev) => ({
      ...prev,
      businessType: preset.businessTypeName,
      users: preset.suggestedScale.users,
      branches: preset.suggestedScale.branches,
      warehouses: preset.suggestedScale.warehouses,
    }));
    const validIds = preset.recommendedMods.filter((id) =>
      modules.some((m) => m.id === id && m.active)
    );
    setBuilderModuleIds(validIds);
    selectMultipleModules(validIds);
  };

  const handleLoadFromCart = () => {
    if (selectedModuleIds.length > 0) {
      hasInteractedBuilderRef.current = true;
      setIsIndustryAutoRecommend(false);
      setBuilderModuleIds(selectedModuleIds);
    }
  };

  const handleResetPreset = () => {
    hasInteractedBuilderRef.current = true;
    setIsIndustryAutoRecommend(true);
    setBuilderModuleIds(activeTypeConfig.recommendedMods);
    setBatchRemoveIds([]);
  };

  const handleAutoBundle = () => {
    hasInteractedBuilderRef.current = true;
    const companionIds = ['mod-financial-reporting', 'mod-tax-management', 'mod-crm-core'];
    const merged = Array.from(new Set([...activeTypeConfig.recommendedMods, ...companionIds])).slice(0, 6);
    setIsIndustryAutoRecommend(false);
    setBuilderModuleIds(merged);
    selectMultipleModules(merged);
    fireTierUnlockedConfetti();
  };

  const toggleBatchRemoveId = (modId: string) => {
    setBatchRemoveIds((prev) =>
      prev.includes(modId) ? prev.filter((id) => id !== modId) : [...prev, modId]
    );
  };

  const handleConfirmBatchRemove = () => {
    if (batchRemoveIds.length === 0) return;
    hasInteractedBuilderRef.current = true;
    const removeSet = new Set(batchRemoveIds);
    setBuilderModuleIds((prev) => prev.filter((id) => !removeSet.has(id)));
    const inCartToRemove = batchRemoveIds.filter((id) => selectedModuleIds.includes(id));
    if (inCartToRemove.length > 0) {
      removeMultipleModules(inCartToRemove);
    }
    setBatchRemoveIds([]);
    setIsBatchConfirmOpen(false);
  };

  const handleUpdateAllPending = () => {
    if (pendingUpdateModules.length === 0) return;
    const idsToApply = pendingUpdateModules
      .map(m => m.latestUpdate?.id)
      .filter((id): id is string => Boolean(id));
    if (idsToApply.length === 0) return;
    setIsApplyingUpdates(true);
    window.setTimeout(() => {
      applyModuleUpdates(idsToApply);
      setIsApplyingUpdates(false);
      setUpdateAppliedNotice(
        `Updated ${idsToApply.length} ${idsToApply.length === 1 ? 'module' : 'modules'} to the latest release.`
      );
      window.setTimeout(() => setUpdateAppliedNotice(null), 3500);
    }, 240);
  };

  const handleQuickBoostAxis = (axisKey: string) => {
    const boostMap: Record<string, string> = {
      finance: 'mod-tax-management',
      operations: 'mod-approval-workflows',
      sales_crm: 'mod-crm-core',
      inventory: 'mod-adv-inventory',
      marketing: 'mod-marketing-campaigns',
      security: 'mod-dev-backup-audit',
    };
    const modId = boostMap[axisKey];
    if (modId && !builderModuleIds.includes(modId)) {
      hasInteractedBuilderRef.current = true;
      setBuilderModuleIds((prev) => [...prev, modId]);
      selectMultipleModules([modId]);
    }
  };

  const handleDropModuleCard = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOverDropzone(false);
    const modId =
      e.dataTransfer.getData('application/x-msmebooks-module') ||
      e.dataTransfer.getData('text/plain');
    if (!modId) return;
    const valid = modules.some((m) => m.id === modId);
    if (!valid) return;
    hasInteractedBuilderRef.current = true;
    setIsIndustryAutoRecommend(false);
    setBuilderModuleIds((prev) => (prev.includes(modId) ? prev : [...prev, modId]));
    selectMultipleModules([modId]);
  };

  const customPriceByModuleNGN: Record<string, number> = {};
  currentSelectedModules.forEach((mod) => {
    const taxPlan = resolveSelectedTaxPlan(mod, selectedTaxPlanByModule);
    if (taxPlan) {
      customPriceByModuleNGN[mod.id] =
        packageBuilder.billingCycle === 'annual' ? taxPlan.annualPriceNGN : taxPlan.monthlyPriceNGN;
    }
  });

  const calculation = calculateCustomPackage(
    {
      users: packageBuilder.users,
      branches: packageBuilder.branches,
      warehouses: packageBuilder.warehouses,
      selectedModules: currentSelectedModules,
      billingCycle: packageBuilder.billingCycle
    },
    basePricing,
    bulkTiers,
    selectedCurrency,
    selectedTaxJurisdiction.vatPercentage,
    customPriceByModuleNGN
  );

  const handleQuickBoostToTier = (neededCount: number) => {
    if (neededCount <= 0) return;
    hasInteractedBuilderRef.current = true;
    const candidates = modules
      .filter((m) => m.active && isPaidAddonModule(m) && !builderModuleIds.includes(m.id))
      .sort((a, b) => (b.isPopular ? 1 : 0) - (a.isPopular ? 1 : 0));
    const toAdd = candidates.slice(0, neededCount).map((m) => m.id);
    if (toAdd.length === 0) return;
    setIsIndustryAutoRecommend(false);
    setBuilderModuleIds((prev) => Array.from(new Set([...prev, ...toAdd])));
    selectMultipleModules(toAdd);
  };

  const nextMilestoneTier = useMemo(() => {
    const sorted = [...bulkTiers].sort((a, b) => a.minModules - b.minModules);
    return (
      sorted.find(
        (t) =>
          t.minModules > calculation.paidModuleCount &&
          t.discountPercentage > calculation.bulkDiscountPercent
      ) || null
    );
  }, [bulkTiers, calculation.paidModuleCount, calculation.bulkDiscountPercent]);

  const savedForLaterModules = useMemo(
    () => modules.filter((m) => savedForLaterIds.includes(m.id)),
    [modules, savedForLaterIds]
  );

  const liveCartModules = useMemo(
    () => modules.filter((m) => selectedModuleIds.includes(m.id)),
    [modules, selectedModuleIds]
  );

  const handleMoveToSavedForLater = (modId: string) => {
    hasInteractedBuilderRef.current = true;
    setIsIndustryAutoRecommend(false);
    saveModuleForLater(modId);
    setBuilderModuleIds((prev) => prev.filter((id) => id !== modId));
    setBatchRemoveIds((prev) => prev.filter((id) => id !== modId));
  };

  const handleMoveSavedToCartAndBuilder = (modId: string) => {
    hasInteractedBuilderRef.current = true;
    setIsIndustryAutoRecommend(false);
    moveSavedToCart(modId);
    setBuilderModuleIds((prev) => (prev.includes(modId) ? prev : [...prev, modId]));
  };

  const handleMoveAllSavedToCartAndBuilder = () => {
    if (savedForLaterIds.length === 0) return;
    hasInteractedBuilderRef.current = true;
    setIsIndustryAutoRecommend(false);
    setBuilderModuleIds((prev) => Array.from(new Set([...prev, ...savedForLaterIds])));
    moveAllSavedToCart();
  };

  const handleApplyToCart = () => {
    selectMultipleModules(builderModuleIds);
    setIsCheckoutOpen(true);
  };

  const handleGenerateBrochure = () => {
    selectMultipleModules(builderModuleIds);
    setIsBrochureOpen(true);
  };

  const handleDownloadPdfQuote = async () => {
    const appliedTier = getTierForCount(getPaidAddonCount(currentSelectedModules), bulkTiers);
    const { generatePackageQuotePDF } = await import('../utils/pdfGenerator');
    const doc = generatePackageQuotePDF({
      businessType: packageBuilder.businessType,
      users: packageBuilder.users,
      branches: packageBuilder.branches,
      warehouses: packageBuilder.warehouses,
      billingCycle: packageBuilder.billingCycle,
      currency: {
        ...selectedCurrency,
        vatPercentage: calculation.vatPercentage,
      },
      selectedModules: currentSelectedModules,
      bulkTier: appliedTier,
      baseCost: calculation.baseCost,
      modulesCost: calculation.modulesCost,
      usersCost: calculation.usersCost,
      branchesCost: calculation.branchesCost,
      warehousesCost: calculation.warehousesCost,
      grossRegular: calculation.grossRegular,
      bulkDiscountPercent: calculation.bulkDiscountPercent,
      bulkDiscountAmount: convertFromNGN(calculation.bulkDiscountAmountNGN, selectedCurrency),
      annualDiscountPercent: calculation.annualDiscountPercent,
      annualDiscountAmount: convertFromNGN(calculation.annualDiscountAmountNGN, selectedCurrency),
      totalDiscount: calculation.totalDiscount,
      taxAmount: calculation.taxAmount,
      finalTotal: calculation.finalTotal,
      taxJurisdictionCountry: selectedTaxJurisdiction.country,
      netBeforeTax: calculation.netBeforeTax,
      planVatAmount: calculation.planVatAmount,
      modulesVatAmount: calculation.modulesVatAmount,
      paidModuleCount: calculation.paidModuleCount,
      freeModuleCount: calculation.freeModuleCount,
      selectedTaxPlanByModule,
      moduleVatLineItems: calculation.moduleVatLineItems
    });

    const safeSlug = (packageBuilder.businessType || 'Custom-Package')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    doc.save(`MsmeBooks-Quote-${safeSlug}.pdf`);
    setPdfQuoteDownloaded(true);
    setTimeout(() => setPdfQuoteDownloaded(false), 3500);
  };

  const handleCopyShareUrl = async (urlToCopy: string) => {
    try {
      await navigator.clipboard.writeText(urlToCopy);
      setShareBundleCopied(true);
      window.setTimeout(() => setShareBundleCopied(false), 2600);
    } catch {
      setShareBundleCopied(true);
      window.setTimeout(() => setShareBundleCopied(false), 2600);
    }
  };

  const handleShareBundleClick = async () => {
    setShareBundlePanelOpen(true);
    if (typeof window !== 'undefined') {
      try {
        window.history.replaceState(null, '', `?bundle=${liveShareBundle.encoded}#package-builder`);
      } catch {
        // ignore history API errors in restricted contexts
      }
    }
    await handleCopyShareUrl(liveShareBundle.url);
  };

  return (
    <section id="package-builder" className="py-20 bg-white dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 relative overflow-hidden transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-14">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-950/80 text-blue-800 dark:text-blue-200 border border-blue-200 dark:border-blue-800 text-xs font-bold mb-3">
            <Wand2 className="w-3.5 h-3.5 text-lime-600 dark:text-lime-400" />
            <span>{t('packageBuilder.badge')}</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            {t('packageBuilder.title')}
          </h2>
          <p className="mt-3 text-base text-slate-600 dark:text-slate-400">
            {t('packageBuilder.subtitle')}
          </p>
        </div>

        {/* Shared Bundle Deep-Link Status Banner */}
        {sharedBundleNotice && (
          <div
            className={`mb-6 rounded-2xl px-4 py-3 border flex flex-wrap items-center justify-between gap-3 ${
              sharedBundleNotice.status === 'loaded'
                ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200'
                : 'bg-amber-50 dark:bg-amber-950/50 border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-200'
            }`}
          >
            <div className="flex items-center gap-2.5 text-xs font-semibold">
              <Link2 className="w-4 h-4 shrink-0" />
              <span>
                {sharedBundleNotice.status === 'loaded'
                  ? `Loaded colleague's shared bundle (${sharedBundleNotice.moduleCount} modules) into the Package Builder and Cart.`
                  : 'This temporary shared bundle link has expired. Current builder defaults are active—generate a fresh link anytime.'}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setSharedBundleNotice(null)}
              aria-label="Dismiss shared bundle notice"
              className="p-1 rounded-lg hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Controls Column (Left) */}
          <div
            ref={leftColRef}
            className="lg:col-span-7 bg-slate-50 dark:bg-slate-900 rounded-2xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 space-y-7"
          >
            
            {/* 1. Business Type Selection + Recommended Based on Industry Toggle */}
            <div>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                    1. Select Your Business Industry
                  </label>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                    {isIndustryAutoRecommend
                      ? `${t('packageBuilder.industryAutoActive')} ${activeTypeConfig.shortTag}: ${activeTypeConfig.rationale}`
                      : t('packageBuilder.industryManualMode')}
                  </p>
                </div>

                {/* Recommended Based on Industry Interactive Toggle Switch */}
                <button
                  type="button"
                  role="switch"
                  aria-checked={isIndustryAutoRecommend}
                  onClick={handleToggleIndustryAutoRecommend}
                  title={t('packageBuilder.industryAutoRecommendHint')}
                  className={`inline-flex items-center gap-2.5 px-3 py-2 rounded-xl border text-left transition-all cursor-pointer shrink-0 ${
                    isIndustryAutoRecommend
                      ? 'bg-blue-50 dark:bg-blue-950/70 border-blue-300 dark:border-blue-700 text-blue-900 dark:text-white shadow-2xs'
                      : 'bg-white dark:bg-slate-850 border-slate-200 dark:border-slate-750 text-slate-600 dark:text-slate-300 hover:border-blue-300 dark:hover:border-blue-600'
                  }`}
                >
                  <span
                    className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors duration-200 ${
                      isIndustryAutoRecommend
                        ? 'bg-blue-700 dark:bg-lime-400'
                        : 'bg-slate-300 dark:bg-slate-700'
                    }`}
                  >
                    <span
                      className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white dark:bg-slate-950 shadow-xs transition-transform duration-200 ${
                        isIndustryAutoRecommend ? 'translate-x-[18px]' : 'translate-x-1'
                      }`}
                    />
                  </span>
                  <span className="text-xs font-bold whitespace-nowrap flex items-center gap-1.5">
                    <Sparkles
                      className={`w-3.5 h-3.5 ${
                        isIndustryAutoRecommend
                          ? 'text-blue-700 dark:text-lime-400'
                          : 'text-slate-400 dark:text-slate-500'
                      }`}
                    />
                    <span>{t('packageBuilder.industryAutoRecommendToggle')}</span>
                  </span>
                </button>
              </div>

              {/* Industry Presets Dropdown */}
              <div className="mb-4 p-3.5 rounded-xl bg-white dark:bg-slate-850 border border-blue-200 dark:border-slate-750 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                <div className="min-w-0">
                  <label
                    htmlFor="industry-presets-select"
                    className="block text-[11px] font-extrabold uppercase tracking-wider text-blue-800 dark:text-lime-400"
                  >
                    Industry Presets
                  </label>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Auto-selects curated modules &amp; team scale for Retail, Logistics, or Professional Services
                  </p>
                </div>

                <div className="relative shrink-0 sm:w-72">
                  <select
                    id="industry-presets-select"
                    aria-label="Industry Presets"
                    value={selectedPresetId}
                    onChange={(e) => handleApplyIndustryPreset(e.target.value)}
                    className="w-full appearance-none pl-3 pr-8 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs font-bold text-slate-900 dark:text-white focus:outline-hidden focus:border-blue-600 cursor-pointer"
                  >
                    {INDUSTRY_PRESETS.map((preset) => (
                      <option key={preset.id} value={preset.id}>
                        {preset.label}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {BUSINESS_TYPES.map((type) => {
                  const isSelected = selectedType === type.id;
                  return (
                    <button
                      type="button"
                      key={type.id}
                      onClick={() => handleSelectBusinessType(type)}
                      className={`p-3 rounded-xl text-left text-xs font-bold border transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-blue-700 text-white border-blue-700 shadow-sm ring-1 ring-blue-700'
                          : 'bg-white dark:bg-slate-850 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-750 hover:border-blue-300 dark:hover:border-blue-500 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="truncate">{type.name}</span>
                      </div>
                      <div
                        className={`text-[10px] mt-1 font-normal flex items-center gap-1 ${
                          isSelected ? 'text-blue-100' : 'text-slate-400 dark:text-slate-400'
                        }`}
                      >
                        <span>{type.shortTag}</span>
                        <span aria-hidden="true">·</span>
                        <span>{type.recommendedMods.length} modules</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 2. Sliders & Steppers: Users, Branches, Warehouses */}
            <div className="space-y-6 pt-4 border-t border-slate-200 dark:border-slate-800">
              
              {/* Users Stepper */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <Users className="w-4 h-4 text-blue-700 dark:text-lime-400" />
                    <span className="text-sm font-bold text-slate-800 dark:text-slate-200">Team Users & Cashiers</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-slate-500 dark:text-slate-400">(2 Free included)</span>
                    <span className="text-base font-extrabold text-blue-900 dark:text-white bg-white dark:bg-slate-800 px-2.5 py-0.5 rounded-lg border border-slate-200 dark:border-slate-700 font-mono">
                      {packageBuilder.users} Users
                    </span>
                  </div>
                </div>
                <input
                  type="range"
                  min="2"
                  max="50"
                  value={packageBuilder.users}
                  onChange={(e) => setPackageBuilder(prev => ({ ...prev, users: parseInt(e.target.value) || 2 }))}
                  className="w-full accent-blue-700 dark:accent-lime-400 h-2 bg-slate-200 dark:bg-slate-800 rounded-lg cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-slate-400 dark:text-slate-500 mt-1">
                  <span>2 Users</span>
                  <span>10</span>
                  <span>25</span>
                  <span>50 Users</span>
                </div>
              </div>

              {/* Branches Stepper */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <GitBranch className="w-4 h-4 text-blue-700 dark:text-lime-400" />
                    <span className="text-sm font-bold text-slate-800 dark:text-slate-200">Operating Branches</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-slate-500 dark:text-slate-400">(1 Free included)</span>
                    <span className="text-base font-extrabold text-blue-900 dark:text-white bg-white dark:bg-slate-800 px-2.5 py-0.5 rounded-lg border border-slate-200 dark:border-slate-700 font-mono">
                      {packageBuilder.branches} {packageBuilder.branches === 1 ? 'Branch' : 'Branches'}
                    </span>
                  </div>
                </div>
                <input
                  type="range"
                  min="1"
                  max="15"
                  value={packageBuilder.branches}
                  onChange={(e) => setPackageBuilder(prev => ({ ...prev, branches: parseInt(e.target.value) || 1 }))}
                  className="w-full accent-blue-700 dark:accent-lime-400 h-2 bg-slate-200 dark:bg-slate-800 rounded-lg cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-slate-400 dark:text-slate-500 mt-1">
                  <span>1 Branch</span>
                  <span>5</span>
                  <span>10</span>
                  <span>15 Branches</span>
                </div>
              </div>

              {/* Warehouses Stepper */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <Warehouse className="w-4 h-4 text-blue-700 dark:text-lime-400" />
                    <span className="text-sm font-bold text-slate-800 dark:text-slate-200">Physical Warehouses & Depots</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-slate-500 dark:text-slate-400">(1 Free included)</span>
                    <span className="text-base font-extrabold text-blue-900 dark:text-white bg-white dark:bg-slate-800 px-2.5 py-0.5 rounded-lg border border-slate-200 dark:border-slate-700 font-mono">
                      {packageBuilder.warehouses} {packageBuilder.warehouses === 1 ? 'Warehouse' : 'Warehouses'}
                    </span>
                  </div>
                </div>
                <input
                  type="range"
                  min="1"
                  max="10"
                  value={packageBuilder.warehouses}
                  onChange={(e) => setPackageBuilder(prev => ({ ...prev, warehouses: parseInt(e.target.value) || 1 }))}
                  className="w-full accent-blue-700 dark:accent-lime-400 h-2 bg-slate-200 dark:bg-slate-800 rounded-lg cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-slate-400 dark:text-slate-500 mt-1">
                  <span>1 Depot</span>
                  <span>3</span>
                  <span>6</span>
                  <span>10 Depots</span>
                </div>
              </div>

            </div>

            {/* 3. Billing Frequency Switch */}
            <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <div>
                <span className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                  Billing Cycle
                </span>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  Annual subscriptions unlock an extra 20% discount.
                </span>
              </div>

              <div className="flex items-center bg-white dark:bg-slate-800 p-1 rounded-xl border border-slate-200 dark:border-slate-700 shadow-2xs">
                <button
                  onClick={() => setPackageBuilder(prev => ({ ...prev, billingCycle: 'monthly' }))}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    packageBuilder.billingCycle === 'monthly'
                      ? 'bg-blue-700 text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  Monthly
                </button>
                <button
                  onClick={() => setPackageBuilder(prev => ({ ...prev, billingCycle: 'annual' }))}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                    packageBuilder.billingCycle === 'annual'
                      ? 'bg-blue-700 text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <span>Annual</span>
                  <span className="text-[10px] px-1 py-0.2 rounded bg-lime-400 text-slate-950 font-black">
                    -20%
                  </span>
                </button>
              </div>
            </div>

            {/* Recommended & Custom Modules list for this type */}
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragOverDropzone(true);
              }}
              onDragLeave={() => setIsDragOverDropzone(false)}
              onDrop={handleDropModuleCard}
              className={`p-4 rounded-xl bg-white dark:bg-slate-850 border transition-all space-y-4 ${
                isDragOverDropzone
                  ? 'border-blue-600 ring-2 ring-blue-500/40 bg-blue-50/40 dark:bg-blue-950/30'
                  : 'border-slate-200 dark:border-slate-750'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold text-slate-800 dark:text-white flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-lime-600 dark:text-lime-400" />
                  <span>Toggle Modules to Preview Dashboard ({currentSelectedModules.length} Active)</span>
                </span>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleAutoBundle}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold transition-colors cursor-pointer shadow-2xs"
                  >
                    <Wand2 className="w-3 h-3" />
                    <span>Auto-Bundle</span>
                  </button>
                  {selectedModuleIds.length > 0 && (
                    <button
                      type="button"
                      onClick={handleLoadFromCart}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-50 dark:bg-blue-950/70 hover:bg-blue-100 dark:hover:bg-blue-900 text-blue-700 dark:text-blue-200 border border-blue-200 dark:border-blue-800 text-[11px] font-bold transition-colors cursor-pointer"
                    >
                      <ShoppingBag className="w-3 h-3" />
                      <span>{t('packageBuilder.loadMarketplaceCart')} ({selectedModuleIds.length})</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleResetPreset}
                    className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-semibold text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>{t('packageBuilder.resetPreset')}</span>
                  </button>
                </div>
              </div>

              {/* Dropzone hint */}
              <div className="flex items-center justify-between px-3 py-2 rounded-lg border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/50 text-[11px] text-slate-500 dark:text-slate-400">
                <span className="flex items-center gap-1.5">
                  <Upload className="w-3.5 h-3.5 text-blue-600 dark:text-lime-400" />
                  <span>Drag any module card from the marketplace and drop it here to bundle instantly</span>
                </span>
              </div>

              {/* Preset Recommended Modules */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {modules
                  .filter(m => activeTypeConfig.recommendedMods.includes(m.id))
                  .map(mod => {
                    const isChecked = builderModuleIds.includes(mod.id);
                    return (
                      <button
                        type="button"
                        key={mod.id}
                        onClick={() => toggleBuilderModule(mod.id)}
                        className={`flex items-center justify-between gap-2 p-2.5 rounded-lg text-xs text-left border transition-all cursor-pointer ${
                          isChecked
                            ? 'bg-blue-50/70 dark:bg-blue-950/40 text-blue-950 dark:text-white border-blue-300 dark:border-blue-700 font-semibold'
                            : 'bg-slate-50 dark:bg-slate-800/60 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-750 hover:border-slate-300'
                        }`}
                      >
                        <span className="flex items-center gap-2 min-w-0">
                          <span
                            className={`w-4 h-4 rounded flex items-center justify-center shrink-0 transition-colors ${
                              isChecked
                                ? 'bg-blue-700 dark:bg-lime-400 text-white dark:text-slate-950'
                                : 'bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600'
                            }`}
                          >
                            {isChecked && <Check className="w-3 h-3 stroke-[3]" />}
                          </span>
                          <span className="truncate">{mod.name}</span>
                        </span>
                      </button>
                    );
                  })}
              </div>

              {/* Subtle Inline Validation Hint if Overlapping or Missing Base */}
              {validationWarnings.length > 0 && (
                <div className="px-3 py-2 rounded-lg bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 flex flex-wrap items-center justify-between gap-2 text-[11px] text-amber-900 dark:text-amber-200">
                  <button
                    type="button"
                    onClick={() => setActiveWarningToast(validationWarnings[0])}
                    className="flex items-center gap-1.5 text-left font-semibold hover:underline cursor-pointer"
                  >
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
                    <span>
                      {validationWarnings[0].title}: {validationWarnings[0].detail}
                    </span>
                  </button>
                  {validationWarnings[0].missingModuleIds &&
                    validationWarnings[0].missingModuleIds.length > 0 && (
                      <button
                        type="button"
                        onClick={() =>
                          handleAddMissingBaseModules(validationWarnings[0].missingModuleIds!)
                        }
                        className="px-2 py-0.5 rounded bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-[10.5px] cursor-pointer shrink-0"
                      >
                        + Add Base
                      </button>
                    )}
                </div>
              )}

              {/* Bulk Discount Threshold Progress Bar (Paid Add-Ons Only) */}
              <BulkDiscountProgressBar
                moduleCount={calculation.paidModuleCount}
                freeModuleCount={calculation.freeModuleCount}
                bulkTiers={bulkTiers}
                contextLabel="Bundle Discount Milestones"
                onQuickAddModules={(needed) => handleQuickBoostToTier(needed)}
              />

              {/* Optional Popular Add-On Toggles */}
              <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
                <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400 mb-2">
                  Optional Add-Ons to Include in Preview
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {[...extraQuickModules, ...customExtraModules].map(mod => {
                    const isChecked = builderModuleIds.includes(mod.id);
                    return (
                      <button
                        type="button"
                        key={mod.id}
                        onClick={() => toggleBuilderModule(mod.id)}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border transition-all cursor-pointer ${
                          isChecked
                            ? 'bg-lime-100 dark:bg-lime-950/60 text-lime-900 dark:text-lime-300 border-lime-400 dark:border-lime-700'
                            : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-750 hover:border-blue-400'
                        }`}
                      >
                        {isChecked ? (
                          <Check className="w-3 h-3 text-lime-700 dark:text-lime-400" />
                        ) : (
                          <Plus className="w-3 h-3 text-slate-400" />
                        )}
                        <span>{mod.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Active Bundle Items + Batch Remove Multi-Select */}
              {currentSelectedModules.length > 0 && (
                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[11px] font-bold text-slate-700 dark:text-slate-200">
                      Manage Active Bundle Modules (Select multiple to batch remove)
                    </span>
                    {batchRemoveIds.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setIsBatchConfirmOpen(true)}
                        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-[11px] font-bold shadow-xs cursor-pointer transition-colors"
                      >
                        <Trash2 className="w-3 h-3" />
                        <span>Batch Remove Selected ({batchRemoveIds.length})</span>
                      </button>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {currentSelectedModules.map((mod) => {
                      const isMarkedForRemoval = batchRemoveIds.includes(mod.id);
                      return (
                        <div
                          key={`batch-${mod.id}`}
                          className={`inline-flex items-center gap-1.5 pl-2.5 pr-1.5 py-1 rounded-lg text-[11px] font-semibold border transition-colors ${
                            isMarkedForRemoval
                              ? 'bg-rose-50 dark:bg-rose-950/60 border-rose-400 text-rose-800 dark:text-rose-200'
                              : 'bg-slate-50 dark:bg-slate-800/80 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
                          }`}
                        >
                          <label className="inline-flex items-center gap-1.5 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={isMarkedForRemoval}
                              onChange={() => toggleBatchRemoveId(mod.id)}
                              className="w-3.5 h-3.5 accent-rose-600 cursor-pointer"
                            />
                            <span>{mod.name}</span>
                          </label>
                          <button
                            type="button"
                            onClick={() => handleMoveToSavedForLater(mod.id)}
                            title={`Move ${mod.name} to Save-for-Later bucket`}
                            aria-label={`Save ${mod.name} for later`}
                            className="p-0.5 rounded hover:bg-amber-100 dark:hover:bg-amber-950/70 text-slate-400 hover:text-amber-600 dark:hover:text-amber-300 transition-colors cursor-pointer"
                          >
                            <Bookmark className="w-3 h-3" />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Save-for-Later Bucket (1-Click Swap Between Active Cart & Secondary Bucket) */}
            <div
              id="package-builder-save-for-later"
              className="rounded-xl bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-750 p-4 space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <div className="w-8 h-8 rounded-lg bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800 text-amber-600 dark:text-amber-300 flex items-center justify-center shrink-0">
                    <Bookmark className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h4 className="text-xs font-extrabold text-slate-900 dark:text-white">
                        Save-for-Later Bucket
                      </h4>
                      <span className="px-1.5 py-0.5 rounded bg-amber-100 dark:bg-amber-950/70 text-amber-900 dark:text-amber-300 text-[10px] font-mono font-black tabular-nums">
                        {savedForLaterModules.length}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      Park modules you are unsure about and move items between your cart and this list in one click.
                    </p>
                  </div>
                </div>

                {savedForLaterModules.length > 0 && (
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={handleMoveAllSavedToCartAndBuilder}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-[11px] font-bold transition-colors cursor-pointer"
                    >
                      <ShoppingBag className="w-3 h-3" />
                      <span>Move All to Cart</span>
                    </button>
                    <button
                      type="button"
                      onClick={clearSavedForLater}
                      className="px-2 py-1.5 rounded-lg text-[11px] font-semibold text-slate-500 hover:text-rose-600 dark:text-slate-400 dark:hover:text-rose-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                    >
                      Clear
                    </button>
                  </div>
                )}
              </div>

              {/* 1-Click Park from Current Live Cart */}
              {liveCartModules.length > 0 && (
                <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-1.5">
                  <div className="text-[10.5px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center justify-between gap-2">
                    <span>Currently in Cart ({liveCartModules.length}) — Click to park for later</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {liveCartModules.map((mod) => (
                      <button
                        key={`cart-park-${mod.id}`}
                        type="button"
                        onClick={() => handleMoveToSavedForLater(mod.id)}
                        title={`Move ${mod.name} out of cart into Save-for-Later`}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-blue-50/70 dark:bg-blue-950/40 hover:bg-amber-50 dark:hover:bg-amber-950/50 border border-blue-200 dark:border-blue-800 hover:border-amber-300 dark:hover:border-amber-700 text-blue-900 dark:text-blue-200 hover:text-amber-900 dark:hover:text-amber-200 text-[11px] font-semibold transition-colors cursor-pointer group"
                      >
                        <span>{mod.name}</span>
                        <ArrowRightLeft className="w-3 h-3 text-blue-500 group-hover:text-amber-600 dark:text-lime-400 shrink-0" />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Saved-for-Later Secondary List */}
              {savedForLaterModules.length === 0 ? (
                <div className="px-3 py-3 rounded-lg border border-dashed border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/40 text-[11px] text-slate-500 dark:text-slate-400 text-center">
                  No modules parked for later yet. Click any cart module above or the bookmark icon on an active bundle module to save it here.
                </div>
              ) : (
                <div className="divide-y divide-slate-100 dark:divide-slate-800 rounded-xl border border-amber-200/80 dark:border-amber-800/50 bg-amber-50/30 dark:bg-amber-950/15">
                  {savedForLaterModules.map((mod) => {
                    const unitPriceNGN = mod.isCore
                      ? 0
                      : packageBuilder.billingCycle === 'annual'
                        ? mod.regularPriceAnnual
                        : mod.regularPriceMonthly;

                    return (
                      <div
                        key={`saved-later-${mod.id}`}
                        className="p-2.5 sm:px-3 flex flex-wrap items-center justify-between gap-2 text-xs"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="font-bold text-slate-900 dark:text-white truncate">
                            {mod.name}
                          </div>
                          <div className="text-[10.5px] text-slate-500 dark:text-slate-400 flex items-center gap-2 tabular-nums">
                            <span className="truncate">{mod.category}</span>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono font-semibold text-slate-700 dark:text-slate-300 shrink-0">
                              {mod.isCore
                                ? 'Free Core'
                                : `${formatCurrency(convertFromNGN(unitPriceNGN, selectedCurrency), selectedCurrency)}${mod.isOneTime ? ' one-time' : packageBuilder.billingCycle === 'annual' ? '/yr' : '/mo'}`}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleMoveSavedToCartAndBuilder(mod.id)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold transition-colors cursor-pointer"
                          >
                            <Plus className="w-3 h-3" />
                            <span>Move to Cart</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => removeFromSavedForLater(mod.id)}
                            title={`Remove ${mod.name} from Save-for-Later`}
                            aria-label={`Remove ${mod.name} from Save-for-Later`}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

          </div>

          {/* Right Column: Height-Matched Scrollable Quotation + Coverage Radar with Dedicated Side Scroll Controls */}
          <div className="lg:col-span-5 relative flex items-stretch gap-2">
            <div
              ref={rightScrollRef}
              onScroll={syncRightScrollMetrics}
              style={
                isDesktopLayout && leftColHeight > 0
                  ? { maxHeight: `${leftColHeight}px` }
                  : undefined
              }
              className="flex-1 min-w-0 space-y-6 lg:overflow-y-auto lg:pr-1 scroll-smooth"
            >
            {/* Real-time Calculation Summary Card */}
            <div id="package-builder-checkout" className="bg-gradient-to-b from-blue-950 via-blue-900 to-slate-900 text-white rounded-2xl p-6 sm:p-8 shadow-2xl border border-blue-700/80">
            
            <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-blue-800/80">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-lime-400">
                  Real-Time Quotation
                </span>
                <h3 className="text-xl font-extrabold text-white">
                  {packageBuilder.businessType}
                </h3>
              </div>
              <div className="flex items-center gap-2">
                <select
                  aria-label="Package Builder Currency"
                  value={selectedCurrency.code}
                  onChange={(e) => setSelectedCurrencyCode(e.target.value, { isManual: true })}
                  className="px-2 py-1 rounded-lg bg-slate-950/75 border border-blue-700/80 text-xs font-bold text-lime-300 cursor-pointer focus:outline-hidden focus:border-lime-400"
                >
                  {currencies.map((cur) => (
                    <option key={cur.code} value={cur.code} className="bg-slate-900 text-white">
                      {cur.flagEmoji} {cur.code} ({cur.symbol})
                    </option>
                  ))}
                </select>
                <span className="px-2.5 py-1 rounded-full bg-blue-800 text-blue-200 border border-blue-600 text-xs font-semibold">
                  {packageBuilder.billingCycle === 'annual' ? 'Billed Annually' : 'Billed Monthly'}
                </span>
              </div>
            </div>

            {/* Itemized Calculation Lines */}
            <div className="py-5 space-y-3 text-xs">
              
              {/* Base Subscription */}
              <div className="flex items-center justify-between">
                <span className="text-slate-300">Base MsmeBooks Cloud Core</span>
                <span className="font-mono text-white font-medium">
                  {formatCurrency(calculation.baseCost, selectedCurrency)}
                </span>
              </div>

              {/* Add-on Modules */}
              <div className="flex items-center justify-between">
                <span className="text-slate-300">
                  Curated Add-On Modules ({currentSelectedModules.length})
                </span>
                <span className="font-mono text-white font-medium">
                  {formatCurrency(calculation.modulesCost, selectedCurrency)}
                </span>
              </div>

              {/* Additional Users */}
              {calculation.usersCost > 0 && (
                <div className="flex items-center justify-between">
                  <span className="text-slate-300">
                    Additional User Licenses ({packageBuilder.users - 2})
                  </span>
                  <span className="font-mono text-white font-medium">
                    {formatCurrency(calculation.usersCost, selectedCurrency)}
                  </span>
                </div>
              )}

              {/* Additional Branches */}
              {calculation.branchesCost > 0 && (
                <div className="flex items-center justify-between">
                  <span className="text-slate-300">
                    Multi-Branch Licenses ({packageBuilder.branches - 1})
                  </span>
                  <span className="font-mono text-white font-medium">
                    {formatCurrency(calculation.branchesCost, selectedCurrency)}
                  </span>
                </div>
              )}

              {/* Additional Warehouses */}
              {calculation.warehousesCost > 0 && (
                <div className="flex items-center justify-between">
                  <span className="text-slate-300">
                    Multi-Warehouse Licenses ({packageBuilder.warehouses - 1})
                  </span>
                  <span className="font-mono text-white font-medium">
                    {formatCurrency(calculation.warehousesCost, selectedCurrency)}
                  </span>
                </div>
              )}

              {/* Gross Regular Subtotal */}
              <div className="pt-2 border-t border-blue-800/60 flex items-center justify-between text-slate-400">
                <span>Gross Regular Total (Excl. VAT)</span>
                <span className="font-mono line-through">
                  {formatCurrency(calculation.grossRegular, selectedCurrency)}
                </span>
              </div>

              {/* Bulk Discount Line */}
              {calculation.bulkDiscountPercent > 0 && (
                <div className="flex items-center justify-between text-lime-300 font-semibold">
                  <span className="flex items-center gap-1">
                    <Sparkles className="w-3 h-3" />
                    <span>Bulk Module Savings ({calculation.bulkDiscountPercent}%)</span>
                  </span>
                  <span className="font-mono">
                    -{formatCurrency(calculation.totalDiscount, selectedCurrency)}
                  </span>
                </div>
              )}

              {/* Next Bundle Discount Milestone Incentive */}
              {nextMilestoneTier && (
                <div className="px-2.5 py-2 rounded-xl bg-blue-950/60 border border-blue-700/70 flex items-center justify-between gap-2 text-[11px]">
                  <span className="text-blue-100">
                    Add{' '}
                    <strong className="text-lime-300 font-mono">
                      +{Math.max(1, nextMilestoneTier.minModules - calculation.paidModuleCount)}
                    </strong>{' '}
                    paid modules to unlock{' '}
                    <strong className="text-lime-300">
                      {nextMilestoneTier.discountPercentage}% OFF
                    </strong>
                  </span>
                  {nextMilestoneTier.minModules - calculation.paidModuleCount <= 5 && (
                    <button
                      type="button"
                      onClick={() =>
                        handleQuickBoostToTier(
                          Math.max(1, nextMilestoneTier.minModules - calculation.paidModuleCount)
                        )
                      }
                      className="px-2 py-0.5 rounded-md bg-lime-400 hover:bg-lime-300 text-slate-950 font-black text-[10px] cursor-pointer shrink-0 transition-colors"
                    >
                      Unlock {nextMilestoneTier.discountPercentage}%
                    </button>
                  )}
                </div>
              )}

              {/* Region-Specific Tax Jurisdiction Selector */}
              <div className="pt-2 border-t border-blue-800/60 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="package-builder-tax-region"
                    className="inline-flex items-center gap-1.5 text-[11px] font-bold text-blue-200"
                  >
                    <Globe className="w-3.5 h-3.5 text-lime-400" />
                    <span>Tax Region &amp; Exclusive VAT Rate</span>
                  </label>
                  <span className="text-[10.5px] font-mono font-bold text-lime-300">
                    {calculation.vatPercentage}% VAT Excl.
                  </span>
                </div>
                <select
                  id="package-builder-tax-region"
                  value={
                    TAX_JURISDICTIONS.some((j) => j.country === selectedTaxJurisdiction.country)
                      ? selectedTaxJurisdiction.country
                      : 'CUSTOM'
                  }
                  onChange={(e) => {
                    if (e.target.value !== 'CUSTOM') {
                      setSelectedTaxJurisdictionByCountry(e.target.value);
                    }
                  }}
                  className="w-full px-3 py-2 rounded-xl border border-blue-700/80 bg-slate-950/70 text-xs text-white focus:outline-hidden focus:border-lime-400 cursor-pointer"
                >
                  {TAX_JURISDICTIONS.map((jur) => (
                    <option key={jur.id} value={jur.country} className="bg-slate-900 text-white">
                      {jur.label}
                    </option>
                  ))}
                  {!TAX_JURISDICTIONS.some((j) => j.country === selectedTaxJurisdiction.country) && (
                    <option value="CUSTOM" className="bg-slate-900 text-white">
                      {selectedTaxJurisdiction.label}
                    </option>
                  )}
                </select>
              </div>

              {/* Taxes Summary Line */}
              <div className="flex items-center justify-between text-slate-300">
                <span>
                  Exclusive VAT ({calculation.vatPercentage}% · {selectedTaxJurisdiction.country})
                </span>
                <span className="font-mono text-white font-medium tabular-nums">
                  +{formatCurrency(calculation.taxAmount, selectedCurrency)}
                </span>
              </div>

              {/* Real-Time Per-Module & Plan VAT Breakdown Summary */}
              <div className="rounded-xl bg-slate-950/60 border border-blue-800/70 p-3 space-y-2">
                <button
                  type="button"
                  onClick={() => setIsVatBreakdownExpanded((prev) => !prev)}
                  className="w-full flex items-center justify-between gap-2 text-left cursor-pointer"
                  aria-expanded={isVatBreakdownExpanded}
                >
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-lime-300">
                    <Receipt className="w-3.5 h-3.5 shrink-0" />
                    <span>
                      Real-Time VAT Breakdown ({calculation.moduleVatLineItems.length}{' '}
                      {calculation.moduleVatLineItems.length === 1 ? 'module' : 'modules'})
                    </span>
                  </span>
                  <span className="inline-flex items-center gap-1 text-[10.5px] font-mono text-blue-200">
                    <span>{isVatBreakdownExpanded ? 'Hide' : 'Details'}</span>
                    {isVatBreakdownExpanded ? (
                      <ChevronUp className="w-3.5 h-3.5" />
                    ) : (
                      <ChevronDown className="w-3.5 h-3.5" />
                    )}
                  </span>
                </button>

                {isVatBreakdownExpanded && (
                  <div className="pt-2 border-t border-blue-800/50 space-y-1.5 text-[11px] tabular-nums">
                    {/* Base Plan + Extra Seats/Branches/Warehouses VAT */}
                    <div className="flex items-center justify-between gap-2 text-slate-300">
                      <span className="truncate">
                        Core Plan &amp; Licenses ({packageBuilder.users}u / {packageBuilder.branches}b /{' '}
                        {packageBuilder.warehouses}w)
                      </span>
                      <span className="font-mono text-white shrink-0">
                        +{formatCurrency(calculation.planVatAmount, selectedCurrency)}
                      </span>
                    </div>

                    {/* Per-Module Exclusive VAT Lines */}
                    {calculation.moduleVatLineItems.length === 0 ? (
                      <div className="text-[10.5px] text-slate-400 italic py-1">
                        No add-on modules toggled yet — add modules on the left to preview per-module VAT.
                      </div>
                    ) : (
                      <div className="max-h-36 overflow-y-auto space-y-1 pr-0.5">
                        {calculation.moduleVatLineItems.map((item) => (
                          <div
                            key={`pkg-vat-${item.moduleId}`}
                            className="flex items-center justify-between gap-2 text-[10.5px] py-1 border-b border-blue-900/50 last:border-b-0"
                          >
                            <div className="min-w-0">
                              <div className="text-slate-100 font-semibold truncate">
                                {item.moduleName}
                              </div>
                              <div className="text-[9.5px] text-slate-400 font-mono">
                                {item.isCore
                                  ? 'Bundled Core Free · 0 VAT'
                                  : `Net ${formatCurrency(item.netExclVat, selectedCurrency)}${
                                      item.isOneTime ? ' (1x)' : ''
                                    } × ${item.vatPercentage}%`}
                              </div>
                            </div>
                            <span
                              className={`font-mono font-bold shrink-0 ${
                                item.isCore ? 'text-lime-400' : 'text-blue-200'
                              }`}
                            >
                              {item.isCore
                                ? formatCurrency(0, selectedCurrency)
                                : `+${formatCurrency(item.vatAmount, selectedCurrency)}`}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Subtotal Verification Strip */}
                    <div className="pt-1.5 border-t border-blue-800/60 space-y-1 text-[10.5px]">
                      <div className="flex items-center justify-between text-slate-400">
                        <span>Modules VAT Subtotal ({calculation.paidModuleCount} paid)</span>
                        <span className="font-mono text-slate-200">
                          +{formatCurrency(calculation.modulesVatAmount, selectedCurrency)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-slate-300 font-semibold">
                        <span>Taxable Net Subtotal (Excl. VAT)</span>
                        <span className="font-mono text-white">
                          {formatCurrency(calculation.netBeforeTax, selectedCurrency)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-lime-300 font-bold">
                        <span>Total {selectedTaxJurisdiction.country} VAT ({calculation.vatPercentage}%)</span>
                        <span className="font-mono">
                          +{formatCurrency(calculation.taxAmount, selectedCurrency)}
                        </span>
                      </div>
                    </div>
                  </div>
                )}
              </div>

            </div>

            {/* Total Highlight Container */}
            <div className="p-4 rounded-xl bg-slate-950/80 border border-blue-700/80 mb-6 space-y-2">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>
                  Total Net Subscription {calculation.taxAmount > 0 ? '(Incl. Excl. VAT)' : '(0% Export VAT)'}
                </span>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-lime-400/20 border border-lime-400/40 text-lime-300 font-bold text-[11px] animate-pulse">
                  <Sparkles className="w-3 h-3" />
                  Saved {formatCurrency(calculation.totalDiscount, selectedCurrency)}
                </span>
              </div>
              <div className="text-3xl font-extrabold text-lime-400 font-mono tracking-tight">
                {formatCurrency(calculation.finalTotal, selectedCurrency)}
                <span className="text-xs text-slate-300 font-normal ml-1.5">
                  /{packageBuilder.billingCycle === 'annual' ? 'year' : 'month'}
                </span>
              </div>
            </div>

            {/* Action CTA */}
            <div className="space-y-2.5">
              <button
                onClick={handleApplyToCart}
                className="w-full py-4 rounded-xl bg-lime-400 hover:bg-lime-300 text-slate-950 font-extrabold text-sm shadow-lg shadow-lime-400/20 hover:shadow-lime-400/30 transition-all flex items-center justify-center gap-2 cursor-pointer transform hover:-translate-y-0.5"
              >
                <span>Deploy This Custom Package</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={handleDownloadPdfQuote}
                className="w-full py-3 rounded-xl border border-lime-400/50 bg-blue-900/75 hover:bg-blue-800 text-white font-bold text-xs transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                {pdfQuoteDownloaded ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-lime-400" />
                    <span className="text-lime-300">PDF Quote Generated & Downloaded</span>
                  </>
                ) : (
                  <>
                    <Download className="w-4 h-4 text-lime-400" />
                    <span>Generate PDF Quote</span>
                  </>
                )}
              </button>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setIsShowcaseOpen(true)}
                  className="w-full py-2.5 px-2 rounded-xl border border-emerald-400/40 bg-emerald-950/50 hover:bg-emerald-900/60 text-emerald-200 font-semibold text-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Award className="w-3.5 h-3.5 text-lime-400" />
                  <span>Showcase Bundle</span>
                </button>

                <button
                  type="button"
                  onClick={handleGenerateBrochure}
                  className="w-full py-2.5 px-2 rounded-xl border border-blue-400/25 bg-blue-950/50 hover:bg-blue-900/70 text-blue-200 hover:text-white font-semibold text-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <FileText className="w-3.5 h-3.5 text-blue-300" />
                  <span>Proposal PDF</span>
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setIsPrintViewOpen(true)}
                  className="w-full py-2.5 px-2 rounded-xl border border-white/25 bg-white/10 hover:bg-white/20 text-white font-bold text-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5 text-lime-300" />
                  <span>Print View</span>
                </button>

                <button
                  type="button"
                  onClick={handleShareBundleClick}
                  className="w-full py-2.5 px-2 rounded-xl border border-lime-400/40 bg-blue-950/60 hover:bg-blue-900/80 text-lime-200 hover:text-white font-bold text-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  {shareBundleCopied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-lime-400" />
                      <span className="text-lime-300">Link Copied!</span>
                    </>
                  ) : (
                    <>
                      <Share2 className="w-3.5 h-3.5 text-lime-400" />
                      <span>Share Bundle</span>
                    </>
                  )}
                </button>
              </div>

              {shareBundlePanelOpen && (
                <div className="rounded-xl bg-slate-950/90 border border-lime-400/40 p-3 space-y-2 animate-in fade-in duration-150">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 text-[11px] font-bold text-lime-300">
                      <Link2 className="w-3.5 h-3.5 shrink-0" />
                      <span>Temporary Shareable Deep-Link</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-[9.5px] font-bold px-1.5 py-0.5 rounded bg-lime-400/15 text-lime-300 border border-lime-400/30">
                        Base64 · 7-Day Link
                      </span>
                      <button
                        type="button"
                        onClick={() => setShareBundlePanelOpen(false)}
                        aria-label="Close share bundle link panel"
                        className="p-0.5 rounded text-slate-400 hover:text-white cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <input
                      type="text"
                      readOnly
                      value={liveShareBundle.url}
                      aria-label="Shareable bundle deep-link URL"
                      onFocus={(e) => e.currentTarget.select()}
                      className="flex-1 min-w-0 px-2.5 py-1.5 rounded-lg bg-slate-900 border border-blue-800 text-[11px] font-mono text-slate-200 focus:outline-hidden focus:border-lime-400"
                    />
                    <button
                      type="button"
                      onClick={() => handleCopyShareUrl(liveShareBundle.url)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-lime-400 hover:bg-lime-300 text-slate-950 text-[11px] font-extrabold shrink-0 cursor-pointer transition-colors"
                    >
                      {shareBundleCopied ? (
                        <>
                          <Check className="w-3 h-3" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>

                  <p className="text-[10.5px] text-slate-400">
                    Encodes {builderModuleIds.length} module{builderModuleIds.length === 1 ? '' : 's'} ({packageBuilder.users} users · {packageBuilder.branches} branch{packageBuilder.branches === 1 ? '' : 'es'} · {selectedCurrency.code}) for colleagues to open directly.
                  </p>
                </div>
              )}
            </div>

            <div className="mt-4 flex items-center justify-center gap-4 text-[11px] text-blue-200/80">
              <span className="flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-lime-400" />
                <span>Instant Cloud Activation</span>
              </span>
              <span>•</span>
              <span className="flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-lime-400" />
                <span>30-Day Money Back</span>
              </span>
            </div>
            </div>

            {/* Enterprise Visual Showcase Card (Kept from before) */}
            <div className="rounded-2xl overflow-hidden border border-blue-800/60 dark:border-slate-800 bg-gradient-to-br from-blue-950 via-slate-900 to-blue-900 text-white shadow-xl relative group">
              <div className="relative h-56 sm:h-64 overflow-hidden">
                <img
                  src={heroAfricanEntrepreneurImg}
                  alt="African Enterprise Multi-Store Operations"
                  className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent" />
                <div className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-lime-400 text-slate-950 text-[10px] font-black flex items-center gap-1 shadow-md">
                  <Sparkles className="w-3 h-3" />
                  <span>Enterprise Multi-Store Verified</span>
                </div>
              </div>
              <div className="p-4 sm:p-5 space-y-2">
                <div className="text-[11px] font-bold text-lime-300 uppercase tracking-wider">
                  Unified Branch Command Center
                </div>
                <h4 className="text-sm sm:text-base font-extrabold text-white">
                  Scale From 1 Store to 50+ Regional Outlets
                </h4>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Every add-on module integrates seamlessly with real-time sync across cashiers, depots, and headquarters.
                </p>
                <div className="pt-2 flex items-center justify-between text-[11px] text-slate-400 border-t border-white/10">
                  <span>⚡ Instant Cloud Activation</span>
                  <span className="text-lime-300 font-semibold">99.9% Uptime SLA</span>
                </div>
              </div>
            </div>

            {/* Moved from Left Column (Box 1 of 2): Bulk Status Indicator Summary */}
            <div
              id="package-builder-bulk-status"
              className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-sm space-y-3"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-start gap-3 min-w-0">
                  <div
                    className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 border ${
                      pendingUpdateModules.length > 0
                        ? securityPendingCount > 0
                          ? 'bg-amber-50 dark:bg-amber-950/60 border-amber-200 dark:border-amber-800 text-amber-700 dark:text-amber-400'
                          : 'bg-blue-50 dark:bg-blue-950/60 border-blue-200 dark:border-blue-800 text-blue-700 dark:text-lime-400'
                        : 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-lime-400'
                    }`}
                  >
                    {pendingUpdateModules.length > 0 ? (
                      securityPendingCount > 0 ? (
                        <ShieldAlert className="w-4 h-4" />
                      ) : (
                        <RefreshCw className={`w-4 h-4 ${isApplyingUpdates ? 'animate-spin' : ''}`} />
                      )
                    ) : (
                      <CheckCircle2 className="w-4 h-4" />
                    )}
                  </div>

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h4 className="text-xs font-extrabold text-slate-900 dark:text-white">
                        Bulk Status Indicator
                      </h4>
                      <span
                        className={`text-[11px] font-bold tabular-nums ${
                          pendingUpdateModules.length > 0
                            ? 'text-amber-700 dark:text-amber-400'
                            : 'text-emerald-700 dark:text-lime-400'
                        }`}
                      >
                        {pendingUpdateModules.length > 0
                          ? `${pendingUpdateModules.length} pending ${pendingUpdateModules.length === 1 ? 'update' : 'updates'}`
                          : 'All up to date'}
                      </span>
                    </div>

                    <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-slate-600 dark:text-slate-400 tabular-nums">
                      <span>
                        {currentSelectedModules.length} in bundle
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {upToDateCount} current
                      </span>
                      {pendingUpdateModules.length > 0 && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>
                            {securityPendingCount} security, {featurePendingCount} feature
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                {pendingUpdateModules.length > 0 && (
                  <button
                    type="button"
                    onClick={handleUpdateAllPending}
                    disabled={isApplyingUpdates}
                    className="px-3.5 py-2 rounded-xl bg-blue-700 hover:bg-blue-800 disabled:opacity-60 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${isApplyingUpdates ? 'animate-spin' : ''}`} />
                    <span>
                      {isApplyingUpdates
                        ? 'Updating...'
                        : `Update All (${pendingUpdateModules.length})`}
                    </span>
                  </button>
                )}
              </div>

              {updateAppliedNotice && (
                <div className="text-[11px] font-semibold text-emerald-700 dark:text-lime-400 flex items-center gap-1.5 pt-1 border-t border-slate-100 dark:border-slate-800">
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                  <span>{updateAppliedNotice}</span>
                </div>
              )}

              {pendingUpdateModules.length > 0 && (
                <div className="pt-2.5 border-t border-slate-100 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800">
                  {pendingUpdateModules.map(mod => {
                    const upd = mod.latestUpdate!;
                    return (
                      <div
                        key={`pending-upd-${mod.id}`}
                        className="py-2 first:pt-0 last:pb-0 flex items-center justify-between gap-3 text-xs"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="font-bold text-slate-800 dark:text-slate-100 truncate">
                              {mod.name}
                            </span>
                            <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">·</span>
                            <span
                              className={`text-[10.5px] font-semibold whitespace-nowrap ${
                                upd.updateType === 'security'
                                  ? 'text-amber-700 dark:text-amber-400'
                                  : 'text-blue-700 dark:text-lime-400'
                              }`}
                            >
                              {upd.updateType === 'security' ? 'Security' : 'Feature'}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                            {upd.title}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => setInspectingModule(mod)}
                          className="text-[11px] font-semibold text-blue-700 dark:text-lime-400 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          View Notes
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Moved from Left Column (Box 2 of 2): Operational Coverage Radial Visualization */}
            <div id="package-builder-radar">
              <OperationalCoverageRadar
                selectedModuleIds={builderModuleIds}
                allModules={modules}
                onQuickBoostAxis={handleQuickBoostAxis}
              />
            </div>

            </div>

            {/* Dedicated Scroll Up / Down Control Rail by the Side of the Right Column */}
            <div
              aria-label="Scroll quotation and coverage panel"
              className="hidden lg:flex flex-col items-center justify-center shrink-0 self-stretch"
            >
              <div className="sticky top-28 flex flex-col items-center gap-1.5 p-1 rounded-xl bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-700 shadow-md">
                <button
                  type="button"
                  onClick={() => scrollRightPanel('up')}
                  disabled={!rightScrollState.canUp}
                  aria-label="Scroll right panel up"
                  title="Scroll quotation panel up"
                  className={`w-7 h-7 rounded-lg flex items-center justify-center transition-all cursor-pointer ${
                    rightScrollState.canUp
                      ? 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-blue-700 hover:text-white active:scale-95'
                      : 'text-slate-300 dark:text-slate-700 cursor-not-allowed opacity-45'
                  }`}
                >
                  <ChevronUp className="w-4 h-4 stroke-[2.5]" />
                </button>

                <div className="w-1.5 h-16 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden relative">
                  <div
                    className="w-full bg-gradient-to-b from-blue-600 to-lime-500 rounded-full transition-all duration-150"
                    style={{ height: `${Math.max(18, rightScrollState.progress)}%` }}
                  />
                </div>

                <button
                  type="button"
                  onClick={() => scrollRightPanel('down')}
                  disabled={!rightScrollState.canDown}
                  aria-label="Scroll right panel down"
                  title="Scroll quotation panel down"
                  className={`w-7 h-7 rounded-lg flex items-center justify-center transition-all cursor-pointer ${
                    rightScrollState.canDown
                      ? 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-blue-700 hover:text-white active:scale-95'
                      : 'text-slate-300 dark:text-slate-700 cursor-not-allowed opacity-45'
                  }`}
                >
                  <ChevronDown className="w-4 h-4 stroke-[2.5]" />
                </button>

                <span className="text-[8px] font-mono font-bold text-slate-400 dark:text-slate-500 leading-none pt-0.5">
                  {rightScrollState.progress}%
                </span>
              </div>
            </div>
          </div>

        </div>

        {/* AI-Driven Bundle Assistant */}
        <AiBundleAssistant
          industry={activeTypeConfig.name}
          selectedModuleIds={Array.from(new Set([...builderModuleIds, ...selectedModuleIds]))}
          allModules={modules}
          currency={selectedCurrency}
          billingCycle={packageBuilder.billingCycle}
          isQuickBuyMode={isQuickBuyMode}
          onAddModule={(modId) => {
            setIsIndustryAutoRecommend(false);
            setBuilderModuleIds((prev) => (prev.includes(modId) ? prev : [...prev, modId]));
            selectMultipleModules([modId]);
          }}
          onAddMultipleModules={(modIds) => {
            setIsIndustryAutoRecommend(false);
            setBuilderModuleIds((prev) => Array.from(new Set([...prev, ...modIds])));
            selectMultipleModules(modIds);
          }}
          onQuickBuyModule={(modId) => {
            setBuilderModuleIds((prev) => (prev.includes(modId) ? prev : [...prev, modId]));
            quickBuyModule(modId);
          }}
          onInspectModule={(mod) => setInspectingModule(mod)}
        />

        {/* Real-Time Simplified Dashboard Visual Preview */}
        <PackageDashboardPreview
          businessType={packageBuilder.businessType}
          selectedModules={currentSelectedModules}
          users={packageBuilder.users}
          branches={packageBuilder.branches}
          warehouses={packageBuilder.warehouses}
          currency={selectedCurrency}
          billingCycle={packageBuilder.billingCycle}
          onRemoveModule={toggleBuilderModule}
          onInspectModule={(mod) => setInspectingModule(mod)}
        />

        {/* Dynamic Deployment & Onboarding Timeline Visualizer */}
        <DeploymentTimelineVisualizer
          selectedModules={currentSelectedModules}
          allModules={modules}
          users={packageBuilder.users}
          branches={packageBuilder.branches}
          warehouses={packageBuilder.warehouses}
          businessTypeName={activeTypeConfig.name}
          onInspectModule={(mod) => setInspectingModule(mod)}
        />

      </div>

      {/* In-App Confirmation Dialog for Batch Remove */}
      {isBatchConfirmOpen && (
        <div
          className="fixed inset-0 z-[85] flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="batch-remove-dialog-title"
        >
          <div className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-2xl p-6 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-rose-100 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
                <Trash2 className="w-5 h-5" />
              </div>
              <div>
                <h4 id="batch-remove-dialog-title" className="text-base font-black text-slate-900 dark:text-white">
                  Confirm Batch Removal
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Remove {batchRemoveIds.length} selected module{batchRemoveIds.length === 1 ? '' : 's'} from your bundle?
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5 max-h-32 overflow-y-auto p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
              {modules
                .filter((m) => batchRemoveIds.includes(m.id))
                .map((m) => (
                  <span
                    key={m.id}
                    className="px-2 py-0.5 rounded-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-800 dark:text-slate-100"
                  >
                    {m.name}
                  </span>
                ))}
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setIsBatchConfirmOpen(false)}
                className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
              >
                Keep Modules
              </button>
              <button
                type="button"
                onClick={handleConfirmBatchRemove}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-black shadow-sm cursor-pointer"
              >
                Remove {batchRemoveIds.length} Module{batchRemoveIds.length === 1 ? '' : 's'}
              </button>
            </div>
          </div>
        </div>
      )}

      <BundleShowcaseModal
        isOpen={isShowcaseOpen}
        onClose={() => setIsShowcaseOpen(false)}
        businessType={packageBuilder.businessType}
        users={packageBuilder.users}
        branches={packageBuilder.branches}
        warehouses={packageBuilder.warehouses}
        billingCycle={packageBuilder.billingCycle}
        currency={selectedCurrency}
        bundledModules={currentSelectedModules}
        bulkTier={getTierForCount(calculation.paidModuleCount, bulkTiers)}
        coverageScore={coverageSummary.overallScore}
        totalDiscount={calculation.totalDiscount}
        finalTotal={calculation.finalTotal}
        onDownloadQuotePDF={handleDownloadPdfQuote}
      />

      {/* Subtle Package Builder Validation Warning Toast */}
      {activeWarningToast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 left-4 sm:left-6 z-40 max-w-sm w-[calc(100vw-2rem)] rounded-2xl bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border border-amber-300 dark:border-amber-700/80 shadow-xl p-3.5 animate-in slide-in-from-bottom-4 fade-in-90"
        >
          <div className="flex items-start gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-amber-100 dark:bg-amber-950/70 text-amber-700 dark:text-amber-300 flex items-center justify-center shrink-0 mt-0.5">
              <AlertTriangle className="w-4 h-4" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-extrabold text-slate-900 dark:text-white truncate">
                  {activeWarningToast.title}
                </span>
                <button
                  type="button"
                  onClick={() => setActiveWarningToast(null)}
                  aria-label="Dismiss validation warning"
                  className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 p-0.5 rounded cursor-pointer shrink-0"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
              <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5 leading-snug">
                {activeWarningToast.detail}
              </p>
              {activeWarningToast.missingModuleIds &&
                activeWarningToast.missingModuleIds.length > 0 && (
                  <div className="mt-2 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        handleAddMissingBaseModules(activeWarningToast.missingModuleIds!)
                      }
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-[11px] font-black transition-colors cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                      <span>
                        Add Required Base ({activeWarningToast.missingModuleIds.length})
                      </span>
                    </button>
                  </div>
                )}
            </div>
          </div>
        </div>
      )}

      {/* Print-Friendly White-Background Bundle & Quote Overlay */}
      {isPrintViewOpen && (
        <div
          className="fixed inset-0 z-[90] overflow-y-auto bg-slate-950/75 backdrop-blur-xs flex items-start justify-center p-4 sm:p-8"
          role="dialog"
          aria-modal="true"
          aria-label="Print-Friendly Bundle & Quote View"
          onClick={() => setIsPrintViewOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="print-friendly-sheet w-full max-w-4xl bg-white text-slate-900 rounded-2xl shadow-2xl border border-slate-200 overflow-hidden"
          >
            {/* Non-printable Screen Action Bar */}
            <div className="no-print px-6 py-3.5 bg-slate-100 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-700">
                <Printer className="w-4 h-4 text-blue-700" />
                <span>Print-Friendly White-Background Preview</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="px-4 py-2 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print Quote</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsPrintViewOpen(false)}
                  className="px-3.5 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>Close</span>
                </button>
              </div>
            </div>

            {/* Simplified White-Background Printable Sheet */}
            <div className="p-6 sm:p-10 space-y-6 bg-white text-slate-900">
              {/* Quote Header */}
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b-2 border-slate-900">
                <div>
                  <div className="text-xs font-bold uppercase tracking-widest text-blue-700">
                    MsmeBooks Enterprise Cloud ERP
                  </div>
                  <h2 className="text-2xl font-black text-slate-900 tracking-tight mt-0.5">
                    Custom Bundle &amp; Quotation Summary
                  </h2>
                  <p className="text-xs text-slate-600 mt-1">
                    Industry Profile: <strong>{packageBuilder.businessType}</strong> · Billing:{' '}
                    <strong className="capitalize">{packageBuilder.billingCycle}</strong> · Currency:{' '}
                    <strong>{selectedCurrency.code}</strong>
                  </p>
                </div>

                <div className="text-left sm:text-right text-xs text-slate-600 font-mono">
                  <div>Date: {new Date().toLocaleDateString()}</div>
                  <div>Tax Jurisdiction: {selectedTaxJurisdiction.country} ({calculation.vatPercentage}% VAT)</div>
                  <div>Active Tier: {getTierForCount(calculation.paidModuleCount, bulkTiers).tierName}</div>
                </div>
              </div>

              {/* Infrastructure Scale */}
              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="p-3 rounded-xl border border-slate-200 bg-slate-50">
                  <div className="text-[11px] uppercase tracking-wider font-bold text-slate-500">Team Seats</div>
                  <div className="text-lg font-black text-slate-900 tabular-nums">{packageBuilder.users} Users</div>
                </div>
                <div className="p-3 rounded-xl border border-slate-200 bg-slate-50">
                  <div className="text-[11px] uppercase tracking-wider font-bold text-slate-500">Store Branches</div>
                  <div className="text-lg font-black text-slate-900 tabular-nums">{packageBuilder.branches} Branches</div>
                </div>
                <div className="p-3 rounded-xl border border-slate-200 bg-slate-50">
                  <div className="text-[11px] uppercase tracking-wider font-bold text-slate-500">Warehouses</div>
                  <div className="text-lg font-black text-slate-900 tabular-nums">{packageBuilder.warehouses} Depots</div>
                </div>
              </div>

              {/* Itemized Selected Modules Table */}
              <div>
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-600 mb-2">
                  Selected Modules ({calculation.moduleVatLineItems.length})
                </h3>
                <div className="border border-slate-200 rounded-xl overflow-hidden">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead className="bg-slate-100 text-slate-700 font-bold border-b border-slate-200">
                      <tr>
                        <th className="py-2.5 px-3">Module Name</th>
                        <th className="py-2.5 px-3">Classification</th>
                        <th className="py-2.5 px-3 text-right">Net (Excl. VAT)</th>
                        <th className="py-2.5 px-3 text-right">VAT ({calculation.vatPercentage}%)</th>
                        <th className="py-2.5 px-3 text-right">Line Total</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {calculation.moduleVatLineItems.map((item) => (
                        <tr key={`print-${item.moduleId}`}>
                          <td className="py-2 px-3 font-bold text-slate-900">{item.moduleName}</td>
                          <td className="py-2 px-3 text-slate-600">
                            {item.isCore ? 'Core Bundled Free' : item.isOneTime ? 'One-Time Setup' : 'Paid Add-On'}
                          </td>
                          <td className="py-2 px-3 text-right font-mono tabular-nums">
                            {formatCurrency(item.netExclVat, selectedCurrency)}
                          </td>
                          <td className="py-2 px-3 text-right font-mono tabular-nums">
                            {formatCurrency(item.vatAmount, selectedCurrency)}
                          </td>
                          <td className="py-2 px-3 text-right font-mono font-bold tabular-nums">
                            {formatCurrency(item.netExclVat + item.vatAmount, selectedCurrency)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Cost & Applied Discounts Summary */}
              <div className="border border-slate-300 rounded-xl p-5 bg-slate-50 space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-600">Base Plan, Users, Branches &amp; Warehouses</span>
                  <span className="font-mono font-semibold">
                    {formatCurrency(
                      calculation.baseCost + calculation.usersCost + calculation.branchesCost + calculation.warehousesCost,
                      selectedCurrency
                    )}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">Selected Modules Gross Subtotal</span>
                  <span className="font-mono font-semibold">{formatCurrency(calculation.modulesCost, selectedCurrency)}</span>
                </div>
                {calculation.bulkDiscountPercent > 0 && (
                  <div className="flex justify-between text-emerald-700 font-bold">
                    <span>Applied Bulk Bundle Discount ({calculation.bulkDiscountPercent}% OFF)</span>
                    <span className="font-mono">
                      -{formatCurrency(convertFromNGN(calculation.bulkDiscountAmountNGN, selectedCurrency), selectedCurrency)}
                    </span>
                  </div>
                )}
                {calculation.annualDiscountPercent > 0 && (
                  <div className="flex justify-between text-emerald-700 font-bold">
                    <span>Annual Subscription Savings ({calculation.annualDiscountPercent}% OFF)</span>
                    <span className="font-mono">
                      -{formatCurrency(convertFromNGN(calculation.annualDiscountAmountNGN, selectedCurrency), selectedCurrency)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between pt-2 border-t border-slate-300 font-semibold">
                  <span>Taxable Net Total (Excl. VAT)</span>
                  <span className="font-mono">{formatCurrency(calculation.netBeforeTax, selectedCurrency)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Exclusive {selectedTaxJurisdiction.country} VAT ({calculation.vatPercentage}%)</span>
                  <span className="font-mono">+{formatCurrency(calculation.taxAmount, selectedCurrency)}</span>
                </div>
                <div className="flex justify-between items-baseline pt-2.5 border-t-2 border-slate-900 text-base font-black">
                  <span>Total Payable ({packageBuilder.billingCycle === 'annual' ? 'Annual' : 'Monthly'})</span>
                  <span className="font-mono text-blue-800">{formatCurrency(calculation.finalTotal, selectedCurrency)}</span>
                </div>
              </div>

              <div className="text-[11px] text-slate-500 pt-2 border-t border-slate-200 flex flex-wrap justify-between gap-2">
                <span>Valid for 30 days · Instant Cloud Provisioning</span>
                <span>MsmeBooks ERP · Enterprise Quotation</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
