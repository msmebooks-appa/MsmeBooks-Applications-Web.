/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, Suspense, lazy } from 'react';
import { Header, AppView } from './components/Header';
import { OfflineModeBanner } from './components/ConnectionStatusBadge';
import { SessionTimeoutTracker } from './components/SessionTimeoutTracker';
import { LandingPage } from './components/LandingPage';
import { AlertToast, playAlertChime } from './components/NotificationCenter';
import { LazySection } from '../../../shell/LazySection';

// Secondary tab views & modals loaded on demand (keeps D3, Recharts & simulator off landing load!)
const TerminalSimulator = lazy(() => import('./components/TerminalSimulator').then((m) => ({ default: m.TerminalSimulator })));
const MerchantDashboard = lazy(() => import('./components/MerchantDashboard').then((m) => ({ default: m.MerchantDashboard })));
const AiPaymentAssistant = lazy(() => import('./components/AiPaymentAssistant').then((m) => ({ default: m.AiPaymentAssistant })));
const OnboardingWizard = lazy(() => import('./components/OnboardingWizard').then((m) => ({ default: m.OnboardingWizard })));
const DeveloperPlatform = lazy(() => import('./components/DeveloperPlatform').then((m) => ({ default: m.DeveloperPlatform })));
const GetTerminalModal = lazy(() => import('./components/GetTerminalModal').then((m) => ({ default: m.GetTerminalModal })));
const PayTerminalFooter = lazy(() => import('./components/PayTerminalFooter').then((m) => ({ default: m.PayTerminalFooter })));
const LiveChatWidget = lazy(() => import('./components/LiveChatWidget').then((m) => ({ default: m.LiveChatWidget })));
import {
  pushDesktopNotification,
  getDesktopNotificationPermission,
  requestDesktopNotificationPermission,
  DesktopNotificationPermission,
} from './utils/browserNotification';
import { Timer, BellRing, X, Monitor, ArrowLeft } from 'lucide-react';
import {
  INITIAL_TRANSACTIONS,
  INITIAL_TERMINALS,
  INITIAL_GATEWAYS,
  INITIAL_INVENTORY,
  INITIAL_INVOICES,
  INITIAL_ALERTS,
} from './data/mockData';
import {
  Transaction,
  Terminal,
  PaymentGateway,
  InventoryItem,
  Invoice,
  MerchantAlert,
  AlertCategory,
} from './types';
import { BusinessScenario, AFRICAN_BUSINESS_SCENARIOS } from './components/AfricanBusinessScenarios';

