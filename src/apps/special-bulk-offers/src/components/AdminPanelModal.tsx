import React, { useMemo, useState } from 'react';
import {
  useMsmeBooks,
  calculateOrderLoyaltyPoints,
  getLoyaltyStatusTier,
  POINTS_PER_PAID_MODULE,
  POINTS_PER_CORE_MODULE
} from '../context/MsmeBooksContext';
import { BusinessModule, BulkDiscountTier, CustomQuoteRecord, DemoBookingRecord, SpecialEventConfig, SpecialEventTheme } from '../types';
import { SPECIAL_EVENT_PRESETS } from '../data/initialData';
import { formatCurrencyFromNGN } from '../utils/pricingEngine';
import {
  X, Settings, Plus, Edit2, Trash2, Check,
  Sparkles, Layers, DollarSign, Clock, ListOrdered,
  FileText, RotateCcw, Save, ShieldAlert, CheckCircle2,
  Calendar, Video, BarChart3, Activity, TrendingUp, Flame, Users,
  Award, RefreshCw, ShoppingBag, ArrowRight
} from 'lucide-react';

export const AdminPanelModal: React.FC = () => {
  const {
    isAdminOpen,
    setIsAdminOpen,
    modules,
    addModule,
    updateModule,
    deleteModule,
    categories,
    bulkTiers,
    updateBulkTier,
    basePricing,
    updateBasePricing,
    countdown,
    updateCountdown,
    orders,
    customQuotes,
    demoBookings,
    updateDemoStatus,
    resetToDefaultData,
    selectedCurrency,
    selectedModuleIds,
    loyaltyBalance,
    loyaltyLifetimeEarned,
    activeLoyaltyVoucher
  } = useMsmeBooks();

  const [activeTab, setActiveTab] = useState<'modules' | 'tiers' | 'pricing' | 'countdown' | 'orders' | 'quotes' | 'demos' | 'analytics'>('modules');
  const [analyticsTimeframe, setAnalyticsTimeframe] = useState<'7d' | '30d' | '90d'>('30d');
  const [analyticsMetric, setAnalyticsMetric] = useState<'dau' | 'engagement' | 'session'>('dau');

  const cartPointsProjection = useMemo(
    () => calculateOrderLoyaltyPoints(selectedModuleIds, modules),
    [selectedModuleIds, modules]
  );

  const currentLoyaltyTier = useMemo(
    () => getLoyaltyStatusTier(loyaltyLifetimeEarned),
    [loyaltyLifetimeEarned]
  );

  const projectedLifetimeEarned = loyaltyLifetimeEarned + cartPointsProjection.totalPoints;
  const projectedLoyaltyTier = useMemo(
    () => getLoyaltyStatusTier(projectedLifetimeEarned),
    [projectedLifetimeEarned]
  );

  const projectedBarPercent = useMemo(() => {
    if (!currentLoyaltyTier.nextTierThreshold) return 100;
    const baseThreshold =
      currentLoyaltyTier.name === 'Bronze'
        ? 0
        : currentLoyaltyTier.name === 'Silver'
          ? 600
          : 1200;
    const span = currentLoyaltyTier.nextTierThreshold - baseThreshold;
    return Math.min(100, Math.round(((projectedLifetimeEarned - baseThreshold) / Math.max(1, span)) * 100));
  }, [currentLoyaltyTier, projectedLifetimeEarned]);

  const remainingToNextAfterCart = currentLoyaltyTier.nextTierThreshold
    ? Math.max(0, currentLoyaltyTier.nextTierThreshold - projectedLifetimeEarned)
    : 0;
  const tierWillUpgradeOnCheckout = projectedLoyaltyTier.name !== currentLoyaltyTier.name;

  // New Module Form State
  const [isAddingModule, setIsAddingModule] = useState(false);
  const [editingModuleId, setEditingModuleId] = useState<string | null>(null);

  const [moduleForm, setModuleForm] = useState<Partial<BusinessModule>>({
    name: '',
    categoryId: 'cat-accounting',
    category: 'Accounting & Finance',
    shortDescription: '',
    fullDescription: '',
    regularPriceMonthly: 12000,
    regularPriceAnnual: 115200,
    iconName: 'Calculator',
    keyFeatures: ['Automated reconciliation', 'Audit trail reports', 'Cloud synchronization'],
    active: true,
    isPopular: false,
    badge: ''
  });

  if (!isAdminOpen) return null;

  const handleSaveModule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!moduleForm.name || !moduleForm.shortDescription) {
      alert('Please fill out module name and short description.');
      return;
    }

    const catObj = categories.find(c => c.id === moduleForm.categoryId);
    const categoryName = catObj ? catObj.name : 'Business Operations';

    if (editingModuleId) {
      updateModule(editingModuleId, {
        ...moduleForm,
        category: categoryName
      });
      setEditingModuleId(null);
    } else {
      const newId = `mod-custom-${Date.now()}`;
      addModule({
        id: newId,
        name: moduleForm.name || 'New Custom Module',
        categoryId: moduleForm.categoryId || 'cat-accounting',
        category: categoryName,
        shortDescription: moduleForm.shortDescription || '',
        fullDescription: moduleForm.fullDescription || moduleForm.shortDescription || '',
        regularPriceMonthly: Number(moduleForm.regularPriceMonthly) || 10000,
        regularPriceAnnual: Number(moduleForm.regularPriceAnnual) || 96000,
        iconName: moduleForm.iconName || 'Box',
        keyFeatures: Array.isArray(moduleForm.keyFeatures) ? moduleForm.keyFeatures : ['Feature 1', 'Feature 2'],
        active: moduleForm.active ?? true,
        isPopular: moduleForm.isPopular ?? false,
        badge: moduleForm.badge || undefined
      });
    }

    setIsAddingModule(false);
  };

  const handleEditClick = (mod: BusinessModule) => {
    setEditingModuleId(mod.id);
    setModuleForm({ ...mod });
    setIsAddingModule(true);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 animate-fade-in">
      <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-6xl w-full overflow-hidden shadow-2xl border border-slate-300 dark:border-slate-800 flex flex-col max-h-[90vh]">
        
        {/* Top Header */}
        <div className="bg-gradient-to-r from-blue-900 to-slate-900 text-white px-6 py-4 flex items-center justify-between border-b border-blue-800 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-lime-400 text-slate-950 flex items-center justify-center font-bold">
              <Settings className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-white">
                MsmeBooks SaaS Admin Control Portal
              </h3>
              <p className="text-[11px] text-blue-200">
                Configure add-on modules, volume discount tiers, pricing rules & review orders
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                if (confirm('Reset all catalog data, tiers and countdown to initial defaults?')) {
                  resetToDefaultData();
                }
              }}
              className="text-xs text-blue-200 hover:text-white flex items-center gap-1 px-2.5 py-1 rounded bg-blue-800/80 hover:bg-blue-700 cursor-pointer"
              title="Reset state to initial sample data"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Defaults</span>
            </button>

            <button
              onClick={() => setIsAdminOpen(false)}
              className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-1 px-6 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 overflow-x-auto text-xs font-bold no-scrollbar shrink-0">
          <button
            onClick={() => setActiveTab('modules')}
            className={`py-3 px-3.5 border-b-2 transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
              activeTab === 'modules'
                ? 'border-blue-700 dark:border-lime-400 text-blue-800 dark:text-lime-300 bg-white dark:bg-slate-900'
                : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Layers className="w-4 h-4" />
            <span>Modules Catalog ({modules.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('tiers')}
            className={`py-3 px-3.5 border-b-2 transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
              activeTab === 'tiers'
                ? 'border-blue-700 dark:border-lime-400 text-blue-800 dark:text-lime-300 bg-white dark:bg-slate-900'
                : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Sparkles className="w-4 h-4" />
            <span>Bulk Discount Tiers ({bulkTiers.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('pricing')}
            className={`py-3 px-3.5 border-b-2 transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
              activeTab === 'pricing'
                ? 'border-blue-700 dark:border-lime-400 text-blue-800 dark:text-lime-300 bg-white dark:bg-slate-900'
                : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <DollarSign className="w-4 h-4" />
            <span>Base Subscription & Charges</span>
          </button>

          <button
            onClick={() => setActiveTab('countdown')}
            className={`py-3 px-3.5 border-b-2 transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
              activeTab === 'countdown'
                ? 'border-blue-700 dark:border-lime-400 text-blue-800 dark:text-lime-300 bg-white dark:bg-slate-900'
                : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Clock className="w-4 h-4" />
            <span>Promo Countdown Banner</span>
          </button>

          <button
            onClick={() => setActiveTab('orders')}
            className={`py-3 px-3.5 border-b-2 transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
              activeTab === 'orders'
                ? 'border-blue-700 dark:border-lime-400 text-blue-800 dark:text-lime-300 bg-white dark:bg-slate-900'
                : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <ListOrdered className="w-4 h-4" />
            <span>Checkout Orders ({orders.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('quotes')}
            className={`py-3 px-3.5 border-b-2 transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
              activeTab === 'quotes'
                ? 'border-blue-700 dark:border-lime-400 text-blue-800 dark:text-lime-300 bg-white dark:bg-slate-900'
                : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <FileText className="w-4 h-4" />
            <span>Custom Quotes ({customQuotes.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('demos')}
            className={`py-3 px-3.5 border-b-2 transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
              activeTab === 'demos'
                ? 'border-blue-700 dark:border-lime-400 text-blue-800 dark:text-lime-300 bg-white dark:bg-slate-900'
                : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Calendar className="w-4 h-4 text-lime-500" />
            <span>Demo Walkthroughs ({demoBookings.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('analytics')}
            className={`py-3 px-3.5 border-b-2 transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
              activeTab === 'analytics'
                ? 'border-blue-700 dark:border-lime-400 text-blue-800 dark:text-lime-300 bg-white dark:bg-slate-900'
                : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <BarChart3 className="w-4 h-4 text-emerald-500" />
            <span>Module Usage Analytics</span>
          </button>
        </div>

        {/* Real-Time Loyalty Status Sync Strip */}
        <div className="px-6 py-3 bg-gradient-to-r from-amber-50/90 via-white to-emerald-50/70 dark:from-slate-900 dark:via-slate-900 dark:to-emerald-950/30 border-b border-slate-200 dark:border-slate-800 shrink-0">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            {/* Left: Sync Header + Current Tier + Dual Progress Bar */}
            <div className="flex-1 min-w-0 space-y-1.5">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="inline-flex items-center gap-1.5 font-extrabold text-slate-900 dark:text-white">
                  <Award className="w-4 h-4 text-amber-500 shrink-0" />
                  <span>Loyalty Status Sync</span>
                </span>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-lime-300 text-[10px] font-bold border border-emerald-200 dark:border-emerald-800">
                  <RefreshCw className="w-2.5 h-2.5" />
                  <span>Live Cart Sync</span>
                </span>
                <span className="px-2 py-0.5 rounded-md bg-amber-100 dark:bg-amber-950/70 text-amber-900 dark:text-amber-200 text-[10.5px] font-black border border-amber-300/80 dark:border-amber-700/70">
                  {currentLoyaltyTier.name} Tier
                </span>
                {tierWillUpgradeOnCheckout && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-lime-400 text-slate-950 text-[10px] font-black">
                    <ArrowRight className="w-3 h-3" />
                    <span>Upgrades to {projectedLoyaltyTier.name} on Checkout</span>
                  </span>
                )}
                {activeLoyaltyVoucher && (
                  <span className="px-2 py-0.5 rounded-md bg-blue-100 dark:bg-blue-950/70 text-blue-800 dark:text-blue-200 text-[10px] font-mono font-bold border border-blue-200 dark:border-blue-800">
                    Active Voucher: -{activeLoyaltyVoucher.discountPercentage}% ({activeLoyaltyVoucher.code})
                  </span>
                )}
              </div>

              {/* Dual-segment Next-Tier Progress Bar */}
              <div className="space-y-1">
                <div className="h-2 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden relative">
                  {/* Projected Cart Points Segment */}
                  {cartPointsProjection.totalPoints > 0 && (
                    <div
                      title={`Projected after current cart: ${projectedBarPercent}%`}
                      className="absolute inset-y-0 left-0 bg-lime-400/75 dark:bg-lime-400/50 rounded-full transition-all duration-300"
                      style={{ width: `${projectedBarPercent}%` }}
                    />
                  )}
                  {/* Current Lifetime Earned Segment */}
                  <div
                    title={`Current lifetime progress: ${currentLoyaltyTier.progressPercent}%`}
                    className="relative h-full bg-gradient-to-r from-amber-500 to-blue-600 dark:from-amber-400 dark:to-emerald-400 rounded-full transition-all duration-300"
                    style={{ width: `${currentLoyaltyTier.progressPercent}%` }}
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 text-[10.5px] text-slate-600 dark:text-slate-300 tabular-nums">
                  <span>
                    Spendable: <strong className="font-mono text-slate-900 dark:text-white">{loyaltyBalance.toLocaleString()} pts</strong>
                    {' · '}
                    Lifetime: <strong className="font-mono text-slate-900 dark:text-white">{loyaltyLifetimeEarned.toLocaleString()} pts</strong>
                  </span>
                  <span>
                    {currentLoyaltyTier.nextTierName && currentLoyaltyTier.nextTierThreshold ? (
                      remainingToNextAfterCart === 0 ? (
                        <strong className="text-emerald-700 dark:text-lime-400">
                          Reaches {currentLoyaltyTier.nextTierName} ({currentLoyaltyTier.nextTierThreshold.toLocaleString()} pts) with current cart!
                        </strong>
                      ) : (
                        <>
                          <strong className="font-mono text-blue-800 dark:text-lime-300">
                            {remainingToNextAfterCart.toLocaleString()} pts
                          </strong>{' '}
                          remaining to <strong>{currentLoyaltyTier.nextTierName}</strong> after cart checkout ({currentLoyaltyTier.nextTierThreshold.toLocaleString()} pts)
                        </>
                      )
                    ) : (
                      <strong className="text-emerald-700 dark:text-lime-400">
                        Maximum Platinum Tier Achieved (100%)
                      </strong>
                    )}
                  </span>
                </div>
              </div>
            </div>

            {/* Right: Projected Cart Points Calculation Box */}
            <div className="lg:w-80 shrink-0 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 px-3.5 py-2 flex items-center justify-between gap-3 tabular-nums shadow-2xs">
              <div className="min-w-0">
                <div className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1">
                  <ShoppingBag className="w-3 h-3 text-blue-700 dark:text-lime-400 shrink-0" />
                  <span>Current Cart Projection ({selectedModuleIds.length} mods)</span>
                </div>
                <div className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5 truncate font-mono">
                  {selectedModuleIds.length === 0
                    ? 'No modules selected in cart'
                    : `${cartPointsProjection.paidCount}×${POINTS_PER_PAID_MODULE} paid + ${cartPointsProjection.coreCount}×${POINTS_PER_CORE_MODULE} core`}
                </div>
              </div>
              <div className="text-right shrink-0">
                <div className="text-sm font-black font-mono text-emerald-700 dark:text-lime-400">
                  +{cartPointsProjection.totalPoints.toLocaleString()} pts
                </div>
                <div className="text-[10px] font-mono text-slate-500 dark:text-slate-400">
                  → {projectedLifetimeEarned.toLocaleString()} total
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Tab Content Body */}
        <div className="p-6 overflow-y-auto flex-1 bg-white dark:bg-slate-900">
          
          {/* TAB 1: MODULES MANAGER */}
          {activeTab === 'modules' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white">Manage 400+ Add-On Modules</h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Configure retail pricing, availability, and promotional badges</p>
                </div>

                <button
                  onClick={() => {
                    setEditingModuleId(null);
                    setModuleForm({
                      name: '',
                      categoryId: 'cat-accounting',
                      category: 'Accounting & Finance',
                      shortDescription: '',
                      fullDescription: '',
                      regularPriceMonthly: 12000,
                      regularPriceAnnual: 115200,
                      iconName: 'Calculator',
                      keyFeatures: ['Multi-currency balance', 'Tax reporting'],
                      active: true,
                      isPopular: false,
                      badge: ''
                    });
                    setIsAddingModule(true);
                  }}
                  className="px-4 py-2 rounded-xl bg-blue-700 hover:bg-blue-800 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer shadow-xs"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add New Module</span>
                </button>
              </div>

              {/* Add / Edit Form Modal Subview */}
              {isAddingModule && (
                <form onSubmit={handleSaveModule} className="p-5 rounded-2xl bg-blue-50/70 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 space-y-4">
                  <div className="flex items-center justify-between">
                    <h5 className="text-xs font-bold uppercase tracking-wider text-blue-900 dark:text-blue-200">
                      {editingModuleId ? 'Edit Module' : 'Create New Business Add-On'}
                    </h5>
                    <button
                      type="button"
                      onClick={() => setIsAddingModule(false)}
                      className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Module Name *</label>
                      <input
                        type="text"
                        required
                        value={moduleForm.name}
                        onChange={e => setModuleForm({ ...moduleForm, name: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                        placeholder="e.g. Multi-Currency Accounting"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Category</label>
                      <select
                        value={moduleForm.categoryId}
                        onChange={e => setModuleForm({ ...moduleForm, categoryId: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                      >
                        {categories.map(c => (
                          <option key={c.id} value={c.id}>{c.name}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Promotional Badge</label>
                      <input
                        type="text"
                        value={moduleForm.badge || ''}
                        onChange={e => setModuleForm({ ...moduleForm, badge: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                        placeholder="e.g. BEST SELLER or NEW"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Monthly Price (NGN Base) *</label>
                      <input
                        type="number"
                        required
                        value={moduleForm.regularPriceMonthly}
                        onChange={e => setModuleForm({ ...moduleForm, regularPriceMonthly: Number(e.target.value) })}
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Annual Price (NGN Base) *</label>
                      <input
                        type="number"
                        required
                        value={moduleForm.regularPriceAnnual}
                        onChange={e => setModuleForm({ ...moduleForm, regularPriceAnnual: Number(e.target.value) })}
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Short Description *</label>
                    <input
                      type="text"
                      required
                      value={moduleForm.shortDescription}
                      onChange={e => setModuleForm({ ...moduleForm, shortDescription: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                      placeholder="Concise 1-sentence value proposition"
                    />
                  </div>

                  <div className="flex items-center gap-6 pt-2">
                    <label className="flex items-center gap-2 cursor-pointer text-xs font-bold text-slate-700 dark:text-slate-300">
                      <input
                        type="checkbox"
                        checked={moduleForm.active}
                        onChange={e => setModuleForm({ ...moduleForm, active: e.target.checked })}
                        className="accent-blue-700"
                      />
                      <span>Active in Marketplace</span>
                    </label>

                    <label className="flex items-center gap-2 cursor-pointer text-xs font-bold text-slate-700 dark:text-slate-300">
                      <input
                        type="checkbox"
                        checked={moduleForm.isPopular}
                        onChange={e => setModuleForm({ ...moduleForm, isPopular: e.target.checked })}
                        className="accent-blue-700"
                      />
                      <span>Feature as Popular</span>
                    </label>
                  </div>

                  <div className="flex justify-end gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setIsAddingModule(false)}
                      className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 text-xs font-semibold"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-5 py-2 rounded-xl bg-blue-700 text-white text-xs font-bold hover:bg-blue-800 flex items-center gap-1.5"
                    >
                      <Save className="w-4 h-4" />
                      <span>{editingModuleId ? 'Update Module' : 'Save Module'}</span>
                    </button>
                  </div>
                </form>
              )}

              {/* Modules Table */}
              <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-x-auto">
                <table className="w-full text-left text-xs text-slate-700 dark:text-slate-300">
                  <thead className="bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 font-bold uppercase text-[10px]">
                    <tr>
                      <th className="py-3 px-4">Module Name</th>
                      <th className="py-3 px-4">Category</th>
                      <th className="py-3 px-4">Monthly (NGN)</th>
                      <th className="py-3 px-4">Annual (NGN)</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {modules.map(mod => (
                      <tr key={mod.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-850/80">
                        <td className="py-3 px-4 font-bold text-slate-900 dark:text-white">
                          <div>{mod.name}</div>
                          <div className="text-[10px] text-slate-400 font-normal truncate max-w-xs">{mod.shortDescription}</div>
                        </td>
                        <td className="py-3 px-4">
                          <span className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-[10px] font-semibold">
                            {mod.category}
                          </span>
                        </td>
                        <td className="py-3 px-4 font-mono font-medium">
                          {formatCurrencyFromNGN(mod.regularPriceMonthly, selectedCurrency)}
                        </td>
                        <td className="py-3 px-4 font-mono font-medium">
                          {formatCurrencyFromNGN(mod.regularPriceAnnual, selectedCurrency)}
                        </td>
                        <td className="py-3 px-4">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            mod.active ? 'bg-lime-100 dark:bg-lime-950/60 text-lime-800 dark:text-lime-300' : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                          }`}>
                            {mod.active ? 'Active' : 'Disabled'}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right space-x-2">
                          <button
                            onClick={() => handleEditClick(mod)}
                            className="p-1 rounded text-blue-700 dark:text-lime-400 hover:bg-blue-50 dark:hover:bg-blue-950/60 cursor-pointer"
                            title="Edit"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => {
                              if (confirm(`Delete module "${mod.name}"?`)) {
                                deleteModule(mod.id);
                              }
                            }}
                            className="p-1 rounded text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 cursor-pointer"
                            title="Delete"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 2: BULK DISCOUNT TIERS */}
          {activeTab === 'tiers' && (
            <div className="space-y-6">
              <div>
                <h4 className="text-sm font-bold text-slate-900 dark:text-white">Configurable Bulk Discount Tiers</h4>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Update discount percentages and module thresholds dynamically without editing code.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {bulkTiers.map(tier => (
                  <div key={tier.id} className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-850 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-900 dark:text-white">{tier.tierName}</span>
                      <span className="text-xs font-extrabold text-lime-700 dark:text-lime-400 bg-lime-100 dark:bg-lime-950/60 px-2 py-0.5 rounded">
                        {tier.discountPercentage}% OFF
                      </span>
                    </div>

                    <div className="space-y-2 text-xs">
                      <div>
                        <label className="block text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400 mb-1">
                          Discount Percentage (%)
                        </label>
                        <input
                          type="number"
                          value={tier.discountPercentage}
                          onChange={e => updateBulkTier(tier.id, { discountPercentage: Number(e.target.value) || 0 })}
                          className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs bg-white dark:bg-slate-900 text-slate-900 dark:text-white font-mono"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400 mb-1">
                            Min Modules
                          </label>
                          <input
                            type="number"
                            value={tier.minModules}
                            onChange={e => updateBulkTier(tier.id, { minModules: Number(e.target.value) || 1 })}
                            className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs bg-white dark:bg-slate-900 text-slate-900 dark:text-white font-mono"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400 mb-1">
                            Max Modules
                          </label>
                          <input
                            type="number"
                            value={tier.maxModules}
                            onChange={e => updateBulkTier(tier.id, { maxModules: Number(e.target.value) || 999 })}
                            className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs bg-white dark:bg-slate-900 text-slate-900 dark:text-white font-mono"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400 mb-1">
                          Badge Description
                        </label>
                        <input
                          type="text"
                          value={tier.badgeText}
                          onChange={e => updateBulkTier(tier.id, { badgeText: e.target.value })}
                          className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 3: PRICING CONFIG */}
          {activeTab === 'pricing' && (
            <div className="space-y-6 max-w-xl">
              <div>
                <h4 className="text-sm font-bold text-slate-900 dark:text-white">Base System Rates & Add-On Licensure</h4>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Global baseline rates in NGN for core cloud license, additional cashiers, and store branches.
                </p>
              </div>

              <div className="space-y-3 text-xs">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Base Core Subscription Monthly (NGN)
                  </label>
                  <input
                    type="number"
                    value={basePricing.baseMonthlySubscriptionNGN}
                    onChange={e => updateBasePricing({ baseMonthlySubscriptionNGN: Number(e.target.value) || 0 })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs bg-white dark:bg-slate-900 text-slate-900 dark:text-white font-mono"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Per Extra User Monthly License (NGN)
                  </label>
                  <input
                    type="number"
                    value={basePricing.pricePerUserMonthlyNGN}
                    onChange={e => updateBasePricing({ pricePerUserMonthlyNGN: Number(e.target.value) || 0 })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs bg-white dark:bg-slate-900 text-slate-900 dark:text-white font-mono"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Per Extra Store Branch Monthly License (NGN)
                  </label>
                  <input
                    type="number"
                    value={basePricing.pricePerBranchMonthlyNGN}
                    onChange={e => updateBasePricing({ pricePerBranchMonthlyNGN: Number(e.target.value) || 0 })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs bg-white dark:bg-slate-900 text-slate-900 dark:text-white font-mono"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Per Extra Warehouse Monthly License (NGN)
                  </label>
                  <input
                    type="number"
                    value={basePricing.pricePerWarehouseMonthlyNGN}
                    onChange={e => updateBasePricing({ pricePerWarehouseMonthlyNGN: Number(e.target.value) || 0 })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs bg-white dark:bg-slate-900 text-slate-900 dark:text-white font-mono"
                  />
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: PROMOTIONAL COUNTDOWN */}
          {activeTab === 'countdown' && (
            <div className="space-y-6 max-w-xl">
              <div>
                <h4 className="text-sm font-bold text-slate-900 dark:text-white">Special Bulk Offer Countdown Timer</h4>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Manage the promotional countdown clock displayed on the top notification banner.
                </p>
              </div>

              <div className="space-y-4 text-xs">
                <label className="flex items-center gap-2 cursor-pointer font-bold text-slate-800 dark:text-slate-200">
                  <input
                    type="checkbox"
                    checked={countdown.enabled}
                    onChange={e => updateCountdown({ enabled: e.target.checked })}
                    className="accent-blue-700"
                  />
                  <span>Enable Countdown Banner on Site</span>
                </label>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Banner Title</label>
                  <input
                    type="text"
                    value={countdown.title}
                    onChange={e => updateCountdown({ title: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Promotional Text</label>
                  <input
                    type="text"
                    value={countdown.promoMessage}
                    onChange={e => updateCountdown({ promoMessage: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">End Target Date / Time</label>
                  <input
                    type="datetime-local"
                    value={countdown.endDate.substring(0, 16)}
                    onChange={e => updateCountdown({ endDate: new Date(e.target.value).toISOString() })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              {/* Special Event Flash-Sale Timer Injection */}
              <div className="pt-5 border-t border-slate-200 dark:border-slate-800 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                      <Flame className="w-4 h-4 text-amber-500" />
                      <span>Injected Special Event Flash-Sale Timer</span>
                    </h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Display a limited-time Holiday or Fiscal Year-End flash countdown inside the top CountdownBanner.
                    </p>
                  </div>
                  <label className="inline-flex items-center gap-2 cursor-pointer text-xs font-bold text-slate-800 dark:text-slate-200">
                    <input
                      type="checkbox"
                      checked={Boolean(countdown.specialEvent?.enabled)}
                      onChange={(e) => {
                        const current: SpecialEventConfig = countdown.specialEvent ?? {
                          enabled: e.target.checked,
                          theme: 'fiscal-year-end',
                          badgeLabel: SPECIAL_EVENT_PRESETS['fiscal-year-end'].badgeLabel,
                          eventTitle: SPECIAL_EVENT_PRESETS['fiscal-year-end'].eventTitle,
                          discountHighlight: SPECIAL_EVENT_PRESETS['fiscal-year-end'].discountHighlight,
                          promoCode: SPECIAL_EVENT_PRESETS['fiscal-year-end'].promoCode,
                          ctaLabel: SPECIAL_EVENT_PRESETS['fiscal-year-end'].ctaLabel,
                          endDate: new Date(Date.now() + 48 * 60 * 60 * 1000).toISOString(),
                        };
                        updateCountdown({
                          specialEvent: { ...current, enabled: e.target.checked },
                        });
                      }}
                      className="accent-blue-700"
                    />
                    <span>Inject Special Event</span>
                  </label>
                </div>

                {/* Preset Templates */}
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">Quick Presets:</span>
                  {(['fiscal-year-end', 'holiday', 'flash-surge'] as SpecialEventTheme[]).map((presetKey) => {
                    const preset = SPECIAL_EVENT_PRESETS[presetKey];
                    const isActive = countdown.specialEvent?.theme === presetKey && countdown.specialEvent?.enabled;
                    return (
                      <button
                        key={presetKey}
                        type="button"
                        onClick={() =>
                          updateCountdown({
                            specialEvent: {
                              enabled: true,
                              theme: preset.theme,
                              badgeLabel: preset.badgeLabel,
                              eventTitle: preset.eventTitle,
                              discountHighlight: preset.discountHighlight,
                              promoCode: preset.promoCode,
                              ctaLabel: preset.ctaLabel,
                              endDate: new Date(
                                Date.now() + preset.durationHours * 60 * 60 * 1000
                              ).toISOString(),
                            },
                          })
                        }
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-colors cursor-pointer ${
                          isActive
                            ? 'bg-blue-700 text-white border-blue-700'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-blue-400'
                        }`}
                      >
                        {preset.badgeLabel}
                      </button>
                    );
                  })}
                </div>

                {countdown.specialEvent && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div>
                      <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                        Event Badge Label
                      </label>
                      <input
                        type="text"
                        value={countdown.specialEvent.badgeLabel}
                        onChange={(e) =>
                          updateCountdown({
                            specialEvent: { ...countdown.specialEvent!, badgeLabel: e.target.value },
                          })
                        }
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                      />
                    </div>

                    <div>
                      <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                        Discount Highlight
                      </label>
                      <input
                        type="text"
                        value={countdown.specialEvent.discountHighlight}
                        onChange={(e) =>
                          updateCountdown({
                            specialEvent: { ...countdown.specialEvent!, discountHighlight: e.target.value },
                          })
                        }
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                        Flash-Sale Headline
                      </label>
                      <input
                        type="text"
                        value={countdown.specialEvent.eventTitle}
                        onChange={(e) =>
                          updateCountdown({
                            specialEvent: { ...countdown.specialEvent!, eventTitle: e.target.value },
                          })
                        }
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                      />
                    </div>

                    <div>
                      <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                        Promo Code (Optional)
                      </label>
                      <input
                        type="text"
                        value={countdown.specialEvent.promoCode || ''}
                        onChange={(e) =>
                          updateCountdown({
                            specialEvent: { ...countdown.specialEvent!, promoCode: e.target.value },
                          })
                        }
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs bg-white dark:bg-slate-900 text-slate-900 dark:text-white font-mono"
                      />
                    </div>

                    <div>
                      <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                        Flash Window End Date / Time
                      </label>
                      <input
                        type="datetime-local"
                        value={countdown.specialEvent.endDate.substring(0, 16)}
                        onChange={(e) =>
                          updateCountdown({
                            specialEvent: {
                              ...countdown.specialEvent!,
                              endDate: new Date(e.target.value).toISOString(),
                            },
                          })
                        }
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 5: ORDERS VIEWER */}
          {activeTab === 'orders' && (
            <div className="space-y-4">
              <div>
                <h4 className="text-sm font-bold text-slate-900 dark:text-white">Recorded Customer Orders ({orders.length})</h4>
                <p className="text-xs text-slate-500 dark:text-slate-400">Orders placed through the checkout modal during this session</p>
              </div>

              {orders.length === 0 ? (
                <div className="p-8 text-center text-slate-400 dark:text-slate-500 text-xs border border-dashed border-slate-200 dark:border-slate-800 rounded-xl">
                  No customer orders logged yet. Test placing an order through the checkout button.
                </div>
              ) : (
                <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 dark:bg-slate-950 text-slate-500 dark:text-slate-400 font-bold uppercase text-[10px] border-b border-slate-200 dark:border-slate-800">
                      <tr>
                        <th className="py-2.5 px-3">Order ID</th>
                        <th className="py-2.5 px-3">Business</th>
                        <th className="py-2.5 px-3">Contact</th>
                        <th className="py-2.5 px-3">Modules</th>
                        <th className="py-2.5 px-3">Billed</th>
                        <th className="py-2.5 px-3">Method</th>
                        <th className="py-2.5 px-3">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {orders.map(order => (
                        <tr key={order.id} className="hover:bg-slate-50 dark:hover:bg-slate-850">
                          <td className="py-2.5 px-3 font-mono font-bold text-blue-900 dark:text-blue-300">{order.orderNumber || order.id}</td>
                          <td className="py-2.5 px-3 font-semibold text-slate-900 dark:text-white">{order.companyName || order.customerName}</td>
                          <td className="py-2.5 px-3 text-slate-600 dark:text-slate-400">{order.email}</td>
                          <td className="py-2.5 px-3 text-slate-700 dark:text-slate-300">{order.selectedModules.length} Modules</td>
                          <td className="py-2.5 px-3 font-mono font-bold text-slate-800 dark:text-slate-200">
                            {formatCurrencyFromNGN(order.finalTotal, selectedCurrency)}
                          </td>
                          <td className="py-2.5 px-3 uppercase text-[10px] text-slate-500 dark:text-slate-400">{order.paymentGateway}</td>
                          <td className="py-2.5 px-3">
                            <span className="px-2 py-0.5 rounded-full bg-lime-100 dark:bg-lime-950/60 text-lime-800 dark:text-lime-300 font-bold text-[10px]">
                              {order.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* TAB 6: QUOTES VIEWER */}
          {activeTab === 'quotes' && (
            <div className="space-y-4">
              <div>
                <h4 className="text-sm font-bold text-slate-900 dark:text-white">Custom Enterprise Quotes ({customQuotes.length})</h4>
                <p className="text-xs text-slate-500 dark:text-slate-400">Enterprise leads received through the custom quote request form</p>
              </div>

              {customQuotes.length === 0 ? (
                <div className="p-8 text-center text-slate-400 dark:text-slate-500 text-xs border border-dashed border-slate-200 dark:border-slate-800 rounded-xl">
                  No quote requests received yet.
                </div>
              ) : (
                <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 dark:bg-slate-950 text-slate-500 dark:text-slate-400 font-bold uppercase text-[10px] border-b border-slate-200 dark:border-slate-800">
                      <tr>
                        <th className="py-2.5 px-3">Ref ID</th>
                        <th className="py-2.5 px-3">Company</th>
                        <th className="py-2.5 px-3">Contact</th>
                        <th className="py-2.5 px-3">Scale</th>
                        <th className="py-2.5 px-3">Notes</th>
                        <th className="py-2.5 px-3">Date</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {customQuotes.map((q: CustomQuoteRecord) => (
                        <tr key={q.id} className="hover:bg-slate-50 dark:hover:bg-slate-850">
                          <td className="py-2.5 px-3 font-mono font-bold text-blue-900 dark:text-blue-300">{q.id}</td>
                          <td className="py-2.5 px-3 font-semibold text-slate-900 dark:text-white">{q.businessName}</td>
                          <td className="py-2.5 px-3 text-slate-600 dark:text-slate-400">
                            <div>{q.name}</div>
                            <div className="text-[10px] text-slate-400">{q.phone} • {q.email}</div>
                          </td>
                          <td className="py-2.5 px-3 text-slate-600 dark:text-slate-300">
                            {q.branches} • {q.users}
                          </td>
                          <td className="py-2.5 px-3 text-slate-500 dark:text-slate-400 max-w-xs truncate">{q.notes || '—'}</td>
                          <td className="py-2.5 px-3 text-[10px] text-slate-400">
                            {new Date(q.createdAt).toLocaleDateString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* TAB 7: DEMO WALKTHROUGHS */}
          {activeTab === 'demos' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                    Personalized Demo Walkthrough Requests ({demoBookings.length})
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Scheduled walkthrough sessions with business owners, showing target modules, preferred date & time slots.
                  </p>
                </div>
              </div>

              {demoBookings.length === 0 ? (
                <div className="p-8 text-center text-slate-500 dark:text-slate-400 text-xs border border-dashed border-slate-300 dark:border-slate-800 rounded-xl">
                  No walkthrough requests recorded yet.
                </div>
              ) : (
                <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-xl">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 dark:bg-slate-850 text-slate-600 dark:text-slate-400 font-bold border-b border-slate-200 dark:border-slate-800">
                      <tr>
                        <th className="py-2.5 px-3">Booking Ref</th>
                        <th className="py-2.5 px-3">Business & Contact</th>
                        <th className="py-2.5 px-3">Scheduled Slot</th>
                        <th className="py-2.5 px-3">Platform</th>
                        <th className="py-2.5 px-3">Modules of Interest</th>
                        <th className="py-2.5 px-3">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {demoBookings.map((d: DemoBookingRecord) => (
                        <tr key={d.id} className="hover:bg-slate-50 dark:hover:bg-slate-850">
                          <td className="py-2.5 px-3 font-mono font-bold text-blue-900 dark:text-lime-400">
                            {d.bookingRef}
                          </td>
                          <td className="py-2.5 px-3">
                            <div className="font-semibold text-slate-900 dark:text-white">{d.businessName}</div>
                            <div className="text-[11px] text-slate-500">{d.fullName} • {d.phone}</div>
                            <div className="text-[10px] text-slate-400">{d.email} • {d.country} ({d.industry})</div>
                          </td>
                          <td className="py-2.5 px-3 text-slate-700 dark:text-slate-300 whitespace-nowrap">
                            <div className="font-semibold">{d.preferredDate}</div>
                            <div className="text-[10px] text-slate-500 dark:text-slate-400">{d.preferredTimeSlot}</div>
                          </td>
                          <td className="py-2.5 px-3 text-slate-700 dark:text-slate-300 font-medium">
                            {d.meetingPlatform}
                          </td>
                          <td className="py-2.5 px-3 text-slate-600 dark:text-slate-400 max-w-xs">
                            <span className="text-[11px] font-semibold text-blue-700 dark:text-blue-300">
                              {d.interestedModules.length} Modules:
                            </span>
                            <div className="text-[10px] text-slate-500 truncate">
                              {d.interestedModules.join(', ')}
                            </div>
                            {d.notes && (
                              <div className="text-[10px] text-amber-700 dark:text-amber-400 italic mt-0.5 truncate">
                                Note: {d.notes}
                              </div>
                            )}
                          </td>
                          <td className="py-2.5 px-3">
                            <select
                              value={d.status}
                              onChange={(e) => updateDemoStatus(d.id, e.target.value as DemoBookingRecord['status'])}
                              className={`text-[11px] font-bold px-2 py-1 rounded-lg border focus:outline-hidden ${
                                d.status === 'Scheduled'
                                  ? 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border-amber-300'
                                  : d.status === 'Completed'
                                  ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-300'
                                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-300'
                              }`}
                            >
                              <option value="Scheduled">Scheduled</option>
                              <option value="Completed">Completed</option>
                              <option value="Cancelled">Cancelled</option>
                            </select>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* TAB 8: MODULE USAGE ANALYTICS */}
          {activeTab === 'analytics' && (() => {
            const scaleFactor = analyticsTimeframe === '7d' ? 0.92 : analyticsTimeframe === '90d' ? 1.14 : 1;
            const telemetryRows = modules
              .filter((m) => m.active)
              .map((m, idx) => {
                const hash = m.id.split('').reduce((acc, ch) => (acc * 31 + ch.charCodeAt(0)) % 997, idx + 7);
                const popularityBoost = m.isPopular ? 1850 : m.isCore ? 2400 : 420;
                const badgeBoost = m.badge === 'Best Seller' ? 1200 : m.badge === 'Popular' ? 750 : 0;
                const dau = Math.round((popularityBoost + badgeBoost + (hash % 1400)) * scaleFactor);
                const engagementScore = Math.min(98, Math.max(48, (m.isPopular ? 84 : m.isCore ? 89 : 61) + (hash % 14)));
                const avgSessionMins = Number((8.5 + (hash % 19) * 0.9 + (m.isPopular ? 4.2 : 0)).toFixed(1));
                const retentionPct = Math.min(97, Math.max(68, 74 + (hash % 22)));
                const growthPct = Number((((hash % 29) - 4) * 0.8 + (m.isPopular ? 7.4 : 2.1)).toFixed(1));
                return {
                  module: m,
                  dau,
                  wau: Math.round(dau * 2.65),
                  engagementScore,
                  avgSessionMins,
                  retentionPct,
                  growthPct,
                };
              });

            const sortedRows = [...telemetryRows].sort((a, b) => {
              if (analyticsMetric === 'engagement') return b.engagementScore - a.engagementScore;
              if (analyticsMetric === 'session') return b.avgSessionMins - a.avgSessionMins;
              return b.dau - a.dau;
            });

            const topModules = sortedRows.slice(0, 10);
            const maxVal = Math.max(
              1,
              ...topModules.map((r) =>
                analyticsMetric === 'engagement'
                  ? r.engagementScore
                  : analyticsMetric === 'session'
                    ? r.avgSessionMins
                    : r.dau
              )
            );

            const totalDau = telemetryRows.reduce((s, r) => s + r.dau, 0);
            const avgEng = Math.round(
              telemetryRows.reduce((s, r) => s + r.engagementScore, 0) / Math.max(1, telemetryRows.length)
            );
            const medianSession = (
              telemetryRows.reduce((s, r) => s + r.avgSessionMins, 0) / Math.max(1, telemetryRows.length)
            ).toFixed(1);
            const topModule = sortedRows[0];

            // Category aggregation
            const catTotals = new Map<string, { category: string; dau: number; count: number; engSum: number }>();
            telemetryRows.forEach((r) => {
              const prev = catTotals.get(r.module.category) || {
                category: r.module.category,
                dau: 0,
                count: 0,
                engSum: 0,
              };
              prev.dau += r.dau;
              prev.count += 1;
              prev.engSum += r.engagementScore;
              catTotals.set(r.module.category, prev);
            });
            const topCategories = Array.from(catTotals.values())
              .sort((a, b) => b.dau - a.dau)
              .slice(0, 6);
            const maxCatDau = Math.max(1, ...topCategories.map((c) => c.dau));

            // 14-day DAU trend points for SVG chart
            const trendPoints = Array.from({ length: 14 }, (_, i) => {
              const wave = Math.sin(i * 0.55) * 0.08 + i * 0.015;
              return Math.round(totalDau * (0.86 + wave));
            });
            const trendMin = Math.min(...trendPoints) * 0.94;
            const trendMax = Math.max(...trendPoints) * 1.03;
            const svgW = 520;
            const svgH = 120;
            const polyPoints = trendPoints
              .map((val, idx) => {
                const x = (idx / (trendPoints.length - 1)) * (svgW - 16) + 8;
                const y = svgH - 12 - ((val - trendMin) / Math.max(1, trendMax - trendMin)) * (svgH - 28);
                return `${x.toFixed(1)},${y.toFixed(1)}`;
              })
              .join(' ');
            const areaPoints = `8,${svgH - 8} ${polyPoints} ${svgW - 8},${svgH - 8}`;

            return (
              <div className="space-y-6">
                {/* Analytics Toolbar */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h4 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                      <Activity className="w-4 h-4 text-emerald-600 dark:text-lime-400" />
                      <span>Module Usage &amp; Engagement Analytics</span>
                    </h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Simulated tenant telemetry across active MsmeBooks add-on modules (DAU, engagement score &amp; session depth)
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <div className="inline-flex p-0.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[11px] font-bold">
                      {(['7d', '30d', '90d'] as const).map((tf) => (
                        <button
                          key={tf}
                          type="button"
                          onClick={() => setAnalyticsTimeframe(tf)}
                          className={`px-2.5 py-1 rounded-lg uppercase cursor-pointer transition-colors ${
                            analyticsTimeframe === tf
                              ? 'bg-blue-700 text-white'
                              : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
                          }`}
                        >
                          {tf}
                        </button>
                      ))}
                    </div>

                    <select
                      aria-label="Primary analytics metric"
                      value={analyticsMetric}
                      onChange={(e) => setAnalyticsMetric(e.target.value as 'dau' | 'engagement' | 'session')}
                      className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-850 text-xs font-bold text-slate-800 dark:text-white cursor-pointer"
                    >
                      <option value="dau">Rank by Daily Active Users (DAU)</option>
                      <option value="engagement">Rank by Engagement Score (%)</option>
                      <option value="session">Rank by Avg Session (mins)</option>
                    </select>
                  </div>
                </div>

                {/* 4 KPI Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                  <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-800">
                    <div className="flex items-center justify-between text-[11px] font-bold text-slate-500 dark:text-slate-400">
                      <span>Cumulative Module DAU</span>
                      <Users className="w-4 h-4 text-blue-600 dark:text-lime-400" />
                    </div>
                    <div className="text-2xl font-black font-mono text-slate-900 dark:text-white mt-1 tabular-nums">
                      {totalDau.toLocaleString()}
                    </div>
                    <div className="text-[11px] text-emerald-600 dark:text-lime-400 font-bold mt-1 flex items-center gap-1">
                      <TrendingUp className="w-3 h-3" />
                      <span>+14.8% vs prior window</span>
                    </div>
                  </div>

                  <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-800">
                    <div className="flex items-center justify-between text-[11px] font-bold text-slate-500 dark:text-slate-400">
                      <span>Mean Engagement Index</span>
                      <Flame className="w-4 h-4 text-amber-500" />
                    </div>
                    <div className="text-2xl font-black font-mono text-slate-900 dark:text-white mt-1 tabular-nums">
                      {avgEng}%
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                      Active workflow completion rate
                    </div>
                  </div>

                  <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-800">
                    <div className="flex items-center justify-between text-[11px] font-bold text-slate-500 dark:text-slate-400">
                      <span>Avg Session Duration</span>
                      <Clock className="w-4 h-4 text-indigo-500" />
                    </div>
                    <div className="text-2xl font-black font-mono text-slate-900 dark:text-white mt-1 tabular-nums">
                      {medianSession}m
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                      Across {telemetryRows.length} tracked modules
                    </div>
                  </div>

                  <div className="p-4 rounded-2xl bg-blue-50/70 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800">
                    <div className="flex items-center justify-between text-[11px] font-bold text-blue-700 dark:text-lime-400">
                      <span>#1 Highest Active Module</span>
                      <Sparkles className="w-4 h-4" />
                    </div>
                    <div className="text-sm font-black text-slate-900 dark:text-white mt-1.5 truncate">
                      {topModule?.module.name}
                    </div>
                    <div className="text-xs font-mono font-bold text-blue-800 dark:text-lime-300 mt-0.5 tabular-nums">
                      {topModule?.dau.toLocaleString()} DAU · {topModule?.engagementScore}% eng.
                    </div>
                  </div>
                </div>

                {/* Visualizations Grid: Top 10 Horizontal Bar Chart + 14-Day DAU Pulse & Category Breakdown */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                  {/* Left: Top 10 Modules Horizontal Bar Chart */}
                  <div className="lg:col-span-7 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950/50 space-y-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <h5 className="text-xs font-extrabold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                        Top 10 Modules by{' '}
                        {analyticsMetric === 'engagement'
                          ? 'Engagement Score'
                          : analyticsMetric === 'session'
                            ? 'Average Session Time'
                            : 'Daily Active Users'}
                      </h5>
                      <span className="text-[10px] font-mono text-slate-400">
                        Window: {analyticsTimeframe.toUpperCase()}
                      </span>
                    </div>

                    <div className="space-y-2.5">
                      {topModules.map((row, idx) => {
                        const rawVal =
                          analyticsMetric === 'engagement'
                            ? row.engagementScore
                            : analyticsMetric === 'session'
                              ? row.avgSessionMins
                              : row.dau;
                        const pct = Math.max(8, Math.round((rawVal / maxVal) * 100));
                        const displayVal =
                          analyticsMetric === 'engagement'
                            ? `${row.engagementScore}%`
                            : analyticsMetric === 'session'
                              ? `${row.avgSessionMins}m`
                              : `${row.dau.toLocaleString()} DAU`;

                        return (
                          <div key={row.module.id} className="space-y-1">
                            <div className="flex items-center justify-between text-[11px] gap-2">
                              <span className="font-bold text-slate-800 dark:text-slate-100 truncate">
                                {idx + 1}. {row.module.name}
                              </span>
                              <span className="font-mono font-extrabold text-blue-700 dark:text-lime-400 shrink-0 tabular-nums">
                                {displayVal}
                              </span>
                            </div>
                            <div className="h-2.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                              <div
                                className={`h-full rounded-full transition-all duration-500 ${
                                  idx === 0
                                    ? 'bg-lime-400'
                                    : idx < 3
                                      ? 'bg-blue-600 dark:bg-emerald-400'
                                      : 'bg-blue-400/85 dark:bg-blue-500'
                                }`}
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Right: 14-Day SVG Trend Curve + Category Breakdown */}
                  <div className="lg:col-span-5 space-y-5">
                    <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950/50 space-y-3">
                      <div className="flex items-center justify-between">
                        <h5 className="text-xs font-extrabold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                          14-Day Aggregate DAU Velocity
                        </h5>
                        <span className="px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-lime-300 text-[10px] font-black">
                          Trending Up
                        </span>
                      </div>

                      <svg
                        viewBox={`0 0 ${svgW} ${svgH}`}
                        className="w-full h-32 overflow-visible"
                        role="img"
                        aria-label="14-day Daily Active Users line chart"
                      >
                        <defs>
                          <linearGradient id="dauAreaGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#84cc16" stopOpacity="0.38" />
                            <stop offset="100%" stopColor="#84cc16" stopOpacity="0.02" />
                          </linearGradient>
                        </defs>
                        <polygon points={areaPoints} fill="url(#dauAreaGrad)" />
                        <polyline
                          fill="none"
                          stroke="#2563eb"
                          strokeWidth="3"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          points={polyPoints}
                        />
                      </svg>
                    </div>

                    <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950/50 space-y-3">
                      <h5 className="text-xs font-extrabold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                        Highest DAU Categories
                      </h5>
                      <div className="space-y-2.5">
                        {topCategories.map((cat) => (
                          <div key={cat.category} className="space-y-1 text-[11px]">
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-semibold text-slate-700 dark:text-slate-200 truncate">
                                {cat.category}
                              </span>
                              <span className="font-mono font-bold text-slate-600 dark:text-slate-300 tabular-nums shrink-0">
                                {cat.dau.toLocaleString()} DAU · {Math.round(cat.engSum / cat.count)}% eng.
                              </span>
                            </div>
                            <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                              <div
                                className="h-full rounded-full bg-indigo-600 dark:bg-lime-400"
                                style={{ width: `${Math.round((cat.dau / maxCatDau) * 100)}%` }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Detailed Engagement Table */}
                <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-2xl">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 dark:bg-slate-850 text-slate-600 dark:text-slate-400 font-bold border-b border-slate-200 dark:border-slate-800">
                      <tr>
                        <th className="py-2.5 px-3">Module</th>
                        <th className="py-2.5 px-3">Category</th>
                        <th className="py-2.5 px-3 text-right">DAU</th>
                        <th className="py-2.5 px-3 text-right">WAU</th>
                        <th className="py-2.5 px-3 text-right">Engagement</th>
                        <th className="py-2.5 px-3 text-right">Avg Session</th>
                        <th className="py-2.5 px-3 text-right">30d Retention</th>
                        <th className="py-2.5 px-3 text-right">WoW Trend</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {sortedRows.slice(0, 12).map((row) => (
                        <tr key={`tbl-${row.module.id}`} className="hover:bg-slate-50 dark:hover:bg-slate-850">
                          <td className="py-2.5 px-3 font-bold text-slate-900 dark:text-white">
                            {row.module.name}
                          </td>
                          <td className="py-2.5 px-3 text-slate-500 dark:text-slate-400">
                            {row.module.category}
                          </td>
                          <td className="py-2.5 px-3 text-right font-mono font-bold text-slate-900 dark:text-lime-400 tabular-nums">
                            {row.dau.toLocaleString()}
                          </td>
                          <td className="py-2.5 px-3 text-right font-mono text-slate-600 dark:text-slate-300 tabular-nums">
                            {row.wau.toLocaleString()}
                          </td>
                          <td className="py-2.5 px-3 text-right font-mono font-bold tabular-nums">
                            {row.engagementScore}%
                          </td>
                          <td className="py-2.5 px-3 text-right font-mono text-slate-600 dark:text-slate-300 tabular-nums">
                            {row.avgSessionMins} mins
                          </td>
                          <td className="py-2.5 px-3 text-right font-mono text-slate-600 dark:text-slate-300 tabular-nums">
                            {row.retentionPct}%
                          </td>
                          <td className="py-2.5 px-3 text-right font-mono font-bold tabular-nums">
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] ${
                                row.growthPct >= 0
                                  ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-lime-300'
                                  : 'bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300'
                              }`}
                            >
                              {row.growthPct >= 0 ? `+${row.growthPct}%` : `${row.growthPct}%`}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            );
          })()}

        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-50 dark:bg-slate-950 border-t border-slate-200 dark:border-slate-800 flex justify-between items-center text-xs text-slate-500 dark:text-slate-400 shrink-0">
          <div className="flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-lime-600 dark:text-lime-400" />
            <span>All modifications take effect across the live storefront immediately</span>
          </div>

          <button
            onClick={() => setIsAdminOpen(false)}
            className="px-5 py-2 rounded-xl bg-blue-700 text-white font-bold text-xs hover:bg-blue-800 cursor-pointer"
          >
            Done
          </button>
        </div>

      </div>
    </div>
  );
};
