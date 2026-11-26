import React, { useState } from 'react';
import {
  Clock,
  ShieldAlert,
  Globe,
  Snowflake,
  Plus,
  Trash2,
  CheckCircle2,
  MailCheck,
  AlertTriangle,
  Play,
} from 'lucide-react';
import { useToast } from '../../context/ToastContext';

const TIMEOUT_STEPS = [5, 15, 30, 60, 120] as const;
const COOLDOWN_OPTIONS = [
  { minutes: 5, label: '5 min' },
  { minutes: 15, label: '15 min' },
  { minutes: 30, label: '30 min' },
  { minutes: 60, label: '1 hour' },
  { minutes: 1440, label: '24 hours' },
];

interface AccessPoliciesCardProps {
  sessionTimeoutMinutes: number;
  onSessionTimeoutChange: (minutes: number) => void;
  onTriggerIdleDemo?: () => void;
  maxFailedAttempts: number;
  onMaxFailedAttemptsChange: (attempts: number) => void;
  cooldownMinutes: number;
  onCooldownMinutesChange: (mins: number) => void;
  ipWhitelistEnabled: boolean;
  onToggleIpWhitelist: (enabled: boolean) => void;
  whitelistedIps: string[];
  onAddWhitelistedIp: (ip: string) => void;
  onRemoveWhitelistedIp: (ip: string) => void;
  isAccountFrozen: boolean;
  onToggleAccountFreeze: (frozen: boolean) => void;
  userEmail: string;
}

