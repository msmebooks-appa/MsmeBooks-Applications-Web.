import React, { useState } from 'react';
import { Key, Usb, Plus, Trash2, CheckCircle2, RefreshCw, Shield } from 'lucide-react';
import { useToast } from '../../context/ToastContext';

export interface HardwareSecurityKey {
  id: string;
  label: string;
  protocol: 'FIDO2 / WebAuthn' | 'U2F';
  credentialId: string;
  addedAt: string;
}

interface SecurityKeyCardProps {
  keys: HardwareSecurityKey[];
  onRegisterKey: (key: HardwareSecurityKey) => void;
  onRemoveKey: (id: string) => void;
}

export const SecurityKeyCard: React.FC<SecurityKeyCardProps> = ({
  keys,
  onRegisterKey,
  onRemoveKey,
}) => {
  const toast = useToast();
  const [keyNickname, setKeyNickname] = useState('');
  const [isPrompting, setIsPrompting] = useState(false);

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    const label = keyNickname.trim() || `YubiKey 5C NFC #${keys.length + 1}`;
    setIsPrompting(true);

    setTimeout(() => {
      const randomHex = Math.random().toString(16).substring(2, 10).toUpperCase();
      const newKey: HardwareSecurityKey = {
        id: `fido_${Date.now()}`,
        label,
        protocol: 'FIDO2 / WebAuthn',
        credentialId: `CRED-${randomHex}-U2F`,
        addedAt: 'Just now',
      };
      onRegisterKey(newKey);
      setIsPrompting(false);
      setKeyNickname('');
      toast.success(
        'Security Key Registered',
        `Hardware key "${label}" (${newKey.credentialId}) bound via WebAuthn.`
      );
    }, 900);
  };

  return (
    <div
      id="security-keys-section"
      className="p-3.5 sm:p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-[#071626]/50 space-y-3 sm:space-y-4"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3">
        <div className="flex items-start sm:items-center gap-2.5 sm:gap-3">
          <div className="w-9 h-9 rounded-lg bg-[#0F4C81]/15 text-[#0F4C81] dark:text-[#9AE61C] flex items-center justify-center shrink-0">
            <Usb className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-sm font-bold text-[#072644] dark:text-white">
                Hardware Security Keys (FIDO2 / U2F)
              </h3>
              <span className="text-[11px] font-bold text-[#65A30D] dark:text-[#84CC16] tabular-nums">
                · {keys.length} {keys.length === 1 ? 'Key' : 'Keys'} Enrolled
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Phishing-resistant USB-C or NFC physical keys (YubiKey, Titan, Feitian) for owner &amp; treasury approvals.
            </p>
          </div>
        </div>
      </div>

      {/* Prompt Banner during simulated hardware tap */}
      {isPrompting && (
        <div className="p-3.5 rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800/70 flex items-center justify-between gap-3 text-xs animate-in fade-in">
          <div className="flex items-center gap-2.5">
            <RefreshCw className="w-4 h-4 text-[#0F4C81] dark:text-[#84CC16] animate-spin shrink-0" />
            <div>
              <p className="font-bold text-[#072644] dark:text-white">
                Waiting for WebAuthn Security Key Touch...
              </p>
              <p className="text-[11px] text-slate-600 dark:text-slate-300">
                Insert your USB security key or tap NFC badge to complete attestation.
              </p>
            </div>
          </div>
          <span className="font-mono text-[10px] font-bold text-[#0F4C81] dark:text-sky-300">
            FIDO2 ATTESTATION
          </span>
        </div>
      )}

      {/* Registered Keys List */}
      {keys.length > 0 ? (
        <div className="space-y-2">
          {keys.map((item) => (
            <div
              key={item.id}
              className="p-2.5 sm:p-3 rounded-xl bg-white dark:bg-[#0B1E33] border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2.5 sm:gap-3 text-xs"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-lg bg-[#84CC16]/15 text-[#65A30D] dark:text-[#84CC16] flex items-center justify-center shrink-0">
                  <Key className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="font-bold text-[#072644] dark:text-white flex items-center gap-1.5 flex-wrap">
                    <span>{item.label}</span>
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#65A30D] dark:text-[#84CC16]" />
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono truncate">
                    {item.protocol} · {item.credentialId} · Added {item.addedAt}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  onRemoveKey(item.id);
                  toast.info('Security Key Removed', `"${item.label}" deregistered.`);
                }}
                aria-label={`Remove ${item.label}`}
                className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer shrink-0"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      ) : (
        <div className="p-3.5 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 text-center text-xs text-slate-500 dark:text-slate-400">
          <Shield className="w-5 h-5 mx-auto mb-1 opacity-50" />
          No physical FIDO2 security keys registered yet.
        </div>
      )}

      {/* Register Form */}
      <form onSubmit={handleRegister} className="flex flex-col sm:flex-row gap-2">
        <input
          type="text"
          id="input-security-key-label"
          value={keyNickname}
          onChange={(e) => setKeyNickname(e.target.value)}
          placeholder="Key Nickname (e.g. YubiKey 5C Treasury Key)"
          className="flex-1 px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1E33] text-xs text-[#072644] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0F4C81]"
        />
        <button
          type="submit"
          id="btn-register-security-key"
          disabled={isPrompting}
          className="px-4 py-2 rounded-xl bg-[#0F4C81] hover:bg-[#072644] text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-60 shrink-0"
        >
          <Plus className="w-4 h-4 text-[#84CC16]" />
          <span>{isPrompting ? 'Attesting Hardware...' : 'Register Security Key'}</span>
        </button>
      </form>
    </div>
  );
};
