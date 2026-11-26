import React, { useState, useEffect, useMemo } from 'react';
import {
  Calendar,
  Clock,
  Video,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  ExternalLink,
  CalendarCheck2,
  Building2,
  UserCheck,
  Sparkles,
  LogOut,
  X,
  Loader2,
  ShieldCheck,
  BellRing,
  Smartphone,
  Send,
} from 'lucide-react';
import {
  connectGoogleCalendar,
  clearCalendarAccessToken,
  fetchUpcomingCalendarEvents,
  createGoogleCalendarInterviewEvent,
  getCalendarAccessToken,
  getConnectedCalendarEmail,
  initCalendarAuthListener,
  GoogleCalendarEventItem,
} from '../lib/googleCalendar';
import { AddToCalendarButton } from './AddToCalendarButton';
import { useAuth } from '../context/AuthContext';
import {
  InterviewReminderSettings,
  PushPermissionState,
  ReminderChannel,
  ScheduledInterviewReminder,
} from '../types/interviewReminder';
import {
  buildInterviewReminderQueue,
  deliverInterviewReminderNotification,
  getPushPermissionStatus,
  isValidSmsPhoneNumber,
  readStoredReminderQueue,
  readStoredReminderSettings,
  requestBrowserPushPermission,
  saveStoredReminderSettings,
  syncInterviewRemindersWithServer,
} from '../utils/interviewReminders';

export interface RecruiterTimeSlot {
  id: string;
  startIso: string;
  endIso: string;
  label: string;
  dateLabel: string;
  interviewerTitle: string;
}

export interface RecruiterPublishedOpening {
  id: string;
  jobId: string;
  jobTitle: string;
  companyName: string;
  stage: string;
  durationMinutes: number;
  recruiterName: string;
  meetingFormat: string;
  meetingUrl: string;
  slots: RecruiterTimeSlot[];
}

interface BookedInterviewRecord {
  id: string;
  openingId?: string;
  slotId?: string;
  jobId: string;
  jobTitle: string;
  companyName: string;
  interviewDate: string;
  endIso?: string;
  meetingType: string;
  interviewerName: string;
  meetingUrl: string;
  googleEventId?: string;
  googleEventLink?: string;
  syncedWithGoogle?: boolean;
}

interface InterviewSchedulerPanelProps {
  candidateName: string;
  candidateEmail: string;
  candidatePhone?: string;
  targetRole?: string;
}

function buildUpcomingSlot(daysOffset: number, utcHour: number, durationMinutes: number) {
  const start = new Date();
  start.setUTCDate(start.getUTCDate() + daysOffset);
  start.setUTCHours(utcHour, 0, 0, 0);
  // Ensure slots stay on weekdays if they land on weekend
  const day = start.getUTCDay();
  if (day === 0) start.setUTCDate(start.getUTCDate() + 1);
  if (day === 6) start.setUTCDate(start.getUTCDate() + 2);

  const end = new Date(start.getTime() + durationMinutes * 60 * 1000);
  const dateLabel = start.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });
  const timeLabel = `${String(start.getUTCHours()).padStart(2, '0')}:00–${String(end.getUTCHours()).padStart(2, '0')}:${String(end.getUTCMinutes()).padStart(2, '0')} UTC`;

  return {
    startIso: start.toISOString(),
    endIso: end.toISOString(),
    dateLabel,
    label: `${dateLabel} · ${timeLabel}`,
  };
}

function generateRecruiterOpenings(targetRole?: string): RecruiterPublishedOpening[] {
  const primaryRole = targetRole || 'Senior Full-Stack Engineer';
  return [
    {
      id: 'open-msme-tech',
      jobId: 'job-msme-001',
      jobTitle: primaryRole,
      companyName: 'MsmeBooks Technologies',
      stage: 'Round 2 · Architecture & Technical Deep Dive',
      durationMinutes: 45,
      recruiterName: 'Adaobi Vance (Head of Engineering Talent)',
      meetingFormat: 'Google Meet Video',
      meetingUrl: 'https://meet.google.com/msme-arch-panel',
      slots: [
        { id: 'msme-s1', ...buildUpcomingSlot(2, 10, 45), interviewerTitle: 'Principal Systems Architect' },
        { id: 'msme-s2', ...buildUpcomingSlot(2, 14, 45), interviewerTitle: 'Staff Backend Engineer' },
        { id: 'msme-s3', ...buildUpcomingSlot(3, 11, 45), interviewerTitle: 'Principal Systems Architect' },
        { id: 'msme-s4', ...buildUpcomingSlot(4, 15, 45), interviewerTitle: 'VP Engineering' },
      ],
    },
    {
      id: 'open-kuda-pos',
      jobId: 'job-msme-002',
      jobTitle: 'Lead Cloud & Payments Integration Engineer',
      companyName: 'Kuda POS & Retail Systems',
      stage: 'Round 1 · Recruiter & Hiring Manager Sync',
      durationMinutes: 30,
      recruiterName: 'Amara Nwosu (Lead Talent Partner)',
      meetingFormat: 'Google Meet Video',
      meetingUrl: 'https://meet.google.com/kuda-talent-sync',
      slots: [
        { id: 'kuda-s1', ...buildUpcomingSlot(1, 13, 30), interviewerTitle: 'Engineering Manager' },
        { id: 'kuda-s2', ...buildUpcomingSlot(3, 9, 30), interviewerTitle: 'Lead Talent Partner' },
        { id: 'kuda-s3', ...buildUpcomingSlot(5, 16, 30), interviewerTitle: 'Engineering Manager' },
      ],
    },
    {
      id: 'open-finserve-exec',
      jobId: 'job-msme-005',
      jobTitle: 'Staff Product & Platform Engineer',
      companyName: 'FinServe Africa Partners',
      stage: 'Final Panel · Cross-Functional Leadership',
      durationMinutes: 60,
      recruiterName: 'Kwame Mensah (Principal Search Lead)',
      meetingFormat: 'Google Meet Video',
      meetingUrl: 'https://meet.google.com/finserve-final-loop',
      slots: [
        { id: 'fin-s1', ...buildUpcomingSlot(4, 10, 60), interviewerTitle: 'CTO & Product Lead' },
        { id: 'fin-s2', ...buildUpcomingSlot(6, 14, 60), interviewerTitle: 'CTO & Product Lead' },
        { id: 'fin-s3', ...buildUpcomingSlot(7, 11, 60), interviewerTitle: 'Director of Platform' },
      ],
    },
  ];
}

