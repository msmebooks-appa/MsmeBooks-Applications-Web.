import { MerchantAlert, AlertSeverity } from '../types';

export type DesktopNotificationPermission = 'granted' | 'denied' | 'default' | 'unsupported';

/**
 * Check if the browser supports the HTML5 Notifications API
 */
export const isDesktopNotificationSupported = (): boolean => {
  return typeof window !== 'undefined' && 'Notification' in window;
};

/**
 * Check whether the app is currently running inside an iframe (e.g. AI Studio preview)
 */
export const isRunningInIframe = (): boolean => {
  try {
    return window.self !== window.top;
  } catch {
    return true;
  }
};

/**
 * Current notification permission state
 */
export const getDesktopNotificationPermission = (): DesktopNotificationPermission => {
  if (!isDesktopNotificationSupported()) {
    return 'unsupported';
  }
  try {
    return Notification.permission as DesktopNotificationPermission;
  } catch {
    return 'unsupported';
  }
};

/**
 * Safely request notification permission from the user/browser
 */
export const requestDesktopNotificationPermission = async (): Promise<DesktopNotificationPermission> => {
  if (!isDesktopNotificationSupported()) {
    return 'unsupported';
  }

  try {
    // Handle both Promise-based and legacy callback-based permission requests
    const permission = await new Promise<NotificationPermission>((resolve) => {
      try {
        const result = Notification.requestPermission((status) => {
          if (status) resolve(status);
        });
        if (result && typeof result.then === 'function') {
          result.then(resolve).catch(() => resolve(Notification.permission));
        }
      } catch (err) {
        console.warn('Notification.requestPermission error (likely sandboxed iframe):', err);
        resolve(Notification.permission);
      }
    });

    return permission as DesktopNotificationPermission;
  } catch (e) {
    console.warn('Failed to request desktop notification permission:', e);
    return getDesktopNotificationPermission();
  }
};

/**
 * Generate a crisp SVG Data URI to serve as the native desktop notification icon
 */
const generateNotificationIconSvg = (severity: AlertSeverity): string => {
  const bg = severity === 'critical' ? '#E11D48' : severity === 'warning' ? '#D97706' : '#0F4C81';
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 128 128">
      <rect width="128" height="128" rx="28" fill="${bg}"/>
      <rect x="24" y="20" width="80" height="88" rx="14" fill="#FFFFFF" stroke="#0F172A" stroke-width="4"/>
      <rect x="36" y="32" width="56" height="32" rx="6" fill="#0F4C81"/>
      <circle cx="48" cy="80" r="5" fill="#0F172A"/>
      <circle cx="64" cy="80" r="5" fill="#0F172A"/>
      <circle cx="80" cy="80" r="5" fill="#0F172A"/>
      <circle cx="48" cy="94" r="5" fill="#0F172A"/>
      <circle cx="64" cy="94" r="5" fill="#84CC16"/>
      <circle cx="80" cy="94" r="5" fill="#E11D48"/>
      <path d="M96 20 L118 42 L112 48 L90 26 Z" fill="#84CC16"/>
    </svg>
  `.trim();
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
};

/**
 * Tab title flasher for background tabs
 */
let titleFlasherInterval: number | null = null;
let savedOriginalTitle = '';

export const startTabTitleFlash = (alertMessage: string) => {
  if (typeof document === 'undefined') return;

  // If already flashing, clear previous to avoid duplicates
  if (titleFlasherInterval) {
    clearInterval(titleFlasherInterval);
    titleFlasherInterval = null;
  }

  if (!savedOriginalTitle) {
    savedOriginalTitle = document.title || 'MsmeBooks PayTerminal';
  }

  let toggle = false;
  titleFlasherInterval = window.setInterval(() => {
    document.title = toggle
      ? `🚨 [ALERT] ${alertMessage.slice(0, 30)}...`
      : `⚠️ ${savedOriginalTitle}`;
    toggle = !toggle;
  }, 1000);

  // Auto-stop when window/tab is focused
  const onWindowFocus = () => {
    stopTabTitleFlash();
    window.removeEventListener('focus', onWindowFocus);
  };
  window.addEventListener('focus', onWindowFocus);
};

export const stopTabTitleFlash = () => {
  if (titleFlasherInterval) {
    clearInterval(titleFlasherInterval);
    titleFlasherInterval = null;
  }
  if (savedOriginalTitle && typeof document !== 'undefined') {
    document.title = savedOriginalTitle;
  }
};

/**
 * Push native desktop notification for a critical merchant alert
 */
export const pushDesktopNotification = (
  alert: MerchantAlert,
  onNotificationClick?: () => void
): Notification | null => {
  if (!isDesktopNotificationSupported()) return null;

  // Flash tab title if document is hidden or inactive
  if (typeof document !== 'undefined' && document.hidden) {
    startTabTitleFlash(alert.title);
  }

  // Check permission
  if (Notification.permission !== 'granted') {
    return null;
  }

  try {
    let title = alert.title;
    let body = alert.message;

    if (alert.category === 'terminal_offline') {
      title = `🚨 Terminal Offline: ${alert.terminalName || alert.terminalId} (${alert.branch || 'Branch'})`;
      body = `Heartbeat connection lost. Acquiring link disconnected. Click to inspect & reconnect terminal.`;
    } else if (alert.category === 'low_battery') {
      title = `⚠️ Critical Low Battery (8%): ${alert.terminalName || alert.terminalId}`;
      body = `Shutdown imminent during customer checkout. Click to view charging status.`;
    } else if (alert.category === 'unusual_activity') {
      title = `🛡️ Security Alert: Unusual Card Velocity (${alert.terminalId})`;
      body = `Multiple rapid card declines flagged. Click to trigger emergency terminal lock.`;
    }

    const iconUrl = generateNotificationIconSvg(alert.severity);

    const notification = new Notification(title, {
      body,
      icon: iconUrl,
      badge: iconUrl,
      tag: `terminal-alert-${alert.terminalId || alert.id}`,
      requireInteraction: alert.severity === 'critical', // Stays visible until user clicks or dismisses
      silent: false,
    });

    notification.onclick = (e) => {
      e.preventDefault();
      try {
        window.focus();
      } catch {
        // Window focus may be restricted in some browsers
      }
      stopTabTitleFlash();
      if (onNotificationClick) {
        onNotificationClick();
      }
      notification.close();
    };

    return notification;
  } catch (err) {
    console.warn('Native desktop notification dispatch error:', err);
    return null;
  }
};
