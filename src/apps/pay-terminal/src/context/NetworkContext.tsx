import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

export interface NetworkStatus {
  isOnline: boolean;
  realOnline: boolean;
  isSimulatedOffline: boolean;
  toggleSimulatedOffline: () => void;
  setSimulatedOffline: (val: boolean) => void;
  connectionQuality: 'fast' | 'moderate' | 'slow' | 'offline';
  effectiveType: string;
  latencyMs: number;
  lastSyncTime: Date | null;
  offlineQueueCount: number;
  incrementOfflineQueue: (count?: number) => void;
  clearOfflineQueue: () => void;
  triggerManualSync: () => Promise<boolean>;
  isSyncing: boolean;
  regionGatewayNode: string;
}

const NetworkContext = createContext<NetworkStatus | undefined>(undefined);

export const NetworkProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [realOnline, setRealOnline] = useState<boolean>(() => {
    return typeof navigator !== 'undefined' ? navigator.onLine : true;
  });

  const [isSimulatedOffline, setIsSimulatedOffline] = useState<boolean>(() => {
    if (typeof localStorage !== 'undefined') {
      return localStorage.getItem('msmebooks_simulated_offline') === 'true';
    }
    return false;
  });

  const [offlineQueueCount, setOfflineQueueCount] = useState<number>(() => {
    if (typeof localStorage !== 'undefined') {
      const saved = localStorage.getItem('msmebooks_offline_queue_count');
      return saved ? parseInt(saved, 10) : 0;
    }
    return 0;
  });

  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [lastSyncTime, setLastSyncTime] = useState<Date | null>(() => new Date());
  const [latencyMs, setLatencyMs] = useState<number>(42);
  const [regionGatewayNode] = useState<string>('West Africa Edge (Lagos-LOS-1 / Nairobi-NBO-2)');

  // Determine effective online status
  const isOnline = realOnline && !isSimulatedOffline;

  // Listen to browser network changes
  useEffect(() => {
    const handleOnline = () => {
      setRealOnline(true);
    };

    const handleOffline = () => {
      setRealOnline(false);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Update latency periodically when online
  useEffect(() => {
    if (!isOnline) {
      setLatencyMs(0);
      return;
    }

    const interval = setInterval(() => {
      // Simulate realistic African regional mobile/broadband ping variance (35ms - 75ms)
      const jitter = Math.floor(38 + Math.random() * 32);
      setLatencyMs(jitter);
    }, 15000);

    return () => clearInterval(interval);
  }, [isOnline]);

  const toggleSimulatedOffline = useCallback(() => {
    setIsSimulatedOffline((prev) => {
      const next = !prev;
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem('msmebooks_simulated_offline', String(next));
      }
      return next;
    });
  }, []);

  const setSimulatedOffline = useCallback((val: boolean) => {
    setIsSimulatedOffline(val);
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem('msmebooks_simulated_offline', String(val));
    }
  }, []);

  const incrementOfflineQueue = useCallback((count = 1) => {
    setOfflineQueueCount((prev) => {
      const next = prev + count;
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem('msmebooks_offline_queue_count', String(next));
      }
      return next;
    });
  }, []);

  const clearOfflineQueue = useCallback(() => {
    setOfflineQueueCount(0);
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem('msmebooks_offline_queue_count', '0');
    }
  }, []);

  const triggerManualSync = useCallback(async (): Promise<boolean> => {
    if (!isOnline) return false;
    setIsSyncing(true);
    // Simulate real cloud sync handshake
    await new Promise((resolve) => setTimeout(resolve, 1400));
    setOfflineQueueCount(0);
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem('msmebooks_offline_queue_count', '0');
    }
    setLastSyncTime(new Date());
    setIsSyncing(false);
    return true;
  }, [isOnline]);

  // Connection quality evaluation
  let connectionQuality: 'fast' | 'moderate' | 'slow' | 'offline' = 'fast';
  if (!isOnline) {
    connectionQuality = 'offline';
  } else if (latencyMs > 120) {
    connectionQuality = 'slow';
  } else if (latencyMs > 60) {
    connectionQuality = 'moderate';
  } else {
    connectionQuality = 'fast';
  }

  const effectiveType = isOnline ? '4G / Fiber Ultra' : 'None (Disconnected)';

  return (
    <NetworkContext.Provider
      value={{
        isOnline,
        realOnline,
        isSimulatedOffline,
        toggleSimulatedOffline,
        setSimulatedOffline,
        connectionQuality,
        effectiveType,
        latencyMs,
        lastSyncTime,
        offlineQueueCount,
        incrementOfflineQueue,
        clearOfflineQueue,
        triggerManualSync,
        isSyncing,
        regionGatewayNode,
      }}
    >
      {children}
    </NetworkContext.Provider>
  );
};

export const useNetwork = (): NetworkStatus => {
  const context = useContext(NetworkContext);
  if (!context) {
    throw new Error('useNetwork must be used within a NetworkProvider');
  }
  return context;
};
