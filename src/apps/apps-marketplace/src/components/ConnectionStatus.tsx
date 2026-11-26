import React, { useState, useEffect, useRef } from 'react';
import { Wifi, WifiOff, RefreshCw, AlertTriangle, CheckCircle2, ChevronDown, Info } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

interface ConnectionStatusProps {
  className?: string;
  isCompactMobile?: boolean;
}

export const ConnectionStatus: React.FC<ConnectionStatusProps> = ({
  className = '',
  isCompactMobile = false,
}) => {
  const { t } = useLanguage();
  const [isOnline, setIsOnline] = useState<boolean>(() => {
    return typeof navigator !== 'undefined' ? navigator.onLine : true;
  });
  const [isSimulatedOffline, setIsSimulatedOffline] = useState<boolean>(false);
  const [lastChecked, setLastChecked] = useState<Date>(new Date());
  const [popoverOpen, setPopoverOpen] = useState<boolean>(false);
  const [isChecking, setIsChecking] = useState<boolean>(false);
  const popoverRef = useRef<HTMLDivElement>(null);

  // Computed status: if either real browser is offline or user is testing offline mode
  const effectiveOnline = isOnline && !isSimulatedOffline;

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      setLastChecked(new Date());
    };
    const handleOffline = () => {
      setIsOnline(false);
      setLastChecked(new Date());
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Close popover when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        setPopoverOpen(false);
      }
    };
    if (popoverOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [popoverOpen]);

  const handleManualCheck = () => {
    setIsChecking(true);
    setTimeout(() => {
      setIsChecking(false);
      setIsOnline(navigator.onLine);
      setLastChecked(new Date());
    }, 600);
  };

  const toggleSimulation = () => {
    setIsSimulatedOffline((prev) => !prev);
    setLastChecked(new Date());
  };

  return (
    <div ref={popoverRef} className={`relative inline-block ${className}`}>
      {/* Trigger Button */}
      <button
        type="button"
        onClick={() => setPopoverOpen((prev) => !prev)}
        className={`flex items-center gap-1.5 px-2 sm:px-2.5 py-1.5 rounded-lg border text-xs font-semibold transition-all duration-200 select-none ${
          effectiveOnline
            ? 'bg-emerald-50/70 hover:bg-emerald-100/70 text-emerald-800 dark:bg-emerald-950/40 dark:hover:bg-emerald-900/50 dark:text-emerald-300 border-emerald-200/80 dark:border-emerald-800/60'
            : 'bg-amber-100 hover:bg-amber-200/90 text-amber-900 dark:bg-amber-950/70 dark:hover:bg-amber-900/80 dark:text-amber-200 border-amber-300 dark:border-amber-700/80 shadow-xs animate-pulse ring-1 ring-amber-400/50'
        }`}
        title={
          effectiveOnline
            ? t('conn.onlineTitle')
            : t('conn.offlineTitle')
        }
        aria-label="Network connection status"
        aria-expanded={popoverOpen}
      >
        {/* Visual Pulse Indicator Dot / Icon */}
        <div className="relative flex items-center justify-center shrink-0">
          {effectiveOnline ? (
            <>
              <span className="w-2 h-2 rounded-full bg-emerald-500 ring-2 ring-emerald-300/60 dark:ring-emerald-700/60" />
              <Wifi className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 hidden sm:inline ml-0.5" />
            </>
          ) : (
            <>
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500" />
              </span>
              <WifiOff className="w-3.5 h-3.5 text-amber-700 dark:text-amber-300 ml-0.5" />
            </>
          )}
        </div>

        {/* Text Label */}
        <span className="text-[11px] font-bold tracking-tight">
          {effectiveOnline ? (
            <span className={isCompactMobile ? 'hidden sm:inline' : 'inline'}>
              {t('conn.online')}
            </span>
          ) : (
            <span className="font-extrabold text-amber-800 dark:text-amber-300 uppercase tracking-wider text-[10px]">
              {t('conn.offlineMode')}
            </span>
          )}
        </span>

        <ChevronDown
          className={`w-3 h-3 text-slate-400 dark:text-slate-400 transition-transform duration-150 ${
            popoverOpen ? 'rotate-180' : ''
          }`}
        />
      </button>

      {/* Connection Info Popover */}
      {popoverOpen && (
        <div className="absolute right-0 top-full mt-2 w-72 sm:w-80 bg-white dark:bg-[#0E1A34] rounded-xl shadow-2xl border border-slate-200 dark:border-slate-700/80 p-3 z-50 text-xs text-slate-700 dark:text-slate-200 animate-in fade-in slide-in-from-top-2 duration-150">
          <div className="flex items-start gap-2.5 pb-2.5 border-b border-slate-100 dark:border-slate-800">
            {effectiveOnline ? (
              <div className="w-7 h-7 rounded-lg bg-emerald-100 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300 flex items-center justify-center shrink-0">
                <Wifi className="w-4 h-4" />
              </div>
            ) : (
              <div className="w-7 h-7 rounded-lg bg-amber-100 dark:bg-amber-950/70 text-amber-700 dark:text-amber-300 flex items-center justify-center shrink-0">
                <WifiOff className="w-4 h-4" />
              </div>
            )}
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between">
                <p className="font-bold text-slate-900 dark:text-white leading-tight">
                  {effectiveOnline ? t('conn.connectedTitle') : t('conn.offlineActiveTitle')}
                </p>
                <span
                  className={`text-[9px] font-mono px-1.5 py-0.5 rounded font-bold uppercase ${
                    effectiveOnline
                      ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300'
                      : 'bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300'
                  }`}
                >
                  {effectiveOnline ? t('conn.statusLive') : t('conn.statusOffline')}
                </span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-normal">
                {effectiveOnline
                  ? t('conn.connectedDesc')
                  : t('conn.offlineDesc')}
              </p>
            </div>
          </div>

          {/* Regional Offline Resilience Feature Highlights */}
          <div className="py-2.5 space-y-1.5 bg-slate-50/80 dark:bg-[#070D1D]/60 -mx-3 px-3 my-2 border-y border-slate-100 dark:border-slate-800 text-[11px]">
            <p className="font-bold text-slate-900 dark:text-slate-200 text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {t('conn.resilienceTitle')}
            </p>
            <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-[#84CC16] shrink-0" />
              <span>{t('conn.resilience1')}</span>
            </div>
            <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-[#84CC16] shrink-0" />
              <span>{t('conn.resilience2')}</span>
            </div>
            <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-[#84CC16] shrink-0" />
              <span>{t('conn.resilience3')}</span>
            </div>
          </div>

          {/* Interactive controls: ping check and simulation test for users */}
          <div className="pt-1 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={handleManualCheck}
              disabled={isChecking}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 dark:text-slate-200 hover:text-slate-900 dark:hover:text-white bg-white dark:bg-[#132345] hover:bg-slate-100 dark:hover:bg-[#182a52] rounded-lg border border-slate-200 dark:border-slate-700 transition-colors"
            >
              <RefreshCw className={`w-3 h-3 ${isChecking ? 'animate-spin text-[#0A58CA]' : ''}`} />
              <span>{isChecking ? t('conn.checking') : t('conn.refresh')}</span>
            </button>

            {/* Offline Simulation toggle for demonstration & testing */}
            <button
              type="button"
              onClick={toggleSimulation}
              className={`inline-flex items-center gap-1 px-2 py-1 text-[10px] font-mono rounded-lg border transition-colors ${
                isSimulatedOffline
                  ? 'bg-amber-100 text-amber-900 border-amber-300 dark:bg-amber-950 dark:text-amber-200 dark:border-amber-800'
                  : 'bg-slate-100 text-slate-600 border-slate-200 dark:bg-[#132345] dark:text-slate-300 dark:border-slate-700 hover:bg-slate-200'
              }`}
              title="Test offline behavior manually"
            >
              <span>{isSimulatedOffline ? t('conn.disableSim') : t('conn.testOffline')}</span>
            </button>
          </div>

          <div className="mt-2 text-[10px] text-slate-400 dark:text-slate-500 text-center flex items-center justify-center gap-1">
            <Info className="w-3 h-3" />
            <span>
              {t('conn.lastChecked')}: {lastChecked.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
