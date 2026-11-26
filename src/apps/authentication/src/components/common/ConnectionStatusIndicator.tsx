import React, { useState, useEffect } from 'react';
import { Wifi, WifiOff, CloudOff, RefreshCw } from 'lucide-react';
import { useToast } from '../../context/ToastContext';

interface ConnectionStatusIndicatorProps {
  className?: string;
}

export const ConnectionStatusIndicator: React.FC<ConnectionStatusIndicatorProps> = ({
  className = '',
}) => {
  const toast = useToast();
  const [browserOnline, setBrowserOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [simulatedOffline, setSimulatedOffline] = useState(false);

  useEffect(() => {
    const handleOnline = () => setBrowserOnline(true);
    const handleOffline = () => setBrowserOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const isOnline = browserOnline && !simulatedOffline;

  const handleToggleSimulation = () => {
    if (!browserOnline) {
      toast.warning(
        'Network Unavailable',
        'Your device is currently offline. Transactions are securely queued locally.'
      );
      return;
    }

    const nextSimulated = !simulatedOffline;
    setSimulatedOffline(nextSimulated);

    if (nextSimulated) {
      toast.warning(
        'Offline Mode Active',
        'Connection dropped simulation active. POS sales and invoices will queue locally with HMAC signatures until reconnected.'
      );
    } else {
      toast.success(
        'Connection Restored',
        'Back online — queued local branch records reconciled cleanly.'
      );
    }
  };

  return (
    <button
      type="button"
      id="connection-status-indicator"
      onClick={handleToggleSimulation}
      aria-label={
        isOnline
          ? 'Connection Status: Online. Click to test Offline Mode.'
          : 'Connection Status: Offline Mode. Click to reconnect.'
      }
      title={
        isOnline
          ? 'Connected to MsmeBooks Cloud (Click to simulate Offline Mode)'
          : 'Operating in Offline Mode — local queue active (Click to reconnect)'
      }
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-all cursor-pointer shrink-0 ${
        isOnline
          ? 'bg-emerald-500/15 text-emerald-300 border-emerald-400/30 hover:bg-emerald-500/25'
          : 'bg-amber-500/20 text-amber-200 border-amber-400/50 hover:bg-amber-500/30 animate-pulse'
      } ${className}`}
    >
      {isOnline ? (
        <>
          <span className="w-2 h-2 rounded-full bg-[#84CC16] shadow-[0_0_6px_#84CC16]" />
          <Wifi className="w-3.5 h-3.5 text-[#84CC16]" />
          <span className="hidden lg:inline">Online</span>
        </>
      ) : (
        <>
          <WifiOff className="w-3.5 h-3.5 text-amber-300" />
          <span>Offline Mode</span>
          <CloudOff className="w-3 h-3 hidden sm:inline opacity-80" />
        </>
      )}
    </button>
  );
};
