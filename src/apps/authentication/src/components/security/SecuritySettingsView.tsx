import React, { useState } from 'react';
import {
  Shield,
  Smartphone,
  Laptop,
  Key,
  Lock,
  Mail,
  Phone,
  RotateCw,
  CheckCircle2,
  AlertTriangle,
  ArrowLeft,
  Trash2,
  Eye,
  EyeOff,
  Clock,
  Check,
  ShieldCheck,
  KeyRound,
  AlertCircle,
  Info,
  Calendar,
  Grid3x3,
  Sparkles,
  Sliders,
  ChevronRight,
  LayoutGrid,
  Globe,
  Activity,
  Bell,
  Building2,
} from 'lucide-react';
import { PrimaryButton, SecondaryButton } from '../common/Buttons';
import { MsmeBooksLogo } from '../common/MsmeBooksLogo';
import { AutoDarkModeCard } from '../common/AutoDarkModeCard';
import {
  MOCK_ACTIVE_SESSIONS,
  MOCK_SECURITY_LOGS,
  MOCK_RECENT_LOGIN_LOCATIONS,
} from '../../data/mockData';
import {
  TwoFactorMethod,
  UserRole,
  GeoLoginLocation,
  SecurityEvent,
  SecurityEventCategory,
  BiometricPreferences,
} from '../../types';
import { useToast } from '../../context/ToastContext';
import { PasswordExpiryWarningBanner } from './PasswordExpiryWarningBanner';
import { ChangePasswordModal } from './ChangePasswordModal';
import { PatternLockModal } from './PatternLockModal';
import { PatternLock } from './PatternLock';
import { BiometricSettingsCard } from './BiometricSettingsCard';
import { SessionLocationMiniMap } from './SessionLocationMiniMap';
import {
  SecurityActivityLog,
  ActivityLogNotificationPrefs,
  DEFAULT_ACTIVITY_LOG_NOTIFICATIONS,
} from './SecurityActivityLog';
import {
  SecurityHardeningScoreCard,
  SecurityHardeningItem,
} from './SecurityHardeningScoreCard';
import { SecurityHealthDashboard } from './SecurityHealthDashboard';
import { RecoveryContactsCard, TrustedContact } from './RecoveryContactsCard';
import {
  LoginNotificationsCard,
  LoginNotificationPreferences,
} from './LoginNotificationsCard';
import { TrustedDevicesCard, TrustedDevice } from './TrustedDevicesCard';
import { SecurityKeyCard, HardwareSecurityKey } from './SecurityKeyCard';
import { AccessPoliciesCard } from './AccessPoliciesCard';
import { BranchSecurityAdminCard } from './BranchSecurityAdminCard';

interface SecuritySettingsViewProps {
  onBackToDashboard: () => void;
  userEmail?: string;
  userPhone?: string;
  role?: UserRole;
  userName?: string;
  companyName?: string;
  onNavigateToResetPassword?: () => void;
  sessionTimeoutMinutes?: number;
  onSessionTimeoutChange?: (minutes: number) => void;
  onTriggerIdleDemo?: () => void;
}

