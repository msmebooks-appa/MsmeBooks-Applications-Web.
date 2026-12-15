import React, { useState, useMemo, useRef, useEffect } from 'react';
import { useMsmeBooks } from '../context/MsmeBooksContext';
import { useLanguage } from '../context/LanguageContext';
import { BusinessModule, PaymentGatewayRegion } from '../types';
import { ModuleIcon, isCustomLogoIcon } from './ModuleIcon';
import { ModuleTierBadge } from './ModuleTierBadge';
import { isCoreModule, getModuleTierConfig } from '../utils/moduleTierHelper';
import {
  formatCurrency,
  getTierForCount,
  getPaidAddonCount,
  calculateCustomPackage,
  convertFromNGN
} from '../utils/pricingEngine';
import { getPrimaryModuleBenefit } from '../utils/moduleBenefits';
import { scoreModuleSearch, getIntentExpandedTerms, analyzeModuleSearchMatch, ModuleSearchMatchInfo } from '../utils/fuzzySearch';
import { buildModuleDependencySubgraph } from '../utils/moduleDependencies';
import { computeCompatibilityScoreMap } from '../utils/bundleOptimizer';
import { getModuleTechnicalRequirements } from '../utils/moduleTechnicalSpecs';
import { HighlightedText } from './HighlightedText';
import { ModuleQuickViewModal } from './ModuleQuickViewModal';
import { QrDocPopoverModal } from './QrDocPopoverModal';
import { DependencyValidationModal } from './DependencyValidationModal';
import { CategoryExplorerPopover } from './CategoryExplorerPopover';
import {
  INDUSTRY_FILTER_CHIPS,
  MODULE_TYPE_CHIPS,
  ModuleTypeFilter,
  matchesIndustryChip,
  matchesModuleType,
} from '../utils/marketplaceFilters';
import {
  PAYMENT_GATEWAY_REGIONS,
  PAYMENT_GATEWAY_REGION_META,
  PAYMENT_GATEWAYS_CATEGORY_ID,
} from '../data/paymentGateways';
import {
  TAX_COMPLIANCE_CATEGORY_ID,
  resolveSelectedTaxPlan,
  formatPerInvoiceRate,
} from '../data/taxComplianceModules';
import {
  Search, Check, Plus, Info, Sparkles, Filter,
  CheckCircle2, Layers, ArrowUpDown, ChevronLeft, ChevronRight, X,
  ChevronDown, SlidersHorizontal, Building2, Tag, Star,
  RotateCcw, Crown, HelpCircle, Scale, Gift, Zap,
  Flame, Rocket, TrendingUp, LayoutGrid, Eye, Globe, MapPin, Coins, ShieldAlert,
  Heart, QrCode, Share2, FileDown, RefreshCw, Compass, Lightbulb, Clock, Trash2, Award, Link2, WifiOff
} from 'lucide-react';

const RECENT_SEARCHES_STORAGE_KEY = 'msmebooks_recent_searches_v1';
const MAX_RECENT_SEARCHES = 5;

function loadRecentSearches(): string[] {
  try {
    const raw = localStorage.getItem(RECENT_SEARCHES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item): item is string => typeof item === 'string' && item.trim().length >= 2)
      .slice(0, MAX_RECENT_SEARCHES);
  } catch {
    return [];
  }
}

function persistRecentSearches(searches: string[]): void {
  try {
    localStorage.setItem(
      RECENT_SEARCHES_STORAGE_KEY,
      JSON.stringify(searches.slice(0, MAX_RECENT_SEARCHES))
    );
  } catch {
    // ignore storage quota errors
  }
}

const MODULES_PER_PAGE = 12;

type SpotlightCategory = 'all' | 'most-popular' | 'newly-released' | 'best-for-scaling';

const NEWLY_RELEASED_CATEGORIES = new Set([
  'tax_compliance',
  'marketing',
  'subscriptions',
  'helpdesk',
  'documents',
  'manufacturing_mrp',
  'hrm_talent',
  'integrations_ai',
  'apps_integrations'
]);

const NEWLY_RELEASED_IDS = new Set([
  'mod-acc-ai-reports',
  'mod-acc-google-sheets',
  'mod-acc-plaid-sync',
  'mod-ecom-jumia-sync',
  'mod-ecom-tiktokshop-sync',
  'mod-hrm-exam-certificates',
  'mod-ecom-website-builder',
  'mod-ecom-elearning',
  'mod-ind-gym-fitness',
  'mod-ind-garage-workshop',
  'mod-ind-courier-parcel',
  'mod-ind-legal-practice',
  'mod-ind-agriculture',
  'mod-ind-cleaning-facility',
  'mod-doc-google-drive',
  'mod-app-zapier',
  'mod-app-n8n',
  'mod-app-make',
  'mod-app-hubspot-ticket'
]);

const SCALING_MODULE_IDS = new Set([
  'mod-multi-company-acc',
  'mod-multi-currency',
  'mod-budget-management',
  'mod-cashflow-management',
  'mod-financial-reporting',
  'mod-acc-annuity-billing',
  'mod-acc-contract-management',
  'mod-acc-quickbooks-sync',
  'mod-acc-sage-sync',
  'mod-acc-xero-sync',
  'mod-acc-advance-procurement',
  'mod-supermarket-pos',
  'mod-multi-warehouse',
  'mod-multi-branch-inv',
  'mod-stock-transfer',
  'mod-reorder-management',
  'mod-sales-pipeline',
  'mod-sales-commission',
  'mod-approval-workflows',
  'mod-payroll-core',
  'mod-ecommerce-sync',
  'mod-delivery-management',
  'mod-doc-portfolio',
  'mod-app-whmcs',
  'mod-app-jira',
  'mod-app-africas-talking',
  'mod-ind-wholesale',
  'mod-ind-manufacturing',
  'mod-ind-logistics',
  'mod-sub-recurring',
  'mod-hd-field-service',
  'mod-doc-spreadsheet-bi',
  'mod-mrp-workcenters',
  'mod-mrp-quality',
  'mod-mrp-maintenance',
  'mod-hrm-appraisal',
  'mod-hrm-shift-roster',
  'mod-ai-copilot',
  'mod-dev-webhooks',
  'mod-dev-backup-audit',
  'mod-tax-zatca',
  'mod-tax-nrs',
  'mod-tax-eu',
  'mod-tax-kra',
  'mod-tax-sa'
]);

function matchesSpotlightCategory(mod: BusinessModule, spotlight: SpotlightCategory): boolean {
  if (spotlight === 'all') return true;
  if (spotlight === 'most-popular') {
    return Boolean(mod.isPopular) || mod.badge === 'Popular' || mod.badge === 'Best Seller';
  }
  if (spotlight === 'newly-released') {
    return (
      NEWLY_RELEASED_CATEGORIES.has(mod.categoryId) ||
      NEWLY_RELEASED_IDS.has(mod.id) ||
      mod.badge === 'New'
    );
  }
  if (spotlight === 'best-for-scaling') {
    return (
      mod.badge === 'Enterprise' ||
      SCALING_MODULE_IDS.has(mod.id) ||
      mod.name.toLowerCase().includes('multi-')
    );
  }
  return true;
}

