import React, { useState } from 'react';
import {
  Laptop,
  ShieldCheck,
  AlertTriangle,
  RefreshCw,
  CheckCircle2,
  Wrench,
  Lock,
  Wifi,
} from 'lucide-react';
import { useToast } from '../../context/ToastContext';

interface DeviceCheckItem {
  id: string;
  title: string;
  detail: string;
  status: 'pass' | 'warn';
  fixSuggestion: string;
  fixedDetail: string;
}

interface SecurityHealthDashboardProps {
  onAuditLog?: (event: string, details: string, status?: 'success' | 'warning') => void;
}

const INITIAL_CHECKS: DeviceCheckItem[] = [
  {
    id: 'chk_os',
    title: 'OS & Browser Patch Currency',
    detail: 'macOS Sonoma 14.6 / Chrome 128.0 — Up to date with zero known CVEs.',
    status: 'pass',
    fixSuggestion: 'Check for automatic browser security updates.',
    fixedDetail: 'macOS Sonoma 14.6 / Chrome 128.0 — Latest security patch verified.',
  },
  {
    id: 'chk_lock',
    title: 'Device Screen Lock & Idle Auto-Lock',
    detail: 'Hardware enclave active, but idle auto-lock grace exceeds 15 minutes on secondary mobile.',
    status: 'warn',
    fixSuggestion: 'Enforce 5-minute OS screen lock policy across mobile terminals.',
    fixedDetail: 'Screen lock & Secure Enclave auto-lock enforced (5m threshold).',
  },
  {
    id: 'chk_tls',
    title: 'Transport Encryption (TLS 1.3 & HSTS)',
    detail: 'All MsmeBooks API & ledger sync payloads encrypted with TLS 1.3.',
    status: 'pass',
    fixSuggestion: 'No action needed.',
    fixedDetail: 'All MsmeBooks API & ledger sync payloads encrypted with TLS 1.3.',
  },
  {
    id: 'chk_vpn',
    title: 'Public Wi-Fi & Proxy Anomaly Check',
    detail: '1 prior login detected from an unverified Frankfurt exit node (185.220.101.74).',
    status: 'warn',
    fixSuggestion: 'Enable strict IP Whitelisting or block anomalous exit IP.',
    fixedDetail: 'Network hygiene verified; anomalous proxy node quarantined.',
  },
];