export const SecuritySettingsView: React.FC<SecuritySettingsViewProps> = ({
  onBackToDashboard,
  userEmail = 'john.adeyemi@abcsupermarket.ng',
  userPhone = '+234 803 123 4567',
  role = 'business_owner',
  userName = 'John',
  companyName = 'ABC Supermarket Ltd',
  onNavigateToResetPassword,
  sessionTimeoutMinutes: externalTimeoutMinutes,
  onSessionTimeoutChange,
  onTriggerIdleDemo,
}) => {
  const toast = useToast();
  const [sessions, setSessions] = useState(MOCK_ACTIVE_SESSIONS);
  const [loginLocations, setLoginLocations] = useState<GeoLoginLocation[]>(
    MOCK_RECENT_LOGIN_LOCATIONS
  );
  const [blockedIps, setBlockedIps] = useState<string[]>([]);
  const [securityLogs, setSecurityLogs] = useState<SecurityEvent[]>(MOCK_SECURITY_LOGS);
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(true);
  const [preferred2FAMethod, setPreferred2FAMethod] = useState<TwoFactorMethod>('sms');
  const [showBackupCodes, setShowBackupCodes] = useState(false);
  const [alertSuccess, setAlertSuccess] = useState('');

  type SecuritySectionId =
    | 'overview'
    | 'password'
    | 'authentication'
    | 'sessions'
    | 'recovery'
    | 'policies'
    | 'activity'
    | 'all';

  const [activeSection, setActiveSection] = useState<SecuritySectionId>('overview');
  const [mobileDetailOpen, setMobileDetailOpen] = useState(false);

  // Dynamic Security Hardening States
  const [biometricEnabled, setBiometricEnabled] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('msmebooks_biometric_preferences');
      if (saved) {
        return JSON.parse(saved).enabled ?? true;
      }
    } catch {
      // Fallback
    }
    return true;
  });
  const [recoveryEmail, setRecoveryEmail] = useState('finance-backup@abcsupermarket.ng');
  const [recoveryEmailVerified, setRecoveryEmailVerified] = useState(true);
  const [trustedContacts, setTrustedContacts] = useState<TrustedContact[]>([
    {
      id: 'tc_01',
      name: 'Kemi Adeyemi',
      contact: 'kemi.adeyemi@abcsupermarket.ng',
      relationship: 'Co-Founder / Director',
    },
  ]);
  const [loginNotifPrefs, setLoginNotifPrefs] = useState<LoginNotificationPreferences>({
    emailNewDevice: true,
    inAppNewDevice: true,
    emailSuspicious: true,
    inAppSuspicious: true,
    emailPasswordChanges: true,
    inAppPasswordChanges: true,
  });
  const [activityNotifPrefs, setActivityNotifPrefs] = useState<ActivityLogNotificationPrefs>(() => {
    try {
      const saved = localStorage.getItem('msmebooks_activity_log_alerts_v1');
      if (saved) {
        return { ...DEFAULT_ACTIVITY_LOG_NOTIFICATIONS, ...JSON.parse(saved) };
      }
    } catch {
      // Fallback to defaults
    }
    return DEFAULT_ACTIVITY_LOG_NOTIFICATIONS;
  });
  const [trustedDevices, setTrustedDevices] = useState<TrustedDevice[]>([
    {
      id: 'td_01',
      name: 'MacBook Pro 16" (macOS Sonoma)',
      browserOrApp: 'Chrome 128.0',
      location: 'Victoria Island, Lagos',
      trustedUntil: 'Nov 10, 2026',
      type: 'desktop',
      isCurrentDevice: true,
    },
    {
      id: 'td_02',
      name: 'iPhone 15 Pro Max',
      browserOrApp: 'MsmeBooks iOS App',
      location: 'Lekki Phase 1, Lagos',
      trustedUntil: 'Nov 08, 2026',
      type: 'mobile',
    },
    {
      id: 'td_03',
      name: 'iPad Pro 12.9" (Branch Audit)',
      browserOrApp: 'Safari 17.5',
      location: 'Westlands, Nairobi',
      trustedUntil: 'Oct 29, 2026',
      type: 'tablet',
    },
  ]);
  const [securityKeys, setSecurityKeys] = useState<HardwareSecurityKey[]>([]);
  const [localTimeoutMinutes, setLocalTimeoutMinutes] = useState(15);
  const activeTimeoutMinutes = externalTimeoutMinutes ?? localTimeoutMinutes;
  const [maxFailedAttempts, setMaxFailedAttempts] = useState(5);
  const [cooldownMinutes, setCooldownMinutes] = useState(30);
  const [ipWhitelistEnabled, setIpWhitelistEnabled] = useState(false);
  const [whitelistedIps, setWhitelistedIps] = useState<string[]>([
    '102.89.41.114',
    '197.210.65.18',
  ]);
  const [isAccountFrozen, setIsAccountFrozen] = useState(false);

  const appendSecurityLog = (
    event: string,
    category: SecurityEventCategory,
    status: SecurityEvent['status'],
    details?: string,
    ipAddress = '102.89.41.114'
  ) => {
    const newEntry: SecurityEvent = {
      id: `ev_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      event,
      category,
      location: 'Victoria Island, Lagos, Nigeria',
      device: 'MacBook Pro 16" • Chrome 128.0',
      ipAddress,
      timestamp: `Just now (${new Date().toLocaleTimeString('en-GB', {
        hour: '2-digit',
        minute: '2-digit',
      })})`,
      details,
      status,
    };
    setSecurityLogs((prev) => [newEntry, ...prev]);
  };

  // Password Expiry Policy State
  const [passwordExpiryEnabled, setPasswordExpiryEnabled] = useState(true);
  const [expiryIntervalDays, setExpiryIntervalDays] = useState<30 | 60 | 90>(90);
  const [daysUntilExpiry, setDaysUntilExpiry] = useState(5); // Default 5 days to demonstrate warning banner
  const [warningDismissed, setWarningDismissed] = useState(false);
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const [lastPasswordChanged, setLastPasswordChanged] = useState('18 Sep 2026 (75 days ago)');
  const [notifyDaysBefore, setNotifyDaysBefore] = useState(7);
  const [preventReuse, setPreventReuse] = useState(true);
  const [requireComplexity, setRequireComplexity] = useState(true);

  // Pattern Lock (Android-Style Gesture 2FA) State for Mobile-First Users
  const [patternLockEnabled, setPatternLockEnabled] = useState(true);
  const [savedPattern, setSavedPattern] = useState<number[] | null>([0, 1, 2, 4, 6]);
  const [isPatternModalOpen, setIsPatternModalOpen] = useState(false);
  const [patternModalTab, setPatternModalTab] = useState<'setup' | 'test'>('setup');
  const [showInlineGrid, setShowInlineGrid] = useState(true);
  const [inlineGridMode, setInlineGridMode] = useState<'record' | 'verify'>('verify');
  const [inlineTestStatus, setInlineTestStatus] = useState<string | null>(null);
  const [showPatternTrail, setShowPatternTrail] = useState(true);
  const [patternHapticEnabled, setPatternHapticEnabled] = useState(true);
  const [requirePatternOnMobile, setRequirePatternOnMobile] = useState(true);

  const handleSavePattern = (newPattern: number[]) => {
    setSavedPattern(newPattern);
    setPatternLockEnabled(true);
    setInlineGridMode('verify');
    setInlineTestStatus('saved');
    toast.success(
      'Pattern Lock Configured',
      `Android-style 3x3 gesture lock with ${newPattern.length} nodes saved for mobile 2FA verification.`
    );
  };

  const handleClearPattern = () => {
    setSavedPattern(null);
    if (preferred2FAMethod === 'pattern') {
      setPreferred2FAMethod('sms');
    }
    toast.info(
      'Pattern Lock Cleared',
      'Gesture pattern removed. Secondary verification reverted to SMS delivery.'
    );
  };

  // Check admin authorization
  const isAdmin = [
    'super_admin',
    'business_owner',
    'administrator',
    'finance_manager',
  ].includes(role);

  const backupCodes = [
    'MSME-4910-8201',
    'MSME-7729-1094',
    'MSME-3301-9982',
    'MSME-8472-1209',
    'MSME-5510-4493',
  ];

  const handleLogoutOtherDevices = () => {
    setSessions((prev) => prev.filter((s) => s.isCurrent));
    appendSecurityLog(
      'Terminated All Secondary Sessions',
      'security',
      'success',
      'Signed out all non-current terminals and mobile devices.'
    );
    toast.success(
      'Sessions Terminated',
      'All other active terminal and device sessions have been invalidated.'
    );
  };

  const handleTerminateSession = (sessionId: string) => {
    const target = sessions.find((s) => s.id === sessionId);
    setSessions((prev) => prev.filter((s) => s.id !== sessionId));
    appendSecurityLog(
      'Session Terminated',
      'security',
      'success',
      target
        ? `Terminated ${target.device} (${target.ipAddress}).`
        : `Terminated session ${sessionId}.`,
      target?.ipAddress
    );
    toast.success(
      'Session Terminated',
      target
        ? `${target.device} (${target.ipAddress}) has been signed out immediately.`
        : 'Selected device session has been signed out.'
    );
  };

  const handleBlockSuspiciousIp = (loc: GeoLoginLocation) => {
    setBlockedIps((prev) => (prev.includes(loc.ipAddress) ? prev : [...prev, loc.ipAddress]));
    appendSecurityLog(
      'Blocked Suspicious IP Address',
      'security',
      'warning',
      `Added ${loc.ipAddress} (${loc.city}, ${loc.country}) to branch firewall deny list.`,
      loc.ipAddress
    );
    toast.warning(
      'Suspicious IP Blocked',
      `IP ${loc.ipAddress} (${loc.city}, ${loc.country}) added to branch firewall deny list.`
    );
  };

  const handleTrustLocation = (loc: GeoLoginLocation) => {
    setLoginLocations((prev) =>
      prev.map((item) =>
        item.id === loc.id
          ? { ...item, status: 'trusted', riskReason: undefined }
          : item
      )
    );
    appendSecurityLog(
      'Verified Geographic Login Location',
      'security',
      'success',
      `Confirmed ${loc.city}, ${loc.country} (${loc.ipAddress}) as authorized.`,
      loc.ipAddress
    );
    toast.success(
      'Location Verified',
      `${loc.city}, ${loc.country} (${loc.ipAddress}) marked as an authorized login location.`
    );
  };

  const handleTogglePasswordExpiry = (enabled: boolean) => {
    if (!isAdmin) {
      toast.error(
        'Permission Restricted',
        'Only organization administrators can modify password expiration policies.'
      );
      return;
    }
    setPasswordExpiryEnabled(enabled);
    appendSecurityLog(
      enabled ? 'Password Expiry Policy Enabled' : 'Password Expiry Policy Disabled',
      'settings',
      'success',
      enabled
        ? `Enforced ${expiryIntervalDays}-day mandatory rotation policy.`
        : 'Automatic password expiration switched off.'
    );
    if (enabled) {
      toast.success(
        'Password Expiry Policy Enabled',
        `Mandatory password resets every ${expiryIntervalDays} days are now enforced for all ${companyName} team accounts.`
      );
    } else {
      toast.info(
        'Password Expiry Policy Disabled',
        'Automatic credential expiration turned off. Passwords will remain valid indefinitely until manually changed.'
      );
    }
  };

  const handleSelectInterval = (interval: 30 | 60 | 90) => {
    if (!isAdmin) {
      toast.error(
        'Permission Restricted',
        'Only organization administrators can modify password expiration intervals.'
      );
      return;
    }
    setExpiryIntervalDays(interval);
    appendSecurityLog(
      `Password Rotation Cycle Updated (${interval} Days)`,
      'settings',
      'success',
      `Set policy rotation interval to ${interval} days.`
    );
    toast.info(
      'Rotation Cycle Updated',
      `Policy set to ${interval} days. Click "Apply & Broadcast Policy" to update workspace enforcement.`
    );
  };

  const handleSavePolicy = () => {
    if (!isAdmin) {
      toast.error(
        'Permission Restricted',
        'Only organization administrators can broadcast enterprise security policies.'
      );
      return;
    }
    appendSecurityLog(
      'Password Expiry Policy Broadcasted',
      'settings',
      'success',
      `Broadcasted ${expiryIntervalDays}-day cycle across all ${companyName} branches.`
    );
    toast.success(
      'Password Expiry Policy Broadcasted',
      `All users across ${companyName} branches are mandated to rotate credentials every ${expiryIntervalDays} days.`
    );
  };

  const handlePasswordChanged = () => {
    setLastPasswordChanged('Just now');
    setDaysUntilExpiry(expiryIntervalDays);
    setWarningDismissed(false);
    appendSecurityLog(
      'Account Password Updated',
      'password',
      'success',
      'Password updated via Security Settings reset flow; expiry timer reset.'
    );
  };

  const handleSimulateDays = (days: number) => {
    setDaysUntilExpiry(days);
    setWarningDismissed(false);
    toast.info(
      'Simulation Updated',
      `Simulating ${days} days until password expiration.`
    );
  };

  const handleSessionTimeoutUpdate = (mins: number) => {
    setLocalTimeoutMinutes(mins);
    onSessionTimeoutChange?.(mins);
    appendSecurityLog(
      `Global Session Timeout Set to ${mins} Minutes`,
      'settings',
      'success',
      `Idle session warning will trigger after ${mins} minutes of inactivity.`
    );
    toast.info(
      'Session Timeout Updated',
      `Inactivity warning threshold set to ${mins < 60 ? `${mins} minutes` : `${mins / 60} hour(s)`}.`
    );
  };

  const hardeningChecklist: SecurityHardeningItem[] = [
    {
      id: 'two_factor',
      label: 'Two-Factor Authentication (2FA)',
      description: 'Require SMS, Authenticator, or Pattern verification on login.',
      weight: 20,
      enabled: twoFactorEnabled,
      actionLabel: 'Enable 2FA',
      targetSectionId: 'two-factor-auth-section',
      onQuickAction: () => {
        setTwoFactorEnabled(true);
        appendSecurityLog('Two-Factor Authentication Enabled', 'settings', 'success');
      },
    },
    {
      id: 'recovery_email',
      label: 'Verified Recovery Email',
      description: 'Alternate recovery inbox verified for emergency account access.',
      weight: 10,
      enabled: recoveryEmailVerified && Boolean(recoveryEmail),
      actionLabel: 'Configure',
      targetSectionId: 'recovery-contacts-section',
    },
    {
      id: 'biometric_hw',
      label: 'Biometric Hardware Login',
      description: 'Touch ID, Face ID, or Windows Hello WebAuthn enclave active.',
      weight: 15,
      enabled: biometricEnabled,
      actionLabel: 'Enable Biometrics',
      targetSectionId: 'biometric-settings-section',
    },
    {
      id: 'pattern_2fa',
      label: 'Mobile Pattern Gesture Lock',
      description: '3x3 gesture fallback configured for offline POS terminals.',
      weight: 10,
      enabled: patternLockEnabled && Boolean(savedPattern),
      actionLabel: 'Set Pattern',
      targetSectionId: 'pattern-lock-configuration-section',
    },
    {
      id: 'password_expiry',
      label: 'Password Expiry Policy',
      description: 'Enforce periodic credential rotation (30 / 60 / 90 days).',
      weight: 10,
      enabled: passwordExpiryEnabled,
      actionLabel: 'Enforce Policy',
      targetSectionId: 'password-expiry-policy-section',
      onQuickAction: () => handleTogglePasswordExpiry(true),
    },
    {
      id: 'login_alerts',
      label: 'Login & Anomaly Notifications',
      description: 'Email and in-app alerts active for new devices and suspicious logins.',
      weight: 10,
      enabled:
        (loginNotifPrefs.emailNewDevice || loginNotifPrefs.inAppNewDevice) &&
        (loginNotifPrefs.emailSuspicious || loginNotifPrefs.inAppSuspicious),
      actionLabel: 'Enable Alerts',
      targetSectionId: 'login-notifications-section',
    },
    {
      id: 'trusted_contacts',
      label: 'Emergency Trusted Contacts',
      description: 'At least 1 emergency contact designated for suspicious lockouts.',
      weight: 5,
      enabled: trustedContacts.length > 0,
      actionLabel: 'Add Contact',
      targetSectionId: 'recovery-contacts-section',
    },
    {
      id: 'fido2_key',
      label: 'Hardware Security Key (FIDO2)',
      description: 'Physical USB/NFC security key bound for high-value treasury actions.',
      weight: 10,
      enabled: securityKeys.length > 0,
      actionLabel: 'Register Key',
      targetSectionId: 'security-keys-section',
    },
    {
      id: 'session_timeout',
      label: 'Strict Idle Timeout (≤ 30m)',
      description: 'Automatic session lock modal after short inactivity periods.',
      weight: 5,
      enabled: activeTimeoutMinutes <= 30,
      actionLabel: 'Tighten',
      targetSectionId: 'session-timeout-section',
      onQuickAction: () => handleSessionTimeoutUpdate(15),
    },
    {
      id: 'ip_whitelist',
      label: 'IP Address Whitelisting',
      description: 'Restrict sensitive back-office access to approved office subnets.',
      weight: 5,
      enabled: ipWhitelistEnabled && whitelistedIps.length > 0,
      actionLabel: 'Enable IP Filter',
      targetSectionId: 'ip-whitelisting-section',
      onQuickAction: () => {
        setIpWhitelistEnabled(true);
        appendSecurityLog(
          'IP Whitelisting Enabled',
          'settings',
          'success',
          `Restricted back-office access to ${whitelistedIps.length} approved IP(s).`
        );
      },
    },
  ];

  const hardeningEarned = hardeningChecklist.reduce(
    (sum, item) => (item.enabled ? sum + item.weight : sum),
    0
  );
  const hardeningTotal = hardeningChecklist.reduce((sum, item) => sum + item.weight, 0);
  const hardeningPercent =
    hardeningTotal > 0 ? Math.round((hardeningEarned / hardeningTotal) * 100) : 0;

  const sectionItems: {
    id: Exclude<SecuritySectionId, 'all'>;
    label: string;
    mobileLabel: string;
    subtitle: string;
    badge: string;
    badgeAlert?: boolean;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    {
      id: 'overview',
      label: 'Overview & Device Health',
      mobileLabel: 'Overview',
      subtitle: 'Hardening score, device scan & theme',
      badge: `${hardeningPercent}%`,
      icon: ShieldCheck,
    },
    {
      id: 'password',
      label: 'Password & Expiry Policy',
      mobileLabel: 'Password',
      subtitle: `${expiryIntervalDays}-day cycle, recovery & backup codes`,
      badge:
        passwordExpiryEnabled && daysUntilExpiry <= 30
          ? `${daysUntilExpiry}d left`
          : `${expiryIntervalDays}d`,
      badgeAlert: passwordExpiryEnabled && daysUntilExpiry <= 30,
      icon: KeyRound,
    },
    {
      id: 'authentication',
      label: '2FA, Pattern & Biometrics',
      mobileLabel: '2FA & Keys',
      subtitle: 'SMS/TOTP, 3x3 pattern, FIDO2 & biometrics',
      badge: twoFactorEnabled ? '2FA On' : '2FA Off',
      badgeAlert: !twoFactorEnabled,
      icon: Key,
    },
    {
      id: 'sessions',
      label: 'Sessions & Geo Mini Map',
      mobileLabel: 'Sessions',
      subtitle: 'Last 5 IP locations & trusted devices',
      badge: `${sessions.length} Active`,
      icon: Globe,
    },
    {
      id: 'recovery',
      label: 'Recovery & Alert Prefs',
      mobileLabel: 'Recovery',
      subtitle: 'Backup email, trusted contacts & alerts',
      badge: `${trustedContacts.length}/2 Contacts`,
      icon: Bell,
    },
    {
      id: 'policies',
      label: 'Access & Branch RBAC',
      mobileLabel: 'Policies',
      subtitle: 'Idle timeout, IP allow-list & branch roles',
      badge: isAccountFrozen ? 'Frozen' : `${activeTimeoutMinutes}m`,
      badgeAlert: isAccountFrozen,
      icon: Building2,
    },
    {
      id: 'activity',
      label: 'Security Activity Log',
      mobileLabel: 'Logs',
      subtitle: 'Chronological audit trail & filters',
      badge: `${securityLogs.length} Events`,
      icon: Activity,
    },
  ];

  const handleSelectSection = (id: SecuritySectionId, openMobileDetail = true) => {
    setActiveSection(id);
    if (openMobileDetail && id !== 'all') {
      setMobileDetailOpen(true);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleJumpByTargetId = (targetSectionId: string) => {
    const map: Record<string, SecuritySectionId> = {
      'security-hardening-score-section': 'overview',
      'security-health-dashboard-section': 'overview',
      'auto-dark-mode-section': 'overview',
      'password-expiry-policy-section': 'password',
      'two-factor-auth-section': 'authentication',
      'pattern-lock-configuration-section': 'authentication',
      'biometric-settings-section': 'authentication',
      'security-keys-section': 'authentication',
      'session-manager-section': 'sessions',
      'session-location-minimap': 'sessions',
      'trusted-devices-section': 'sessions',
      'recovery-contacts-section': 'recovery',
      'login-notifications-section': 'recovery',
      'access-policies-section': 'policies',
      'session-timeout-section': 'policies',
      'ip-whitelisting-section': 'policies',
      'account-freeze-section': 'policies',
      'branch-security-admin-section': 'policies',
      'security-activity-log-section': 'activity',
    };
    const nextSection = map[targetSectionId] || 'overview';
    setActiveSection(nextSection);
    setMobileDetailOpen(true);
  };

  const activeSectionMeta =
    sectionItems.find((s) => s.id === activeSection) || sectionItems[0];

  const showSection = (id: Exclude<SecuritySectionId, 'all'>) =>
    activeSection === 'all' || activeSection === id;

  return (
    <div className="w-full max-w-6xl mx-auto bg-white dark:bg-[#0A1F36] sm:rounded-2xl shadow-xl border-y sm:border border-slate-200 dark:border-slate-800 text-left flex flex-col lg:flex-row overflow-hidden transition-colors mb-16 lg:mb-0">
      {/* =========================================================================
          SIDE-PANEL NAVIGATION
          Desktop (lg+): Persistent left sidebar (w-72)
          Mobile (<lg): Translates into full-width screen when !mobileDetailOpen
          ========================================================================= */}
      <aside
        aria-label="Security settings categories"
        className={`w-full lg:w-72 shrink-0 border-b lg:border-b-0 lg:border-r border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#071626]/70 flex-col justify-between p-3 sm:p-5 space-y-3 sm:space-y-4 ${
          mobileDetailOpen ? 'hidden lg:flex' : 'flex'
        }`}
      >
        <div className="space-y-3 sm:space-y-4">
          {/* Top Brand / Back to Workspace Header */}
          <div className="flex items-start justify-between gap-2 pb-3 border-b border-slate-200 dark:border-slate-800">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-[#0F4C81] text-[#9AE61C] flex items-center justify-center font-bold shrink-0">
                <Shield className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <h2 className="text-base sm:text-lg font-extrabold text-[#072644] dark:text-white leading-tight">
                    Security Settings
                  </h2>
                  {isAdmin && (
                    <span className="px-1.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider bg-[#0F4C81]/10 text-[#0F4C81] dark:bg-[#9AE61C]/20 dark:text-[#9AE61C]">
                      Admin
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                  {companyName}
                </p>
              </div>
            </div>

            <button
              type="button"
              id="btn-security-back-workspace"
              onClick={onBackToDashboard}
              className="lg:hidden min-h-[38px] px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0B1E33] text-xs font-bold text-[#0F4C81] dark:text-[#9AE61C] flex items-center gap-1 shrink-0 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Workspace</span>
            </button>
          </div>

          {/* Mobile Expiry Alert Summary inside Full-Width Menu */}
          {passwordExpiryEnabled && !warningDismissed && daysUntilExpiry <= 30 && (
            <button
              type="button"
              onClick={() => handleSelectSection('password')}
              className="lg:hidden w-full p-3 rounded-xl border border-amber-300 dark:border-amber-800/70 bg-amber-50 dark:bg-amber-950/35 text-left flex items-center justify-between gap-2.5 cursor-pointer"
            >
              <div className="flex items-center gap-2 min-w-0">
                <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                <div className="min-w-0">
                  <div className="text-xs font-bold text-amber-950 dark:text-amber-200 truncate">
                    Password expires in {daysUntilExpiry} {daysUntilExpiry === 1 ? 'day' : 'days'}
                  </div>
                  <div className="text-[11px] text-amber-800 dark:text-amber-300 truncate">
                    Tap to review policy or reset password
                  </div>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-amber-700 dark:text-amber-300 shrink-0" />
            </button>
          )}

          {/* Hardening Score Compact Indicator */}
          <div className="p-3 rounded-xl bg-white dark:bg-[#0B1E33] border border-slate-200 dark:border-slate-800 space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-[#072644] dark:text-white">Hardening Score</span>
              <span className="font-black text-[#0F4C81] dark:text-[#84CC16] tabular-nums">
                {hardeningPercent}%
              </span>
            </div>
            <div className="w-full h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#0F4C81] to-[#84CC16] transition-all duration-500"
                style={{ width: `${hardeningPercent}%` }}
              />
            </div>
          </div>

          {/* Category Navigation List */}
          <nav className="space-y-1.5" aria-label="Security sections">
            {sectionItems.map((item) => {
              const Icon = item.icon;
              const isSelected = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  id={`nav-security-section-${item.id}`}
                  onClick={() => handleSelectSection(item.id, true)}
                  className={`w-full min-h-[54px] lg:min-h-[46px] px-3 py-2.5 rounded-xl border text-left flex items-center justify-between gap-2.5 transition-all cursor-pointer ${
                    isSelected
                      ? 'lg:bg-[#0F4C81] lg:border-[#0F4C81] lg:text-white bg-white dark:bg-[#0B1E33] border-[#0F4C81]/50 dark:border-[#84CC16]/50 shadow-xs'
                      : 'bg-white dark:bg-[#0B1E33]/70 lg:bg-transparent border-slate-200/80 dark:border-slate-800 lg:border-transparent hover:bg-white dark:hover:bg-[#0B1E33] text-[#072644] dark:text-slate-200'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div
                      className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                        isSelected
                          ? 'lg:bg-white/15 lg:text-[#84CC16] bg-[#0F4C81]/10 text-[#0F4C81] dark:text-[#84CC16]'
                          : 'bg-[#0F4C81]/10 dark:bg-slate-800 text-[#0F4C81] dark:text-[#9AE61C]'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div
                        className={`text-xs font-bold truncate ${
                          isSelected ? 'lg:text-white text-[#072644] dark:text-white' : ''
                        }`}
                      >
                        {item.label}
                      </div>
                      <div
                        className={`text-[11px] truncate ${
                          isSelected
                            ? 'lg:text-slate-200 text-slate-500 dark:text-slate-400'
                            : 'text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        {item.subtitle}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <span
                      className={`text-[10px] font-extrabold px-1.5 py-0.5 rounded tabular-nums ${
                        item.badgeAlert
                          ? 'bg-amber-100 text-amber-800 dark:bg-amber-900/60 dark:text-amber-200'
                          : isSelected
                          ? 'lg:bg-white/15 lg:text-[#9AE61C] bg-slate-100 dark:bg-slate-800 text-[#0F4C81] dark:text-[#9AE61C]'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {item.badge}
                    </span>
                    <ChevronRight className="w-4 h-4 text-slate-400 lg:hidden" />
                  </div>
                </button>
              );
            })}

            {/* Desktop-only All Sections toggle */}
            <button
              type="button"
              id="nav-security-section-all"
              onClick={() => handleSelectSection('all', false)}
              className={`hidden lg:flex w-full min-h-[42px] px-3 py-2 rounded-xl border text-left items-center justify-between gap-2 text-xs font-bold transition-all cursor-pointer ${
                activeSection === 'all'
                  ? 'bg-[#0F4C81] border-[#0F4C81] text-white shadow-xs'
                  : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-[#0B1E33]'
              }`}
            >
              <span className="flex items-center gap-2">
                <LayoutGrid className="w-4 h-4 text-[#84CC16]" />
                <span>View All Sections</span>
              </span>
              <span className="text-[10px] opacity-80">Full Page</span>
            </button>
          </nav>
        </div>

        {/* Desktop Sidebar Footer Back Button */}
        <div className="hidden lg:block pt-3 border-t border-slate-200 dark:border-slate-800">
          <button
            type="button"
            onClick={onBackToDashboard}
            className="w-full min-h-[40px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0B1E33] hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-bold text-[#0F4C81] dark:text-[#9AE61C] flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Workspace</span>
          </button>
        </div>
      </aside>

      {/* =========================================================================
          MAIN DETAIL PANEL
          Desktop (lg+): Always visible flex-1 right panel
          Mobile (<lg): Full-width detail screen with Back-Button Header when mobileDetailOpen
          ========================================================================= */}
      <div
        className={`flex-1 min-w-0 p-3 sm:p-6 md:p-7 space-y-3.5 sm:space-y-5 ${
          mobileDetailOpen ? 'block' : 'hidden lg:block'
        }`}
      >
        {/* Mobile Full-Width Detail Back-Button Navigation Bar */}
        <div className="lg:hidden flex items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-slate-800">
          <button
            type="button"
            id="btn-mobile-security-back-to-menu"
            onClick={() => {
              setMobileDetailOpen(false);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="min-h-[40px] px-2.5 py-1.5 -ml-1 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-extrabold text-[#0F4C81] dark:text-[#9AE61C] flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>All Settings</span>
          </button>

          <span className="text-xs font-extrabold text-[#072644] dark:text-white truncate">
            {activeSectionMeta.label}
          </span>

          <button
            type="button"
            onClick={onBackToDashboard}
            className="min-h-[38px] px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-[11px] font-bold text-slate-600 dark:text-slate-300 shrink-0 cursor-pointer"
          >
            Workspace
          </button>
        </div>

        {/* Desktop Detail Header */}
        <div className="hidden lg:flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800 gap-3">
          <div>
            <h2 className="text-xl font-extrabold text-[#072644] dark:text-white">
              {activeSection === 'all' ? 'All Security & Login Settings' : activeSectionMeta.label}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {activeSection === 'all'
                ? 'Manage multi-factor authentication, enterprise password rotation policies, and active sessions.'
                : activeSectionMeta.subtitle}
            </p>
          </div>

          <button
            type="button"
            onClick={onBackToDashboard}
            className="min-h-[38px] px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-bold text-[#0F4C81] dark:text-[#9AE61C] flex items-center gap-1.5 cursor-pointer shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Workspace</span>
          </button>
        </div>

        {alertSuccess && (
          <div className="p-3 rounded-xl bg-[#84CC16]/20 border border-[#84CC16] text-[#072644] dark:text-[#9AE61C] text-xs font-bold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#65A30D] dark:text-[#84CC16]" />
            <span>{alertSuccess}</span>
          </div>
        )}

        {/* =========================================================================
            WARNING BANNER: For users nearing password expiration date (within 30 days)
            ========================================================================= */}
        {passwordExpiryEnabled && !warningDismissed && daysUntilExpiry <= 30 && (
          <PasswordExpiryWarningBanner
            daysUntilExpiry={daysUntilExpiry}
            expiryIntervalDays={expiryIntervalDays}
            companyName={companyName}
            onUpdatePassword={() => setIsPasswordModalOpen(true)}
            onNavigateToResetFlow={onNavigateToResetPassword}
            onDismiss={() => {
              setWarningDismissed(true);
              toast.info(
                'Expiration Banner Snoozed',
                'We will alert you again within 24 hours prior to deadline.'
              );
            }}
            onSimulateDays={handleSimulateDays}
          />
        )}

        {/* OVERVIEW SECTION */}
        {showSection('overview') && (
          <div className="space-y-3.5 sm:space-y-5">
            <SecurityHardeningScoreCard
              items={hardeningChecklist}
              onNavigate={handleJumpByTargetId}
            />

            <SecurityHealthDashboard
              onAuditLog={(evt, det, st) =>
                appendSecurityLog(evt, 'security', st || 'success', det)
              }
            />

            <AutoDarkModeCard />
          </div>
        )}

        {/* PASSWORD & EXPIRY SECTION */}
        {showSection('password') && (
          <div className="space-y-3.5 sm:space-y-5">
            <div id="password-expiry-policy-section" className="p-3.5 sm:p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-[#071626]/50 space-y-3.5 sm:space-y-5">
        <div className="flex items-start sm:items-center justify-between gap-3">
          <div className="flex items-start sm:items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-[#0F4C81]/15 text-[#0F4C81] dark:text-[#9AE61C] flex items-center justify-center shrink-0">
              <RotateCw className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-sm font-bold text-[#072644] dark:text-white">
                  Password Expiry Policy
                </h3>
                <span className={`px-2 py-0.5 rounded text-[10px] font-extrabold uppercase tracking-wider ${
                  passwordExpiryEnabled
                    ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/60'
                    : 'bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-400'
                }`}>
                  {passwordExpiryEnabled ? 'Enforced' : 'Disabled'}
                </span>
                <span className="px-2 py-0.5 rounded text-[10px] font-extrabold uppercase tracking-wider bg-[#0F4C81]/10 text-[#0F4C81] dark:bg-[#9AE61C]/20 dark:text-[#9AE61C] border border-[#0F4C81]/20 dark:border-[#9AE61C]/30">
                  {isAdmin ? 'Admin Clearance' : 'Organization Managed'}
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Enforce mandatory resets every 30, 60, or 90 days for all team accounts to maintain proactive security hygiene.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-300 hidden sm:inline">
              {passwordExpiryEnabled ? 'Enabled' : 'Off'}
            </span>
            <label className="relative inline-flex items-center cursor-pointer shrink-0">
              <input
                type="checkbox"
                id="toggle-password-expiry-policy"
                name="toggle-password-expiry-policy"
                aria-label="Enforce Password Expiry Policy"
                checked={passwordExpiryEnabled}
                onChange={(e) => handleTogglePasswordExpiry(e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-slate-200 dark:bg-slate-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#0F4C81] dark:peer-checked:bg-[#0F4C81]" />
            </label>
          </div>
        </div>

        {passwordExpiryEnabled ? (
          <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-4">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
                  Enforce Resets Every:
                </span>
                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                  Current policy: Resets every <strong className="text-[#072644] dark:text-white">{expiryIntervalDays} days</strong>
                </span>
              </div>

              {/* 30, 60, 90 Day Preset Options */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 sm:gap-3">
                {/* 30 Days */}
                <button
                  type="button"
                  id="btn-expiry-interval-30"
                  onClick={() => handleSelectInterval(30)}
                  className={`p-3 sm:p-3.5 rounded-xl border text-left transition-all duration-200 ease-out cursor-pointer relative hover:-translate-y-0.5 active:translate-y-0 ${
                    expiryIntervalDays === 30
                      ? 'border-[#84CC16] bg-[#84CC16]/10 dark:bg-[#84CC16]/10 ring-2 ring-[#84CC16]/40 shadow-xs'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1E33] hover:border-slate-300 dark:hover:border-slate-700 hover:shadow-xs'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-xs font-extrabold text-[#072644] dark:text-white">
                      30 Days
                    </span>
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-100 dark:bg-amber-900/40 text-amber-800 dark:text-amber-300">
                      High Security
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
                    Monthly reset cycle recommended for high-volume POS operators and bank treasurers.
                  </p>
                  {expiryIntervalDays === 30 && (
                    <div className="mt-2.5 flex items-center gap-1 text-[11px] font-bold text-[#65A30D] dark:text-[#84CC16]">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Active Policy</span>
                    </div>
                  )}
                </button>

                {/* 60 Days */}
                <button
                  type="button"
                  id="btn-expiry-interval-60"
                  onClick={() => handleSelectInterval(60)}
                  className={`p-3 sm:p-3.5 rounded-xl border text-left transition-all duration-200 ease-out cursor-pointer relative hover:-translate-y-0.5 active:translate-y-0 ${
                    expiryIntervalDays === 60
                      ? 'border-[#84CC16] bg-[#84CC16]/10 dark:bg-[#84CC16]/10 ring-2 ring-[#84CC16]/40 shadow-xs'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1E33] hover:border-slate-300 dark:hover:border-slate-700 hover:shadow-xs'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-xs font-extrabold text-[#072644] dark:text-white">
                      60 Days
                    </span>
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-blue-100 dark:bg-blue-900/40 text-blue-800 dark:text-blue-300">
                      Balanced
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
                    Bi-monthly schedule suited for multi-branch retail supervisors and warehouse clerks.
                  </p>
                  {expiryIntervalDays === 60 && (
                    <div className="mt-2.5 flex items-center gap-1 text-[11px] font-bold text-[#65A30D] dark:text-[#84CC16]">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Active Policy</span>
                    </div>
                  )}
                </button>

                {/* 90 Days */}
                <button
                  type="button"
                  id="btn-expiry-interval-90"
                  onClick={() => handleSelectInterval(90)}
                  className={`p-3 sm:p-3.5 rounded-xl border text-left transition-all duration-200 ease-out cursor-pointer relative hover:-translate-y-0.5 active:translate-y-0 ${
                    expiryIntervalDays === 90
                      ? 'border-[#84CC16] bg-[#84CC16]/10 dark:bg-[#84CC16]/10 ring-2 ring-[#84CC16]/40 shadow-xs'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1E33] hover:border-slate-300 dark:hover:border-slate-700 hover:shadow-xs'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-xs font-extrabold text-[#072644] dark:text-white">
                      90 Days
                    </span>
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#84CC16]/20 text-[#65A30D] dark:text-[#84CC16]">
                      Corporate Standard
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
                    Standard quarterly cadence compliant with NDPR, CBN guidelines, and ISO 27001.
                  </p>
                  {expiryIntervalDays === 90 && (
                    <div className="mt-2.5 flex items-center gap-1 text-[11px] font-bold text-[#65A30D] dark:text-[#84CC16]">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Active Policy</span>
                    </div>
                  )}
                </button>
              </div>
            </div>

            {/* Warning Banner & Expiry Status Details */}
            <div className="p-3 sm:p-3.5 rounded-xl bg-white dark:bg-[#0B1E33] border border-slate-200 dark:border-slate-800 space-y-2.5 sm:space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                <div>
                  <span className="font-bold text-xs text-slate-700 dark:text-slate-200 block">
                    Password Expiration Warning Status:
                  </span>
                  <span className="text-[11px] text-slate-500 dark:text-slate-400">
                    Warning banners automatically appear when a user is within 30 days of expiration.
                  </span>
                </div>
                <button
                  type="button"
                  id="btn-direct-reset-password-flow"
                  onClick={() => setIsPasswordModalOpen(true)}
                  className="px-3 py-1.5 rounded-lg bg-[#0F4C81] text-white hover:bg-[#072644] text-xs font-bold flex items-center gap-1.5 shadow-2xs transition-all cursor-pointer hover:-translate-y-0.5"
                >
                  <KeyRound className="w-3.5 h-3.5 text-[#84CC16]" />
                  <span>Open Reset Flow</span>
                </button>
              </div>

              {/* Status Indicator */}
              <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-[#0F4C81] dark:text-[#84CC16]" />
                  <span>
                    Current Status:{' '}
                    <strong className={daysUntilExpiry <= 30 ? 'text-amber-600 dark:text-amber-400 font-extrabold' : 'text-emerald-600 font-extrabold'}>
                      {daysUntilExpiry} days remaining
                    </strong>
                    {daysUntilExpiry <= 30 ? ' (Warning banner is active)' : ' (Safe - banner is hidden)'}
                  </span>
                </div>

                {warningDismissed && daysUntilExpiry <= 30 && (
                  <button
                    type="button"
                    onClick={() => setWarningDismissed(false)}
                    className="text-[11px] text-[#0F4C81] dark:text-[#9AE61C] font-bold hover:underline cursor-pointer"
                  >
                    Restore Warning Banner
                  </button>
                )}
              </div>
            </div>

            {/* Additional Policy Guardrails */}
            <div className="p-3 sm:p-3.5 rounded-xl bg-white dark:bg-[#0B1E33] border border-slate-200 dark:border-slate-800 space-y-2 sm:space-y-2.5 text-xs">
              <span className="font-bold text-slate-700 dark:text-slate-200 block">
                Enterprise Password Enforcements:
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-slate-600 dark:text-slate-300 text-[11px]">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={notifyDaysBefore === 7}
                    onChange={(e) => setNotifyDaysBefore(e.target.checked ? 7 : 0)}
                    disabled={!isAdmin}
                    className="rounded border-slate-300 text-[#0F4C81] focus:ring-[#0F4C81]"
                  />
                  <span>Warn users 7 days prior to expiry</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={preventReuse}
                    onChange={(e) => setPreventReuse(e.target.checked)}
                    disabled={!isAdmin}
                    className="rounded border-slate-300 text-[#0F4C81] focus:ring-[#0F4C81]"
                  />
                  <span>Prevent reuse of last 3 passwords</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={requireComplexity}
                    onChange={(e) => setRequireComplexity(e.target.checked)}
                    disabled={!isAdmin}
                    className="rounded border-slate-300 text-[#0F4C81] focus:ring-[#0F4C81]"
                  />
                  <span>Enforce symbols, numbers & uppercase</span>
                </label>
              </div>
            </div>

            {/* Admin Policy Action Bar */}
            {isAdmin && (
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pt-2">
                <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400 text-[11px]">
                  <ShieldCheck className="w-4 h-4 text-[#84CC16]" />
                  <span>Enforces immediate compliance across all branches and accounts</span>
                </div>

                <button
                  type="button"
                  onClick={handleSavePolicy}
                  className="px-4 py-2 bg-[#0F4C81] hover:bg-[#072644] text-white text-xs font-bold rounded-xl transition-all shadow-xs flex items-center gap-1.5 cursor-pointer"
                >
                  <RotateCw className="w-3.5 h-3.5 text-[#84CC16]" />
                  <span>Save & Broadcast Expiry Policy</span>
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="pt-3 border-t border-slate-200 dark:border-slate-800 text-center py-5 text-xs text-slate-500 dark:text-slate-400">
            <Lock className="w-6 h-6 mx-auto mb-1.5 opacity-40 text-slate-400" />
            <p className="font-bold text-slate-700 dark:text-slate-300">
              Password Expiry Policy is Disabled
            </p>
            <p className="text-[11px] mt-0.5 max-w-md mx-auto">
              Passwords will remain valid indefinitely until manually changed. Toggle the switch above to enforce periodic resets every 30, 60, or 90 days.
            </p>
          </div>
        )}
      </div>
          </div>
        )}

        {/* 2FA, PATTERN LOCK, BIOMETRICS & FIDO2 KEYS SECTION */}
        {showSection('authentication') && (
          <div className="space-y-3.5 sm:space-y-5">
            {/* Two-Factor Authentication Card */}
            <div
              id="two-factor-auth-section"
              className="p-3.5 sm:p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-[#071626]/50 space-y-3 sm:space-y-4"
            >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-[#84CC16]/20 text-[#65A30D] flex items-center justify-center">
              <Key className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-[#072644] dark:text-white">
                Two-Factor Authentication (2FA)
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Mandatory for high-value invoice approvals and multi-branch ledger edits.
              </p>
            </div>
          </div>

          <label className="relative inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              checked={twoFactorEnabled}
              onChange={(e) => {
                const next = e.target.checked;
                setTwoFactorEnabled(next);
                appendSecurityLog(
                  next ? 'Two-Factor Authentication Enabled' : 'Two-Factor Authentication Disabled',
                  'settings',
                  next ? 'success' : 'warning',
                  next ? `Active verification method: ${preferred2FAMethod.toUpperCase()}.` : '2FA protection temporarily turned off.'
                );
              }}
              className="sr-only peer"
            />
            <div className="w-11 h-6 bg-slate-200 dark:bg-slate-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#0F4C81]" />
          </label>
        </div>

        {twoFactorEnabled && (
          <div className="pt-2 border-t border-slate-200 dark:border-slate-800 space-y-4">
            <div>
              <span className="text-xs font-bold text-slate-700 dark:text-slate-200 block mb-2">
                Default 2FA Verification Method:
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 text-xs">
                <button
                  type="button"
                  onClick={() => setPreferred2FAMethod('sms')}
                  className={`p-3 rounded-xl border text-left flex items-center justify-between transition-all duration-200 ease-out hover:-translate-y-0.5 cursor-pointer ${
                    preferred2FAMethod === 'sms'
                      ? 'border-[#84CC16] bg-[#84CC16]/10 font-bold text-[#072644] dark:text-white ring-1 ring-[#84CC16]/30'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1E33] text-slate-600 dark:text-slate-300 hover:border-[#0F4C81]/30'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Smartphone className="w-4 h-4 text-[#0F4C81] dark:text-[#9AE61C]" />
                    <div>
                      <div className="font-bold">SMS Code</div>
                      <div className="text-[10px] text-slate-500 font-normal">{userPhone}</div>
                    </div>
                  </div>
                  {preferred2FAMethod === 'sms' && <CheckCircle2 className="w-4 h-4 text-[#65A30D]" />}
                </button>

                <button
                  type="button"
                  onClick={() => setPreferred2FAMethod('email')}
                  className={`p-3 rounded-xl border text-left flex items-center justify-between transition-all duration-200 ease-out hover:-translate-y-0.5 cursor-pointer ${
                    preferred2FAMethod === 'email'
                      ? 'border-[#84CC16] bg-[#84CC16]/10 font-bold text-[#072644] dark:text-white ring-1 ring-[#84CC16]/30'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1E33] text-slate-600 dark:text-slate-300 hover:border-[#0F4C81]/30'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Mail className="w-4 h-4 text-[#0F4C81] dark:text-[#9AE61C]" />
                    <div>
                      <div className="font-bold">Email OTP</div>
                      <div className="text-[10px] text-slate-500 font-normal truncate max-w-[90px]">Registered inbox</div>
                    </div>
                  </div>
                  {preferred2FAMethod === 'email' && <CheckCircle2 className="w-4 h-4 text-[#65A30D]" />}
                </button>

                <button
                  type="button"
                  onClick={() => setPreferred2FAMethod('authenticator')}
                  className={`p-3 rounded-xl border text-left flex items-center justify-between transition-all duration-200 ease-out hover:-translate-y-0.5 cursor-pointer ${
                    preferred2FAMethod === 'authenticator'
                      ? 'border-[#84CC16] bg-[#84CC16]/10 font-bold text-[#072644] dark:text-white ring-1 ring-[#84CC16]/30'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1E33] text-slate-600 dark:text-slate-300 hover:border-[#0F4C81]/30'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Key className="w-4 h-4 text-[#0F4C81] dark:text-[#9AE61C]" />
                    <div>
                      <div className="font-bold">Authenticator</div>
                      <div className="text-[10px] text-slate-500 font-normal">TOTP Google/Authy</div>
                    </div>
                  </div>
                  {preferred2FAMethod === 'authenticator' && (
                    <CheckCircle2 className="w-4 h-4 text-[#65A30D]" />
                  )}
                </button>

                <button
                  type="button"
                  id="btn-2fa-method-pattern"
                  onClick={() => {
                    setPreferred2FAMethod('pattern');
                    if (!savedPattern) {
                      setIsPatternModalOpen(true);
                    }
                  }}
                  className={`p-3 rounded-xl border text-left flex items-center justify-between transition-all duration-200 ease-out hover:-translate-y-0.5 cursor-pointer ${
                    preferred2FAMethod === 'pattern'
                      ? 'border-[#84CC16] bg-[#84CC16]/10 font-bold text-[#072644] dark:text-white ring-1 ring-[#84CC16]/30'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1E33] text-slate-600 dark:text-slate-300 hover:border-[#0F4C81]/30'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Grid3x3 className="w-4 h-4 text-[#0F4C81] dark:text-[#9AE61C]" />
                    <div>
                      <div className="flex items-center gap-1">
                        <span className="font-bold">Pattern Lock</span>
                        <span className="px-1 py-0.2 rounded text-[8px] font-black uppercase bg-[#84CC16]/20 text-[#65A30D] dark:text-[#84CC16]">
                          Mobile
                        </span>
                      </div>
                      <div className="text-[10px] text-slate-500 font-normal">
                        {savedPattern ? `${savedPattern.length}-dot gesture` : 'Tap to setup'}
                      </div>
                    </div>
                  </div>
                  {preferred2FAMethod === 'pattern' && <CheckCircle2 className="w-4 h-4 text-[#65A30D]" />}
                </button>
              </div>
            </div>

            {/* Android-Style Pattern Lock Configuration Sub-Panel */}
            <div
              id="pattern-lock-configuration-section"
              className="p-3 sm:p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1E33] space-y-3 sm:space-y-4 shadow-2xs"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-[#0F4C81]/10 text-[#0F4C81] dark:text-[#9AE61C] flex items-center justify-center shrink-0 mt-0.5">
                    <Grid3x3 className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h4 className="text-sm font-bold text-[#072644] dark:text-white">
                        Pattern Lock 2FA Configuration
                      </h4>
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#84CC16]/15 text-[#65A30D] dark:text-[#84CC16] border border-[#84CC16]/30">
                        Mobile-Friendly Alternative
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
                      Visual 3x3 gesture grid input component for secondary two-factor authentication (2FA). Designed for smartphones, tablets, and POS touchscreen terminals without cellular SMS delivery delays or network outages.
                    </p>
                  </div>
                </div>

                <label className="relative inline-flex items-center cursor-pointer shrink-0">
                  <input
                    type="checkbox"
                    id="toggle-pattern-lock-2fa"
                    name="toggle-pattern-lock-2fa"
                    aria-label="Enable Pattern Lock 2FA Configuration"
                    checked={patternLockEnabled}
                    onChange={(e) => {
                      const checked = e.target.checked;
                      setPatternLockEnabled(checked);
                      if (!checked && preferred2FAMethod === 'pattern') {
                        setPreferred2FAMethod('sms');
                      }
                      toast.info(
                        checked ? 'Pattern Lock 2FA Enabled' : 'Pattern Lock 2FA Disabled',
                        checked
                          ? 'Mobile gesture verification is ready to be drawn and saved.'
                          : 'Secondary factor will use SMS or Authenticator app.'
                      );
                    }}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-slate-200 dark:bg-slate-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#0F4C81]" />
                </label>
              </div>

              {patternLockEnabled && (
                <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-50 dark:bg-[#071626] p-2.5 rounded-lg border border-slate-200 dark:border-slate-800">
                    <div className="flex items-center gap-2 text-xs">
                      {savedPattern ? (
                        <>
                          <div className="w-2.5 h-2.5 rounded-full bg-[#84CC16] shadow-xs" />
                          <span className="font-semibold text-slate-700 dark:text-slate-200">
                            Saved 2FA Pattern:
                          </span>
                          <span className="text-[11px] text-[#65A30D] dark:text-[#84CC16] font-bold">
                            {savedPattern.length}-Node Gesture Sequence Active
                          </span>
                        </>
                      ) : (
                        <>
                          <div className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                          <span className="font-semibold text-slate-700 dark:text-slate-200">
                            No Pattern Recorded:
                          </span>
                          <span className="text-[11px] text-amber-600 dark:text-amber-400">
                            Draw gesture pattern below to save for 2FA
                          </span>
                        </>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5 flex-wrap">
                      <button
                        type="button"
                        id="btn-pattern-draw-new"
                        onClick={() => {
                          setShowInlineGrid(true);
                          setInlineGridMode('record');
                          setInlineTestStatus(null);
                        }}
                        className={`px-2.5 py-1 rounded-md text-xs font-bold transition-all cursor-pointer ${
                          showInlineGrid && inlineGridMode === 'record'
                            ? 'bg-[#0F4C81] text-white shadow-2xs'
                            : 'bg-slate-200 hover:bg-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200'
                        }`}
                      >
                        Create / Draw Pattern
                      </button>

                      <button
                        type="button"
                        id="btn-pattern-test-verify"
                        onClick={() => {
                          setShowInlineGrid(true);
                          setInlineGridMode('verify');
                          setInlineTestStatus(null);
                        }}
                        disabled={!savedPattern}
                        className={`px-2.5 py-1 rounded-md text-xs font-bold transition-all cursor-pointer ${
                          showInlineGrid && inlineGridMode === 'verify'
                            ? 'bg-[#84CC16] text-[#072644] font-bold shadow-2xs'
                            : 'bg-slate-200 hover:bg-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 disabled:opacity-40'
                        }`}
                      >
                        Verify Pattern
                      </button>

                      <button
                        type="button"
                        id="btn-pattern-reconfigure-modal"
                        onClick={() => {
                          setPatternModalTab(savedPattern ? 'setup' : 'setup');
                          setIsPatternModalOpen(true);
                        }}
                        className="px-2.5 py-1 rounded-md text-xs font-bold bg-[#0F4C81] hover:bg-[#072644] text-white transition-all shadow-xs cursor-pointer hover:-translate-y-0.5 active:scale-[0.98]"
                      >
                        {savedPattern ? 'Full Modal Setup' : 'Set Up in Modal'}
                      </button>

                      {savedPattern && (
                        <button
                          type="button"
                          id="btn-clear-pattern"
                          onClick={handleClearPattern}
                          className="px-2 py-1 rounded-md text-xs font-medium text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950/30 transition-all cursor-pointer"
                        >
                          Clear
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Inline Interactive Pattern Grid Canvas */}
                  {showInlineGrid && (
                    <div className="p-3 sm:p-5 rounded-xl bg-slate-50 dark:bg-[#071626] border border-slate-200 dark:border-slate-800 flex flex-col items-center space-y-3 animate-in fade-in duration-200">
                      <div className="flex items-center justify-between w-full max-w-[280px]">
                        <span className="text-xs font-bold text-[#072644] dark:text-white flex items-center gap-1.5">
                          <Grid3x3 className="w-3.5 h-3.5 text-[#0F4C81] dark:text-[#9AE61C]" />
                          Visual 3x3 Grid Input
                        </span>

                        {/* Inline Mode Switcher */}
                        <div className="flex items-center bg-slate-200 dark:bg-slate-800 p-0.5 rounded-lg text-[10px] font-bold">
                          <button
                            type="button"
                            onClick={() => {
                              setInlineGridMode('verify');
                              setInlineTestStatus(null);
                            }}
                            disabled={!savedPattern}
                            className={`px-2 py-0.5 rounded-md transition-all cursor-pointer ${
                              inlineGridMode === 'verify'
                                ? 'bg-white dark:bg-[#0B1E33] text-[#072644] dark:text-white shadow-2xs'
                                : 'text-slate-500 hover:text-slate-700 disabled:opacity-40'
                            }`}
                          >
                            Test Verify
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setInlineGridMode('record');
                              setInlineTestStatus(null);
                            }}
                            className={`px-2 py-0.5 rounded-md transition-all cursor-pointer ${
                              inlineGridMode === 'record'
                                ? 'bg-white dark:bg-[#0B1E33] text-[#072644] dark:text-white shadow-2xs'
                                : 'text-slate-500 hover:text-slate-700'
                            }`}
                          >
                            Draw New
                          </button>
                        </div>
                      </div>

                      <PatternLock
                        key={`inline-${inlineGridMode}-${savedPattern ? savedPattern.join('-') : 'none'}`}
                        size={250}
                        minNodes={4}
                        mode={inlineGridMode === 'record' ? 'record' : 'verify'}
                        targetPattern={savedPattern || [0, 1, 2, 4, 6]}
                        showTrail={showPatternTrail}
                        onSuccess={(pattern) => {
                          if (inlineGridMode === 'record') {
                            handleSavePattern(pattern);
                          } else {
                            setInlineTestStatus('success');
                            toast.success(
                              'Gesture Verified',
                              'Fast mobile/touchscreen authentication authorized.'
                            );
                          }
                        }}
                        onError={() => {
                          setInlineTestStatus('error');
                        }}
                        promptText={
                          inlineGridMode === 'record'
                            ? 'Draw 4+ connected dots to record'
                            : 'Draw pattern gesture to verify'
                        }
                      />

                      {/* Quick Presets for Rapid Evaluation */}
                      <div className="flex items-center gap-1.5 pt-1 text-[10px] flex-wrap justify-center">
                        <span className="text-slate-400 font-semibold">Test Presets:</span>
                        <button
                          type="button"
                          id="btn-preset-z-shape"
                          onClick={() => handleSavePattern([0, 1, 2, 4, 6, 7, 8])}
                          className="px-2 py-0.5 rounded bg-slate-200 dark:bg-slate-800 hover:bg-[#84CC16]/20 hover:text-[#65A30D] text-slate-600 dark:text-slate-300 transition-colors cursor-pointer"
                        >
                          Z-Shape
                        </button>
                        <button
                          type="button"
                          id="btn-preset-l-shape"
                          onClick={() => handleSavePattern([0, 3, 6, 7, 8])}
                          className="px-2 py-0.5 rounded bg-slate-200 dark:bg-slate-800 hover:bg-[#84CC16]/20 hover:text-[#65A30D] text-slate-600 dark:text-slate-300 transition-colors cursor-pointer"
                        >
                          L-Shape
                        </button>
                        <button
                          type="button"
                          id="btn-preset-c-shape"
                          onClick={() => handleSavePattern([0, 1, 2, 5, 8, 7, 6])}
                          className="px-2 py-0.5 rounded bg-slate-200 dark:bg-slate-800 hover:bg-[#84CC16]/20 hover:text-[#65A30D] text-slate-600 dark:text-slate-300 transition-colors cursor-pointer"
                        >
                          C-Shape
                        </button>
                        <button
                          type="button"
                          id="btn-preset-n-shape"
                          onClick={() => handleSavePattern([6, 3, 0, 4, 8, 5, 2])}
                          className="px-2 py-0.5 rounded bg-slate-200 dark:bg-slate-800 hover:bg-[#84CC16]/20 hover:text-[#65A30D] text-slate-600 dark:text-slate-300 transition-colors cursor-pointer"
                        >
                          N-Shape
                        </button>
                      </div>

                      {inlineTestStatus === 'success' && (
                        <div className="w-full max-w-[280px] p-2.5 rounded-lg bg-[#84CC16]/20 border border-[#84CC16]/40 text-[#65A30D] dark:text-[#84CC16] text-xs font-bold flex items-center justify-center gap-1.5 animate-in fade-in">
                          <CheckCircle2 className="w-4 h-4" />
                          <span>Pattern Match Confirmed!</span>
                        </div>
                      )}

                      {inlineTestStatus === 'saved' && (
                        <div className="w-full max-w-[280px] p-2.5 rounded-lg bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 text-[#0F4C81] dark:text-blue-300 text-xs font-bold flex items-center justify-center gap-1.5 animate-in fade-in">
                          <CheckCircle2 className="w-4 h-4 text-[#84CC16]" />
                          <span>Pattern Saved! Ready for 2FA.</span>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Android Lock Preferences */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-600 dark:text-slate-300 pt-1">
                    <label className="flex items-center gap-2 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={showPatternTrail}
                        onChange={(e) => setShowPatternTrail(e.target.checked)}
                        className="w-3.5 h-3.5 rounded text-[#0F4C81] focus:ring-[#84CC16] border-slate-300 cursor-pointer"
                      />
                      <span>Make pattern visible when drawing (trail)</span>
                    </label>

                    <label className="flex items-center gap-2 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={patternHapticEnabled}
                        onChange={(e) => setPatternHapticEnabled(e.target.checked)}
                        className="w-3.5 h-3.5 rounded text-[#0F4C81] focus:ring-[#84CC16] border-slate-300 cursor-pointer"
                      />
                      <span>Vibrate on node touch (tactile feedback)</span>
                    </label>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Biometric Login & Hardware Keys Card */}
      <BiometricSettingsCard
        userName={userName}
        companyName={companyName}
        onPreferencesChange={(prefs: BiometricPreferences) => {
          setBiometricEnabled(prefs.enabled);
          appendSecurityLog(
            prefs.enabled ? 'Biometric Hardware Registered' : 'Biometric Login Disabled',
            'settings',
            'success',
            prefs.enabled
              ? `Registered ${prefs.preferredMethod.toUpperCase()} enclave (${prefs.registeredKeyId}).`
              : 'Switched back to standard password + 2FA challenge.'
          );
        }}
      />

      {/* Hardware Security Keys (FIDO2 / U2F) */}
      <SecurityKeyCard
        keys={securityKeys}
        onRegisterKey={(newKey) => {
          setSecurityKeys((prev) => [...prev, newKey]);
          appendSecurityLog(
            'Hardware Security Key Registered',
            'security',
            'success',
            `Bound ${newKey.label} (${newKey.credentialId}).`
          );
        }}
        onRemoveKey={(keyId) => {
          const removed = securityKeys.find((k) => k.id === keyId);
          setSecurityKeys((prev) => prev.filter((k) => k.id !== keyId));
          appendSecurityLog(
            'Hardware Security Key Deregistered',
            'security',
            'warning',
            removed ? `Removed ${removed.label} (${removed.credentialId}).` : 'Key removed.'
          );
        }}
      />
          </div>
        )}

      {/* RECOVERY & NOTIFICATIONS SECTION */}
      {showSection('recovery') && (
        <div className="space-y-3.5 sm:space-y-5">
          {/* Alternate Recovery Email & Trusted Emergency Contacts */}
          <RecoveryContactsCard
            recoveryEmail={recoveryEmail}
            recoveryEmailVerified={recoveryEmailVerified}
            onSaveRecoveryEmail={(email, verified) => {
              setRecoveryEmail(email);
              setRecoveryEmailVerified(verified);
            }}
            trustedContacts={trustedContacts}
            onUpdateTrustedContacts={setTrustedContacts}
            onAuditLog={(evt, det, st) =>
              appendSecurityLog(evt, 'settings', st || 'success', det)
            }
          />

          {/* Login & Security Alert Notifications */}
          <LoginNotificationsCard
            prefs={loginNotifPrefs}
            onChange={setLoginNotifPrefs}
            onAuditLog={(evt, det, st) =>
              appendSecurityLog(evt, 'settings', st || 'success', det)
            }
          />
        </div>
      )}

      {/* Recovery Credentials & Backup Codes (inside Password & Expiry Section) */}
      {showSection('password') && (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
        {/* Recovery Info */}
        <div className="p-3.5 sm:p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#071626]/70 space-y-2.5 sm:space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-bold text-[#072644] dark:text-white flex items-center gap-2">
              <Lock className="w-4 h-4 text-[#0F4C81] dark:text-[#9AE61C]" />
              <span>Account Recovery Credentials</span>
            </h4>
            <button
              type="button"
              onClick={() => setIsPasswordModalOpen(true)}
              className="px-2.5 py-1 rounded-lg text-xs font-bold bg-[#0F4C81]/10 text-[#0F4C81] dark:bg-[#9AE61C]/20 dark:text-[#9AE61C] hover:bg-[#0F4C81]/20 transition-colors flex items-center gap-1 cursor-pointer"
            >
              <KeyRound className="w-3.5 h-3.5" />
              <span>Change Password</span>
            </button>
          </div>

          <div className="space-y-2 text-xs">
            <div className="flex items-center justify-between py-1.5 border-b border-slate-100 dark:border-slate-800">
              <span className="text-slate-500 dark:text-slate-400">Recovery Email</span>
              <span className="font-bold text-[#072644] dark:text-white">{userEmail}</span>
            </div>
            <div className="flex items-center justify-between py-1.5 border-b border-slate-100 dark:border-slate-800">
              <span className="text-slate-500 dark:text-slate-400">Recovery Phone</span>
              <span className="font-bold text-[#072644] dark:text-white">{userPhone}</span>
            </div>
            <div className="py-1.5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-slate-500 dark:text-slate-400">Current Password</span>
                <div className="text-right">
                  <span className="font-mono text-slate-600 dark:text-slate-300 block text-xs">
                    •••••••••••• ({lastPasswordChanged})
                  </span>
                  {passwordExpiryEnabled && daysUntilExpiry >= 30 && (
                    <span className="text-[10px] font-medium text-slate-400">
                      Expires in {daysUntilExpiry} days
                    </span>
                  )}
                </div>
              </div>

              {/* Visual Warning for expiry < 30 days with direct link to update flow */}
              {passwordExpiryEnabled && daysUntilExpiry < 30 && (
                <div
                  className={`p-2.5 rounded-xl border flex items-center justify-between gap-2.5 text-xs transition-colors ${
                    daysUntilExpiry <= 3
                      ? 'bg-rose-50/90 dark:bg-rose-950/40 border-rose-200 dark:border-rose-900/60 text-rose-900 dark:text-rose-200'
                      : 'bg-amber-50/90 dark:bg-amber-950/30 border-amber-200 dark:border-amber-900/50 text-amber-950 dark:text-amber-200'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <AlertTriangle
                      className={`w-4 h-4 shrink-0 ${
                        daysUntilExpiry <= 3
                          ? 'text-rose-600 dark:text-rose-400 animate-pulse'
                          : 'text-amber-600 dark:text-amber-400'
                      }`}
                    />
                    <div className="leading-tight">
                      <span className="font-bold">
                        Expires in <span className="tabular-nums">{daysUntilExpiry} {daysUntilExpiry === 1 ? 'day' : 'days'}</span>
                      </span>{' '}
                      <span className="text-[11px] opacity-85">
                        (&lt; 30 days remaining)
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setIsPasswordModalOpen(true)}
                    className="shrink-0 px-2.5 py-1 rounded-lg text-xs font-bold bg-[#0F4C81] hover:bg-[#072644] text-white flex items-center gap-1 transition-all shadow-2xs cursor-pointer"
                  >
                    <KeyRound className="w-3.5 h-3.5 text-[#84CC16]" />
                    <span>Update Now</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Backup Codes */}
        <div className="p-3.5 sm:p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#071626]/70 space-y-2.5 sm:space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-bold text-[#072644] dark:text-white flex items-center gap-2">
              <Key className="w-4 h-4 text-[#0F4C81] dark:text-[#9AE61C]" />
              <span>Emergency Backup Codes</span>
            </h4>
            <button
              type="button"
              onClick={() => setShowBackupCodes(!showBackupCodes)}
              className="text-xs text-[#0F4C81] dark:text-[#9AE61C] font-bold hover:underline cursor-pointer"
            >
              {showBackupCodes ? 'Hide' : 'Reveal'}
            </button>
          </div>

          <p className="text-xs text-slate-500 dark:text-slate-400">
            Keep these one-time recovery codes safe in case you lose mobile phone access.
          </p>

          {showBackupCodes ? (
            <div className="grid grid-cols-2 gap-1.5 p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 font-mono text-xs font-bold text-[#072644] dark:text-white">
              {backupCodes.map((code, idx) => (
                <div
                  key={idx}
                  className="bg-white dark:bg-[#0A1F36] p-1.5 rounded border border-slate-200 dark:border-slate-700 text-center"
                >
                  {code}
                </div>
              ))}
            </div>
          ) : (
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-dashed border-slate-300 dark:border-slate-700 text-center text-xs text-slate-400 font-mono">
              [ 5 Backup Codes Protected ]
            </div>
          )}
        </div>
      </div>
      )}

      {/* SESSIONS, GEO MINI MAP & TRUSTED DEVICES SECTION */}
      {showSection('sessions') && (
      <div className="space-y-3.5 sm:space-y-5">
      {/* Session Manager & Active Devices */}
      <div id="session-manager-section" className="space-y-3 sm:space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-sm font-extrabold text-[#072644] dark:text-white">
                Session Manager &amp; Active Devices
              </h3>
              <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-[#0F4C81]/10 text-[#0F4C81] dark:bg-[#9AE61C]/20 dark:text-[#9AE61C]">
                {sessions.length} Active {sessions.length === 1 ? 'Session' : 'Sessions'}
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Monitor live sessions, inspect the last 5 login IP locations on the mini map, and terminate unauthorized access.
            </p>
          </div>

          {sessions.length > 1 && (
            <button
              type="button"
              onClick={handleLogoutOtherDevices}
              className="min-h-[40px] px-3 py-1.5 rounded-lg border border-red-200 dark:border-red-900/60 hover:bg-red-50 dark:hover:bg-red-950/40 text-red-600 dark:text-rose-400 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer self-start sm:self-center"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Log Out All Other Devices</span>
            </button>
          )}
        </div>

        {/* Mini Map Visualization for Last 5 IP Login Locations */}
        <SessionLocationMiniMap
          locations={loginLocations}
          blockedIps={blockedIps}
          onBlockIp={handleBlockSuspiciousIp}
          onTrustLocation={handleTrustLocation}
          onTerminateLinkedSession={handleTerminateSession}
          activeSessionIds={sessions.map((s) => s.id)}
        />

        <div className="divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden bg-white dark:bg-[#071626]/70">
          {sessions.map((sess) => (
            <div
              key={sess.id}
              className="p-3 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3 text-xs"
            >
              <div className="flex items-center gap-3">
                <div
                  className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                    sess.isCurrent
                      ? 'bg-[#84CC16]/20 text-[#65A30D]'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {sess.device.includes('iPhone') ? (
                    <Smartphone className="w-5 h-5" />
                  ) : (
                    <Laptop className="w-5 h-5" />
                  )}
                </div>

                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-bold text-[#072644] dark:text-white">{sess.device}</span>
                    {sess.isCurrent && (
                      <span className="px-2 py-0.5 rounded-full bg-[#84CC16]/20 text-[#65A30D] dark:text-[#84CC16] font-extrabold text-[10px]">
                        Current Device
                      </span>
                    )}
                  </div>
                  <div className="text-slate-500 dark:text-slate-400 text-[11px] mt-0.5">
                    {sess.browser} • {sess.location} • IP:{' '}
                    <span className="font-mono tabular-nums">{sess.ipAddress}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-3">
                <span className="text-slate-400 font-medium">{sess.lastActive}</span>
                {!sess.isCurrent && (
                  <button
                    type="button"
                    id={`btn-terminate-session-${sess.id}`}
                    onClick={() => handleTerminateSession(sess.id)}
                    className="px-2.5 py-1 rounded-lg border border-red-200 dark:border-red-900/60 hover:bg-red-50 dark:hover:bg-red-950/40 text-red-600 dark:text-rose-400 text-[11px] font-bold transition-colors cursor-pointer"
                  >
                    Terminate Session
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Manage Trusted Devices */}
      <TrustedDevicesCard
        devices={trustedDevices}
        onRevokeDevice={(deviceId) => {
          const target = trustedDevices.find((d) => d.id === deviceId);
          setTrustedDevices((prev) => prev.filter((d) => d.id !== deviceId));
          appendSecurityLog(
            'Trusted Device Access Revoked',
            'security',
            'warning',
            target
              ? `Revoked 30-day bypass token for ${target.name} (${target.location}).`
              : `Revoked trusted device ${deviceId}.`
          );
        }}
      />
      </div>
      )}

      {/* ACCESS POLICIES & BRANCH RBAC SECTION */}
      {showSection('policies') && (
      <div className="space-y-3.5 sm:space-y-5">
      {/* Access Policies: Session Timeout Slider, Brute-Force Cooldown, IP Whitelisting, Account Freeze */}
      <AccessPoliciesCard
        sessionTimeoutMinutes={activeTimeoutMinutes}
        onSessionTimeoutChange={handleSessionTimeoutUpdate}
        onTriggerIdleDemo={onTriggerIdleDemo}
        maxFailedAttempts={maxFailedAttempts}
        onMaxFailedAttemptsChange={(attempts) => {
          setMaxFailedAttempts(attempts);
          appendSecurityLog(
            `Max Failed Login Attempts Updated (${attempts} Tries)`,
            'settings',
            'success',
            `Accounts lock after ${attempts} consecutive failed sign-in attempts.`
          );
          toast.info('Lockout Threshold Updated', `Max failed attempts set to ${attempts}.`);
        }}
        cooldownMinutes={cooldownMinutes}
        onCooldownMinutesChange={(mins) => {
          setCooldownMinutes(mins);
          appendSecurityLog(
            `Lockout Cooldown Duration Set (${mins} min)`,
            'settings',
            'success',
            `Automatic brute-force lockout cooldown updated to ${mins} minutes.`
          );
          toast.info('Cooldown Duration Updated', `Lockout cooldown set to ${mins} minutes.`);
        }}
        ipWhitelistEnabled={ipWhitelistEnabled}
        onToggleIpWhitelist={(enabled) => {
          setIpWhitelistEnabled(enabled);
          appendSecurityLog(
            enabled ? 'IP Whitelisting Enabled' : 'IP Whitelisting Disabled',
            'settings',
            enabled ? 'success' : 'warning',
            enabled
              ? `${whitelistedIps.length} trusted IP addresses/subnets enforced.`
              : 'IP allow-list restrictions lifted.'
          );
          toast.info(
            enabled ? 'IP Whitelisting Active' : 'IP Whitelisting Disabled',
            enabled
              ? `Only ${whitelistedIps.length} whitelisted IP(s) permitted for admin actions.`
              : 'Access permitted from any validated geographic IP.'
          );
        }}
        whitelistedIps={whitelistedIps}
        onAddWhitelistedIp={(ip) => {
          setWhitelistedIps((prev) => [...prev, ip]);
          appendSecurityLog(
            'IP Added to Whitelist',
            'settings',
            'success',
            `Allowed ${ip} for branch & treasury operations.`,
            ip
          );
          toast.success('IP Added to Allow-List', `${ip} is now whitelisted.`);
        }}
        onRemoveWhitelistedIp={(ip) => {
          setWhitelistedIps((prev) => prev.filter((item) => item !== ip));
          appendSecurityLog(
            'IP Removed from Whitelist',
            'settings',
            'warning',
            `Removed ${ip} from trusted allow-list.`,
            ip
          );
          toast.info('IP Removed', `${ip} removed from allow-list.`);
        }}
        isAccountFrozen={isAccountFrozen}
        onToggleAccountFreeze={(frozen) => {
          setIsAccountFrozen(frozen);
          appendSecurityLog(
            frozen ? 'Account Temporarily Frozen' : 'Account Unfrozen After Email Verification',
            'security',
            frozen ? 'alert' : 'success',
            frozen
              ? 'All logins and non-admin token refreshes halted.'
              : `Identity re-verified via ${userEmail}; normal access restored.`
          );
          if (frozen) {
            toast.error(
              'Account Frozen',
              'Emergency freeze enabled. Email re-verification is required to unlock access.'
            );
          } else {
            toast.success(
              'Account Unlocked',
              'Email verification confirmed. Full workspace access restored.'
            );
          }
        }}
        userEmail={userEmail}
      />

      {/* Enterprise Branch Security Tools: Force Rotation & Granular RBAC Matrix */}
      <BranchSecurityAdminCard
        isAdmin={isAdmin}
        onAuditLog={(evt, det, st) =>
          appendSecurityLog(evt, 'settings', st || 'success', det)
        }
      />
      </div>
      )}

      {/* ACTIVITY LOG SECTION */}
      {showSection('activity') && (
        <SecurityActivityLog
          logs={securityLogs}
          notificationPrefs={activityNotifPrefs}
          onToggleNotification={(category, enabled, notificationLabel) => {
            const nextPrefs = { ...activityNotifPrefs, [category]: enabled };
            setActivityNotifPrefs(nextPrefs);
            try {
              localStorage.setItem('msmebooks_activity_log_alerts_v1', JSON.stringify(nextPrefs));
            } catch {
              // Ignore storage quota errors
            }

            if (category === 'login') {
              setLoginNotifPrefs((prev) => ({
                ...prev,
                emailSuspicious: enabled,
                inAppSuspicious: enabled,
              }));
            } else if (category === 'password') {
              setLoginNotifPrefs((prev) => ({
                ...prev,
                emailPasswordChanges: enabled,
                inAppPasswordChanges: enabled,
              }));
            }

            toast.info(
              enabled ? 'Alert Notification Enabled' : 'Alert Notification Muted',
              `"${notificationLabel}" ${enabled ? 'enabled' : 'disabled'}.`
            );
            appendSecurityLog(
              `Activity Alert ${enabled ? 'Enabled' : 'Disabled'}`,
              'settings',
              'success',
              `${notificationLabel} switched ${enabled ? 'ON' : 'OFF'} from Security Activity Log.`
            );
          }}
        />
      )}
      </div>

      {/* Mobile Bottom-Nav Bar for Security Settings */}
      <nav
        aria-label="Mobile security settings navigation"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-[#0A1F36]/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 grid grid-cols-5 h-16 shadow-lg"
      >
        <button
          type="button"
          id="mobile-security-nav-menu"
          onClick={() => {
            setMobileDetailOpen(false);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className={`flex flex-col items-center justify-center gap-0.5 min-h-[44px] text-[10px] font-bold transition-colors cursor-pointer ${
            !mobileDetailOpen
              ? 'text-[#0F4C81] dark:text-[#84CC16]'
              : 'text-slate-500 dark:text-slate-400'
          }`}
        >
          <LayoutGrid className="w-4 h-4" />
          <span>Menu</span>
        </button>

        {[
          { id: 'overview' as const, label: 'Overview', icon: ShieldCheck },
          { id: 'password' as const, label: 'Password', icon: KeyRound },
          { id: 'authentication' as const, label: '2FA', icon: Key },
          { id: 'sessions' as const, label: 'Sessions', icon: Globe },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = mobileDetailOpen && activeSection === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              id={`mobile-security-nav-${tab.id}`}
              onClick={() => handleSelectSection(tab.id, true)}
              className={`flex flex-col items-center justify-center gap-0.5 min-h-[44px] text-[10px] font-bold transition-colors cursor-pointer ${
                isActive
                  ? 'text-[#0F4C81] dark:text-[#84CC16]'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Interactive Password Change Modal */}
      <ChangePasswordModal
        isOpen={isPasswordModalOpen}
        onClose={() => setIsPasswordModalOpen(false)}
        onPasswordChanged={handlePasswordChanged}
        userEmail={userEmail}
      />

      {/* Interactive Pattern Lock 2FA Configuration & Test Modal */}
      <PatternLockModal
        isOpen={isPatternModalOpen}
        onClose={() => setIsPatternModalOpen(false)}
        savedPattern={savedPattern}
        onSavePattern={handleSavePattern}
        onClearPattern={handleClearPattern}
        showTrail={showPatternTrail}
        onToggleShowTrail={setShowPatternTrail}
        hapticEnabled={patternHapticEnabled}
        onToggleHaptic={setPatternHapticEnabled}
        initialTab={patternModalTab}
      />
    </div>
  );
};
