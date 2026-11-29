import React, { useState, useRef, useEffect } from 'react';
import {
  Wifi,
  WifiOff,
  RefreshCw,
  Server,
  Database,
  ShieldCheck,
  ChevronDown,
  AlertTriangle,
  Radio,
  CheckCircle2,
  Clock,
  Sparkles,
} from 'lucide-react';
import { useNetwork } from '../context/NetworkContext';

interface ConnectionStatusBadgeProps {
  variant?: 'navbar' | 'compact' | 'topbar';
}

export const ConnectionStatusBadge: React.FC<ConnectionStatusBadgeProps> = ({ variant = 'navbar' }) => {
  const {
    isOnline,
    realOnline,
    isSimulatedOffline,
    toggleSimulatedOffline,
    connectionQuality,
    latencyMs,
    effectiveType,
    offlineQueueCount,
    lastSyncTime,
    triggerManualSync,
    isSyncing,
    regionGatewayNode,
  } = useNetwork();

  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  const handleSyncClick = async (e: React.MouseEvent) => {
    e.stopPropagation();
    await triggerManualSync();
  };

  // Topbar variant (rendered inside the top micro-bar)
  if (variant === 'topbar') {
    return (
      <div className="relative inline-flex items-center">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className={`inline-flex items-center space-x-1.5 px-2 py-0.5 rounded text-[11px] font-semibold transition-all ${
            isOnline
              ? 'bg-emerald-950/60 text-emerald-300 border border-emerald-500/30 hover:bg-emerald-900/80'
              : 'bg-rose-950/90 text-rose-200 border border-rose-500/60 animate-pulse hover:bg-rose-900'
          }`}
          title={isOnline ? 'Online: Cloud Sync Active' : 'Offline Mode: Store & Forward Enabled'}
        >
          {isOnline ? (
            <>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
              <Wifi className="w-3 h-3 text-emerald-400" />
              <span>Online ({latencyMs}ms)</span>
            </>
          ) : (
            <>
              <span className="w-1.5 h-1.5 rounded-full bg-rose-400 animate-ping"></span>
              <WifiOff className="w-3 h-3 text-rose-300" />
              <span className="font-bold text-white">Offline Mode</span>
            </>
          )}
        </button>

        {isOpen && renderDropdown()}
      </div>
    );
  }

  // Compact variant for mobile menu
  if (variant === 'compact') {
    return (
      <div className="relative w-full">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className={`w-full flex items-center justify-between p-2.5 rounded-xl border transition-all text-xs font-semibold ${
            isOnline
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-400'
              : 'bg-rose-500/15 border-rose-500/50 text-rose-700 dark:text-rose-300 ring-2 ring-rose-500/30'
          }`}
        >
          <div className="flex items-center space-x-2">
            {isOnline ? (
              <div className="relative flex items-center justify-center">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
                <span className="absolute w-4 h-4 rounded-full bg-emerald-500/30 animate-ping"></span>
              </div>
            ) : (
              <div className="relative flex items-center justify-center">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500"></span>
                <span className="absolute w-4 h-4 rounded-full bg-rose-500/40 animate-ping"></span>
              </div>
            )}
            <div className="text-left">
              <div className="font-bold flex items-center space-x-1.5">
                {isOnline ? (
                  <>
                    <Wifi className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                    <span>Cloud Online</span>
                  </>
                ) : (
                  <>
                    <WifiOff className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
                    <span>Offline (Store & Forward)</span>
                  </>
                )}
              </div>
              <p className="text-[10px] text-slate-500 dark:text-slate-400 font-normal">
                {isOnline ? `Edge latency: ${latencyMs}ms` : `${offlineQueueCount} transactions in local vault`}
              </p>
            </div>
          </div>
          <ChevronDown className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
        </button>

        {isOpen && renderDropdown()}
      </div>
    );
  }

  // Standard Navbar variant (desktop & tablet)
  return (
    <div className="relative inline-flex items-center" ref={dropdownRef}>
      <button
        id="navbar-connection-status-btn"
        onClick={() => setIsOpen(!isOpen)}
        aria-label={isOnline ? 'Connection Status: Online' : 'Connection Status: Offline Mode Active'}
        className={`group relative flex items-center space-x-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-all duration-200 cursor-pointer shadow-xs ${
          isOnline
            ? 'bg-slate-50 dark:bg-[#0E1B34] border-slate-200 dark:border-blue-900/50 text-slate-700 dark:text-slate-200 hover:border-emerald-500/50 dark:hover:border-emerald-500/50'
            : 'bg-rose-50 dark:bg-rose-950/40 border-rose-400 dark:border-rose-500/60 text-rose-700 dark:text-rose-200 hover:bg-rose-100 dark:hover:bg-rose-900/50 ring-2 ring-rose-500/30 animate-pulse'
        }`}
      >
        {/* Pulsing Dot Indicator */}
        <span className="relative flex h-2 w-2">
          {isOnline ? (
            <>
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </>
          ) : (
            <>
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-500 opacity-90"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-600"></span>
            </>
          )}
        </span>

        {/* Icon & Label */}
        {isOnline ? (
          <>
            <Wifi className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 group-hover:scale-110 transition-transform" />
            <span className="hidden xl:inline text-[11px] font-medium text-slate-600 dark:text-slate-300">
              Online
            </span>
            <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-bold hidden 2xl:inline">
              {latencyMs}ms
            </span>
          </>
        ) : (
          <>
            <WifiOff className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
            <span className="inline text-[11px] font-bold text-rose-700 dark:text-rose-300">
              Offline Mode
            </span>
            {offlineQueueCount > 0 && (
              <span className="bg-rose-600 text-white text-[9px] font-black px-1.5 py-0.2 rounded-full">
                {offlineQueueCount}
              </span>
            )}
          </>
        )}

        <ChevronDown
          className={`w-3 h-3 text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-200 transition-transform duration-200 ${
            isOpen ? 'rotate-180' : ''
          }`}
        />
      </button>

      {isOpen && renderDropdown()}
    </div>
  );

  function renderDropdown() {
    return (
      <div
        className="absolute right-0 top-full mt-2 w-80 sm:w-96 bg-white dark:bg-[#0B1528] rounded-2xl shadow-2xl border border-slate-200 dark:border-blue-900/60 p-4 z-50 animate-in fade-in zoom-in-95 duration-150 text-slate-800 dark:text-slate-100"
        style={{ minWidth: '320px' }}
      >
        {/* Header Header Status Card */}
        <div
          className={`p-3.5 rounded-xl border mb-3 flex items-start justify-between ${
            isOnline
              ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800/40 text-emerald-900 dark:text-emerald-200'
              : 'bg-rose-50 dark:bg-rose-950/40 border-rose-300 dark:border-rose-800/50 text-rose-950 dark:text-rose-100'
          }`}
        >
          <div className="flex items-start space-x-2.5">
            <div
              className={`p-2 rounded-lg ${
                isOnline ? 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-400' : 'bg-rose-500/20 text-rose-600 dark:text-rose-400'
              }`}
            >
              {isOnline ? <Wifi className="w-5 h-5" /> : <WifiOff className="w-5 h-5" />}
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h4 className="text-sm font-bold">
                  {isOnline ? 'Network Connected' : 'Operating in Offline Mode'}
                </h4>
                <span
                  className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${
                    isOnline
                      ? 'bg-emerald-200 dark:bg-emerald-800/60 text-emerald-800 dark:text-emerald-200'
                      : 'bg-rose-200 dark:bg-rose-800/80 text-rose-900 dark:text-rose-100'
                  }`}
                >
                  {isOnline ? 'Live Cloud' : 'Store & Forward'}
                </span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5 leading-relaxed">
                {isOnline
                  ? 'All card terminals, gateway switches, and POS transactions are operating in real-time sync with regional payment clouds.'
                  : 'Reliable internet connection is unavailable or simulated. The app continues to accept card taps, offline PINs, and POS receipts in encrypted local storage.'}
              </p>
            </div>
          </div>
        </div>

        {/* Network Metrics Grid */}
        <div className="grid grid-cols-2 gap-2 text-xs mb-3">
          <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-[#070D1E] border border-slate-200 dark:border-blue-900/40">
            <div className="flex items-center text-slate-500 dark:text-slate-400 text-[11px] mb-1">
              <Radio className="w-3 h-3 mr-1 text-[#0F4C81] dark:text-blue-400" />
              <span>Link Latency</span>
            </div>
            <div className="font-bold text-slate-800 dark:text-slate-100 text-sm flex items-center space-x-1">
              {isOnline ? (
                <>
                  <span className="text-emerald-600 dark:text-emerald-400">{latencyMs} ms</span>
                  <span className="text-[10px] text-slate-400 font-normal">({connectionQuality})</span>
                </>
              ) : (
                <span className="text-rose-500 font-bold">Disconnected</span>
              )}
            </div>
          </div>

          <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-[#070D1E] border border-slate-200 dark:border-blue-900/40">
            <div className="flex items-center text-slate-500 dark:text-slate-400 text-[11px] mb-1">
              <Database className="w-3 h-3 mr-1 text-[#84CC16]" />
              <span>Offline Vault Queue</span>
            </div>
            <div className="font-bold text-slate-800 dark:text-slate-100 text-sm flex items-center space-x-1">
              <span className={offlineQueueCount > 0 ? 'text-amber-500 font-bold' : 'text-slate-600 dark:text-slate-300'}>
                {offlineQueueCount} txs
              </span>
              <span className="text-[10px] text-slate-400 font-normal">
                {offlineQueueCount > 0 ? 'awaiting sync' : 'all synced'}
              </span>
            </div>
          </div>
        </div>

        {/* Regional Gateway & Edge Info */}
        <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-[#070D1E] border border-slate-200 dark:border-blue-900/40 mb-3 text-xs space-y-1.5">
          <div className="flex items-center justify-between text-slate-600 dark:text-slate-300">
            <span className="flex items-center">
              <Server className="w-3.5 h-3.5 mr-1.5 text-blue-500" />
              Regional Edge Node:
            </span>
            <span className="font-medium text-slate-800 dark:text-slate-200 text-[11px]">
              {regionGatewayNode}
            </span>
          </div>

          <div className="flex items-center justify-between text-slate-600 dark:text-slate-300">
            <span className="flex items-center">
              <Clock className="w-3.5 h-3.5 mr-1.5 text-amber-500" />
              Last Cloud Sync:
            </span>
            <span className="font-medium text-slate-800 dark:text-slate-200 text-[11px]">
              {lastSyncTime ? lastSyncTime.toLocaleTimeString() : 'Just now'}
            </span>
          </div>

          <div className="flex items-center justify-between text-slate-600 dark:text-slate-300">
            <span className="flex items-center">
              <ShieldCheck className="w-3.5 h-3.5 mr-1.5 text-emerald-500" />
              Offline Security:
            </span>
            <span className="font-medium text-emerald-600 dark:text-emerald-400 text-[11px]">
              EMV Fallback & AES-256 GCM
            </span>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="flex items-center space-x-2 pt-2 border-t border-slate-200 dark:border-blue-900/40">
          {/* Manual Sync Button */}
          <button
            onClick={handleSyncClick}
            disabled={!isOnline || isSyncing}
            className={`flex-1 flex items-center justify-center space-x-1.5 py-2 px-3 rounded-xl text-xs font-bold transition-all ${
              isOnline
                ? 'bg-[#0F4C81] hover:bg-[#0c3c66] text-white shadow-xs'
                : 'bg-slate-200 dark:bg-slate-800 text-slate-400 cursor-not-allowed'
            }`}
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
            <span>{isSyncing ? 'Syncing...' : 'Sync Vault Now'}</span>
          </button>

          {/* Toggle Simulated Offline Switch for Testing */}
          <button
            id="simulate-offline-mode-toggle-btn"
            onClick={toggleSimulatedOffline}
            className={`flex items-center space-x-1.5 py-2 px-3 rounded-xl text-xs font-semibold border transition-all ${
              isSimulatedOffline
                ? 'bg-rose-500/10 border-rose-500/30 text-rose-600 dark:text-rose-400 hover:bg-rose-500/20'
                : 'bg-slate-100 dark:bg-[#112244] border-slate-200 dark:border-blue-900/50 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-[#162c58]'
            }`}
            title="Toggle simulated offline mode to inspect offline UX even with active Wi-Fi"
          >
            <span className={`w-2 h-2 rounded-full ${isSimulatedOffline ? 'bg-rose-500' : 'bg-slate-400'}`}></span>
            <span>{isSimulatedOffline ? 'Exit Sim' : 'Simulate Offline'}</span>
          </button>
        </div>

        <div className="mt-2 text-[10px] text-slate-400 dark:text-slate-500 text-center">
          Native browser connection: {realOnline ? 'Online' : 'Offline'}
          {isSimulatedOffline && ' • (Simulation Active)'}
        </div>
      </div>
    );
  }
};

/**
 * Floating Global Offline Banner
 * Automatically displays a subtle yet clear banner at the top of the viewport when offline
 */
export const OfflineModeBanner: React.FC = () => {
  const { isOnline, offlineQueueCount, toggleSimulatedOffline, isSimulatedOffline } = useNetwork();

  if (isOnline) return null;

  return (
    <div
      id="global-offline-banner"
      className="bg-gradient-to-r from-amber-600 via-rose-600 to-amber-700 text-white text-xs px-4 py-1.5 shadow-md flex items-center justify-between z-40 transition-all animate-in slide-in-from-top duration-300"
    >
      <div className="flex items-center space-x-2.5 max-w-7xl mx-auto w-full justify-between">
        <div className="flex items-center space-x-2">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-white"></span>
          </span>
          <WifiOff className="w-3.5 h-3.5 text-amber-200" />
          <span className="font-bold tracking-wide">
            OFFLINE MODE ACTIVE
          </span>
          <span className="hidden md:inline text-amber-100">
            — Operating via local store-and-forward engine. Terminal transactions and changes will sync automatically once internet connectivity returns.
          </span>
          {offlineQueueCount > 0 && (
            <span className="bg-white/20 px-2 py-0.5 rounded-full font-bold text-[10px]">
              {offlineQueueCount} queued
            </span>
          )}
        </div>

        <div className="flex items-center space-x-2">
          {isSimulatedOffline && (
            <button
              onClick={toggleSimulatedOffline}
              className="bg-white/20 hover:bg-white/30 text-white font-medium px-2 py-0.5 rounded text-[11px] transition-colors"
            >
              Resume Online
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
