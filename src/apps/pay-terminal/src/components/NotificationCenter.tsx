import React, { useState, useEffect } from 'react';
import {
  Bell,
  BellRing,
  WifiOff,
  BatteryLow,
  ShieldAlert,
  AlertTriangle,
  CheckCircle2,
  X,
  Volume2,
  VolumeX,
  RefreshCw,
  Zap,
  Lock,
  Unlock,
  Info,
  ChevronRight,
  Filter,
  Clock,
  Sparkles,
  ExternalLink,
  Monitor,
  Check,
  Radio,
  Timer,
  ShieldCheck,
  Package,
  ShoppingCart,
} from 'lucide-react';
import { MerchantAlert, AlertCategory, AlertSeverity, Terminal } from '../types';
import {
  getDesktopNotificationPermission,
  requestDesktopNotificationPermission,
  pushDesktopNotification,
  isDesktopNotificationSupported,
  isRunningInIframe,
  DesktopNotificationPermission,
} from '../utils/browserNotification';

interface NotificationCenterProps {
  alerts: MerchantAlert[];
  terminals: Terminal[];
  onDismissAlert: (id: string) => void;
  onResolveAlert: (id: string) => void;
  onMarkAllAsRead: () => void;
  onClearResolved: () => void;
  onTriggerAlert: (category: AlertCategory) => void;
  onToggleTerminalLock: (terminalId: string) => void;
  onReconnectTerminal: (terminalId: string) => void;
  onChargeTerminal: (terminalId: string) => void;
  onReorderInventory?: (itemId: string, reorderQty?: number) => void;
  isOpen: boolean;
  onClose: () => void;
  onTestDelayedAlert?: (seconds: number) => void;
  isWatchdogActive?: boolean;
  onToggleWatchdog?: () => void;
}

// Synthesize pleasant, professional audio chimes using the Web Audio API without external assets
export const playAlertChime = (severity: AlertSeverity) => {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();

    if (severity === 'critical') {
      // 2-tone urgent ping
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gain = ctx.createGain();

      osc1.type = 'sawtooth';
      osc2.type = 'sine';
      osc1.frequency.setValueAtTime(880, ctx.currentTime); // A5
      osc1.frequency.setValueAtTime(440, ctx.currentTime + 0.12); // A4
      osc2.frequency.setValueAtTime(587.33, ctx.currentTime);

      gain.gain.setValueAtTime(0.12, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);

      osc1.connect(gain);
      osc2.connect(gain);
      gain.connect(ctx.destination);

      osc1.start();
      osc2.start();
      osc1.stop(ctx.currentTime + 0.35);
      osc2.stop(ctx.currentTime + 0.35);
    } else if (severity === 'warning') {
      // Warm alert ding
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(659.25, ctx.currentTime); // E5
      osc.frequency.setValueAtTime(880, ctx.currentTime + 0.1); // A5
      gain.gain.setValueAtTime(0.1, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.3);
    } else {
      // Subtle info chime
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(523.25, ctx.currentTime); // C5
      gain.gain.setValueAtTime(0.06, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.2);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.2);
    }
  } catch (e) {
    // Autoplay restrictions or unavailable audio context
  }
};

