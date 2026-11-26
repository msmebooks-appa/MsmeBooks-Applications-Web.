export type ReminderChannel = 'push' | 'sms' | 'both';

export type PushPermissionState = 'default' | 'granted' | 'denied' | 'unsupported';

export interface InterviewReminderSettings {
  enabled: boolean;
  channel: ReminderChannel;
  phoneNumber: string;
  leadMinutes: 60;
  updatedAt: string;
}

export interface ScheduledInterviewReminder {
  id: string;
  userId: string;
  interviewId: string;
  jobTitle: string;
  companyName: string;
  interviewStartIso: string;
  remindAtIso: string;
  channel: ReminderChannel;
  phoneNumber?: string;
  leadMinutes: 60;
  status: 'scheduled' | 'sent' | 'cancelled';
  sentAtIso?: string;
  deliverySummary?: string;
  meetingUrl?: string;
  updatedAt: string;
}

export interface InterviewReminderDispatchEventDetail {
  reminder: ScheduledInterviewReminder;
  isTest?: boolean;
  channelsDelivered: ('push' | 'sms')[];
  deliveryMessage: string;
}
