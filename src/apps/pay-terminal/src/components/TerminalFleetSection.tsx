import React, { useState, useMemo, useRef, useEffect } from 'react';
import {
  Monitor,
  CheckCircle2,
  WifiOff,
  AlertTriangle,
  Battery,
  BatteryLow,
  BatteryCharging,
  Wifi,
  Radio,
  Printer,
  Lock,
  Unlock,
  Zap,
  Search,
  LayoutGrid,
  List,
  Store,
  Clock,
  ShieldAlert,
  Copy,
  Check,
  RefreshCw,
  Activity,
  SlidersHorizontal,
  RotateCcw,
  X,
  ChevronDown,
  Loader2,
} from 'lucide-react';
import { Terminal, MerchantAlert, AlertCategory } from '../types';
import { useLanguage } from '../context/LanguageContext';

export type TerminalFilterType = 'All' | 'Online' | 'Offline' | 'Needs Attention';

interface TerminalFleetSectionProps {
  terminals: Terminal[];
  alerts: MerchantAlert[];
  onToggleTerminalLock: (terminalId: string) => void;
  onReconnectTerminal?: (terminalId: string) => void;
  onChargeTerminal?: (terminalId: string) => void;
  onTriggerAlert?: (category: AlertCategory) => void;
  formatAmount: (amount: number) => string;
  selectedBranch?: string;
  onSelectBranch?: (branch: string) => void;
  onBulkReboot?: (terminalIds: string[]) => void;
  onBulkLock?: (terminalIds: string[], lock: boolean) => void;
  onBulkRestartNetwork?: (terminalIds: string[]) => void;
}