export const NotificationCenter: React.FC<NotificationCenterProps> = ({
  alerts,
  terminals,
  onDismissAlert,
  onResolveAlert,
  onMarkAllAsRead,
  onClearResolved,
  onTriggerAlert,
  onToggleTerminalLock,
  onReconnectTerminal,
  onChargeTerminal,
  onReorderInventory,
  onTestDelayedAlert,
  isWatchdogActive,
  onToggleWatchdog,
  isOpen,
  onClose,
}) => {
  const [filterCategory, setFilterCategory] = useState<'all' | 'critical' | 'warning' | 'unresolved'>('all');
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [desktopPerm, setDesktopPerm] = useState<DesktopNotificationPermission>(getDesktopNotificationPermission());
  const [testCountdown, setTestCountdown] = useState<number | null>(null);
  const [inIframe] = useState<boolean>(isRunningInIframe());

  // Check permission on drawer open
  useEffect(() => {
    if (isOpen) {
      setDesktopPerm(getDesktopNotificationPermission());
    }
  }, [isOpen]);

  const handleRequestDesktopPermission = async () => {
    const perm = await requestDesktopNotificationPermission();
    setDesktopPerm(perm);
  };

  const handleSendInstantTestAlert = () => {
    const testAlert: MerchantAlert = {
      id: `ALT-TEST-${Math.floor(100 + Math.random() * 900)}`,
      category: 'terminal_offline',
      severity: 'critical',
      title: '🚨 Test: Terminal Offline Alert',
      message: 'MsmeBooks desktop push integration active! You will receive this alert even if minimized or working in other tabs.',
      timestamp: 'Just now',
      terminalId: 'TERM-MSB-4912',
      terminalName: 'Main Cashier Terminal',
      branch: 'Lagos (Victoria Island)',
      isRead: false,
      isResolved: false,
      actionLabel: 'Ping & Reconnect',
      actionType: 'ping_terminal',
    };

    // Trigger local push
    pushDesktopNotification(testAlert, () => {
      onClose();
    });

    if (soundEnabled) playAlertChime('critical');
  };

  const handleStartDelayedTest = (seconds = 5) => {
    if (onTestDelayedAlert) {
      onTestDelayedAlert(seconds);
      onClose();
      return;
    }

    setTestCountdown(seconds);
    let remaining = seconds;
    const interval = setInterval(() => {
      remaining -= 1;
      if (remaining <= 0) {
        clearInterval(interval);
        setTestCountdown(null);
        onTriggerAlert('terminal_offline');
        if (soundEnabled) playAlertChime('critical');
      } else {
        setTestCountdown(remaining);
      }
    }, 1000);
  };

  if (!isOpen) return null;

  const filteredAlerts = alerts.filter((a) => {
    if (filterCategory === 'critical') return a.severity === 'critical';
    if (filterCategory === 'warning') return a.severity === 'warning';
    if (filterCategory === 'unresolved') return !a.isResolved;
    return true;
  });

  const criticalCount = alerts.filter((a) => a.severity === 'critical' && !a.isResolved).length;
  const warningCount = alerts.filter((a) => a.severity === 'warning' && !a.isResolved).length;

  const getAlertIcon = (category: AlertCategory, severity: AlertSeverity) => {
    switch (category) {
      case 'terminal_offline':
        return <WifiOff className="w-4 h-4 text-rose-600" />;
      case 'low_battery':
        return <BatteryLow className="w-4 h-4 text-amber-500" />;
      case 'unusual_activity':
        return <ShieldAlert className="w-4 h-4 text-purple-600" />;
      case 'gateway_failover':
        return <RefreshCw className="w-4 h-4 text-blue-500" />;
      case 'low_stock':
        return <Package className="w-4 h-4 text-amber-600 dark:text-amber-400" />;
      default:
        return severity === 'critical' ? (
          <AlertTriangle className="w-4 h-4 text-rose-600" />
        ) : (
          <Info className="w-4 h-4 text-blue-500" />
        );
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/40 backdrop-blur-xs transition-opacity animate-in fade-in duration-200">
      <div
        id="notification-center-drawer"
        className="w-full max-w-lg bg-white dark:bg-slate-900 h-full shadow-2xl border-l border-slate-200 dark:border-slate-800 flex flex-col overflow-hidden"
      >
        {/* Drawer Header */}
        <div className="p-5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#0F4C81] to-[#0A2540] flex items-center justify-center text-white shadow-xs">
              <BellRing className="w-4 h-4 text-[#84CC16]" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h3 className="font-extrabold text-sm text-slate-900 dark:text-white">
                  Fleet Incident & Notification Center
                </h3>
                {criticalCount > 0 && (
                  <span className="bg-rose-500 text-white text-[10px] font-black px-1.5 py-0.5 rounded-full animate-pulse">
                    {criticalCount} Critical
                  </span>
                )}
              </div>
              <p className="text-[11px] text-slate-500">
                Real-time edge telemetry, offline detection, and fraud surveillance
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-1.5">
            <button
              onClick={() => setSoundEnabled(!soundEnabled)}
              title={soundEnabled ? 'Mute Alert Audio' : 'Unmute Alert Audio'}
              className="p-2 rounded-lg text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors"
            >
              {soundEnabled ? (
                <Volume2 className="w-4 h-4 text-[#0F4C81] dark:text-blue-400" />
              ) : (
                <VolumeX className="w-4 h-4 text-slate-400" />
              )}
            </button>
            <button
              onClick={onClose}
              className="p-2 rounded-lg text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Desktop Native Push Notification Integration Card */}
        <div className="m-3 p-3.5 rounded-2xl bg-gradient-to-br from-slate-900 to-[#0F4C81] text-white border border-blue-900/50 shadow-md">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center space-x-2">
              <div className="p-2 rounded-xl bg-white/10 text-[#84CC16] shrink-0">
                <Monitor className="w-4 h-4" />
              </div>
              <div>
                <div className="flex items-center space-x-2">
                  <h4 className="font-extrabold text-xs text-white">Browser-Native Desktop Push</h4>
                  <span
                    className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-full ${
                      desktopPerm === 'granted'
                        ? 'bg-[#84CC16] text-slate-950'
                        : desktopPerm === 'denied'
                        ? 'bg-rose-500 text-white'
                        : 'bg-amber-400 text-slate-950'
                    }`}
                  >
                    {desktopPerm === 'granted'
                      ? 'Push Active'
                      : desktopPerm === 'denied'
                      ? 'Permission Denied'
                      : 'Not Enabled'}
                  </span>
                </div>
                <p className="text-[11px] text-slate-300 mt-0.5 leading-snug">
                  Pushes alerts directly to your OS desktop even if minimized or working in other tabs.
                </p>
              </div>
            </div>
          </div>

          {/* Test Countdown Active Pill */}
          {testCountdown !== null && (
            <div className="mt-2.5 p-2 bg-[#84CC16]/20 border border-[#84CC16]/40 rounded-xl text-center flex items-center justify-center space-x-2 animate-pulse">
              <Timer className="w-4 h-4 text-[#84CC16]" />
              <span className="text-xs font-bold text-[#84CC16]">
                Testing in {testCountdown}s — Switch tabs or minimize now!
              </span>
            </div>
          )}

          {/* Action Row */}
          <div className="mt-3 flex items-center gap-2 flex-wrap text-xs">
            {desktopPerm !== 'granted' ? (
              <button
                id="btn-request-desktop-notifications"
                onClick={handleRequestDesktopPermission}
                className="px-3 py-1.5 rounded-xl bg-[#84CC16] hover:bg-[#a3e635] text-slate-950 font-black transition-all flex items-center space-x-1.5 shadow-xs hover:scale-102"
              >
                <Bell className="w-3.5 h-3.5" />
                <span>Enable Desktop Push Alerts</span>
              </button>
            ) : (
              <>
                <button
                  id="btn-test-desktop-instant"
                  onClick={handleSendInstantTestAlert}
                  className="px-2.5 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-white font-bold transition-all flex items-center space-x-1"
                  title="Send instant notification to test OS banner"
                >
                  <BellRing className="w-3.5 h-3.5 text-[#84CC16]" />
                  <span>Instant Test</span>
                </button>

                <button
                  id="btn-test-desktop-delayed"
                  onClick={() => handleStartDelayedTest(5)}
                  className="px-2.5 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-white font-bold transition-all flex items-center space-x-1"
                  title="Trigger offline alert in 5 seconds to test while tab is hidden"
                >
                  <Timer className="w-3.5 h-3.5 text-amber-400" />
                  <span>Test in 5s (Switch Tabs)</span>
                </button>
              </>
            )}

            {/* Standalone Window link for unrestricted sandbox */}
            {inIframe && (
              <button
                onClick={() => window.open(window.location.href, '_blank')}
                className="px-2.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-slate-200 text-xs font-medium transition-colors flex items-center space-x-1 ml-auto"
                title="Open app in full browser tab for 100% unrestricted OS push notifications"
              >
                <ExternalLink className="w-3 h-3 text-[#84CC16]" />
                <span className="hidden sm:inline">Open in New Tab</span>
              </button>
            )}
          </div>
        </div>

        {/* Quick Simulator Bar for testing events live */}
        <div className="p-3 bg-blue-50/60 dark:bg-blue-950/20 border-b border-blue-100 dark:border-blue-900/40">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] uppercase font-bold text-[#0F4C81] dark:text-blue-400 flex items-center space-x-1">
              <Zap className="w-3 h-3 text-[#84CC16]" />
              <span>Real-Time Alert Simulation Triggers</span>
            </span>
            <span className="text-[10px] text-slate-500">Instant Test</span>
          </div>

          <div className="grid grid-cols-3 gap-1.5">
            <button
              id="btn-simulate-offline"
              onClick={() => {
                onTriggerAlert('terminal_offline');
                if (soundEnabled) playAlertChime('critical');
              }}
              className="px-2 py-1.5 rounded-lg bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-900/60 text-[11px] font-bold hover:bg-rose-100 transition-all flex items-center justify-center space-x-1"
            >
              <WifiOff className="w-3 h-3" />
              <span>Offline</span>
            </button>

            <button
              id="btn-simulate-low-battery"
              onClick={() => {
                onTriggerAlert('low_battery');
                if (soundEnabled) playAlertChime('critical');
              }}
              className="px-2 py-1.5 rounded-lg bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-900/60 text-[11px] font-bold hover:bg-amber-100 transition-all flex items-center justify-center space-x-1"
            >
              <BatteryLow className="w-3 h-3" />
              <span>Low Battery</span>
            </button>

            <button
              id="btn-simulate-unusual-activity"
              onClick={() => {
                onTriggerAlert('unusual_activity');
                if (soundEnabled) playAlertChime('warning');
              }}
              className="px-2 py-1.5 rounded-lg bg-purple-50 dark:bg-purple-950/40 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-900/60 text-[11px] font-bold hover:bg-purple-100 transition-all flex items-center justify-center space-x-1"
            >
              <ShieldAlert className="w-3 h-3" />
              <span>Unusual Risk</span>
            </button>
          </div>
        </div>

        {/* Filter Badges & Batch Actions */}
        <div className="p-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs gap-2">
          <div className="flex items-center space-x-1">
            {[
              { id: 'all', label: `All (${alerts.length})` },
              { id: 'critical', label: `Critical (${criticalCount})` },
              { id: 'warning', label: `Warnings (${warningCount})` },
              { id: 'unresolved', label: `Unresolved (${alerts.filter((a) => !a.isResolved).length})` },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setFilterCategory(tab.id as any)}
                className={`px-2.5 py-1 rounded-md text-[11px] font-bold transition-colors ${
                  filterCategory === tab.id
                    ? 'bg-[#0F4C81] text-white shadow-2xs'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex items-center space-x-1">
            <button
              onClick={onMarkAllAsRead}
              className="text-[10px] text-[#0F4C81] dark:text-blue-400 font-bold hover:underline"
            >
              Mark Read
            </button>
          </div>
        </div>

        {/* Alerts List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {filteredAlerts.length === 0 ? (
            <div className="text-center py-16 space-y-3">
              <div className="w-12 h-12 rounded-full bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
                All Fleet Terminals Nominal
              </p>
              <p className="text-[11px] text-slate-400 max-w-xs mx-auto">
                No active critical incidents or device disconnections reported in this view filter.
              </p>
            </div>
          ) : (
            filteredAlerts.map((alert) => {
              const matchedTerminal = terminals.find((t) => t.id === alert.terminalId);
              const isLocked = matchedTerminal?.isLocked;

              return (
                <div
                  key={alert.id}
                  className={`p-3.5 rounded-2xl border transition-all ${
                    alert.severity === 'critical'
                      ? 'bg-rose-50/60 dark:bg-rose-950/20 border-rose-200 dark:border-rose-900/60'
                      : alert.severity === 'warning'
                      ? 'bg-amber-50/60 dark:bg-amber-950/20 border-amber-200 dark:border-amber-900/60'
                      : 'bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-800'
                  } ${!alert.isRead ? 'ring-1 ring-[#0F4C81]/30' : ''}`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-start space-x-2.5">
                      <div
                        className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${
                          alert.severity === 'critical'
                            ? 'bg-rose-100 dark:bg-rose-900/40'
                            : alert.severity === 'warning'
                            ? 'bg-amber-100 dark:bg-amber-900/40'
                            : 'bg-blue-100 dark:bg-blue-900/40'
                        }`}
                      >
                        {getAlertIcon(alert.category, alert.severity)}
                      </div>

                      <div className="space-y-1">
                        <div className="flex items-center space-x-2 flex-wrap">
                          <span className="font-extrabold text-xs text-slate-900 dark:text-white">
                            {alert.title}
                          </span>
                          <span
                            className={`text-[9px] font-black uppercase px-1.5 py-0.2 rounded ${
                              alert.severity === 'critical'
                                ? 'bg-rose-200/70 text-rose-800 dark:bg-rose-900 dark:text-rose-200'
                                : alert.severity === 'warning'
                                ? 'bg-amber-200/70 text-amber-800 dark:bg-amber-900 dark:text-amber-200'
                                : 'bg-blue-200/70 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
                            }`}
                          >
                            {alert.category.replace('_', ' ')}
                          </span>
                          {alert.isResolved && (
                            <span className="text-[9px] font-bold text-emerald-600 bg-emerald-100 dark:bg-emerald-950/60 px-1.5 py-0.2 rounded flex items-center">
                              <CheckCircle2 className="w-2.5 h-2.5 mr-0.5" />
                              Resolved
                            </span>
                          )}
                        </div>

                        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                          {alert.message}
                        </p>

                        {/* Extra Telemetry Details */}
                        {alert.details && (
                          <div className="p-2 rounded-lg bg-white/70 dark:bg-slate-900/70 border border-slate-200/60 dark:border-slate-800/60 text-[10px] space-y-0.5 text-slate-600 dark:text-slate-400">
                            {alert.details.batteryLevel !== undefined && (
                              <p className="font-mono">
                                🔋 Telemetry Battery: <strong className="text-rose-600">{alert.details.batteryLevel}%</strong> (Min operational: 20%)
                              </p>
                            )}
                            {alert.details.anomalyType && (
                              <p>
                                🚨 Anomaly: <strong className="text-purple-600">{alert.details.anomalyType}</strong> (Risk Score: {alert.details.riskScore}/100)
                              </p>
                            )}
                            {alert.details.cardBin && (
                              <p className="font-mono">
                                💳 Flagged Card BIN: {alert.details.cardBin}
                              </p>
                            )}
                            {alert.details.currentStock !== undefined && (
                              <p className="font-mono">
                                📦 SKU: <strong>{alert.details.sku}</strong> • Stock Remaining:{' '}
                                <strong className="text-rose-600 dark:text-rose-400">
                                  {alert.details.currentStock} unit{alert.details.currentStock === 1 ? '' : 's'}
                                </strong>{' '}
                                (Threshold: &lt; 5 units)
                              </p>
                            )}
                            {alert.details.flagReason && (
                              <p className="italic text-slate-500">
                                ℹ️ {alert.details.flagReason}
                              </p>
                            )}
                          </div>
                        )}

                        <div className="flex items-center space-x-3 text-[10px] text-slate-400 pt-1 font-medium">
                          <span className="flex items-center">
                            <Clock className="w-3 h-3 mr-1" />
                            {alert.timestamp}
                          </span>
                          {alert.terminalId && (
                            <span className="font-mono text-[#0F4C81] dark:text-blue-400">
                              {alert.terminalId} • {alert.branch}
                            </span>
                          )}
                          {!alert.terminalId && alert.inventoryItemId && (
                            <span className="font-mono text-[#0F4C81] dark:text-blue-400">
                              {alert.inventoryItemId} • {alert.branch}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={() => onDismissAlert(alert.id)}
                      className="p-1 rounded-md text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Incident Action Buttons */}
                  <div className="mt-3 pt-2.5 border-t border-slate-200/60 dark:border-slate-800/60 flex items-center justify-between text-xs">
                    <div className="flex items-center space-x-1.5">
                      {/* Context-aware buttons */}
                      {alert.category === 'terminal_offline' && alert.terminalId && (
                        <button
                          onClick={() => onReconnectTerminal(alert.terminalId!)}
                          className="px-2.5 py-1 rounded-lg bg-[#0F4C81] text-white hover:bg-[#0B3B60] text-[11px] font-bold flex items-center space-x-1"
                        >
                          <RefreshCw className="w-3 h-3 text-[#84CC16]" />
                          <span>Ping & Reconnect</span>
                        </button>
                      )}

                      {alert.category === 'low_battery' && alert.terminalId && (
                        <button
                          onClick={() => onChargeTerminal(alert.terminalId!)}
                          className="px-2.5 py-1 rounded-lg bg-amber-600 text-white hover:bg-amber-700 text-[11px] font-bold flex items-center space-x-1"
                        >
                          <BatteryLow className="w-3 h-3" />
                          <span>Plug to Charger (95%)</span>
                        </button>
                      )}

                      {alert.category === 'unusual_activity' && alert.terminalId && (
                        <button
                          onClick={() => onToggleTerminalLock(alert.terminalId!)}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-bold flex items-center space-x-1 ${
                            isLocked
                              ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                              : 'bg-rose-600 text-white hover:bg-rose-700'
                          }`}
                        >
                          {isLocked ? <Unlock className="w-3 h-3" /> : <Lock className="w-3 h-3" />}
                          <span>{isLocked ? 'Unlock Terminal' : 'Lock Terminal Now'}</span>
                        </button>
                      )}

                      {alert.category === 'low_stock' && alert.inventoryItemId && onReorderInventory && !alert.isResolved && (
                        <button
                          onClick={() =>
                            onReorderInventory(
                              alert.inventoryItemId!,
                              alert.details?.reorderQty || 25
                            )
                          }
                          className="px-3 py-1 rounded-lg bg-[#84CC16] hover:bg-[#74b810] text-[#0F172A] text-[11px] font-extrabold flex items-center space-x-1 shadow-2xs cursor-pointer"
                        >
                          <ShoppingCart className="w-3 h-3" />
                          <span>Reorder (+{alert.details?.reorderQty || 25} Units)</span>
                        </button>
                      )}

                      {!alert.isResolved && (
                        <button
                          onClick={() => onResolveAlert(alert.id)}
                          className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-slate-400 text-slate-700 dark:text-slate-300 text-[11px] font-bold"
                        >
                          Mark Resolved
                        </button>
                      )}
                    </div>

                    <span className="text-[10px] text-slate-400 font-mono">
                      ID: {alert.id}
                    </span>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Drawer Footer */}
        <div className="p-3 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/80 flex items-center justify-between text-xs">
          <div className="flex items-center space-x-1.5 text-slate-500 text-[11px]">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span>Live Telemetry Socket Connected</span>
          </div>

          <button
            onClick={onClearResolved}
            className="text-[11px] text-slate-500 hover:text-slate-800 dark:hover:text-slate-300 font-medium"
          >
            Clear Resolved
          </button>
        </div>
      </div>
    </div>
  );
};

// Floating Real-Time Alert Toast Component for live visual popup
interface AlertToastProps {
  alert: MerchantAlert;
  onDismiss: () => void;
  onAction?: () => void;
}

export const AlertToast: React.FC<AlertToastProps> = ({ alert, onDismiss, onAction }) => {
  return (
    <div
      role="alert"
      className={`max-w-md w-full p-4 rounded-2xl shadow-xl border flex items-start space-x-3 transition-all transform animate-in slide-in-from-top-4 duration-300 ${
        alert.severity === 'critical'
          ? 'bg-rose-900/95 text-white border-rose-500 shadow-rose-950/40 backdrop-blur-md'
          : alert.severity === 'warning'
          ? 'bg-amber-900/95 text-white border-amber-500 shadow-amber-950/40 backdrop-blur-md'
          : 'bg-slate-900/95 text-white border-blue-500 shadow-blue-950/40 backdrop-blur-md'
      }`}
    >
      <div
        className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
          alert.severity === 'critical'
            ? 'bg-rose-800 text-white'
            : alert.severity === 'warning'
            ? 'bg-amber-800 text-white'
            : 'bg-blue-800 text-white'
        }`}
      >
        {alert.category === 'terminal_offline' ? (
          <WifiOff className="w-5 h-5 animate-pulse" />
        ) : alert.category === 'low_battery' ? (
          <BatteryLow className="w-5 h-5 animate-bounce" />
        ) : alert.category === 'low_stock' ? (
          <Package className="w-5 h-5 animate-bounce" />
        ) : (
          <ShieldAlert className="w-5 h-5 animate-pulse" />
        )}
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between">
          <span className="font-extrabold text-xs tracking-wide uppercase text-white/90">
            {alert.title}
          </span>
          <span className="text-[10px] text-white/70 font-mono">Just now</span>
        </div>
        <p className="text-xs text-white/80 mt-1 leading-snug">{alert.message}</p>

        {alert.terminalId && (
          <p className="text-[10px] text-white/60 font-mono mt-1">
            Device: {alert.terminalId} • {alert.branch}
          </p>
        )}

        <div className="mt-2.5 flex items-center space-x-2">
          {onAction && alert.actionLabel && (
            <button
              onClick={onAction}
              className="px-3 py-1 rounded-lg bg-white text-slate-900 hover:bg-slate-100 text-[11px] font-extrabold transition-all"
            >
              {alert.actionLabel}
            </button>
          )}
          <button
            onClick={onDismiss}
            className="px-2.5 py-1 rounded-lg bg-white/20 hover:bg-white/30 text-white text-[11px] font-semibold transition-all"
          >
            Dismiss
          </button>
        </div>
      </div>

      <button
        onClick={onDismiss}
        className="text-white/60 hover:text-white p-1 rounded-md transition-colors"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
};