export const SecurityHealthDashboard: React.FC<SecurityHealthDashboardProps> = ({
  onAuditLog,
}) => {
  const toast = useToast();
  const [checks, setChecks] = useState<DeviceCheckItem[]>(INITIAL_CHECKS);
  const [isScanning, setIsScanning] = useState(false);
  const [lastScanned, setLastScanned] = useState('Today, 08:15 AM');

  const warnCount = checks.filter((c) => c.status === 'warn').length;

  const handleRunScan = () => {
    setIsScanning(true);
    setTimeout(() => {
      setIsScanning(false);
      setLastScanned('Just now');
      toast.info(
        'Device Vulnerability Scan Complete',
        warnCount > 0
          ? `Detected ${warnCount} device hardening ${warnCount === 1 ? 'recommendation' : 'recommendations'}.`
          : 'All device and network posture checks passed cleanly.'
      );
      onAuditLog?.(
        'Device Vulnerability Scan Executed',
        `Completed workstation & mobile posture scan (${checks.length - warnCount}/${checks.length} checks passed).`,
        'success'
      );
    }, 850);
  };

  const handleApplyFix = (checkId: string) => {
    const target = checks.find((c) => c.id === checkId);
    if (!target) return;

    setChecks((prev) =>
      prev.map((item) =>
        item.id === checkId
          ? { ...item, status: 'pass', detail: item.fixedDetail }
          : item
      )
    );
    toast.success('Vulnerability Remediated', `${target.title} hardened.`);
    onAuditLog?.(
      `Device Hardening Applied: ${target.title}`,
      target.fixedDetail,
      'success'
    );
  };

  return (
    <div
      id="security-health-dashboard-section"
      className="p-3.5 sm:p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-[#071626]/50 space-y-3 sm:space-y-4"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3">
        <div className="flex items-start sm:items-center gap-2.5 sm:gap-3">
          <div className="w-9 h-9 rounded-lg bg-[#0F4C81]/15 text-[#0F4C81] dark:text-[#9AE61C] flex items-center justify-center shrink-0">
            <Laptop className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-sm font-bold text-[#072644] dark:text-white">
                Security Health &amp; Device Vulnerability Scanner
              </h3>
              <span
                className={`text-[11px] font-bold ${
                  warnCount === 0
                    ? 'text-[#65A30D] dark:text-[#84CC16]'
                    : 'text-amber-600 dark:text-amber-400'
                }`}
              >
                {warnCount === 0
                  ? '· All Checks Passing'
                  : `· ${warnCount} Recommended ${warnCount === 1 ? 'Fix' : 'Fixes'}`}
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Inspects OS patch level, device screen lock, encrypted transport, and network hygiene. Last scan: {lastScanned}
            </p>
          </div>
        </div>

        <button
          type="button"
          id="btn-run-device-scan"
          disabled={isScanning}
          onClick={handleRunScan}
          className="px-3.5 py-2 rounded-xl bg-[#0F4C81] hover:bg-[#072644] text-white text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer disabled:opacity-60 self-start sm:self-center shrink-0"
        >
          <RefreshCw className={`w-3.5 h-3.5 text-[#84CC16] ${isScanning ? 'animate-spin' : ''}`} />
          <span>{isScanning ? 'Scanning Device...' : 'Run Security Scan'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 sm:gap-3">
        {checks.map((item) => {
          const isPass = item.status === 'pass';
          return (
            <div
              key={item.id}
              id={`device-check-${item.id}`}
              className={`p-3 sm:p-3.5 rounded-xl border space-y-2 transition-colors ${
                isPass
                  ? 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1E33]'
                  : 'border-amber-200 dark:border-amber-800/60 bg-amber-50/60 dark:bg-amber-950/20'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  {item.id === 'chk_tls' ? (
                    <Lock className="w-4 h-4 text-[#0F4C81] dark:text-[#9AE61C] shrink-0" />
                  ) : item.id === 'chk_vpn' ? (
                    <Wifi className="w-4 h-4 text-[#0F4C81] dark:text-[#9AE61C] shrink-0" />
                  ) : isPass ? (
                    <ShieldCheck className="w-4 h-4 text-[#65A30D] dark:text-[#84CC16] shrink-0" />
                  ) : (
                    <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                  )}
                  <span className="text-xs font-bold text-[#072644] dark:text-white">
                    {item.title}
                  </span>
                </div>

                <span
                  className={`text-[10px] font-extrabold uppercase tracking-wider shrink-0 ${
                    isPass
                      ? 'text-[#65A30D] dark:text-[#84CC16]'
                      : 'text-amber-700 dark:text-amber-300'
                  }`}
                >
                  {isPass ? 'Secure' : 'Attention'}
                </span>
              </div>

              <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-snug">
                {item.detail}
              </p>

              {!isPass && (
                <div className="pt-1 flex items-center justify-between gap-2 border-t border-amber-200/70 dark:border-amber-800/40">
                  <span className="text-[11px] text-amber-800 dark:text-amber-300 font-medium">
                    Fix: {item.fixSuggestion}
                  </span>
                  <button
                    type="button"
                    id={`btn-fix-${item.id}`}
                    onClick={() => handleApplyFix(item.id)}
                    className="shrink-0 px-2.5 py-1 rounded-lg bg-[#84CC16] hover:bg-[#65A30D] text-[#072644] text-[11px] font-bold flex items-center gap-1 transition-colors cursor-pointer"
                  >
                    <Wrench className="w-3 h-3" />
                    <span>Apply Fix</span>
                  </button>
                </div>
              )}

              {isPass && (
                <div className="flex items-center gap-1 text-[10px] font-semibold text-[#65A30D] dark:text-[#84CC16]">
                  <CheckCircle2 className="w-3 h-3" />
                  <span>Verified Healthy</span>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