export const TerminalFleetSection: React.FC<TerminalFleetSectionProps> = ({
  terminals,
  alerts,
  onToggleTerminalLock,
  onReconnectTerminal,
  onChargeTerminal,
  onTriggerAlert,
  formatAmount,
  selectedBranch = 'All Branches',
  onSelectBranch,
  onBulkReboot,
  onBulkLock,
  onBulkRestartNetwork,
}) => {
  const { t } = useLanguage();
  // Active Filter state: 'All' | 'Online' | 'Offline' | 'Needs Attention'
  const [activeFilter, setActiveFilter] = useState<TerminalFilterType>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'cards' | 'table'>('cards');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Multi-select terminal state
  const [selectedTerminalIds, setSelectedTerminalIds] = useState<string[]>([]);
  const [isBulkActionRunning, setIsBulkActionRunning] = useState<boolean>(false);
  const [activeBulkAction, setActiveBulkAction] = useState<'reboot' | 'lock' | 'unlock' | 'restart_network' | null>(null);
  const [isLockMenuOpen, setIsLockMenuOpen] = useState<boolean>(false);
  const [bulkActionToast, setBulkActionToast] = useState<{
    title: string;
    message: string;
    type: 'success' | 'info';
    timestamp: string;
  } | null>(null);

  const selectAllHeaderRef = useRef<HTMLInputElement>(null);
  const selectAllTableRef = useRef<HTMLInputElement>(null);

  // Helper functions to categorize terminal status considering live alerts
  const isTerminalOffline = (t: Terminal): boolean => {
    const hasOfflineAlert = alerts.some(
      (a) => a.terminalId === t.id && a.category === 'terminal_offline' && !a.isResolved
    );
    return t.status === 'offline' || hasOfflineAlert;
  };

  const isTerminalNeedsAttention = (t: Terminal): boolean => {
    // If it's already offline, that's offline category; but check low battery, paper, security alert, or explicit status
    const hasBatteryAlert = alerts.some(
      (a) => a.terminalId === t.id && a.category === 'low_battery' && !a.isResolved
    ) || t.batteryLevel <= 20;

    const hasSecurityAlert = alerts.some(
      (a) => a.terminalId === t.id && a.category === 'unusual_activity' && !a.isResolved
    );

    const isPaperLow = t.paperLevel !== undefined && t.paperLevel <= 20;

    return (
      t.status === 'needs_attention' ||
      hasBatteryAlert ||
      hasSecurityAlert ||
      isPaperLow
    );
  };

  const isTerminalOnline = (t: Terminal): boolean => {
    // A terminal is considered strictly online if it has online status and is not offline
    return t.status === 'online' && !isTerminalOffline(t);
  };

  // Counts for each filter button
  const counts = useMemo(() => {
    const all = terminals.length;
    const online = terminals.filter((t) => isTerminalOnline(t)).length;
    const offline = terminals.filter((t) => isTerminalOffline(t)).length;
    const needsAttention = terminals.filter((t) => isTerminalNeedsAttention(t)).length;
    return { all, online, offline, needsAttention };
  }, [terminals, alerts]);

  // Filter terminals based on activeFilter, search query, and branch
  const filteredTerminals = useMemo(() => {
    return terminals.filter((t) => {
      // 1. Status Filter
      if (activeFilter === 'Online' && !isTerminalOnline(t)) {
        return false;
      }
      if (activeFilter === 'Offline' && !isTerminalOffline(t)) {
        return false;
      }
      if (activeFilter === 'Needs Attention' && !isTerminalNeedsAttention(t)) {
        return false;
      }

      // 2. Branch Filter (if specified and not 'All Branches')
      if (selectedBranch && selectedBranch !== 'All Branches' && t.branch !== selectedBranch) {
        return false;
      }

      // 3. Search Query Filter
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase().trim();
        const matchId = t.id.toLowerCase().includes(query);
        const matchSerial = t.serialNumber?.toLowerCase().includes(query);
        const matchName = t.name.toLowerCase().includes(query);
        const matchBranch = t.branch.toLowerCase().includes(query);
        const matchCashier = t.cashier.toLowerCase().includes(query);
        const matchModel = t.model.toLowerCase().includes(query);
        if (!matchId && !matchSerial && !matchName && !matchBranch && !matchCashier && !matchModel) {
          return false;
        }
      }

      return true;
    });
  }, [terminals, activeFilter, searchQuery, selectedBranch, alerts]);

  const handleCopyId = (id: string) => {
    navigator.clipboard?.writeText(id);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Selection calculations
  const visibleTerminalIds = useMemo(() => filteredTerminals.map((t) => t.id), [filteredTerminals]);

  const selectedVisibleIds = useMemo(
    () => selectedTerminalIds.filter((id) => visibleTerminalIds.includes(id)),
    [selectedTerminalIds, visibleTerminalIds]
  );
  const selectedVisibleCount = selectedVisibleIds.length;

  const isAllVisibleSelected =
    visibleTerminalIds.length > 0 && selectedVisibleCount === visibleTerminalIds.length;
  const isIndeterminate =
    selectedVisibleCount > 0 && selectedVisibleCount < visibleTerminalIds.length;

  // Sync indeterminate property on DOM checkbox elements
  useEffect(() => {
    if (selectAllHeaderRef.current) {
      selectAllHeaderRef.current.indeterminate = isIndeterminate;
    }
    if (selectAllTableRef.current) {
      selectAllTableRef.current.indeterminate = isIndeterminate;
    }
  }, [isIndeterminate]);

  // Toggle single terminal selection
  const handleToggleSelectTerminal = (id: string) => {
    setSelectedTerminalIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  // Toggle select all visible terminals
  const handleToggleSelectAll = () => {
    if (isAllVisibleSelected) {
      setSelectedTerminalIds((prev) => prev.filter((id) => !visibleTerminalIds.includes(id)));
    } else {
      setSelectedTerminalIds((prev) => Array.from(new Set([...prev, ...visibleTerminalIds])));
    }
  };

  // Clear all selections
  const handleClearSelection = () => {
    setSelectedTerminalIds([]);
    setIsLockMenuOpen(false);
  };

  // Bulk action: Reboot
  const handleExecuteBulkReboot = () => {
    if (selectedTerminalIds.length === 0 || isBulkActionRunning) return;
    setIsBulkActionRunning(true);
    setActiveBulkAction('reboot');
    setIsLockMenuOpen(false);

    const targetIds = [...selectedTerminalIds];
    if (onBulkReboot) {
      onBulkReboot(targetIds);
    } else {
      targetIds.forEach((id) => onReconnectTerminal?.(id));
    }

    setTimeout(() => {
      setIsBulkActionRunning(false);
      setActiveBulkAction(null);
      setBulkActionToast({
        title: 'Bulk Reboot Complete',
        message: `Dispatched cold reboot signal to ${targetIds.length} POS terminal${targetIds.length > 1 ? 's' : ''} (${targetIds.join(', ')}). All units reinitialized into online state.`,
        type: 'success',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      });
    }, 750);
  };

  // Bulk action: Lock or Unlock
  const handleExecuteBulkLock = (lockState: boolean = true) => {
    if (selectedTerminalIds.length === 0 || isBulkActionRunning) return;
    setIsBulkActionRunning(true);
    setActiveBulkAction(lockState ? 'lock' : 'unlock');
    setIsLockMenuOpen(false);

    const targetIds = [...selectedTerminalIds];
    if (onBulkLock) {
      onBulkLock(targetIds, lockState);
    } else {
      targetIds.forEach((id) => {
        const term = terminals.find((t) => t.id === id);
        if (term && term.isLocked !== lockState) {
          onToggleTerminalLock(id);
        }
      });
    }

    setTimeout(() => {
      setIsBulkActionRunning(false);
      setActiveBulkAction(null);
      setBulkActionToast({
        title: lockState ? 'Terminals Remotely Locked' : 'Terminals Unlocked',
        message: lockState
          ? `Remote security lockout applied to ${targetIds.length} terminal${targetIds.length > 1 ? 's' : ''} (${targetIds.join(', ')}). Keypads and card processing disabled.`
          : `Security lock lifted on ${targetIds.length} terminal${targetIds.length > 1 ? 's' : ''} (${targetIds.join(', ')}). Cashiers can now process sales.`,
        type: 'info',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      });
    }, 600);
  };

  // Bulk action: Restart Network
  const handleExecuteBulkRestartNetwork = () => {
    if (selectedTerminalIds.length === 0 || isBulkActionRunning) return;
    setIsBulkActionRunning(true);
    setActiveBulkAction('restart_network');
    setIsLockMenuOpen(false);

    const targetIds = [...selectedTerminalIds];
    if (onBulkRestartNetwork) {
      onBulkRestartNetwork(targetIds);
    } else {
      targetIds.forEach((id) => onReconnectTerminal?.(id));
    }

    setTimeout(() => {
      setIsBulkActionRunning(false);
      setActiveBulkAction(null);
      setBulkActionToast({
        title: 'Network Interfaces Restarted',
        message: `Reset cellular 4G LTE / Wi-Fi modems on ${targetIds.length} terminal${targetIds.length > 1 ? 's' : ''} (${targetIds.join(', ')}). Connected to payment gateway.`,
        type: 'success',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      });
    }, 750);
  };

  // Filter buttons configuration
  const filterButtons: {
    id: TerminalFilterType;
    label: string;
    count: number;
    icon: React.ElementType;
    badgeBg: string;
    activeClass: string;
  }[] = [
    {
      id: 'All',
      label: t('filter.all', 'All'),
      count: counts.all,
      icon: Monitor,
      badgeBg: 'bg-blue-100 text-blue-800 dark:bg-blue-900/60 dark:text-blue-200',
      activeClass: 'bg-[#0F4C81] text-white border-[#0F4C81] shadow-xs',
    },
    {
      id: 'Online',
      label: t('filter.online', 'Online'),
      count: counts.online,
      icon: CheckCircle2,
      badgeBg: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/60 dark:text-emerald-200',
      activeClass: 'bg-emerald-600 text-white border-emerald-600 shadow-xs',
    },
    {
      id: 'Offline',
      label: t('filter.offline', 'Offline'),
      count: counts.offline,
      icon: WifiOff,
      badgeBg: 'bg-rose-100 text-rose-800 dark:bg-rose-900/60 dark:text-rose-200',
      activeClass: 'bg-rose-600 text-white border-rose-600 shadow-xs',
    },
    {
      id: 'Needs Attention',
      label: t('filter.needs_attention', 'Needs Attention'),
      count: counts.needsAttention,
      icon: AlertTriangle,
      badgeBg: 'bg-amber-100 text-amber-800 dark:bg-amber-900/60 dark:text-amber-200',
      activeClass: 'bg-amber-600 text-white border-amber-600 shadow-xs',
    },
  ];

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden space-y-4">
      {/* SECTION HEADER */}
      <div className="p-4 sm:p-6 border-b border-slate-200 dark:border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2.5">
            <h3 className="font-extrabold text-base sm:text-lg text-slate-900 dark:text-white">
              {t('fleet.title', 'Terminal Status & Fleet Management')}
            </h3>
            <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 text-[10px] font-bold">
              {counts.online} {t('status.online', 'Online')} / {counts.all} {t('filter.all', 'Total')}
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1 max-w-2xl">
            {t(
              'fleet.subtitle',
              'Real-time hardware telemetry, battery percentages, paper roll reserves, remote lock controls, and cashier assignments across all retail branches.'
            )}
          </p>
        </div>

        {/* View mode toggle (Cards vs Table) */}
        <div className="flex items-center space-x-2 self-start lg:self-auto">
          <div className="inline-flex bg-slate-100 dark:bg-slate-800 p-1 rounded-xl border border-slate-200 dark:border-slate-700 text-xs">
            <button
              onClick={() => setViewMode('cards')}
              className={`px-3 py-1.5 rounded-lg font-bold flex items-center space-x-1.5 transition-all cursor-pointer ${
                viewMode === 'cards'
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-2xs'
                  : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
              }`}
              title="Card Grid View"
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>{t('fleet.view_cards', 'Cards')}</span>
            </button>
            <button
              onClick={() => setViewMode('table')}
              className={`px-3 py-1.5 rounded-lg font-bold flex items-center space-x-1.5 transition-all cursor-pointer ${
                viewMode === 'table'
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-2xs'
                  : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
              }`}
              title="Table List View"
            >
              <List className="w-3.5 h-3.5" />
              <span>{t('fleet.view_table', 'Table')}</span>
            </button>
          </div>
        </div>
      </div>

      {/* FILTER BUTTONS & SEARCH CONTROLS TOOLBAR */}
      <div className="px-4 sm:px-6 pt-1 pb-3 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800/80">
        {/* The 4 Filter Buttons: 'All', 'Online', 'Offline', 'Needs Attention' */}
        <div className="flex flex-wrap items-center gap-2">
          {filterButtons.map((filter) => {
            const Icon = filter.icon;
            const isActive = activeFilter === filter.id;
            return (
              <button
                key={filter.id}
                id={`btn-filter-${filter.id.toLowerCase().replace(/\s+/g, '-')}`}
                onClick={() => setActiveFilter(filter.id)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center space-x-2 border cursor-pointer ${
                  isActive
                    ? filter.activeClass
                    : 'bg-slate-50 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700/60'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-white' : ''}`} />
                <span>{filter.label}</span>
                <span
                  className={`px-1.5 py-0.2 rounded-full text-[10px] font-black min-w-[20px] text-center ${
                    isActive
                      ? 'bg-white/25 text-white'
                      : 'bg-slate-200/80 dark:bg-slate-700 text-slate-700 dark:text-slate-200'
                  }`}
                >
                  {filter.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Search, Branch filter, and Select All */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Select All Checkbox in Toolbar */}
          <label
            htmlFor="cb-toolbar-select-all"
            className="flex items-center space-x-2 px-3 py-1.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-700/60 select-none shadow-2xs"
            title={isAllVisibleSelected ? "Deselect all visible terminals" : `Select all ${filteredTerminals.length} visible terminals`}
          >
            <input
              type="checkbox"
              id="cb-toolbar-select-all"
              ref={selectAllHeaderRef}
              checked={isAllVisibleSelected}
              onChange={handleToggleSelectAll}
              className="w-4 h-4 rounded border-slate-300 text-[#0F4C81] focus:ring-[#0F4C81] dark:border-slate-600 dark:bg-slate-800 cursor-pointer accent-[#0F4C81]"
            />
            <span className="hidden sm:inline">
              {isAllVisibleSelected ? 'Deselect All' : `Select All (${filteredTerminals.length})`}
            </span>
            <span className="sm:hidden">
              {isAllVisibleSelected ? 'Deselect' : `Select (${filteredTerminals.length})`}
            </span>
          </label>

          <div className="relative flex-1 sm:w-64">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder={t('fleet.search_placeholder', 'Search terminal ID, branch, cashier...')}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 bg-slate-50 dark:bg-slate-800 text-xs rounded-xl border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 placeholder:text-slate-400 focus:outline-hidden focus:border-[#0F4C81]"
            />
          </div>

          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="text-xs text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 font-bold px-1"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {/* BULK ACTION COMMAND BAR (Appears when 1 or more terminals are selected) */}
      {selectedTerminalIds.length > 0 && (
        <div className="mx-4 sm:mx-6 p-4 rounded-2xl bg-slate-900 text-white dark:bg-slate-800/95 border-2 border-[#0F4C81] dark:border-blue-500 shadow-xl flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3 animate-in fade-in slide-in-from-top-2 duration-200">
          {/* Left: Selected Counter & Terminal Badges */}
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 rounded-xl bg-[#0F4C81] dark:bg-blue-600 text-white flex items-center justify-center font-black text-sm shrink-0 shadow-md">
              {selectedTerminalIds.length}
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="font-extrabold text-sm text-white">
                  {selectedTerminalIds.length} {t('fleet.selected', 'Selected')}
                </span>
                <span className="text-[11px] text-slate-300 font-mono">
                  ({selectedVisibleCount} of {filteredTerminals.length} visible)
                </span>
              </div>
              <div className="flex items-center space-x-2 mt-0.5 text-[11px]">
                <button
                  onClick={handleToggleSelectAll}
                  className="text-blue-300 hover:text-white underline cursor-pointer font-semibold"
                >
                  {isAllVisibleSelected ? 'Deselect visible' : `Select all visible (${filteredTerminals.length})`}
                </button>
                <span className="text-slate-500">•</span>
                <button
                  onClick={handleClearSelection}
                  className="text-rose-300 hover:text-rose-100 underline cursor-pointer font-semibold"
                >
                  {t('fleet.clear_selection', 'Clear selection')}
                </button>
              </div>
            </div>
          </div>

          {/* Right: Bulk Action Menu Buttons */}
          <div className="flex flex-wrap items-center gap-2">
            {/* 1. Bulk Reboot Button */}
            <button
              id="btn-bulk-reboot"
              onClick={handleExecuteBulkReboot}
              disabled={isBulkActionRunning}
              className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 active:scale-95 text-white text-xs font-bold transition-all flex items-center space-x-2 border border-slate-600 shadow-sm cursor-pointer disabled:opacity-50"
              title="Dispatches remote cold reboot to all selected terminals"
            >
              <RotateCcw className={`w-3.5 h-3.5 text-blue-400 ${activeBulkAction === 'reboot' ? 'animate-spin' : ''}`} />
              <span>
                {activeBulkAction === 'reboot' ? 'Rebooting...' : `${t('fleet.reboot', 'Reboot')} (${selectedTerminalIds.length})`}
              </span>
            </button>

            {/* 2. Bulk Lock / Unlock Split Action with Menu */}
            <div className="relative inline-block">
              <div className="inline-flex rounded-xl shadow-sm">
                <button
                  id="btn-bulk-lock"
                  onClick={() => handleExecuteBulkLock(true)}
                  disabled={isBulkActionRunning}
                  className="px-3.5 py-2 rounded-l-xl bg-rose-950/80 hover:bg-rose-900 active:scale-95 text-rose-100 text-xs font-bold transition-all flex items-center space-x-2 border border-rose-700/80 cursor-pointer disabled:opacity-50"
                  title="Remotely lock keypads and NFC readers on selected terminals"
                >
                  <Lock className={`w-3.5 h-3.5 text-rose-300 ${activeBulkAction === 'lock' ? 'animate-bounce' : ''}`} />
                  <span>
                    {activeBulkAction === 'lock' ? 'Locking...' : `Lock (${selectedTerminalIds.length})`}
                  </span>
                </button>
                <button
                  id="btn-bulk-lock-menu-toggle"
                  onClick={() => setIsLockMenuOpen((prev) => !prev)}
                  disabled={isBulkActionRunning}
                  className="px-2 py-2 rounded-r-xl bg-rose-950/90 hover:bg-rose-900 border-y border-r border-rose-700/80 text-rose-200 cursor-pointer"
                  title="More lock options (Unlock)"
                >
                  <ChevronDown className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Dropdown Menu for Lock vs Unlock */}
              {isLockMenuOpen && (
                <div className="absolute right-0 mt-1 w-48 rounded-xl bg-slate-900 border border-slate-700 shadow-2xl p-1 z-30 animate-in fade-in zoom-in-95">
                  <button
                    onClick={() => handleExecuteBulkLock(true)}
                    className="w-full text-left px-3 py-2 rounded-lg text-xs font-semibold text-rose-300 hover:bg-rose-950/50 flex items-center space-x-2 transition-colors cursor-pointer"
                  >
                    <Lock className="w-3.5 h-3.5 text-rose-400" />
                    <span>Lock Selected</span>
                  </button>
                  <button
                    onClick={() => handleExecuteBulkLock(false)}
                    className="w-full text-left px-3 py-2 rounded-lg text-xs font-semibold text-emerald-300 hover:bg-emerald-950/50 flex items-center space-x-2 transition-colors cursor-pointer"
                  >
                    <Unlock className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Unlock Selected</span>
                  </button>
                </div>
              )}
            </div>

            {/* 3. Bulk Restart Network Button */}
            <button
              id="btn-bulk-restart-network"
              onClick={handleExecuteBulkRestartNetwork}
              disabled={isBulkActionRunning}
              className="px-3.5 py-2 rounded-xl bg-emerald-950/80 hover:bg-emerald-900 active:scale-95 text-emerald-100 text-xs font-bold transition-all flex items-center space-x-2 border border-emerald-700/80 shadow-sm cursor-pointer disabled:opacity-50"
              title="Reset 4G cellular and Wi-Fi network interfaces on selected terminals"
            >
              <Radio className={`w-3.5 h-3.5 text-emerald-400 ${activeBulkAction === 'restart_network' ? 'animate-pulse' : ''}`} />
              <span>
                {activeBulkAction === 'restart_network' ? 'Restarting...' : `${t('fleet.restart_network', 'Restart Network')} (${selectedTerminalIds.length})`}
              </span>
            </button>

            {/* Clear Selection Button */}
            <button
              onClick={handleClearSelection}
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors cursor-pointer border border-slate-700"
              title="Clear selection"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* BULK ACTION FEEDBACK TOAST */}
      {bulkActionToast && (
        <div className="mx-4 sm:mx-6 p-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-100 flex items-start justify-between gap-3 shadow-sm animate-in fade-in">
          <div className="flex items-start space-x-2.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
            <div>
              <div className="flex items-center space-x-2">
                <p className="font-bold text-xs text-emerald-950 dark:text-emerald-200">{bulkActionToast.title}</p>
                <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-mono">{bulkActionToast.timestamp}</span>
              </div>
              <p className="text-xs text-emerald-800 dark:text-emerald-300 mt-0.5">{bulkActionToast.message}</p>
            </div>
          </div>
          <button
            onClick={() => setBulkActionToast(null)}
            className="text-emerald-700 dark:text-emerald-300 hover:text-emerald-950 dark:hover:text-white text-xs font-bold p-1 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* TERMINALS CONTENT CONTAINER */}
      <div className="px-4 sm:px-6 pb-6">
        {filteredTerminals.length === 0 ? (
          /* EMPTY STATE WHEN FILTER YIELDS 0 RESULTS */
          <div className="py-12 px-4 text-center rounded-2xl border-2 border-dashed border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 max-w-lg mx-auto my-4 space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center mx-auto text-slate-400">
              {activeFilter === 'Offline' ? (
                <CheckCircle2 className="w-6 h-6 text-emerald-500" />
              ) : activeFilter === 'Needs Attention' ? (
                <CheckCircle2 className="w-6 h-6 text-emerald-500" />
              ) : (
                <Search className="w-6 h-6 text-slate-400" />
              )}
            </div>
            <div>
              <h4 className="font-bold text-sm text-slate-900 dark:text-white">
                {activeFilter === 'Offline'
                  ? 'All Terminals Are Currently Online'
                  : activeFilter === 'Needs Attention'
                  ? 'No Terminals Require Attention'
                  : 'No Matching Terminals Found'}
              </h4>
              <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1">
                {activeFilter === 'Offline'
                  ? 'Every terminal device in your fleet is communicating actively with the payment gateway switch.'
                  : activeFilter === 'Needs Attention'
                  ? 'All terminal devices have optimal battery levels, thermal paper reserves, and no active security alerts.'
                  : `No terminals match the criteria: Filter "${activeFilter}"${searchQuery ? ` and query "${searchQuery}"` : ''}.`}
              </p>
            </div>

            <div className="pt-2 flex flex-wrap items-center justify-center gap-2">
              <button
                onClick={() => {
                  setActiveFilter('All');
                  setSearchQuery('');
                }}
                className="px-3.5 py-1.5 rounded-xl bg-[#0F4C81] text-white text-xs font-bold hover:bg-[#0c3c66] transition-colors cursor-pointer"
              >
                View All Terminals ({counts.all})
              </button>

              {activeFilter === 'Offline' && onTriggerAlert && (
                <button
                  onClick={() => onTriggerAlert('terminal_offline')}
                  className="px-3.5 py-1.5 rounded-xl bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800 text-xs font-bold hover:bg-rose-100 transition-colors cursor-pointer flex items-center space-x-1"
                >
                  <WifiOff className="w-3 h-3" />
                  <span>Simulate Offline Event</span>
                </button>
              )}
            </div>
          </div>
        ) : viewMode === 'cards' ? (
          /* ========================================================================= */
          /* CARD GRID VIEW: DYNAMICALLY TOGGLED TERMINAL CARDS                        */
          /* ========================================================================= */
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-5">
            {filteredTerminals.map((t) => {
              const isSelected = selectedTerminalIds.includes(t.id);
              const offline = isTerminalOffline(t);
              const needsAttention = isTerminalNeedsAttention(t);
              const isLocked = t.isLocked;

              const hasOfflineAlert = alerts.some(
                (a) => a.terminalId === t.id && a.category === 'terminal_offline' && !a.isResolved
              );
              const hasBatteryAlert = alerts.some(
                (a) => a.terminalId === t.id && a.category === 'low_battery' && !a.isResolved
              ) || t.batteryLevel <= 20;
              const hasSecurityAlert = alerts.some(
                (a) => a.terminalId === t.id && a.category === 'unusual_activity' && !a.isResolved
              );
              const isPaperLow = t.paperLevel !== undefined && t.paperLevel <= 20;

              return (
                <div
                  key={t.id}
                  id={`terminal-card-${t.id.toLowerCase()}`}
                  onClick={() => handleToggleSelectTerminal(t.id)}
                  className={`relative rounded-2xl p-4 sm:p-5 border transition-all duration-200 flex flex-col justify-between space-y-4 shadow-2xs hover:shadow-md cursor-pointer select-none ${
                    isSelected
                      ? 'ring-2 ring-[#0F4C81] dark:ring-blue-400 bg-blue-50/30 dark:bg-blue-950/30 border-[#0F4C81]/60 shadow-md'
                      : isLocked
                      ? 'bg-rose-50/20 dark:bg-rose-950/10 border-rose-300 dark:border-rose-800/80'
                      : offline
                      ? 'bg-rose-50/15 dark:bg-rose-950/15 border-rose-200 dark:border-rose-800/60'
                      : needsAttention
                      ? 'bg-amber-50/15 dark:bg-amber-950/15 border-amber-200 dark:border-amber-800/60'
                      : 'bg-white dark:bg-slate-900/90 border-slate-200/90 dark:border-slate-800'
                  }`}
                >
                  {/* Top Bar: Multi-Select Checkbox, Terminal ID, Status Badge, Lock Flag */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-start space-x-2.5">
                      {/* Terminal Checkbox */}
                      <div className="pt-0.5" onClick={(e) => e.stopPropagation()}>
                        <label
                          htmlFor={`cb-card-${t.id}`}
                          className="flex items-center cursor-pointer select-none"
                          title={isSelected ? `Deselect ${t.id}` : `Select ${t.id} for bulk action`}
                        >
                          <input
                            type="checkbox"
                            id={`cb-card-${t.id}`}
                            checked={isSelected}
                            onChange={() => handleToggleSelectTerminal(t.id)}
                            className="w-4 h-4 rounded border-slate-300 text-[#0F4C81] focus:ring-[#0F4C81] dark:border-slate-600 dark:bg-slate-800 cursor-pointer accent-[#0F4C81]"
                          />
                        </label>
                      </div>

                      <div>
                        <div className="flex items-center space-x-1.5">
                          <span className="font-mono font-black text-sm text-[#0F4C81] dark:text-blue-400">
                            {t.id}
                          </span>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleCopyId(t.id);
                            }}
                            className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-md transition-colors"
                            title="Copy Terminal ID"
                          >
                            {copiedId === t.id ? (
                              <Check className="w-3 h-3 text-emerald-600" />
                            ) : (
                              <Copy className="w-3 h-3" />
                            )}
                          </button>
                        </div>
                        <h4 className="font-extrabold text-sm text-slate-900 dark:text-white mt-0.5 line-clamp-1">
                          {t.name || t.model}
                        </h4>
                        <p className="text-[11px] text-slate-400 font-mono">
                          S/N: {t.serialNumber || 'MSB-EDGE-POS'}
                        </p>
                      </div>
                    </div>

                    {/* Status Pill */}
                    <div className="flex flex-col items-end space-y-1">
                      {offline ? (
                        <span className="px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-rose-100 dark:bg-rose-950 text-rose-800 dark:text-rose-300 border border-rose-200 dark:border-rose-800 flex items-center space-x-1.5 shadow-2xs">
                          <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-ping"></span>
                          <span>Offline</span>
                        </span>
                      ) : needsAttention ? (
                        <span className="px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-800 flex items-center space-x-1 shadow-2xs">
                          <AlertTriangle className="w-3 h-3 text-amber-600 animate-pulse" />
                          <span>Needs Attention</span>
                        </span>
                      ) : (
                        <span className="px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 flex items-center space-x-1.5 shadow-2xs">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                          <span>Online</span>
                        </span>
                      )}

                      {/* Locked Badge */}
                      {isLocked && (
                        <span className="px-2 py-0.5 rounded-md text-[9px] font-black uppercase bg-rose-600 text-white flex items-center space-x-1 shadow-2xs">
                          <Lock className="w-2.5 h-2.5" />
                          <span>Remote Locked</span>
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Location & Cashier Meta */}
                  <div className="bg-slate-50 dark:bg-slate-800/60 p-3 rounded-xl border border-slate-100 dark:border-slate-800 space-y-1.5 text-xs">
                    <div className="flex items-center justify-between text-slate-600 dark:text-slate-300">
                      <span className="flex items-center space-x-1.5 text-[11px] text-slate-500">
                        <Store className="w-3 h-3 text-slate-400" />
                        <span>Branch:</span>
                      </span>
                      <span className="font-semibold text-slate-800 dark:text-slate-200 text-right truncate max-w-[170px]">
                        {t.branch}
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-slate-600 dark:text-slate-300">
                      <span className="flex items-center space-x-1.5 text-[11px] text-slate-500">
                        <span>Cashier:</span>
                      </span>
                      <span className="font-semibold text-slate-800 dark:text-slate-200">
                        {t.cashier}
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-slate-600 dark:text-slate-300">
                      <span className="flex items-center space-x-1.5 text-[11px] text-slate-500">
                        <Clock className="w-3 h-3 text-slate-400" />
                        <span>Heartbeat:</span>
                      </span>
                      <span className="font-mono text-[11px] text-slate-500">
                        {t.lastActive || 'Just now'}
                      </span>
                    </div>
                  </div>

                  {/* Hardware Telemetry Progress Indicators */}
                  <div className="space-y-2.5 text-xs">
                    {/* Battery Row */}
                    <div>
                      <div className="flex items-center justify-between text-[11px] mb-1">
                        <span className="flex items-center space-x-1 text-slate-500">
                          {t.batteryLevel <= 20 ? (
                            <BatteryLow className="w-3.5 h-3.5 text-rose-500 animate-pulse" />
                          ) : (
                            <Battery className="w-3.5 h-3.5 text-slate-400" />
                          )}
                          <span>Battery Health:</span>
                        </span>
                        <span
                          className={`font-mono font-bold ${
                            t.batteryLevel <= 20
                              ? 'text-rose-600 dark:text-rose-400'
                              : t.batteryLevel <= 40
                              ? 'text-amber-600 dark:text-amber-400'
                              : 'text-emerald-600 dark:text-emerald-400'
                          }`}
                        >
                          {t.batteryLevel}%
                        </span>
                      </div>
                      <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${
                            t.batteryLevel <= 20
                              ? 'bg-rose-500'
                              : t.batteryLevel <= 40
                              ? 'bg-amber-500'
                              : 'bg-emerald-500'
                          }`}
                          style={{ width: `${Math.max(5, t.batteryLevel)}%` }}
                        />
                      </div>
                    </div>

                    {/* Connectivity & Paper Roll Grid */}
                    <div className="grid grid-cols-2 gap-2 text-[11px]">
                      {/* Connectivity */}
                      <div className="p-2 rounded-lg bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 flex items-center justify-between">
                        <span className="flex items-center space-x-1 text-slate-500">
                          {t.connectivity === 'wifi' ? (
                            <Wifi className="w-3 h-3 text-[#0F4C81]" />
                          ) : (
                            <Radio className="w-3 h-3 text-purple-500" />
                          )}
                          <span className="capitalize">{t.connectivity || '4G'}</span>
                        </span>
                        <span className="font-mono text-[10px] text-slate-400">
                          {offline ? 'Lost' : '< 42ms'}
                        </span>
                      </div>

                      {/* Paper Level */}
                      <div className="p-2 rounded-lg bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 flex items-center justify-between">
                        <span className="flex items-center space-x-1 text-slate-500">
                          <Printer className="w-3 h-3 text-slate-400" />
                          <span>Paper:</span>
                        </span>
                        <span
                          className={`font-mono font-bold text-[10px] ${
                            isPaperLow ? 'text-amber-600 dark:text-amber-400' : 'text-slate-700 dark:text-slate-300'
                          }`}
                        >
                          {t.paperLevel !== undefined ? `${t.paperLevel}%` : '75%'}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Today's Sales Volume & Txns */}
                  <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] text-slate-400 uppercase font-semibold">
                        Today&apos;s POS Sales
                      </span>
                      <p className="font-black text-sm text-slate-900 dark:text-white">
                        {formatAmount(t.todaySales || 0)}
                      </p>
                    </div>
                    <span className="text-[11px] font-bold text-[#0F4C81] dark:text-blue-400 bg-white dark:bg-slate-800 px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 shadow-2xs">
                      {t.todayTxCount || t.todayTransactions || 0} Txns
                    </span>
                  </div>

                  {/* Active Alert Banner inside Card if flagged */}
                  {(hasSecurityAlert || hasOfflineAlert || (hasBatteryAlert && t.batteryLevel <= 20)) && (
                    <div className="p-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-rose-800 dark:text-rose-300 text-xs flex items-center space-x-2">
                      <ShieldAlert className="w-4 h-4 text-rose-600 shrink-0" />
                      <div className="min-w-0 flex-1">
                        <p className="font-bold text-[11px] truncate">
                          {hasSecurityAlert
                            ? 'Velocity Security Alert Flagged'
                            : hasOfflineAlert
                            ? 'Heartbeat Ping Lost'
                            : 'Critical Low Battery (Abort Risk)'}
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Remote MDM Actions Toolbar */}
                  <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2" onClick={(e) => e.stopPropagation()}>
                    <div className="flex items-center space-x-1.5">
                      {offline && onReconnectTerminal && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onReconnectTerminal(t.id);
                          }}
                          className="px-2.5 py-1.5 rounded-xl bg-blue-50 dark:bg-blue-950 text-[#0F4C81] dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-900 text-xs font-bold transition-all flex items-center space-x-1 border border-blue-200 dark:border-blue-800 cursor-pointer shadow-2xs"
                          title="Transmit edge MDM keepalive packet"
                        >
                          <Zap className="w-3 h-3 text-[#0F4C81] dark:text-blue-400" />
                          <span>Reconnect</span>
                        </button>
                      )}

                      {hasBatteryAlert && t.batteryLevel <= 25 && onChargeTerminal && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onChargeTerminal(t.id);
                          }}
                          className="px-2.5 py-1.5 rounded-xl bg-amber-50 dark:bg-amber-950 text-amber-800 dark:text-amber-300 hover:bg-amber-100 dark:hover:bg-amber-900 text-xs font-bold transition-all flex items-center space-x-1 border border-amber-200 dark:border-amber-800 cursor-pointer shadow-2xs"
                          title="Simulate dock charging to 98%"
                        >
                          <BatteryCharging className="w-3.5 h-3.5 text-amber-600" />
                          <span>Charge</span>
                        </button>
                      )}
                    </div>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleTerminalLock(t.id);
                      }}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors inline-flex items-center space-x-1.5 cursor-pointer shadow-2xs ${
                        isLocked
                          ? 'bg-rose-100 text-rose-800 hover:bg-rose-200 dark:bg-rose-950 dark:text-rose-200'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                      }`}
                      title={isLocked ? 'Unlock this terminal' : 'Remotely lock this terminal'}
                    >
                      {isLocked ? (
                        <>
                          <Lock className="w-3.5 h-3.5 text-rose-600" />
                          <span>Unlock</span>
                        </>
                      ) : (
                        <>
                          <Unlock className="w-3.5 h-3.5 text-emerald-600" />
                          <span>Lock MDM</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          /* ========================================================================= */
          /* TABLE LIST VIEW: FILTERED DYNAMICALLY BY THE SAME FILTER BUTTONS          */
          /* ========================================================================= */
          <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800 shadow-2xs">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/80 text-slate-500 uppercase text-[10px] font-bold border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="py-3 px-3 w-10 text-center">
                    <label className="flex items-center justify-center cursor-pointer select-none">
                      <input
                        type="checkbox"
                        id="cb-table-header"
                        ref={selectAllTableRef}
                        checked={isAllVisibleSelected}
                        onChange={handleToggleSelectAll}
                        className="w-4 h-4 rounded border-slate-300 text-[#0F4C81] focus:ring-[#0F4C81] dark:border-slate-600 dark:bg-slate-800 cursor-pointer accent-[#0F4C81]"
                        title={isAllVisibleSelected ? "Deselect all visible terminals" : `Select all ${filteredTerminals.length} visible terminals`}
                      />
                    </label>
                  </th>
                  <th className="py-3 px-4">Terminal ID</th>
                  <th className="py-3 px-4">Branch</th>
                  <th className="py-3 px-4">Cashier</th>
                  <th className="py-3 px-4">Model & Firmware</th>
                  <th className="py-3 px-4">Battery</th>
                  <th className="py-3 px-4">Paper Roll</th>
                  <th className="py-3 px-4">Today&apos;s Sales</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Remote MDM Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 bg-white dark:bg-slate-900">
                {filteredTerminals.map((t) => {
                  const isSelected = selectedTerminalIds.includes(t.id);
                  const offline = isTerminalOffline(t);
                  const needsAttention = isTerminalNeedsAttention(t);
                  const hasOfflineAlert = alerts.some(
                    (a) => a.terminalId === t.id && a.category === 'terminal_offline' && !a.isResolved
                  );
                  const hasBatteryAlert = alerts.some(
                    (a) => a.terminalId === t.id && a.category === 'low_battery' && !a.isResolved
                  ) || t.batteryLevel <= 20;
                  const hasSecurityAlert = alerts.some(
                    (a) => a.terminalId === t.id && a.category === 'unusual_activity' && !a.isResolved
                  );

                  return (
                    <tr
                      key={t.id}
                      onClick={() => handleToggleSelectTerminal(t.id)}
                      className={`transition-colors cursor-pointer select-none ${
                        isSelected
                          ? 'bg-blue-50/75 dark:bg-blue-950/45 hover:bg-blue-100/60 dark:hover:bg-blue-950/65 font-medium'
                          : offline
                          ? 'bg-rose-50/40 dark:bg-rose-950/20 hover:bg-rose-50 dark:hover:bg-rose-950/30'
                          : needsAttention
                          ? 'bg-amber-50/30 dark:bg-amber-950/20 hover:bg-amber-50 dark:hover:bg-amber-950/30'
                          : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                      }`}
                    >
                      {/* Checkbox column */}
                      <td className="py-3 px-3 w-10 text-center" onClick={(e) => e.stopPropagation()}>
                        <label className="flex items-center justify-center cursor-pointer select-none">
                          <input
                            type="checkbox"
                            id={`cb-table-row-${t.id}`}
                            checked={isSelected}
                            onChange={() => handleToggleSelectTerminal(t.id)}
                            className="w-4 h-4 rounded border-slate-300 text-[#0F4C81] focus:ring-[#0F4C81] dark:border-slate-600 dark:bg-slate-800 cursor-pointer accent-[#0F4C81]"
                            title={isSelected ? `Deselect ${t.id}` : `Select ${t.id}`}
                          />
                        </label>
                      </td>

                      <td className="py-3 px-4 font-mono font-bold text-[#0F4C81] dark:text-blue-400">
                        <div className="flex items-center space-x-1.5">
                          <span>{t.id}</span>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleCopyId(t.id);
                            }}
                            className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-md transition-colors"
                            title="Copy Terminal ID"
                          >
                            {copiedId === t.id ? (
                              <Check className="w-3 h-3 text-emerald-600" />
                            ) : (
                              <Copy className="w-3 h-3" />
                            )}
                          </button>
                          {hasSecurityAlert && (
                            <span
                              className="px-1.5 py-0.5 rounded bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-300 text-[9px] font-black uppercase flex items-center"
                              title="Security Alert: Unusual Transaction Velocity"
                            >
                              <ShieldAlert className="w-2.5 h-2.5 mr-0.5 text-purple-600" />
                              Flagged
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-3 px-4 font-medium text-slate-800 dark:text-slate-200">
                        {t.branch}
                      </td>
                      <td className="py-3 px-4 text-slate-600 dark:text-slate-300">
                        {t.cashier}
                      </td>
                      <td className="py-3 px-4">
                        <span className="font-bold text-slate-800 dark:text-slate-200">{t.model}</span>
                        <span className="text-[10px] text-slate-400 block font-mono">{t.softwareVersion || t.firmware}</span>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center space-x-1.5">
                          {hasBatteryAlert ? (
                            <span className="font-bold text-rose-600 dark:text-rose-400 flex items-center">
                              <BatteryLow className="w-3.5 h-3.5 mr-1 text-rose-500 animate-pulse" />
                              {t.batteryLevel}%
                            </span>
                          ) : (
                            <span className="font-bold text-emerald-600">{t.batteryLevel}%</span>
                          )}
                        </div>
                        <span className="text-[10px] text-slate-400 block capitalize">{t.connectivity}</span>
                      </td>
                      <td className="py-3 px-4 font-mono font-semibold">
                        <span className={t.paperLevel && t.paperLevel <= 20 ? 'text-amber-600 font-bold' : 'text-slate-700 dark:text-slate-300'}>
                          {t.paperLevel !== undefined ? `${t.paperLevel}%` : '75%'}
                        </span>
                      </td>
                      <td className="py-3 px-4 font-black text-slate-900 dark:text-white">
                        {formatAmount(t.todaySales)}
                        <span className="text-[10px] text-slate-400 font-normal block">{t.todayTxCount || t.todayTransactions} txns</span>
                      </td>
                      <td className="py-3 px-4">
                        {offline ? (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-rose-100 dark:bg-rose-950/60 text-rose-800 dark:text-rose-300 border border-rose-200 dark:border-rose-800 flex items-center space-x-1 w-fit">
                            <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-ping mr-1"></span>
                            Offline
                          </span>
                        ) : needsAttention ? (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-800 flex items-center space-x-1 w-fit">
                            <AlertTriangle className="w-2.5 h-2.5 mr-1 text-amber-600" />
                            Attention
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 flex items-center space-x-1 w-fit">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mr-1"></span>
                            Online
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-right" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-end space-x-1.5">
                          {offline && onReconnectTerminal && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                onReconnectTerminal(t.id);
                              }}
                              className="px-2.5 py-1 rounded-lg bg-blue-50 dark:bg-blue-950 text-[#0F4C81] dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-900 text-xs font-bold transition-all flex items-center space-x-1 border border-blue-200 dark:border-blue-800 cursor-pointer"
                              title="Send MDM reconnect keepalive packet"
                            >
                              <Zap className="w-3 h-3 text-[#0F4C81] dark:text-blue-400" />
                              <span>Reconnect</span>
                            </button>
                          )}

                          {hasBatteryAlert && t.batteryLevel <= 25 && onChargeTerminal && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                onChargeTerminal(t.id);
                              }}
                              className="px-2.5 py-1 rounded-lg bg-amber-50 dark:bg-amber-950 text-amber-800 dark:text-amber-300 hover:bg-amber-100 dark:hover:bg-amber-900 text-xs font-bold transition-all flex items-center space-x-1 border border-amber-200 dark:border-amber-800 cursor-pointer"
                              title="Connect to charging dock (98%)"
                            >
                              <Zap className="w-3 h-3 text-amber-600" />
                              <span>Charge</span>
                            </button>
                          )}

                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              onToggleTerminalLock(t.id);
                            }}
                            className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors inline-flex items-center space-x-1 cursor-pointer ${
                              t.isLocked
                                ? 'bg-rose-100 text-rose-800 hover:bg-rose-200 dark:bg-rose-950 dark:text-rose-200'
                                : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                            }`}
                          >
                            {t.isLocked ? (
                              <>
                                <Lock className="w-3 h-3" />
                                <span>Locked</span>
                              </>
                            ) : (
                              <>
                                <Unlock className="w-3 h-3 text-emerald-600" />
                                <span>Active</span>
                              </>
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