export default function App() {
  const [currentView, setCurrentView] = useState<AppView>('landing');
  const [selectedScenario, setSelectedScenario] = useState<BusinessScenario | null>(
    AFRICAN_BUSINESS_SCENARIOS[0]
  );
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      const globalSaved = localStorage.getItem('msmebooks-theme');
      if (globalSaved === 'dark') return true;
      if (globalSaved === 'light') return false;
      return document.documentElement.classList.contains('dark');
    }
    return false;
  });
  const [isOrderModalOpen, setIsOrderModalOpen] = useState<boolean>(false);

  // Core synchronized application state
  const [transactions, setTransactions] = useState<Transaction[]>(INITIAL_TRANSACTIONS);
  const [terminals, setTerminals] = useState<Terminal[]>(INITIAL_TERMINALS);
  const [gateways, setGateways] = useState<PaymentGateway[]>(INITIAL_GATEWAYS);
  const [inventory, setInventory] = useState<InventoryItem[]>(INITIAL_INVENTORY);
  const [invoices, setInvoices] = useState<Invoice[]>(INITIAL_INVOICES);
  const [alerts, setAlerts] = useState<MerchantAlert[]>(INITIAL_ALERTS);

  // Desktop Notification State & Delayed Testing
  const [desktopPermission, setDesktopPermission] = useState<DesktopNotificationPermission>(
    getDesktopNotificationPermission()
  );
  const [testCountdown, setTestCountdown] = useState<number | null>(null);
  const [isWatchdogActive, setIsWatchdogActive] = useState<boolean>(false);
  const [globalAlertToast, setGlobalAlertToast] = useState<MerchantAlert | null>(null);

  const handleRequestDesktopPermission = async () => {
    const perm = await requestDesktopNotificationPermission();
    setDesktopPermission(perm);
  };

  const handleToggleWatchdog = () => {
    setIsWatchdogActive((prev) => !prev);
  };

  // Delayed alert trigger to allow user to minimize or switch tabs
  const handleTestDelayedAlert = (seconds = 5) => {
    setTestCountdown(seconds);
    let remaining = seconds;
    const interval = setInterval(() => {
      remaining -= 1;
      if (remaining <= 0) {
        clearInterval(interval);
        setTestCountdown(null);
        handleTriggerAlert('terminal_offline');
      } else {
        setTestCountdown(remaining);
      }
    }, 1000);
  };

  // Background Watchdog: periodically tests terminal keepalive connectivity
  useEffect(() => {
    if (!isWatchdogActive) return;

    const interval = setInterval(() => {
      const onlineTerminals = terminals.filter((t) => t.status === 'online');
      if (onlineTerminals.length > 0) {
        handleTriggerAlert('terminal_offline');
      }
    }, 90000); // every 90 seconds

    return () => clearInterval(interval);
  }, [isWatchdogActive, terminals]);

  // Sync dark mode state with GlobalHeader's theme toggle
  useEffect(() => {
    const onTheme = (e: Event) => {
      const detail = (e as CustomEvent<string>).detail;
      setDarkMode(detail === 'dark');
    };
    window.addEventListener('msme:theme', onTheme);
    return () => window.removeEventListener('msme:theme', onTheme);
  }, []);

  // Handle new transaction from terminal or POS
  const handleTransactionCreated = (newTx: Transaction) => {
    setTransactions((prev) => [newTx, ...prev]);

    // Also update terminal stats
    setTerminals((prev) =>
      prev.map((t) => {
        if (t.id === newTx.terminalId) {
          return {
            ...t,
            todaySales: t.todaySales + newTx.amount,
            todayTransactions: (t.todayTransactions || 0) + 1,
            todayTxCount: (t.todayTxCount || t.todayTransactions || 0) + 1,
          };
        }
        return t;
      })
    );
  };

  // Deduct inventory when sale completes
  const handleDeductInventory = (itemId: string, qty: number) => {
    setInventory((prev) =>
      prev.map((item) => {
        if (item.id === itemId) {
          return {
            ...item,
            stock: Math.max(0, item.stock - qty),
          };
        }
        return item;
      })
    );
  };

  // Reorder inventory item & automatically resolve low-stock alerts for that SKU
  const handleReorderInventory = (itemId: string, reorderQty = 25) => {
    setInventory((prev) =>
      prev.map((item) => {
        if (item.id === itemId) {
          return {
            ...item,
            stock: item.stock + reorderQty,
          };
        }
        return item;
      })
    );

    setAlerts((prev) =>
      prev.map((a) =>
        a.inventoryItemId === itemId && a.category === 'low_stock'
          ? { ...a, isResolved: true, isRead: true }
          : a
      )
    );
  };

  // Automated Low-Stock Notification Watcher (< 5 units)
  const initialLowStockCheckedRef = useRef(false);
  const prevStockMapRef = useRef<Record<string, number>>({});

  useEffect(() => {
    const isFirstRun = !initialLowStockCheckedRef.current;
    initialLowStockCheckedRef.current = true;

    const newlyFlaggedAlerts: MerchantAlert[] = [];
    const replenishedItemIds = new Set<string>();

    inventory.forEach((item) => {
      const prevStock = prevStockMapRef.current[item.id];
      const isLowStock = item.stock < 5;

      if (isLowStock) {
        // Trigger a new alert if initial scan OR item crossed below 5 OR stock dropped further
        const droppedBelowThreshold =
          isFirstRun || (prevStock !== undefined && (prevStock >= 5 || item.stock < prevStock));

        if (droppedBelowThreshold) {
          newlyFlaggedAlerts.push({
            id: `ALT-STK-${item.id}-${Date.now().toString().slice(-4)}`,
            category: 'low_stock',
            severity: item.stock <= 2 ? 'critical' : 'warning',
            title:
              item.stock === 0
                ? `Out of Stock: ${item.name}`
                : `Low Stock Alert (${item.stock} unit${item.stock === 1 ? '' : 's'} left)`,
            message: `${item.name} (${item.sku}) at ${item.branch} has fallen to ${item.stock} unit${
              item.stock === 1 ? '' : 's'
            } (below 5-unit safety threshold). Reorder recommended.`,
            timestamp: isFirstRun ? 'Auto-detected' : 'Just now',
            inventoryItemId: item.id,
            inventoryItemName: item.name,
            branch: item.branch,
            isRead: false,
            isResolved: false,
            details: {
              sku: item.sku,
              currentStock: item.stock,
              reorderQty: 25,
              unitCost: item.cost,
              flagReason: `Automated stock rule: quantity (${item.stock}) < 5 units threshold`,
            },
            actionLabel: 'Reorder',
            actionType: 'reorder_stock',
          });
        }
      } else {
        replenishedItemIds.add(item.id);
      }

      prevStockMapRef.current[item.id] = item.stock;
    });

    if (newlyFlaggedAlerts.length > 0 || replenishedItemIds.size > 0) {
      setAlerts((prev) => {
        // Update existing unresolved alerts or add new ones without duplicating
        let updated = prev.map((a) => {
          if (a.category === 'low_stock' && a.inventoryItemId && replenishedItemIds.has(a.inventoryItemId)) {
            return { ...a, isResolved: true, isRead: true };
          }
          return a;
        });

        const toPrepend: MerchantAlert[] = [];
        newlyFlaggedAlerts.forEach((newAlert) => {
          const existingIdx = updated.findIndex(
            (a) =>
              a.category === 'low_stock' &&
              a.inventoryItemId === newAlert.inventoryItemId &&
              !a.isResolved
          );
          if (existingIdx >= 0) {
            // Update stock count on existing unresolved alert
            updated[existingIdx] = {
              ...updated[existingIdx],
              severity: newAlert.severity,
              title: newAlert.title,
              message: newAlert.message,
              timestamp: newAlert.timestamp,
              details: newAlert.details,
              isRead: false,
            };
          } else {
            toPrepend.push(newAlert);
          }
        });

        return [...toPrepend, ...updated];
      });

      // Notify live with chime, desktop push, and toast when triggered dynamically after initial mount
      if (!isFirstRun && newlyFlaggedAlerts.length > 0) {
        const latestAlert = newlyFlaggedAlerts[0];
        playAlertChime(latestAlert.severity);
        pushDesktopNotification(latestAlert, () => {
          setCurrentView('dashboard');
        });
        if (currentView !== 'dashboard') {
          setGlobalAlertToast(latestAlert);
        }
      }
    }
  }, [inventory, currentView]);

  // Update invoice status upon terminal payment
  const handleUpdateInvoice = (invId: string, paidAmount: number) => {
    setInvoices((prev) =>
      prev.map((inv) => {
        if (inv.id === invId) {
          const newOutstanding = Math.max(0, inv.outstanding - paidAmount);
          return {
            ...inv,
            outstanding: newOutstanding,
            status: newOutstanding === 0 ? 'paid' : 'pending',
          };
        }
        return inv;
      })
    );
  };

  // Toggle Remote Terminal Lock
  const handleToggleTerminalLock = (terminalId: string) => {
    setTerminals((prev) =>
      prev.map((t) => {
        if (t.id === terminalId) {
          return {
            ...t,
            isLocked: !t.isLocked,
          };
        }
        return t;
      })
    );

    // If locked, resolve unusual activity alerts for this terminal
    setAlerts((prev) =>
      prev.map((a) =>
        a.terminalId === terminalId && a.category === 'unusual_activity'
          ? { ...a, isResolved: true }
          : a
      )
    );
  };

  // Reconnect offline terminal
  const handleReconnectTerminal = (terminalId: string) => {
    setTerminals((prev) =>
      prev.map((t) => {
        if (t.id === terminalId) {
          return {
            ...t,
            status: 'online',
            connectivity: 'wifi',
            lastActive: 'Just now',
          };
        }
        return t;
      })
    );

    // Resolve offline alerts
    setAlerts((prev) =>
      prev.map((a) =>
        a.terminalId === terminalId && a.category === 'terminal_offline'
          ? { ...a, isResolved: true }
          : a
      )
    );
  };

  // Bulk Reboot terminals simultaneously
  const handleBulkReboot = (terminalIds: string[]) => {
    setTerminals((prev) =>
      prev.map((t) => {
        if (terminalIds.includes(t.id)) {
          return {
            ...t,
            status: 'online',
            batteryLevel: Math.max(t.batteryLevel, 88),
            paperLevel: Math.max(t.paperLevel ?? 75, 60),
            lastActive: 'Just now',
          };
        }
        return t;
      })
    );
    // Resolve offline and system alerts for these terminals
    setAlerts((prev) =>
      prev.map((a) =>
        a.terminalId && terminalIds.includes(a.terminalId) && (a.category === 'terminal_offline' || a.category === 'system')
          ? { ...a, isResolved: true }
          : a
      )
    );
  };

  // Bulk Lock or Unlock terminals simultaneously
  const handleBulkLock = (terminalIds: string[], lockState: boolean = true) => {
    setTerminals((prev) =>
      prev.map((t) => {
        if (terminalIds.includes(t.id)) {
          return {
            ...t,
            isLocked: lockState,
          };
        }
        return t;
      })
    );
    if (lockState) {
      setAlerts((prev) =>
        prev.map((a) =>
          a.terminalId && terminalIds.includes(a.terminalId) && a.category === 'unusual_activity'
            ? { ...a, isResolved: true }
            : a
        )
      );
    }
  };

  // Bulk Restart Network (re-initialize 4G LTE/Wi-Fi radios and gateway session)
  const handleBulkRestartNetwork = (terminalIds: string[]) => {
    setTerminals((prev) =>
      prev.map((t) => {
        if (terminalIds.includes(t.id)) {
          return {
            ...t,
            status: 'online',
            connectivity: '4g',
            lastActive: 'Just now',
          };
        }
        return t;
      })
    );
    // Resolve offline alerts for these terminals
    setAlerts((prev) =>
      prev.map((a) =>
        a.terminalId && terminalIds.includes(a.terminalId) && a.category === 'terminal_offline'
          ? { ...a, isResolved: true }
          : a
      )
    );
  };

  // Recharge terminal battery
  const handleChargeTerminal = (terminalId: string) => {
    setTerminals((prev) =>
      prev.map((t) => {
        if (t.id === terminalId) {
          return {
            ...t,
            batteryLevel: 98,
            status: t.status === 'needs_attention' ? 'online' : t.status,
          };
        }
        return t;
      })
    );

    // Resolve low battery alerts
    setAlerts((prev) =>
      prev.map((a) =>
        a.terminalId === terminalId && a.category === 'low_battery'
          ? { ...a, isResolved: true }
          : a
      )
    );
  };

  // Dismiss an alert
  const handleDismissAlert = (id: string) => {
    setAlerts((prev) => prev.filter((a) => a.id !== id));
  };

  // Resolve an alert
  const handleResolveAlert = (id: string) => {
    setAlerts((prev) =>
      prev.map((a) => (a.id === id ? { ...a, isResolved: true } : a))
    );
  };

  // Mark all alerts as read
  const handleMarkAllAlertsAsRead = () => {
    setAlerts((prev) => prev.map((a) => ({ ...a, isRead: true })));
  };

  // Clear resolved alerts
  const handleClearResolvedAlerts = () => {
    setAlerts((prev) => prev.filter((a) => !a.isResolved));
  };

  // Trigger simulated real-time alert event
  const handleTriggerAlert = (category: AlertCategory) => {
    const randomId = `ALT-${Math.floor(100 + Math.random() * 900)}`;
    let createdAlert: MerchantAlert | null = null;

    if (category === 'terminal_offline') {
      // Pick an online terminal or the first terminal
      const targetTerminal = terminals.find((t) => t.status === 'online') || terminals[0];
      if (targetTerminal) {
        setTerminals((prev) =>
          prev.map((t) =>
            t.id === targetTerminal.id
              ? { ...t, status: 'offline', connectivity: 'offline', lastActive: 'Heartbeat lost just now' }
              : t
          )
        );

        createdAlert = {
          id: randomId,
          category: 'terminal_offline',
          severity: 'critical',
          title: `Terminal Offline: Heartbeat Lost (${targetTerminal.id})`,
          message: `${targetTerminal.name} at ${targetTerminal.branch} lost cloud socket link. 3 consecutive ping checks failed.`,
          timestamp: 'Just now',
          terminalId: targetTerminal.id,
          terminalName: targetTerminal.name,
          branch: targetTerminal.branch,
          isRead: false,
          isResolved: false,
          details: {
            offlineDuration: '10 seconds ago',
            flagReason: 'Acquiring switch keepalive timed out without ACK',
          },
          actionLabel: 'Ping & Reconnect',
          actionType: 'ping_terminal',
        };
      }
    } else if (category === 'low_battery') {
      // Pick a terminal to drop battery to critical 8%
      const targetTerminal = terminals.find((t) => t.batteryLevel > 25) || terminals[0];
      if (targetTerminal) {
        setTerminals((prev) =>
          prev.map((t) =>
            t.id === targetTerminal.id
              ? { ...t, batteryLevel: 8, status: 'needs_attention' }
              : t
          )
        );

        createdAlert = {
          id: randomId,
          category: 'low_battery',
          severity: 'critical',
          title: `Critical Low Battery Alert (8%)`,
          message: `${targetTerminal.name} (${targetTerminal.id}) dropped to 8% battery. Shutdown imminent during active customer checkout.`,
          timestamp: 'Just now',
          terminalId: targetTerminal.id,
          terminalName: targetTerminal.name,
          branch: targetTerminal.branch,
          isRead: false,
          isResolved: false,
          details: {
            batteryLevel: 8,
            flagReason: 'Terminal cell voltage < 3.3V under thermal printer draw',
          },
          actionLabel: 'Plug to Charger (95%)',
          actionType: 'charge_battery',
        };
      }
    } else if (category === 'unusual_activity') {
      const targetTerminal = terminals[0];
      createdAlert = {
        id: randomId,
        category: 'unusual_activity',
        severity: 'warning',
        title: `Unusual Activity: Velocity Card Declines`,
        message: `${targetTerminal.name} (${targetTerminal.id}) logged 4 rapid PIN declines within 60s from foreign BIN 4751-xxxx.`,
        timestamp: 'Just now',
        terminalId: targetTerminal.id,
        terminalName: targetTerminal.name,
        branch: targetTerminal.branch,
        isRead: false,
        isResolved: false,
        details: {
          anomalyType: 'Rapid Card Velocity / Potential BIN Brute-Force',
          riskScore: 92,
          amount: 650000,
          cardBin: '4751-xxxx-4921 (Visa International Platinum)',
          flagReason: 'Security rule: >3 declines in 60 seconds triggers manager verification',
        },
        actionLabel: 'Lock Terminal Now',
        actionType: 'lock_terminal',
      };
    }

    if (createdAlert) {
      const alertToDispatch = createdAlert;
      setAlerts((prev) => [alertToDispatch, ...prev]);

      // Audio Chime
      playAlertChime(alertToDispatch.severity);

      // Native Browser Desktop Push Notification (pops up even if in other tabs or minimized)
      pushDesktopNotification(alertToDispatch, () => {
        setCurrentView('dashboard');
      });

      // If user is currently on another tab/screen, trigger global floating toast
      if (currentView !== 'dashboard') {
        setGlobalAlertToast(alertToDispatch);
      }
    }
  };

  // Toggle Gateway connection
  const handleToggleGateway = (gatewayId: string) => {
    setGateways((prev) =>
      prev.map((gw) => {
        if (gw.id === gatewayId) {
          return {
            ...gw,
            connected: !gw.connected,
          };
        }
        return gw;
      })
    );
  };

  // Toggle Gateway Test/Live Mode
  const handleToggleGatewayMode = (gatewayId: string) => {
    setGateways((prev) =>
      prev.map((gw) => {
        if (gw.id === gatewayId) {
          return {
            ...gw,
            mode: gw.mode === 'live' ? 'test' : 'live',
          };
        }
        return gw;
      })
    );
  };

  const goToView = (view: AppView) => {
    setCurrentView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-white dark:bg-[#070D1E] font-sans antialiased text-slate-900 dark:text-slate-100 flex flex-col transition-colors duration-300 selection:bg-[#84CC16] selection:text-[#0F172A]">
      {/* Universal Header */}
      <Header
        currentView={currentView}
        setCurrentView={goToView}
        darkMode={darkMode}
        setDarkMode={setDarkMode}
        onOpenGetTerminalModal={() => setIsOrderModalOpen(true)}
      />

      {/* Global Offline Status Banner for Low-Connectivity Environments */}
      <OfflineModeBanner />

      {/* Floating Delayed Background Test Active Countdown Banner */}
      {testCountdown !== null && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 bg-slate-950/95 text-white px-5 py-3 rounded-2xl border-2 border-[#84CC16] shadow-2xl flex items-center space-x-3 backdrop-blur-md animate-bounce">
          <Timer className="w-5 h-5 text-[#84CC16]" />
          <div className="text-xs">
            <span className="font-bold text-slate-100">
              Desktop Push Test in <span className="text-[#84CC16] font-black text-sm">{testCountdown}s</span>:
            </span>{' '}
            <span className="text-slate-300">
              Switch to another browser tab or minimize this window now to verify OS desktop push!
            </span>
          </div>
          <button
            onClick={() => setTestCountdown(null)}
            className="text-slate-400 hover:text-white text-xs font-semibold px-2 py-0.5 rounded-lg bg-white/10 hover:bg-white/20 transition-colors ml-2"
          >
            Cancel
          </button>
        </div>
      )}

      {/* Global Alert Toast when user is viewing non-Dashboard pages */}
      {globalAlertToast && currentView !== 'dashboard' && (
        <div className="fixed top-20 right-4 sm:right-6 z-50 max-w-sm sm:max-w-md w-full pointer-events-auto animate-in slide-in-from-top-4 duration-300">
          <AlertToast
            alert={globalAlertToast}
            onDismiss={() => setGlobalAlertToast(null)}
            onAction={() => {
              if (globalAlertToast.category === 'low_stock' && globalAlertToast.inventoryItemId) {
                handleReorderInventory(
                  globalAlertToast.inventoryItemId,
                  globalAlertToast.details?.reorderQty || 25
                );
              } else {
                setCurrentView('dashboard');
              }
              setGlobalAlertToast(null);
            }}
          />
        </div>
      )}

      {/* Main View Router */}
      <main className="flex-1">
        {currentView === 'landing' && (
          <LandingPage
            onNavigate={goToView}
            onOpenOrderModal={() => setIsOrderModalOpen(true)}
            onSimulateScenario={(sc) => {
              setSelectedScenario(sc);
              goToView('terminal');
            }}
          />
        )}

        <Suspense fallback={<div className="min-h-[60vh] flex items-center justify-center text-sm text-slate-500">Loading workspace…</div>}>
          {currentView === 'terminal' && (
            <TerminalSimulator
              onTransactionCreated={handleTransactionCreated}
              inventory={inventory}
              onDeductInventory={handleDeductInventory}
              invoices={invoices}
              onUpdateInvoice={handleUpdateInvoice}
              initialScenario={selectedScenario}
              onSelectScenario={(sc) => setSelectedScenario(sc)}
              onBackToLanding={() => goToView('landing')}
            />
          )}

          {currentView === 'dashboard' && (
            <MerchantDashboard
              transactions={transactions}
              terminals={terminals}
              gateways={gateways}
              inventory={inventory}
              alerts={alerts}
              onToggleTerminalLock={handleToggleTerminalLock}
              onToggleGateway={handleToggleGateway}
              onToggleGatewayMode={handleToggleGatewayMode}
              onDismissAlert={handleDismissAlert}
              onResolveAlert={handleResolveAlert}
              onMarkAllAlertsAsRead={handleMarkAllAlertsAsRead}
              onClearResolvedAlerts={handleClearResolvedAlerts}
              onTriggerAlert={handleTriggerAlert}
              onReconnectTerminal={handleReconnectTerminal}
              onChargeTerminal={handleChargeTerminal}
              onTestDelayedAlert={handleTestDelayedAlert}
              desktopPermission={desktopPermission}
              isWatchdogActive={isWatchdogActive}
              onToggleWatchdog={handleToggleWatchdog}
              onRequestDesktopPermission={handleRequestDesktopPermission}
              onBulkReboot={handleBulkReboot}
              onBulkLock={handleBulkLock}
              onBulkRestartNetwork={handleBulkRestartNetwork}
              onReorderInventory={handleReorderInventory}
              onDeductInventory={handleDeductInventory}
              onBackToLanding={() => goToView('landing')}
            />
          )}

          {currentView === 'ai_assistant' && (
            <div>
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 flex justify-end">
                <button
                  type="button"
                  onClick={() => goToView('landing')}
                  aria-label="Back to Landing Page"
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#0F4C81] hover:bg-[#0A3861] text-white text-xs font-bold shadow-xs transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5 text-[#84CC16]" />
                  <span>Back</span>
                </button>
              </div>
              <AiPaymentAssistant transactions={transactions} />
            </div>
          )}

          {currentView === 'onboarding' && (
            <div>
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 flex justify-end">
                <button
                  type="button"
                  onClick={() => goToView('landing')}
                  aria-label="Back to Landing Page"
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#0F4C81] hover:bg-[#0A3861] text-white text-xs font-bold shadow-xs transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5 text-[#84CC16]" />
                  <span>Back</span>
                </button>
              </div>
              <OnboardingWizard
                onComplete={() => goToView('terminal')}
                onNavigate={goToView}
              />
            </div>
          )}

          {currentView === 'developer' && (
            <div>
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 flex justify-end">
                <button
                  type="button"
                  onClick={() => goToView('landing')}
                  aria-label="Back to Landing Page"
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#0F4C81] hover:bg-[#0A3861] text-white text-xs font-bold shadow-xs transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5 text-[#84CC16]" />
                  <span>Back</span>
                </button>
              </div>
              <DeveloperPlatform />
            </div>
          )}
        </Suspense>
      </main>

      {/* Unified Home Page Design Footer across all PayTerminal views */}
      <LazySection minHeight={360}>
        <PayTerminalFooter onNavigate={goToView} />
      </LazySection>

      {/* Fast Order Terminal Checkout Modal & Live Chat */}
      <Suspense fallback={null}>
        {isOrderModalOpen && (
          <GetTerminalModal
            isOpen={isOrderModalOpen}
            onClose={() => setIsOrderModalOpen(false)}
          />
        )}
        <LiveChatWidget />
      </Suspense>


      {/* Automated Inactivity Session Security Timeout Tracker (15 Minutes) */}
      <SessionTimeoutTracker />
    </div>
  );
}