export const AddOnMarketplace: React.FC = () => {
  const { t, getCategoryTranslation } = useLanguage();
  const {
    modules,
    categories,
    selectedModuleIds,
    toggleModule,
    selectMultipleModules,
    quickBuyModule,
    billingCycle,
    setBillingCycle,
    selectedCurrency,
    formatPrice,
    convertPrice,
    bulkTiers,
    basePricing,
    packageBuilder,
    setInspectingModule,
    comparingModuleIds,
    toggleCompareModule,
    setComparingModuleIdsList,
    setIsCompareModalOpen,
    selectedTaxPlanByModule,
    setTaxPlanForModule,
    setTaxSegmentForAll,
    wishlistModuleIds,
    toggleWishlistModule,
    favoriteModuleIds,
    toggleFavoriteModule,
    setIsFavoritesSidebarOpen,
    setIsQuickStartOpen,
    setIsSyncDashboardOpen,
    syncConnections,
    explainAppMode,
    setExplainAppMode,
    setIsOnboardingTourActive,
    isQuickBuyMode,
    setIsQuickBuyMode,
    activeLoyaltyVoucher,
    cancelActiveLoyaltyVoucher,
    setIsCheckoutOpen,
    offlineOnlyFilter,
    setOfflineOnlyFilter
  } = useMsmeBooks();

  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [spotlightFilter, setSpotlightFilter] = useState<SpotlightCategory>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [recentSearches, setRecentSearches] = useState<string[]>(() => loadRecentSearches());
  const [isSearchDropdownOpen, setIsSearchDropdownOpen] = useState<boolean>(false);
  const [selectedIndustry, setSelectedIndustry] = useState<string>('all');
  const [selectedModuleType, setSelectedModuleType] = useState<ModuleTypeFilter>('all');
  const [selectedPriceRange, setSelectedPriceRange] = useState<string>('all');
  const [maxMonthlyPriceNGN, setMaxMonthlyPriceNGN] = useState<number>(50000);
  const [showWishlistOnly, setShowWishlistOnly] = useState<boolean>(false);
  const [bulkCheckedIds, setBulkCheckedIds] = useState<string[]>([]);
  const [showBulkCoachMark, setShowBulkCoachMark] = useState<boolean>(() => {
    try {
      return !localStorage.getItem('msmebooks_bulk_coach_seen_v1');
    } catch {
      return true;
    }
  });
  const [quickAddFeedback, setQuickAddFeedback] = useState<string | null>(null);
  const [copiedShareModId, setCopiedShareModId] = useState<string | null>(null);
  const [qrDocModule, setQrDocModule] = useState<BusinessModule | null>(null);
  const [depCheckState, setDepCheckState] = useState<{
    pendingModule: BusinessModule;
    missing: BusinessModule[];
  } | null>(null);
  const [popularityFilter, setPopularityFilter] = useState<'all' | 'popular' | 'enterprise' | 'updated'>('all');
  const [tierFilter, setTierFilter] = useState<'all' | 'core' | 'addon'>('all');
  const [selectedRegion, setSelectedRegion] = useState<'all' | PaymentGatewayRegion>('all');
  const [taxSegmentPreference, setTaxSegmentPreference] = useState<'sme' | 'enterprise'>('sme');
  const [sortBy, setSortBy] = useState<'default' | 'popular-first' | 'price-asc' | 'price-desc' | 'name-asc'>('default');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [loadedExtraCount, setLoadedExtraCount] = useState<number>(0);
  const [isFilterDropdownOpen, setIsFilterDropdownOpen] = useState<boolean>(false);
  const [quickViewModule, setQuickViewModule] = useState<BusinessModule | null>(null);
  const [isExplorerMode, setIsExplorerMode] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('msmebooks_module_explorer_v1');
      return saved === null ? true : saved === 'true';
    } catch {
      return true;
    }
  });
  const [hoveredCategoryId, setHoveredCategoryId] = useState<string | null>(null);
  const [explorerAnchor, setExplorerAnchor] = useState<{ left: number; width: number }>({
    left: 0,
    width: 820,
  });
  const filterDropdownRef = useRef<HTMLDivElement>(null);
  const searchContainerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const modulesGridTopRef = useRef<HTMLDivElement>(null);
  const categoryBarRef = useRef<HTMLDivElement>(null);
  const hoverOpenTimerRef = useRef<number | null>(null);
  const hoverCloseTimerRef = useRef<number | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem('msmebooks_module_explorer_v1', String(isExplorerMode));
    } catch {
      // ignore
    }
    if (!isExplorerMode) {
      setHoveredCategoryId(null);
    }
  }, [isExplorerMode]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setHoveredCategoryId(null);
      }
    };
    if (hoveredCategoryId) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [hoveredCategoryId]);

  useEffect(() => {
    return () => {
      if (hoverOpenTimerRef.current) window.clearTimeout(hoverOpenTimerRef.current);
      if (hoverCloseTimerRef.current) window.clearTimeout(hoverCloseTimerRef.current);
    };
  }, []);

  const clearExplorerTimers = () => {
    if (hoverOpenTimerRef.current) {
      window.clearTimeout(hoverOpenTimerRef.current);
      hoverOpenTimerRef.current = null;
    }
    if (hoverCloseTimerRef.current) {
      window.clearTimeout(hoverCloseTimerRef.current);
      hoverCloseTimerRef.current = null;
    }
  };

  const openCategoryExplorerPreview = (catId: string, triggerEl: HTMLElement) => {
    if (!isExplorerMode) return;
    if (hoverCloseTimerRef.current) {
      window.clearTimeout(hoverCloseTimerRef.current);
      hoverCloseTimerRef.current = null;
    }
    const computeAnchor = () => {
      const container = categoryBarRef.current;
      if (!container) return;
      const containerRect = container.getBoundingClientRect();
      const triggerRect = triggerEl.getBoundingClientRect();
      setExplorerAnchor({
        left: Math.max(0, triggerRect.left - containerRect.left),
        width: containerRect.width,
      });
    };
    // Instant switch if a preview is already open; 90ms hover intent otherwise
    if (hoveredCategoryId) {
      computeAnchor();
      setHoveredCategoryId(catId);
      return;
    }
    if (hoverOpenTimerRef.current) {
      window.clearTimeout(hoverOpenTimerRef.current);
    }
    hoverOpenTimerRef.current = window.setTimeout(() => {
      computeAnchor();
      setHoveredCategoryId(catId);
    }, 90);
  };

  const scheduleCloseCategoryExplorer = () => {
    if (hoverOpenTimerRef.current) {
      window.clearTimeout(hoverOpenTimerRef.current);
      hoverOpenTimerRef.current = null;
    }
    if (hoverCloseTimerRef.current) {
      window.clearTimeout(hoverCloseTimerRef.current);
    }
    hoverCloseTimerRef.current = window.setTimeout(() => {
      setHoveredCategoryId(null);
    }, 180);
  };

  const cancelCloseCategoryExplorer = () => {
    if (hoverCloseTimerRef.current) {
      window.clearTimeout(hoverCloseTimerRef.current);
      hoverCloseTimerRef.current = null;
    }
  };

  // Close filter dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (filterDropdownRef.current && !filterDropdownRef.current.contains(event.target as Node)) {
        setIsFilterDropdownOpen(false);
      }
    };
    if (isFilterDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isFilterDropdownOpen]);

  // Close recent searches dropdown on click outside or Escape
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(event.target as Node)) {
        setIsSearchDropdownOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsSearchDropdownOpen(false);
      }
    };
    if (isSearchDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isSearchDropdownOpen]);

  const saveRecentSearch = (rawTerm: string) => {
    const cleaned = rawTerm.trim();
    if (cleaned.length < 2) return;
    setRecentSearches((prev) => {
      const deduped = prev.filter((item) => item.toLowerCase() !== cleaned.toLowerCase());
      const next = [cleaned, ...deduped].slice(0, MAX_RECENT_SEARCHES);
      persistRecentSearches(next);
      return next;
    });
  };

  const removeRecentSearch = (termToRemove: string) => {
    setRecentSearches((prev) => {
      const next = prev.filter((item) => item.toLowerCase() !== termToRemove.toLowerCase());
      persistRecentSearches(next);
      return next;
    });
  };

  const clearAllRecentSearches = () => {
    setRecentSearches([]);
    persistRecentSearches([]);
  };

  // Debounce saving meaningful module search terms to recent searches
  useEffect(() => {
    const trimmed = searchQuery.trim();
    if (trimmed.length < 2) return;
    const timer = window.setTimeout(() => {
      saveRecentSearch(trimmed);
    }, 850);
    return () => window.clearTimeout(timer);
  }, [searchQuery]);

  // Reset pagination whenever filters, search, or sort change
  useEffect(() => {
    setCurrentPage(1);
    setLoadedExtraCount(0);
  }, [
    activeCategory,
    spotlightFilter,
    tierFilter,
    selectedRegion,
    selectedIndustry,
    selectedPriceRange,
    maxMonthlyPriceNGN,
    showWishlistOnly,
    popularityFilter,
    offlineOnlyFilter,
    searchQuery,
    sortBy
  ]);

  // Extract all distinct industries from active modules
  const availableIndustries = useMemo(() => {
    const set = new Set<string>();
    modules.forEach((m) => {
      if (m.active && m.industry) {
        set.add(m.industry.trim());
      }
    });
    return Array.from(set).sort();
  }, [modules]);

  // Determine current active tier discount percentage (strictly paid add-on modules only)
  const selectedPaidAddonCount = useMemo(
    () => getPaidAddonCount(modules.filter((m) => selectedModuleIds.includes(m.id))),
    [modules, selectedModuleIds]
  );
  const currentTier = getTierForCount(selectedPaidAddonCount, bulkTiers);
  const discountPercent = currentTier.discountPercentage;
  const loyaltyDiscountPercent = activeLoyaltyVoucher?.discountPercentage || 0;

  // Active filters count
  const activeFiltersCount =
    (spotlightFilter !== 'all' ? 1 : 0) +
    (selectedRegion !== 'all' ? 1 : 0) +
    (selectedIndustry !== 'all' ? 1 : 0) +
    (selectedModuleType !== 'all' ? 1 : 0) +
    (selectedPriceRange !== 'all' ? 1 : 0) +
    (maxMonthlyPriceNGN < 50000 ? 1 : 0) +
    (showWishlistOnly ? 1 : 0) +
    (popularityFilter !== 'all' ? 1 : 0) +
    (tierFilter !== 'all' ? 1 : 0) +
    (offlineOnlyFilter ? 1 : 0) +
    (sortBy !== 'default' ? 1 : 0);

  const chipCounts = useMemo(() => {
    const active = modules.filter((m) => m.active);
    const industryCounts: Record<string, number> = {};
    INDUSTRY_FILTER_CHIPS.forEach((chip) => {
      industryCounts[chip.id] =
        chip.id === 'all'
          ? active.length
          : active.filter((m) => matchesIndustryChip(m, chip.id)).length;
    });
    const moduleTypeCounts: Record<ModuleTypeFilter, number> = {
      all: active.length,
      financial: active.filter((m) => matchesModuleType(m, 'financial')).length,
      operational: active.filter((m) => matchesModuleType(m, 'operational')).length,
      hr: active.filter((m) => matchesModuleType(m, 'hr')).length,
      ecommerce: active.filter((m) => matchesModuleType(m, 'ecommerce')).length,
      compliance: active.filter((m) => matchesModuleType(m, 'compliance')).length,
    };
    return { industryCounts, moduleTypeCounts };
  }, [modules]);

  // Active module tier & spotlight counts
  const activeModulesCount = useMemo(() => modules.filter(m => m.active).length, [modules]);
  const coreModulesCount = useMemo(() => modules.filter(m => m.active && isCoreModule(m)).length, [modules]);
  const addonModulesCount = useMemo(() => modules.filter(m => m.active && !isCoreModule(m)).length, [modules]);
  const offlineReadyCount = useMemo(
    () => modules.filter(m => m.active && getModuleTechnicalRequirements(m).offlineCapable).length,
    [modules]
  );
  const syncHasAttention = useMemo(
    () => syncConnections.some(c => c.status !== 'synced'),
    [syncConnections]
  );
  const gatewayRegionCounts = useMemo(() => {
    const gwMods = modules.filter(m => m.active && m.categoryId === PAYMENT_GATEWAYS_CATEGORY_ID);
    const counts: Record<'all' | PaymentGatewayRegion, number> = {
      all: gwMods.length,
      'West Africa': 0,
      'Southern Africa': 0,
      'Eastern Africa': 0,
      'North Africa': 0,
      Global: 0,
    };
    gwMods.forEach((m) => {
      if (m.region && m.region in counts) {
        counts[m.region] += 1;
      }
    });
    return counts;
  }, [modules]);
  const spotlightCounts = useMemo(() => {
    const active = modules.filter(m => m.active);
    return {
      all: active.length,
      'most-popular': active.filter(m => matchesSpotlightCategory(m, 'most-popular')).length,
      'newly-released': active.filter(m => matchesSpotlightCategory(m, 'newly-released')).length,
      'best-for-scaling': active.filter(m => matchesSpotlightCategory(m, 'best-for-scaling')).length
    };
  }, [modules]);

  // Price conversion helper for dropdown labels
  const price8kFormatted = formatCurrency(convertPrice(8000), selectedCurrency);
  const price12kFormatted = formatCurrency(convertPrice(12000), selectedCurrency);

  // Reset all filters
  const resetAllFilters = () => {
    setActiveCategory('all');
    setSpotlightFilter('all');
    setSearchQuery('');
    setSelectedRegion('all');
    setSelectedIndustry('all');
    setSelectedModuleType('all');
    setSelectedPriceRange('all');
    setMaxMonthlyPriceNGN(50000);
    setShowWishlistOnly(false);
    setPopularityFilter('all');
    setTierFilter('all');
    setOfflineOnlyFilter(false);
    setSortBy('default');
    setIsFilterDropdownOpen(false);
  };

  const toggleBulkCheck = (id: string) => {
    setBulkCheckedIds(prev => (prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]));
  };

  const dismissBulkCoachMark = () => {
    setShowBulkCoachMark(false);
    try {
      localStorage.setItem('msmebooks_bulk_coach_seen_v1', '1');
    } catch {
      // ignore storage errors
    }
  };

  const handleQuickAddTop3Category = (catId: string) => {
    const pool = modules.filter(m => m.active && (catId === 'all' ? !isCoreModule(m) : m.categoryId === catId));
    const ranked = [...pool].sort((a, b) => {
      const score = (m: BusinessModule) =>
        (m.isPopular ? 4 : 0) +
        (m.badge === 'Best Seller' ? 3 : m.badge === 'Popular' ? 2 : 0) +
        (!isCoreModule(m) ? 1 : 0);
      return score(b) - score(a);
    });
    const top3 = ranked.slice(0, 3);
    if (top3.length === 0) return;
    selectMultipleModules(top3.map(m => m.id));
    const catLabel =
      catId === 'all'
        ? 'Popular Modules'
        : categories.find(c => c.id === catId)?.name || 'Category';
    setQuickAddFeedback(`Added top ${top3.length} from ${catLabel}`);
    setTimeout(() => setQuickAddFeedback(null), 2600);
  };

  const handleExportBulkQuote = async () => {
    if (bulkCheckedIds.length === 0) return;
    const bulkSelectedModules = modules.filter(m => bulkCheckedIds.includes(m.id));
    const calc = calculateCustomPackage(
      {
        users: packageBuilder.users,
        branches: packageBuilder.branches,
        warehouses: packageBuilder.warehouses,
        selectedModules: bulkSelectedModules,
        billingCycle,
      },
      basePricing,
      bulkTiers,
      selectedCurrency
    );
    const tier = getTierForCount(getPaidAddonCount(bulkSelectedModules), bulkTiers);
    const { generatePackageQuotePDF } = await import('../utils/pdfGenerator');
    const doc = generatePackageQuotePDF({
      businessType: packageBuilder.businessType,
      users: packageBuilder.users,
      branches: packageBuilder.branches,
      warehouses: packageBuilder.warehouses,
      currency: selectedCurrency,
      billingCycle,
      selectedModules: bulkSelectedModules,
      bulkTier: tier,
      baseCost: calc.baseCost,
      modulesCost: calc.modulesCost,
      usersCost: calc.usersCost,
      branchesCost: calc.branchesCost,
      warehousesCost: calc.warehousesCost,
      grossRegular: calc.grossRegular,
      bulkDiscountPercent: calc.bulkDiscountPercent,
      bulkDiscountAmount: convertFromNGN(calc.bulkDiscountAmountNGN, selectedCurrency),
      annualDiscountPercent: calc.annualDiscountPercent,
      annualDiscountAmount: convertFromNGN(calc.annualDiscountAmountNGN, selectedCurrency),
      totalDiscount: calc.totalDiscount,
      taxAmount: calc.taxAmount,
      finalTotal: calc.finalTotal,
    });
    doc.save(`MsmeBooks-Bulk-Quote-${bulkSelectedModules.length}-Modules.pdf`);
  };

  const handleCardPrimaryAction = (
    module: BusinessModule,
    e: React.MouseEvent<HTMLButtonElement>
  ) => {
    if (isQuickBuyMode) {
      quickBuyModule(module.id);
      return;
    }
    const isAlreadySelected = selectedModuleIds.includes(module.id);
    const isCore = isCoreModule(module);
    if (!isAlreadySelected && !isCore) {
      const subgraph = buildModuleDependencySubgraph(module, modules, selectedModuleIds);
      if (subgraph.missingPaidPrerequisiteIds.length > 0) {
        const missingMods = modules.filter(m => subgraph.missingPaidPrerequisiteIds.includes(m.id));
        if (missingMods.length > 0) {
          setDepCheckState({ pendingModule: module, missing: missingMods });
          return;
        }
      }
    }
    toggleModule(module.id, { x: e.clientX, y: e.clientY });
  };

  const handleCopyShareLink = async (module: BusinessModule) => {
    const shareUrl = `${window.location.origin}${window.location.pathname}#module=${encodeURIComponent(module.id)}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedShareModId(module.id);
      setTimeout(() => setCopiedShareModId(prev => (prev === module.id ? null : prev)), 1800);
    } catch {
      setCopiedShareModId(module.id);
      setTimeout(() => setCopiedShareModId(null), 1800);
    }
  };

  const compatibilityByModuleId = useMemo(
    () => computeCompatibilityScoreMap(selectedModuleIds, modules, packageBuilder.businessType),
    [selectedModuleIds, modules, packageBuilder.businessType]
  );

  // Filter modules based on category, search, industry, price range, tier, and popularity
  const filteredModules = useMemo(() => {
    let result = modules.filter((mod) => {
      if (!mod.active) return false;

      // Category filter
      if (activeCategory !== 'all' && mod.categoryId !== activeCategory) {
        return false;
      }

      // Spotlight quick-toggle filter
      if (!matchesSpotlightCategory(mod, spotlightFilter)) {
        return false;
      }

      // Tier filter (Core Bundled Free vs Paid Add-On)
      if (tierFilter !== 'all') {
        const isCore = isCoreModule(mod);
        if (tierFilter === 'core' && !isCore) return false;
        if (tierFilter === 'addon' && isCore) return false;
      }

      // Industry filter
      if (selectedIndustry !== 'all' && !matchesIndustryChip(mod, selectedIndustry)) {
        return false;
      }

      // Module Type filter (Financial, Operational, HR, E-Commerce, Compliance)
      if (selectedModuleType !== 'all' && !matchesModuleType(mod, selectedModuleType)) {
        return false;
      }

      // Price range filter (based on monthly price in NGN)
      if (selectedPriceRange !== 'all') {
        const isCore = isCoreModule(mod);
        if (isCore && (selectedPriceRange === '8k-12k' || selectedPriceRange === '12k-plus')) {
          return false;
        }
        const monthlyPrice = mod.regularPriceMonthly;
        if (selectedPriceRange === 'under-8k' && monthlyPrice >= 8000 && !isCore) return false;
        if (selectedPriceRange === '8k-12k' && (monthlyPrice < 8000 || monthlyPrice > 12000)) return false;
        if (selectedPriceRange === '12k-plus' && monthlyPrice < 12000) return false;
      }

      // Popularity & Update filter
      if (popularityFilter === 'popular' && !mod.isPopular && mod.badge !== 'Popular') {
        return false;
      }
      if (popularityFilter === 'enterprise' && mod.badge !== 'Enterprise') {
        return false;
      }
      if (popularityFilter === 'updated' && !mod.latestUpdate) {
        return false;
      }

      // Wishlist filter
      if (showWishlistOnly && !wishlistModuleIds.includes(mod.id)) {
        return false;
      }

      // Max monthly price slider filter
      if (maxMonthlyPriceNGN < 50000 && !isCoreModule(mod) && mod.regularPriceMonthly > maxMonthlyPriceNGN) {
        return false;
      }

      // Region filter (Payment Gateway, Banks & Mobile Money)
      if (selectedRegion !== 'all' && mod.region !== selectedRegion) {
        return false;
      }

      // Offline-Ready capability filter
      if (offlineOnlyFilter && !getModuleTechnicalRequirements(mod).offlineCapable) {
        return false;
      }

      // Search query (Predictive Fuzzy + Intent Expansion)
      if (searchQuery.trim() !== '') {
        const score = scoreModuleSearch(mod, searchQuery);
        if (score > 0) return true;
        const expanded = getIntentExpandedTerms(searchQuery);
        const queryTerms = [searchQuery.toLowerCase(), ...expanded];
        return queryTerms.some((q) => {
          const matchesName = mod.name.toLowerCase().includes(q);
          const matchesDesc = mod.shortDescription.toLowerCase().includes(q);
          const matchesCategory = mod.category.toLowerCase().includes(q);
          const matchesRegion = mod.region ? mod.region.toLowerCase().includes(q) : false;
          const matchesCountries = mod.supportedCountries
            ? mod.supportedCountries.some((c) => c.toLowerCase().includes(q))
            : false;
          const matchesCurrencies = mod.supportedCurrencies
            ? mod.supportedCurrencies.some((c) => c.toLowerCase().includes(q))
            : false;
          const matchesFeatures = mod.keyFeatures.some((f) => f.toLowerCase().includes(q));
          const matchesIndustry = mod.industry ? mod.industry.toLowerCase().includes(q) : false;
          return (
            matchesName ||
            matchesDesc ||
            matchesCategory ||
            matchesRegion ||
            matchesCountries ||
            matchesCurrencies ||
            matchesFeatures ||
            matchesIndustry
          );
        });
      }

      return true;
    });

    // Sorting
    if (sortBy === 'popular-first') {
      result = [...result].sort((a, b) => (b.isPopular ? 1 : 0) - (a.isPopular ? 1 : 0));
    } else if (sortBy === 'price-asc') {
      const getPrice = (m: BusinessModule) => {
        if (isCoreModule(m)) return 0;
        return billingCycle === 'annual' ? m.regularPriceAnnual : m.regularPriceMonthly;
      };
      result = [...result].sort((a, b) => getPrice(a) - getPrice(b));
    } else if (sortBy === 'price-desc') {
      const getPrice = (m: BusinessModule) => {
        if (isCoreModule(m)) return 0;
        return billingCycle === 'annual' ? m.regularPriceAnnual : m.regularPriceMonthly;
      };
      result = [...result].sort((a, b) => getPrice(b) - getPrice(a));
    } else if (sortBy === 'name-asc') {
      result = [...result].sort((a, b) => a.name.localeCompare(b.name));
    } else if (searchQuery.trim() !== '') {
      result = [...result].sort((a, b) => scoreModuleSearch(b, searchQuery) - scoreModuleSearch(a, searchQuery));
    }

    return result;
  }, [
    modules,
    activeCategory,
    spotlightFilter,
    tierFilter,
    selectedRegion,
    selectedIndustry,
    selectedModuleType,
    selectedPriceRange,
    maxMonthlyPriceNGN,
    showWishlistOnly,
    wishlistModuleIds,
    popularityFilter,
    offlineOnlyFilter,
    searchQuery,
    sortBy,
    billingCycle
  ]);

  const totalPages = Math.max(1, Math.ceil(filteredModules.length / MODULES_PER_PAGE));
  const safeCurrentPage = Math.min(currentPage, totalPages);
  const startIdx = (safeCurrentPage - 1) * MODULES_PER_PAGE;
  const endIdx = Math.min(
    filteredModules.length,
    startIdx + MODULES_PER_PAGE + loadedExtraCount
  );
  const displayedModules = useMemo(
    () => filteredModules.slice(startIdx, endIdx),
    [filteredModules, startIdx, endIdx]
  );
  const remainingCount = Math.max(0, filteredModules.length - endIdx);

  const searchMatchByModuleId = useMemo(() => {
    const map = new Map<string, ModuleSearchMatchInfo>();
    if (!searchQuery.trim()) return map;
    displayedModules.forEach((mod) => {
      const info = analyzeModuleSearchMatch(mod, searchQuery);
      if (info) map.set(mod.id, info);
    });
    return map;
  }, [displayedModules, searchQuery]);

  const pageNumbers = useMemo(() => {
    if (totalPages <= 7) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }
    const pages: Array<number | 'ellipsis-left' | 'ellipsis-right'> = [1];
    const left = Math.max(2, safeCurrentPage - 1);
    const right = Math.min(totalPages - 1, safeCurrentPage + 1);
    if (left > 2) pages.push('ellipsis-left');
    for (let p = left; p <= right; p++) {
      pages.push(p);
    }
    if (right < totalPages - 1) pages.push('ellipsis-right');
    pages.push(totalPages);
    return pages;
  }, [totalPages, safeCurrentPage]);

  const scrollToGridTop = () => {
    if (modulesGridTopRef.current) {
      const top = modulesGridTopRef.current.getBoundingClientRect().top + window.scrollY - 120;
      window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
    }
  };

  const handleGoToPage = (page: number) => {
    const clamped = Math.max(1, Math.min(totalPages, page));
    setCurrentPage(clamped);
    setLoadedExtraCount(0);
    scrollToGridTop();
  };

  const handleLoadMore = () => {
    setLoadedExtraCount((prev) => prev + MODULES_PER_PAGE);
  };

  const handleShowAll = () => {
    setCurrentPage(1);
    setLoadedExtraCount(Math.max(0, filteredModules.length - MODULES_PER_PAGE));
  };

  const handleCollapseToPage = () => {
    setCurrentPage(1);
    setLoadedExtraCount(0);
    scrollToGridTop();
  };

  const spotlightOptions: Array<{
    id: SpotlightCategory;
    label: string;
    subtitle: string;
    icon: React.ReactNode;
    activeClass: string;
    badgeActiveClass: string;
  }> = [
    {
      id: 'all',
      label: 'All Modules',
      subtitle: 'Full catalog',
      icon: <LayoutGrid className="w-4 h-4" />,
      activeClass: 'bg-blue-700 text-white border-blue-700 shadow-md shadow-blue-700/20',
      badgeActiveClass: 'bg-blue-900 text-blue-100'
    },
    {
      id: 'most-popular',
      label: 'Most Popular',
      subtitle: 'Top merchant picks',
      icon: <Flame className="w-4 h-4" />,
      activeClass: 'bg-amber-500 text-slate-950 border-amber-500 shadow-md shadow-amber-500/20',
      badgeActiveClass: 'bg-slate-950/15 text-slate-950'
    },
    {
      id: 'newly-released',
      label: 'Newly Released',
      subtitle: 'Latest releases',
      icon: <Rocket className="w-4 h-4" />,
      activeClass: 'bg-lime-400 text-slate-950 border-lime-500 shadow-md shadow-lime-400/25',
      badgeActiveClass: 'bg-slate-950/15 text-slate-950'
    },
    {
      id: 'best-for-scaling',
      label: 'Best for Scaling',
      subtitle: 'Multi-branch & enterprise',
      icon: <TrendingUp className="w-4 h-4" />,
      activeClass: 'bg-indigo-600 text-white border-indigo-600 shadow-md shadow-indigo-600/25',
      badgeActiveClass: 'bg-indigo-800 text-indigo-100'
    }
  ];

  return (
    <section id="marketplace" className="py-16 bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 relative transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Quick Spotlight Filter Bar Above Marketplace */}
        <div className="mb-8 p-2 sm:p-2.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-2.5">
          <div className="flex items-center gap-2 px-2 pt-1 lg:pt-0 shrink-0">
            <Sparkles className="w-4 h-4 text-blue-600 dark:text-lime-400" />
            <span className="text-xs font-extrabold uppercase tracking-wider text-slate-700 dark:text-slate-200">
              Quick Filter
            </span>
          </div>

          <div
            role="tablist"
            aria-label="Quick module spotlight categories"
            className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 flex-1 lg:justify-end"
          >
            {spotlightOptions.map((option) => {
              const isSelected = spotlightFilter === option.id;
              const count = spotlightCounts[option.id];
              return (
                <button
                  key={option.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() =>
                    setSpotlightFilter((prev) =>
                      prev === option.id && option.id !== 'all' ? 'all' : option.id
                    )
                  }
                  className={`flex items-center justify-between sm:justify-start gap-2 px-3.5 py-2 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                    isSelected
                      ? option.activeClass
                      : 'bg-slate-50 dark:bg-slate-850 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-800 hover:border-blue-300 dark:hover:border-blue-600 hover:bg-blue-50/50 dark:hover:bg-slate-800'
                  }`}
                >
                  <span className="flex items-center gap-2 min-w-0">
                    <span className="shrink-0">{option.icon}</span>
                    <span className="truncate">{option.label}</span>
                  </span>
                  <span
                    className={`text-[10px] font-extrabold px-1.5 py-0.5 rounded-full shrink-0 ${
                      isSelected
                        ? option.badgeActiveClass
                        : 'bg-slate-200/80 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-100 dark:bg-blue-950/80 text-blue-900 dark:text-blue-200 border border-blue-200 dark:border-blue-800 text-xs font-bold mb-3">
              <Sparkles className="w-3.5 h-3.5 text-lime-600 dark:text-lime-400" />
              <span>{t('marketplace.title')}</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              {t('marketplace.title')}
            </h2>
            <p className="mt-2 text-base text-slate-600 dark:text-slate-400 max-w-2xl">
              {t('marketplace.subtitle')}
            </p>
          </div>

          {/* Search Input Bar, Global Quick Buy Switch & Filter Dropdown Menu */}
          <div className="flex flex-col sm:flex-row sm:flex-wrap lg:flex-nowrap items-stretch sm:items-center gap-2.5 w-full md:w-auto">
            {/* Global Quick Buy Mode Switch */}
            <button
              type="button"
              role="switch"
              aria-checked={isQuickBuyMode}
              onClick={() => setIsQuickBuyMode((prev) => !prev)}
              title="Switch 'Add to Bundle' buttons to 1-click Quick Buy checkout across the marketplace"
              className={`group px-3.5 py-2 rounded-xl border text-xs font-extrabold transition-all flex items-center justify-between sm:justify-start gap-2.5 cursor-pointer shrink-0 shadow-2xs ${
                isQuickBuyMode
                  ? 'bg-emerald-600 hover:bg-emerald-500 text-white border-emerald-500 shadow-emerald-600/20'
                  : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-300 dark:border-slate-700 hover:border-blue-400 dark:hover:border-blue-500'
              }`}
            >
              <div className="flex items-center gap-2">
                {explainAppMode && (
                  <span className="w-4 h-4 rounded-full bg-amber-400 text-slate-950 text-[10px] font-black flex items-center justify-center shrink-0">
                    1
                  </span>
                )}
                <Zap
                  className={`w-4 h-4 shrink-0 ${
                    isQuickBuyMode ? 'text-lime-300 fill-lime-300' : 'text-blue-600 dark:text-lime-400'
                  }`}
                />
                <div className="text-left leading-tight">
                  <div className="flex items-center gap-1.5">
                    <span>Quick Buy</span>
                    <span
                      className={`text-[9px] uppercase tracking-wider px-1.5 py-0.5 rounded font-black ${
                        isQuickBuyMode
                          ? 'bg-emerald-800/80 text-lime-200'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      {isQuickBuyMode ? '1-Click ON' : 'OFF'}
                    </span>
                  </div>
                </div>
              </div>
              <span
                aria-hidden="true"
                className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors duration-200 ${
                  isQuickBuyMode ? 'bg-lime-400' : 'bg-slate-300 dark:bg-slate-700'
                }`}
              >
                <span
                  className={`inline-block h-3.5 w-3.5 transform rounded-full transition-transform duration-200 ${
                    isQuickBuyMode
                      ? 'translate-x-4.5 bg-slate-950'
                      : 'translate-x-1 bg-white dark:bg-slate-200'
                  }`}
                />
              </span>
            </button>

            {/* Search Input Bar with Recent Searches (last 5 persisted in localStorage) */}
            <div className="w-full sm:w-64 md:w-72 relative" ref={searchContainerRef}>
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 dark:text-slate-500 pointer-events-none" />
              <input
                ref={searchInputRef}
                type="text"
                placeholder={t('marketplace.searchPlaceholder')}
                value={searchQuery}
                onFocus={() => setIsSearchDropdownOpen(true)}
                onClick={() => setIsSearchDropdownOpen(true)}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    const trimmed = searchQuery.trim();
                    if (trimmed.length >= 2) {
                      saveRecentSearch(trimmed);
                    }
                    setIsSearchDropdownOpen(false);
                  }
                }}
                aria-expanded={isSearchDropdownOpen}
                aria-label="Search modules"
                className="w-full pl-10 pr-9 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-hidden focus:border-blue-600 dark:focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-950 transition-all shadow-2xs"
              />
              {searchQuery ? (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    searchInputRef.current?.focus();
                  }}
                  aria-label="Clear search query"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              ) : recentSearches.length > 0 ? (
                <button
                  type="button"
                  onClick={() => {
                    setIsSearchDropdownOpen((prev) => !prev);
                    searchInputRef.current?.focus();
                  }}
                  title="Show recent searches"
                  aria-label="Toggle recent searches"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-blue-600 dark:hover:text-lime-400 cursor-pointer"
                >
                  <Clock className="w-4 h-4" />
                </button>
              ) : null}

              {isSearchDropdownOpen && (
                <div className="absolute left-0 right-0 top-full mt-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl p-3 z-40">
                  <div className="flex items-center justify-between gap-2 pb-2 mb-2 border-b border-slate-100 dark:border-slate-800">
                    <span className="inline-flex items-center gap-1.5 text-[10.5px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      <Clock className="w-3.5 h-3.5 text-blue-600 dark:text-lime-400" />
                      <span>Recent Searches</span>
                    </span>
                    {recentSearches.length > 0 && (
                      <button
                        type="button"
                        onClick={clearAllRecentSearches}
                        className="inline-flex items-center gap-1 text-[10.5px] font-bold text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 cursor-pointer transition-colors"
                      >
                        <Trash2 className="w-3 h-3" />
                        <span>Clear</span>
                      </button>
                    )}
                  </div>

                  {recentSearches.length === 0 ? (
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 py-2 px-1">
                      Your last 5 module searches will be saved here automatically.
                    </p>
                  ) : (
                    <ul className="space-y-1" role="listbox" aria-label="Recent module searches">
                      {recentSearches
                        .filter((item) => {
                          const q = searchQuery.trim().toLowerCase();
                          return !q || item.toLowerCase().includes(q);
                        })
                        .map((term) => (
                          <li
                            key={term}
                            className="flex items-center justify-between gap-1 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800/80 transition-colors group"
                          >
                            <button
                              type="button"
                              onClick={() => {
                                setSearchQuery(term);
                                saveRecentSearch(term);
                                setIsSearchDropdownOpen(false);
                              }}
                              className="flex-1 text-left px-2.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-2 truncate cursor-pointer"
                            >
                              <Clock className="w-3.5 h-3.5 text-slate-400 group-hover:text-blue-600 dark:group-hover:text-lime-400 shrink-0" />
                              <span className="truncate">{term}</span>
                            </button>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                removeRecentSearch(term);
                              }}
                              aria-label={`Remove ${term} from recent searches`}
                              className="p-1.5 mr-1 rounded-lg text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 cursor-pointer"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </li>
                        ))}
                      {searchQuery.trim() !== '' &&
                        recentSearches.every(
                          (item) => !item.toLowerCase().includes(searchQuery.trim().toLowerCase())
                        ) && (
                          <li className="px-2 py-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                            Press <kbd className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 font-mono text-[10px]">Enter</kbd> to save &ldquo;{searchQuery.trim()}&rdquo;
                          </li>
                        )}
                    </ul>
                  )}
                </div>
              )}
            </div>

            {/* Filter Dropdown Menu Button & Popover */}
            <div className="relative" ref={filterDropdownRef}>
              <button
                onClick={() => setIsFilterDropdownOpen(!isFilterDropdownOpen)}
                className={`w-full sm:w-auto px-4 py-2.5 rounded-xl border text-xs font-bold transition-all flex items-center justify-between sm:justify-start gap-2 cursor-pointer shadow-2xs ${
                  activeFiltersCount > 0 || isFilterDropdownOpen
                    ? 'bg-blue-700 text-white border-blue-600 shadow-blue-700/20'
                    : 'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
                title="Open Filter Dropdown Menu"
              >
                <div className="flex items-center gap-1.5">
                  <Filter className="w-4 h-4 text-lime-400" />
                  <span>{t('marketplace.filterButton')}</span>
                  {activeFiltersCount > 0 && (
                    <span className="w-5 h-5 rounded-full bg-lime-400 text-slate-950 font-black text-[10px] flex items-center justify-center">
                      {activeFiltersCount}
                    </span>
                  )}
                </div>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-200 ${
                    isFilterDropdownOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {/* Dropdown Menu Popover */}
              {isFilterDropdownOpen && (
                <div className="absolute right-0 top-full mt-2 w-80 sm:w-96 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl p-5 z-40 transition-all animate-in fade-in zoom-in-95 duration-150">
                  {/* Header */}
                  <div className="flex items-center justify-between pb-3.5 border-b border-slate-100 dark:border-slate-800 mb-4">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-lg bg-blue-100 dark:bg-blue-950/80 text-blue-700 dark:text-lime-400 flex items-center justify-center">
                        <SlidersHorizontal className="w-3.5 h-3.5" />
                      </div>
                      <div>
                        <div className="text-xs font-extrabold text-slate-900 dark:text-white">
                          Filter & Refine Modules
                        </div>
                        <div className="text-[10px] text-slate-500 dark:text-slate-400">
                          By industry, price range & popularity
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      {activeFiltersCount > 0 && (
                        <button
                          onClick={resetAllFilters}
                          className="text-[11px] font-semibold text-rose-600 hover:text-rose-700 dark:text-rose-400 flex items-center gap-1 cursor-pointer"
                        >
                          <RotateCcw className="w-3 h-3" />
                          <span>Reset</span>
                        </button>
                      )}
                      <button
                        onClick={() => setIsFilterDropdownOpen(false)}
                        className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="space-y-4 max-h-[65vh] overflow-y-auto pr-1">
                    {/* 0. Module Tier & Pricing Model (Free vs Paid) */}
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                          <Gift className="w-3.5 h-3.5 text-lime-600 dark:text-lime-400" />
                          <span>Module Tier & Bundling</span>
                        </label>
                        {tierFilter !== 'all' && (
                          <button
                            onClick={() => setTierFilter('all')}
                            className="text-[10px] text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                          >
                            Clear
                          </button>
                        )}
                      </div>
                      <div className="grid grid-cols-3 gap-1.5 text-xs">
                        <button
                          type="button"
                          onClick={() => setTierFilter('all')}
                          className={`py-2 px-1 text-center rounded-xl border transition-all cursor-pointer ${
                            tierFilter === 'all'
                              ? 'bg-blue-50 dark:bg-blue-950/60 border-blue-600 text-blue-900 dark:text-blue-200 font-bold'
                              : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100'
                          }`}
                        >
                          <div className="font-semibold text-[11px]">All Modules</div>
                          <div className="text-[9px] text-slate-400">{activeModulesCount} Total</div>
                        </button>

                        <button
                          type="button"
                          onClick={() => setTierFilter('core')}
                          className={`py-2 px-1 text-center rounded-xl border transition-all cursor-pointer ${
                            tierFilter === 'core'
                              ? 'bg-lime-50 dark:bg-lime-950/60 border-lime-500 text-slate-950 dark:text-lime-300 font-bold shadow-2xs'
                              : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100'
                          }`}
                        >
                          <div className="font-bold text-[11px] text-lime-700 dark:text-lime-400">Bundled Free</div>
                          <div className="text-[9px] text-slate-400">Core ({coreModulesCount})</div>
                        </button>

                        <button
                          type="button"
                          onClick={() => setTierFilter('addon')}
                          className={`py-2 px-1 text-center rounded-xl border transition-all cursor-pointer ${
                            tierFilter === 'addon'
                              ? 'bg-blue-100 dark:bg-blue-950/60 border-blue-600 text-blue-900 dark:text-blue-200 font-bold shadow-2xs'
                              : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100'
                          }`}
                        >
                          <div className="font-bold text-[11px] text-blue-700 dark:text-blue-300">Paid Add-On</div>
                          <div className="text-[9px] text-slate-400">Modular ({addonModulesCount})</div>
                        </button>
                      </div>
                    </div>

                    {/* 1. Industry Sector Filter */}
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                          <Building2 className="w-3.5 h-3.5 text-blue-600 dark:text-lime-400" />
                          <span>Industry Sector</span>
                        </label>
                        {selectedIndustry !== 'all' && (
                          <button
                            onClick={() => setSelectedIndustry('all')}
                            className="text-[10px] text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                          >
                            Clear
                          </button>
                        )}
                      </div>
                      <select
                        value={selectedIndustry}
                        onChange={(e) => setSelectedIndustry(e.target.value)}
                        className="w-full text-xs py-2 px-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-hidden focus:border-blue-600 cursor-pointer"
                      >
                        <option value="all">All Industries ({activeModulesCount}+ Modules)</option>
                        <option value="core">Core & Cross-Industry (Retail, Invoicing, Ledger)</option>
                        <optgroup label="Specialized Industry Solutions">
                          {availableIndustries.map((ind) => (
                            <option key={ind} value={ind}>
                              {ind}
                            </option>
                          ))}
                        </optgroup>
                      </select>
                    </div>

                    {/* 2. Price Range Filter */}
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                          <Tag className="w-3.5 h-3.5 text-blue-600 dark:text-lime-400" />
                          <span>Price Range ({selectedCurrency.code}/mo)</span>
                        </label>
                        {selectedPriceRange !== 'all' && (
                          <button
                            onClick={() => setSelectedPriceRange('all')}
                            className="text-[10px] text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                          >
                            Clear
                          </button>
                        )}
                      </div>
                      <div className="grid grid-cols-2 gap-1.5 text-xs">
                        <button
                          type="button"
                          onClick={() => setSelectedPriceRange('all')}
                          className={`p-2 rounded-xl text-left border transition-all cursor-pointer ${
                            selectedPriceRange === 'all'
                              ? 'bg-blue-50 dark:bg-blue-950/60 border-blue-600 text-blue-900 dark:text-blue-200 font-bold'
                              : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100'
                          }`}
                        >
                          <div className="text-[10px] text-slate-400">Any Price</div>
                          <div className="font-semibold text-[11px]">All Ranges</div>
                        </button>

                        <button
                          type="button"
                          onClick={() => setSelectedPriceRange('under-8k')}
                          className={`p-2 rounded-xl text-left border transition-all cursor-pointer ${
                            selectedPriceRange === 'under-8k'
                              ? 'bg-blue-50 dark:bg-blue-950/60 border-blue-600 text-blue-900 dark:text-blue-200 font-bold'
                              : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100'
                          }`}
                        >
                          <div className="text-[10px] text-slate-400">Budget Tier</div>
                          <div className="font-semibold text-[11px]">&lt; {price8kFormatted}</div>
                        </button>

                        <button
                          type="button"
                          onClick={() => setSelectedPriceRange('8k-12k')}
                          className={`p-2 rounded-xl text-left border transition-all cursor-pointer ${
                            selectedPriceRange === '8k-12k'
                              ? 'bg-blue-50 dark:bg-blue-950/60 border-blue-600 text-blue-900 dark:text-blue-200 font-bold'
                              : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100'
                          }`}
                        >
                          <div className="text-[10px] text-slate-400">Growth Tier</div>
                          <div className="font-semibold text-[11px]">
                            {price8kFormatted} - {price12kFormatted}
                          </div>
                        </button>

                        <button
                          type="button"
                          onClick={() => setSelectedPriceRange('12k-plus')}
                          className={`p-2 rounded-xl text-left border transition-all cursor-pointer ${
                            selectedPriceRange === '12k-plus'
                              ? 'bg-blue-50 dark:bg-blue-950/60 border-blue-600 text-blue-900 dark:text-blue-200 font-bold'
                              : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100'
                          }`}
                        >
                          <div className="text-[10px] text-slate-400">Enterprise</div>
                          <div className="font-semibold text-[11px]">&gt; {price12kFormatted}</div>
                        </button>
                      </div>
                    </div>

                    {/* 3. Popularity & Badges Filter */}
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                          <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                          <span>Popularity & Tier Badges</span>
                        </label>
                        {popularityFilter !== 'all' && (
                          <button
                            onClick={() => setPopularityFilter('all')}
                            className="text-[10px] text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                          >
                            Clear
                          </button>
                        )}
                      </div>
                      <div className="grid grid-cols-2 gap-1.5 text-xs">
                        <button
                          type="button"
                          onClick={() => setPopularityFilter('all')}
                          className={`py-2 px-2 text-center rounded-xl border transition-all cursor-pointer ${
                            popularityFilter === 'all'
                              ? 'bg-blue-50 dark:bg-blue-950/60 border-blue-600 text-blue-900 dark:text-blue-200 font-bold'
                              : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100'
                          }`}
                        >
                          All
                        </button>

                        <button
                          type="button"
                          onClick={() => setPopularityFilter('updated')}
                          className={`py-2 px-2 text-center rounded-xl border transition-all flex items-center justify-center gap-1 cursor-pointer ${
                            popularityFilter === 'updated'
                              ? 'bg-emerald-100 dark:bg-emerald-950/60 border-emerald-500 text-emerald-900 dark:text-emerald-200 font-bold'
                              : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100'
                          }`}
                        >
                          <Sparkles className="w-3 h-3 text-emerald-600 dark:text-lime-400" />
                          <span>New Update</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setPopularityFilter('popular')}
                          className={`py-2 px-2 text-center rounded-xl border transition-all flex items-center justify-center gap-1 cursor-pointer ${
                            popularityFilter === 'popular'
                              ? 'bg-amber-100 dark:bg-amber-950/60 border-amber-500 text-amber-900 dark:text-amber-200 font-bold'
                              : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100'
                          }`}
                        >
                          <Sparkles className="w-3 h-3 text-amber-500" />
                          <span>Popular</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setPopularityFilter('enterprise')}
                          className={`py-2 px-2 text-center rounded-xl border transition-all flex items-center justify-center gap-1 cursor-pointer ${
                            popularityFilter === 'enterprise'
                              ? 'bg-purple-100 dark:bg-purple-950/60 border-purple-500 text-purple-900 dark:text-purple-200 font-bold'
                              : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100'
                          }`}
                        >
                          <Crown className="w-3 h-3 text-purple-500" />
                          <span>Enterprise</span>
                        </button>
                      </div>
                    </div>

                    {/* 4. Sort By */}
                    <div>
                      <label className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5 mb-1.5">
                        <ArrowUpDown className="w-3.5 h-3.5 text-blue-600 dark:text-lime-400" />
                        <span>Sort Order</span>
                      </label>
                      <select
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value as any)}
                        className="w-full text-xs py-2 px-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-hidden focus:border-blue-600 cursor-pointer"
                      >
                        <option value="default">Default Order</option>
                        <option value="popular-first">Most Popular First</option>
                        <option value="price-asc">Price: Low to High</option>
                        <option value="price-desc">Price: High to Low</option>
                        <option value="name-asc">Alphabetical (A - Z)</option>
                      </select>
                    </div>
                  </div>

                  {/* Popover Footer */}
                  <div className="pt-4 border-t border-slate-100 dark:border-slate-800 mt-4 flex items-center justify-between gap-3">
                    <span className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">
                      {filteredModules.length} {filteredModules.length === 1 ? 'module' : 'modules'} match
                    </span>
                    <button
                      onClick={() => setIsFilterDropdownOpen(false)}
                      className="px-4 py-2 rounded-xl bg-blue-700 hover:bg-blue-800 text-white font-bold text-xs transition-colors cursor-pointer shadow-xs"
                    >
                      Show {filteredModules.length} Results
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Favorites Sidebar Quick Access Pill */}
            <button
              type="button"
              onClick={() => setIsFavoritesSidebarOpen(true)}
              title="Open Starred Favorite Modules Sidebar"
              className="px-3.5 py-2.5 rounded-xl border border-amber-300 dark:border-amber-700/70 bg-amber-50 dark:bg-amber-950/50 hover:bg-amber-100 dark:hover:bg-amber-900/60 text-amber-900 dark:text-amber-300 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Star className={`w-3.5 h-3.5 ${favoriteModuleIds.length > 0 ? 'text-amber-500 fill-amber-400' : 'text-amber-500'}`} />
              <span>Favorites</span>
              <span className="px-1.5 py-0.2 rounded-full bg-amber-400 text-slate-950 text-[10px] font-black tabular-nums">
                {favoriteModuleIds.length}
              </span>
            </button>
          </div>
        </div>

        {/* Dynamic Search Header Filtering Chips: Industry & Module Type */}
        <div
          aria-label="Dynamic marketplace filters"
          className="mb-8 -mt-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 space-y-3 shadow-2xs"
        >
          {/* Industry Chips */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400 mr-1.5">
              <Building2 className="w-3.5 h-3.5 text-blue-600 dark:text-lime-400" />
              <span>Industry:</span>
            </span>
            {INDUSTRY_FILTER_CHIPS.map((chip) => {
              const isSelected = selectedIndustry === chip.id;
              const count = chipCounts.industryCounts[chip.id] ?? 0;
              return (
                <button
                  key={chip.id}
                  type="button"
                  onClick={() => setSelectedIndustry(chip.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-blue-700 text-white shadow-xs'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-blue-50 dark:hover:bg-slate-700'
                  }`}
                >
                  <span>{chip.label}</span>
                  <span
                    className={`text-[10px] font-mono tabular-nums px-1.5 py-0.2 rounded-full ${
                      isSelected
                        ? 'bg-blue-900 text-lime-300'
                        : 'bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Module Type Chips */}
          <div className="flex flex-wrap items-center gap-1.5 pt-2.5 border-t border-slate-100 dark:border-slate-800">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400 mr-1.5">
              <Layers className="w-3.5 h-3.5 text-emerald-600 dark:text-lime-400" />
              <span>Module Type:</span>
            </span>
            {MODULE_TYPE_CHIPS.map((chip) => {
              const isSelected = selectedModuleType === chip.id;
              const count = chipCounts.moduleTypeCounts[chip.id] ?? 0;
              return (
                <button
                  key={chip.id}
                  type="button"
                  onClick={() => setSelectedModuleType(chip.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-emerald-600 dark:bg-lime-400 text-white dark:text-slate-950 shadow-xs'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-emerald-50 dark:hover:bg-slate-700'
                  }`}
                >
                  <span>{chip.label}</span>
                  <span
                    className={`text-[10px] font-mono tabular-nums px-1.5 py-0.2 rounded-full ${
                      isSelected
                        ? 'bg-emerald-800 dark:bg-slate-950 text-lime-200 dark:text-lime-300'
                        : 'bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Interactive Module Explorer Mode Header & Categories Tab Navigation */}
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
            <span className="font-bold text-slate-800 dark:text-slate-200">
              Browse by Category
            </span>
            {isExplorerMode && (
              <>
                <span aria-hidden="true">·</span>
                <span className="hidden sm:inline text-slate-500 dark:text-slate-400">
                  Hover any category below to preview top modules & key features
                </span>
              </>
            )}
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={isExplorerMode}
            onClick={() => setIsExplorerMode((prev) => !prev)}
            className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              isExplorerMode
                ? 'bg-blue-50 dark:bg-blue-950/70 text-blue-800 dark:text-lime-300 border-blue-300 dark:border-blue-700'
                : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-blue-300'
            }`}
          >
            <Eye className="w-3.5 h-3.5 shrink-0" />
            <span>Interactive Module Explorer: {isExplorerMode ? 'ON' : 'OFF'}</span>
          </button>
        </div>

        <div ref={categoryBarRef} className="relative mb-4">
          <div className="flex items-center gap-2 overflow-x-auto pb-3 no-scrollbar">
            <button
              onClick={() => {
                clearExplorerTimers();
                setHoveredCategoryId(null);
                setActiveCategory('all');
                setSelectedRegion('all');
              }}
              onMouseEnter={(e) => openCategoryExplorerPreview('all', e.currentTarget)}
              onMouseLeave={scheduleCloseCategoryExplorer}
              onFocus={(e) => openCategoryExplorerPreview('all', e.currentTarget)}
              onBlur={scheduleCloseCategoryExplorer}
              className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer shrink-0 ${
                activeCategory === 'all'
                  ? 'bg-blue-700 text-white shadow-md shadow-blue-700/20'
                  : hoveredCategoryId === 'all' && isExplorerMode
                    ? 'bg-blue-50 dark:bg-slate-800 text-blue-800 dark:text-lime-300 border border-blue-400 dark:border-lime-400/70'
                    : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800'
              }`}
            >
              {t('marketplace.tierAll')} ({modules.filter(m => m.active).length})
            </button>

            {categories.map((cat) => {
              const count = modules.filter(m => m.categoryId === cat.id && m.active).length;
              const isActive = activeCategory === cat.id;
              const isHoveredPreview = hoveredCategoryId === cat.id && isExplorerMode;
              const translatedCat = getCategoryTranslation(cat.id);

              return (
                <div key={cat.id} className="inline-flex items-center gap-1 shrink-0">
                  <button
                    onClick={() => {
                      clearExplorerTimers();
                      setHoveredCategoryId(null);
                      setActiveCategory(cat.id);
                      if (cat.id !== PAYMENT_GATEWAYS_CATEGORY_ID) {
                        setSelectedRegion('all');
                      }
                    }}
                    onMouseEnter={(e) => openCategoryExplorerPreview(cat.id, e.currentTarget)}
                    onMouseLeave={scheduleCloseCategoryExplorer}
                    onFocus={(e) => openCategoryExplorerPreview(cat.id, e.currentTarget)}
                    onBlur={scheduleCloseCategoryExplorer}
                    className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all flex items-center gap-2 cursor-pointer ${
                      isActive
                        ? 'bg-blue-700 text-white shadow-md shadow-blue-700/20'
                        : isHoveredPreview
                          ? 'bg-blue-50 dark:bg-slate-800 text-blue-800 dark:text-lime-300 border border-blue-400 dark:border-lime-400/70'
                          : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800'
                    }`}
                  >
                    <ModuleIcon name={cat.iconName} className="w-3.5 h-3.5" />
                    <span>{translatedCat.name || cat.name}</span>
                    <span className={`text-[10px] tabular-nums px-1.5 py-0.2 rounded-full ${
                      isActive ? 'bg-blue-900 text-blue-100' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                    }`}>
                      {count}
                    </span>
                  </button>
                  {isActive && (
                    <button
                      type="button"
                      onClick={() => handleQuickAddTop3Category(cat.id)}
                      title={`Quick Add top 3 most popular modules in ${translatedCat.name || cat.name}`}
                      className="px-2.5 py-2 rounded-xl bg-lime-400 hover:bg-lime-300 text-slate-950 text-[11px] font-black shadow-sm flex items-center gap-1 transition-all active:scale-95 cursor-pointer whitespace-nowrap"
                    >
                      <Zap className="w-3.5 h-3.5" />
                      <span>+Top 3</span>
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          {isExplorerMode && hoveredCategoryId && (() => {
            const hoveredCat =
              hoveredCategoryId === 'all'
                ? null
                : categories.find((c) => c.id === hoveredCategoryId) || null;
            const translatedHoverCat = hoveredCat ? getCategoryTranslation(hoveredCat.id) : null;
            const catLabel = hoveredCat
              ? translatedHoverCat?.name || hoveredCat.name
              : t('marketplace.tierAll');
            const catDescription = hoveredCat
              ? translatedHoverCat?.description || hoveredCat.description
              : 'Top-rated core and modular capabilities across the MsmeBooks ecosystem.';
            const catModules =
              hoveredCategoryId === 'all'
                ? modules.filter((m) => m.active)
                : modules.filter((m) => m.active && m.categoryId === hoveredCategoryId);

            return (
              <CategoryExplorerPopover
                categoryId={hoveredCategoryId}
                category={hoveredCat}
                categoryLabel={catLabel}
                categoryDescription={catDescription}
                modules={catModules}
                selectedModuleIds={selectedModuleIds}
                isQuickBuyMode={isQuickBuyMode}
                billingCycle={billingCycle}
                selectedCurrency={selectedCurrency}
                anchorLeftPx={explorerAnchor.left}
                containerWidthPx={explorerAnchor.width}
                onMouseEnter={cancelCloseCategoryExplorer}
                onMouseLeave={scheduleCloseCategoryExplorer}
                onSelectCategory={(catId) => {
                  setActiveCategory(catId);
                  if (catId !== PAYMENT_GATEWAYS_CATEGORY_ID) {
                    setSelectedRegion('all');
                  }
                }}
                onQuickAddTop3={handleQuickAddTop3Category}
                onPrimaryModuleAction={handleCardPrimaryAction}
                onInspectModule={(mod) => setInspectingModule(mod)}
                onClose={() => {
                  clearExplorerTimers();
                  setHoveredCategoryId(null);
                }}
              />
            );
          })()}
        </div>

        {/* Category Action Bar: Quick Buy Toggle, Wishlist Filter, Price Slider & Tool Launchers */}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-4 py-3 shadow-2xs relative">
          {explainAppMode && (
            <div className="w-full mb-1 p-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/50 border border-amber-300 dark:border-amber-700/70 text-[11px] text-amber-950 dark:text-amber-200 flex items-start gap-2">
              <Lightbulb className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
              <div>
                <strong>Explain the App Active:</strong> Pin <strong>①</strong> Switch between Bundle Builder or 1-click Quick Buy Mode. Pin <strong>②</strong> Use Quick Add Top 3 in any category to populate popular modules instantly. Pin <strong>③</strong> Check 2+ module boxes to unlock the Bulk Actions Compare & Quote toolbar, or drag any card directly into the Package Builder below.
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2.5">
            {isQuickBuyMode && (
              <button
                type="button"
                onClick={() => setIsQuickBuyMode(false)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-emerald-300 dark:border-emerald-700 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 text-xs font-extrabold cursor-pointer hover:bg-emerald-100 dark:hover:bg-emerald-900/60 transition-colors"
                title="Click to return to Standard Bundle Mode"
              >
                <Zap className="w-3.5 h-3.5 text-emerald-600 dark:text-lime-400 fill-emerald-500/30" />
                <span>1-Click Quick Buy Active</span>
                <X className="w-3 h-3 opacity-70" />
              </button>
            )}

            {/* Saved Wishlist Toggle */}
            <button
              type="button"
              onClick={() => setShowWishlistOnly(prev => !prev)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                showWishlistOnly
                  ? 'bg-rose-600 text-white border-rose-500 shadow-xs'
                  : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-rose-400'
              }`}
            >
              <Heart className={`w-3.5 h-3.5 ${showWishlistOnly ? 'fill-white text-white' : 'text-rose-500'}`} />
              <span>Wishlist ({wishlistModuleIds.length})</span>
            </button>

            {/* Offline-Ready Filter Toggle */}
            <button
              type="button"
              onClick={() => setOfflineOnlyFilter(prev => !prev)}
              title="Show only modules that remain fully functional without an active internet connection"
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                offlineOnlyFilter
                  ? 'bg-amber-600 text-white border-amber-500 shadow-xs'
                  : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-amber-400'
              }`}
            >
              <WifiOff className={`w-3.5 h-3.5 ${offlineOnlyFilter ? 'text-white' : 'text-amber-600 dark:text-amber-400'}`} />
              <span>Offline-Ready ({offlineReadyCount})</span>
            </button>

            {/* Max Monthly Price Slider */}
            <div className="flex items-center gap-2 px-3 py-1 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
              <span className="text-[11px] font-bold text-slate-600 dark:text-slate-300 whitespace-nowrap">
                Max Price:{' '}
                <span className="text-blue-700 dark:text-lime-400 font-mono">
                  {maxMonthlyPriceNGN >= 50000 ? 'Any' : formatCurrency(convertPrice(maxMonthlyPriceNGN), selectedCurrency)}
                </span>
              </span>
              <input
                type="range"
                min={0}
                max={50000}
                step={2500}
                value={maxMonthlyPriceNGN}
                onChange={(e) => setMaxMonthlyPriceNGN(Number(e.target.value))}
                aria-label="Maximum monthly price filter"
                className="w-24 accent-blue-600 dark:accent-lime-400 cursor-pointer"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Compare All Displayed */}
            <button
              type="button"
              onClick={() => {
                const top8 = displayedModules.slice(0, 8).map(m => m.id);
                if (top8.length > 0) {
                  setComparingModuleIdsList(top8);
                  setIsCompareModalOpen(true);
                }
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-50 dark:bg-blue-950/60 hover:bg-blue-100 dark:hover:bg-blue-900/60 text-blue-800 dark:text-blue-200 border border-blue-200 dark:border-blue-800 text-xs font-bold transition-colors cursor-pointer"
            >
              <Scale className="w-3.5 h-3.5 text-blue-600 dark:text-lime-400" />
              <span>Compare All ({Math.min(8, displayedModules.length)})</span>
            </button>

            {/* Quick Start Wizard */}
            <button
              type="button"
              onClick={() => setIsQuickStartOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-bold transition-colors cursor-pointer"
            >
              <Rocket className="w-3.5 h-3.5 text-blue-600 dark:text-lime-400" />
              <span>Quick Start</span>
            </button>

            {/* Explain the App */}
            <button
              type="button"
              onClick={() => setExplainAppMode(prev => !prev)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold transition-colors cursor-pointer ${
                explainAppMode
                  ? 'bg-amber-400 text-slate-950 border-amber-500'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-amber-400'
              }`}
            >
              <Lightbulb className="w-3.5 h-3.5" />
              <span>Explain App</span>
            </button>

            {/* Tour */}
            <button
              type="button"
              onClick={() => setIsOnboardingTourActive(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold transition-colors cursor-pointer"
            >
              <Compass className="w-3.5 h-3.5 text-indigo-500 dark:text-lime-400" />
              <span>Tour</span>
            </button>

            {/* Sync Status */}
            <button
              type="button"
              onClick={() => setIsSyncDashboardOpen(true)}
              className="relative inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold transition-colors cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${syncHasAttention ? 'text-amber-500' : 'text-emerald-500'}`} />
              <span>Sync</span>
              {syncHasAttention && (
                <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
              )}
            </button>

            {/* Quick Add Top 3 Category FAB */}
            <button
              type="button"
              onClick={() => handleQuickAddTop3Category(activeCategory)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-lime-400 hover:bg-lime-300 text-slate-950 text-xs font-black shadow-sm transition-all active:scale-95 cursor-pointer"
              title="Instantly add top 3 popular modules from this view"
            >
              {explainAppMode && (
                <span className="w-4 h-4 rounded-full bg-slate-950 text-lime-400 text-[10px] font-black flex items-center justify-center">2</span>
              )}
              <Zap className="w-3.5 h-3.5" />
              <span>Quick Add Top 3</span>
            </button>
          </div>
        </div>

        {quickAddFeedback && (
          <div className="mb-4 inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-lime-100 dark:bg-lime-950/70 border border-lime-400 dark:border-lime-700 text-xs font-extrabold text-lime-950 dark:text-lime-300 animate-in fade-in slide-in-from-top-2 duration-200">
            <CheckCircle2 className="w-4 h-4 text-lime-600 dark:text-lime-400" />
            <span>{quickAddFeedback}</span>
          </div>
        )}

        {/* Regional Filter Bar for Payment Gateway, Banks & Mobile Money */}
        {(activeCategory === PAYMENT_GATEWAYS_CATEGORY_ID || selectedRegion !== 'all') && (
          <div className="mb-6 rounded-2xl bg-slate-50 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-800 dark:text-slate-200 mr-2">
                <Globe className="w-4 h-4 text-blue-600 dark:text-lime-400" />
                <span>Filter by Region:</span>
              </span>

              <button
                type="button"
                onClick={() => setSelectedRegion('all')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  selectedRegion === 'all'
                    ? 'bg-blue-700 text-white shadow-xs'
                    : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-blue-400'
                }`}
              >
                All Regions ({gatewayRegionCounts.all})
              </button>

              {PAYMENT_GATEWAY_REGIONS.map((region) => (
                <button
                  key={region}
                  type="button"
                  onClick={() => setSelectedRegion(region)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    selectedRegion === region
                      ? 'bg-blue-700 text-white shadow-xs'
                      : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-blue-400'
                  }`}
                >
                  {PAYMENT_GATEWAY_REGION_META[region].label} ({gatewayRegionCounts[region]})
                </button>
              ))}
            </div>

            <div className="text-xs font-semibold text-slate-700 dark:text-slate-300 whitespace-nowrap shrink-0">
              Uniform Price:{' '}
              <span className="font-mono font-extrabold text-blue-800 dark:text-lime-400">
                {formatCurrency(convertPrice(75000), selectedCurrency)}
              </span>{' '}
              <span className="text-slate-500 dark:text-slate-400 font-normal">
                (One-time integration cost{selectedCurrency.code !== 'USD' ? ' · $50 USD' : ''})
              </span>
            </div>
          </div>
        )}

        {/* SME vs Enterprise & Bulk Volume Control Bar for Africa & Global Tax Compliance */}
        {activeCategory === TAX_COMPLIANCE_CATEGORY_ID && (
          <div className="mb-6 rounded-2xl bg-slate-50 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-800 dark:text-slate-200 mr-1">
                <Scale className="w-4 h-4 text-blue-600 dark:text-lime-400" />
                <span>Business Tier:</span>
              </span>

              <div className="inline-flex items-center p-0.5 rounded-lg bg-slate-200/80 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                <button
                  type="button"
                  onClick={() => {
                    setTaxSegmentPreference('sme');
                    setTaxSegmentForAll('sme');
                  }}
                  className={`px-3 py-1.5 rounded-md text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    taxSegmentPreference === 'sme'
                      ? 'bg-blue-700 text-white shadow-xs'
                      : 'text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  SME Business (500 – 10K inv/mo)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTaxSegmentPreference('enterprise');
                    setTaxSegmentForAll('enterprise');
                  }}
                  className={`px-3 py-1.5 rounded-md text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    taxSegmentPreference === 'enterprise'
                      ? 'bg-blue-700 text-white shadow-xs'
                      : 'text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  Enterprise Bulk (25K – 500K+ inv/mo)
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="inline-flex items-center p-0.5 rounded-lg bg-slate-200/80 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                <button
                  type="button"
                  onClick={() => setBillingCycle('monthly')}
                  className={`px-2.5 py-1 rounded-md text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    billingCycle === 'monthly'
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  Monthly
                </button>
                <button
                  type="button"
                  onClick={() => setBillingCycle('annual')}
                  className={`px-2.5 py-1 rounded-md text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    billingCycle === 'annual'
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  Yearly (Save 20%)
                </button>
              </div>
              <span className="text-[11px] font-semibold text-lime-700 dark:text-lime-400">
                Tax Management (FIRS/VAT/WHT) Free · Bulk E-Invoicing Rates Active
              </span>
            </div>
          </div>
        )}

        {/* Filter Toolbar: Inline Quick Dropdown Selectors & Active Badges */}
        <div ref={modulesGridTopRef} className="space-y-3 mb-6">
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600 dark:text-slate-400">
            {/* Left: Quick Dropdown Filters */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-semibold text-slate-800 dark:text-slate-200 mr-1">
                {filteredModules.length === 0
                  ? 'Showing 0 modules:'
                  : `Showing ${startIdx + 1}–${endIdx} of ${filteredModules.length} ${
                      filteredModules.length === 1 ? 'module' : 'modules'
                    }:`}
              </span>

              {/* 0. Tier & Bundling Quick Select */}
              <div className="relative inline-flex items-center">
                <Gift className="w-3.5 h-3.5 text-lime-600 dark:text-lime-400 absolute left-2.5 pointer-events-none" />
                <select
                  value={tierFilter}
                  onChange={(e) => setTierFilter(e.target.value as any)}
                  className={`pl-8 pr-7 py-1.5 rounded-lg border text-xs font-medium cursor-pointer transition-colors appearance-none focus:outline-hidden ${
                    tierFilter !== 'all'
                      ? tierFilter === 'core'
                        ? 'bg-lime-50 dark:bg-lime-950/70 border-lime-500 text-lime-900 dark:text-lime-300 font-bold'
                        : 'bg-blue-50 dark:bg-blue-950/70 border-blue-500 text-blue-900 dark:text-blue-200 font-bold'
                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  <option value="all">All Tiers (Free & Paid)</option>
                  <option value="core">🟢 Bundled Free Core ({coreModulesCount})</option>
                  <option value="addon">🔵 Paid Extra Add-Ons ({addonModulesCount})</option>
                </select>
                <ChevronDown className="w-3 h-3 text-slate-400 absolute right-2.5 pointer-events-none" />
              </div>

              {/* 1. Industry Quick Select */}
              <div className="relative inline-flex items-center">
                <Building2 className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 absolute left-2.5 pointer-events-none" />
                <select
                  value={selectedIndustry}
                  onChange={(e) => setSelectedIndustry(e.target.value)}
                  className={`pl-8 pr-7 py-1.5 rounded-lg border text-xs font-medium cursor-pointer transition-colors appearance-none focus:outline-hidden ${
                    selectedIndustry !== 'all'
                      ? 'bg-blue-50 dark:bg-blue-950/70 border-blue-500 text-blue-900 dark:text-blue-200 font-bold'
                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  <option value="all">All Industries</option>
                  <option value="core">Core & Cross-Industry</option>
                  <optgroup label="Verticals">
                    {availableIndustries.map((ind) => (
                      <option key={ind} value={ind}>
                        {ind}
                      </option>
                    ))}
                  </optgroup>
                </select>
                <ChevronDown className="w-3 h-3 text-slate-400 absolute right-2.5 pointer-events-none" />
              </div>

              {/* 2. Price Range Quick Select */}
              <div className="relative inline-flex items-center">
                <Tag className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 absolute left-2.5 pointer-events-none" />
                <select
                  value={selectedPriceRange}
                  onChange={(e) => setSelectedPriceRange(e.target.value)}
                  className={`pl-8 pr-7 py-1.5 rounded-lg border text-xs font-medium cursor-pointer transition-colors appearance-none focus:outline-hidden ${
                    selectedPriceRange !== 'all'
                      ? 'bg-blue-50 dark:bg-blue-950/70 border-blue-500 text-blue-900 dark:text-blue-200 font-bold'
                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  <option value="all">All Prices</option>
                  <option value="under-8k">&lt; {price8kFormatted} / mo</option>
                  <option value="8k-12k">{price8kFormatted} - {price12kFormatted} / mo</option>
                  <option value="12k-plus">&gt; {price12kFormatted} / mo</option>
                </select>
                <ChevronDown className="w-3 h-3 text-slate-400 absolute right-2.5 pointer-events-none" />
              </div>

              {/* 3. Popularity & View Quick Select */}
              <div className="relative inline-flex items-center">
                <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500 absolute left-2.5 pointer-events-none" />
                <select
                  value={popularityFilter}
                  onChange={(e) => setPopularityFilter(e.target.value as any)}
                  className={`pl-8 pr-7 py-1.5 rounded-lg border text-xs font-medium cursor-pointer transition-colors appearance-none focus:outline-hidden ${
                    popularityFilter !== 'all'
                      ? 'bg-amber-50 dark:bg-amber-950/70 border-amber-500 text-amber-900 dark:text-amber-200 font-bold'
                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  <option value="all">All Modules</option>
                  <option value="updated">🔄 New Update Available</option>
                  <option value="popular">⭐ Most Popular Only</option>
                  <option value="enterprise">👑 Enterprise Solutions</option>
                </select>
                <ChevronDown className="w-3 h-3 text-slate-400 absolute right-2.5 pointer-events-none" />
              </div>

              {/* Sort Order Quick Select */}
              <div className="relative inline-flex items-center">
                <ArrowUpDown className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 absolute left-2.5 pointer-events-none" />
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  className={`pl-8 pr-7 py-1.5 rounded-lg border text-xs font-medium cursor-pointer transition-colors appearance-none focus:outline-hidden ${
                    sortBy !== 'default'
                      ? 'bg-blue-50 dark:bg-blue-950/70 border-blue-500 text-blue-900 dark:text-blue-200 font-bold'
                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  <option value="default">Default Order</option>
                  <option value="popular-first">Most Popular First</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="name-asc">Name: A to Z</option>
                </select>
                <ChevronDown className="w-3 h-3 text-slate-400 absolute right-2.5 pointer-events-none" />
              </div>
            </div>

            {/* Right: Currency & Bulk Discount badges */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-slate-500 dark:text-slate-400">Currency:</span>
              <span className="px-2 py-0.5 rounded-full bg-blue-50 dark:bg-blue-950/60 text-blue-800 dark:text-blue-300 font-bold text-[11px] border border-blue-200 dark:border-blue-800 flex items-center gap-1">
                <span>{selectedCurrency.flagEmoji}</span>
                <span>{selectedCurrency.code} ({selectedCurrency.symbol})</span>
              </span>
              <span className="text-slate-400 hidden sm:inline">•</span>
              <span className="text-slate-500 dark:text-slate-400">Bulk Discount:</span>
              <span className="px-2 py-0.5 rounded-full bg-lime-100 dark:bg-lime-950/60 text-lime-800 dark:text-lime-300 font-extrabold text-[11px] border border-lime-300 dark:border-lime-700">
                {discountPercent}% OFF
              </span>

              {comparingModuleIds.length > 0 && (
                <>
                  <span className="text-slate-400 hidden sm:inline">•</span>
                  <button
                    onClick={() => setIsCompareModalOpen(true)}
                    className="px-2.5 py-0.5 rounded-full bg-blue-600 hover:bg-blue-700 text-white font-bold text-[11px] flex items-center gap-1.5 shadow-2xs transition-all cursor-pointer transform hover:scale-105"
                  >
                    <Scale className="w-3 h-3 text-lime-300" />
                    <span>Compare ({comparingModuleIds.length}/8)</span>
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Active Filter Chips Bar (Visible when any filter is active) */}
          {(activeFiltersCount > 0 || searchQuery.trim() !== '') && (
            <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-200/70 dark:border-slate-800">
              <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mr-1 flex items-center gap-1">
                <Filter className="w-3 h-3 text-blue-600 dark:text-lime-400" />
                <span>Active Filters:</span>
              </span>

              {spotlightFilter !== 'all' && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-indigo-100 dark:bg-indigo-950/80 text-indigo-900 dark:text-indigo-200 text-[11px] font-bold border border-indigo-200 dark:border-indigo-800">
                  {spotlightFilter === 'most-popular'
                    ? '🔥 Most Popular'
                    : spotlightFilter === 'newly-released'
                    ? '🚀 Newly Released'
                    : '📈 Best for Scaling'}
                  <button
                    onClick={() => setSpotlightFilter('all')}
                    className="hover:text-rose-500 ml-0.5 cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              )}

              {searchQuery.trim() !== '' && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-[11px] font-medium border border-slate-200 dark:border-slate-700">
                  Search: "{searchQuery}"
                  <button
                    onClick={() => setSearchQuery('')}
                    className="hover:text-rose-500 ml-0.5 cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              )}

              {tierFilter !== 'all' && (
                <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                  tierFilter === 'core'
                    ? 'bg-lime-100 dark:bg-lime-950/80 text-lime-900 dark:text-lime-300 border-lime-300 dark:border-lime-700'
                    : 'bg-blue-100 dark:bg-blue-950/80 text-blue-900 dark:text-blue-200 border-blue-200 dark:border-blue-800'
                }`}>
                  {tierFilter === 'core' ? '🟢 Bundled Free Core (₦0)' : '🔵 Paid Extra Add-Ons'}
                  <button
                    onClick={() => setTierFilter('all')}
                    className="hover:text-rose-500 ml-0.5 cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              )}

              {selectedRegion !== 'all' && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/80 text-emerald-900 dark:text-emerald-200 text-[11px] font-semibold border border-emerald-200 dark:border-emerald-800">
                  Region: {selectedRegion}
                  <button
                    onClick={() => setSelectedRegion('all')}
                    className="hover:text-rose-500 ml-0.5 cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              )}

              {selectedIndustry !== 'all' && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-blue-100 dark:bg-blue-950/80 text-blue-900 dark:text-blue-200 text-[11px] font-semibold border border-blue-200 dark:border-blue-800">
                  Industry: {selectedIndustry === 'core' ? 'Core Business' : selectedIndustry}
                  <button
                    onClick={() => setSelectedIndustry('all')}
                    className="hover:text-rose-500 ml-0.5 cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              )}

              {selectedModuleType !== 'all' && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/80 text-emerald-900 dark:text-emerald-200 text-[11px] font-semibold border border-emerald-200 dark:border-emerald-800">
                  Type: {MODULE_TYPE_CHIPS.find((c) => c.id === selectedModuleType)?.label || selectedModuleType}
                  <button
                    onClick={() => setSelectedModuleType('all')}
                    className="hover:text-rose-500 ml-0.5 cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              )}

              {selectedPriceRange !== 'all' && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-blue-100 dark:bg-blue-950/80 text-blue-900 dark:text-blue-200 text-[11px] font-semibold border border-blue-200 dark:border-blue-800">
                  Price:{' '}
                  {selectedPriceRange === 'under-8k'
                    ? `< ${price8kFormatted}`
                    : selectedPriceRange === '8k-12k'
                    ? `${price8kFormatted} - ${price12kFormatted}`
                    : `> ${price12kFormatted}`}
                  <button
                    onClick={() => setSelectedPriceRange('all')}
                    className="hover:text-rose-500 ml-0.5 cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              )}

              {popularityFilter !== 'all' && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950/80 text-amber-900 dark:text-amber-200 text-[11px] font-semibold border border-amber-300 dark:border-amber-700">
                  {popularityFilter === 'updated'
                    ? '🔄 New Updates Only'
                    : popularityFilter === 'popular'
                    ? '⭐ Most Popular Only'
                    : '👑 Enterprise Grade'}
                  <button
                    onClick={() => setPopularityFilter('all')}
                    className="hover:text-rose-500 ml-0.5 cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              )}

              {offlineOnlyFilter && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950/80 text-amber-900 dark:text-amber-200 text-[11px] font-semibold border border-amber-300 dark:border-amber-700">
                  Offline-Ready Only
                  <button
                    onClick={() => setOfflineOnlyFilter(false)}
                    className="hover:text-rose-500 ml-0.5 cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              )}

              {sortBy !== 'default' && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-[11px] font-medium border border-slate-200 dark:border-slate-700">
                  Sorted: {sortBy}
                  <button
                    onClick={() => setSortBy('default')}
                    className="hover:text-rose-500 ml-0.5 cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              )}

              <button
                onClick={resetAllFilters}
                className="text-[11px] font-bold text-rose-600 hover:text-rose-700 dark:text-rose-400 hover:underline ml-1 cursor-pointer flex items-center gap-0.5"
              >
                <RotateCcw className="w-2.5 h-2.5" />
                <span>Clear all</span>
              </button>
            </div>
          )}
        </div>

        {/* Active Loyalty Reward Discount Banner */}
        {activeLoyaltyVoucher && (
          <div className="mb-5 px-4 py-3 rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-300 dark:border-emerald-700 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 text-xs text-emerald-950 dark:text-emerald-100">
              <div className="w-8 h-8 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
                <Award className="w-4 h-4" />
              </div>
              <div>
                <div className="font-extrabold flex items-center gap-2">
                  <span>Loyalty Discount Active: -{activeLoyaltyVoucher.discountPercentage}% Off Paid Add-Ons</span>
                  <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-white dark:bg-slate-900 border border-emerald-300 dark:border-emerald-700 text-emerald-800 dark:text-emerald-300">
                    {activeLoyaltyVoucher.code}
                  </span>
                </div>
                <p className="text-[11px] text-emerald-800 dark:text-emerald-300">
                  Prices below reflect your redeemed loyalty reward (up to 60% max combined discount with bulk tiers).
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {selectedModuleIds.length > 0 && (
                <button
                  type="button"
                  onClick={() => setIsCheckoutOpen(true)}
                  className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold cursor-pointer transition-colors"
                >
                  Apply at Checkout →
                </button>
              )}
              <button
                type="button"
                onClick={cancelActiveLoyaltyVoucher}
                className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-emerald-200 dark:border-emerald-800 text-rose-700 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-xs font-bold cursor-pointer transition-colors"
              >
                Refund {activeLoyaltyVoucher.pointsSpent} pts
              </button>
            </div>
          </div>
        )}

        {/* Search Match Highlight Legend */}
        {searchQuery.trim() !== '' && filteredModules.length > 0 && (
          <div className="mb-5 px-4 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2 text-slate-700 dark:text-slate-200">
              <Search className="w-3.5 h-3.5 text-blue-600 dark:text-lime-400 shrink-0" />
              <span>
                Highlighting{' '}
                <strong className="font-mono tabular-nums text-slate-900 dark:text-white">
                  {filteredModules.length}
                </strong>{' '}
                {filteredModules.length === 1 ? 'match' : 'matches'} for{' '}
                <strong className="text-slate-900 dark:text-white">&ldquo;{searchQuery.trim()}&rdquo;</strong>
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-600 dark:text-slate-300">
              <span className="inline-flex items-center gap-1.5">
                <mark className="bg-lime-300/85 dark:bg-lime-400/30 text-slate-950 dark:text-lime-200 rounded-xs px-1 font-semibold">
                  Exact term
                </mark>
                <span>Direct field match</span>
              </span>
              <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">·</span>
              <span className="inline-flex items-center gap-1.5">
                <mark className="bg-blue-100/90 dark:bg-blue-900/70 text-blue-900 dark:text-blue-200 rounded-xs px-1 underline decoration-blue-400/80 decoration-dotted underline-offset-2">
                  Related
                </mark>
                <span>Workflow intent match</span>
              </span>
            </div>
          </div>
        )}

        {/* Modules Grid */}
        {filteredModules.length === 0 ? (
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-12 text-center border border-slate-200 dark:border-slate-800 shadow-xs">
            <div className="w-12 h-12 rounded-full bg-blue-50 dark:bg-blue-950/70 text-blue-700 dark:text-lime-400 mx-auto flex items-center justify-center mb-3">
              <Search className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">No modules match your current filters</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-sm mx-auto">
              Try adjusting your industry, price range, or category filters to see more available add-ons.
            </p>
            <button
              onClick={resetAllFilters}
              className="mt-4 px-4 py-2 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold transition-colors cursor-pointer"
            >
              Reset All Filters
            </button>
          </div>
        ) : (
          <>
          {(() => {
            const renderModuleCard = (module: BusinessModule) => {
              const isSelected = selectedModuleIds.includes(module.id);
              const isCompared = comparingModuleIds.includes(module.id);
              const isBulkChecked = bulkCheckedIds.includes(module.id);
              const isWishlisted = wishlistModuleIds.includes(module.id);
              const isFavorited = favoriteModuleIds.includes(module.id);
              const isCore = isCoreModule(module);
              const isOneTime = Boolean(module.isOneTime);
              const hasGatewayLogo = isCustomLogoIcon(module.iconName);

              const rawPriceNGN = isOneTime
                ? module.regularPriceMonthly
                : billingCycle === 'annual'
                  ? module.regularPriceAnnual
                  : module.regularPriceMonthly;
              const convertedRegularPrice = convertPrice(rawPriceNGN);

              // Effective discount price (bulk tier + active loyalty reward, capped at 60%; free core and one-time integration fees excluded)
              const effectiveDiscount = isOneTime || isCore ? 0 : Math.min(discountPercent + loyaltyDiscountPercent, 60);
              const discountedPrice = convertedRegularPrice * (1 - effectiveDiscount / 100);
              const savingsAmount = convertedRegularPrice - discountedPrice;
              const primaryBenefit = getPrimaryModuleBenefit(module);
              const tooltipId = `module-benefit-tooltip-${module.id}`;
              const activeTaxPlan = resolveSelectedTaxPlan(module, selectedTaxPlanByModule);
              const activeTaxSegment = activeTaxPlan?.segment || 'sme';
              const segmentPlans = module.taxCompliancePlans
                ? module.taxCompliancePlans.filter((p) => p.segment === activeTaxSegment)
                : [];
              const compat = compatibilityByModuleId.get(module.id);
              const searchMatch = searchMatchByModuleId.get(module.id);
              const techSpecs = getModuleTechnicalRequirements(module);

              // Prioritize matching key features in visible 3 bullets while searching
              const visibleFeatures = (() => {
                if (!searchMatch || searchMatch.matchingFeatureIndices.length === 0) {
                  return module.keyFeatures.slice(0, 3);
                }
                const matching = searchMatch.matchingFeatureIndices
                  .map((idx) => module.keyFeatures[idx])
                  .filter(Boolean);
                const remaining = module.keyFeatures.filter(
                  (_, idx) => !searchMatch.matchingFeatureIndices.includes(idx)
                );
                return [...matching, ...remaining].slice(0, 3);
              })();

              return (
                <div
                  key={module.id}
                  tabIndex={0}
                  draggable
                  onDragStart={(e) => {
                    e.dataTransfer.setData('application/x-msmebooks-module', module.id);
                    e.dataTransfer.setData('text/plain', module.id);
                    e.dataTransfer.effectAllowed = 'copyMove';
                  }}
                  aria-describedby={tooltipId}
                  className={`group relative rounded-2xl p-6 transition-all duration-200 flex flex-col justify-between border hover:z-30 focus-within:z-30 focus-visible:outline-none ${
                    isSelected
                      ? 'bg-blue-50/50 dark:bg-blue-950/40 border-blue-600 dark:border-blue-500 ring-2 ring-blue-600/30 dark:ring-blue-500/30 shadow-lg'
                      : isBulkChecked
                      ? 'bg-indigo-50/40 dark:bg-indigo-950/30 border-indigo-500 dark:border-indigo-400 ring-2 ring-indigo-500/30 shadow-md'
                      : isCompared
                      ? 'bg-blue-50/20 dark:bg-slate-900 border-blue-400 dark:border-blue-600 ring-1 ring-blue-400/40 shadow-md'
                      : `bg-white dark:bg-slate-900 border-slate-200/90 dark:border-slate-800 hover:border-blue-300 dark:hover:border-blue-500 hover:shadow-md focus-visible:ring-2 focus-visible:ring-blue-500/50 ${
                          module.isPopular ? 'dark:shadow-[0_0_24px_-4px_rgba(16,185,129,0.28)] dark:border-emerald-500/40' : ''
                        }`
                  }`}
                >
                  {/* Hover-activated Primary Benefit Tooltip */}
                  <div
                    id={tooltipId}
                    role="tooltip"
                    className="pointer-events-none absolute bottom-[calc(100%+12px)] left-1/2 -translate-x-1/2 w-[calc(100%-8px)] max-w-sm z-40 opacity-0 translate-y-1.5 scale-[0.98] group-hover:opacity-100 group-hover:translate-y-0 group-hover:scale-100 group-focus-within:opacity-100 group-focus-within:translate-y-0 group-focus-within:scale-100 transition-all duration-150 ease-out"
                  >
                    <div className="relative rounded-xl bg-slate-900/95 dark:bg-slate-800/95 backdrop-blur-md text-white px-4 py-3 shadow-2xl border border-slate-700/80 dark:border-blue-500/40">
                      <div className="flex items-center gap-1.5 mb-1">
                        <Sparkles className="w-3.5 h-3.5 text-lime-400 shrink-0" />
                        <span className="text-[10px] font-extrabold uppercase tracking-wider text-lime-300">
                          Primary Benefit
                        </span>
                      </div>
                      <p className="text-xs leading-relaxed text-slate-100 font-medium">
                        {primaryBenefit}
                      </p>
                      <div
                        aria-hidden="true"
                        className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-3 h-3 rotate-45 bg-slate-900/95 dark:bg-slate-800/95 border-r border-b border-slate-700/80 dark:border-blue-500/40"
                      />
                    </div>
                  </div>

                  {/* Top Utility Strip: Bulk Checkbox, Status Label, Wishlist, QR Docs, Share */}
                  <div className="flex items-center justify-between gap-2 mb-3 pb-2.5 border-b border-slate-100 dark:border-slate-800/80">
                    <label className="inline-flex items-center gap-1.5 text-[11px] font-bold text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-lime-400 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={isBulkChecked}
                        onChange={() => toggleBulkCheck(module.id)}
                        aria-label={`Select ${module.name} for bulk actions`}
                        className="w-3.5 h-3.5 rounded-xs accent-indigo-600 cursor-pointer"
                      />
                      <span>Select</span>
                      {module.statusLabel && (
                        <span className="px-1.5 py-0.2 rounded bg-indigo-50 dark:bg-indigo-950/70 text-indigo-700 dark:text-indigo-300 text-[9.5px] font-extrabold border border-indigo-200 dark:border-indigo-800">
                          {module.statusLabel}
                        </span>
                      )}
                      {module.active && (
                        <span
                          title="Active module ready for provisioning"
                          className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block"
                        />
                      )}
                    </label>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => toggleFavoriteModule(module.id)}
                        aria-label={isFavorited ? `Unstar ${module.name} from favorites` : `Star ${module.name} as favorite`}
                        title={isFavorited ? 'Starred in Favorite Modules Sidebar' : 'Star as Favorite Module'}
                        className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                          isFavorited
                            ? 'bg-amber-50 dark:bg-amber-950/60 text-amber-500'
                            : 'text-slate-400 hover:text-amber-500 hover:bg-slate-100 dark:hover:bg-slate-800'
                        }`}
                      >
                        <Star className={`w-3.5 h-3.5 ${isFavorited ? 'fill-amber-400 text-amber-500' : ''}`} />
                      </button>

                      <button
                        type="button"
                        onClick={() => toggleWishlistModule(module.id)}
                        aria-label={isWishlisted ? `Remove ${module.name} from wishlist` : `Save ${module.name} to wishlist`}
                        title={isWishlisted ? 'Saved in Wishlist' : 'Save to Wishlist'}
                        className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                          isWishlisted
                            ? 'bg-rose-50 dark:bg-rose-950/60 text-rose-500'
                            : 'text-slate-400 hover:text-rose-500 hover:bg-slate-100 dark:hover:bg-slate-800'
                        }`}
                      >
                        <Heart className={`w-3.5 h-3.5 ${isWishlisted ? 'fill-rose-500' : ''}`} />
                      </button>

                      <button
                        type="button"
                        onClick={() => setQrDocModule(module)}
                        aria-label={`Open QR documentation for ${module.name}`}
                        title="Mobile QR Docs & API Reference"
                        className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 dark:hover:text-lime-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                      >
                        <QrCode className="w-3.5 h-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleCopyShareLink(module)}
                        aria-label={`Copy share link for ${module.name}`}
                        title="Copy Share Link"
                        className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 dark:hover:text-lime-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                      >
                        {copiedShareModId === module.id ? (
                          <Check className="w-3.5 h-3.5 text-emerald-500" />
                        ) : (
                          <Share2 className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Top Badges & Category / Region */}
                  <div>
                    <div className="flex items-start justify-between gap-3 mb-4">
                      {/* Icon / Payment Gateway Logo */}
                      {hasGatewayLogo ? (
                        <div className={`w-12 h-12 rounded-xl overflow-hidden flex items-center justify-center shrink-0 transition-transform duration-150 group-hover:scale-105 ${
                          isSelected ? 'ring-2 ring-blue-600 ring-offset-2 dark:ring-offset-slate-900' : ''
                        }`}>
                          <ModuleIcon name={module.iconName} className="w-12 h-12" />
                        </div>
                      ) : (
                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center transition-colors ${
                          isSelected
                            ? 'bg-blue-700 text-white shadow-md shadow-blue-700/20'
                            : 'bg-blue-50 dark:bg-blue-950/80 text-blue-700 dark:text-blue-300 group-hover:bg-blue-100 dark:group-hover:bg-blue-900/60'
                        }`}>
                          <ModuleIcon name={module.iconName} className="w-6 h-6" />
                        </div>
                      )}

                      {/* Right Tag / Metadata */}
                      <div className="flex flex-col items-end gap-1.5 text-right">
                        <ModuleTierBadge isCore={isCore} size="xs" variant="pill" />
                        <div className="flex flex-wrap items-center justify-end gap-1">
                          {module.region && (
                            <span className="text-[11px] font-semibold text-blue-700 dark:text-lime-400">
                              <HighlightedText
                                text={module.region}
                                directTerms={searchMatch?.directHighlightTerms}
                                secondaryTerms={searchMatch?.intentHighlightTerms}
                              />
                            </span>
                          )}
                          {module.region && (
                            <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">·</span>
                          )}
                          <span className="text-[10px] text-slate-400 dark:text-slate-400 font-semibold uppercase tracking-wider">
                            <HighlightedText
                              text={module.category}
                              directTerms={searchMatch?.directHighlightTerms}
                              secondaryTerms={searchMatch?.intentHighlightTerms}
                            />
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Module Title & 'New Update' Badge */}
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <h3 className="text-lg font-bold text-slate-900 dark:text-white tracking-tight group-hover:text-blue-700 dark:group-hover:text-lime-400 transition-colors">
                        <HighlightedText
                          text={module.name}
                          directTerms={searchMatch?.directHighlightTerms}
                          secondaryTerms={searchMatch?.intentHighlightTerms}
                        />
                      </h3>
                      {module.latestUpdate && (
                        <button
                          type="button"
                          onClick={() => setInspectingModule(module)}
                          title={`${module.latestUpdate.updateType === 'security' ? 'Security Update' : 'Feature Update'} (${module.latestUpdate.releasedAt}): ${module.latestUpdate.title}`}
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-extrabold border transition-colors whitespace-nowrap shrink-0 mt-0.5 cursor-pointer ${
                            module.latestUpdate.updateType === 'security'
                              ? 'bg-amber-50 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300 border-amber-300 dark:border-amber-700 hover:bg-amber-100 dark:hover:bg-amber-900/70'
                              : 'bg-emerald-50 dark:bg-emerald-950/70 text-emerald-800 dark:text-lime-300 border-emerald-300 dark:border-emerald-700 hover:bg-emerald-100 dark:hover:bg-emerald-900/70'
                          }`}
                        >
                          {module.latestUpdate.updateType === 'security' ? (
                            <ShieldAlert className="w-3 h-3 shrink-0" />
                          ) : (
                            <Sparkles className="w-3 h-3 shrink-0" />
                          )}
                          <span>New Update</span>
                        </button>
                      )}
                    </div>

                    {/* Search Match Reason Banner */}
                    {searchMatch && (
                      <div className="mb-3 px-2.5 py-2 rounded-xl bg-blue-50/80 dark:bg-slate-800/80 border border-blue-200/80 dark:border-blue-800/70 text-[11px] space-y-1">
                        <div className="flex items-center justify-between gap-2 text-blue-900 dark:text-lime-300 font-bold">
                          <span className="inline-flex items-center gap-1.5 min-w-0">
                            <Search className="w-3 h-3 shrink-0 text-blue-600 dark:text-lime-400" />
                            <span className="truncate">{searchMatch.reasonSummary}</span>
                          </span>
                          <span className="text-[10px] font-semibold text-blue-700 dark:text-slate-300 shrink-0">
                            {searchMatch.matchType === 'intent'
                              ? 'Intent'
                              : searchMatch.matchType === 'fuzzy'
                                ? 'Close spelling'
                                : 'Direct'}
                          </span>
                        </div>
                        {searchMatch.fullSpecsSnippet && (
                          <p className="text-[10.5px] text-slate-600 dark:text-slate-300 leading-snug">
                            <HighlightedText
                              text={searchMatch.fullSpecsSnippet}
                              directTerms={searchMatch.directHighlightTerms}
                              secondaryTerms={searchMatch.intentHighlightTerms}
                            />
                          </p>
                        )}
                      </div>
                    )}

                    {/* Short Description */}
                    <p
                      className={`text-xs text-slate-600 dark:text-slate-400 leading-relaxed mb-4 ${
                        module.supportedCountries?.length || searchMatch ? '' : 'line-clamp-2'
                      }`}
                    >
                      <HighlightedText
                        text={module.shortDescription}
                        directTerms={searchMatch?.directHighlightTerms}
                        secondaryTerms={searchMatch?.intentHighlightTerms}
                      />
                    </p>

                    {/* Countries & Currencies Coverage (Payment Gateways) */}
                    {Boolean(module.supportedCountries?.length || module.supportedCurrencies?.length) && (
                      <div className="mb-4 pt-2.5 border-t border-slate-100 dark:border-slate-800 space-y-1.5 text-[11px]">
                        {module.supportedCountries && module.supportedCountries.length > 0 && (
                          <div className="flex items-start gap-1.5 text-slate-600 dark:text-slate-300">
                            <MapPin className="w-3.5 h-3.5 text-blue-600 dark:text-lime-400 shrink-0 mt-0.5" />
                            <span className="leading-snug">
                              <strong className="text-slate-800 dark:text-slate-100 font-semibold">Countries:</strong>{' '}
                              <HighlightedText
                                text={module.supportedCountries.join(' · ')}
                                directTerms={searchMatch?.directHighlightTerms}
                                secondaryTerms={searchMatch?.intentHighlightTerms}
                              />
                            </span>
                          </div>
                        )}
                        {module.supportedCurrencies && module.supportedCurrencies.length > 0 && (
                          <div className="flex items-start gap-1.5 text-slate-600 dark:text-slate-300">
                            <Coins className="w-3.5 h-3.5 text-blue-600 dark:text-lime-400 shrink-0 mt-0.5" />
                            <span className="leading-snug font-mono tabular-nums text-[10.5px]">
                              <strong className="font-sans text-[11px] text-slate-800 dark:text-slate-100 font-semibold">Currencies:</strong>{' '}
                              <HighlightedText
                                text={module.supportedCurrencies.join(' · ')}
                                directTerms={searchMatch?.directHighlightTerms}
                                secondaryTerms={searchMatch?.intentHighlightTerms}
                              />
                            </span>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Compatibility Score Indicator */}
                    {compat && (
                      <div
                        title={compat.reason}
                        className="mb-3.5 px-2.5 py-1.5 rounded-xl bg-slate-50/90 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/80 flex items-center justify-between gap-2"
                      >
                        <div className="flex items-center gap-1.5 min-w-0">
                          <Link2
                            className={`w-3.5 h-3.5 shrink-0 ${
                              compat.tier === 'ideal'
                                ? 'text-emerald-600 dark:text-lime-400'
                                : compat.tier === 'strong'
                                  ? 'text-blue-600 dark:text-blue-400'
                                  : 'text-amber-600 dark:text-amber-400'
                            }`}
                          />
                          <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 truncate">
                            Compatibility
                          </span>
                          <span
                            className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md whitespace-nowrap ${
                              compat.tier === 'ideal'
                                ? 'bg-emerald-100/90 dark:bg-emerald-950/70 text-emerald-800 dark:text-lime-300'
                                : compat.tier === 'strong'
                                  ? 'bg-blue-100/90 dark:bg-blue-950/70 text-blue-800 dark:text-blue-300'
                                  : 'bg-amber-100/90 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300'
                            }`}
                          >
                            {compat.label}
                          </span>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <div
                            aria-hidden="true"
                            className="flex items-center gap-0.5"
                          >
                            {[55, 68, 78, 86, 93].map((threshold, idx) => (
                              <span
                                key={idx}
                                className={`w-2 h-1.5 rounded-xs transition-colors ${
                                  compat.score >= threshold
                                    ? compat.tier === 'ideal'
                                      ? 'bg-emerald-500 dark:bg-lime-400'
                                      : compat.tier === 'strong'
                                        ? 'bg-blue-600 dark:bg-blue-400'
                                        : 'bg-amber-500 dark:bg-amber-400'
                                    : 'bg-slate-200 dark:bg-slate-700'
                                }`}
                              />
                            ))}
                          </div>
                          <span
                            className={`text-xs font-extrabold font-mono tabular-nums ${
                              compat.tier === 'ideal'
                                ? 'text-emerald-700 dark:text-lime-300'
                                : compat.tier === 'strong'
                                  ? 'text-blue-700 dark:text-blue-300'
                                  : 'text-amber-700 dark:text-amber-300'
                            }`}
                          >
                            {compat.score}%
                          </span>
                        </div>
                      </div>
                    )}

                    {/* Key Features Bullet List */}
                    <ul className="space-y-1.5 mb-3 text-xs text-slate-700 dark:text-slate-300">
                      {visibleFeatures.map((feat, idx) => (
                        <li key={idx} className="flex items-center gap-2">
                          <CheckCircle2 className="w-3.5 h-3.5 text-lime-600 dark:text-lime-400 shrink-0" />
                          <span className="truncate">
                            <HighlightedText
                              text={feat}
                              directTerms={searchMatch?.directHighlightTerms}
                              secondaryTerms={searchMatch?.intentHighlightTerms}
                            />
                          </span>
                        </li>
                      ))}
                    </ul>

                    {/* Quiet Offline Capability Indicator Line */}
                    <div className="mb-4 flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                      <span
                        className={`font-semibold ${
                          techSpecs.offlineCapable
                            ? 'text-emerald-700 dark:text-lime-400'
                            : 'text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        {techSpecs.offlineCapable ? 'Offline-Ready' : 'Requires Internet'}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="truncate">{techSpecs.minBandwidth}</span>
                    </div>

                    {/* SME vs Enterprise & Bulk Invoice Volume Selector (Tax E-Invoicing Modules) */}
                    {module.taxCompliancePlans && module.taxCompliancePlans.length > 0 && activeTaxPlan && (
                      <div
                        className="mb-4 pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-semibold text-slate-700 dark:text-slate-200">
                            Business Tier
                          </span>
                          <div className="inline-flex items-center p-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                            <button
                              type="button"
                              onClick={() => {
                                const firstSme = module.taxCompliancePlans?.find((p) => p.segment === 'sme');
                                if (firstSme) setTaxPlanForModule(module.id, firstSme.id);
                              }}
                              className={`px-2 py-0.5 rounded-md text-[10.5px] font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                                activeTaxSegment === 'sme'
                                  ? 'bg-blue-700 text-white shadow-2xs'
                                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                              }`}
                            >
                              SME
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                const firstEnt = module.taxCompliancePlans?.find((p) => p.segment === 'enterprise');
                                if (firstEnt) setTaxPlanForModule(module.id, firstEnt.id);
                              }}
                              className={`px-2 py-0.5 rounded-md text-[10.5px] font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                                activeTaxSegment === 'enterprise'
                                  ? 'bg-blue-700 text-white shadow-2xs'
                                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                              }`}
                            >
                              Enterprise
                            </button>
                          </div>
                        </div>

                        <div className="grid grid-cols-3 gap-1.5">
                          {segmentPlans.map((plan) => {
                            const isPlanActive = plan.id === activeTaxPlan.id;
                            return (
                              <button
                                key={plan.id}
                                type="button"
                                onClick={() => setTaxPlanForModule(module.id, plan.id)}
                                className={`px-1.5 py-1.5 rounded-lg text-[10.5px] font-mono font-bold tabular-nums border transition-colors whitespace-nowrap cursor-pointer ${
                                  isPlanActive
                                    ? 'bg-blue-50 dark:bg-blue-950/70 text-blue-800 dark:text-lime-400 border-blue-600 dark:border-lime-400'
                                    : 'bg-white dark:bg-slate-800/70 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-blue-400'
                                }`}
                              >
                                {plan.shortVolumeLabel}
                              </button>
                            );
                          })}
                        </div>

                        <div className="flex items-center justify-between text-[10.5px] text-slate-600 dark:text-slate-300 tabular-nums">
                          <span className="truncate">{activeTaxPlan.invoiceVolume}</span>
                          <span className="font-mono font-bold text-blue-700 dark:text-lime-400 shrink-0">
                            {formatPerInvoiceRate(activeTaxPlan, billingCycle, selectedCurrency, effectiveDiscount)}
                          </span>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Bottom: Pricing & Actions */}
                  <div className="pt-4 border-t border-slate-100 dark:border-slate-800 mt-auto">
                    
                    {/* Price Presentation */}
                    <div className="flex items-baseline justify-between mb-4">
                      {isCore ? (
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-xl font-black text-lime-600 dark:text-lime-400 font-mono tracking-tight">
                              {t('marketplace.bundledFreePrice')}
                            </span>
                            <span className="text-xs text-slate-400 dark:text-slate-500 line-through font-mono">
                              {formatCurrency(convertedRegularPrice, selectedCurrency)}
                            </span>
                          </div>
                          <div className="text-[10px] font-bold text-lime-700 dark:text-lime-400 flex items-center gap-1">
                            <CheckCircle2 className="w-3 h-3 text-lime-600 dark:text-lime-400" />
                            <span>{t('marketplace.bundledInPlan')}</span>
                          </div>
                        </div>
                      ) : isOneTime ? (
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-xl font-extrabold text-blue-900 dark:text-white font-mono tabular-nums">
                              {formatCurrency(convertedRegularPrice, selectedCurrency)}
                            </span>
                          </div>
                          <div className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">
                            One-time integration cost{selectedCurrency.code !== 'USD' ? ` ($${Math.round(rawPriceNGN / 1500)} USD)` : ''}
                            {selectedCurrency.vatPercentage > 0 && (
                              <span className="block text-[9.5px] text-blue-700 dark:text-lime-400 font-semibold font-mono">
                                Excl. {selectedCurrency.vatPercentage}% VAT (+{formatCurrency(Math.round((convertedRegularPrice * selectedCurrency.vatPercentage) / 100 * 100) / 100, selectedCurrency)})
                              </span>
                            )}
                          </div>
                        </div>
                      ) : (
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-xl font-extrabold text-blue-900 dark:text-white font-mono tabular-nums">
                              {formatCurrency(effectiveDiscount > 0 ? discountedPrice : convertedRegularPrice, selectedCurrency)}
                            </span>
                            {effectiveDiscount > 0 && (
                              <span className="text-xs text-slate-400 dark:text-slate-500 line-through font-mono tabular-nums">
                                {formatCurrency(convertedRegularPrice, selectedCurrency)}
                              </span>
                            )}
                          </div>
                          <div className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">
                            {billingCycle === 'annual' ? t('marketplace.perYear') : t('marketplace.perMonth')}
                            {activeTaxPlan ? ` · ${activeTaxPlan.tierName}` : ''}
                            {selectedCurrency.vatPercentage > 0 ? (
                              <span className="block text-[9.5px] text-blue-700 dark:text-lime-400 font-semibold font-mono">
                                Excl. {selectedCurrency.vatPercentage}% VAT (+{formatCurrency(Math.round(((effectiveDiscount > 0 ? discountedPrice : convertedRegularPrice) * selectedCurrency.vatPercentage) / 100 * 100) / 100, selectedCurrency)})
                              </span>
                            ) : (
                              <span className="block text-[9.5px] text-slate-400 dark:text-slate-500">
                                Excl. VAT (0% Export Rate)
                              </span>
                            )}
                          </div>
                        </div>
                      )}

                      {/* Right Pricing Note / Savings */}
                      {isCore ? (
                        <div className="text-right">
                          <span className="inline-block px-2 py-0.5 rounded-md bg-lime-100 dark:bg-lime-950/60 text-lime-800 dark:text-lime-300 text-[10px] font-extrabold border border-lime-300 dark:border-lime-700">
                            {t('marketplace.bundledFreePrice')}
                          </span>
                        </div>
                      ) : isOneTime ? (
                        <div className="text-right">
                          <span className="text-[10px] font-semibold text-blue-700 dark:text-lime-400">
                            One-Off Fee
                          </span>
                        </div>
                      ) : effectiveDiscount > 0 && savingsAmount > 0 ? (
                        <div className="text-right space-y-0.5">
                          <span className="inline-block px-2 py-0.5 rounded-md bg-lime-100 dark:bg-lime-950/60 text-lime-800 dark:text-lime-300 text-[10px] font-bold border border-lime-300 dark:border-lime-700">
                            Save {formatCurrency(savingsAmount, selectedCurrency)}
                          </span>
                          {loyaltyDiscountPercent > 0 && (
                            <div className="text-[9.5px] font-bold text-emerald-700 dark:text-lime-400">
                              Incl. -{loyaltyDiscountPercent}% Loyalty
                            </div>
                          )}
                        </div>
                      ) : (
                        <div className="text-right">
                          <span className="text-[10px] text-slate-400 dark:text-slate-400">
                            Bundle 2+ to save
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Select to Compare Checkbox */}
                    <div className="flex items-center justify-between py-2 px-1 mb-2.5 rounded-lg bg-slate-50/70 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800">
                      <label className="inline-flex items-center gap-2 text-[11px] font-semibold text-slate-600 dark:text-slate-300 hover:text-blue-700 dark:hover:text-lime-400 cursor-pointer select-none group/compare">
                        <input
                          type="checkbox"
                          checked={isCompared}
                          onChange={() => toggleCompareModule(module.id)}
                          className="w-3.5 h-3.5 rounded-xs text-blue-600 focus:ring-blue-500 border-slate-300 dark:border-slate-700 dark:bg-slate-900 cursor-pointer accent-blue-600"
                        />
                        <span className="flex items-center gap-1">
                          <Scale className="w-3 h-3 text-slate-400 group-hover/compare:text-blue-600 dark:group-hover/compare:text-lime-400" />
                          <span>{t('marketplace.compareCheckbox')}</span>
                        </span>
                      </label>
                      {isCompared && (
                        <button
                          onClick={() => setIsCompareModalOpen(true)}
                          className="text-[10px] font-bold text-blue-700 dark:text-lime-400 hover:underline cursor-pointer flex items-center gap-0.5"
                        >
                          <span>{t('marketplace.compareCheckbox')} ({comparingModuleIds.length}/8)</span>
                          <ChevronRight className="w-2.5 h-2.5" />
                        </button>
                      )}
                    </div>

                    {/* Action Buttons: Bundle Toggle + Dedicated Quick Purchase + Quick View & Full Specs */}
                    <div className="space-y-2">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={(e) => handleCardPrimaryAction(module, e)}
                          className={`w-full py-2.5 px-2.5 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition-all duration-150 active:scale-95 whitespace-nowrap cursor-pointer ${
                            isQuickBuyMode
                              ? 'bg-blue-700 hover:bg-blue-800 text-white shadow-xs'
                              : isSelected
                              ? 'bg-lime-400 hover:bg-lime-500 text-slate-950 shadow-xs'
                              : 'bg-blue-700 hover:bg-blue-800 text-white shadow-xs'
                          }`}
                        >
                          {isSelected && !isQuickBuyMode ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-slate-950 stroke-[3] animate-in zoom-in-75 duration-200 shrink-0" />
                              <span className="truncate">{t('marketplace.inBundleBtn')}</span>
                            </>
                          ) : (
                            <>
                              <Plus className="w-3.5 h-3.5 text-white shrink-0" />
                              <span className="truncate">{t('marketplace.addToBundle')}</span>
                            </>
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => quickBuyModule(module.id)}
                          aria-label={`Quick Purchase ${module.name}`}
                          title={`Add ${module.name} to cart and open single-click checkout`}
                          className="w-full py-2.5 px-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-xs transition-all duration-150 active:scale-95 whitespace-nowrap cursor-pointer"
                        >
                          <Zap className="w-3.5 h-3.5 text-lime-300 fill-lime-300 shrink-0" />
                          <span>Quick Purchase</span>
                        </button>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => setQuickViewModule(module)}
                          className="w-full py-2 px-2.5 rounded-xl border border-blue-200 dark:border-blue-800/80 hover:border-blue-400 dark:hover:border-lime-400 bg-blue-50/70 dark:bg-blue-950/40 hover:bg-blue-100/80 dark:hover:bg-blue-900/60 text-blue-800 dark:text-lime-300 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5 shrink-0" />
                          <span>Quick View</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setInspectingModule(module)}
                          className="w-full py-2 px-2.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-blue-300 dark:hover:border-blue-500 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-semibold text-xs flex items-center justify-center gap-1 transition-colors whitespace-nowrap cursor-pointer"
                        >
                          <Info className="w-3.5 h-3.5 text-blue-600 dark:text-lime-400 shrink-0" />
                          <span className="truncate">{t('marketplace.viewDetailsBtn')}</span>
                        </button>
                      </div>
                    </div>

                  </div>

                </div>
              );
            };

            if (activeCategory === PAYMENT_GATEWAYS_CATEGORY_ID) {
              const regionsWithModules = PAYMENT_GATEWAY_REGIONS.map((region) => ({
                region,
                items: displayedModules.filter((m) => m.region === region),
              })).filter((group) => group.items.length > 0);

              if (regionsWithModules.length > 0) {
                return (
                  <div className="space-y-10">
                    {regionsWithModules.map(({ region, items }) => (
                      <div key={region} className="space-y-4">
                        <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-2.5">
                          <div className="flex items-center gap-2">
                            <Globe className="w-4 h-4 text-blue-700 dark:text-lime-400" />
                            <h3 className="text-base font-extrabold text-slate-900 dark:text-white tracking-tight">
                              {PAYMENT_GATEWAY_REGION_META[region].label}
                            </h3>
                            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                              · {items.length} {items.length === 1 ? 'gateway' : 'gateways'} shown
                            </span>
                          </div>
                          <span className="text-xs font-mono font-bold text-slate-600 dark:text-slate-300 tabular-nums">
                            {formatCurrency(convertPrice(75000), selectedCurrency)} one-time
                          </span>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                          {items.map(renderModuleCard)}
                        </div>
                      </div>
                    ))}
                  </div>
                );
              }
            }

            if (activeCategory === 'communication_messaging') {
              const groups = new Map<string, BusinessModule[]>();
              displayedModules.forEach((m) => {
                const key = m.subGroup || 'Messaging & Notifications';
                const list = groups.get(key) || [];
                list.push(m);
                groups.set(key, list);
              });

              return (
                <div className="space-y-10">
                  {Array.from(groups.entries()).map(([groupName, items]) => (
                    <div key={groupName} className="space-y-4">
                      <div className="sticky top-[104px] z-20 flex items-center justify-between bg-slate-50/95 dark:bg-slate-950/95 backdrop-blur-sm border-b border-slate-200 dark:border-slate-800 py-2.5 px-1">
                        <div className="flex items-center gap-2">
                          <Sparkles className="w-4 h-4 text-blue-700 dark:text-lime-400" />
                          <h3 className="text-base font-extrabold text-slate-900 dark:text-white tracking-tight">
                            {groupName}
                          </h3>
                          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                            · {items.length} {items.length === 1 ? 'module' : 'modules'}
                          </span>
                        </div>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {items.map(renderModuleCard)}
                      </div>
                    </div>
                  ))}
                </div>
              );
            }

            return (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {displayedModules.map(renderModuleCard)}
              </div>
            );
          })()}

          {/* Load More & Manual Numbered Pagination Controls */}
          {filteredModules.length > MODULES_PER_PAGE && (
            <div className="mt-10 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-xs space-y-5">
              {/* Progress Indicator */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                <div className="text-slate-600 dark:text-slate-300 font-medium">
                  Viewing <strong className="text-slate-900 dark:text-white">{startIdx + 1}–{endIdx}</strong> of{' '}
                  <strong className="text-slate-900 dark:text-white">{filteredModules.length}</strong> add-on modules
                  {totalPages > 1 && (
                    <span className="text-slate-400 dark:text-slate-500 ml-1.5">
                      (Page {safeCurrentPage} of {totalPages})
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-3">
                  {loadedExtraCount > 0 && (
                    <button
                      type="button"
                      onClick={handleCollapseToPage}
                      className="text-[11px] font-bold text-slate-500 dark:text-slate-400 hover:text-blue-700 dark:hover:text-lime-400 transition-colors cursor-pointer"
                    >
                      Reset to {MODULES_PER_PAGE} per page
                    </button>
                  )}
                  {remainingCount > 0 && (
                    <button
                      type="button"
                      onClick={handleShowAll}
                      className="text-[11px] font-bold text-blue-700 dark:text-lime-400 hover:underline transition-colors cursor-pointer"
                    >
                      View all {filteredModules.length}
                    </button>
                  )}
                </div>
              </div>

              {/* Subtle Progress Track */}
              <div className="w-full h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-blue-600 to-lime-400 transition-all duration-300"
                  style={{ width: `${Math.min(100, Math.round((endIdx / filteredModules.length) * 100))}%` }}
                />
              </div>

              <div className="flex flex-col lg:flex-row items-center justify-between gap-4 pt-1">
                {/* Load More CTA */}
                <div className="w-full lg:w-auto flex items-center justify-center">
                  {remainingCount > 0 ? (
                    <button
                      type="button"
                      onClick={handleLoadMore}
                      className="w-full sm:w-auto px-6 py-3 rounded-xl bg-blue-700 hover:bg-blue-800 text-white font-bold text-xs shadow-sm shadow-blue-700/20 flex items-center justify-center gap-2 transition-all active:scale-95 cursor-pointer"
                    >
                      <Plus className="w-4 h-4 text-lime-300" />
                      <span>
                        Load More Add-On Modules (+{Math.min(MODULES_PER_PAGE, remainingCount)} of {remainingCount} remaining)
                      </span>
                    </button>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-lime-100 dark:bg-lime-950/60 text-lime-900 dark:text-lime-300 border border-lime-300 dark:border-lime-700 text-xs font-bold">
                      <CheckCircle2 className="w-4 h-4 text-lime-600 dark:text-lime-400" />
                      <span>All {filteredModules.length} modules loaded</span>
                    </span>
                  )}
                </div>

                {/* Manual Numbered Page Switcher */}
                {totalPages > 1 && (
                  <nav
                    aria-label="Add-on modules page navigation"
                    className="flex flex-wrap items-center justify-center gap-1.5"
                  >
                    <button
                      type="button"
                      onClick={() => handleGoToPage(safeCurrentPage - 1)}
                      disabled={safeCurrentPage <= 1}
                      aria-label="Previous page"
                      className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-bold hover:border-blue-400 dark:hover:border-blue-500 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">Prev</span>
                    </button>

                    {pageNumbers.map((item, idx) =>
                      typeof item === 'string' ? (
                        <span
                          key={`${item}-${idx}`}
                          className="px-2 py-1 text-xs font-bold text-slate-400 dark:text-slate-500 select-none"
                        >
                          …
                        </span>
                      ) : (
                        <button
                          key={item}
                          type="button"
                          onClick={() => handleGoToPage(item)}
                          aria-label={`Page ${item}`}
                          aria-current={safeCurrentPage === item ? 'page' : undefined}
                          className={`min-w-[36px] h-9 px-2.5 rounded-xl text-xs font-extrabold transition-all cursor-pointer border ${
                            safeCurrentPage === item
                              ? 'bg-lime-400 text-slate-950 border-lime-500 shadow-xs'
                              : 'bg-white dark:bg-slate-850 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-blue-400 dark:hover:border-blue-500 hover:bg-blue-50 dark:hover:bg-slate-800'
                          }`}
                        >
                          {item}
                        </button>
                      )
                    )}

                    <button
                      type="button"
                      onClick={() => handleGoToPage(safeCurrentPage + 1)}
                      disabled={safeCurrentPage >= totalPages}
                      aria-label="Next page"
                      className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-bold hover:border-blue-400 dark:hover:border-blue-500 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
                    >
                      <span className="hidden sm:inline">Next</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </nav>
                )}
              </div>
            </div>
          )}
          </>
        )}

      </div>

      {/* Floating Category Quick-Add Top 3 FAB when a category is selected */}
      {activeCategory !== 'all' && (
        <div className="fixed bottom-24 right-5 z-40 hidden md:flex items-center">
          <button
            type="button"
            onClick={() => handleQuickAddTop3Category(activeCategory)}
            className="inline-flex items-center gap-2 px-4 py-3 rounded-full bg-lime-400 hover:bg-lime-300 text-slate-950 text-xs font-black shadow-2xl border-2 border-slate-950/15 transition-all hover:-translate-y-0.5 active:scale-95 cursor-pointer"
          >
            <Zap className="w-4 h-4 fill-slate-950" />
            <span>
              Quick Add Top 3 ({categories.find(c => c.id === activeCategory)?.name || 'Category'})
            </span>
          </button>
        </div>
      )}

      {/* Floating Bulk Actions Toolbar & First-Time Coach Mark Overlay */}
      {bulkCheckedIds.length >= 2 && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-[65] w-[calc(100%-24px)] max-w-3xl">
          {/* First-time Coach Mark Overlay */}
          {showBulkCoachMark && (
            <div
              role="dialog"
              aria-label="Bulk actions coach mark"
              className="mb-3 mx-auto max-w-md rounded-2xl bg-slate-900 text-white p-4 shadow-2xl border-2 border-lime-400 animate-in fade-in slide-in-from-bottom-2 duration-200 relative"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-2.5">
                  <div className="w-7 h-7 rounded-lg bg-lime-400 text-slate-950 flex items-center justify-center shrink-0 mt-0.5">
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-black text-lime-300">
                      Quick Multi-Module Comparison &amp; Actions
                    </div>
                    <p className="text-[11px] text-slate-200 leading-relaxed mt-1">
                      You selected {bulkCheckedIds.length} modules! Click{' '}
                      <strong className="text-white">Compare Selected</strong> below to inspect technical specs side-by-side,{' '}
                      <strong className="text-white">Export as Quote</strong> for PDF approval, or{' '}
                      <strong className="text-white">Add to Bundle</strong> at once.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={dismissBulkCoachMark}
                  aria-label="Dismiss coach mark"
                  className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer shrink-0"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="mt-2.5 flex justify-end">
                <button
                  type="button"
                  onClick={dismissBulkCoachMark}
                  className="px-3 py-1 rounded-lg bg-lime-400 hover:bg-lime-300 text-slate-950 text-[11px] font-black cursor-pointer"
                >
                  Got it
                </button>
              </div>
              <div
                aria-hidden="true"
                className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-3.5 h-3.5 rotate-45 bg-slate-900 border-r-2 border-b-2 border-lime-400"
              />
            </div>
          )}

          {/* Bulk Actions Floating Bar */}
          <div className="rounded-2xl bg-slate-900/95 dark:bg-slate-900 backdrop-blur-md text-white px-4 py-3 shadow-2xl border border-slate-700 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              {explainAppMode && (
                <span className="w-5 h-5 rounded-full bg-amber-400 text-slate-950 text-[10px] font-black flex items-center justify-center">3</span>
              )}
              <span className="w-7 h-7 rounded-xl bg-indigo-600 text-white text-xs font-black flex items-center justify-center">
                {bulkCheckedIds.length}
              </span>
              <div>
                <div className="text-xs font-black">Bulk Actions Ready</div>
                <div className="text-[10px] text-slate-400">
                  {bulkCheckedIds.length} modules checked
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  selectMultipleModules(bulkCheckedIds);
                  setQuickAddFeedback(`Added ${bulkCheckedIds.length} checked modules to your bundle`);
                  setTimeout(() => setQuickAddFeedback(null), 2600);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-lime-400 hover:bg-lime-300 text-slate-950 text-xs font-black cursor-pointer transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add to Bundle</span>
              </button>

              <button
                type="button"
                onClick={handleExportBulkQuote}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold cursor-pointer transition-colors"
              >
                <FileDown className="w-3.5 h-3.5" />
                <span>Export as Quote</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setComparingModuleIdsList(bulkCheckedIds.slice(0, 8));
                  setIsCompareModalOpen(true);
                  dismissBulkCoachMark();
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold cursor-pointer transition-colors ${
                  showBulkCoachMark ? 'ring-2 ring-lime-400 ring-offset-2 ring-offset-slate-900' : ''
                }`}
              >
                <Scale className="w-3.5 h-3.5 text-lime-300" />
                <span>Compare Selected</span>
              </button>

              <button
                type="button"
                onClick={() => setBulkCheckedIds([])}
                className="px-2.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold cursor-pointer transition-colors"
              >
                Clear
              </button>
            </div>
          </div>
        </div>
      )}

      <ModuleQuickViewModal
        module={quickViewModule}
        onClose={() => setQuickViewModule(null)}
        onOpenFullDetails={(mod) => setInspectingModule(mod)}
      />

      <QrDocPopoverModal
        module={qrDocModule}
        onClose={() => setQrDocModule(null)}
      />

      <DependencyValidationModal
        pendingModule={depCheckState?.pendingModule || null}
        missingPrerequisites={depCheckState?.missing || []}
        onClose={() => setDepCheckState(null)}
        onIncludeAll={() => {
          if (depCheckState) {
            selectMultipleModules([
              ...depCheckState.missing.map(m => m.id),
              depCheckState.pendingModule.id
            ]);
            setDepCheckState(null);
          }
        }}
        onAddAlone={() => {
          if (depCheckState) {
            toggleModule(depCheckState.pendingModule.id);
            setDepCheckState(null);
          }
        }}
      />
    </section>
  );
};
