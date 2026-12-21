import React, { useState, useMemo, useEffect } from 'react';
import { MarketplaceApp, PricingModel, ProductType, WorkspaceProfile } from '../types/marketplace';
import { AppCard } from './AppCard';
import { DynamicIcon } from './DynamicIcon';
import { PaginationControls } from './PaginationControls';
import {
  Filter,
  SlidersHorizontal,
  X,
  LayoutGrid,
  List,
  Sparkles,
  SearchX,
  ArrowUpDown,
  RotateCcw,
  Clock,
  Trash2,
  ChevronRight,
  Zap,
  CheckSquare,
  CheckCircle2,
  Layers,
  Scale,
  ShoppingCart,
} from 'lucide-react';
import { CATEGORIES } from '../data/marketplaceData';
import { useCurrency } from '../context/CurrencyContext';
import { useLanguage } from '../context/LanguageContext';
import { BillingCycleSwitcher } from './BillingCycleSwitcher';
import { RecommendedAppsSection } from './RecommendedAppsSection';
import { AppComparisonModal } from './AppComparisonModal';
import { extractBaseAmountNGN } from '../utils/currencyRates';
import { analyzeAppCompatibility, CompatibilityReport } from '../utils/compatibilityCheck';

interface MarketplaceCatalogueProps {
  apps: MarketplaceApp[];
  installedAppIds: string[];
  workspace?: WorkspaceProfile;
  searchQuery: string;
  selectedCategory: string | null;
  onSelectCategory: (category: string | null) => void;
  onViewDetails: (app: MarketplaceApp) => void;
  onToggleInstall: (app: MarketplaceApp) => void;
  onBulkInstall?: (apps: MarketplaceApp[]) => void;
  notifiedAppIds?: string[];
  onNotifyMe?: (app: MarketplaceApp) => void;
  recentlyViewedApps: MarketplaceApp[];
  onClearRecentlyViewed: () => void;
  cartAppIds?: string[];
  onToggleCart?: (app: MarketplaceApp) => void;
  onBulkAddToCart?: (apps: MarketplaceApp[]) => void;
}