export const AccessPoliciesCard: React.FC<AccessPoliciesCardProps> = ({
  sessionTimeoutMinutes,
  onSessionTimeoutChange,
  onTriggerIdleDemo,
  maxFailedAttempts,
  onMaxFailedAttemptsChange,
  cooldownMinutes,
  onCooldownMinutesChange,
  ipWhitelistEnabled,
  onToggleIpWhitelist,
  whitelistedIps,
  onAddWhitelistedIp,
  onRemoveWhitelistedIp,
  isAccountFrozen,
  onToggleAccountFreeze,
  userEmail,
}) => {
  const toast = useToast();
  const [ipInput, setIpInput] = useState('');
  const [freezeConfirmOpen, setFreezeConfirmOpen] = useState(false);
  const [unlockCodeInput, setUnlockCodeInput] = useState('');
  const [verificationSent, setVerificationSent] = useState(false);

  const sliderIndex = Math.max(
    0,
    TIMEOUT_STEPS.findIndex((m) => m === sessionTimeoutMinutes)
  );

  const formatTimeoutLabel = (mins: number) => {
    if (mins < 60) return `${mins} minutes`;
    return mins === 60 ? '1 hour' : '2 hours';
  };

  const handleAddIp = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = ipInput.trim();
    const ipv4OrCidr = /^(\d{1,3}\.){3}\d{1,3}(\/\d{1,2})?$/;
    if (!ipv4OrCidr.test(trimmed)) {
      toast.error(
        'Invalid IPv4 / CIDR',
        'Enter a valid IPv4 address or CIDR subnet (e.g. 102.89.41.114 or 197.210.0.0/16).'
      );
      return;
    }
    if (whitelistedIps.includes(trimmed)) {
      toast.info('Already Whitelisted', `${trimmed} is already in your branch allow-list.`);
      return;
    }
    onAddWhitelistedIp(trimmed);
    setIpInput('');
  };

  const handleConfirmFreeze = () => {
    setFreezeConfirmOpen(false);
    onToggleAccountFreeze(true);
    setVerificationSent(false);
    setUnlockCodeInput('');
  };

  const handleVerifyUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (unlockCodeInput.trim().toUpperCase() !== 'UNLOCK-MSME' && unlockCodeInput.trim() !== '482910') {
      toast.error(
        'Invalid Verification Code',
        'Enter code 482910 (sent to your email) or click "Simulate Email Link Unlock".'
      );
      return;
    }
    onToggleAccountFreeze(false);
    setVerificationSent(false);
    setUnlockCodeInput('');
  };

  return (
    <div id="access-policies-section" className="space-y-3 sm:space-y-4">
      {/* 1. Global Session Timeout & Idle Tracking */}
      <div
        id="session-timeout-section"
        className="p-3.5 sm:p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#071626]/70 space-y-3 sm:space-y-4"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-[#0F4C81]/15 text-[#0F4C81] dark:text-[#9AE61C] flex items-center justify-center shrink-0">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-sm font-bold text-[#072644] dark:text-white">
                  Global Session Inactivity Timeout
                </h3>
                <span className="text-xs font-extrabold text-[#0F4C81] dark:text-[#84CC16] tabular-nums">
                  · {formatTimeoutLabel(sessionTimeoutMinutes)}
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Automatically displays a 60-second countdown modal before signing out idle terminals.
              </p>
            </div>
          </div>

          {onTriggerIdleDemo && (
            <button
              type="button"
              id="btn-test-idle-warning"
              onClick={onTriggerIdleDemo}
              className="px-3 py-1.5 rounded-lg bg-[#0F4C81]/10 hover:bg-[#0F4C81]/20 text-[#0F4C81] dark:bg-[#9AE61C]/15 dark:text-[#9AE61C] text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer self-start sm:self-center shrink-0"
            >
              <Play className="w-3.5 h-3.5" />
              <span>Test Idle Modal</span>
            </button>
          )}
        </div>

        <div className="space-y-2 pt-1">
          <input
            type="range"
            id="slider-session-timeout"
            min={0}
            max={TIMEOUT_STEPS.length - 1}
            step={1}
            value={sliderIndex}
            onChange={(e) => {
              const nextMins = TIMEOUT_STEPS[Number(e.target.value)] || 15;
              onSessionTimeoutChange(nextMins);
            }}
            aria-label="Global Session Timeout Duration"
            className="w-full accent-[#0F4C81] dark:accent-[#84CC16] cursor-pointer"
          />
          <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500 dark:text-slate-400 tabular-nums">
            {TIMEOUT_STEPS.map((mins) => (
              <button
                key={mins}
                type="button"
                onClick={() => onSessionTimeoutChange(mins)}
                className={`px-2 py-0.5 rounded transition-colors cursor-pointer ${
                  sessionTimeoutMinutes === mins
                    ? 'bg-[#0F4C81] text-white font-bold'
                    : 'hover:text-[#072644] dark:hover:text-white'
                }`}
              >
                {mins < 60 ? `${mins}m` : `${mins / 60}h`}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 2. Max Failed Login Attempts & Visual Cooldown Picker */}
      <div
        id="brute-force-policy-section"
        className="p-3.5 sm:p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-[#071626]/50 space-y-3 sm:space-y-4"
      >
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-lg bg-amber-100 dark:bg-amber-950/50 text-amber-700 dark:text-amber-400 flex items-center justify-center shrink-0">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-[#072644] dark:text-white">
              Failed Login Threshold &amp; Lockout Cooldown
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Protect branch accounts against brute-force attacks with automatic lockout cooldowns.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
          {/* Attempts Threshold */}
          <div className="p-3 sm:p-3.5 rounded-xl bg-white dark:bg-[#0B1E33] border border-slate-200 dark:border-slate-800 space-y-2 sm:space-y-2.5">
            <span className="text-xs font-bold text-[#072644] dark:text-white block">
              Max Failed Attempts Before Lockout
            </span>
            <div className="grid grid-cols-3 gap-2 text-xs">
              {[3, 5, 10].map((count) => (
                <button
                  key={count}
                  type="button"
                  id={`btn-max-attempts-${count}`}
                  onClick={() => onMaxFailedAttemptsChange(count)}
                  className={`py-2 px-3 rounded-lg border font-bold tabular-nums transition-all cursor-pointer ${
                    maxFailedAttempts === count
                      ? 'border-[#84CC16] bg-[#84CC16]/15 text-[#072644] dark:text-white'
                      : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-slate-300'
                  }`}
                >
                  {count} tries
                </button>
              ))}
            </div>
          </div>

          {/* Visual Cooldown Picker */}
          <div className="p-3 sm:p-3.5 rounded-xl bg-white dark:bg-[#0B1E33] border border-slate-200 dark:border-slate-800 space-y-2 sm:space-y-2.5">
            <span className="text-xs font-bold text-[#072644] dark:text-white block">
              Automatic Lockout Cooldown Duration
            </span>
            <div className="flex flex-wrap gap-1.5 text-xs">
              {COOLDOWN_OPTIONS.map((opt) => (
                <button
                  key={opt.minutes}
                  type="button"
                  id={`btn-cooldown-${opt.minutes}`}
                  onClick={() => onCooldownMinutesChange(opt.minutes)}
                  className={`px-2.5 py-1.5 rounded-lg border font-bold tabular-nums transition-all cursor-pointer ${
                    cooldownMinutes === opt.minutes
                      ? 'border-[#0F4C81] bg-[#0F4C81] text-white'
                      : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-slate-300'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* 3. IP Whitelisting */}
      <div
        id="ip-whitelisting-section"
        className="p-3.5 sm:p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#071626]/70 space-y-3 sm:space-y-4"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start sm:items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-[#0F4C81]/15 text-[#0F4C81] dark:text-[#9AE61C] flex items-center justify-center shrink-0">
              <Globe className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-sm font-bold text-[#072644] dark:text-white">
                  IP Address Whitelisting
                </h3>
                <span
                  className={`text-[11px] font-bold ${
                    ipWhitelistEnabled
                      ? 'text-[#65A30D] dark:text-[#84CC16]'
                      : 'text-slate-400'
                  }`}
                >
                  · {ipWhitelistEnabled ? `${whitelistedIps.length} Allowed IPs` : 'Allow-List Inactive'}
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Restrict back-office &amp; ledger approvals strictly to trusted office or VPN IP subnets.
              </p>
            </div>
          </div>

          <label className="relative inline-flex items-center cursor-pointer shrink-0">
            <input
              type="checkbox"
              id="toggle-ip-whitelisting"
              aria-label="Enable IP Address Whitelisting"
              checked={ipWhitelistEnabled}
              onChange={(e) => onToggleIpWhitelist(e.target.checked)}
              className="sr-only peer"
            />
            <div className="w-11 h-6 bg-slate-200 dark:bg-slate-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#0F4C81]" />
          </label>
        </div>

        <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800">
          <div className="flex flex-wrap gap-2">
            {whitelistedIps.map((ip) => (
              <div
                key={ip}
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-[#0B1E33] border border-slate-200 dark:border-slate-700 text-xs font-mono text-[#072644] dark:text-slate-200 tabular-nums"
              >
                <span>{ip}</span>
                <button
                  type="button"
                  onClick={() => onRemoveWhitelistedIp(ip)}
                  aria-label={`Remove IP ${ip}`}
                  className="text-rose-500 hover:text-rose-700 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>

          <form onSubmit={handleAddIp} className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              id="input-whitelist-ip"
              value={ipInput}
              onChange={(e) => setIpInput(e.target.value)}
              placeholder="Enter IPv4 or CIDR (e.g. 197.210.65.18)"
              className="flex-1 px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1E33] text-xs font-mono text-[#072644] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0F4C81]"
            />
            <button
              type="button"
              onClick={() => {
                if (!whitelistedIps.includes('102.89.41.114')) {
                  onAddWhitelistedIp('102.89.41.114');
                }
              }}
              className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200 cursor-pointer shrink-0"
            >
              Add Current IP (102.89.41.114)
            </button>
            <button
              type="submit"
              id="btn-add-whitelist-ip"
              className="px-4 py-2 rounded-xl bg-[#0F4C81] hover:bg-[#072644] text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
            >
              <Plus className="w-3.5 h-3.5 text-[#84CC16]" />
              <span>Allow IP</span>
            </button>
          </form>
        </div>
      </div>

      {/* 4. Temporary Account Freeze */}
      <div
        id="account-freeze-section"
        className={`p-3.5 sm:p-5 rounded-2xl border space-y-2.5 sm:space-y-3 transition-colors ${
          isAccountFrozen
            ? 'border-rose-300 dark:border-rose-800 bg-rose-50/80 dark:bg-rose-950/30'
            : 'border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-[#071626]/50'
        }`}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start sm:items-center gap-2.5">
            <div
              className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                isAccountFrozen
                  ? 'bg-rose-600 text-white'
                  : 'bg-sky-100 dark:bg-sky-950/50 text-sky-700 dark:text-sky-400'
              }`}
            >
              <Snowflake className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-sm font-bold text-[#072644] dark:text-white">
                  Temporary Account Freeze
                </h3>
                {isAccountFrozen && (
                  <span className="text-[11px] font-extrabold text-rose-600 dark:text-rose-400 uppercase tracking-wider">
                    · Account Frozen
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                Immediately halt all new logins, POS token refreshes, and payouts. Requires email re-verification to unlock.
              </p>
            </div>
          </div>

          {!isAccountFrozen && (
            <button
              type="button"
              id="btn-initiate-account-freeze"
              onClick={() => setFreezeConfirmOpen(true)}
              className="px-3.5 py-2 rounded-xl border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 hover:bg-rose-100 text-rose-700 dark:text-rose-300 text-xs font-bold cursor-pointer shrink-0"
            >
              Freeze Account
            </button>
          )}
        </div>

        {freezeConfirmOpen && !isAccountFrozen && (
          <div className="p-3.5 rounded-xl bg-white dark:bg-[#0B1E33] border border-rose-200 dark:border-rose-800/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div className="flex items-start gap-2 text-rose-800 dark:text-rose-200">
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <span>
                Confirm freezing access for <strong>{userEmail}</strong>? All active non-admin tokens will pause until email re-verification completes.
              </span>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                id="btn-confirm-account-freeze"
                onClick={handleConfirmFreeze}
                className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-bold cursor-pointer"
              >
                Confirm Freeze
              </button>
              <button
                type="button"
                onClick={() => setFreezeConfirmOpen(false)}
                className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-bold cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {isAccountFrozen && (
          <div className="p-3 sm:p-4 rounded-xl bg-white dark:bg-[#0B1E33] border border-rose-200 dark:border-rose-800/70 space-y-2.5 sm:space-y-3 text-xs">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="font-bold text-rose-700 dark:text-rose-300">
                Account Locked — Email Re-Verification Required to Unlock
              </span>
              <button
                type="button"
                id="btn-send-unlock-email"
                onClick={() => {
                  setVerificationSent(true);
                  toast.info(
                    'Unlock Code Sent',
                    `Verification code 482910 dispatched to ${userEmail}.`
                  );
                }}
                className="px-3 py-1 rounded-lg bg-[#0F4C81] text-white font-bold flex items-center gap-1 cursor-pointer"
              >
                <MailCheck className="w-3.5 h-3.5 text-[#84CC16]" />
                <span>{verificationSent ? 'Resend Email Code' : 'Send Re-Verification Email'}</span>
              </button>
            </div>

            <form onSubmit={handleVerifyUnlock} className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                id="input-unlock-verification-code"
                value={unlockCodeInput}
                onChange={(e) => setUnlockCodeInput(e.target.value)}
                placeholder="Enter email code (482910)"
                className="flex-1 px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#071626] text-xs font-mono text-[#072644] dark:text-white"
              />
              <button
                type="submit"
                id="btn-unlock-with-code"
                className="px-4 py-2 rounded-xl bg-[#84CC16] hover:bg-[#65A30D] text-[#072644] font-bold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Verify &amp; Unlock</span>
              </button>
              <button
                type="button"
                id="btn-simulate-email-unlock"
                onClick={() => onToggleAccountFreeze(false)}
                className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 font-bold text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                Simulate Email Link Unlock
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};
