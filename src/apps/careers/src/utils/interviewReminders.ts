import {
  InterviewReminderDispatchEventDetail,
  InterviewReminderSettings,
  PushPermissionState,
  ReminderChannel,
  ScheduledInterviewReminder,
} from '../types/interviewReminder';

export const REMINDER_SETTINGS_STORAGE_KEY = 'msmebooks_interview_reminder_prefs';
export const REMINDER_QUEUE_STORAGE_KEY = 'msmebooks_interview_reminders_queue';
export const REMINDER_EVENT_UPDATED = 'msmebooks_interview_reminders_updated';
export const REMINDER_EVENT_ALERT = 'msmebooks_interview_reminder_alert';

export const DEFAULT_INTERVIEW_REMINDER_SETTINGS: InterviewReminderSettings = {
  enabled: false,
  channel: 'both',
  phoneNumber: '',
  leadMinutes: 60,
  updatedAt: new Date().toISOString(),
};

export function sanitizeReminderId(rawId: string): string {
  const cleaned = rawId.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 120);
  return cleaned || `rem_${Date.now()}`;
}

export function getPushPermissionStatus(): PushPermissionState {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  return Notification.permission as PushPermissionState;
}

export async function requestBrowserPushPermission(): Promise<PushPermissionState> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  if (Notification.permission === 'granted') {
    return 'granted';
  }
  try {
    const permission = await Notification.requestPermission();
    return permission as PushPermissionState;
  } catch {
    return getPushPermissionStatus();
  }
}

export function isValidSmsPhoneNumber(phone: string): boolean {
  const digits = phone.replace(/\D/g, '');
  return digits.length >= 7 && digits.length <= 16;
}

export function readStoredReminderSettings(fallbackPhone?: string): InterviewReminderSettings {
  try {
    const raw = window.localStorage.getItem(REMINDER_SETTINGS_STORAGE_KEY);
    if (!raw) {
      return {
        ...DEFAULT_INTERVIEW_REMINDER_SETTINGS,
        phoneNumber: fallbackPhone || '',
      };
    }
    const parsed = JSON.parse(raw) as Partial<InterviewReminderSettings>;
    return {
      enabled: Boolean(parsed.enabled),
      channel:
        parsed.channel === 'push' || parsed.channel === 'sms' || parsed.channel === 'both'
          ? parsed.channel
          : 'both',
      phoneNumber:
        typeof parsed.phoneNumber === 'string' && parsed.phoneNumber.trim()
          ? parsed.phoneNumber.trim()
          : fallbackPhone || '',
      leadMinutes: 60,
      updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : new Date().toISOString(),
    };
  } catch {
    return {
      ...DEFAULT_INTERVIEW_REMINDER_SETTINGS,
      phoneNumber: fallbackPhone || '',
    };
  }
}

export function saveStoredReminderSettings(settings: InterviewReminderSettings): void {
  try {
    window.localStorage.setItem(REMINDER_SETTINGS_STORAGE_KEY, JSON.stringify(settings));
    window.dispatchEvent(new Event(REMINDER_EVENT_UPDATED));
  } catch {
    // Ignore storage quota issues
  }
}

