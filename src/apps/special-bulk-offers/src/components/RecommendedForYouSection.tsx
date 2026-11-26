import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence, LayoutGroup } from 'motion/react';
import { useMsmeBooks } from '../context/MsmeBooksContext';
import { useLanguage } from '../context/LanguageContext';
import { BusinessModule } from '../types';
import { ModuleIcon, isCustomLogoIcon } from './ModuleIcon';
import { ModuleTierBadge } from './ModuleTierBadge';
import { isCoreModule } from '../utils/moduleTierHelper';
import { formatCurrency, convertFromNGN, getTierForCount, getPaidAddonCount } from '../utils/pricingEngine';
import { getDirectDependencies } from '../utils/moduleDependencies';
import { computeRatingSummary, getModuleReviews } from '../data/moduleReviews';
import { BulkDiscountProgressBar } from './BulkDiscountProgressBar';
import {
  Sparkles,
  Plus,
  RefreshCw,
  ArrowUpRight,
  Star,
  CheckCircle2,
  Layers,
  ShoppingBag,
} from 'lucide-react';

interface RecommendedEntry {
  module: BusinessModule;
  reasonLabel: string;
  sourceCategoryId: string;
  score: number;
}

const COMPLEMENTARY_CATEGORIES: Record<string, string[]> = {
  accounting: ['tax_compliance', 'payment_gateways', 'documents'],
  pos: ['inventory', 'accounting', 'payment_gateways'],
  inventory: ['pos', 'purchasing', 'ecommerce'],
  sales_crm: ['marketing', 'apps_integrations', 'accounting', 'payment_gateways'],
  purchasing: ['inventory', 'accounting'],
  ecommerce: ['payment_gateways', 'inventory', 'marketing', 'apps_integrations'],
  operations: ['hrm_talent', 'documents', 'accounting'],
  industry: ['accounting', 'inventory', 'pos'],
  marketing: ['sales_crm', 'apps_integrations', 'ecommerce'],
  subscriptions: ['accounting', 'payment_gateways'],
  helpdesk: ['sales_crm', 'apps_integrations', 'operations'],
  documents: ['accounting', 'operations', 'apps_integrations'],
  manufacturing_mrp: ['inventory', 'purchasing', 'accounting'],
  hrm_talent: ['operations', 'accounting'],
  integrations_ai: ['apps_integrations', 'accounting', 'ecommerce'],
  tax_compliance: ['accounting', 'pos'],
  payment_gateways: ['ecommerce', 'accounting', 'sales_crm'],
  apps_integrations: ['integrations_ai', 'sales_crm', 'marketing', 'documents'],
};

const MAX_VISIBLE_CARDS = 4;

