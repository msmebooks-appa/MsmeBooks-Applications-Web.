import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { useMsmeBooks } from '../context/MsmeBooksContext';
import { getModuleTechnicalRequirements } from '../utils/moduleTechnicalSpecs';
import { ModuleIcon } from './ModuleIcon';
import { BusinessModule } from '../types';
import {
  Wifi,
  WifiOff,
  Cloud,
  RefreshCw,
  CheckCircle2,
  ShieldCheck,
  Database,
  ChevronDown,
  X,
  Search,
  ArrowRight,
  Globe,
} from 'lucide-react';

interface ConnectionStatusIndicatorProps {
  variant?: 'navbar' | 'mobile' | 'banner';
  className?: string;
}

type OfflineTab = 'offline-ready' | 'my-bundle' | 'cloud-only';

export const ConnectionStatusIndicator: React.FC<ConnectionStatusIndicatorProps> = ({
  variant = 'navbar',
  className = '',
}) => {
  const { t } = useLanguage();
  const {
    modules,
    selectedModuleIds,
    setInspectingModule,
    offlineOnlyFilter,
    setOfflineOnlyFilter,
  } = useMsmeBooks();

  const [isOnline, setIsOnline] = useState<boolean>(() => {
    return typeof navigator !== 'undefined' ? navigator.onLine : true;
  });
  const [isSimulatedOffline, setIsSimulatedOffline] = useState<boolean>(false);
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<OfflineTab>('offline-ready');
  const [moduleSearch, setModuleSearch] = useState<string>('');
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [syncProgress, setSyncProgress] = useState<number>(100);
  const popoverRef = useRef<HTMLDivElement>(null);

  const effectiveOffline = !isOnline || isSimulatedOffline;

  const {
    activeModules,
    offlineReadyModules,
    cloudRequiredModules,
    selectedOfflineCount,
    selectedCloudCount,
    offlineCategoriesSummary,
  } = useMemo(() => {
    const active = modules.filter((m) => m.active);
    const offlineMods: BusinessModule[] = [];
    const cloudMods: BusinessModule[] = [];
    const categoryCounts = new Map<string, number>();

    active.forEach((mod) => {
      const specs = getModuleTechnicalRequirements(mod);
      if (specs.offlineCapable) {
        offlineMods.push(mod);
        categoryCounts.set(mod.category, (categoryCounts.get(mod.category) || 0) + 1);
      } else {
        cloudMods.push(mod);
      }
    });

    const selectedSet = new Set(selectedModuleIds);
    const selOffline = offlineMods.filter((m) => selectedSet.has(m.id)).length;
    const selCloud = cloudMods.filter((m) => selectedSet.has(m.id)).length;

    const topCategories = Array.from(categoryCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6);

    return {
      activeModules: active,
      offlineReadyModules: offlineMods,
      cloudRequiredModules: cloudMods,
      selectedOfflineCount: selOffline,
      selectedCloudCount: selCloud,
      offlineCategoriesSummary: topCategories,
    };
  }, [modules, selectedModuleIds]);

  const tabModules = useMemo(() => {
    const q = moduleSearch.trim().toLowerCase();
    const selectedSet = new Set(selectedModuleIds);

    let pool: Array<{ module: BusinessModule; offlineCapable: boolean; note: string }> = [];

    if (activeTab === 'offline-ready') {
      pool = offlineReadyModules.map((mod) => {
        const specs = getModuleTechnicalRequirements(mod);
        return {
          module: mod,
          offlineCapable: true,
          note: specs.minBandwidth,
        };
      });
    } else if (activeTab === 'cloud-only') {
      pool = cloudRequiredModules.map((mod) => {
        const specs = getModuleTechnicalRequirements(mod);
        return {
          module: mod,
          offlineCapable: false,
          note: specs.minBandwidth,
        };
      });
    } else {
      pool = activeModules
        .filter((mod) => selectedSet.has(mod.id))
        .map((mod) => {
          const specs = getModuleTechnicalRequirements(mod);
          return {
            module: mod,
            offlineCapable: specs.offlineCapable,
            note: specs.minBandwidth,
          };
        });
    }

    if (!q) return pool;
    return pool.filter(
      ({ module }) =>
        module.name.toLowerCase().includes(q) ||
        module.category.toLowerCase().includes(q) ||
        module.shortDescription.toLowerCase().includes(q)
    );
  }, [activeTab, moduleSearch, activeModules, offlineReadyModules, cloudRequiredModules, selectedModuleIds]);

  const runSyncProgress = () => {
    setIsSyncing(true);
    setSyncProgress(15);
    const t1 = window.setTimeout(() => setSyncProgress(52), 300);
    const t2 = window.setTimeout(() => setSyncProgress(84), 700);
    const t3 = window.setTimeout(() => {
      setSyncProgress(100);
      setIsSyncing(false);
    }, 1200);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
    };
  };

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      runSyncProgress();
    };
    const handleOffline = () => {
      setIsOnline(false);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Close popover on click outside or Escape
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const toggleSimulation = () => {
    const nextState = !isSimulatedOffline;
    setIsSimulatedOffline(nextState);
    if (!nextState) {
      runSyncProgress();
    }
  };

  const triggerManualSync = () => {
    runSyncProgress();
  };

  const handleBrowseOfflineMarketplace = () => {
    setOfflineOnlyFilter(true);
    setIsOpen(false);
    const el = document.getElementById('marketplace');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  // Variant 1: Alert Banner (shown when offline)
  if (variant === 'banner') {
    if (!effectiveOffline) return null;

    return (
      <div className="bg-amber-700 text-white text-xs py-2 px-4 shadow-sm border-b border-amber-600/50 relative z-30 transition-colors">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="p-1 rounded-lg bg-amber-900/50 shrink-0">
              <WifiOff className="w-3.5 h-3.5 text-amber-200" />
            </span>
            <span className="font-extrabold uppercase tracking-wide text-amber-100 text-[11px] shrink-0">
              {t('connection.offline')}:
            </span>
            <span className="text-white/95 truncate">
              <strong className="font-mono tabular-nums">{offlineReadyModules.length}</strong> modules remain fully functional offline (POS, Inventory, CRM, Payroll &amp; Field Ops).
              {selectedModuleIds.length > 0 && (
                <>
                  {' '}
                  Your bundle: <strong className="font-mono tabular-nums">{selectedOfflineCount}/{selectedModuleIds.length}</strong> offline-ready.
                </>
              )}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleBrowseOfflineMarketplace}
              className="px-2.5 py-1 rounded-lg bg-amber-900/60 hover:bg-amber-900 text-amber-100 font-bold text-[11px] transition-colors cursor-pointer whitespace-nowrap"
            >
              Show Offline Modules
            </button>
            {isSimulatedOffline && (
              <button
                type="button"
                onClick={toggleSimulation}
                className="px-2.5 py-1 rounded-lg bg-white text-amber-950 font-bold text-[11px] hover:bg-amber-50 cursor-pointer shadow-xs transition-colors whitespace-nowrap"
              >
                Resume Online
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Variant 2: Mobile Drawer Row
  if (variant === 'mobile') {
    return (
      <div
        className={`p-3 rounded-xl border transition-colors space-y-2.5 ${
          effectiveOffline
            ? 'bg-amber-500/10 border-amber-500/40 text-amber-950 dark:text-amber-200'
            : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
        } ${className}`}
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            {effectiveOffline ? (
              <WifiOff className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
            ) : (
              <Wifi className="w-4 h-4 text-emerald-600 dark:text-lime-400 shrink-0" />
            )}
            <span className="text-xs font-bold">
              {effectiveOffline ? 'Offline Mode Active' : 'Offline Mode Readiness'}
            </span>
          </div>

          <button
            type="button"
            onClick={toggleSimulation}
            className={`text-[10px] px-2 py-0.5 rounded-md font-bold transition-colors cursor-pointer border whitespace-nowrap ${
              isSimulatedOffline
                ? 'bg-amber-600 text-white border-amber-500'
                : 'bg-white dark:bg-slate-700 text-slate-700 dark:text-slate-200 border-slate-300 dark:border-slate-600'
            }`}
          >
            {isSimulatedOffline ? 'Resume Online' : 'Simulate Offline'}
          </button>
        </div>

        <div className="text-[11px] leading-relaxed text-slate-600 dark:text-slate-300 tabular-nums">
          <strong className="text-emerald-700 dark:text-lime-400">
            {offlineReadyModules.length} of {activeModules.length}
          </strong>{' '}
          modules run fully offline (POS, Inventory, CRM, Biometric Payroll, Field Ops).
          {selectedModuleIds.length > 0 && (
            <span className="block mt-0.5 text-slate-500 dark:text-slate-400">
              Selected bundle: <strong className="text-slate-800 dark:text-slate-200">{selectedOfflineCount}/{selectedModuleIds.length}</strong> offline-capable.
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={handleBrowseOfflineMarketplace}
          className="w-full py-1.5 px-2.5 rounded-lg bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 text-blue-800 dark:text-lime-300 text-[11px] font-bold flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <WifiOff className="w-3 h-3" />
          <span>View Offline-Ready Modules in Marketplace</span>
        </button>
      </div>
    );
  }

  // Variant 3: Desktop Navbar Offline Mode Indicator + Module Availability Inspector
  return (
    <div className={`relative ${className}`} ref={popoverRef}>
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-label={`Offline Mode Status: ${effectiveOffline ? 'Offline' : 'Online'}, ${offlineReadyModules.length} modules functional offline`}
        title={`Offline Mode: ${offlineReadyModules.length} modules work without internet (${cloudRequiredModules.length} cloud-only). Click to inspect.`}
        className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-xs font-bold transition-colors cursor-pointer shadow-2xs whitespace-nowrap shrink-0 focus:outline-hidden focus:ring-2 focus:ring-blue-500/40 ${
          effectiveOffline
            ? 'bg-amber-100 dark:bg-amber-950/80 border-amber-400 dark:border-amber-600 text-amber-950 dark:text-amber-200'
            : isSyncing
              ? 'bg-blue-50 dark:bg-blue-950/70 border-blue-300 dark:border-blue-700 text-blue-900 dark:text-blue-200'
              : offlineOnlyFilter
                ? 'bg-amber-50 dark:bg-amber-950/60 border-amber-300 dark:border-amber-700 text-amber-900 dark:text-amber-200'
                : 'bg-slate-100/90 dark:bg-slate-850 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-blue-400 dark:hover:border-lime-400'
        }`}
      >
        {effectiveOffline ? (
          <WifiOff className="w-3.5 h-3.5 text-amber-700 dark:text-amber-400 shrink-0" />
        ) : isSyncing ? (
          <RefreshCw className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 animate-spin shrink-0" />
        ) : (
          <Wifi className="w-3.5 h-3.5 text-emerald-600 dark:text-lime-400 shrink-0" />
        )}

        <span className="hidden lg:inline text-[11px] font-bold">
          {effectiveOffline
            ? 'Offline Mode'
            : isSyncing
              ? t('connection.syncing')
              : 'Offline Mode'}
        </span>

        <span
          className={`hidden xl:inline font-mono tabular-nums text-[10.5px] font-extrabold ${
            effectiveOffline
              ? 'text-amber-800 dark:text-amber-300'
              : 'text-emerald-700 dark:text-lime-400'
          }`}
        >
          {offlineReadyModules.length} Ready
        </span>

        <ChevronDown
          className={`w-3 h-3 text-slate-400 transition-transform duration-200 shrink-0 ${
            isOpen ? 'rotate-180' : ''
          }`}
        />
      </button>

      {/* Floating Popover: Live Offline Mode & Module Functionality Directory */}
      {isOpen && (
        <div className="absolute right-0 mt-2 w-[min(94vw,430px)] bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden z-50 animate-in fade-in zoom-in-95 duration-150">
          {/* Header */}
          <div className="p-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 flex items-start justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <div
                className={`p-2 rounded-xl shrink-0 ${
                  effectiveOffline
                    ? 'bg-amber-100 dark:bg-amber-950/80 text-amber-700 dark:text-amber-400'
                    : 'bg-emerald-100 dark:bg-emerald-950/80 text-emerald-700 dark:text-lime-400'
                }`}
              >
                {effectiveOffline ? <WifiOff className="w-5 h-5" /> : <Cloud className="w-5 h-5" />}
              </div>
              <div className="min-w-0">
                <h4 className="text-sm font-black text-slate-900 dark:text-white leading-tight">
                  {effectiveOffline ? 'Offline Mode Active' : 'Offline Mode Readiness'}
                </h4>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium mt-0.5 tabular-nums">
                  {effectiveOffline
                    ? 'Cloud disconnected · Offline-capable modules run locally'
                    : `Connected · ${offlineReadyModules.length} of ${activeModules.length} modules work offline`}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Close Offline Mode panel"
              className="p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-4 space-y-3">
            {/* Summary Strip */}
            <div className="grid grid-cols-3 gap-2 text-center tabular-nums">
              <div className="p-2 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/40 border border-emerald-200/80 dark:border-emerald-800/70">
                <div className="text-base font-black font-mono text-emerald-700 dark:text-lime-400">
                  {offlineReadyModules.length}
                </div>
                <div className="text-[10px] font-bold text-slate-600 dark:text-slate-300">
                  Work Offline
                </div>
              </div>

              <div className="p-2 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
                <div className="text-base font-black font-mono text-slate-800 dark:text-slate-100">
                  {cloudRequiredModules.length}
                </div>
                <div className="text-[10px] font-bold text-slate-500 dark:text-slate-400">
                  Cloud-Only
                </div>
              </div>

              <div className="p-2 rounded-xl bg-blue-50/70 dark:bg-blue-950/40 border border-blue-200/80 dark:border-blue-800/70">
                <div className="text-base font-black font-mono text-blue-700 dark:text-blue-300">
                  {selectedModuleIds.length > 0
                    ? `${selectedOfflineCount}/${selectedModuleIds.length}`
                    : '0/0'}
                </div>
                <div className="text-[10px] font-bold text-slate-600 dark:text-slate-300">
                  Your Bundle
                </div>
              </div>
            </div>

            {/* Category Breakdown Text */}
            <div className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed bg-slate-50 dark:bg-slate-850 border border-slate-200/80 dark:border-slate-800 rounded-xl px-3 py-2">
              <div className="flex items-center justify-between gap-2 mb-1">
                <span className="font-bold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                  <Database className="w-3.5 h-3.5 text-blue-600 dark:text-lime-400 shrink-0" />
                  <span>Local IndexedDB Queue Categories</span>
                </span>
                <span className="text-[10px] font-mono font-bold text-emerald-700 dark:text-lime-400">
                  Zero data loss
                </span>
              </div>
              <p className="text-[10.5px] text-slate-500 dark:text-slate-400">
                {offlineCategoriesSummary.map(([cat, count]) => `${cat} (${count})`).join(' · ')}
              </p>
              {selectedCloudCount > 0 && (
                <p className="mt-1 text-[10.5px] text-amber-700 dark:text-amber-300 font-semibold">
                  {selectedCloudCount} selected {selectedCloudCount === 1 ? 'module requires' : 'modules require'} live internet (e.g. Gateways, Ledger, or Tax API clearance).
                </p>
              )}
            </div>

            {/* Filter Tabs + Quick Module Search */}
            <div className="space-y-2">
              <div
                role="tablist"
                aria-label="Filter modules by offline support"
                className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[11px]"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'offline-ready'}
                  onClick={() => setActiveTab('offline-ready')}
                  className={`py-1.5 px-2 rounded-lg font-bold transition-colors whitespace-nowrap cursor-pointer ${
                    activeTab === 'offline-ready'
                      ? 'bg-white dark:bg-slate-900 text-emerald-700 dark:text-lime-400 shadow-2xs'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  Offline ({offlineReadyModules.length})
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'my-bundle'}
                  onClick={() => setActiveTab('my-bundle')}
                  className={`py-1.5 px-2 rounded-lg font-bold transition-colors whitespace-nowrap cursor-pointer ${
                    activeTab === 'my-bundle'
                      ? 'bg-white dark:bg-slate-900 text-blue-700 dark:text-blue-300 shadow-2xs'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  Bundle ({selectedModuleIds.length})
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'cloud-only'}
                  onClick={() => setActiveTab('cloud-only')}
                  className={`py-1.5 px-2 rounded-lg font-bold transition-colors whitespace-nowrap cursor-pointer ${
                    activeTab === 'cloud-only'
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xs'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  Online ({cloudRequiredModules.length})
                </button>
              </div>

              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={moduleSearch}
                  onChange={(e) => setModuleSearch(e.target.value)}
                  placeholder="Check if a module works offline (e.g. POS, Payroll)..."
                  aria-label="Filter offline module compatibility list"
                  className="w-full pl-8 pr-7 py-1.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-hidden focus:border-blue-600 dark:focus:border-lime-400"
                />
                {moduleSearch && (
                  <button
                    type="button"
                    onClick={() => setModuleSearch('')}
                    aria-label="Clear filter"
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            {/* Scrollable Module Compatibility List */}
            <div className="max-h-52 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200/80 dark:border-slate-800 rounded-xl">
              {tabModules.length === 0 ? (
                <div className="p-4 text-center text-xs text-slate-500 dark:text-slate-400">
                  {activeTab === 'my-bundle' && selectedModuleIds.length === 0
                    ? 'Select modules in the marketplace to check their offline readiness here.'
                    : 'No modules match this filter.'}
                </div>
              ) : (
                tabModules.slice(0, 30).map(({ module, offlineCapable, note }) => (
                  <button
                    key={module.id}
                    type="button"
                    onClick={() => {
                      setIsOpen(false);
                      setInspectingModule(module);
                    }}
                    className="w-full text-left px-3 py-2 flex items-center justify-between gap-2.5 hover:bg-slate-50 dark:hover:bg-slate-800/70 transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-7 h-7 rounded-lg bg-slate-100 dark:bg-slate-800 text-blue-700 dark:text-lime-400 flex items-center justify-center shrink-0">
                        <ModuleIcon name={module.iconName} className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                          {module.name}
                        </div>
                        <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                          {module.category} · {note}
                        </div>
                      </div>
                    </div>

                    <span
                      className={`inline-flex items-center gap-1 text-[10px] font-bold shrink-0 ${
                        offlineCapable
                          ? 'text-emerald-700 dark:text-lime-400'
                          : 'text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      {offlineCapable ? (
                        <>
                          <CheckCircle2 className="w-3 h-3 shrink-0" />
                          <span>Offline OK</span>
                        </>
                      ) : (
                        <>
                          <Globe className="w-3 h-3 shrink-0" />
                          <span>Online</span>
                        </>
                      )}
                    </span>
                  </button>
                ))
              )}
              {tabModules.length > 30 && (
                <div className="px-3 py-1.5 text-center text-[10.5px] font-semibold text-slate-500 dark:text-slate-400 bg-slate-50/70 dark:bg-slate-950/50">
                  Showing first 30 of {tabModules.length} modules
                </div>
              )}
            </div>

            {/* Sync Progress Bar (SVG Geometry) */}
            <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-850 border border-slate-100 dark:border-slate-800 space-y-1.5">
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-slate-600 dark:text-slate-300 font-medium flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-blue-600 dark:text-lime-400" />
                  <span>Local Cache Sync</span>
                </span>
                <span className="text-slate-700 dark:text-slate-300 font-mono font-bold tabular-nums">
                  {isSyncing ? `Syncing ${syncProgress}%` : `${syncProgress}% Synchronized`}
                </span>
              </div>
              <svg viewBox="0 0 100 4" className="w-full h-1.5 block" aria-hidden="true">
                <rect x="0" y="0" width="100" height="4" rx="2" className="fill-slate-200 dark:fill-slate-800" />
                <rect
                  x="0"
                  y="0"
                  width={Math.max(0, Math.min(100, syncProgress))}
                  height="4"
                  rx="2"
                  className={isSyncing ? 'fill-blue-600 dark:fill-lime-400' : 'fill-emerald-500'}
                />
              </svg>
            </div>

            {/* Footer Controls */}
            <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={triggerManualSync}
                  disabled={isSyncing || effectiveOffline}
                  className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-[11px] font-bold transition-colors cursor-pointer disabled:opacity-40 whitespace-nowrap"
                >
                  <RefreshCw className={`w-3 h-3 ${isSyncing ? 'animate-spin text-blue-600' : ''}`} />
                  <span>{isSyncing ? 'Syncing' : 'Sync'}</span>
                </button>

                <button
                  type="button"
                  onClick={toggleSimulation}
                  className={`px-2.5 py-1.5 rounded-xl font-bold text-[11px] transition-colors cursor-pointer flex items-center gap-1 whitespace-nowrap ${
                    isSimulatedOffline
                      ? 'bg-lime-400 hover:bg-lime-300 text-slate-950 shadow-xs'
                      : 'bg-amber-600 hover:bg-amber-700 text-white shadow-xs'
                  }`}
                >
                  <WifiOff className="w-3 h-3" />
                  <span>{isSimulatedOffline ? 'Go Online' : 'Test Offline'}</span>
                </button>
              </div>

              <button
                type="button"
                onClick={handleBrowseOfflineMarketplace}
                className="px-3 py-1.5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-[11px] font-bold flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>Filter Marketplace</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
