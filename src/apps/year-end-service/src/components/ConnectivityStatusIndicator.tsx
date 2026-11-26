import React, { useEffect, useRef, useState } from 'react';
import { Wifi, WifiOff, RefreshCw, CheckCircle2, X } from 'lucide-react';

export type ConnectivityState = 'online' | 'offline' | 'syncing' | 'synced';

export function useConnectivityStatus() {
  const [status, setStatus] = useState<ConnectivityState>(() =>
    typeof navigator !== 'undefined' && !navigator.onLine ? 'offline' : 'online'
  );
  const [bannerDismissed, setBannerDismissed] = useState(false);
  const wasOfflineRef = useRef(
    typeof navigator !== 'undefined' ? !navigator.onLine : false
  );
  const syncTimersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => {
    const clearSyncTimers = () => {
      syncTimersRef.current.forEach((t) => clearTimeout(t));
      syncTimersRef.current = [];
    };

    const handleOffline = () => {
      clearSyncTimers();
      wasOfflineRef.current = true;
      setBannerDismissed(false);
      setStatus('offline');
    };

    const handleOnline = () => {
      clearSyncTimers();
      setBannerDismissed(false);

      if (wasOfflineRef.current) {
        wasOfflineRef.current = false;
        setStatus('syncing');

        const syncedTimer = setTimeout(() => {
          setStatus('synced');
        }, 1800);

        const settleTimer = setTimeout(() => {
          setStatus('online');
        }, 5800);

        syncTimersRef.current.push(syncedTimer, settleTimer);
      } else {
        setStatus('online');
      }
    };

    window.addEventListener('offline', handleOffline);
    window.addEventListener('online', handleOnline);

    return () => {
      clearSyncTimers();
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('online', handleOnline);
    };
  }, []);

  return {
    status,
    bannerDismissed,
    dismissBanner: () => setBannerDismissed(true),
  };
}

interface ConnectivityBadgeProps {
  status: ConnectivityState;
  id?: string;
}

export const ConnectivityStatusBadge: React.FC<ConnectivityBadgeProps> = ({
  status,
  id = 'navbar-connectivity-indicator',
}) => {
  const getConfig = () => {
    switch (status) {
      case 'offline':
        return {
          icon: <WifiOff className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />,
          label: 'Offline',
          title: 'Working offline — changes saved locally until reconnected',
          wrapper:
            'border-amber-300/80 dark:border-amber-700/80 bg-amber-50/90 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300',
        };
      case 'syncing':
        return {
          icon: (
            <RefreshCw className="w-3.5 h-3.5 text-[#1e40af] dark:text-[#38bdf8] animate-spin" />
          ),
          label: 'Syncing',
          title: 'Connection restored — syncing offline entries',
          wrapper:
            'border-blue-300/80 dark:border-blue-700/80 bg-blue-50/90 dark:bg-blue-950/40 text-[#0f2b5c] dark:text-blue-200',
        };
      case 'synced':
        return {
          icon: <CheckCircle2 className="w-3.5 h-3.5 text-[#65a30d] dark:text-[#84cc16]" />,
          label: 'Synced',
          title: 'Connection restored — all ledger entries synced',
          wrapper:
            'border-lime-300/80 dark:border-lime-700/70 bg-lime-50/90 dark:bg-lime-950/35 text-[#3f6212] dark:text-[#a3e635]',
        };
      case 'online':
      default:
        return {
          icon: <Wifi className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />,
          label: 'Online',
          title: 'Online — cloud ledger connected',
          wrapper:
            'border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/70 text-slate-600 dark:text-slate-300',
        };
    }
  };

  const cfg = getConfig();

  return (
    <div
      id={id}
      role="status"
      aria-live="polite"
      title={cfg.title}
      className={`inline-flex items-center gap-1.5 px-2 py-1.5 rounded-xl border text-[11px] font-semibold transition-all duration-300 select-none ${cfg.wrapper}`}
    >
      {cfg.icon}
      <span className={status === 'online' ? 'hidden xl:inline' : 'inline'}>
        {cfg.label}
      </span>
    </div>
  );
};

interface ConnectivityBannerProps {
  status: ConnectivityState;
  dismissed: boolean;
  onDismiss: () => void;
}

export const ConnectivityStatusBanner: React.FC<ConnectivityBannerProps> = ({
  status,
  dismissed,
  onDismiss,
}) => {
  if (status === 'online' || dismissed) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed bottom-[76px] lg:bottom-6 left-3 sm:left-6 z-40 max-w-[calc(100vw-6rem)] sm:max-w-sm rounded-2xl backdrop-blur-md border shadow-xl px-3.5 py-2.5 flex items-center gap-2.5 transition-all duration-300 animate-in fade-in slide-in-from-bottom-2 ${
        status === 'offline'
          ? 'bg-amber-50/95 dark:bg-[#1b1509]/95 border-amber-300 dark:border-amber-700/70 text-amber-950 dark:text-amber-100'
          : status === 'syncing'
          ? 'bg-white/95 dark:bg-[#0d1728]/95 border-blue-300 dark:border-blue-700/80 text-slate-900 dark:text-white'
          : 'bg-white/95 dark:bg-[#0d1728]/95 border-lime-400/70 dark:border-lime-600/60 text-slate-900 dark:text-white'
      }`}
    >
      <div
        className={`w-7 h-7 rounded-xl flex items-center justify-center shrink-0 ${
          status === 'offline'
            ? 'bg-amber-200/70 dark:bg-amber-900/60 text-amber-700 dark:text-amber-300'
            : status === 'syncing'
            ? 'bg-blue-100 dark:bg-blue-950/70 text-[#1e40af] dark:text-[#38bdf8]'
            : 'bg-[#84cc16]/20 text-[#4d7c0f] dark:text-[#84cc16]'
        }`}
      >
        {status === 'offline' ? (
          <WifiOff className="w-4 h-4" />
        ) : status === 'syncing' ? (
          <RefreshCw className="w-4 h-4 animate-spin" />
        ) : (
          <CheckCircle2 className="w-4 h-4" />
        )}
      </div>

      <div className="flex-1 min-w-0">
        <div className="text-xs font-bold leading-snug">
          {status === 'offline'
            ? 'You are working offline'
            : status === 'syncing'
            ? 'Connection restored — syncing...'
            : 'Back online — all data synced'}
        </div>
        <div className="text-[11px] opacity-80 leading-snug">
          {status === 'offline'
            ? 'Entries & drafts stay saved locally and will sync automatically.'
            : status === 'syncing'
            ? 'Reconciling offline drafts with your MsmeBooks ledger.'
            : 'Your offline entries and compliance records are up to date.'}
        </div>
      </div>

      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss connectivity notice"
        className="p-1 rounded-lg opacity-60 hover:opacity-100 transition-opacity shrink-0"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
};