export const RecommendedForYouSection: React.FC = () => {
  const { t, getCategoryTranslation } = useLanguage();
  const {
    modules,
    categories,
    selectedModuleIds,
    toggleModule,
    billingCycle,
    selectedCurrency,
    bulkTiers,
    setInspectingModule,
  } = useMsmeBooks();

  const [focusedCartCatId, setFocusedCartCatId] = useState<string>('all');
  const [rotationOffset, setRotationOffset] = useState<number>(0);

  const selectedSet = useMemo(() => new Set(selectedModuleIds), [selectedModuleIds]);

  const categoryNameMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const c of categories) {
      map.set(c.id, getCategoryTranslation(c.id).name || c.name);
    }
    return map;
  }, [categories, getCategoryTranslation]);

  // Categories currently present in the user's cart, ranked by module count
  const cartCategoryStats = useMemo(() => {
    const counts = new Map<string, number>();
    for (const mod of modules) {
      if (mod.active && selectedSet.has(mod.id)) {
        counts.set(mod.categoryId, (counts.get(mod.categoryId) || 0) + 1);
      }
    }
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([categoryId, count]) => ({
        categoryId,
        count,
        label: categoryNameMap.get(categoryId) || categoryId,
      }));
  }, [modules, selectedSet, categoryNameMap]);

  const effectiveFilterCatId = useMemo(() => {
    if (focusedCartCatId === 'all') return 'all';
    const stillInCart = cartCategoryStats.some((c) => c.categoryId === focusedCartCatId);
    return stillInCart ? focusedCartCatId : 'all';
  }, [focusedCartCatId, cartCategoryStats]);

  // Build ranked candidate recommendations based on cart categories
  const candidatePool = useMemo<RecommendedEntry[]>(() => {
    const activeModules = modules.filter((m) => m.active && !selectedSet.has(m.id));
    if (cartCategoryStats.length === 0) {
      return [];
    }

    const activeCartCats =
      effectiveFilterCatId === 'all'
        ? cartCategoryStats
        : cartCategoryStats.filter((c) => c.categoryId === effectiveFilterCatId);

    const cartCatIdSet = new Set(activeCartCats.map((c) => c.categoryId));
    const cartModules = modules.filter((m) => selectedSet.has(m.id));

    // Identify direct prerequisites of modules in the cart that aren't added yet
    const missingPrereqIds = new Set<string>();
    for (const cm of cartModules) {
      for (const depId of getDirectDependencies(cm, modules)) {
        if (!selectedSet.has(depId)) {
          missingPrereqIds.add(depId);
        }
      }
    }

    const scored: RecommendedEntry[] = [];

    for (const mod of activeModules) {
      let score = 0;
      let reasonLabel = '';
      let sourceCategoryId = mod.categoryId;

      const inSameCartCat = cartCatIdSet.has(mod.categoryId);
      const isDirectPrereq = missingPrereqIds.has(mod.id);

      if (inSameCartCat) {
        const catCount =
          activeCartCats.find((c) => c.categoryId === mod.categoryId)?.count || 1;
        score += 100 + catCount * 15;
        const catTitle = categoryNameMap.get(mod.categoryId) || mod.category;
        reasonLabel = `Matches your ${catTitle} selection`;
      } else if (isDirectPrereq) {
        score += 88;
        sourceCategoryId = mod.categoryId;
        reasonLabel = 'Recommended dependency for your cart';
      } else {
        // Check if this module's category complements any category in the cart
        let matchedCompSource: string | null = null;
        for (const c of activeCartCats) {
          const compList = COMPLEMENTARY_CATEGORIES[c.categoryId] || [];
          const idx = compList.indexOf(mod.categoryId);
          if (idx !== -1) {
            const compScore = 65 - idx * 8 + c.count * 4;
            if (compScore > score) {
              score = compScore;
              matchedCompSource = c.categoryId;
            }
          }
        }
        if (matchedCompSource) {
          const sourceTitle = categoryNameMap.get(matchedCompSource) || matchedCompSource;
          sourceCategoryId = matchedCompSource;
          reasonLabel = `Pairs well with ${sourceTitle}`;
        }
      }

      if (score <= 0) continue;

      if (mod.isPopular) score += 12;
      if (isCoreModule(mod)) score += 6;
      if (mod.badge === 'New') score += 4;

      scored.push({
        module: mod,
        reasonLabel,
        sourceCategoryId,
        score,
      });
    }

    scored.sort((a, b) => b.score - a.score);

    // Interleave across cart categories when viewing "all" so no single large category dominates all 4 slots
    if (effectiveFilterCatId === 'all' && activeCartCats.length > 1) {
      const sameCatBuckets = new Map<string, RecommendedEntry[]>();
      const otherEntries: RecommendedEntry[] = [];

      for (const entry of scored) {
        if (cartCatIdSet.has(entry.module.categoryId)) {
          const list = sameCatBuckets.get(entry.module.categoryId) || [];
          list.push(entry);
          sameCatBuckets.set(entry.module.categoryId, list);
        } else {
          otherEntries.push(entry);
        }
      }

      const interleaved: RecommendedEntry[] = [];
      const bucketLists = activeCartCats
        .map((c) => sameCatBuckets.get(c.categoryId) || [])
        .filter((l) => l.length > 0);

      let round = 0;
      while (interleaved.length < 16) {
        let pushedAny = false;
        for (const list of bucketLists) {
          if (round < list.length) {
            interleaved.push(list[round]);
            pushedAny = true;
          }
        }
        if (!pushedAny) break;
        round++;
      }

      return [...interleaved, ...otherEntries].slice(0, 16);
    }

    return scored.slice(0, 16);
  }, [modules, selectedSet, cartCategoryStats, effectiveFilterCatId, categoryNameMap]);

  const visibleEntries = useMemo(() => {
    if (candidatePool.length <= MAX_VISIBLE_CARDS) return candidatePool;
    const start = (rotationOffset * MAX_VISIBLE_CARDS) % candidatePool.length;
    const slice: RecommendedEntry[] = [];
    for (let i = 0; i < MAX_VISIBLE_CARDS; i++) {
      slice.push(candidatePool[(start + i) % candidatePool.length]);
    }
    return slice;
  }, [candidatePool, rotationOffset]);

  // Only paid add-on modules count toward bulk discount tiers (free core modules are excluded)
  const selectedCartModules = useMemo(
    () => modules.filter((m) => selectedSet.has(m.id)),
    [modules, selectedSet]
  );
  const paidSelectedCount = useMemo(
    () => getPaidAddonCount(selectedCartModules),
    [selectedCartModules]
  );
  const freeSelectedCount = Math.max(0, selectedCartModules.length - paidSelectedCount);

  // Projected bundle tier if the user adds 1 more paid add-on module
  const nextCount = paidSelectedCount + 1;
  const projectedTier = getTierForCount(nextCount, bulkTiers);
  const currentTier = getTierForCount(paidSelectedCount, bulkTiers);
  const nextTier =
    bulkTiers.find(
      (tier) =>
        tier.minModules > paidSelectedCount &&
        tier.discountPercentage > currentTier.discountPercentage
    ) || bulkTiers.find((tier) => tier.minModules > paidSelectedCount);

  return (
    <section
      id="recommended-for-you"
      aria-label="Recommended modules based on your cart"
      className="py-8 bg-white dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 transition-colors duration-200"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/75 p-5 sm:p-6 space-y-5">
          {/* Header Row */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-blue-700 dark:text-lime-400">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Recommended for You</span>
                </span>
                {cartCategoryStats.length > 0 && (
                  <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    · Tailored to {cartCategoryStats.length}{' '}
                    {cartCategoryStats.length === 1 ? 'category' : 'categories'} in your cart
                  </span>
                )}
              </div>
              <h3 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                {cartCategoryStats.length > 0
                  ? 'Complete Your Stack From Matching Categories'
                  : 'Build Your Stack to Unlock Personalized Suggestions'}
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                {cartCategoryStats.length > 0 ? (
                  nextTier ? (
                    <>
                      Add {nextTier.minModules - paidSelectedCount} more paid{' '}
                      {nextTier.minModules - paidSelectedCount === 1 ? 'add-on' : 'add-ons'} to unlock{' '}
                      <strong className="text-blue-700 dark:text-lime-400">
                        {nextTier.discountPercentage}% bulk bundle savings
                      </strong>
                      {freeSelectedCount > 0 ? ' (free core modules do not count toward tiers).' : '.'}
                    </>
                  ) : (
                    <>
                      Maximum{' '}
                      <strong className="text-lime-600 dark:text-lime-400">
                        {currentTier.discountPercentage}% bulk discount
                      </strong>{' '}
                      active across eligible recurring modules.
                    </>
                  )
                ) : (
                  'Select any module in the marketplace below and matching add-ons from your chosen categories will appear here automatically.'
                )}
              </p>
            </div>

            {/* Right Controls: Category Filter Tabs & Cycle Button */}
            {cartCategoryStats.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                {cartCategoryStats.length > 1 && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setFocusedCartCatId('all');
                        setRotationOffset(0);
                      }}
                      className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                        effectiveFilterCatId === 'all'
                          ? 'bg-blue-700 text-white shadow-2xs'
                          : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-blue-400'
                      }`}
                    >
                      All Cart Categories
                    </button>
                    {cartCategoryStats.slice(0, 4).map((cat) => (
                      <button
                        key={cat.categoryId}
                        type="button"
                        onClick={() => {
                          setFocusedCartCatId(cat.categoryId);
                          setRotationOffset(0);
                        }}
                        className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                          effectiveFilterCatId === cat.categoryId
                            ? 'bg-blue-700 text-white shadow-2xs'
                            : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-blue-400'
                        }`}
                      >
                        {cat.label}
                      </button>
                    ))}
                  </div>
                )}

                {candidatePool.length > MAX_VISIBLE_CARDS && (
                  <button
                    type="button"
                    onClick={() => setRotationOffset((prev) => prev + 1)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-bold bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:border-blue-400 dark:hover:border-lime-400 transition-colors cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Next Suggestions</span>
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Recommendations Grid or Empty State */}
          {cartCategoryStats.length === 0 ? (
            <div className="rounded-xl bg-white dark:bg-slate-900/80 border border-dashed border-slate-300 dark:border-slate-700 p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-lime-400 flex items-center justify-center shrink-0">
                  <ShoppingBag className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-900 dark:text-white">
                    Your module bundle is currently empty
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                    Pick your first Accounting, POS, Inventory, or HRM module below to get curated recommendations here.
                  </div>
                </div>
              </div>
              <a
                href="#marketplace"
                className="px-4 py-2 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold whitespace-nowrap transition-colors"
              >
                Browse Marketplace
              </a>
            </div>
          ) : visibleEntries.length === 0 ? (
            <div className="rounded-xl bg-white dark:bg-slate-900/80 border border-emerald-200 dark:border-emerald-800/60 p-4 flex items-center gap-3 text-xs text-emerald-800 dark:text-emerald-300">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span className="font-semibold">
                You have selected every available module in the matching cart categories!
              </span>
            </div>
          ) : (
            <LayoutGroup id="recommended-for-you-cards">
              <motion.div
                layout
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 relative"
              >
                <AnimatePresence mode="popLayout" initial={false}>
                  {visibleEntries.map(({ module, reasonLabel }, index) => {
                    const isCore = isCoreModule(module);
                    const isOneTime = Boolean(module.isOneTime);
                    const hasGatewayLogo = isCustomLogoIcon(module.iconName);
                    const discountPct = isCore || isOneTime ? 0 : projectedTier.discountPercentage;
                    const rawNGN = isOneTime
                      ? module.regularPriceMonthly
                      : billingCycle === 'annual'
                        ? module.regularPriceAnnual
                        : module.regularPriceMonthly;
                    const regularPrice = convertFromNGN(rawNGN, selectedCurrency);
                    const effectivePrice = regularPrice * (1 - discountPct / 100);
                    const ratingSummary = computeRatingSummary(getModuleReviews(module));

                    return (
                      <motion.div
                        key={module.id}
                        layout="position"
                        initial={{ opacity: 0, scale: 0.94, y: 14 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9, y: -10 }}
                        transition={{
                          layout: {
                            type: 'spring',
                            stiffness: 380,
                            damping: 30,
                            mass: 0.85,
                          },
                          opacity: { duration: 0.22, ease: 'easeOut' },
                          scale: { duration: 0.22, ease: 'easeOut' },
                          y: { duration: 0.24, ease: 'easeOut', delay: Math.min(index * 0.025, 0.08) },
                        }}
                        className="group rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-400 dark:hover:border-lime-400/70 p-4 flex flex-col justify-between transition-colors shadow-2xs hover:shadow-md"
                      >
                    <div>
                      {/* Context Reason Line */}
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-blue-700 dark:text-lime-400 truncate">
                          <Layers className="w-3 h-3 shrink-0" />
                          <span className="truncate">{reasonLabel}</span>
                        </span>
                        <ModuleTierBadge isCore={isCore} size="sm" variant="pill" />
                      </div>

                      {/* Module Identity */}
                      <div className="flex items-start gap-3">
                        {hasGatewayLogo ? (
                          <div className="w-10 h-10 rounded-xl overflow-hidden shrink-0 border border-slate-200 dark:border-slate-700">
                            <ModuleIcon name={module.iconName} className="w-10 h-10" />
                          </div>
                        ) : (
                          <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-slate-800 text-blue-700 dark:text-lime-400 flex items-center justify-center shrink-0 border border-blue-100 dark:border-slate-700">
                            <ModuleIcon name={module.iconName} className="w-5 h-5" />
                          </div>
                        )}
                        <div className="min-w-0 flex-1">
                          <h4 className="text-xs font-extrabold text-slate-900 dark:text-white leading-snug line-clamp-2 group-hover:text-blue-700 dark:group-hover:text-lime-400 transition-colors">
                            {module.name}
                          </h4>
                          <div className="flex items-center gap-1.5 mt-1 text-[10px] text-slate-500 dark:text-slate-400">
                            <Star className="w-3 h-3 text-amber-400 fill-amber-400 shrink-0" />
                            <span className="font-bold font-mono tabular-nums text-slate-700 dark:text-slate-200">
                              {ratingSummary.averageRating.toFixed(1)}
                            </span>
                            <span>({ratingSummary.totalReviews})</span>
                          </div>
                        </div>
                      </div>

                      <p className="mt-2.5 text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed line-clamp-2">
                        {module.shortDescription}
                      </p>
                    </div>

                    {/* Footer: Price & Actions */}
                    <div className="mt-3.5 pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2.5">
                      <div className="flex items-baseline justify-between gap-2">
                        {isCore ? (
                          <div className="flex items-baseline gap-1.5">
                            <span className="text-sm font-black text-lime-600 dark:text-lime-400 font-mono">
                              {t('marketplace.bundledFreePrice')}
                            </span>
                            <span className="text-[10px] text-slate-400 line-through font-mono tabular-nums">
                              {formatCurrency(regularPrice, selectedCurrency)}
                            </span>
                          </div>
                        ) : isOneTime ? (
                          <div className="flex items-baseline gap-1.5">
                            <span className="text-sm font-extrabold text-slate-900 dark:text-white font-mono tabular-nums">
                              {formatCurrency(regularPrice, selectedCurrency)}
                            </span>
                            <span className="text-[10px] text-slate-500 dark:text-slate-400">
                              one-time
                            </span>
                          </div>
                        ) : (
                          <div className="flex items-baseline gap-1.5">
                            <span className="text-sm font-extrabold text-slate-900 dark:text-white font-mono tabular-nums">
                              {formatCurrency(effectivePrice, selectedCurrency)}
                            </span>
                            <span className="text-[10px] text-slate-500 dark:text-slate-400">
                              {billingCycle === 'annual' ? '/yr' : '/mo'}
                            </span>
                          </div>
                        )}

                        {!isCore && !isOneTime && discountPct > 0 && (
                          <span className="text-[10px] font-bold text-lime-700 dark:text-lime-400 font-mono">
                            -{discountPct}%
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={(e) => toggleModule(module.id, { x: e.clientX, y: e.clientY })}
                          className="flex-1 py-2 px-3 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-[11px] font-bold flex items-center justify-center gap-1 transition-all active:scale-95 cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Add to Bundle</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setInspectingModule(module)}
                          className="py-2 px-2.5 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-[11px] font-semibold flex items-center justify-center gap-1 transition-colors cursor-pointer"
                          title="View full specs & reviews"
                        >
                          <span>Specs</span>
                          <ArrowUpRight className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              </motion.div>
            </LayoutGroup>
          )}

          {/* Visual Progress Bar toward Next Bulk Discount Threshold */}
          <BulkDiscountProgressBar
            moduleCount={paidSelectedCount}
            freeModuleCount={freeSelectedCount}
            bulkTiers={bulkTiers}
            contextLabel="Bulk Discount Tier Progress"
          />
        </div>
      </div>
    </section>
  );
};
