import React, { useEffect, useMemo, useState } from 'react';
import { BusinessModule, CurrencyConfig, BillingCycle } from '../types';
import { useLanguage } from '../context/LanguageContext';
import { useMsmeBooks } from '../context/MsmeBooksContext';
import { formatCurrency, convertFromNGN } from '../utils/pricingEngine';
import { ModuleIcon } from './ModuleIcon';
import {
  GrowthMilestoneBadges,
  DASHBOARD_SKINS,
  DashboardSkinId,
  EarlyAccessFeatureId
} from './GrowthMilestoneBadges';
import {
  LayoutDashboard,
  GitBranch,
  Warehouse,
  Users,
  Monitor,
  Smartphone,
  X,
  ArrowUpRight,
  Check,
  TrendingUp,
  Layers,
  ShieldCheck,
  Sparkles
} from 'lucide-react';

interface PackageDashboardPreviewProps {
  businessType: string;
  selectedModules: BusinessModule[];
  users: number;
  branches: number;
  warehouses: number;
  currency: CurrencyConfig;
  billingCycle: BillingCycle;
  onRemoveModule: (moduleId: string) => void;
  onInspectModule: (module: BusinessModule) => void;
}

const renderModuleWidgetBody = (
  mod: BusinessModule,
  branches: number,
  warehouses: number,
  users: number,
  currency: CurrencyConfig
) => {
  const sampleAmountSmall = convertFromNGN(48500, currency);
  const sampleAmountMedium = convertFromNGN(342000, currency);
  const sampleAmountLarge = convertFromNGN(1850000, currency);

  // Industry-specific tailored simplified widgets
  if (mod.id === 'mod-restaurant-pos' || mod.id === 'mod-ind-restaurant') {
    return (
      <div className="space-y-2.5">
        <div className="grid grid-cols-4 gap-1.5">
          {[
            { table: 'T-01', active: true },
            { table: 'T-02', active: true },
            { table: 'T-03', active: false },
            { table: 'T-04', active: true }
          ].map((slot) => (
            <div
              key={slot.table}
              className={`py-1.5 rounded-lg text-center text-[11px] font-bold ${
                slot.active
                  ? 'bg-blue-600/15 dark:bg-blue-500/20 text-blue-800 dark:text-blue-200 border border-blue-500/30'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-slate-700'
              }`}
            >
              {slot.table}
            </div>
          ))}
        </div>
        <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 pt-1 border-t border-slate-100 dark:border-slate-800">
          <span>Kitchen KOT Queue: 6 active</span>
          <span className="font-mono font-bold text-slate-800 dark:text-slate-200">
            {formatCurrency(sampleAmountSmall, currency)} avg
          </span>
        </div>
      </div>
    );
  }

  if (mod.id === 'mod-ind-pharmacy' || mod.id === 'mod-pharmacy-pos' || mod.id === 'mod-expiry-management') {
    return (
      <div className="space-y-2">
        <div className="flex items-center justify-between text-[11px]">
          <span className="text-slate-600 dark:text-slate-300 font-medium">FEFO Batch Shelf Guard</span>
          <span className="font-bold text-lime-700 dark:text-lime-400">98.4% Compliant</span>
        </div>
        <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden flex">
          <div className="h-full bg-lime-500 w-[78%]" />
          <div className="h-full bg-amber-400 w-[16%]" />
          <div className="h-full bg-slate-300 dark:bg-slate-700 w-[6%]" />
        </div>
        <div className="flex items-center justify-between text-[10px] text-slate-500 dark:text-slate-400 pt-1">
          <span>Safe (&gt;90d): 1,420 SKUs</span>
          <span>Expiring &lt;30d: 14</span>
        </div>
      </div>
    );
  }

  if (mod.id === 'mod-ind-hotel') {
    return (
      <div className="space-y-2">
        <div className="flex items-center justify-between text-[11px]">
          <span className="text-slate-600 dark:text-slate-300 font-medium">Room Occupancy Today</span>
          <span className="font-mono font-bold text-blue-700 dark:text-lime-400">28 / 34 Occupied</span>
        </div>
        <div className="grid grid-cols-6 gap-1">
          {Array.from({ length: 12 }).map((_, i) => (
            <div
              key={i}
              className={`h-2.5 rounded-sm ${
                i < 10 ? 'bg-blue-600 dark:bg-lime-400' : 'bg-slate-200 dark:bg-slate-700'
              }`}
            />
          ))}
        </div>
        <div className="text-[10px] text-slate-500 dark:text-slate-400 flex items-center justify-between pt-1">
          <span>Check-ins pending: 4</span>
          <span>Housekeeping synced</span>
        </div>
      </div>
    );
  }

  if (mod.id === 'mod-ind-manufacturing') {
    return (
      <div className="space-y-2">
        <div className="flex items-center justify-between text-[11px]">
          <span className="text-slate-600 dark:text-slate-300 font-medium">Active Work Orders</span>
          <span className="font-bold text-blue-700 dark:text-lime-400">4 Batches Running</span>
        </div>
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-[10px] text-slate-500 dark:text-slate-400">
            <span>BOM Raw Material Allocation</span>
            <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">86%</span>
          </div>
          <div className="w-full h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <div className="h-full bg-blue-600 dark:bg-lime-400 w-[86%]" />
          </div>
        </div>
      </div>
    );
  }

  if (mod.id === 'mod-ind-construction' || mod.id === 'mod-ind-realestate') {
    return (
      <div className="space-y-2">
        <div className="flex items-center justify-between text-[11px]">
          <span className="text-slate-600 dark:text-slate-300 font-medium">Site BOQ &amp; Milestones</span>
          <span className="font-mono font-bold text-slate-900 dark:text-white">
            {formatCurrency(sampleAmountLarge, currency)}
          </span>
        </div>
        <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
          <div className="h-full bg-blue-700 dark:bg-lime-400 w-[64%]" />
        </div>
        <div className="flex items-center justify-between text-[10px] text-slate-500 dark:text-slate-400">
          <span>3 Active Sites</span>
          <span>64% Budget Utilized</span>
        </div>
      </div>
    );
  }

  // Category-driven simplified layouts for all other modules
  switch (mod.categoryId) {
    case 'pos':
      return (
        <div className="space-y-2.5">
          <div className="flex items-center justify-between text-[11px] pb-1.5 border-b border-slate-100 dark:border-slate-800">
            <span className="text-slate-600 dark:text-slate-300 font-medium">
              {branches > 1 ? `${branches} Checkout Lanes` : 'Counter Register #01'}
            </span>
            <span className="font-mono font-bold text-slate-900 dark:text-white">
              {formatCurrency(sampleAmountMedium, currency)}
            </span>
          </div>
          <div className="grid grid-cols-3 gap-1.5 text-[10px] font-semibold text-center">
            <div className="py-1 px-1.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
              Cash
            </div>
            <div className="py-1 px-1.5 rounded-md bg-blue-50 dark:bg-blue-950/70 text-blue-700 dark:text-blue-300">
              Transfer
            </div>
            <div className="py-1 px-1.5 rounded-md bg-lime-100/80 dark:bg-lime-950/50 text-lime-800 dark:text-lime-300">
              Card POS
            </div>
          </div>
          <div className="text-[10px] text-slate-500 dark:text-slate-400 flex items-center justify-between">
            <span>Barcode &amp; Thermal Receipt Ready</span>
            <span className="text-lime-700 dark:text-lime-400 font-semibold">Offline Sync</span>
          </div>
        </div>
      );

    case 'inventory':
      return (
        <div className="space-y-2">
          <div className="flex items-center justify-between text-[11px]">
            <span className="text-slate-600 dark:text-slate-300 font-medium">
              Stock Across {warehouses} {warehouses === 1 ? 'Depot' : 'Depots'}
            </span>
            <span className="font-mono font-bold text-slate-900 dark:text-white">2,480 SKUs</span>
          </div>
          <div className="space-y-1.5">
            {Array.from({ length: Math.min(warehouses, 2) }).map((_, idx) => (
              <div key={idx} className="space-y-1">
                <div className="flex items-center justify-between text-[10px] text-slate-500 dark:text-slate-400">
                  <span>{idx === 0 ? 'Central Warehouse' : `Regional Depot #${idx + 1}`}</span>
                  <span className="font-mono">{idx === 0 ? '92%' : '78%'}</span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    className={`h-full rounded-full ${
                      idx === 0 ? 'bg-blue-700 dark:bg-lime-400 w-[92%]' : 'bg-blue-500 dark:bg-blue-400 w-[78%]'
                    }`}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      );

    case 'accounting':
      return (
        <div className="space-y-2.5">
          <div className="flex items-end justify-between gap-2 h-12 pt-1">
            {[42, 68, 54, 85, 72, 96].map((height, idx) => (
              <div key={idx} className="flex-1 flex flex-col items-center gap-1 h-full justify-end">
                <div
                  className={`w-full rounded-t-sm transition-all duration-300 ${
                    idx === 5
                      ? 'bg-lime-500 dark:bg-lime-400'
                      : 'bg-blue-600/80 dark:bg-blue-500/70'
                  }`}
                  style={{ height: `${height}%` }}
                />
              </div>
            ))}
          </div>
          <div className="flex items-center justify-between text-[10px] text-slate-500 dark:text-slate-400 pt-1 border-t border-slate-100 dark:border-slate-800">
            <span>VAT Auto-Calc ({currency.vatPercentage}%)</span>
            <span className="font-mono font-bold text-slate-800 dark:text-slate-200">
              +{formatCurrency(sampleAmountLarge, currency)}
            </span>
          </div>
        </div>
      );

    case 'sales_crm':
      return (
        <div className="space-y-2">
          <div className="flex items-center justify-between text-[11px]">
            <span className="text-slate-600 dark:text-slate-300 font-medium">Active Pipeline</span>
            <span className="font-mono font-bold text-blue-700 dark:text-lime-400">24 Deals</span>
          </div>
          <div className="grid grid-cols-3 gap-1.5 text-[10px]">
            <div className="p-1.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700">
              <div className="text-slate-400">Leads</div>
              <div className="font-bold text-slate-800 dark:text-white">12</div>
            </div>
            <div className="p-1.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700">
              <div className="text-slate-400">Quotes</div>
              <div className="font-bold text-slate-800 dark:text-white">7</div>
            </div>
            <div className="p-1.5 rounded-lg bg-lime-50 dark:bg-lime-950/50 border border-lime-200 dark:border-lime-800">
              <div className="text-lime-700 dark:text-lime-400">Won</div>
              <div className="font-bold text-lime-800 dark:text-lime-300">5</div>
            </div>
          </div>
        </div>
      );

    case 'purchasing':
      return (
        <div className="space-y-2 text-[11px]">
          <div className="flex items-center justify-between">
            <span className="text-slate-600 dark:text-slate-300">Open Purchase Orders</span>
            <span className="font-mono font-bold text-slate-900 dark:text-white">6 Pending GRN</span>
          </div>
          <div className="flex items-center justify-between text-[10px] text-slate-500 dark:text-slate-400 pt-1 border-t border-slate-100 dark:border-slate-800">
            <span>3-Way Invoice Match</span>
            <span className="text-lime-700 dark:text-lime-400 font-semibold">Auto-Verified</span>
          </div>
        </div>
      );

    case 'ecommerce':
      return (
        <div className="space-y-2 text-[11px]">
          <div className="flex items-center justify-between">
            <span className="text-slate-600 dark:text-slate-300">Web Storefront Catalog</span>
            <span className="text-lime-700 dark:text-lime-400 font-bold">Live Sync</span>
          </div>
          <div className="flex items-center justify-between text-[10px] text-slate-500 dark:text-slate-400 pt-1 border-t border-slate-100 dark:border-slate-800">
            <span>Online Orders Today: 18</span>
            <span className="font-mono font-bold text-slate-800 dark:text-slate-200">
              {formatCurrency(sampleAmountMedium, currency)}
            </span>
          </div>
        </div>
      );

    case 'operations':
      return (
        <div className="space-y-2 text-[11px]">
          <div className="flex items-center justify-between">
            <span className="text-slate-600 dark:text-slate-300">Active Team Workspace</span>
            <span className="font-mono font-bold text-blue-700 dark:text-lime-400">{users} Staff</span>
          </div>
          <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <div className="h-full bg-lime-500 dark:bg-lime-400 w-[88%]" />
          </div>
          <div className="flex items-center justify-between text-[10px] text-slate-500 dark:text-slate-400">
            <span>Attendance &amp; Tasks On Track</span>
            <span>88% Completed</span>
          </div>
        </div>
      );

    case 'marketing':
      return (
        <div className="space-y-2 text-[11px]">
          <div className="flex items-center justify-between">
            <span className="text-slate-600 dark:text-slate-300">Active Growth Campaigns</span>
            <span className="font-mono font-bold text-blue-700 dark:text-lime-400">3 Live</span>
          </div>
          <div className="grid grid-cols-2 gap-1.5 text-[10px]">
            <div className="p-1.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700">
              <div className="text-slate-400">Open Rate</div>
              <div className="font-bold text-slate-800 dark:text-white">44.2%</div>
            </div>
            <div className="p-1.5 rounded-lg bg-lime-50 dark:bg-lime-950/50 border border-lime-200 dark:border-lime-800">
              <div className="text-lime-700 dark:text-lime-400">Leads Won</div>
              <div className="font-bold text-lime-800 dark:text-lime-300">+38</div>
            </div>
          </div>
        </div>
      );

    case 'subscriptions':
      return (
        <div className="space-y-2 text-[11px]">
          <div className="flex items-center justify-between">
            <span className="text-slate-600 dark:text-slate-300">Recurring Contracts &amp; Plans</span>
            <span className="font-mono font-bold text-slate-900 dark:text-white">
              {formatCurrency(sampleAmountMedium, currency)}/mo
            </span>
          </div>
          <div className="flex items-center justify-between text-[10px] text-slate-500 dark:text-slate-400 pt-1 border-t border-slate-100 dark:border-slate-800">
            <span>Auto-Renewal Active</span>
            <span className="text-lime-700 dark:text-lime-400 font-semibold">96% Collected</span>
          </div>
        </div>
      );

    case 'helpdesk':
      return (
        <div className="space-y-2 text-[11px]">
          <div className="flex items-center justify-between">
            <span className="text-slate-600 dark:text-slate-300">Support &amp; Dispatch Queue</span>
            <span className="font-mono font-bold text-blue-700 dark:text-lime-400">98.4% SLA</span>
          </div>
          <div className="flex items-center justify-between text-[10px] text-slate-500 dark:text-slate-400 pt-1 border-t border-slate-100 dark:border-slate-800">
            <span>4 Open Tickets • 2 Field Jobs</span>
            <span className="text-lime-700 dark:text-lime-400 font-semibold">On Track</span>
          </div>
        </div>
      );

    case 'documents':
      return (
        <div className="space-y-2 text-[11px]">
          <div className="flex items-center justify-between">
            <span className="text-slate-600 dark:text-slate-300">Digital Vault &amp; E-Sign</span>
            <span className="font-mono font-bold text-slate-900 dark:text-white">128 Verified</span>
          </div>
          <div className="flex items-center justify-between text-[10px] text-slate-500 dark:text-slate-400 pt-1 border-t border-slate-100 dark:border-slate-800">
            <span>OCR + Audit Signatures</span>
            <span className="text-lime-700 dark:text-lime-400 font-semibold">Encrypted</span>
          </div>
        </div>
      );

    case 'manufacturing_mrp':
      return (
        <div className="space-y-2 text-[11px]">
          <div className="flex items-center justify-between">
            <span className="text-slate-600 dark:text-slate-300">Work Centers &amp; QC Gates</span>
            <span className="font-mono font-bold text-blue-700 dark:text-lime-400">99.1% Pass</span>
          </div>
          <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <div className="h-full bg-blue-700 dark:bg-lime-400 w-[86%]" />
          </div>
          <div className="flex items-center justify-between text-[10px] text-slate-500 dark:text-slate-400">
            <span>5 Active Work Orders</span>
            <span>86% Batch Complete</span>
          </div>
        </div>
      );

    case 'hrm_talent':
      return (
        <div className="space-y-2 text-[11px]">
          <div className="flex items-center justify-between">
            <span className="text-slate-600 dark:text-slate-300">Talent &amp; Shift Readiness</span>
            <span className="font-mono font-bold text-blue-700 dark:text-lime-400">{users} Team</span>
          </div>
          <div className="flex items-center justify-between text-[10px] text-slate-500 dark:text-slate-400 pt-1 border-t border-slate-100 dark:border-slate-800">
            <span>Appraisals &amp; Training Synced</span>
            <span className="text-lime-700 dark:text-lime-400 font-semibold">Active Cycle</span>
          </div>
        </div>
      );

    case 'integrations_ai':
      return (
        <div className="space-y-2 text-[11px]">
          <div className="flex items-center justify-between">
            <span className="text-slate-600 dark:text-slate-300">AI Forecasts &amp; Webhooks</span>
            <span className="font-mono font-bold text-lime-700 dark:text-lime-400">200 OK</span>
          </div>
          <div className="flex items-center justify-between text-[10px] text-slate-500 dark:text-slate-400 pt-1 border-t border-slate-100 dark:border-slate-800">
            <span>Real-time API &amp; Alerts</span>
            <span className="text-lime-700 dark:text-lime-400 font-semibold">Connected</span>
          </div>
        </div>
      );

    case 'tax_compliance':
      return (
        <div className="space-y-2 text-[11px]">
          <div className="flex items-center justify-between">
            <span className="text-slate-600 dark:text-slate-300">Fiscal Invoice Clearance</span>
            <span className="font-mono font-bold text-lime-700 dark:text-lime-400">QR Signed</span>
          </div>
          <div className="flex items-center justify-between text-[10px] text-slate-500 dark:text-slate-400 pt-1 border-t border-slate-100 dark:border-slate-800">
            <span>VAT / WHT &amp; E-Invoicing</span>
            <span className="text-blue-700 dark:text-lime-400 font-semibold">Audit Ready</span>
          </div>
        </div>
      );

    case 'payment_gateways':
      return (
        <div className="space-y-2 text-[11px]">
          <div className="flex items-center justify-between">
            <span className="text-slate-600 dark:text-slate-300">Gateway Settlement Sync</span>
            <span className="font-mono font-bold text-lime-700 dark:text-lime-400">Instant</span>
          </div>
          <div className="flex items-center justify-between text-[10px] text-slate-500 dark:text-slate-400 pt-1 border-t border-slate-100 dark:border-slate-800">
            <span>Cards, Banks &amp; Mobile Money</span>
            <span className="text-blue-700 dark:text-lime-400 font-semibold">One-Time Setup</span>
          </div>
        </div>
      );

    default:
      return (
        <div className="space-y-2 text-[11px]">
          <div className="text-slate-600 dark:text-slate-300 line-clamp-2 leading-relaxed">
            {mod.shortDescription}
          </div>
          <div className="flex items-center justify-between text-[10px] text-slate-500 dark:text-slate-400 pt-1 border-t border-slate-100 dark:border-slate-800">
            <span>{mod.category}</span>
            <span className="text-lime-700 dark:text-lime-400 font-semibold">Integrated</span>
          </div>
        </div>
      );
  }
};

export const PackageDashboardPreview: React.FC<PackageDashboardPreviewProps> = ({
  businessType,
  selectedModules,
  users,
  branches,
  warehouses,
  currency,
  billingCycle,
  onRemoveModule,
  onInspectModule
}) => {
  const { t } = useLanguage();
  const { selectedModuleIds } = useMsmeBooks();
  const [viewMode, setViewMode] = useState<'desktop' | 'compact'>('desktop');
  const [focusedModuleId, setFocusedModuleId] = useState<string | null>(null);
  const [activeBranchIndex, setActiveBranchIndex] = useState<number>(0); // 0 = All Branches

  const totalActivatedCount = useMemo(
    () => new Set([...selectedModules.map((m) => m.id), ...selectedModuleIds]).size,
    [selectedModules, selectedModuleIds]
  );

  const [activeSkinId, setActiveSkinId] = useState<DashboardSkinId>(() => {
    try {
      const saved = localStorage.getItem('msmebooks_dashboard_skin_v1') as DashboardSkinId | null;
      return saved || 'classic';
    } catch {
      return 'classic';
    }
  });

  const [enabledEarlyAccessIds, setEnabledEarlyAccessIds] = useState<EarlyAccessFeatureId[]>(() => {
    try {
      const saved = localStorage.getItem('msmebooks_early_access_v1');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore
    }
    return ['kpi-sparklines', 'ai-anomaly-guard', 'predictive-cashflow'];
  });

  useEffect(() => {
    try {
      localStorage.setItem('msmebooks_dashboard_skin_v1', activeSkinId);
    } catch {
      // ignore storage errors
    }
  }, [activeSkinId]);

  useEffect(() => {
    try {
      localStorage.setItem('msmebooks_early_access_v1', JSON.stringify(enabledEarlyAccessIds));
    } catch {
      // ignore storage errors
    }
  }, [enabledEarlyAccessIds]);

  const effectiveSkin = useMemo(() => {
    const requested = DASHBOARD_SKINS.find((s) => s.id === activeSkinId);
    if (requested && totalActivatedCount >= requested.requiredModules) {
      return requested;
    }
    return DASHBOARD_SKINS[0];
  }, [activeSkinId, totalActivatedCount]);

  const toggleEarlyAccessFeature = (featureId: EarlyAccessFeatureId) => {
    setEnabledEarlyAccessIds((prev) =>
      prev.includes(featureId) ? prev.filter((id) => id !== featureId) : [...prev, featureId]
    );
  };

  const hasKpiSparklines =
    totalActivatedCount >= 5 && enabledEarlyAccessIds.includes('kpi-sparklines');
  const hasAiAnomalyGuard =
    totalActivatedCount >= 8 && enabledEarlyAccessIds.includes('ai-anomaly-guard');
  const hasPredictiveCashflow =
    totalActivatedCount >= 12 && enabledEarlyAccessIds.includes('predictive-cashflow');

  const branchMultiplier = activeBranchIndex === 0 ? branches : 1;
  const projectedDailySales = convertFromNGN(245000 * branchMultiplier, currency);
  const projected90dCashBuffer = convertFromNGN(14850000 * branchMultiplier, currency);

  return (
    <div className="mt-10 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/90 p-4 sm:p-6 space-y-5 transition-colors duration-200">
      {/* Preview Header Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-slate-200/80 dark:border-slate-800">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-blue-700 dark:text-lime-400 mb-1">
            <LayoutDashboard className="w-3.5 h-3.5" />
            <span>{t('packageBuilder.visualPreviewTitle')}</span>
          </div>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
            {t('packageBuilder.visualPreviewSubtitle')}
          </p>
        </div>

        {/* Interactive Layout Switcher */}
        <div className="flex items-center gap-3 self-start md:self-auto shrink-0">
          <div className="text-xs text-slate-500 dark:text-slate-400 hidden sm:flex items-center gap-1.5">
            <span className="font-semibold text-slate-800 dark:text-slate-200 tabular-nums">{selectedModules.length}</span>
            <span>{t('packageBuilder.activeWidgetsLabel')}</span>
          </div>

          <div
            className="inline-flex items-center p-1 rounded-xl bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-750 shadow-2xs"
            role="group"
            aria-label="Dashboard layout preview mode"
          >
            <button
              type="button"
              onClick={() => setViewMode('desktop')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                viewMode === 'desktop'
                  ? 'bg-blue-700 text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Monitor className="w-3.5 h-3.5" />
              <span>{t('packageBuilder.desktopLayout')}</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('compact')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                viewMode === 'compact'
                  ? 'bg-blue-700 text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span>{t('packageBuilder.compactLayout')}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Growth Milestone Visual Badge System */}
      <GrowthMilestoneBadges
        activatedCount={totalActivatedCount}
        activeSkinId={effectiveSkin.id}
        onSelectSkin={setActiveSkinId}
        enabledEarlyAccessIds={enabledEarlyAccessIds}
        onToggleEarlyAccess={toggleEarlyAccessFeature}
      />

      {/* Simulated MsmeBooks Application Shell */}
      <div
        className={`mx-auto rounded-xl border bg-white dark:bg-slate-950 shadow-lg overflow-hidden transition-all duration-300 ${
          effectiveSkin.shellBorderClasses
        } ${viewMode === 'compact' ? 'max-w-2xl' : 'w-full'}`}
      >
        {/* App Top Chrome Bar */}
        <div
          className={`px-4 py-3 text-white border-b flex flex-wrap items-center justify-between gap-3 transition-colors duration-300 ${effectiveSkin.chromeClasses}`}
        >
          <div className="flex items-center gap-3">
            <div
              className={`w-7 h-7 rounded-lg flex items-center justify-center font-black text-xs shadow-xs transition-colors ${effectiveSkin.brandBadgeClasses}`}
            >
              M
            </div>
            <div>
              <div className="text-xs font-extrabold tracking-tight text-white flex items-center gap-2">
                <span>MsmeBooks</span>
                <span className="text-slate-500" aria-hidden="true">/</span>
                <span className={`truncate max-w-[180px] sm:max-w-none ${effectiveSkin.accentTextClasses}`}>
                  {businessType}
                </span>
                {effectiveSkin.id !== 'classic' && (
                  <span className="hidden sm:inline-flex items-center px-1.5 py-0.2 rounded bg-white/10 text-[10px] font-bold text-white/90">
                    {effectiveSkin.name}
                  </span>
                )}
              </div>
              <div className="text-[10px] text-slate-400 flex items-center gap-1.5">
                <span>{billingCycle === 'annual' ? 'Annual Plan' : 'Monthly Plan'}</span>
                <span aria-hidden="true">·</span>
                <span>{currency.flagEmoji} {currency.code}</span>
              </div>
            </div>
          </div>

          {/* Interactive Branch Switcher & Scale Summary inside Mockup */}
          <div className="flex flex-wrap items-center gap-2 text-[11px]">
            {branches > 1 ? (
              <div className="flex items-center gap-1 bg-slate-800 border border-slate-700 rounded-lg px-2 py-1">
                <GitBranch className="w-3 h-3 text-lime-400" />
                <select
                  aria-label="Preview branch view"
                  value={activeBranchIndex}
                  onChange={(e) => setActiveBranchIndex(Number(e.target.value))}
                  className="bg-transparent text-white font-semibold text-[11px] focus:outline-hidden cursor-pointer pr-1"
                >
                  <option value={0} className="bg-slate-900 text-white">
                    All {branches} Branches
                  </option>
                  {Array.from({ length: Math.min(branches, 5) }).map((_, idx) => (
                    <option key={idx + 1} value={idx + 1} className="bg-slate-900 text-white">
                      {idx === 0 ? 'HQ Main Branch' : `Branch #${idx + 1}`}
                    </option>
                  ))}
                </select>
              </div>
            ) : (
              <span className="text-slate-300 flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-800/70">
                <GitBranch className="w-3 h-3 text-lime-400" />
                <span>1 Branch</span>
              </span>
            )}

            <span className="text-slate-300 flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-800/70">
              <Warehouse className="w-3 h-3 text-blue-400" />
              <span>{warehouses} {warehouses === 1 ? 'Depot' : 'Depots'}</span>
            </span>

            <span className="text-slate-300 flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-800/70">
              <Users className="w-3 h-3 text-lime-400" />
              <span>{users} Users</span>
            </span>
          </div>
        </div>

        {/* App Body: Sidebar + Main Widget Grid */}
        <div className={`grid grid-cols-1 ${viewMode === 'desktop' ? 'lg:grid-cols-12' : ''}`}>
          
          {/* Simplified App Sidebar */}
          <aside
            className={`${
              viewMode === 'desktop'
                ? 'lg:col-span-3 border-b lg:border-b-0 lg:border-r'
                : 'border-b'
            } border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/70 p-3.5`}
          >
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 px-2 mb-2">
              Workspace Navigation
            </div>

            <div className={`${viewMode === 'compact' ? 'flex items-center gap-1.5 overflow-x-auto pb-1' : 'space-y-1'}`}>
              {/* Always-included Core Overview */}
              <button
                type="button"
                onClick={() => setFocusedModuleId(null)}
                className={`flex items-center gap-2 px-2.5 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                  viewMode === 'desktop' ? 'w-full text-left' : ''
                } ${
                  focusedModuleId === null
                    ? effectiveSkin.activeNavClasses
                    : 'text-slate-700 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800'
                }`}
              >
                <LayoutDashboard className={`w-3.5 h-3.5 shrink-0 ${focusedModuleId === null ? effectiveSkin.activeNavIconClasses : 'text-blue-600 dark:text-lime-400'}`} />
                <span className="truncate">{t('packageBuilder.dashboardOverview')}</span>
              </button>

              {/* Dynamic Selected Module Nav Items */}
              {selectedModules.map((mod) => {
                const isFocused = focusedModuleId === mod.id;
                return (
                  <button
                    key={mod.id}
                    type="button"
                    onClick={() => setFocusedModuleId(isFocused ? null : mod.id)}
                    className={`flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                      viewMode === 'desktop' ? 'w-full text-left' : ''
                    } ${
                      isFocused
                        ? effectiveSkin.activeNavClasses
                        : 'text-slate-700 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800'
                    }`}
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <ModuleIcon
                        name={mod.iconName}
                        className={`w-3.5 h-3.5 shrink-0 ${
                          isFocused ? effectiveSkin.activeNavIconClasses : 'text-blue-700 dark:text-blue-400'
                        }`}
                      />
                      <span className="truncate">{mod.name}</span>
                    </span>
                  </button>
                );
              })}

              {/* Dynamic Multi-Branch / Multi-Warehouse Nav Items */}
              {branches > 1 && (
                <div
                  className={`flex items-center gap-2 px-2.5 py-1.5 text-[11px] font-medium text-slate-500 dark:text-slate-400 whitespace-nowrap ${
                    viewMode === 'desktop' ? 'pt-2 mt-2 border-t border-slate-200/70 dark:border-slate-800' : ''
                  }`}
                >
                  <GitBranch className="w-3.5 h-3.5 text-lime-600 dark:text-lime-400 shrink-0" />
                  <span>Branch Sync ({branches})</span>
                </div>
              )}
            </div>
          </aside>

          {/* Main Dashboard Workspace Canvas */}
          <div className={`${viewMode === 'desktop' ? 'lg:col-span-9' : ''} p-4 sm:p-5 space-y-5 bg-white dark:bg-slate-950`}>
            
            {/* Core Top Metrics Strip (Clean unboxed dividers instead of nested cards) */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pb-4 border-b border-slate-200/80 dark:border-slate-800">
              <div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">
                  Daily Volume ({activeBranchIndex === 0 && branches > 1 ? `${branches} Branches` : 'Single Branch'})
                </div>
                <div className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white font-mono mt-0.5 flex items-center gap-1.5">
                  <span>{formatCurrency(projectedDailySales, currency)}</span>
                  <TrendingUp className="w-3.5 h-3.5 text-lime-600 dark:text-lime-400" />
                </div>
                {hasKpiSparklines && (
                  <div className="text-[10px] font-bold text-emerald-700 dark:text-emerald-400 mt-0.5 tabular-nums">
                    +14.2% velocity (Early Access)
                  </div>
                )}
              </div>

              <div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">
                  Provisioned Seats
                </div>
                <div className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white font-mono mt-0.5">
                  {users} Active
                </div>
                {hasKpiSparklines && (
                  <div className="text-[10px] font-bold text-blue-700 dark:text-blue-400 mt-0.5 tabular-nums">
                    99.2% SLA uptime
                  </div>
                )}
              </div>

              <div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">
                  Storage &amp; Outlets
                </div>
                <div className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white font-mono mt-0.5">
                  {branches}B · {warehouses}W
                </div>
                {hasKpiSparklines && (
                  <div className="text-[10px] font-bold text-emerald-700 dark:text-emerald-400 mt-0.5">
                    Live ledger sync
                  </div>
                )}
              </div>

              <div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">
                  Active Add-On Widgets
                </div>
                <div className="text-base sm:text-lg font-extrabold text-blue-700 dark:text-lime-400 font-mono mt-0.5">
                  {selectedModules.length} Modules
                </div>
                {hasKpiSparklines && (
                  <div className="text-[10px] font-bold text-indigo-700 dark:text-indigo-400 mt-0.5 tabular-nums">
                    {totalActivatedCount} total activated
                  </div>
                )}
              </div>
            </div>

            {/* Unlocked Early-Access Previews Inside Workspace */}
            {(hasAiAnomalyGuard || hasPredictiveCashflow) && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {hasAiAnomalyGuard && (
                  <div className="p-3 rounded-xl bg-indigo-50/70 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800/80 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <ShieldCheck className="w-4 h-4 text-indigo-700 dark:text-indigo-300 shrink-0" />
                      <div className="min-w-0">
                        <div className="text-[11px] font-extrabold text-slate-900 dark:text-white truncate">
                          AI Anomaly Guard · Early Access
                        </div>
                        <div className="text-[10px] text-slate-600 dark:text-slate-300 truncate">
                          0 duplicate vouchers · 0 margin leaks detected
                        </div>
                      </div>
                    </div>
                    <span className="px-2 py-0.5 rounded bg-indigo-600 text-white text-[10px] font-bold shrink-0">
                      Nominal
                    </span>
                  </div>
                )}

                {hasPredictiveCashflow && (
                  <div className="p-3 rounded-xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/70 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Sparkles className="w-4 h-4 text-amber-700 dark:text-amber-300 shrink-0" />
                      <div className="min-w-0">
                        <div className="text-[11px] font-extrabold text-slate-900 dark:text-white truncate">
                          2027 Predictive Cashflow · VIP Beta
                        </div>
                        <div className="text-[10px] text-slate-600 dark:text-slate-300 truncate">
                          90-day projected net liquidity reserve
                        </div>
                      </div>
                    </div>
                    <span className="font-mono tabular-nums text-xs font-black text-amber-800 dark:text-amber-300 shrink-0">
                      {formatCurrency(projected90dCashBuffer, currency)}
                    </span>
                  </div>
                )}
              </div>
            )}

            {/* Dynamic Selected Module Widgets Grid */}
            {selectedModules.length === 0 ? (
              <div className="py-10 text-center rounded-xl border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-900/40 px-4">
                <Layers className="w-8 h-8 text-blue-600 dark:text-lime-400 mx-auto mb-2 opacity-80" />
                <div className="text-sm font-bold text-slate-800 dark:text-white">
                  {t('packageBuilder.emptyPreviewTitle')}
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-md mx-auto">
                  {t('packageBuilder.emptyPreviewDesc')}
                </p>
              </div>
            ) : (
              <div
                className={`grid grid-cols-1 ${
                  viewMode === 'desktop' ? 'sm:grid-cols-2' : ''
                } gap-4`}
              >
                {selectedModules.map((mod) => {
                  const isFocused = focusedModuleId === mod.id;
                  return (
                    <div
                      key={mod.id}
                      onClick={() => setFocusedModuleId(isFocused ? null : mod.id)}
                      className={`group rounded-xl p-4 border transition-all duration-200 cursor-pointer flex flex-col justify-between ${
                        isFocused
                          ? 'bg-blue-50/60 dark:bg-blue-950/35 border-blue-600 dark:border-lime-400 ring-2 ring-blue-600/20 dark:ring-lime-400/25 shadow-md'
                          : 'bg-slate-50/70 dark:bg-slate-900 border-slate-200/90 dark:border-slate-800 hover:border-blue-400 dark:hover:border-blue-500'
                      }`}
                    >
                      {/* Widget Header */}
                      <div className="flex items-start justify-between gap-2 mb-3">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div
                            className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                              isFocused
                                ? 'bg-blue-700 text-white dark:bg-lime-400 dark:text-slate-950'
                                : 'bg-blue-100/80 dark:bg-blue-950 text-blue-700 dark:text-lime-400'
                            }`}
                          >
                            <ModuleIcon name={mod.iconName} className="w-4 h-4" />
                          </div>
                          <div className="min-w-0">
                            <h4 className="text-xs font-extrabold text-slate-900 dark:text-white truncate">
                              {mod.name}
                            </h4>
                            <div className="text-[10px] text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                              <span className="truncate">{mod.category}</span>
                              <span aria-hidden="true">·</span>
                              <span className="text-lime-700 dark:text-lime-400 font-semibold flex items-center gap-0.5 shrink-0">
                                <Check className="w-2.5 h-2.5" />
                                Active
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Widget Actions: Inspect & Remove */}
                        <div
                          className="flex items-center gap-1 shrink-0"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            type="button"
                            onClick={() => onInspectModule(mod)}
                            title={`Inspect ${mod.name}`}
                            aria-label={`Inspect ${mod.name}`}
                            className="p-1 rounded-md text-slate-400 hover:text-blue-700 dark:hover:text-lime-400 hover:bg-slate-200/70 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                          >
                            <ArrowUpRight className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onRemoveModule(mod.id)}
                            title={`Remove ${mod.name} from preview`}
                            aria-label={`Remove ${mod.name} from preview`}
                            className="p-1 rounded-md text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      {/* Simplified Functional Module Preview */}
                      {renderModuleWidgetBody(mod, branches, warehouses, users, currency)}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
