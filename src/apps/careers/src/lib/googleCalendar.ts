import {
  GoogleAuthProvider,
  signInWithPopup,
  onAuthStateChanged,
  User as FirebaseUser,
} from 'firebase/auth';
import { auth } from './firebase';

export const SCOPES = [
  'https://www.googleapis.com/auth/calendar.events',
];

export interface GoogleCalendarEventItem {
  id: string;
  summary: string;
  startIso: string;
  endIso: string;
  htmlLink?: string;
  status?: string;
}

export interface CreateCalendarInterviewPayload {
  summary: string;
  description: string;
  startIso: string;
  endIso: string;
  location?: string;
}

// Strictly in-memory token cache (never stored in localStorage/sessionStorage)
let cachedCalendarAccessToken: string | null = null;
let cachedCalendarEmail: string | null = null;
let isCalendarConnecting = false;

export const getCalendarAccessToken = (): string | null => cachedCalendarAccessToken;
export const getConnectedCalendarEmail = (): string | null => cachedCalendarEmail;

export const clearCalendarAccessToken = (): void => {
  cachedCalendarAccessToken = null;
  cachedCalendarEmail = null;
};

export const initCalendarAuthListener = (
  onConnected?: (user: FirebaseUser, token: string) => void,
  onDisconnected?: () => void
) => {
  if (!auth) {
    clearCalendarAccessToken();
    onDisconnected?.();
    return () => {};
  }
  return onAuthStateChanged(auth, (fbUser) => {
    if (fbUser && cachedCalendarAccessToken) {
      onConnected?.(fbUser, cachedCalendarAccessToken);
    } else if (!isCalendarConnecting) {
      if (!fbUser) {
        clearCalendarAccessToken();
      }
      onDisconnected?.();
    }
  });
};

export const connectGoogleCalendar = async (): Promise<{
  user: FirebaseUser;
  accessToken: string;
}> => {
  if (!auth) {
    throw new Error('Google Calendar live sync is not configured in this environment.');
  }
  const provider = new GoogleAuthProvider();
  SCOPES.forEach((scope) => provider.addScope(scope));
  provider.setCustomParameters({ prompt: 'consent' });

  try {
    isCalendarConnecting = true;
    const result = await signInWithPopup(auth, provider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    if (!credential?.accessToken) {
      throw new Error('Google Calendar permission did not return an access token. Please try again and grant calendar access.');
    }
    cachedCalendarAccessToken = credential.accessToken;
    cachedCalendarEmail = result.user.email || null;
    return {
      user: result.user,
      accessToken: cachedCalendarAccessToken,
    };
  } finally {
    isCalendarConnecting = false;
  }
};

export async function fetchUpcomingCalendarEvents(
  timeMinIso: string,
  timeMaxIso: string
): Promise<GoogleCalendarEventItem[]> {
  if (!cachedCalendarAccessToken) {
    throw new Error('Google Calendar is not synced yet.');
  }

  const params = new URLSearchParams({
    singleEvents: 'true',
    orderBy: 'startTime',
    timeMin: timeMinIso,
    timeMax: timeMaxIso,
    maxResults: '50',
  });

  const res = await fetch(
    `https://www.googleapis.com/calendar/v3/calendars/primary/events?${params.toString()}`,
    {
      headers: {
        Authorization: `Bearer ${cachedCalendarAccessToken}`,
      },
    }
  );

  if (res.status === 401 || res.status === 403) {
    clearCalendarAccessToken();
    throw new Error('Google Calendar session expired or permission was declined. Please re-sync with Google.');
  }

  if (!res.ok) {
    const errBody = await res.json().catch(() => ({}));
    throw new Error(errBody?.error?.message || `Failed to load calendar events (${res.status})`);
  }

  const data = await res.json();
  const items = Array.isArray(data?.items) ? data.items : [];

  return items
    .map((ev: any): GoogleCalendarEventItem | null => {
      const startIso = ev?.start?.dateTime || (ev?.start?.date ? `${ev.start.date}T00:00:00Z` : '');
      const endIso = ev?.end?.dateTime || (ev?.end?.date ? `${ev.end.date}T23:59:59Z` : '');
      if (!startIso || !endIso) return null;
      return {
        id: String(ev.id || `${startIso}-${Math.random()}`),
        summary: ev.summary || '(Busy / Private Event)',
        startIso,
        endIso,
        htmlLink: ev.htmlLink,
        status: ev.status,
      };
    })
    .filter((item: GoogleCalendarEventItem | null): item is GoogleCalendarEventItem => Boolean(item));
}

export async function createGoogleCalendarInterviewEvent(
  payload: CreateCalendarInterviewPayload
): Promise<GoogleCalendarEventItem> {
  if (!cachedCalendarAccessToken) {
    throw new Error('Google Calendar is not connected. Sync your Google Calendar first.');
  }

  const res = await fetch('https://www.googleapis.com/calendar/v3/calendars/primary/events', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${cachedCalendarAccessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      summary: payload.summary,
      description: payload.description,
      location: payload.location || 'Google Meet Video Call',
      start: {
        dateTime: payload.startIso,
      },
      end: {
        dateTime: payload.endIso,
      },
      reminders: {
        useDefault: true,
      },
    }),
  });

  if (res.status === 401 || res.status === 403) {
    clearCalendarAccessToken();
    throw new Error('Google Calendar session expired. Please reconnect your Google account.');
  }

  if (!res.ok) {
    const errBody = await res.json().catch(() => ({}));
    throw new Error(errBody?.error?.message || `Failed to create calendar event (${res.status})`);
  }

  const created = await res.json();
  return {
    id: String(created.id),
    summary: created.summary || payload.summary,
    startIso: created?.start?.dateTime || payload.startIso,
    endIso: created?.end?.dateTime || payload.endIso,
    htmlLink: created.htmlLink,
    status: created.status,
  };
}