export const MarketplaceCatalogue: React.FC<MarketplaceCatalogueProps> = ({
  apps,
  installedAppIds,
  workspace,
  searchQuery,
  selectedCategory,
  onSelectCategory,
  onViewDetails,
  onToggleInstall,
  onBulkInstall,
  notifiedAppIds = [],
  onNotifyMe,
  recentlyViewedApps,
  onClearRecentlyViewed,
  cartAppIds = [],
  onToggleCart,
  onBulkAddToCart,
}) => {
  const { formatAppPrice, billingCycle, setBillingCycle, formatMoney } = useCurrency();
  const { t, tCategory } = useLanguage();
  const [selectedProductType, setSelectedProductType] = useState<string>('all');
  const [selectedPricing, setSelectedPricing] = useState<string>('all');
  const [selectedAvailability, setSelectedAvailability] = useState<string>('all');
  const [showOnlyRecommended, setShowOnlyRecommended] = useState(false);
  const [sortBy, setSortBy] = useState<'popular' | 'rating' | 'name' | 'newest'>('popular');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [isBulkMode, setIsBulkMode] = useState(false);
  const [selectedAppIds, setSelectedAppIds] = useState<string[]>([]);
  const [isBulkInstalling, setIsBulkInstalling] = useState(false);
  const [compareAppIds, setCompareAppIds] = useState<string[]>([]);
  const [isCompareModalOpen, setIsCompareModalOpen] = useState(false);

  // Pagination & Load More state (6 products per page = 2 clean rows of 3)
  const CATALOGUE_PAGE_SIZE = 6;
  const [startPage, setStartPage] = useState(1);
  const [endPage, setEndPage] = useState(1);

  useEffect(() => {
    setStartPage(1);
    setEndPage(1);
  }, [searchQuery, selectedCategory, selectedProductType, selectedPricing, selectedAvailability, showOnlyRecommended, sortBy]);

  // Real-time App Compatibility Analysis across installed apps & workspace plan
  const compatibilityByAppId = useMemo(() => {
    const map = new Map<string, CompatibilityReport>();
    const activeWorkspace: WorkspaceProfile = workspace || {
      companyName: 'Workspace',
      plan: 'Growth',
      currency: 'NGN',
      installedAppIds,
      activeBranch: 'Main Branch',
    };
    const installedApps = apps.filter((a) => installedAppIds.includes(a.id));
    for (const app of apps) {
      map.set(app.id, analyzeAppCompatibility(app, installedApps, apps, activeWorkspace));
    }
    return map;
  }, [apps, installedAppIds, workspace]);

  // Filter & Search Logic
  const filteredApps = useMemo(() => {
    return apps.filter((app) => {
      // 0. Recommended Only filter
      if (showOnlyRecommended) {
        const activeIndustry = (workspace?.industry || 'Retail and Supermarkets').toLowerCase();
        const userTags = workspace?.industryTags?.map((t) => t.toLowerCase()) || [];
        const matchesIndustry =
          app.industryTags.some((t) => t.toLowerCase().includes(activeIndustry)) ||
          app.industryTags.some((t) => userTags.includes(t.toLowerCase()));
        const matchesInstalledSynergy =
          (installedAppIds.includes('paystack-payments') &&
            (app.category === 'Point of Sale (POS)' ||
              app.category === 'Tax and E-invoicing' ||
              app.category === 'Customer Loyalty and Rewards')) ||
          (installedAppIds.includes('multi-warehouse-operations') &&
            (app.category === 'Inventory and Warehouse' ||
              app.category === 'Logistics and Delivery' ||
              app.category === 'Point of Sale (POS)')) ||
          (installedAppIds.includes('whatsapp-business-connector') &&
            (app.category === 'Marketing and Communication' || app.category === 'CRM and Sales'));

        if (!matchesIndustry && !matchesInstalledSynergy) {
          return false;
        }
      }

      // 1. Search Query filter (matches name, description, tags, provider, category)
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesName = app.name.toLowerCase().includes(q);
        const matchesDesc = app.tagline.toLowerCase().includes(q) || app.fullDescription.toLowerCase().includes(q);
        const matchesCategory = app.category.toLowerCase().includes(q);
        const matchesDev = app.developer.name.toLowerCase().includes(q);
        const matchesIndustry = app.industryTags.some((t) => t.toLowerCase().includes(q));
        const matchesMethod = app.integrationMethod.toLowerCase().includes(q);

        if (!matchesName && !matchesDesc && !matchesCategory && !matchesDev && !matchesIndustry && !matchesMethod) {
          return false;
        }
      }

      // 2. Category filter
      if (selectedCategory && app.category !== selectedCategory) {
        return false;
      }

      // 3. Product type filter
      if (selectedProductType !== 'all' && app.productType !== selectedProductType) {
        return false;
      }

      // 4. Pricing filter
      if (selectedPricing !== 'all') {
        if (selectedPricing === 'free' && app.pricing.model !== 'Free') return false;
        if (selectedPricing === 'included' && app.pricing.model !== 'Included in Core') return false;
        if (selectedPricing === 'subscription' && app.pricing.model !== 'Monthly subscription' && app.pricing.model !== 'Annual subscription') return false;
        if (selectedPricing === 'usage' && app.pricing.model !== 'Usage-based') return false;
      }

      // 5. Availability filter
      if (selectedAvailability !== 'all') {
        if (selectedAvailability === 'available' && app.availabilityStatus !== 'available') return false;
        if (selectedAvailability === 'upcoming' && app.availabilityStatus === 'available') return false;
      }

      return true;
    });
  }, [apps, searchQuery, selectedCategory, selectedProductType, selectedPricing, selectedAvailability, showOnlyRecommended, workspace, installedAppIds]);

  // Sort logic
  const sortedApps = useMemo(() => {
    const parseRecencyScore = (app: MarketplaceApp) => {
      const parsed = Date.parse(`${app.lastUpdated.replace(' ', ' 1, ')}`);
      return Number.isNaN(parsed) ? 0 : parsed;
    };

    const originalIndexMap = new Map(apps.map((app, idx) => [app.id, idx]));
    const list = [...filteredApps];

    if (sortBy === 'popular') {
      return list.sort((a, b) => (b.isPopular ? 1 : 0) - (a.isPopular ? 1 : 0) || (b.rating || 0) - (a.rating || 0));
    }
    if (sortBy === 'newest') {
      return list.sort((a, b) => {
        const diff = parseRecencyScore(b) - parseRecencyScore(a);
        if (diff !== 0) return diff;
        return (originalIndexMap.get(b.id) ?? 0) - (originalIndexMap.get(a.id) ?? 0);
      });
    }
    if (sortBy === 'rating') {
      return list.sort((a, b) => (b.rating || 0) - (a.rating || 0) || (b.reviewCount || 0) - (a.reviewCount || 0));
    }
    if (sortBy === 'name') {
      return list.sort((a, b) => a.name.localeCompare(b.name));
    }
    return list;
  }, [apps, filteredApps, sortBy]);

  const hasActiveFilters =
    Boolean(searchQuery) ||
    Boolean(selectedCategory) ||
    selectedProductType !== 'all' ||
    selectedPricing !== 'all' ||
    selectedAvailability !== 'all' ||
    showOnlyRecommended;

  const resetAllFilters = () => {
    onSelectCategory(null);
    setSelectedProductType('all');
    setSelectedPricing('all');
    setSelectedAvailability('all');
    setShowOnlyRecommended(false);
  };

  // Bulk Install Helpers
  const selectableFilteredApps = useMemo(() => {
    return sortedApps.filter(
      (app) =>
        !installedAppIds.includes(app.id) &&
        app.availabilityStatus === 'available'
    );
  }, [sortedApps, installedAppIds]);

  const activeSelectedApps = useMemo(() => {
    return apps.filter(
      (app) =>
        selectedAppIds.includes(app.id) &&
        !installedAppIds.includes(app.id) &&
        app.availabilityStatus === 'available'
    );
  }, [apps, selectedAppIds, installedAppIds]);

  const bulkMonthlyEstimateNgn = useMemo(() => {
    return activeSelectedApps.reduce((sum, app) => {
      const base = app.pricing.baseAmountNGN ?? extractBaseAmountNGN(app.pricing.priceDisplay);
      if (base && app.pricing.priceDisplay.toLowerCase().includes('/ month')) {
        return sum + (billingCycle === 'yearly' ? Math.round(base * 0.8) : base);
      }
      return sum;
    }, 0);
  }, [activeSelectedApps, billingCycle]);

  const handleToggleSelectApp = (app: MarketplaceApp) => {
    if (installedAppIds.includes(app.id) || app.availabilityStatus !== 'available') return;
    setSelectedAppIds((prev) =>
      prev.includes(app.id) ? prev.filter((id) => id !== app.id) : [...prev, app.id]
    );
  };

  const handleSelectAllAvailable = () => {
    const idsToAdd = selectableFilteredApps.map((a) => a.id);
    setSelectedAppIds((prev) => Array.from(new Set([...prev, ...idsToAdd])));
  };

  const handleDeselectAll = () => {
    setSelectedAppIds([]);
  };

  const handleExitBulkMode = () => {
    setIsBulkMode(false);
    setSelectedAppIds([]);
  };

  const handleExecuteBulkInstall = () => {
    if (activeSelectedApps.length === 0) return;
    setIsBulkInstalling(true);
    setTimeout(() => {
      setIsBulkInstalling(false);
      if (onBulkInstall) {
        onBulkInstall(activeSelectedApps);
      } else {
        activeSelectedApps.forEach((app) => onToggleInstall(app));
      }
      setSelectedAppIds([]);
      setIsBulkMode(false);
    }, 750);
  };

  const handleBulkAddToCartClick = () => {
    if (activeSelectedApps.length === 0 || !onBulkAddToCart) return;
    onBulkAddToCart(activeSelectedApps);
    setSelectedAppIds([]);
    setIsBulkMode(false);
  };

  // Side-by-Side Comparison Helpers (max 3 apps)
  const compareApps = useMemo(() => {
    return compareAppIds
      .map((id) => apps.find((a) => a.id === id))
      .filter((a): a is MarketplaceApp => a !== undefined);
  }, [apps, compareAppIds]);

  const handleToggleCompare = (app: MarketplaceApp) => {
    setCompareAppIds((prev) => {
      if (prev.includes(app.id)) {
        return prev.filter((id) => id !== app.id);
      }
      if (prev.length >= 3) {
        return prev;
      }
      return [...prev, app.id];
    });
  };

  const handleRemoveCompareApp = (appId: string) => {
    setCompareAppIds((prev) => {
      const next = prev.filter((id) => id !== appId);
      if (next.length < 2) {
        setIsCompareModalOpen(false);
      }
      return next;
    });
  };

  const handleClearCompare = () => {
    setCompareAppIds([]);
    setIsCompareModalOpen(false);
  };

  return (
    <section id="browse-catalogue" className="py-16 bg-slate-50/50 dark:bg-[#080E20] border-b border-slate-200/80 dark:border-slate-800 transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#0A58CA] dark:text-[#84CC16] mb-1">
              <span>EXPLORE ALL ADD-ONS & INTEGRATIONS</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              Popular Tools for Growing Businesses
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-1 max-w-2xl">
              Discover applications and integrations that help you work smarter with MsmeBooks.
            </p>
          </div>

          {/* Quick Stats & Controls */}
          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
            {/* Monthly / Yearly Switcher with 20% discount */}
            <BillingCycleSwitcher size="sm" variant="segmented" />

            {/* View Mode Toggle */}
            <div className="hidden sm:flex items-center bg-white dark:bg-[#0F1B33] border border-slate-200 dark:border-slate-700 rounded-lg p-0.5 shadow-2xs">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-1.5 rounded-md transition-colors ${
                  viewMode === 'grid'
                    ? 'bg-[#0A58CA] text-white'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
                title="Grid view"
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-1.5 rounded-md transition-colors ${
                  viewMode === 'list'
                    ? 'bg-[#0A58CA] text-white'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
                title="List view"
              >
                <List className="w-4 h-4" />
              </button>
            </div>

            {/* Mobile Filter Toggle */}
            <button
              onClick={() => setMobileFilterOpen(!mobileFilterOpen)}
              className="lg:hidden flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-[#0F1B33] border border-slate-200 dark:border-slate-700 rounded-lg shadow-2xs"
            >
              <Filter className="w-3.5 h-3.5 text-[#0A58CA] dark:text-[#84CC16]" />
              <span>Filters</span>
              {hasActiveFilters && <span className="w-2 h-2 rounded-full bg-[#84CC16]" />}
            </button>

            {/* Compare Quick Trigger (when apps are queued) */}
            {compareApps.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  if (compareApps.length >= 2) {
                    setIsCompareModalOpen(true);
                  }
                }}
                disabled={compareApps.length < 2}
                className={`flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border transition-all shadow-2xs ${
                  compareApps.length >= 2
                    ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-[#84CC16] border-emerald-300 dark:border-emerald-700 hover:bg-emerald-100'
                    : 'bg-white dark:bg-[#0F1B33] text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-700'
                }`}
                title={compareApps.length < 2 ? t('compare.selectMore') : 'Open side-by-side comparison'}
              >
                <Scale className="w-3.5 h-3.5" />
                <span>{t('compare.btn', { count: compareApps.length })}</span>
              </button>
            )}

            {/* Bulk Install Toggle */}
            <button
              type="button"
              onClick={() => {
                if (isBulkMode) {
                  handleExitBulkMode();
                } else {
                  setIsBulkMode(true);
                }
              }}
              className={`flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border transition-all shadow-2xs ${
                isBulkMode
                  ? 'bg-[#0A58CA] dark:bg-[#84CC16] text-white dark:text-slate-950 border-[#0A58CA] dark:border-[#84CC16]'
                  : 'bg-white dark:bg-[#0F1B33] text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-[#0A58CA] dark:hover:border-[#84CC16]'
              }`}
              title="Select multiple apps to install together"
            >
              <CheckSquare className="w-3.5 h-3.5" />
              <span>{isBulkMode ? t('cat.bulkCancel') : t('cat.bulkMode')}</span>
            </button>

            {/* Sort Dropdown */}
            <div className="flex items-center gap-1.5 bg-white dark:bg-[#0F1B33] border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-1.5 shadow-2xs">
              <ArrowUpDown className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <label htmlFor="sort-select" className="text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
                {t('cat.sortBy')}
              </label>
              <select
                id="sort-select"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as 'popular' | 'newest' | 'rating' | 'name')}
                className="text-xs font-semibold text-slate-800 dark:text-slate-200 bg-transparent outline-none cursor-pointer"
              >
                <option value="popular" className="dark:bg-[#0F1B33]">{t('cat.sortPopular')}</option>
                <option value="newest" className="dark:bg-[#0F1B33]">{t('cat.sortNewest')}</option>
                <option value="rating" className="dark:bg-[#0F1B33]">{t('cat.sortRating')}</option>
                <option value="name" className="dark:bg-[#0F1B33]">{t('cat.sortName')}</option>
              </select>
            </div>
          </div>
        </div>

        {/* Recommended for You: Personalized Section based on workspace installed apps & business industry tags */}
        <RecommendedAppsSection
          apps={apps}
          installedAppIds={installedAppIds}
          workspace={workspace}
          onViewDetails={onViewDetails}
          onToggleInstall={onToggleInstall}
          onFilterRecommended={() => setShowOnlyRecommended((prev) => !prev)}
          isRecommendedFilterActive={showOnlyRecommended}
          notifiedAppIds={notifiedAppIds}
          onNotifyMe={onNotifyMe}
        />

        {/* Main 2-Column Layout: Sidebar Filters + App Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar Area: Recently Viewed + Filters */}
          <div
            className={`lg:col-span-1 space-y-6 ${
              mobileFilterOpen
                ? 'block fixed inset-0 z-50 p-6 bg-white dark:bg-[#070D1D] overflow-y-auto lg:p-0 lg:bg-transparent lg:z-auto'
                : 'hidden lg:block'
            } lg:sticky lg:top-24 lg:self-start lg:max-h-[calc(100vh-7rem)] lg:overflow-y-auto lg:overscroll-contain lg:pr-1 [scrollbar-width:thin]`}
          >
            {mobileFilterOpen && (
              <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800 lg:hidden mb-4">
                <span className="font-bold text-slate-900 dark:text-white">Filter Marketplace</span>
                <button
                  onClick={() => setMobileFilterOpen(false)}
                  className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            )}

            {/* Recently Viewed Sidebar Section */}
            <div className="bg-white dark:bg-[#0F1B33] rounded-2xl border border-slate-200/90 dark:border-slate-800 p-5 shadow-xs space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-[#0A58CA] dark:text-[#84CC16]" />
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white">
                    {t('cat.recentlyViewedTools')}
                  </span>
                  <span className="text-[10px] bg-blue-50 dark:bg-blue-950/60 text-[#0A58CA] dark:text-[#84CC16] font-mono font-bold px-1.5 py-0.2 rounded-md">
                    {recentlyViewedApps.length}
                  </span>
                </div>
                {recentlyViewedApps.length > 0 && (
                  <button
                    onClick={onClearRecentlyViewed}
                    className="text-[11px] text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 font-medium flex items-center gap-0.5 transition-colors"
                    title="Clear history"
                  >
                    <Trash2 className="w-3 h-3" /> {t('nav.clearAll')}
                  </button>
                )}
              </div>

              {recentlyViewedApps.length === 0 ? (
                <div className="py-4 text-center text-slate-400 text-xs space-y-1">
                  <Clock className="w-5 h-5 mx-auto text-slate-300 dark:text-slate-600" />
                  <p className="font-semibold text-slate-700 dark:text-slate-300 text-xs">{t('nav.noRecentApps')}</p>
                  <p className="text-[11px] text-slate-400 dark:text-slate-500">
                    {t('cat.recentSubtitle')}
                  </p>
                </div>
              ) : (
                <div className="space-y-1.5">
                  {recentlyViewedApps.map((recentApp) => (
                    <button
                      key={recentApp.id}
                      onClick={() => onViewDetails(recentApp)}
                      className="w-full text-left p-2 rounded-xl border border-slate-100 dark:border-slate-800 hover:border-[#0A58CA]/40 dark:hover:border-[#0A58CA]/60 hover:bg-blue-50/40 dark:hover:bg-[#142344] transition-all flex items-center justify-between gap-2 group"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <div className="w-8 h-8 rounded-lg bg-slate-50 dark:bg-[#152342] border border-slate-200 dark:border-slate-700 p-1 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                          <DynamicIcon name={recentApp.iconName} className="w-5 h-5" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-slate-900 dark:text-white group-hover:text-[#0A58CA] dark:group-hover:text-[#84CC16] truncate transition-colors">
                            {recentApp.name}
                          </p>
                          <div className="text-[10px] text-slate-500 dark:text-slate-400 flex items-center gap-1 truncate">
                            <span>{tCategory(recentApp.category)}</span>
                            <span>·</span>
                            <span className="font-semibold text-slate-700 dark:text-slate-300">
                              {formatAppPrice(recentApp.pricing)}
                            </span>
                          </div>
                        </div>
                      </div>
                      <ChevronRight className="w-3.5 h-3.5 text-slate-300 dark:text-slate-600 group-hover:text-[#0A58CA] dark:group-hover:text-[#84CC16] group-hover:translate-x-0.5 transition-all shrink-0" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Filter Controls Box */}
            <div className="bg-white dark:bg-[#0F1B33] rounded-2xl border border-slate-200/90 dark:border-slate-800 p-5 shadow-xs space-y-6">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white">{t('cat.filtersTitle')}</span>
                {hasActiveFilters && (
                  <button
                    onClick={resetAllFilters}
                    className="text-xs text-[#0A58CA] dark:text-[#84CC16] font-semibold hover:underline flex items-center gap-1"
                  >
                    <RotateCcw className="w-3 h-3" /> {t('cat.resetFilters')}
                  </button>
                )}
              </div>

              {/* Recommended Matches Quick Toggle */}
              <div className="p-3 bg-gradient-to-br from-blue-50/80 via-white to-emerald-50/60 dark:from-blue-950/40 dark:via-[#0F1B33] dark:to-emerald-950/20 rounded-xl border border-blue-200/90 dark:border-blue-900/60 shadow-2xs">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <Sparkles className="w-3.5 h-3.5 text-[#0A58CA] dark:text-[#84CC16] shrink-0" />
                    <span className="text-xs font-bold text-slate-900 dark:text-white truncate">
                      {t('cat.recommendedFilter')}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowOnlyRecommended(!showOnlyRecommended)}
                    className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                      showOnlyRecommended ? 'bg-[#0A58CA] dark:bg-[#84CC16]' : 'bg-slate-300 dark:bg-slate-700'
                    }`}
                    role="switch"
                    aria-checked={showOnlyRecommended}
                    title="Toggle personalized recommendations filter"
                  >
                    <span
                      aria-hidden="true"
                      className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-sm ring-0 transition duration-200 ease-in-out ${
                        showOnlyRecommended ? 'translate-x-4' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>
                <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-1.5 leading-tight">
                  Curated for your {workspace?.industry || 'Retail and Supermarkets'} stack and connected tools.
                </p>
              </div>

              {/* Product Type Filter */}
              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-200 block mb-2">Product Type</label>
                <div className="space-y-1.5">
                  {[
                    { id: 'all', label: 'All Products' },
                    { id: 'addon', label: 'Add-ons & Modules' },
                    { id: 'integration', label: 'Third-Party Integrations' },
                    { id: 'industry_solution', label: 'Industry Suites' },
                    { id: 'ai_tool', label: 'AI Business Tools' },
                  ].map((item) => (
                    <button
                      key={item.id}
                      onClick={() => setSelectedProductType(item.id)}
                      className={`w-full text-left px-2.5 py-1.5 text-xs rounded-lg transition-colors flex items-center justify-between ${
                        selectedProductType === item.id
                          ? 'bg-blue-50 dark:bg-blue-950/60 font-bold text-[#0A58CA] dark:text-[#84CC16]'
                          : 'text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/60'
                      }`}
                    >
                      <span>{item.label}</span>
                      {selectedProductType === item.id && (
                        <span className="w-1.5 h-1.5 rounded-full bg-[#84CC16]" />
                      )}
                    </button>
                  ))}
                </div>
              </div>

              {/* Billing Cadence Filter */}
              <div className="p-3 bg-slate-50 dark:bg-[#0B152B] rounded-xl border border-slate-200/80 dark:border-slate-800">
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-bold text-slate-800 dark:text-slate-200">
                    {t('billing.cadence')}
                  </label>
                  <span className="text-[10px] font-bold text-emerald-700 dark:text-[#84CC16] bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 px-1.5 py-0.2 rounded">
                    -20% Yearly
                  </span>
                </div>
                <BillingCycleSwitcher size="sm" variant="segmented" className="w-full justify-center" />
                <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-2 leading-tight">
                  {billingCycle === 'yearly'
                    ? '20% discount automatically applied to all subscription apps.'
                    : 'Switch to yearly to save 20% on all tool subscriptions.'}
                </p>
              </div>

              {/* Pricing Filter */}
              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-200 block mb-2">Pricing Model</label>
                <div className="space-y-1.5">
                  {[
                    { id: 'all', label: 'All Pricing Models' },
                    { id: 'included', label: 'Included in Core Plan' },
                    { id: 'subscription', label: 'Monthly Subscription' },
                    { id: 'usage', label: 'Usage / Transaction Based' },
                  ].map((p) => (
                    <button
                      key={p.id}
                      onClick={() => setSelectedPricing(p.id)}
                      className={`w-full text-left px-2.5 py-1.5 text-xs rounded-lg transition-colors flex items-center justify-between ${
                        selectedPricing === p.id
                          ? 'bg-blue-50 dark:bg-blue-950/60 font-bold text-[#0A58CA] dark:text-[#84CC16]'
                          : 'text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/60'
                      }`}
                    >
                      <span>{p.label}</span>
                      {selectedPricing === p.id && (
                        <span className="w-1.5 h-1.5 rounded-full bg-[#84CC16]" />
                      )}
                    </button>
                  ))}
                </div>
              </div>

              {/* Availability Filter */}
              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-200 block mb-2">Availability Status</label>
                <div className="space-y-1.5">
                  {[
                    { id: 'all', label: 'All Listings' },
                    { id: 'available', label: 'Available Now' },
                    { id: 'upcoming', label: 'Coming Soon / In Beta' },
                  ].map((av) => (
                    <button
                      key={av.id}
                      onClick={() => setSelectedAvailability(av.id)}
                      className={`w-full text-left px-2.5 py-1.5 text-xs rounded-lg transition-colors flex items-center justify-between ${
                        selectedAvailability === av.id
                          ? 'bg-blue-50 dark:bg-blue-950/60 font-bold text-[#0A58CA] dark:text-[#84CC16]'
                          : 'text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/60'
                      }`}
                    >
                      <span>{av.label}</span>
                      {selectedAvailability === av.id && (
                        <span className="w-1.5 h-1.5 rounded-full bg-[#84CC16]" />
                      )}
                    </button>
                  ))}
                </div>
              </div>

              {/* Categories Quick Filter */}
              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-200 block mb-2">Category Filter</label>
                <div className="max-h-48 overflow-y-auto space-y-1 pr-1 text-xs">
                  <button
                    onClick={() => onSelectCategory(null)}
                    className={`w-full text-left px-2 py-1 rounded ${
                      selectedCategory === null
                        ? 'font-bold text-[#0A58CA] dark:text-[#84CC16] bg-blue-50 dark:bg-blue-950/50'
                        : 'text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/60'
                    }`}
                  >
                    All Categories
                  </button>
                  {CATEGORIES.map((c) => (
                    <button
                      key={c.id}
                      onClick={() => onSelectCategory(c.name)}
                      className={`w-full text-left px-2 py-1 rounded truncate ${
                        selectedCategory === c.name
                          ? 'font-bold text-[#0A58CA] dark:text-[#84CC16] bg-blue-50 dark:bg-blue-950/50'
                          : 'text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/60'
                      }`}
                    >
                      {c.name}
                    </button>
                  ))}
                </div>
              </div>

              {mobileFilterOpen && (
                <button
                  onClick={() => setMobileFilterOpen(false)}
                  className="w-full py-2.5 bg-[#0A58CA] text-white rounded-xl text-xs font-semibold"
                >
                  Apply Filters ({sortedApps.length} Results)
                </button>
              )}
            </div>
          </div>

          {/* Right Area: Results Grid / List */}
          <div className="lg:col-span-3 space-y-4">
            {/* Active Filters Pill Bar */}
            {hasActiveFilters && (
              <div className="flex flex-wrap items-center gap-2 p-3 bg-white dark:bg-[#0F1B33] rounded-xl border border-slate-200 dark:border-slate-800 text-xs">
                <span className="text-slate-400 dark:text-slate-500 font-medium">Active filters:</span>
                {searchQuery && (
                  <span className="inline-flex items-center gap-1 bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 px-2 py-0.5 rounded-md">
                    &ldquo;{searchQuery}&rdquo;
                  </span>
                )}
                {selectedCategory && (
                  <span className="inline-flex items-center gap-1 bg-blue-50 dark:bg-blue-950/60 text-[#0A58CA] dark:text-[#84CC16] px-2 py-0.5 rounded-md">
                    {selectedCategory}
                    <button onClick={() => onSelectCategory(null)}>
                      <X className="w-3 h-3 hover:text-slate-900 dark:hover:text-white" />
                    </button>
                  </span>
                )}
                {selectedProductType !== 'all' && (
                  <span className="inline-flex items-center gap-1 bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 px-2 py-0.5 rounded-md">
                    Type: {selectedProductType}
                    <button onClick={() => setSelectedProductType('all')}>
                      <X className="w-3 h-3 hover:text-slate-900 dark:hover:text-white" />
                    </button>
                  </span>
                )}
                {selectedPricing !== 'all' && (
                  <span className="inline-flex items-center gap-1 bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 px-2 py-0.5 rounded-md">
                    Pricing: {selectedPricing}
                    <button onClick={() => setSelectedPricing('all')}>
                      <X className="w-3 h-3 hover:text-slate-900 dark:hover:text-white" />
                    </button>
                  </span>
                )}
                <button
                  onClick={resetAllFilters}
                  className="text-xs text-[#0A58CA] dark:text-[#84CC16] font-semibold hover:underline ml-auto"
                >
                  Clear all
                </button>
              </div>
            )}

            {/* 20% Annual Subscription Savings Banner */}
            {billingCycle === 'yearly' ? (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-xl text-xs text-emerald-900 dark:text-emerald-200">
                <div className="flex items-center gap-2">
                  <span className="p-1 rounded-md bg-emerald-100 dark:bg-emerald-900/60 text-emerald-700 dark:text-[#84CC16]">
                    <Sparkles className="w-3.5 h-3.5" />
                  </span>
                  <span className="font-semibold">{t('billing.saveBanner')}</span>
                </div>
                <div className="flex items-center gap-2 self-end sm:self-auto">
                  <span className="font-black text-[10px] tracking-wider uppercase bg-[#84CC16] text-slate-950 px-2 py-0.5 rounded-full">
                    20% Discount Active
                  </span>
                  <button
                    onClick={() => setBillingCycle('monthly')}
                    className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 hover:underline"
                  >
                    Switch to Monthly
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 bg-blue-50/70 dark:bg-blue-950/40 border border-blue-200/80 dark:border-blue-900/60 rounded-xl text-xs text-blue-950 dark:text-blue-200">
                <div className="flex items-center gap-2">
                  <span className="p-1 rounded-md bg-blue-100 dark:bg-blue-900/60 text-[#0A58CA] dark:text-[#84CC16]">
                    <Sparkles className="w-3.5 h-3.5" />
                  </span>
                  <span>{t('billing.saveBannerCta')}</span>
                </div>
                <button
                  onClick={() => setBillingCycle('yearly')}
                  className="inline-flex items-center gap-1 font-bold text-xs text-[#0A58CA] dark:text-[#84CC16] hover:underline self-end sm:self-auto cursor-pointer"
                >
                  <span>Switch to Yearly (-20%)</span>
                  <span>→</span>
                </button>
              </div>
            )}

            {/* Results Count Indicator + Bulk Selection Controls */}
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400 px-1">
              <span>
                {t('cat.showingTools', { count: sortedApps.length })}
              </span>

              {!isBulkMode && selectableFilteredApps.length > 0 && (
                <button
                  type="button"
                  onClick={() => setIsBulkMode(true)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0A58CA] dark:text-[#84CC16] hover:underline"
                >
                  <CheckSquare className="w-3.5 h-3.5" />
                  <span>{t('cat.bulkSelectPrompt')}</span>
                </button>
              )}
            </div>

            {/* Bulk Selection Toolbar */}
            {isBulkMode && (
              <div className="p-3.5 bg-white dark:bg-[#0F1B33] border-2 border-[#0A58CA]/40 dark:border-[#84CC16]/40 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
                <div className="flex items-center gap-2.5">
                  <span className="w-8 h-8 rounded-lg bg-blue-50 dark:bg-blue-950/70 text-[#0A58CA] dark:text-[#84CC16] flex items-center justify-center shrink-0">
                    <Layers className="w-4 h-4" />
                  </span>
                  <div>
                    <p className="text-xs font-bold text-slate-900 dark:text-white">
                      {t('cat.bulkMode')} · {t('cat.bulkSelectedCount', { count: activeSelectedApps.length })}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      {t('cat.bulkSelectPrompt')}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {selectableFilteredApps.length > 0 && (
                    <button
                      type="button"
                      onClick={handleSelectAllAvailable}
                      className="px-2.5 py-1.5 text-xs font-semibold text-[#0A58CA] dark:text-[#84CC16] bg-blue-50 dark:bg-blue-950/60 hover:bg-blue-100 dark:hover:bg-blue-900/60 rounded-lg transition-colors"
                    >
                      {t('cat.bulkSelectAllAvailable', { count: selectableFilteredApps.length })}
                    </button>
                  )}
                  {activeSelectedApps.length > 0 && (
                    <button
                      type="button"
                      onClick={handleDeselectAll}
                      className="px-2.5 py-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
                    >
                      {t('cat.bulkDeselectAll')}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleExitBulkMode}
                    className="px-2.5 py-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white rounded-lg transition-colors"
                  >
                    {t('cat.bulkCancel')}
                  </button>
                </div>
              </div>
            )}

            {/* Empty State */}
            {sortedApps.length === 0 ? (
              <div className="bg-white dark:bg-[#0F1B33] rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-12 text-center space-y-4">
                <div className="w-12 h-12 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-400 mx-auto flex items-center justify-center">
                  <SearchX className="w-6 h-6" />
                </div>
                <div className="max-w-md mx-auto">
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">{t('cat.noMatchTitle')}</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    {t('cat.noMatchDesc')}
                  </p>
                </div>
                <button
                  onClick={resetAllFilters}
                  className="inline-flex items-center gap-1 px-4 py-2 text-xs font-semibold text-[#0A58CA] dark:text-[#84CC16] bg-blue-50 dark:bg-blue-950/60 hover:bg-blue-100 dark:hover:bg-blue-900/60 rounded-lg transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{t('cat.resetAllFilters')}</span>
                </button>
              </div>
            ) : (
              <>
                <div
                  className={
                    viewMode === 'grid'
                      ? 'grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5'
                      : 'space-y-4'
                  }
                >
                  {sortedApps
                    .slice((startPage - 1) * CATALOGUE_PAGE_SIZE, endPage * CATALOGUE_PAGE_SIZE)
                    .map((app) => (
                      <AppCard
                        key={app.id}
                        app={app}
                        isInstalled={installedAppIds.includes(app.id)}
                        onViewDetails={onViewDetails}
                        onToggleInstall={onToggleInstall}
                        isNotified={notifiedAppIds.includes(app.id)}
                        onNotifyMe={onNotifyMe}
                        selectionMode={isBulkMode}
                        isSelected={selectedAppIds.includes(app.id)}
                        onToggleSelect={handleToggleSelectApp}
                        isCompared={compareAppIds.includes(app.id)}
                        onToggleCompare={handleToggleCompare}
                        compareDisabled={compareAppIds.length >= 3}
                        isInCart={cartAppIds.includes(app.id)}
                        onToggleCart={onToggleCart}
                        compatibilityReport={compatibilityByAppId.get(app.id)}
                      />
                    ))}
                </div>

                <PaginationControls
                  startPage={startPage}
                  endPage={endPage}
                  totalPages={Math.max(1, Math.ceil(sortedApps.length / CATALOGUE_PAGE_SIZE))}
                  loadMoreLabel="Load More Products"
                  onLoadMore={() =>
                    setEndPage((prev) =>
                      Math.min(Math.max(1, Math.ceil(sortedApps.length / CATALOGUE_PAGE_SIZE)), prev + 1)
                    )
                  }
                  onGoToPage={(page) => {
                    setStartPage(page);
                    setEndPage(page);
                  }}
                />
              </>
            )}
          </div>
        </div>
      </div>

      {/* Floating Bulk Install Action Bar */}
      {isBulkMode && activeSelectedApps.length > 0 && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-2rem)] max-w-3xl bg-slate-900 dark:bg-[#0B152B] text-white border border-slate-700 dark:border-[#84CC16]/50 rounded-2xl shadow-2xl px-4 py-3.5 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-in slide-in-from-bottom-4 duration-200">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex -space-x-2 shrink-0">
              {activeSelectedApps.slice(0, 4).map((app) => (
                <div
                  key={app.id}
                  className="w-8 h-8 rounded-lg bg-white dark:bg-[#132345] border-2 border-slate-900 dark:border-[#0B152B] p-1 flex items-center justify-center"
                  title={app.name}
                >
                  <DynamicIcon name={app.iconName} className="w-5 h-5" />
                </div>
              ))}
              {activeSelectedApps.length > 4 && (
                <div className="w-8 h-8 rounded-lg bg-slate-800 border-2 border-slate-900 text-[11px] font-bold flex items-center justify-center">
                  +{activeSelectedApps.length - 4}
                </div>
              )}
            </div>

            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs sm:text-sm font-bold text-white">
                  {t('cat.bulkSelectedCount', { count: activeSelectedApps.length })}
                </span>
                {bulkMonthlyEstimateNgn > 0 && (
                  <span className="text-[11px] font-semibold text-[#84CC16] bg-white/10 px-2 py-0.5 rounded-md">
                    +{formatMoney(bulkMonthlyEstimateNgn)} / mo
                  </span>
                )}
              </div>
              <p className="text-[11px] text-slate-300 truncate max-w-md">
                {activeSelectedApps.map((a) => a.name).join(', ')}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0 self-end sm:self-auto">
            <button
              type="button"
              onClick={handleDeselectAll}
              disabled={isBulkInstalling}
              className="px-3 py-2 text-xs font-semibold text-slate-300 hover:text-white hover:bg-white/10 rounded-xl transition-colors"
            >
              {t('cat.bulkDeselectAll')}
            </button>
            {onBulkAddToCart && (
              <button
                type="button"
                onClick={handleBulkAddToCartClick}
                disabled={isBulkInstalling}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-white bg-white/10 hover:bg-white/20 border border-white/20 rounded-xl transition-all disabled:opacity-60 cursor-pointer"
              >
                <ShoppingCart className="w-3.5 h-3.5 text-[#84CC16]" />
                <span>Add to Cart</span>
              </button>
            )}
            <button
              type="button"
              onClick={handleExecuteBulkInstall}
              disabled={isBulkInstalling}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-slate-950 bg-[#84CC16] hover:bg-[#95DF22] rounded-xl shadow-md transition-all disabled:opacity-75 cursor-pointer"
            >
              {isBulkInstalling ? (
                <>
                  <span className="w-3.5 h-3.5 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
                  <span>{t('cat.bulkInstalling')}</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{t('cat.bulkInstallBtn', { count: activeSelectedApps.length })}</span>
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {/* Floating Side-by-Side Comparison Tray */}
      {!isBulkMode && compareApps.length > 0 && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-2rem)] max-w-4xl bg-white dark:bg-[#0B152B] text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 rounded-2xl shadow-2xl px-4 py-3 sm:px-5 flex flex-col md:flex-row md:items-center justify-between gap-3 animate-in slide-in-from-bottom-4 duration-200">
          <div className="flex items-center gap-3 flex-wrap min-w-0">
            <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#0A58CA] dark:text-[#84CC16] shrink-0">
              <Scale className="w-4 h-4" />
              <span>{t('compare.title')}</span>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              {compareApps.map((app) => (
                <div
                  key={app.id}
                  className="inline-flex items-center gap-2 bg-slate-100 dark:bg-[#132345] border border-slate-200 dark:border-slate-700 rounded-xl pl-2 pr-1.5 py-1 text-xs"
                >
                  <DynamicIcon name={app.iconName} className="w-4 h-4 shrink-0" />
                  <span className="font-semibold text-slate-800 dark:text-slate-100 max-w-[130px] truncate">
                    {app.name}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleRemoveCompareApp(app.id)}
                    className="p-0.5 text-slate-400 hover:text-rose-500 rounded-md transition-colors"
                    aria-label={`Remove ${app.name}`}
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}

              {compareApps.length < 3 && (
                <span className="text-[11px] text-slate-400 dark:text-slate-500 border border-dashed border-slate-300 dark:border-slate-700 rounded-xl px-2.5 py-1">
                  {compareApps.length === 1
                    ? '+ Select 1 or 2 more apps'
                    : '+ Optional 3rd app'}
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0 self-end md:self-auto">
            <button
              type="button"
              onClick={handleClearCompare}
              className="px-3 py-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white rounded-xl transition-colors"
            >
              {t('compare.clear')}
            </button>
            <button
              type="button"
              onClick={() => setIsCompareModalOpen(true)}
              disabled={compareApps.length < 2}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-[#0A58CA] hover:bg-[#07419A] rounded-xl shadow-xs transition-all disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
            >
              <Scale className="w-3.5 h-3.5" />
              <span>{t('compare.btn', { count: compareApps.length })}</span>
            </button>
          </div>
        </div>
      )}

      {/* Side-by-Side Comparison Modal */}
      <AppComparisonModal
        isOpen={isCompareModalOpen}
        apps={compareApps}
        installedAppIds={installedAppIds}
        notifiedAppIds={notifiedAppIds}
        onClose={() => setIsCompareModalOpen(false)}
        onRemoveApp={handleRemoveCompareApp}
        onClearAll={handleClearCompare}
        onToggleInstall={onToggleInstall}
        onNotifyMe={onNotifyMe}
        onViewDetails={onViewDetails}
      />
    </section>
  );
};
