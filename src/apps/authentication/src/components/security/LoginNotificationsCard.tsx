import React from 'react';
import { Bell, Mail, Smartphone, ShieldAlert } from 'lucide-react';
import { useToast } from '../../context/ToastContext';

export interface LoginNotificationPreferences {
  emailNewDevice: boolean;
  inAppNewDevice: boolean;
  emailSuspicious: boolean;
  inAppSuspicious: boolean;
  emailPasswordChanges: boolean;
  inAppPasswordChanges: boolean;
}

interface LoginNotificationsCardProps {
  prefs: LoginNotificationPreferences;
  onChange: (next: LoginNotificationPreferences) => void;
  onAuditLog?: (event: string, details: string, status?: 'success' | 'warning') => void;
}

export const LoginNotificationsCard: React.FC<LoginNotificationsCardProps> = ({
  prefs,
  onChange,
  onAuditLog,
}) => {
  const toast = useToast();

  const toggleField = (
    key: keyof LoginNotificationPreferences,
    label: string
  ) => {
    const next = { ...prefs, [key]: !prefs[key] };
    onChange(next);
    toast.info(
      'Notification Preference Updated',
      `${label} ${next[key] ? 'enabled' : 'disabled'}.`
    );
    onAuditLog?.(
      'Login Notification Setting Changed',
      `${label} switched ${next[key] ? 'ON' : 'OFF'}.`,
      'success'
    );
  };

  const rows: {
    title: string;
    subtitle: string;
    emailKey: keyof LoginNotificationPreferences;
    inAppKey: keyof LoginNotificationPreferences;
  }[] = [
    {
      title: 'New Device or Browser Sign-Ins',
      subtitle: 'Alert immediately when an unrecognized device accesses your account.',
      emailKey: 'emailNewDevice',
      inAppKey: 'inAppNewDevice',
    },
    {
      title: 'Suspicious Geographic & VPN Logins',
      subtitle: 'Notify when impossible travel or proxy exit nodes trigger security holds.',
      emailKey: 'emailSuspicious',
      inAppKey: 'inAppSuspicious',
    },
    {
      title: 'Password & Security Policy Changes',
      subtitle: 'Receive confirmations for password rotations, 2FA updates, or key enrollment.',
      emailKey: 'emailPasswordChanges',
      inAppKey: 'inAppPasswordChanges',
    },
  ];

  return (
    <div
      id="login-notifications-section"
      className="p-3.5 sm:p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-[#071626]/50 space-y-3 sm:space-y-4"
    >
      <div className="flex items-center gap-2.5 sm:gap-3">
        <div className="w-9 h-9 rounded-lg bg-[#0F4C81]/15 text-[#0F4C81] dark:text-[#9AE61C] flex items-center justify-center shrink-0">
          <Bell className="w-5 h-5" />
        </div>
        <div>
          <h3 className="text-sm font-bold text-[#072644] dark:text-white">
            Login &amp; Security Alert Notifications
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Configure email and in-app notifications for new logins, suspicious activity, and credential changes.
          </p>
        </div>
      </div>

      <div className="divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-[#0B1E33] overflow-hidden">
        {rows.map((row) => (
          <div
            key={row.title}
            className="p-3 sm:p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3 text-xs"
          >
            <div className="space-y-0.5">
              <div className="font-bold text-[#072644] dark:text-white flex items-center gap-1.5">
                <ShieldAlert className="w-3.5 h-3.5 text-[#0F4C81] dark:text-[#84CC16]" />
                <span>{row.title}</span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">{row.subtitle}</p>
            </div>

            <div className="flex items-center gap-4 shrink-0">
              <label className="inline-flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={prefs[row.emailKey]}
                  onChange={() => toggleField(row.emailKey, `${row.title} (Email)`)}
                  className="w-4 h-4 rounded text-[#0F4C81] border-slate-300 focus:ring-[#0F4C81] cursor-pointer"
                />
                <span className="inline-flex items-center gap-1 font-semibold text-slate-700 dark:text-slate-200">
                  <Mail className="w-3.5 h-3.5 text-slate-400" />
                  Email
                </span>
              </label>

              <label className="inline-flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={prefs[row.inAppKey]}
                  onChange={() => toggleField(row.inAppKey, `${row.title} (In-App)`)}
                  className="w-4 h-4 rounded text-[#0F4C81] border-slate-300 focus:ring-[#0F4C81] cursor-pointer"
                />
                <span className="inline-flex items-center gap-1 font-semibold text-slate-700 dark:text-slate-200">
                  <Smartphone className="w-3.5 h-3.5 text-slate-400" />
                  In-App
                </span>
              </label>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
