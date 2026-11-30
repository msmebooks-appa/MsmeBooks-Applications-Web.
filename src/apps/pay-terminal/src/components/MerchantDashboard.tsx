import React, { useState, useEffect, useRef } from 'react';
import {
  BarChart3,
  CreditCard,
  Smartphone,
  Sliders,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  Lock,
  Unlock,
  Filter,
  Search,
  Download,
  Receipt,
  FileSpreadsheet,
  ArrowUpRight,
  TrendingUp,
  Store,
  Layers,
  Check,
  ShieldCheck,
  Coins,
  Activity,
  ArrowRight,
  ArrowLeft,
  Building2,
  PieChart,
  Bell,
  BellRing,
  WifiOff,
  BatteryLow,
  ShieldAlert,
  Zap,
  Radio,
  ExternalLink,
  ChevronRight,
  Sparkles,
  Monitor,
  Timer,
  Package,
  ShoppingCart,
  Minus,
} from 'lucide-react';
import {
  Transaction,
  Terminal,
  PaymentGateway,
  InventoryItem,
  BRANCHES,
  MerchantAlert,
  AlertCategory,
} from '../types';
import { INITIAL_ALERTS } from '../data/mockData';
import {
  NotificationCenter,
  AlertToast,
  playAlertChime,
} from './NotificationCenter';
import { useCurrency } from '../context/CurrencyContext';
import { useLanguage } from '../context/LanguageContext';
import { CurrencySelector } from './CurrencySelector';
import { DigitalReceiptModal } from './DigitalReceiptModal';
import { GatewayCapabilityMatrix } from './GatewayCapabilityMatrix';
import { TerminalFleetSection } from './TerminalFleetSection';
import { TerminalAnalytics } from './TerminalAnalytics';
import { TerminalHeatmap } from './TerminalHeatmap';
import {
  pushDesktopNotification,
  getDesktopNotificationPermission,
  requestDesktopNotificationPermission,
  DesktopNotificationPermission,
  isRunningInIframe,
} from '../utils/browserNotification';

interface MerchantDashboardProps {
  transactions: Transaction[];
  terminals: Terminal[];
  gateways: PaymentGateway[];
  inventory: InventoryItem[];
  alerts?: MerchantAlert[];
  onToggleTerminalLock: (terminalId: string) => void;
  onToggleGateway: (gatewayId: string) => void;
  onToggleGatewayMode: (gatewayId: string) => void;
  onDismissAlert?: (id: string) => void;
  onResolveAlert?: (id: string) => void;
  onMarkAllAlertsAsRead?: () => void;
  onClearResolvedAlerts?: () => void;
  onTriggerAlert?: (category: AlertCategory) => void;
  onReconnectTerminal?: (terminalId: string) => void;
  onChargeTerminal?: (terminalId: string) => void;
  onTestDelayedAlert?: (seconds: number) => void;
  desktopPermission?: DesktopNotificationPermission;
  isWatchdogActive?: boolean;
  onToggleWatchdog?: () => void;
  onRequestDesktopPermission?: () => Promise<void>;
  onBulkReboot?: (terminalIds: string[]) => void;
  onBulkLock?: (terminalIds: string[], lock: boolean) => void;
  onBulkRestartNetwork?: (terminalIds: string[]) => void;
  onReorderInventory?: (itemId: string, reorderQty?: number) => void;
  onDeductInventory?: (itemId: string, qty: number) => void;
  onBackToLanding?: () => void;
}

