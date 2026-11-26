import React from 'react';
import { Laptop, Smartphone, Tablet, ShieldCheck, Trash2, MapPin, Clock } from 'lucide-react';
import { useToast } from '../../context/ToastContext';

export interface TrustedDevice {
  id: string;
  name: string;
  browserOrApp: string;
  location: string;
  trustedUntil: string;
  type: 'desktop' | 'mobile' | 'tablet';
  isCurrentDevice?: boolean;
}

interface TrustedDevicesCardProps {
  devices: TrustedDevice[];
  onRevokeDevice: (deviceId: string) => void;
}

export const TrustedDevicesCard: React.FC<TrustedDevicesCardProps> = ({
  devices,
  onRevokeDevice,
}) => {
  const toast = useToast();

  const handleRevoke = (device: TrustedDevice) => {
    onRevokeDevice(device.id);
    toast.warning(
      'Trusted Device Revoked',
      `${device.name} (${device.location}) will require full 2FA verification on its next sign-in.`
    );
  };

  return (
    <div
      id="trusted-devices-section"
      className="p-3.5 sm:p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#071626]/70 space-y-3 sm:space-y-4"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-lg bg-[#0F4C81]/15 text-[#0F4C81] dark:text-[#9AE61C] flex items-center justify-center shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-[#072644] dark:text-white">
              Manage Trusted Devices ({devices.length})
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Authorized workstations and mobile terminals granted 30-day 2FA bypass tokens.
            </p>
          </div>
        </div>
      </div>

      {devices.length === 0 ? (
        <div className="p-4 sm:p-5 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 text-center text-xs text-slate-500 dark:text-slate-400">
          No trusted devices active. Every sign-in will prompt for multi-factor authentication.
        </div>
      ) : (
        <div className="divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
          {devices.map((device) => (
            <div
              key={device.id}
              id={`trusted-device-${device.id}`}
              className="p-3 sm:p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3 text-xs bg-slate-50/40 dark:bg-[#0B1E33]/70"
            >
              <div className="flex items-start gap-2.5 sm:gap-3">
                <div className="w-8 h-8 rounded-lg bg-[#0F4C81]/10 text-[#0F4C81] dark:text-[#9AE61C] flex items-center justify-center shrink-0 mt-0.5">
                  {device.type === 'mobile' ? (
                    <Smartphone className="w-4 h-4" />
                  ) : device.type === 'tablet' ? (
                    <Tablet className="w-4 h-4" />
                  ) : (
                    <Laptop className="w-4 h-4" />
                  )}
                </div>
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-bold text-[#072644] dark:text-white">{device.name}</span>
                    {device.isCurrentDevice && (
                      <span className="text-[10px] font-extrabold text-[#65A30D] dark:text-[#84CC16]">
                        · Current Terminal
                      </span>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-500 dark:text-slate-400">
                    <span>{device.browserOrApp}</span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3 h-3" />
                      {device.location}
                    </span>
                    <span className="inline-flex items-center gap-1 tabular-nums">
                      <Clock className="w-3 h-3" />
                      Expires {device.trustedUntil}
                    </span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                id={`btn-revoke-trusted-${device.id}`}
                onClick={() => handleRevoke(device)}
                className="px-3 py-1.5 rounded-lg border border-rose-200 dark:border-rose-900/60 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-rose-600 dark:text-rose-400 text-[11px] font-bold flex items-center gap-1.5 transition-colors cursor-pointer self-start sm:self-center shrink-0"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Revoke Access</span>
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