function findCalendarConflict(
  slotStartIso: string,
  slotEndIso: string,
  calendarEvents: GoogleCalendarEventItem[],
  bookedInterviews: BookedInterviewRecord[]
): { conflictTitle: string; source: 'google' | 'booked' } | null {
  const sStart = new Date(slotStartIso).getTime();
  const sEnd = new Date(slotEndIso).getTime();

  for (const ev of calendarEvents) {
    const eStart = new Date(ev.startIso).getTime();
    const eEnd = new Date(ev.endIso).getTime();
    if (!Number.isNaN(eStart) && !Number.isNaN(eEnd) && sStart < eEnd && sEnd > eStart) {
      return { conflictTitle: ev.summary, source: 'google' };
    }
  }

  for (const booked of bookedInterviews) {
    const bStart = new Date(booked.interviewDate).getTime();
    const bEnd = booked.endIso ? new Date(booked.endIso).getTime() : bStart + 45 * 60 * 1000;
    if (!Number.isNaN(bStart) && sStart < bEnd && sEnd > bStart) {
      return { conflictTitle: `${booked.jobTitle} (${booked.companyName})`, source: 'booked' };
    }
  }

  return null;
}

export const InterviewSchedulerPanel: React.FC<InterviewSchedulerPanelProps> = ({
  candidateName,
  candidateEmail,
  candidatePhone,
  targetRole,
}) => {
  const { user, firebaseUser, updateProfile, userInterviewReminders, saveAllInterviewReminders } = useAuth();
  const openings = useMemo(() => generateRecruiterOpenings(targetRole), [targetRole]);

  const [isGoogleSynced, setIsGoogleSynced] = useState<boolean>(() => Boolean(getCalendarAccessToken()));
  const [syncedEmail, setSyncedEmail] = useState<string | null>(() => getConnectedCalendarEmail());
  const [isConnectingGoogle, setIsConnectingGoogle] = useState<boolean>(false);
  const [isLoadingEvents, setIsLoadingEvents] = useState<boolean>(false);
  const [calendarError, setCalendarError] = useState<string | null>(null);
  const [calendarEvents, setCalendarEvents] = useState<GoogleCalendarEventItem[]>([]);

  const [selectedOpeningId, setSelectedOpeningId] = useState<string>(openings[0].id);
  const [selectedSlotByOpening, setSelectedSlotByOpening] = useState<Record<string, string>>({});

  const [bookedInterviews, setBookedInterviews] = useState<BookedInterviewRecord[]>(() => {
    try {
      const stored = JSON.parse(localStorage.getItem('msmebooks_candidate_interviews') || '[]');
      return Array.isArray(stored) ? stored : [];
    } catch {
      return [];
    }
  });

  // Automated 1-hour Interview Reminder Sync state
  const [reminderSettings, setReminderSettings] = useState<InterviewReminderSettings>(() =>
    user?.interviewReminderSettings
      ? user.interviewReminderSettings
      : readStoredReminderSettings(candidatePhone || user?.phone)
  );
  const [pushPermission, setPushPermission] = useState<PushPermissionState>(() =>
    getPushPermissionStatus()
  );
  const [reminderQueue, setReminderQueue] = useState<ScheduledInterviewReminder[]>(() => {
    const existing = userInterviewReminders.length > 0 ? userInterviewReminders : readStoredReminderQueue();
    return buildInterviewReminderQueue(
      bookedInterviews,
      user?.interviewReminderSettings || readStoredReminderSettings(candidatePhone || user?.phone),
      existing,
      firebaseUser?.uid || user?.id || 'local-user',
      targetRole
    );
  });
  const [isSyncingReminders, setIsSyncingReminders] = useState<boolean>(false);
  const [isSendingTestReminder, setIsSendingTestReminder] = useState<boolean>(false);
  const [reminderStatusBanner, setReminderStatusBanner] = useState<string | null>(null);
  const [reminderError, setReminderError] = useState<string | null>(null);

  // Pending explicit confirmation dialog before mutating user's Google Calendar or confirming booking
  const [pendingConfirmation, setPendingConfirmation] = useState<{
    opening: RecruiterPublishedOpening;
    slot: RecruiterTimeSlot;
    syncToGoogle: boolean;
  } | null>(null);
  const [isBookingInProgress, setIsBookingInProgress] = useState<boolean>(false);
  const [bookingBanner, setBookingBanner] = useState<string | null>(null);

  const loadGoogleEvents = async () => {
    if (!getCalendarAccessToken()) return;
    setIsLoadingEvents(true);
    setCalendarError(null);
    try {
      const now = new Date();
      const max = new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000);
      const events = await fetchUpcomingCalendarEvents(now.toISOString(), max.toISOString());
      setCalendarEvents(events);
      setIsGoogleSynced(true);
      setSyncedEmail(getConnectedCalendarEmail());
    } catch (err: any) {
      setCalendarError(err?.message || 'Could not sync Google Calendar events.');
      if (!getCalendarAccessToken()) {
        setIsGoogleSynced(false);
        setSyncedEmail(null);
      }
    } finally {
      setIsLoadingEvents(false);
    }
  };

  useEffect(() => {
    const unsub = initCalendarAuthListener(
      (fbUser) => {
        setIsGoogleSynced(true);
        setSyncedEmail(fbUser.email || getConnectedCalendarEmail());
      },
      () => {
        if (!getCalendarAccessToken()) {
          setIsGoogleSynced(false);
          setSyncedEmail(null);
          setCalendarEvents([]);
        }
      }
    );

    if (getCalendarAccessToken()) {
      loadGoogleEvents();
    }

    const handleUpdated = () => {
      try {
        const stored = JSON.parse(localStorage.getItem('msmebooks_candidate_interviews') || '[]');
        const list = Array.isArray(stored) ? stored : [];
        setBookedInterviews(list);
      } catch {}
    };
    window.addEventListener('msmebooks_interviews_updated', handleUpdated);

    return () => {
      unsub();
      window.removeEventListener('msmebooks_interviews_updated', handleUpdated);
    };
  }, []);

  // Keep synced reminder queue updated whenever booked interviews or user preferences change
  useEffect(() => {
    const existing = userInterviewReminders.length > 0 ? userInterviewReminders : readStoredReminderQueue();
    const rebuilt = buildInterviewReminderQueue(
      bookedInterviews,
      reminderSettings,
      existing,
      firebaseUser?.uid || user?.id || 'local-user',
      targetRole
    );
    setReminderQueue(rebuilt);
  }, [bookedInterviews, reminderSettings, targetRole, firebaseUser?.uid, user?.id]);

  const persistAndSyncReminders = async (
    nextSettings: InterviewReminderSettings,
    interviewsOverride?: BookedInterviewRecord[],
    quiet?: boolean
  ) => {
    setReminderError(null);
    const uid = firebaseUser?.uid || user?.id || 'local-user';
    const existing = userInterviewReminders.length > 0 ? userInterviewReminders : readStoredReminderQueue();
    const nextQueue = buildInterviewReminderQueue(
      interviewsOverride || bookedInterviews,
      nextSettings,
      existing,
      uid,
      targetRole
    );

    if (
      nextSettings.enabled &&
      (nextSettings.channel === 'sms' || nextSettings.channel === 'both') &&
      !isValidSmsPhoneNumber(nextSettings.phoneNumber)
    ) {
      setReminderError('Enter a valid mobile number (with country code, e.g. +234 803 555 0192) for SMS reminders.');
      setReminderSettings(nextSettings);
      saveStoredReminderSettings(nextSettings);
      setReminderQueue(nextQueue);
      return;
    }

    setIsSyncingReminders(true);
    try {
      setReminderSettings(nextSettings);
      saveStoredReminderSettings(nextSettings);
      setReminderQueue(nextQueue);

      await saveAllInterviewReminders(nextQueue);

      if (user) {
        await updateProfile({
          phone: nextSettings.phoneNumber || user.phone,
          interviewReminderSettings: nextSettings,
        });
      }

      const serverResp = await syncInterviewRemindersWithServer({
        candidateName,
        candidateEmail,
        settings: nextSettings,
        reminders: nextQueue,
      });

      if (!serverResp.success) {
        setReminderError(serverResp.message || 'Unable to sync reminders with server.');
      } else if (!quiet) {
        setReminderStatusBanner(
          nextSettings.enabled
            ? `Synced ${nextQueue.length} upcoming interview reminder${nextQueue.length === 1 ? '' : 's'} — ${
                nextSettings.channel === 'both'
                  ? 'Push Notification & SMS'
                  : nextSettings.channel === 'sms'
                  ? 'SMS'
                  : 'Push Notification'
              } will trigger 1 hour prior.`
            : 'Interview reminder syncing paused.'
        );
        setTimeout(() => setReminderStatusBanner(null), 5000);
      }
    } finally {
      setIsSyncingReminders(false);
    }
  };

  const handleToggleSyncReminders = async () => {
    const nextEnabled = !reminderSettings.enabled;

    // Request browser push permission immediately on user interaction if using push
    if (
      nextEnabled &&
      (reminderSettings.channel === 'push' || reminderSettings.channel === 'both') &&
      getPushPermissionStatus() === 'default'
    ) {
      const perm = await requestBrowserPushPermission();
      setPushPermission(perm);
    }

    const nextSettings: InterviewReminderSettings = {
      ...reminderSettings,
      enabled: nextEnabled,
      phoneNumber: reminderSettings.phoneNumber || candidatePhone || user?.phone || '',
      leadMinutes: 60,
      updatedAt: new Date().toISOString(),
    };

    await persistAndSyncReminders(nextSettings);
  };

  const handleChannelChange = async (channel: ReminderChannel) => {
    if (
      reminderSettings.enabled &&
      (channel === 'push' || channel === 'both') &&
      getPushPermissionStatus() === 'default'
    ) {
      const perm = await requestBrowserPushPermission();
      setPushPermission(perm);
    }
    const nextSettings: InterviewReminderSettings = {
      ...reminderSettings,
      channel,
      updatedAt: new Date().toISOString(),
    };
    await persistAndSyncReminders(nextSettings);
  };

  const handleEnableBrowserPush = async () => {
    const perm = await requestBrowserPushPermission();
    setPushPermission(perm);
    if (perm === 'granted') {
      setReminderStatusBanner('Browser push notifications enabled for 1-hour interview alerts.');
      setTimeout(() => setReminderStatusBanner(null), 4000);
    } else if (perm === 'denied') {
      setReminderError('Browser push permission is blocked in browser settings; in-app and SMS reminders remain active.');
    }
  };

  const handleSavePhoneForSms = async () => {
    const nextSettings: InterviewReminderSettings = {
      ...reminderSettings,
      updatedAt: new Date().toISOString(),
    };
    await persistAndSyncReminders(nextSettings);
  };

  const handleSendTestReminder = async () => {
    setReminderError(null);
    if (
      (reminderSettings.channel === 'sms' || reminderSettings.channel === 'both') &&
      !isValidSmsPhoneNumber(reminderSettings.phoneNumber)
    ) {
      setReminderError('Please enter a valid mobile number before sending a test SMS reminder.');
      return;
    }

    setIsSendingTestReminder(true);
    try {
      const targetReminder: ScheduledInterviewReminder = reminderQueue[0] || {
        id: 'rem_test_preview',
        userId: firebaseUser?.uid || user?.id || 'local-user',
        interviewId: 'test-preview',
        jobTitle: targetRole || 'Senior Full-Stack Engineer',
        companyName: 'MsmeBooks Technologies',
        interviewStartIso: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
        remindAtIso: new Date().toISOString(),
        channel: reminderSettings.channel,
        phoneNumber: reminderSettings.phoneNumber,
        leadMinutes: 60,
        status: 'scheduled',
        meetingUrl: 'https://meet.google.com/msme-arch-panel',
        updatedAt: new Date().toISOString(),
      };

      const detail = await deliverInterviewReminderNotification({
        reminder: targetReminder,
        settings: reminderSettings,
        candidateName,
        candidateEmail,
        isTest: true,
      });

      setReminderStatusBanner(`Test reminder sent: ${detail.deliveryMessage}`);
      setTimeout(() => setReminderStatusBanner(null), 6000);
    } finally {
      setIsSendingTestReminder(false);
    }
  };

  const handleGoogleSignInSync = async () => {
    setIsConnectingGoogle(true);
    setCalendarError(null);
    try {
      const { user } = await connectGoogleCalendar();
      setIsGoogleSynced(true);
      setSyncedEmail(user.email || null);
      await loadGoogleEvents();
    } catch (err: any) {
      setCalendarError(
        err?.code === 'auth/popup-closed-by-user'
          ? 'Google sign-in popup was closed before finishing calendar permission.'
          : err?.message || 'Unable to sync Google Calendar. Please try again.'
      );
    } finally {
      setIsConnectingGoogle(false);
    }
  };

  const handleDisconnectGoogle = () => {
    clearCalendarAccessToken();
    setIsGoogleSynced(false);
    setSyncedEmail(null);
    setCalendarEvents([]);
    setCalendarError(null);
  };

  const handleRequestBookSlot = (opening: RecruiterPublishedOpening, slot: RecruiterTimeSlot) => {
    setPendingConfirmation({
      opening,
      slot,
      syncToGoogle: isGoogleSynced,
    });
  };

  const handleConfirmBooking = async () => {
    if (!pendingConfirmation) return;
    const { opening, slot, syncToGoogle } = pendingConfirmation;
    setIsBookingInProgress(true);
    setCalendarError(null);

    let googleEventId: string | undefined;
    let googleEventLink: string | undefined;
    let syncedSuccessfully = false;

    try {
      if (syncToGoogle && getCalendarAccessToken()) {
        const created = await createGoogleCalendarInterviewEvent({
          summary: `Interview: ${opening.jobTitle} · ${opening.companyName}`,
          description: `Stage: ${opening.stage}\nInterviewer: ${slot.interviewerTitle} (${opening.recruiterName})\nCandidate: ${candidateName} (${candidateEmail})\nMeeting Link: ${opening.meetingUrl}`,
          startIso: slot.startIso,
          endIso: slot.endIso,
          location: opening.meetingUrl,
        });
        googleEventId = created.id;
        googleEventLink = created.htmlLink;
        syncedSuccessfully = true;
        setCalendarEvents((prev) => [...prev, created]);
      }

      const newBooking: BookedInterviewRecord = {
        id: `sched-${opening.id}-${Date.now()}`,
        openingId: opening.id,
        slotId: slot.id,
        jobId: opening.jobId,
        jobTitle: opening.jobTitle,
        companyName: opening.companyName,
        interviewDate: slot.startIso,
        endIso: slot.endIso,
        meetingType: opening.stage,
        interviewerName: `${opening.recruiterName} · ${slot.interviewerTitle}`,
        meetingUrl: opening.meetingUrl,
        googleEventId,
        googleEventLink,
        syncedWithGoogle: syncedSuccessfully,
      };

      const existing = JSON.parse(localStorage.getItem('msmebooks_candidate_interviews') || '[]');
      const filtered = Array.isArray(existing)
        ? existing.filter((item: any) => item.jobId !== opening.jobId && item.openingId !== opening.id)
        : [];
      const updated = [newBooking, ...filtered];
      localStorage.setItem('msmebooks_candidate_interviews', JSON.stringify(updated));
      setBookedInterviews(updated);
      window.dispatchEvent(new Event('msmebooks_interviews_updated'));

      if (reminderSettings.enabled) {
        await persistAndSyncReminders(reminderSettings, updated, true);
      }

      setBookingBanner(
        syncedSuccessfully
          ? `Confirmed ${opening.jobTitle} for ${slot.label} and added to Google Calendar${
              reminderSettings.enabled ? ' with a 1-hour pre-interview reminder synced.' : '.'
            }`
          : `Confirmed ${opening.jobTitle} for ${slot.label}${
              reminderSettings.enabled ? ' with a 1-hour pre-interview reminder synced.' : '. You can also export it via Add to Calendar.'
            }`
      );
      setTimeout(() => setBookingBanner(null), 5000);
      setPendingConfirmation(null);
    } catch (err: any) {
      setCalendarError(err?.message || 'Failed to add interview to Google Calendar.');
      if (!getCalendarAccessToken()) {
        setIsGoogleSynced(false);
        setSyncedEmail(null);
      }
    } finally {
      setIsBookingInProgress(false);
    }
  };

  return (
    <div className="space-y-4" data-testid="interview-scheduler-panel">
      {/* Google Calendar Sync Bar */}
      <div className="p-4 rounded-xl bg-gradient-to-br from-blue-50/90 via-slate-50 to-emerald-50/50 dark:from-[#0D1527] dark:via-[#111C36] dark:to-[#0F2429] border border-blue-200/80 dark:border-slate-700/80 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#0066CC] dark:text-[#38BDF8]">
              <CalendarCheck2 className="w-4 h-4" />
              <span>Google Calendar Sync & Recruiter Openings</span>
            </div>
            <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5">
              Connect your Google Calendar to automatically detect conflicts and book recruiter-published interview slots onto your schedule.
            </p>
          </div>

          {isGoogleSynced ? (
            <div className="flex items-center gap-2 shrink-0 flex-wrap">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Synced{syncedEmail ? `: ${syncedEmail}` : ''}</span>
              </span>
              <button
                type="button"
                onClick={loadGoogleEvents}
                disabled={isLoadingEvents}
                className="p-1.5 rounded-lg bg-white dark:bg-[#1A284A] border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:text-[#0066CC] transition-colors cursor-pointer"
                title="Refresh Google Calendar events"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isLoadingEvents ? 'animate-spin' : ''}`} />
              </button>
              <button
                type="button"
                onClick={handleDisconnectGoogle}
                className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#1A284A] border border-slate-200 dark:border-slate-700 text-[11px] font-semibold text-slate-600 dark:text-slate-300 hover:text-rose-600 transition-colors flex items-center gap-1 cursor-pointer"
              >
                <LogOut className="w-3 h-3" />
                <span>Disconnect</span>
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={handleGoogleSignInSync}
              disabled={isConnectingGoogle}
              data-testid="google-calendar-signin-btn"
              className="inline-flex items-center gap-2.5 px-3.5 py-2 rounded-lg bg-white hover:bg-slate-50 dark:bg-[#131D35] dark:hover:bg-[#1A284A] text-slate-800 dark:text-white border border-slate-300 dark:border-slate-600 shadow-xs text-xs font-bold transition-all cursor-pointer shrink-0 self-start sm:self-center disabled:opacity-60"
            >
              {isConnectingGoogle ? (
                <Loader2 className="w-4 h-4 animate-spin text-[#4285F4]" />
              ) : (
                <svg className="w-4 h-4 shrink-0" viewBox="0 0 48 48" aria-hidden="true">
                  <path
                    fill="#EA4335"
                    d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
                  />
                  <path
                    fill="#4285F4"
                    d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
                  />
                  <path
                    fill="#34A853"
                    d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
                  />
                </svg>
              )}
              <span>{isConnectingGoogle ? 'Connecting...' : 'Sign in with Google to Sync Calendar'}</span>
            </button>
          )}
        </div>

        {/* Synced Calendar Preview */}
        {isGoogleSynced && (
          <div className="p-2.5 rounded-lg bg-white/90 dark:bg-[#0D1527]/90 border border-slate-200 dark:border-slate-800 space-y-1.5">
            <div className="flex items-center justify-between text-[11px] font-bold text-slate-700 dark:text-slate-300">
              <span>Upcoming Events on Primary Google Calendar (Next 14 Days)</span>
              <span className="font-mono text-[10px] text-[#0066CC] dark:text-[#38BDF8]">
                {calendarEvents.length} events loaded
              </span>
            </div>
            {calendarEvents.length === 0 ? (
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Your primary calendar is open over the next 14 days — zero busy blocks detected.
              </p>
            ) : (
              <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto">
                {calendarEvents.slice(0, 8).map((ev) => (
                  <span
                    key={ev.id}
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-100 dark:bg-[#1A284A] text-[10px] text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700"
                  >
                    <Clock className="w-2.5 h-2.5 text-[#0066CC] dark:text-[#38BDF8]" />
                    <span className="font-semibold truncate max-w-[140px]">{ev.summary}</span>
                    <span className="font-mono text-slate-500 dark:text-slate-400">
                      {new Date(ev.startIso).toLocaleString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </span>
                ))}
              </div>
            )}
          </div>
        )}

        {calendarError && (
          <div className="p-2.5 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-[11px] font-semibold text-rose-700 dark:text-rose-300 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{calendarError}</span>
          </div>
        )}

        {bookingBanner && (
          <div className="p-2.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-[11px] font-bold text-emerald-800 dark:text-emerald-200 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{bookingBanner}</span>
          </div>
        )}
      </div>

      {/* Sync Interview Reminders (1-Hour Prior Push / SMS Automation) */}
      <div
        className="p-4 rounded-xl bg-white dark:bg-[#0D1527] border border-slate-200 dark:border-slate-800 space-y-3"
        data-testid="sync-interview-reminders-card"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-2.5 min-w-0">
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                reminderSettings.enabled
                  ? 'bg-[#0066CC] text-white dark:bg-[#38BDF8] dark:text-[#0B1120]'
                  : 'bg-slate-100 dark:bg-[#131D35] text-slate-600 dark:text-slate-300'
              }`}
            >
              <BellRing className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h4 className="text-xs sm:text-sm font-bold text-[#14243A] dark:text-white">
                  Sync Interview Reminders
                </h4>
                <span
                  className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md ${
                    reminderSettings.enabled
                      ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                      : 'bg-slate-100 dark:bg-[#131D35] text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {reminderSettings.enabled ? 'Active · 1h Before' : 'Paused'}
                </span>
              </div>
              <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5 leading-relaxed">
                Automatically send Push Notifications or SMS text reminders exactly 1 hour (60 min) before each scheduled interview starts.
              </p>
            </div>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={reminderSettings.enabled}
            aria-label="Sync Interview Reminders"
            disabled={isSyncingReminders}
            onClick={handleToggleSyncReminders}
            data-testid="sync-interview-reminders-toggle"
            className={`inline-flex items-center gap-2.5 px-3 py-1.5 rounded-xl border text-xs font-bold transition-colors shrink-0 self-start sm:self-center cursor-pointer disabled:opacity-60 ${
              reminderSettings.enabled
                ? 'bg-blue-50 dark:bg-blue-950/60 text-[#0066CC] dark:text-[#38BDF8] border-[#0066CC]/40 dark:border-[#38BDF8]/40'
                : 'bg-slate-50 dark:bg-[#131D35] text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-[#1A284A]'
            }`}
          >
            <span>{reminderSettings.enabled ? 'Synced' : 'Enable'}</span>
            <span
              aria-hidden="true"
              className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors ${
                reminderSettings.enabled
                  ? 'bg-[#0066CC] dark:bg-[#38BDF8]'
                  : 'bg-slate-300 dark:bg-slate-600'
              }`}
            >
              <span
                className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white dark:bg-[#0B1120] shadow-xs transition-transform ${
                  reminderSettings.enabled ? 'translate-x-4.5' : 'translate-x-1'
                }`}
              />
            </span>
          </button>
        </div>

        {/* Configuration & Synced Schedule Details */}
        {reminderSettings.enabled && (
          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-3">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
              {/* Delivery Channel Segmented Control */}
              <div className="space-y-1.5">
                <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300">
                  Delivery Channel (Sent 60 mins prior)
                </label>
                <div className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-slate-100 dark:bg-[#131D35] border border-slate-200 dark:border-slate-700">
                  {(
                    [
                      { id: 'push', label: 'Push Only' },
                      { id: 'sms', label: 'SMS Only' },
                      { id: 'both', label: 'Push + SMS' },
                    ] as const
                  ).map((ch) => (
                    <button
                      key={ch.id}
                      type="button"
                      onClick={() => handleChannelChange(ch.id)}
                      data-testid={`reminder-channel-${ch.id}`}
                      className={`px-2 py-1.5 rounded-md text-[11px] font-bold transition-colors cursor-pointer whitespace-nowrap ${
                        reminderSettings.channel === ch.id
                          ? 'bg-white dark:bg-[#0D1527] text-[#0066CC] dark:text-[#38BDF8] shadow-2xs'
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      {ch.label}
                    </button>
                  ))}
                </div>

                {(reminderSettings.channel === 'push' || reminderSettings.channel === 'both') && (
                  <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400 pt-0.5">
                    <span>
                      Browser Push:{' '}
                      <strong className="text-slate-700 dark:text-slate-200 capitalize">
                        {pushPermission === 'granted'
                          ? 'Authorized'
                          : pushPermission === 'denied'
                          ? 'Blocked (In-app active)'
                          : pushPermission === 'unsupported'
                          ? 'In-app banner active'
                          : 'Permission needed'}
                      </strong>
                    </span>
                    {pushPermission === 'default' && (
                      <button
                        type="button"
                        onClick={handleEnableBrowserPush}
                        className="font-bold text-[#0066CC] dark:text-[#38BDF8] hover:underline cursor-pointer"
                      >
                        Allow Browser Push
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* Mobile Number Input for SMS */}
              {(reminderSettings.channel === 'sms' || reminderSettings.channel === 'both') && (
                <div className="space-y-1.5">
                  <label
                    htmlFor="interview-reminder-phone"
                    className="block text-[11px] font-bold text-slate-700 dark:text-slate-300"
                  >
                    Mobile Number for SMS Reminders
                  </label>
                  <div className="flex items-center gap-2">
                    <div className="relative flex-1">
                      <Smartphone className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                      <input
                        id="interview-reminder-phone"
                        type="tel"
                        value={reminderSettings.phoneNumber}
                        onChange={(e) =>
                          setReminderSettings((prev) => ({
                            ...prev,
                            phoneNumber: e.target.value,
                            updatedAt: new Date().toISOString(),
                          }))
                        }
                        placeholder="+234 803 555 0192"
                        data-testid="reminder-phone-input"
                        className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-slate-50 dark:bg-[#131D35] border border-slate-200 dark:border-slate-700 text-xs font-mono text-slate-900 dark:text-white outline-none focus:border-[#0066CC]"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={handleSavePhoneForSms}
                      disabled={isSyncingReminders}
                      className="px-3 py-1.5 rounded-lg bg-slate-900 dark:bg-[#1A284A] hover:bg-slate-800 dark:hover:bg-[#22355F] text-white text-[11px] font-bold transition-colors cursor-pointer shrink-0 disabled:opacity-60"
                    >
                      {isSyncingReminders ? 'Saving...' : 'Save Number'}
                    </button>
                  </div>
                </div>
              )}
            </div>

            {reminderError && (
              <div className="p-2.5 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-[11px] font-semibold text-rose-700 dark:text-rose-300 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{reminderError}</span>
              </div>
            )}

            {reminderStatusBanner && (
              <div className="p-2.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-[11px] font-bold text-emerald-800 dark:text-emerald-200 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{reminderStatusBanner}</span>
              </div>
            )}

            {/* Upcoming Synced 1-Hour Reminder Queue */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                  Upcoming 1-Hour Reminder Queue ({reminderQueue.length})
                </span>
                <button
                  type="button"
                  onClick={handleSendTestReminder}
                  disabled={isSendingTestReminder}
                  data-testid="send-test-reminder-btn"
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-blue-50 dark:bg-blue-950/60 hover:bg-blue-100 dark:hover:bg-blue-900/60 text-[#0066CC] dark:text-[#38BDF8] border border-blue-200 dark:border-blue-800 text-[11px] font-bold transition-colors cursor-pointer disabled:opacity-60"
                >
                  {isSendingTestReminder ? (
                    <Loader2 className="w-3 h-3 animate-spin" />
                  ) : (
                    <Send className="w-3 h-3" />
                  )}
                  <span>{isSendingTestReminder ? 'Sending...' : 'Send Test 1h Reminder'}</span>
                </button>
              </div>

              {reminderQueue.length === 0 ? (
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  No upcoming interviews scheduled yet. Reserve a slot below and its 1-hour reminder will sync automatically.
                </p>
              ) : (
                <div className="divide-y divide-slate-100 dark:divide-slate-800 rounded-lg border border-slate-200 dark:border-slate-800 overflow-hidden">
                  {reminderQueue.slice(0, 4).map((rem) => {
                    const startLabel = new Date(rem.interviewStartIso).toLocaleString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                      timeZone: 'UTC',
                    });
                    const remindLabel = new Date(rem.remindAtIso).toLocaleString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                      timeZone: 'UTC',
                    });

                    return (
                      <div
                        key={rem.id}
                        className="px-3 py-2 bg-slate-50/70 dark:bg-[#111C36]/60 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 text-[11px]"
                      >
                        <div className="min-w-0">
                          <div className="font-bold text-slate-900 dark:text-white truncate">
                            {rem.jobTitle} · <span className="font-semibold text-[#0066CC] dark:text-[#38BDF8]">{rem.companyName}</span>
                          </div>
                          <div className="text-slate-500 dark:text-slate-400 font-mono tabular-nums mt-0.5">
                            Starts {startLabel} UTC · Remind at {remindLabel} UTC
                          </div>
                        </div>
                        <span
                          className={`inline-flex items-center gap-1 font-bold shrink-0 ${
                            rem.status === 'sent'
                              ? 'text-emerald-700 dark:text-emerald-400'
                              : 'text-[#0066CC] dark:text-[#38BDF8]'
                          }`}
                        >
                          <Clock className="w-3 h-3" />
                          <span>
                            {rem.status === 'sent'
                              ? 'Reminder Sent'
                              : rem.channel === 'both'
                              ? 'Push + SMS Scheduled'
                              : rem.channel === 'sms'
                              ? 'SMS Scheduled'
                              : 'Push Scheduled'}
                          </span>
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Recruiter-Published Openings */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
            Recruiter-Published Interview Openings ({openings.length})
          </h4>
          <span className="text-[11px] text-slate-500 dark:text-slate-400">
            Select a slot to reserve & sync
          </span>
        </div>

        <div className="space-y-3" data-testid="recruiter-openings-list">
          {openings.map((opening) => {
            const bookedForOpening = bookedInterviews.find(
              (b) => b.openingId === opening.id || b.jobId === opening.jobId
            );
            const selectedSlotId = selectedSlotByOpening[opening.id] || opening.slots[0]?.id;
            const selectedSlot =
              opening.slots.find((s) => s.id === selectedSlotId) || opening.slots[0];
            const isExpanded = selectedOpeningId === opening.id;

            return (
              <div
                key={opening.id}
                className={`p-4 rounded-xl border transition-all bg-white dark:bg-[#0D1527] ${
                  isExpanded
                    ? 'border-[#0066CC]/60 dark:border-[#38BDF8]/50 shadow-xs'
                    : 'border-slate-200 dark:border-slate-800'
                }`}
              >
                <div
                  onClick={() => setSelectedOpeningId(opening.id)}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 cursor-pointer"
                >
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                        {opening.jobTitle}
                      </span>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 dark:bg-blue-950/70 text-[#0066CC] dark:text-[#38BDF8]">
                        {opening.durationMinutes} min
                      </span>
                      {bookedForOpening && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300">
                          <CheckCircle2 className="w-3 h-3" />
                          <span>Slot Booked</span>
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-0.5">
                      <span className="inline-flex items-center gap-1 font-semibold text-slate-700 dark:text-slate-300">
                        <Building2 className="w-3 h-3 text-[#0066CC]" />
                        {opening.companyName}
                      </span>
                      <span>{opening.stage}</span>
                      <span className="inline-flex items-center gap-1">
                        <UserCheck className="w-3 h-3 text-emerald-500" />
                        {opening.recruiterName}
                      </span>
                    </div>
                  </div>

                  <span className="text-[11px] font-bold text-[#0066CC] dark:text-[#38BDF8] shrink-0">
                    {opening.slots.length} open slots
                  </span>
                </div>

                {/* Slot Selection Grid */}
                <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2.5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {opening.slots.map((slot) => {
                      const isPicked = selectedSlot?.id === slot.id;
                      const isThisBooked = bookedForOpening?.slotId === slot.id;
                      const conflict = isThisBooked
                        ? null
                        : findCalendarConflict(
                            slot.startIso,
                            slot.endIso,
                            calendarEvents,
                            bookedInterviews.filter((b) => b.openingId !== opening.id)
                          );

                      return (
                        <button
                          key={slot.id}
                          type="button"
                          onClick={() => {
                            setSelectedOpeningId(opening.id);
                            setSelectedSlotByOpening((prev) => ({
                              ...prev,
                              [opening.id]: slot.id,
                            }));
                          }}
                          data-testid={`scheduler-slot-${slot.id}`}
                          className={`p-2.5 rounded-lg border text-left transition-all cursor-pointer ${
                            isThisBooked
                              ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-400 dark:border-emerald-700'
                              : isPicked
                              ? 'bg-blue-50/90 dark:bg-[#1A284A] border-[#0066CC] dark:border-[#38BDF8]'
                              : 'bg-slate-50 dark:bg-[#131D35] border-slate-200 dark:border-slate-700 hover:border-slate-300'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-1.5">
                            <span className="text-[11px] font-bold text-slate-900 dark:text-white font-mono">
                              {slot.label}
                            </span>
                            {isThisBooked ? (
                              <span className="text-[10px] font-extrabold text-emerald-600 dark:text-emerald-400 uppercase">
                                Booked
                              </span>
                            ) : conflict ? (
                              <span
                                className="inline-flex items-center gap-0.5 text-[10px] font-bold text-amber-600 dark:text-amber-400"
                                title={`Conflicts with: ${conflict.conflictTitle}`}
                              >
                                <AlertTriangle className="w-3 h-3" />
                                <span>Busy</span>
                              </span>
                            ) : isGoogleSynced ? (
                              <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
                                Free
                              </span>
                            ) : null}
                          </div>
                          <div className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5 flex items-center justify-between gap-2">
                            <span>With: {slot.interviewerTitle}</span>
                            {conflict && (
                              <span className="text-amber-600 dark:text-amber-400 truncate max-w-[130px]">
                                Clashes: {conflict.conflictTitle}
                              </span>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {/* Action Row for Selected Slot */}
                  {selectedSlot && (
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                      <div className="flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                        <Video className="w-3.5 h-3.5 text-[#0066CC]" />
                        <span>{opening.meetingFormat}</span>
                        {bookedForOpening?.googleEventLink && (
                          <a
                            href={bookedForOpening.googleEventLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-[#0066CC] dark:text-[#38BDF8] font-bold hover:underline"
                          >
                            <span>View in Google Calendar</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        <AddToCalendarButton
                          variant="compact"
                          label="Download .ics"
                          event={{
                            id: selectedSlot.id,
                            candidateName,
                            candidateEmail,
                            jobTitle: opening.jobTitle,
                            companyName: opening.companyName,
                            interviewDate: selectedSlot.startIso,
                            durationMinutes: opening.durationMinutes,
                            meetingType: opening.stage,
                            meetingUrl: opening.meetingUrl,
                            interviewerName: opening.recruiterName,
                          }}
                        />

                        <button
                          type="button"
                          onClick={() => handleRequestBookSlot(opening, selectedSlot)}
                          data-testid={`book-slot-btn-${opening.id}`}
                          className="px-3.5 py-1.5 rounded-lg text-xs font-bold text-white bg-[#0066CC] hover:bg-[#0052A3] transition-colors flex items-center gap-1.5 shadow-2xs cursor-pointer"
                        >
                          <Sparkles className="w-3.5 h-3.5 text-[#B5E61D]" />
                          <span>
                            {bookedForOpening?.slotId === selectedSlot.id
                              ? 'Re-sync Slot'
                              : isGoogleSynced
                              ? 'Book & Sync to Google Calendar'
                              : 'Reserve Time Slot'}
                          </span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Explicit User Confirmation Modal Before Creating Google Calendar Event / Booking */}
      {pendingConfirmation && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs"
          onClick={() => !isBookingInProgress && setPendingConfirmation(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            data-testid="scheduler-confirm-dialog"
            className="w-full max-w-md rounded-2xl bg-white dark:bg-[#131D35] border border-slate-200 dark:border-slate-700 shadow-2xl p-5 space-y-4"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2">
                <div className="w-9 h-9 rounded-xl bg-blue-50 dark:bg-blue-950 flex items-center justify-center text-[#0066CC] dark:text-[#38BDF8]">
                  <Calendar className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                    Confirm Interview Booking
                  </h4>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    {pendingConfirmation.syncToGoogle
                      ? 'This will create a new event on your primary Google Calendar.'
                      : 'Confirm this slot with the recruiter and save it to your schedule.'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                disabled={isBookingInProgress}
                onClick={() => setPendingConfirmation(null)}
                className="text-slate-400 hover:text-slate-700 p-1 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#0D1527] border border-slate-200 dark:border-slate-800 space-y-2 text-xs">
              <div>
                <span className="text-[10px] font-bold uppercase text-slate-400 block">Interview Role</span>
                <span className="font-bold text-slate-900 dark:text-white">
                  {pendingConfirmation.opening.jobTitle} · {pendingConfirmation.opening.companyName}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <span className="text-[10px] font-bold uppercase text-slate-400 block">Time Slot</span>
                  <span className="font-mono font-semibold text-[#0066CC] dark:text-[#38BDF8]">
                    {pendingConfirmation.slot.label}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase text-slate-400 block">Interviewer</span>
                  <span className="font-semibold text-slate-800 dark:text-slate-200">
                    {pendingConfirmation.slot.interviewerTitle}
                  </span>
                </div>
              </div>
              <div>
                <span className="text-[10px] font-bold uppercase text-slate-400 block">Stage & Video Link</span>
                <span className="text-slate-700 dark:text-slate-300">
                  {pendingConfirmation.opening.stage} ({pendingConfirmation.opening.durationMinutes} mins)
                </span>
              </div>
            </div>

            {pendingConfirmation.syncToGoogle && (
              <div className="flex items-center gap-2 text-[11px] text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 px-3 py-2 rounded-lg border border-emerald-200 dark:border-emerald-800">
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span>
                  Will add event to <strong>{syncedEmail || 'your Google Calendar'}</strong> with automatic reminder.
                </span>
              </div>
            )}

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                disabled={isBookingInProgress}
                onClick={() => setPendingConfirmation(null)}
                className="px-3.5 py-2 rounded-lg text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isBookingInProgress}
                onClick={handleConfirmBooking}
                data-testid="scheduler-confirm-submit-btn"
                className="px-4 py-2 rounded-lg text-xs font-bold text-white bg-[#0066CC] hover:bg-[#0052A3] disabled:opacity-60 transition-colors flex items-center gap-1.5 shadow-sm cursor-pointer"
              >
                {isBookingInProgress ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Booking...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>
                      {pendingConfirmation.syncToGoogle
                        ? 'Confirm & Create Calendar Event'
                        : 'Confirm Time Slot'}
                    </span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