export function readStoredReminderQueue(): ScheduledInterviewReminder[] {
  try {
    const raw = window.localStorage.getItem(REMINDER_QUEUE_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveStoredReminderQueue(queue: ScheduledInterviewReminder[]): void {
  try {
    window.localStorage.setItem(REMINDER_QUEUE_STORAGE_KEY, JSON.stringify(queue));
    window.dispatchEvent(new Event(REMINDER_EVENT_UPDATED));
  } catch {
    // Ignore storage quota issues
  }
}

export function buildFirestoreReminderPayload(
  reminder: ScheduledInterviewReminder,
  uid: string
): Record<string, unknown> {
  const payload: Record<string, unknown> = {
    id: sanitizeReminderId(reminder.id),
    userId: uid,
    interviewId: String(reminder.interviewId).slice(0, 128),
    jobTitle: String(reminder.jobTitle || 'Interview').slice(0, 256),
    companyName: String(reminder.companyName || 'MsmeBooks').slice(0, 128),
    interviewStartIso: String(reminder.interviewStartIso).slice(0, 64),
    remindAtIso: String(reminder.remindAtIso).slice(0, 64),
    channel: reminder.channel,
    leadMinutes: 60,
    status: reminder.status,
    updatedAt: String(reminder.updatedAt || new Date().toISOString()).slice(0, 64),
  };

  if (reminder.phoneNumber && reminder.phoneNumber.trim()) {
    payload.phoneNumber = reminder.phoneNumber.trim().slice(0, 32);
  }
  if (reminder.sentAtIso) {
    payload.sentAtIso = String(reminder.sentAtIso).slice(0, 64);
  }
  if (reminder.deliverySummary) {
    payload.deliverySummary = String(reminder.deliverySummary).slice(0, 512);
  }
  if (reminder.meetingUrl) {
    payload.meetingUrl = String(reminder.meetingUrl).slice(0, 512);
  }

  return payload;
}

export interface RawBookedInterview {
  id: string;
  jobTitle?: string;
  companyName?: string;
  interviewDate?: string;
  meetingType?: string;
  meetingUrl?: string;
}

export function readBookedInterviewsFromStorage(): RawBookedInterview[] {
  try {
    const raw = window.localStorage.getItem('msmebooks_candidate_interviews');
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function buildInterviewReminderQueue(
  interviews: RawBookedInterview[],
  settings: InterviewReminderSettings,
  existingQueue: ScheduledInterviewReminder[],
  userId: string,
  fallbackTargetRole?: string
): ScheduledInterviewReminder[] {
  const nowMs = Date.now();
  const normalizedList: RawBookedInterview[] = [...interviews];

  // Ensure the candidate's default confirmed Technical Screening Call is also tracked if no booked interviews exist
  if (normalizedList.length === 0) {
    const defaultStartIso = new Date(nowMs + (3 * 24 + 5) * 60 * 60 * 1000).toISOString();
    normalizedList.push({
      id: 'default-confirmed-screening',
      jobTitle: fallbackTargetRole || 'Senior Full-Stack Engineer',
      companyName: 'MsmeBooks Technologies',
      interviewDate: defaultStartIso,
      meetingType: 'Technical Screening Call',
      meetingUrl: 'https://meet.google.com/msme-arch-panel',
    });
  }

  const existingByInterviewKey = new Map<string, ScheduledInterviewReminder>();
  for (const existing of existingQueue) {
    existingByInterviewKey.set(
      `${existing.interviewId}__${existing.interviewStartIso}`,
      existing
    );
  }

  const nextQueue: ScheduledInterviewReminder[] = [];

  for (const item of normalizedList) {
    if (!item.interviewDate) continue;
    const startMs = new Date(item.interviewDate).getTime();
    if (Number.isNaN(startMs) || startMs <= nowMs) continue;

    const remindAtMs = startMs - 60 * 60 * 1000;
    const remindAtIso = new Date(remindAtMs).toISOString();
    const reminderId = sanitizeReminderId(`rem_${item.id}`);
    const matchKey = `${item.id}__${item.interviewDate}`;
    const prev = existingByInterviewKey.get(matchKey);

    nextQueue.push({
      id: reminderId,
      userId: userId || 'local-user',
      interviewId: item.id,
      jobTitle: item.jobTitle || item.meetingType || 'Scheduled Interview',
      companyName: item.companyName || 'MsmeBooks',
      interviewStartIso: item.interviewDate,
      remindAtIso,
      channel: settings.channel,
      phoneNumber: settings.phoneNumber || prev?.phoneNumber,
      leadMinutes: 60,
      status: settings.enabled
        ? prev?.status === 'sent'
          ? 'sent'
          : 'scheduled'
        : 'cancelled',
      sentAtIso: prev?.sentAtIso,
      deliverySummary: prev?.deliverySummary,
      meetingUrl: item.meetingUrl,
      updatedAt: new Date().toISOString(),
    });
  }

  return nextQueue.sort(
    (a, b) => new Date(a.interviewStartIso).getTime() - new Date(b.interviewStartIso).getTime()
  );
}

export async function syncInterviewRemindersWithServer(params: {
  candidateName: string;
  candidateEmail: string;
  settings: InterviewReminderSettings;
  reminders: ScheduledInterviewReminder[];
}): Promise<{
  success: boolean;
  scheduledCount?: number;
  smsGatewayMode?: 'twilio' | 'sandbox';
  message?: string;
}> {
  try {
    const res = await fetch('/api/interview-reminders/sync', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      return { success: false, message: err?.error || 'Failed to sync reminders with server.' };
    }
    return await res.json();
  } catch (err: any) {
    return { success: false, message: err?.message || 'Network error while syncing reminders.' };
  }
}

export async function deliverInterviewReminderNotification(params: {
  reminder: ScheduledInterviewReminder;
  settings: InterviewReminderSettings;
  candidateName: string;
  candidateEmail: string;
  isTest?: boolean;
}): Promise<InterviewReminderDispatchEventDetail> {
  const { reminder, settings, candidateName, candidateEmail, isTest = false } = params;
  const channel: ReminderChannel = settings.channel;
  const channelsDelivered: ('push' | 'sms')[] = [];

  const formattedStart = new Date(reminder.interviewStartIso).toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'UTC',
  });

  const title = isTest
    ? `Test 1h Reminder: ${reminder.jobTitle}`
    : `Interview in 1 Hour: ${reminder.jobTitle}`;
  const body = `Your interview with ${reminder.companyName} starts at ${formattedStart} UTC. Join on time via your meeting link.`;

  // 1. Browser Push Notification (when enabled & granted)
  if (channel === 'push' || channel === 'both') {
    if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
      try {
        const notification = new Notification(title, {
          body,
          tag: `msme-interview-${reminder.id}`,
        });
        if (reminder.meetingUrl) {
          notification.onclick = () => {
            window.focus();
            notification.close();
          };
        }
      } catch {
        // Fallback to in-app push alert banner
      }
    }
    channelsDelivered.push('push');
  }

  let smsDeliveryNote = '';
  // 2. Backend SMS / Push Dispatch API
  if (channel === 'sms' || channel === 'both') {
    try {
      const res = await fetch('/api/interview-reminders/dispatch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reminderId: reminder.id,
          candidateName,
          candidateEmail,
          phoneNumber: settings.phoneNumber || reminder.phoneNumber,
          channel,
          jobTitle: reminder.jobTitle,
          companyName: reminder.companyName,
          interviewStartIso: reminder.interviewStartIso,
          meetingUrl: reminder.meetingUrl,
          isTest,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data?.success) {
        channelsDelivered.push('sms');
        smsDeliveryNote = data.deliverySummary || `SMS reminder dispatched to ${settings.phoneNumber}`;
      }
    } catch {
      // Non-fatal fallback
    }
  }

  const deliveryMessage =
    smsDeliveryNote ||
    (channelsDelivered.includes('push')
      ? `Push notification triggered for ${reminder.jobTitle} (${reminder.companyName}).`
      : `Reminder queued for ${reminder.jobTitle}.`);

  const updatedReminder: ScheduledInterviewReminder = {
    ...reminder,
    status: isTest ? reminder.status : 'sent',
    sentAtIso: new Date().toISOString(),
    deliverySummary: deliveryMessage,
    updatedAt: new Date().toISOString(),
  };

  const detail: InterviewReminderDispatchEventDetail = {
    reminder: updatedReminder,
    isTest,
    channelsDelivered,
    deliveryMessage,
  };

  if (typeof window !== 'undefined') {
    window.dispatchEvent(
      new CustomEvent<InterviewReminderDispatchEventDetail>(REMINDER_EVENT_ALERT, {
        detail,
      })
    );
  }

  return detail;
}

let isCheckingDueReminders = false;

export async function checkAndDispatchDueInterviewReminders(params: {
  candidateName: string;
  candidateEmail: string;
  userId: string;
  onReminderMarkedSent?: (updated: ScheduledInterviewReminder) => Promise<void> | void;
}): Promise<void> {
  if (isCheckingDueReminders) return;
  isCheckingDueReminders = true;

  try {
    const settings = readStoredReminderSettings();
    if (!settings.enabled) return;

    const queue = readStoredReminderQueue();
    if (queue.length === 0) return;

    const nowMs = Date.now();
    const sixtyMinutesMs = 60 * 60 * 1000;
    let changed = false;

    const nextQueue = [...queue];

    for (let i = 0; i < nextQueue.length; i++) {
      const rem = nextQueue[i];
      if (rem.status !== 'scheduled') continue;

      const startMs = new Date(rem.interviewStartIso).getTime();
      if (Number.isNaN(startMs) || startMs <= nowMs) continue;

      const msUntilStart = startMs - nowMs;
      // Trigger automatically once within 60 minutes (1 hour) of scheduled start
      if (msUntilStart <= sixtyMinutesMs) {
        const result = await deliverInterviewReminderNotification({
          reminder: rem,
          settings,
          candidateName: params.candidateName,
          candidateEmail: params.candidateEmail,
          isTest: false,
        });
        nextQueue[i] = {
          ...result.reminder,
          userId: params.userId || result.reminder.userId,
        };
        changed = true;
        if (params.onReminderMarkedSent) {
          await params.onReminderMarkedSent(nextQueue[i]);
        }
      }
    }

    if (changed) {
      saveStoredReminderQueue(nextQueue);
    }
  } finally {
    isCheckingDueReminders = false;
  }
}