export const MerchantDashboard: React.FC<MerchantDashboardProps> = ({
  transactions,
  terminals,
  gateways,
  inventory,
  alerts: propAlerts,
  onToggleTerminalLock,
  onToggleGateway,
  onToggleGatewayMode,
  onDismissAlert: propDismissAlert,
  onResolveAlert: propResolveAlert,
  onMarkAllAlertsAsRead: propMarkAllAsRead,
  onClearResolvedAlerts: propClearResolved,
  onTriggerAlert: propTriggerAlert,
  onReconnectTerminal: propReconnectTerminal,
  onChargeTerminal: propChargeTerminal,
  onTestDelayedAlert,
  desktopPermission: propDesktopPermission,
  isWatchdogActive = false,
  onToggleWatchdog,
  onRequestDesktopPermission: propRequestPermission,
  onBulkReboot,
  onBulkLock,
  onBulkRestartNetwork,
  onReorderInventory,
  onDeductInventory,
  onBackToLanding,
}) => {
  const [selectedBranch, setSelectedBranch] = useState<string>('All Branches');
  const [searchTx, setSearchTx] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [gatewayFilter, setGatewayFilter] = useState<string>('all');
  const [activeTab, setActiveTab] = useState<
    'overview' | 'terminals' | 'inventory' | 'analytics' | 'heatmap' | 'transactions' | 'gateways' | 'reconciliation' | 'accounting_flow'
  >('overview');
  const [inventoryFilter, setInventoryFilter] = useState<'all' | 'low_stock' | 'healthy'>('all');
  const [reorderOrders, setReorderOrders] = useState<
    Array<{
      poNumber: string;
      itemId: string;
      itemName: string;
      sku: string;
      qty: number;
      totalCost: number;
      branch: string;
      timestamp: string;
    }>
  >([]);
  const [reorderFeedback, setReorderFeedback] = useState<string | null>(null);

  const [isReconciling, setIsReconciling] = useState(false);
  const [reconcileSuccess, setReconcileSuccess] = useState(false);

  // Local fallback alert state if not provided via props
  const [localAlerts, setLocalAlerts] = useState<MerchantAlert[]>(INITIAL_ALERTS);
  const alerts = propAlerts || localAlerts;

  // Local permission fallback
  const [localDesktopPermission, setLocalDesktopPermission] = useState<DesktopNotificationPermission>(
    getDesktopNotificationPermission()
  );
  const desktopPermission = propDesktopPermission || localDesktopPermission;

  // Notification UI States
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  const [activeToast, setActiveToast] = useState<MerchantAlert | null>(null);
  const [isDiagnosticsRunning, setIsDiagnosticsRunning] = useState(false);
  const [diagnosticsReport, setDiagnosticsReport] = useState<string | null>(null);
  const [autoTelemetryActive, setAutoTelemetryActive] = useState<boolean>(true);

  // Multi-Currency & Language Engine
  const { formatAmount, activeCurrency } = useCurrency();
  const { t } = useLanguage();

  // Digital Receipt Modal State
  const [selectedReceiptTx, setSelectedReceiptTx] = useState<Transaction | null>(null);

  // Ref to track alerts count and sound chime on new alerts
  const prevAlertsLengthRef = useRef(alerts.length);

  const handleRequestPermission = async () => {
    if (propRequestPermission) {
      await propRequestPermission();
    } else {
      const perm = await requestDesktopNotificationPermission();
      setLocalDesktopPermission(perm);
    }
  };

  useEffect(() => {
    if (alerts.length > prevAlertsLengthRef.current) {
      // A new alert was added! Trigger toast, sound & native desktop notification
      const newestAlert = alerts[0];
      if (newestAlert && !newestAlert.isRead) {
        setActiveToast(newestAlert);
        playAlertChime(newestAlert.severity);

        // Native browser desktop push
        pushDesktopNotification(newestAlert, () => {
          setIsNotificationOpen(true);
        });
      }
    }
    prevAlertsLengthRef.current = alerts.length;
  }, [alerts]);

  // Auto-dismiss toast after 6 seconds
  useEffect(() => {
    if (!activeToast) return;
    const timer = setTimeout(() => {
      setActiveToast(null);
    }, 6500);
    return () => clearTimeout(timer);
  }, [activeToast]);

  // Fallback Alert Handlers if props are not supplied
  const handleDismiss = (id: string) => {
    if (propDismissAlert) {
      propDismissAlert(id);
    } else {
      setLocalAlerts((prev) => prev.filter((a) => a.id !== id));
    }
    if (activeToast?.id === id) setActiveToast(null);
  };

  const handleResolve = (id: string) => {
    if (propResolveAlert) {
      propResolveAlert(id);
    } else {
      setLocalAlerts((prev) =>
        prev.map((a) => (a.id === id ? { ...a, isResolved: true } : a))
      );
    }
    if (activeToast?.id === id) setActiveToast(null);
  };

  const handleMarkAllRead = () => {
    if (propMarkAllAsRead) {
      propMarkAllAsRead();
    } else {
      setLocalAlerts((prev) => prev.map((a) => ({ ...a, isRead: true })));
    }
  };

  const handleClearResolved = () => {
    if (propClearResolved) {
      propClearResolved();
    } else {
      setLocalAlerts((prev) => prev.filter((a) => !a.isResolved));
    }
  };

  const handleTrigger = (cat: AlertCategory) => {
    if (propTriggerAlert) {
      propTriggerAlert(cat);
    } else {
      const newAlert: MerchantAlert = {
        id: `ALT-${Math.floor(100 + Math.random() * 900)}`,
        category: cat,
        severity: cat === 'unusual_activity' ? 'warning' : 'critical',
        title:
          cat === 'terminal_offline'
            ? 'Terminal Offline: Heartbeat Lost'
            : cat === 'low_battery'
            ? 'Critical Low Battery Alert (8%)'
            : 'Unusual Activity: Velocity Card Declines',
        message:
          cat === 'terminal_offline'
            ? 'Terminal MSB-4912-ABJ lost connection to acquiring gateway.'
            : cat === 'low_battery'
            ? 'Terminal battery dropped to 8%. Risk of transaction abort.'
            : '4 rapid PIN failure attempts logged from foreign card BIN.',
        timestamp: 'Just now',
        terminalId: 'TERM-ABJ-01',
        terminalName: 'Main Storefront',
        branch: 'Abuja (Maitama)',
        isRead: false,
        isResolved: false,
        actionLabel: cat === 'terminal_offline' ? 'Ping & Reconnect' : 'Resolve',
        actionType: cat === 'terminal_offline' ? 'ping_terminal' : 'dismiss',
      };
      setLocalAlerts((prev) => [newAlert, ...prev]);
      setActiveToast(newAlert);
      playAlertChime(newAlert.severity);
    }
  };

  const handleReconnect = (terminalId: string) => {
    if (propReconnectTerminal) {
      propReconnectTerminal(terminalId);
    }
    // Also resolve alert
    const targetAlert = alerts.find(
      (a) => a.terminalId === terminalId && a.category === 'terminal_offline'
    );
    if (targetAlert) handleResolve(targetAlert.id);
  };

  const handleCharge = (terminalId: string) => {
    if (propChargeTerminal) {
      propChargeTerminal(terminalId);
    }
    const targetAlert = alerts.find(
      (a) => a.terminalId === terminalId && a.category === 'low_battery'
    );
    if (targetAlert) handleResolve(targetAlert.id);
  };

  // Run Fleet Diagnostics
  const handleRunDiagnostics = () => {
    setIsDiagnosticsRunning(true);
    setDiagnosticsReport(null);
    setTimeout(() => {
      setIsDiagnosticsRunning(false);
      const offlineCount = terminals.filter((t) => t.status === 'offline').length;
      const lowBatteryCount = terminals.filter((t) => t.batteryLevel <= 25).length;
      setDiagnosticsReport(
        `Diagnostics Complete: ${terminals.length} terminals audited. ${offlineCount} offline, ${lowBatteryCount} low battery, ${terminals.length - offlineCount} operational.`
      );
    }, 1100);
  };

  // Low-Stock Automated Threshold Detection (< 5 units)
  const lowStockItems = inventory.filter((item) => item.stock < 5);

  const handleReorderItem = (itemId: string, qty = 25) => {
    const targetItem = inventory.find((i) => i.id === itemId);
    if (!targetItem) return;

    if (onReorderInventory) {
      onReorderInventory(itemId, qty);
    }

    const poNumber = `PO-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    const newOrder = {
      poNumber,
      itemId: targetItem.id,
      itemName: targetItem.name,
      sku: targetItem.sku,
      qty,
      totalCost: targetItem.cost * qty,
      branch: targetItem.branch,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setReorderOrders((prev) => [newOrder, ...prev]);
    setReorderFeedback(
      `Automated Purchase Order ${poNumber} dispatched: +${qty} units of ${targetItem.name} (${targetItem.sku}) restocked to ${targetItem.branch}.`
    );
  };

  const handleReorderAllLowStock = () => {
    if (lowStockItems.length === 0) return;
    const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const createdOrders = lowStockItems.map((item, idx) => {
      if (onReorderInventory) {
        onReorderInventory(item.id, 25);
      }
      return {
        poNumber: `PO-2026-${Math.floor(1000 + Math.random() * 8000) + idx}`,
        itemId: item.id,
        itemName: item.name,
        sku: item.sku,
        qty: 25,
        totalCost: item.cost * 25,
        branch: item.branch,
        timestamp,
      };
    });

    setReorderOrders((prev) => [...createdOrders, ...prev]);
    setReorderFeedback(
      `Dispatched ${createdOrders.length} automated replenishment Purchase Orders (+25 units each) for all flagged low-stock items.`
    );
  };

  // Calculate Alert Counts
  const unresolvedAlertsCount = alerts.filter((a) => !a.isResolved).length;
  const criticalUnresolvedAlerts = alerts.filter(
    (a) => a.severity === 'critical' && !a.isResolved
  );
  const criticalUnresolvedCount = criticalUnresolvedAlerts.length;

  // Filter transactions
  const filteredTransactions = transactions.filter((tx) => {
    const matchesBranch =
      selectedBranch === 'All Branches' || tx.branch.toLowerCase().includes(selectedBranch.toLowerCase());
    const matchesStatus = statusFilter === 'all' || tx.status === statusFilter;
    const matchesGateway = gatewayFilter === 'all' || tx.gateway === gatewayFilter;
    const matchesSearch =
      tx.id.toLowerCase().includes(searchTx.toLowerCase()) ||
      tx.customerName.toLowerCase().includes(searchTx.toLowerCase()) ||
      tx.accountingRef.toLowerCase().includes(searchTx.toLowerCase());

    return matchesBranch && matchesStatus && matchesGateway && matchesSearch;
  });

  // Calculate Metrics
  const totalSales = transactions
    .filter((tx) => tx.status === 'successful')
    .reduce((acc, curr) => acc + curr.amount, 0);

  const totalFees = transactions
    .filter((tx) => tx.status === 'successful')
    .reduce((acc, curr) => acc + curr.fee, 0);

  const netSettlement = totalSales - totalFees;
  const successCount = transactions.filter((tx) => tx.status === 'successful').length;
  const successRate = ((successCount / transactions.length) * 100).toFixed(1);

  // Trigger 4-Way Reconciliation
  const handleAutoReconcile = () => {
    setIsReconciling(true);
    setTimeout(() => {
      setIsReconciling(false);
      setReconcileSuccess(true);
    }, 1200);
  };

  return (
    <div className="bg-slate-50 dark:bg-slate-950 min-h-screen py-8 text-slate-900 dark:text-slate-100 transition-colors relative">
      {/* Floating Real-Time Alert Toast (Top-Right) */}
      {activeToast && (
        <div className="fixed top-20 right-4 sm:right-6 z-50 max-w-sm sm:max-w-md w-full pointer-events-auto">
          <AlertToast
            alert={activeToast}
            onDismiss={() => setActiveToast(null)}
            onAction={() => {
              if (activeToast.category === 'terminal_offline' && activeToast.terminalId) {
                handleReconnect(activeToast.terminalId);
              } else if (activeToast.category === 'low_battery' && activeToast.terminalId) {
                handleCharge(activeToast.terminalId);
              } else if (activeToast.category === 'low_stock' && activeToast.inventoryItemId) {
                handleReorderItem(
                  activeToast.inventoryItemId,
                  activeToast.details?.reorderQty || 25
                );
              } else if (activeToast.category === 'unusual_activity' && activeToast.terminalId) {
                onToggleTerminalLock(activeToast.terminalId);
                handleResolve(activeToast.id);
              } else {
                handleResolve(activeToast.id);
              }
              setActiveToast(null);
            }}
          />
        </div>
      )}

      {/* Notification Drawer Modal */}
      <NotificationCenter
        alerts={alerts}
        terminals={terminals}
        isOpen={isNotificationOpen}
        onClose={() => setIsNotificationOpen(false)}
        onDismissAlert={handleDismiss}
        onResolveAlert={handleResolve}
        onMarkAllAsRead={handleMarkAllRead}
        onClearResolved={handleClearResolved}
        onTriggerAlert={handleTrigger}
        onToggleTerminalLock={onToggleTerminalLock}
        onReconnectTerminal={handleReconnect}
        onChargeTerminal={handleCharge}
        onReorderInventory={handleReorderItem}
        onTestDelayedAlert={onTestDelayedAlert}
        isWatchdogActive={isWatchdogActive}
        onToggleWatchdog={onToggleWatchdog}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
        {/* Top Control Bar with Branch Selector & Notification Center Trigger */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
          <div>
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 rounded-lg bg-[#0F4C81] flex items-center justify-center text-white font-bold">
                <Store className="w-4 h-4 text-[#84CC16]" />
              </div>
              <div>
                <h1 className="text-xl font-black text-slate-900 dark:text-white">
                  Merchant Control Center
                </h1>
                <p className="text-xs text-slate-500">
                  Real-time synchronization across terminals, POS, inventory, and accounting
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-2 items-stretch sm:items-end">
            {/* Top Action Row */}
            <div className="flex items-center justify-end gap-2.5 flex-wrap">
              {/* Desktop Push Indicator Quick Pill */}
              <button
                onClick={() => {
                  if (desktopPermission !== 'granted') {
                    handleRequestPermission();
                  } else if (onTestDelayedAlert) {
                    onTestDelayedAlert(5);
                  } else {
                    setIsNotificationOpen(true);
                  }
                }}
                className={`px-3 py-1.5 rounded-xl border text-xs font-bold transition-all flex items-center space-x-1.5 ${
                  desktopPermission === 'granted'
                    ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800 hover:bg-emerald-100'
                    : 'bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 border-amber-300 dark:border-amber-800 hover:bg-amber-100'
                }`}
                title={
                  desktopPermission === 'granted'
                    ? 'Desktop push notifications are active! Click to test in 5 seconds.'
                    : 'Click to enable OS-level desktop push alerts for terminal disconnects'
                }
              >
                <Monitor className="w-3.5 h-3.5" />
                <span>
                  {desktopPermission === 'granted'
                    ? 'Desktop Push: Active'
                    : 'Enable Desktop Push'}
                </span>
              </button>

              {/* Notification Bell Button with Animated Badge */}
              <button
                id="merchant-notification-bell-btn"
                onClick={() => setIsNotificationOpen(true)}
                className="relative p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition-all flex items-center justify-center group"
                title="Fleet Incident & Notification Center"
              >
                {criticalUnresolvedCount > 0 ? (
                  <BellRing className="w-4 h-4 text-rose-600 animate-bounce" />
                ) : (
                  <Bell className="w-4 h-4 group-hover:scale-110 transition-transform" />
                )}

                {unresolvedAlertsCount > 0 && (
                  <span className="absolute -top-1 -right-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-black text-white shadow-xs animate-pulse">
                    {unresolvedAlertsCount}
                  </span>
                )}
              </button>

              {/* Branch Selector */}
              <div className="flex items-center space-x-1.5 bg-slate-100 dark:bg-slate-800 px-3 py-1.5 rounded-xl text-xs font-semibold">
                <Building2 className="w-3.5 h-3.5 text-[#0F4C81] dark:text-blue-400" />
                <select
                  value={selectedBranch}
                  onChange={(e) => setSelectedBranch(e.target.value)}
                  className="bg-transparent border-none text-xs font-bold text-slate-800 dark:text-slate-200 focus:outline-hidden cursor-pointer"
                >
                  <option value="All Branches">All Branches (Abuja, Lagos, Kano, PH, Kaduna)</option>
                  {BRANCHES.map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>
              </div>

              {/* Currency Selector */}
              <CurrencySelector />
            </div>

            {/* Second Action Row: Auto Reconcile on left, Back to Landing Page directly under Currency Selector on right */}
            <div className="flex items-center justify-between gap-2.5 flex-wrap w-full">
              <button
                type="button"
                onClick={handleAutoReconcile}
                disabled={isReconciling}
                className="px-3.5 py-1.5 rounded-xl bg-[#84CC16] hover:bg-[#74b810] text-[#0F172A] font-bold text-xs shadow-xs flex items-center space-x-1.5 transition-all cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isReconciling ? 'animate-spin' : ''}`} />
                <span>{isReconciling ? 'Reconciling...' : 'Auto Reconcile (4-Way)'}</span>
              </button>

              {onBackToLanding && (
                <button
                  type="button"
                  id="dashboard-back-to-landing"
                  onClick={onBackToLanding}
                  aria-label="Back to Landing Page"
                  className="px-4 py-1.5 rounded-xl bg-[#0F4C81] hover:bg-[#0A3861] text-white font-bold text-xs shadow-xs flex items-center space-x-1.5 transition-all cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5 text-[#84CC16]" />
                  <span>Back</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Real-Time Telemetry & Alert Simulation Control Bar */}
        <div className="bg-gradient-to-r from-slate-900 via-[#0F4C81] to-slate-900 text-white p-3.5 rounded-2xl shadow-md border border-blue-900/40 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-center space-x-3">
            <div className="flex items-center space-x-2">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#84CC16] opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#84CC16]"></span>
              </span>
              <span className="text-xs font-black tracking-wide uppercase text-slate-200">
                Live Edge Telemetry Engine
              </span>
            </div>
            <span className="hidden sm:inline text-slate-400 text-xs">|</span>
            <span className="text-[11px] text-slate-300 font-mono hidden sm:inline">
              Socket: 100% Uptime • Heartbeat 2.0s
            </span>
          </div>

          <div className="flex items-center space-x-2 flex-wrap">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-300 mr-1 hidden lg:inline">
              Trigger Real-Time Alerts:
            </span>

            {/* Offline Alert Trigger */}
            <button
              id="btn-trigger-offline"
              onClick={() => handleTrigger('terminal_offline')}
              className="px-2.5 py-1 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 text-rose-200 border border-rose-400/40 text-xs font-bold transition-all flex items-center space-x-1 hover:scale-105"
              title="Simulate Terminal dropping off network"
            >
              <WifiOff className="w-3.5 h-3.5 text-rose-400" />
              <span>Terminal Offline</span>
            </button>

            {/* Delayed Test for Background/Desktop Push */}
            <button
              id="btn-trigger-delayed-test"
              onClick={() => {
                if (onTestDelayedAlert) {
                  onTestDelayedAlert(5);
                } else {
                  handleTrigger('terminal_offline');
                }
              }}
              className="px-2.5 py-1 rounded-lg bg-[#84CC16]/20 hover:bg-[#84CC16]/30 text-[#84CC16] border border-[#84CC16]/40 text-xs font-bold transition-all flex items-center space-x-1 hover:scale-105"
              title="Trigger Terminal Offline in 5 seconds so you can switch tabs to test background desktop push"
            >
              <Timer className="w-3.5 h-3.5 text-[#84CC16]" />
              <span>Test in 5s (Switch Tabs)</span>
            </button>

            {/* Low Battery Alert Trigger */}
            <button
              id="btn-trigger-battery"
              onClick={() => handleTrigger('low_battery')}
              className="px-2.5 py-1 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-200 border border-amber-400/40 text-xs font-bold transition-all flex items-center space-x-1 hover:scale-105"
              title="Simulate Terminal battery dropping below threshold to 8%"
            >
              <BatteryLow className="w-3.5 h-3.5 text-amber-400" />
              <span>Low Battery (8%)</span>
            </button>

            {/* Unusual Activity Alert Trigger */}
            <button
              id="btn-trigger-unusual"
              onClick={() => handleTrigger('unusual_activity')}
              className="px-2.5 py-1 rounded-lg bg-purple-500/20 hover:bg-purple-500/30 text-purple-200 border border-purple-400/40 text-xs font-bold transition-all flex items-center space-x-1 hover:scale-105"
              title="Simulate fraud velocity card decline spike"
            >
              <ShieldAlert className="w-3.5 h-3.5 text-purple-400" />
              <span>Unusual Activity</span>
            </button>

            {/* Inactivity Session Timeout Trigger */}
            <button
              id="btn-trigger-session-timeout"
              onClick={() => {
                window.dispatchEvent(new CustomEvent('trigger-session-timeout-test'));
              }}
              className="px-2.5 py-1 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-200 border border-emerald-400/40 text-xs font-bold transition-all flex items-center space-x-1 hover:scale-105"
              title="Test the 15-minute inactivity session timeout warning modal"
            >
              <Lock className="w-3.5 h-3.5 text-emerald-400" />
              <span>Test 15m Timeout</span>
            </button>

            {/* Diagnostics Sweep */}
            <button
              onClick={handleRunDiagnostics}
              disabled={isDiagnosticsRunning}
              className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-bold transition-all flex items-center space-x-1"
              title="Run live audit on all connected devices"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-[#84CC16] ${isDiagnosticsRunning ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">Fleet Audit</span>
            </button>
          </div>
        </div>

        {/* Diagnostics Report Toast/Feedback */}
        {diagnosticsReport && (
          <div className="p-3 bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 rounded-xl text-xs text-blue-900 dark:text-blue-200 flex items-center justify-between animate-in fade-in">
            <div className="flex items-center space-x-2">
              <Sparkles className="w-4 h-4 text-[#0F4C81] dark:text-blue-400" />
              <span className="font-semibold">{diagnosticsReport}</span>
            </div>
            <button
              onClick={() => setDiagnosticsReport(null)}
              className="text-blue-700 dark:text-blue-300 hover:underline font-bold text-[11px]"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Prominent Critical Incidents Warning Banner (when critical issues are unresolved) */}
        {criticalUnresolvedCount > 0 && (
          <div className="p-4 rounded-2xl bg-rose-500/10 dark:bg-rose-950/30 border-2 border-rose-500/40 text-rose-950 dark:text-rose-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs animate-in slide-in-from-top-2">
            <div className="flex items-start space-x-3">
              <div className="w-8 h-8 rounded-xl bg-rose-500 text-white flex items-center justify-center shrink-0 mt-0.5 animate-pulse">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center space-x-2">
                  <h4 className="font-extrabold text-sm text-rose-900 dark:text-rose-200">
                    {criticalUnresolvedCount} Critical Fleet Incident{criticalUnresolvedCount > 1 ? 's' : ''} Detected
                  </h4>
                  <span className="bg-rose-600 text-white text-[9px] font-black uppercase px-2 py-0.5 rounded-full">
                    Immediate Action Recommended
                  </span>
                </div>
                <p className="text-xs text-rose-800 dark:text-rose-300 mt-0.5 leading-relaxed">
                  {criticalUnresolvedAlerts[0]?.title}: {criticalUnresolvedAlerts[0]?.message}
                  {criticalUnresolvedCount > 1 && ` (+${criticalUnresolvedCount - 1} more alert)`}
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-2 self-end sm:self-center shrink-0">
              <button
                onClick={() => setIsNotificationOpen(true)}
                className="px-3.5 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shadow-xs transition-colors flex items-center space-x-1"
              >
                <span>View Incident Center</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>

              {criticalUnresolvedAlerts.some((a) => a.category === 'terminal_offline') && (
                <button
                  onClick={() => {
                    const offline = terminals.filter((t) => t.status === 'offline');
                    offline.forEach((t) => handleReconnect(t.id));
                  }}
                  className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-rose-300 dark:border-rose-800 text-rose-800 dark:text-rose-300 text-xs font-bold hover:bg-rose-50 transition-colors"
                >
                  Ping All Offline
                </button>
              )}
            </div>
          </div>
        )}

        {/* Automated Low-Stock Notification Banner (< 5 Units) */}
        {lowStockItems.length > 0 && (
          <div
            id="low-stock-automated-banner"
            className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border-2 border-amber-400/60 dark:border-amber-700/60 text-amber-950 dark:text-amber-100 space-y-3 shadow-xs animate-in slide-in-from-top-2"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start space-x-3">
                <div className="w-8 h-8 rounded-xl bg-amber-500 text-slate-950 flex items-center justify-center shrink-0 mt-0.5">
                  <Package className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center space-x-2 flex-wrap">
                    <h4 className="font-extrabold text-sm text-amber-950 dark:text-amber-100">
                      Automated Low-Stock Alert: {lowStockItems.length} Item{lowStockItems.length > 1 ? 's' : ''} Below 5 Units
                    </h4>
                    <span className="bg-rose-600 text-white text-[9px] font-black uppercase px-2 py-0.5 rounded-full">
                      Auto-Flagged
                    </span>
                  </div>
                  <p className="text-xs text-amber-900/80 dark:text-amber-200/80 mt-0.5">
                    Real-time inventory monitor detected SKUs under the 5-unit safety threshold. Trigger a replenishment PO below.
                  </p>
                </div>
              </div>

              <div className="flex items-center space-x-2 self-end sm:self-center shrink-0">
                <button
                  onClick={() => setActiveTab('inventory')}
                  className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-amber-300 dark:border-amber-700 text-amber-900 dark:text-amber-200 text-xs font-bold hover:bg-amber-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  Open Inventory
                </button>
                <button
                  id="btn-reorder-all-low-stock"
                  onClick={handleReorderAllLowStock}
                  className="px-3.5 py-1.5 rounded-xl bg-[#84CC16] hover:bg-[#74b810] text-[#0F172A] text-xs font-extrabold shadow-xs transition-colors flex items-center space-x-1.5 cursor-pointer"
                >
                  <ShoppingCart className="w-3.5 h-3.5" />
                  <span>Reorder All ({lowStockItems.length})</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5 pt-1">
              {lowStockItems.map((item) => (
                <div
                  key={item.id}
                  className="p-3 rounded-xl bg-white/90 dark:bg-slate-900/90 border border-amber-200 dark:border-amber-800/70 flex items-center justify-between gap-2 shadow-2xs"
                >
                  <div className="min-w-0">
                    <div className="flex items-center space-x-1.5">
                      <span className="font-bold text-xs text-slate-900 dark:text-white truncate">
                        {item.name}
                      </span>
                    </div>
                    <div className="flex items-center space-x-2 text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">
                      <span className="font-mono">{item.sku}</span>
                      <span>•</span>
                      <span className="truncate">{item.branch}</span>
                    </div>
                    <span
                      className={`inline-flex items-center mt-1 px-2 py-0.5 rounded-full text-[10px] font-black ${
                        item.stock <= 2
                          ? 'bg-rose-100 text-rose-700 dark:bg-rose-950/70 dark:text-rose-300'
                          : 'bg-amber-100 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300'
                      }`}
                    >
                      {item.stock === 0 ? 'Out of Stock (0 units)' : `${item.stock} unit${item.stock === 1 ? '' : 's'} left`}
                    </span>
                  </div>

                  <button
                    onClick={() => handleReorderItem(item.id, 25)}
                    className="px-3 py-1.5 rounded-lg bg-[#0F4C81] hover:bg-[#0B3B60] text-white text-xs font-extrabold shrink-0 flex items-center space-x-1 shadow-xs transition-all hover:scale-105 cursor-pointer"
                    title={`Reorder +25 units of ${item.name}`}
                  >
                    <ShoppingCart className="w-3.5 h-3.5 text-[#84CC16]" />
                    <span>Reorder</span>
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Automated Reorder Confirmation Feedback */}
        {reorderFeedback && (
          <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-xl text-xs text-emerald-900 dark:text-emerald-200 flex items-center justify-between animate-in fade-in">
            <div className="flex items-center space-x-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span className="font-semibold">{reorderFeedback}</span>
            </div>
            <button
              onClick={() => setReorderFeedback(null)}
              className="text-emerald-700 dark:text-emerald-300 hover:underline font-bold text-[11px] ml-4 shrink-0 cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="flex overflow-x-auto pb-1 gap-2 border-b border-slate-200 dark:border-slate-800">
          {[
            { id: 'overview', label: t('tab.overview', 'Fleet Overview') },
            { id: 'terminals', label: `${t('tab.terminals', 'Terminal Status & Fleet')} (${terminals.length})` },
            {
              id: 'inventory',
              label: `Inventory & Stock (${inventory.length})`,
              badgeCount: lowStockItems.length,
            },
            { id: 'analytics', label: t('tab.analytics', 'Analytics') },
            { id: 'heatmap', label: `🔥 ${t('tab.heatmap', 'Peak Heatmap (D3)')}` },
            { id: 'transactions', label: `${t('tab.transactions', 'Transactions')} (${filteredTransactions.length})` },
            { id: 'gateways', label: `${t('tab.gateways', 'Payment Gateways')} (${gateways.length})` },
            { id: 'reconciliation', label: t('tab.reconciliation', '4-Way Reconciliation') },
            { id: 'accounting_flow', label: t('tab.accounting_flow', 'Automated Accounting Flow') },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all flex items-center space-x-1.5 cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-[#0F4C81] text-white shadow-xs'
                  : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white border border-slate-200 dark:border-slate-800'
              }`}
            >
              <span>{tab.label}</span>
              {'badgeCount' in tab && (tab.badgeCount ?? 0) > 0 && (
                <span className="bg-amber-500 text-slate-950 text-[10px] font-black px-1.5 py-0.2 rounded-full">
                  {tab.badgeCount} Low
                </span>
              )}
            </button>
          ))}
        </div>

        {/* TAB 1: FLEET OVERVIEW & METRICS */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {/* KPI Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
                <div className="flex items-center justify-between text-xs text-slate-500 font-semibold">
                  <span>Gross Sales Volume</span>
                  <button
                    onClick={() => setActiveTab('analytics')}
                    className="text-[10px] font-bold text-[#0F4C81] dark:text-blue-400 hover:underline cursor-pointer flex items-center space-x-1"
                    title="View Detailed Analytics"
                  >
                    <span>Analytics →</span>
                    <TrendingUp className="w-3.5 h-3.5 text-emerald-500" />
                  </button>
                </div>
                <p className="text-2xl font-black text-[#0F4C81] dark:text-blue-400 mt-2">
                  {formatAmount(totalSales)}
                </p>
                <p className="text-[11px] text-emerald-600 font-semibold mt-1">
                  +14.2% vs yesterday
                </p>
              </div>

              <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
                <div className="flex items-center justify-between text-xs text-slate-500 font-semibold">
                  <span>Processed Payments</span>
                  <CreditCard className="w-4 h-4 text-[#84CC16]" />
                </div>
                <p className="text-2xl font-black text-slate-900 dark:text-white mt-2">
                  {transactions.length}
                </p>
                <p className="text-[11px] text-slate-500 font-semibold mt-1">
                  Success Rate: <strong className="text-emerald-600">{successRate}%</strong>
                </p>
              </div>

              <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
                <div className="flex items-center justify-between text-xs text-slate-500 font-semibold">
                  <span>Gateway Fees Accrued</span>
                  <Coins className="w-4 h-4 text-amber-500" />
                </div>
                <p className="text-2xl font-black text-slate-900 dark:text-white mt-2">
                  {formatAmount(totalFees)}
                </p>
                <p className="text-[11px] text-slate-500 mt-1">
                  Optimized via lowest-fee switch
                </p>
              </div>

              <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
                <div className="flex items-center justify-between text-xs text-slate-500 font-semibold">
                  <span>Net Bank Settlement</span>
                  <ShieldCheck className="w-4 h-4 text-emerald-500" />
                </div>
                <p className="text-2xl font-black text-emerald-600 dark:text-emerald-400 mt-2">
                  {formatAmount(netSettlement)}
                </p>
                <p className="text-[11px] text-slate-500 mt-1">
                  Settling to Wema/Providus accounts
                </p>
              </div>

              {/* Terminal Fleet Health & Alert Telemetry KPI */}
              <div
                onClick={() => setIsNotificationOpen(true)}
                className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs cursor-pointer hover:border-[#0F4C81] dark:hover:border-blue-400 transition-all group relative overflow-hidden"
              >
                <div className="flex items-center justify-between text-xs text-slate-500 font-semibold">
                  <span>Fleet Health & Alerts</span>
                  <div className="flex items-center space-x-1.5">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveTab('terminals');
                      }}
                      className="text-[10px] font-bold text-[#0F4C81] dark:text-blue-400 hover:underline cursor-pointer"
                    >
                      View Fleet →
                    </button>
                    <Activity className="w-4 h-4 text-[#84CC16] group-hover:scale-110 transition-transform" />
                  </div>
                </div>
                <div className="flex items-baseline space-x-2 mt-2">
                  <span className="text-2xl font-black text-slate-900 dark:text-white">
                    {terminals.filter((t) => t.status === 'online').length}/{terminals.length}
                  </span>
                  <span className="text-xs font-bold text-emerald-600">Online</span>
                </div>
                <div className="flex items-center space-x-2 text-[11px] mt-1 flex-wrap">
                  {terminals.some((t) => t.status === 'offline') ? (
                    <span className="text-rose-600 font-bold flex items-center">
                      <span className="w-1.5 h-1.5 rounded-full bg-rose-500 mr-1 animate-pulse"></span>
                      {terminals.filter((t) => t.status === 'offline').length} Offline
                    </span>
                  ) : (
                    <span className="text-slate-500">All Nodes Active</span>
                  )}
                  {unresolvedAlertsCount > 0 && (
                    <span className="text-amber-600 dark:text-amber-400 font-bold">
                      • {unresolvedAlertsCount} Alert{unresolvedAlertsCount > 1 ? 's' : ''}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Branch Sales & Gateway Breakdown Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Branch comparison */}
              <div className="lg:col-span-7 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                    Multi-Branch Sales Performance
                  </h3>
                  <span className="text-[10px] text-slate-500 uppercase font-mono">Today</span>
                </div>

                <div className="space-y-3">
                  {[
                    { branch: 'Lagos (Victoria Island)', sales: 485750, count: 128, share: 44 },
                    { branch: 'Abuja (Wuse II)', sales: 290100, count: 72, share: 26 },
                    { branch: 'Port Harcourt (GRA)', sales: 180500, count: 45, share: 16 },
                    { branch: 'Kano (Bompai)', sales: 95400, count: 28, share: 9 },
                    { branch: 'Kaduna (Barnawa)', sales: 54000, count: 14, share: 5 },
                  ].map((b, idx) => (
                    <div key={idx} className="space-y-1">
                      <div className="flex justify-between text-xs font-semibold">
                        <span className="text-slate-800 dark:text-slate-200">{b.branch}</span>
                        <span className="font-bold text-[#0F4C81] dark:text-blue-400">
                          {formatAmount(b.sales)}{' '}
                          <span className="text-slate-400 text-[10px]">({b.count} txns)</span>
                        </span>
                      </div>
                      <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-[#0F4C81] to-[#84CC16] rounded-full"
                          style={{ width: `${b.share}%` }}
                        ></div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Gateway Share & Uptime */}
              <div className="lg:col-span-5 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                    Payment Gateway Distribution
                  </h3>
                  <span className="text-xs text-emerald-600 font-bold">Smart Routed</span>
                </div>

                <div className="space-y-3">
                  {[
                    { name: 'Paystack Card & NQR', amount: 540200, pct: 48, status: '99.4% Uptime' },
                    { name: 'Flutterwave Virtual Transfers', amount: 320500, pct: 29, status: '99.1% Uptime' },
                    { name: 'M-Pesa Mobile Money', amount: 145000, pct: 13, status: '99.8% Uptime' },
                    { name: 'TransactPay Bank Rail', amount: 80050, pct: 7, status: '98.9% Uptime' },
                    { name: 'Stripe Global Cards', amount: 20000, pct: 3, status: '99.9% Uptime' },
                  ].map((gw, idx) => (
                    <div key={idx} className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 flex items-center justify-between">
                      <div>
                        <p className="text-xs font-bold text-slate-900 dark:text-white">{gw.name}</p>
                        <p className="text-[10px] text-emerald-600 font-medium">{gw.status}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-xs font-extrabold text-[#0F4C81] dark:text-blue-400">{formatAmount(gw.amount)}</p>
                        <p className="text-[10px] text-slate-400">{gw.pct}% volume</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: TERMINAL FLEET MANAGEMENT (Section 15) */}
        {activeTab === 'terminals' && (
          <TerminalFleetSection
            terminals={terminals}
            alerts={alerts}
            onToggleTerminalLock={onToggleTerminalLock}
            onReconnectTerminal={handleReconnect}
            onChargeTerminal={handleCharge}
            onTriggerAlert={handleTrigger}
            formatAmount={formatAmount}
            selectedBranch={selectedBranch}
            onSelectBranch={setSelectedBranch}
            onBulkReboot={onBulkReboot}
            onBulkLock={onBulkLock}
            onBulkRestartNetwork={onBulkRestartNetwork}
          />
        )}

        {/* TAB: INVENTORY & AUTOMATED LOW-STOCK WATCH (< 5 UNITS) */}
        {activeTab === 'inventory' && (
          <div className="space-y-6">
            {/* Summary Metrics */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
                <span className="text-xs text-slate-500 font-semibold">Tracked Catalog SKUs</span>
                <p className="text-2xl font-black text-[#0F4C81] dark:text-blue-400 mt-1">
                  {inventory.length}
                </p>
                <p className="text-[11px] text-slate-500 mt-0.5">Synced across POS terminals</p>
              </div>

              <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-amber-300 dark:border-amber-800/70 shadow-xs">
                <div className="flex items-center justify-between text-xs font-semibold text-amber-700 dark:text-amber-400">
                  <span>Flagged Low Stock (&lt; 5 Units)</span>
                  <AlertTriangle className="w-4 h-4 text-amber-500" />
                </div>
                <p className="text-2xl font-black text-rose-600 dark:text-rose-400 mt-1">
                  {lowStockItems.length}
                </p>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  {lowStockItems.length > 0 ? 'Automated reorder triggers ready' : 'All SKUs above 5-unit safety floor'}
                </p>
              </div>

              <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
                <span className="text-xs text-slate-500 font-semibold">Total Stock Valuation</span>
                <p className="text-2xl font-black text-slate-900 dark:text-white mt-1">
                  {formatAmount(inventory.reduce((sum, item) => sum + item.cost * item.stock, 0))}
                </p>
                <p className="text-[11px] text-emerald-600 font-semibold mt-0.5">Live COGS Ledger Valuation</p>
              </div>

              <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
                <span className="text-xs text-slate-500 font-semibold">Automated POs Dispatched</span>
                <p className="text-2xl font-black text-emerald-600 dark:text-emerald-400 mt-1">
                  {reorderOrders.length}
                </p>
                <p className="text-[11px] text-slate-500 mt-0.5">One-click supplier restock queue</p>
              </div>
            </div>

            {/* Inventory Table Card */}
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
              <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="font-extrabold text-sm text-slate-900 dark:text-white flex items-center space-x-2">
                    <Package className="w-4 h-4 text-[#0F4C81] dark:text-blue-400" />
                    <span>Live Inventory Stock & Automated Threshold Monitor</span>
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Items falling below 5 units are automatically flagged with instant Reorder triggers
                  </p>
                </div>

                <div className="flex items-center space-x-2 flex-wrap">
                  {[
                    { id: 'all', label: `All (${inventory.length})` },
                    { id: 'low_stock', label: `Low Stock < 5 (${lowStockItems.length})` },
                    { id: 'healthy', label: `Healthy (${inventory.length - lowStockItems.length})` },
                  ].map((f) => (
                    <button
                      key={f.id}
                      onClick={() => setInventoryFilter(f.id as any)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                        inventoryFilter === f.id
                          ? 'bg-[#0F4C81] text-white'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 dark:bg-slate-800/80 text-slate-500 uppercase text-[10px] font-bold border-b border-slate-200 dark:border-slate-800">
                    <tr>
                      <th className="py-3 px-4">Product & SKU</th>
                      <th className="py-3 px-4">Category</th>
                      <th className="py-3 px-4">Branch</th>
                      <th className="py-3 px-4">Unit Cost / Price</th>
                      <th className="py-3 px-4">Stock Level</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {inventory
                      .filter((item) => {
                        const matchesBranch =
                          selectedBranch === 'All Branches' ||
                          item.branch.toLowerCase().includes(selectedBranch.split(' ')[0].toLowerCase());
                        const matchesFilter =
                          inventoryFilter === 'all' ||
                          (inventoryFilter === 'low_stock' && item.stock < 5) ||
                          (inventoryFilter === 'healthy' && item.stock >= 5);
                        return matchesBranch && matchesFilter;
                      })
                      .map((item) => {
                        const isLowStock = item.stock < 5;
                        const isCritical = item.stock <= 2;

                        return (
                          <tr
                            key={item.id}
                            className={
                              isLowStock
                                ? 'bg-amber-50/50 dark:bg-amber-950/15 hover:bg-amber-50 dark:hover:bg-amber-950/25'
                                : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                            }
                          >
                            <td className="py-3 px-4">
                              <span className="font-bold text-slate-900 dark:text-white block">
                                {item.name}
                              </span>
                              <span className="font-mono text-[10px] text-slate-500">{item.sku}</span>
                            </td>
                            <td className="py-3 px-4 text-slate-600 dark:text-slate-300">
                              {item.category}
                            </td>
                            <td className="py-3 px-4 text-slate-600 dark:text-slate-300">
                              {item.branch}
                            </td>
                            <td className="py-3 px-4">
                              <span className="font-bold text-slate-900 dark:text-white block">
                                {formatAmount(item.price)}
                              </span>
                              <span className="text-[10px] text-slate-400">
                                Cost: {formatAmount(item.cost)}
                              </span>
                            </td>
                            <td className="py-3 px-4">
                              <div className="flex items-center space-x-2">
                                <span
                                  className={`font-black text-sm ${
                                    isCritical
                                      ? 'text-rose-600 dark:text-rose-400'
                                      : isLowStock
                                      ? 'text-amber-600 dark:text-amber-400'
                                      : 'text-emerald-600 dark:text-emerald-400'
                                  }`}
                                >
                                  {item.stock}
                                </span>
                                <span className="text-[10px] text-slate-400">units</span>
                              </div>
                              <div className="w-24 h-1.5 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden mt-1">
                                <div
                                  className={`h-full rounded-full ${
                                    isCritical
                                      ? 'bg-rose-500'
                                      : isLowStock
                                      ? 'bg-amber-500'
                                      : 'bg-emerald-500'
                                  }`}
                                  style={{ width: `${Math.min(100, (item.stock / 30) * 100)}%` }}
                                />
                              </div>
                            </td>
                            <td className="py-3 px-4">
                              {isLowStock ? (
                                <span
                                  className={`inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase ${
                                    isCritical
                                      ? 'bg-rose-100 text-rose-800 dark:bg-rose-950/70 dark:text-rose-300'
                                      : 'bg-amber-100 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300'
                                  }`}
                                >
                                  <AlertTriangle className="w-3 h-3" />
                                  <span>{item.stock === 0 ? 'Out of Stock' : 'Low Stock (< 5)'}</span>
                                </span>
                              ) : (
                                <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                                  <CheckCircle2 className="w-3 h-3" />
                                  <span>Healthy</span>
                                </span>
                              )}
                            </td>
                            <td className="py-3 px-4 text-right">
                              <div className="flex items-center justify-end space-x-2">
                                {onDeductInventory && (
                                  <button
                                    onClick={() => onDeductInventory(item.id, 1)}
                                    disabled={item.stock === 0}
                                    className="px-2 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-[11px] font-bold flex items-center space-x-1 disabled:opacity-40 cursor-pointer"
                                    title="Simulate 1 unit sold on POS to test automated <5 threshold alert"
                                  >
                                    <Minus className="w-3 h-3" />
                                    <span>Sell 1</span>
                                  </button>
                                )}

                                <button
                                  onClick={() => handleReorderItem(item.id, 25)}
                                  className={`px-3 py-1.5 rounded-xl text-xs font-extrabold inline-flex items-center space-x-1.5 shadow-2xs transition-all cursor-pointer ${
                                    isLowStock
                                      ? 'bg-[#84CC16] hover:bg-[#74b810] text-[#0F172A] ring-2 ring-lime-400/50'
                                      : 'bg-blue-50 dark:bg-blue-900/30 text-[#0F4C81] dark:text-blue-300 hover:bg-[#0F4C81] hover:text-white'
                                  }`}
                                >
                                  <ShoppingCart className="w-3.5 h-3.5" />
                                  <span>Reorder (+25)</span>
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Automated Purchase Orders Log */}
            {reorderOrders.length > 0 && (
              <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-xs space-y-3">
                <h4 className="font-extrabold text-sm text-slate-900 dark:text-white flex items-center space-x-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                  <span>Dispatched Automated Reorder Purchase Orders</span>
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {reorderOrders.map((po) => (
                    <div
                      key={po.poNumber}
                      className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 flex items-center justify-between text-xs"
                    >
                      <div>
                        <div className="flex items-center space-x-2">
                          <span className="font-mono font-bold text-[#0F4C81] dark:text-blue-400">
                            {po.poNumber}
                          </span>
                          <span className="text-[10px] bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300 font-bold px-2 py-0.2 rounded-full">
                            Restocked +{po.qty}
                          </span>
                        </div>
                        <p className="font-bold text-slate-900 dark:text-white mt-0.5">{po.itemName}</p>
                        <p className="text-[10px] text-slate-500">
                          {po.sku} • {po.branch} • {po.timestamp}
                        </p>
                      </div>
                      <div className="text-right">
                        <span className="font-black text-slate-900 dark:text-white block">
                          {formatAmount(po.totalCost)}
                        </span>
                        <span className="text-[10px] text-slate-400">PO Ledger Value</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB: ANALYTICS (Recharts Terminal Volume, Success Rates & Cashier Trends) */}
        {activeTab === 'analytics' && (
          <TerminalAnalytics
            terminals={terminals}
            transactions={transactions}
            selectedBranch={selectedBranch}
            onSelectBranch={setSelectedBranch}
          />
        )}

        {/* TAB: D3.JS HEATMAP (Peak Hours & Branch Performance Throughout Week) */}
        {activeTab === 'heatmap' && (
          <TerminalHeatmap
            terminals={terminals}
            transactions={transactions}
            selectedBranch={selectedBranch}
            onSelectBranch={setSelectedBranch}
          />
        )}

        {/* TAB 3: TRANSACTION MANAGEMENT (Section 16) */}
        {activeTab === 'transactions' && (
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
            {/* Filter Bar */}
            <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center space-x-2 flex-1 min-w-[240px]">
                <Search className="w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search by ID, customer name, or ledger ref..."
                  value={searchTx}
                  onChange={(e) => setSearchTx(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-800 text-xs px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 focus:outline-hidden"
                />
              </div>

              <div className="flex items-center space-x-2">
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="bg-slate-50 dark:bg-slate-800 text-xs px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 font-semibold text-slate-700 dark:text-slate-300"
                >
                  <option value="all">All Statuses</option>
                  <option value="successful">Successful</option>
                  <option value="pending">Pending</option>
                  <option value="refunded">Refunded</option>
                  <option value="failed">Failed</option>
                </select>

                <select
                  value={gatewayFilter}
                  onChange={(e) => setGatewayFilter(e.target.value)}
                  className="bg-slate-50 dark:bg-slate-800 text-xs px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 font-semibold text-slate-700 dark:text-slate-300"
                >
                  <option value="all">All Gateways</option>
                  <option value="paystack">Paystack</option>
                  <option value="flutterwave">Flutterwave</option>
                  <option value="mpesa">M-Pesa</option>
                  <option value="transactpay">TransactPay</option>
                  <option value="stripe">Stripe</option>
                </select>
              </div>
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 dark:bg-slate-800/80 text-slate-500 uppercase text-[10px] font-bold border-b border-slate-200 dark:border-slate-800">
                  <tr>
                    <th className="py-3 px-4">Transaction ID</th>
                    <th className="py-3 px-4">Date & Time</th>
                    <th className="py-3 px-4">Customer</th>
                    <th className="py-3 px-4">Amount</th>
                    <th className="py-3 px-4">Method & Gateway</th>
                    <th className="py-3 px-4">Branch & Terminal</th>
                    <th className="py-3 px-4">Ledger Ref</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Receipt</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {filteredTransactions.map((tx) => (
                    <tr key={tx.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="py-3 px-4 font-mono font-bold text-[#0F4C81] dark:text-blue-400">
                        {tx.status === 'successful' ? (
                          <button
                            onClick={() => setSelectedReceiptTx(tx)}
                            className="hover:underline flex items-center space-x-1.5 text-left cursor-pointer group"
                            title="Click to view digital receipt"
                          >
                            <span>{tx.id}</span>
                            <Receipt className="w-3.5 h-3.5 opacity-60 group-hover:opacity-100 text-[#0F4C81] dark:text-blue-400 transition-opacity" />
                          </button>
                        ) : (
                          tx.id
                        )}
                      </td>
                      <td className="py-3 px-4 text-slate-500">{tx.date}</td>
                      <td className="py-3 px-4">
                        <span className="font-bold text-slate-800 dark:text-slate-200">{tx.customerName}</span>
                        <span className="text-[10px] text-slate-400 block">{tx.customerPhone}</span>
                      </td>
                      <td className="py-3 px-4 font-black text-slate-900 dark:text-white">
                        {formatAmount(tx.amount)}
                        <span className="text-[10px] text-slate-400 font-normal block">Fee: {formatAmount(tx.fee)}</span>
                      </td>
                      <td className="py-3 px-4">
                        <span className="capitalize font-semibold text-slate-800 dark:text-slate-200">
                          {tx.paymentMethod.replace('_', ' ')}
                        </span>
                        <span className="text-[10px] text-slate-500 uppercase block font-mono">
                          via {tx.gateway}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-slate-600 dark:text-slate-300">
                        {tx.branch}
                        <span className="text-[10px] text-slate-400 block">{tx.terminalId}</span>
                      </td>
                      <td className="py-3 px-4 font-mono text-[11px] text-[#0F4C81] dark:text-blue-300">
                        {tx.accountingRef}
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                            tx.status === 'successful'
                              ? 'bg-emerald-100 text-emerald-800'
                              : tx.status === 'refunded'
                              ? 'bg-rose-100 text-rose-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {tx.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          onClick={() => setSelectedReceiptTx(tx)}
                          className={`inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-xl font-bold text-xs transition-all shadow-2xs group cursor-pointer ${
                            tx.status === 'successful'
                              ? 'bg-blue-50 dark:bg-blue-900/30 text-[#0F4C81] dark:text-blue-300 hover:bg-[#0F4C81] hover:text-white dark:hover:bg-blue-600'
                              : tx.status === 'refunded'
                              ? 'bg-rose-50 dark:bg-rose-900/30 text-rose-700 dark:text-rose-300 hover:bg-rose-600 hover:text-white'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                          }`}
                          title={`View branded digital receipt for ${tx.id}`}
                        >
                          <Receipt className="w-3.5 h-3.5 group-hover:scale-110 transition-transform" />
                          <span>View</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 4: PAYMENT GATEWAY MANAGEMENT & MATRIX (Section 27 & 37) */}
        {activeTab === 'gateways' && (
          <div className="space-y-6">
            <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 shadow-xs">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100 dark:border-slate-800">
                <div>
                  <h3 className="font-extrabold text-base text-slate-900 dark:text-white">
                    Connected Gateway Orchestration
                  </h3>
                  <p className="text-xs text-slate-500">
                    Toggle providers, switch between Sandbox and Live, and configure automatic fallback priorities
                  </p>
                </div>
                <div className="text-xs font-bold text-[#0F4C81] dark:text-blue-400 bg-blue-50 dark:bg-blue-950/50 px-3 py-1 rounded-full border border-blue-200 dark:border-blue-800">
                  Zero Lock-In Architecture Active
                </div>
              </div>

              {/* Gateway Cards Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pt-6">
                {gateways.map((gw) => (
                  <div
                    key={gw.id}
                    className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-bold text-sm text-slate-900 dark:text-white">{gw.name}</h4>
                        <span className="text-[10px] text-slate-500 uppercase font-mono">
                          {gw.country} • {gw.region}
                        </span>
                      </div>

                      {/* Connection Toggle */}
                      <button
                        onClick={() => onToggleGateway(gw.id)}
                        className={`w-10 h-5 flex items-center rounded-full p-0.5 transition-colors ${
                          gw.connected ? 'bg-[#84CC16]' : 'bg-slate-300 dark:bg-slate-700'
                        }`}
                      >
                        <div
                          className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${
                            gw.connected ? 'translate-x-5' : 'translate-x-0'
                          }`}
                        ></div>
                      </button>
                    </div>

                    <div className="flex items-center justify-between text-xs pt-1">
                      <span className="text-slate-500">Mode:</span>
                      <button
                        onClick={() => onToggleGatewayMode(gw.id)}
                        className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                          gw.mode === 'live'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {gw.mode} Mode
                      </button>
                    </div>

                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-500">Uptime:</span>
                      <span className="font-bold text-emerald-600">{gw.successRate}% Success</span>
                    </div>

                    <div className="pt-2 border-t border-slate-200/60 dark:border-slate-700/60 flex items-center justify-between text-[10px] text-slate-400">
                      <span>Webhook: {gw.webhookStatus}</span>
                      <span>Priority: #{gw.priority}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* GATEWAY CAPABILITY MATRIX (Section 37) */}
            <GatewayCapabilityMatrix
              gateways={gateways}
              onToggleGateway={onToggleGateway}
              onToggleGatewayMode={onToggleGatewayMode}
            />
          </div>
        )}

        {/* TAB 5: 4-WAY PAYMENT RECONCILIATION (Section 18) */}
        {activeTab === 'reconciliation' && (
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 shadow-xs space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
              <div>
                <h3 className="font-extrabold text-base text-slate-900 dark:text-white">
                  4-Way Automated Financial Reconciliation
                </h3>
                <p className="text-xs text-slate-500">
                  Continuous matching: Terminal Log ⟷ Payment Gateway ⟷ Bank Account Settlement ⟷ Accounting Ledger
                </p>
              </div>

              <button
                onClick={handleAutoReconcile}
                disabled={isReconciling}
                className="px-4 py-2 bg-[#84CC16] hover:bg-[#74b810] text-[#0F172A] font-bold text-xs rounded-xl shadow-xs flex items-center space-x-1.5"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isReconciling ? 'animate-spin' : ''}`} />
                <span>{isReconciling ? 'Matching Records...' : 'Execute 4-Way Reconciliation'}</span>
              </button>
            </div>

            {/* Reconciliation Pillars Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60">
                <span className="text-[10px] font-bold text-slate-500 uppercase">Pillar 1: Terminal Log</span>
                <p className="text-xl font-black text-slate-900 dark:text-white mt-1">{formatAmount(485750)}</p>
                <p className="text-[11px] text-emerald-600 font-semibold mt-0.5">128 local records verified</p>
              </div>

              <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60">
                <span className="text-[10px] font-bold text-slate-500 uppercase">Pillar 2: Gateway Switch</span>
                <p className="text-xl font-black text-slate-900 dark:text-white mt-1">{formatAmount(485750)}</p>
                <p className="text-[11px] text-emerald-600 font-semibold mt-0.5">100% matched via webhooks</p>
              </div>

              <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60">
                <span className="text-[10px] font-bold text-slate-500 uppercase">Pillar 3: Bank Settlement</span>
                <p className="text-xl font-black text-slate-900 dark:text-white mt-1">{formatAmount(478470)}</p>
                <p className="text-[11px] text-slate-500 font-semibold mt-0.5">Net fee deduction: {formatAmount(7280)}</p>
              </div>

              <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60">
                <span className="text-[10px] font-bold text-slate-500 uppercase">Pillar 4: MsmeBooks GL</span>
                <p className="text-xl font-black text-emerald-600 dark:text-emerald-400 mt-1">Balanced</p>
                <p className="text-[11px] text-emerald-600 font-semibold mt-0.5">Zero variance detected</p>
              </div>
            </div>

            {/* Reconciliation Feedback Box */}
            <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-900 dark:text-emerald-200 flex items-start space-x-3">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <h4 className="font-bold text-sm">Ledger Alignment Complete</h4>
                <p className="mt-1 text-[11px] text-emerald-800 dark:text-emerald-300">
                  All 128 terminal payments have matching gateway settlement batch references (PAY-BATCH-20260921) and corresponding journal entries under <em>Accounts Receivable (1100)</em> and <em>Sales Revenue (4000)</em>.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* TAB 6: AUTOMATED ACCOUNTING FLOW (Section 17) */}
        {activeTab === 'accounting_flow' && (
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 shadow-xs space-y-6">
            <div>
              <h3 className="font-extrabold text-base text-slate-900 dark:text-white">
                MsmeBooks Unified Accounting Automation Pipeline
              </h3>
              <p className="text-xs text-slate-500">
                How every terminal tap or scan travels straight to your trial balance and financial statements
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-6 gap-3 pt-2">
              {[
                { step: '1', title: 'Terminal Payment', desc: 'Customer taps card or scans QR on PayTerminal.' },
                { step: '2', title: 'POS Sale Created', desc: 'Itemized sales receipt logged with cashier ID.' },
                { step: '3', title: 'Inventory Deducted', desc: 'Live catalog stock automatically reduced.' },
                { step: '4', title: 'Accounting Entry', desc: 'Debit Bank/AR, Credit Revenue and VAT Tax.' },
                { step: '5', title: 'Fee & Net Split', desc: 'Provider fee segregated into 5200 Bank Charges.' },
                { step: '6', title: 'Financial Reports', desc: 'Instant P&L, Balance Sheet, and VAT return.' },
              ].map((flow, fIdx) => (
                <div
                  key={fIdx}
                  className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 flex flex-col justify-between space-y-2 relative"
                >
                  <div className="w-6 h-6 rounded-full bg-[#0F4C81] text-white flex items-center justify-center font-bold text-xs">
                    {flow.step}
                  </div>
                  <div>
                    <h4 className="font-bold text-xs text-slate-900 dark:text-white">{flow.title}</h4>
                    <p className="text-[10px] text-slate-500 mt-1 leading-relaxed">{flow.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Digital Transaction Receipt Modal */}
      <DigitalReceiptModal
        transaction={selectedReceiptTx}
        onClose={() => setSelectedReceiptTx(null)}
      />
    </div>
  );
};
