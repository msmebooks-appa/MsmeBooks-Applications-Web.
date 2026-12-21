import { getApp, getApps, initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  User,
} from 'firebase/auth';
import firebaseAppletConfig from '../../firebase-applet-config.json';

// The API key comes from the root .env file (see .env.example), never from source.
const firebaseConfig = { ...firebaseAppletConfig, apiKey: import.meta.env.VITE_YEAR_END_SERVICE_FIREBASE_API_KEY };
import { ComputedTaxDeadline } from '../data/regionalTaxCalendar';

export const GOOGLE_CALENDAR_SCOPES = [
  'https://www.googleapis.com/auth/calendar.events',
];

const APP_NAME = 'msmebooks-year-end';
const hasFirebaseApiKey = Boolean(
  typeof firebaseConfig.apiKey === 'string' && firebaseConfig.apiKey.trim().length > 0
);

let auth: ReturnType<typeof getAuth> | null = null;
if (hasFirebaseApiKey) {
  try {
    const app = getApps().find((a) => a.name === APP_NAME) || initializeApp(firebaseConfig, APP_NAME);
    auth = getAuth(app);
  } catch (err) {
    console.warn('[Year-End Service] Firebase Calendar auth disabled:', err);
    auth = null;
  }
}

const provider = new GoogleAuthProvider();
for (const scope of GOOGLE_CALENDAR_SCOPES) {
  provider.addScope(scope);
}

// In-memory only OAuth access token cache (never stored in localStorage/sessionStorage)
let isSigningIn = false;
let cachedAccessToken: string | null = null;

export const initCalendarAuth = (
  onAuthSuccess?: (user: User, token: string) => void,
  onAuthMissing?: (user: User | null) => void
) => {
  if (!auth) {
    cachedAccessToken = null;
    onAuthMissing?.(null);
    return () => {};
  }
  return onAuthStateChanged(auth, (user) => {
    if (user) {
      if (cachedAccessToken) {
        onAuthSuccess?.(user, cachedAccessToken);
      } else if (!isSigningIn) {
        cachedAccessToken = null;
        onAuthMissing?.(user);
      }
    } else {
      cachedAccessToken = null;
      onAuthMissing?.(null);
    }
  });
};

export const signInWithGoogleCalendar = async (): Promise<{
  user: User;
  accessToken: string;
}> => {
  if (!auth) {
    throw new Error(
      'Google Calendar live sync is not configured in this environment. You can still download .ics calendar reminders directly.'
    );
  }
  try {
    isSigningIn = true;
    const result = await signInWithPopup(auth, provider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    if (!credential?.accessToken) {
      throw new Error(
        'Could not obtain Google Calendar access permission. Please try again.'
      );
    }
    cachedAccessToken = credential.accessToken;
    return { user: result.user, accessToken: cachedAccessToken };
  } finally {
    isSigningIn = false;
  }
};

export const signOutGoogleCalendar = async (): Promise<void> => {
  if (auth) {
    await auth.signOut();
  }
  cachedAccessToken = null;
};

export const getCachedCalendarToken = (): string | null => cachedAccessToken;

export interface CreatedCalendarReminder {
  eventId: string;
  htmlLink: string;
  summary: string;
  dueDateISO: string;
}

export const createGoogleCalendarTaxReminder = async (
  deadline: ComputedTaxDeadline,
  countryName: string
): Promise<CreatedCalendarReminder> => {
  if (!cachedAccessToken) {
    throw new Error('AUTH_REQUIRED');
  }

  const startDateTime = `${deadline.dueDateISO}T09:00:00`;
  const endDateTime = `${deadline.dueDateISO}T09:30:00`;

  const eventPayload = {
    summary: `[MsmeBooks] ${countryName}: ${deadline.title} (${deadline.authority})`,
    location: deadline.portal,
    description: [
      `Statutory Authority: ${deadline.authority}`,
      `Filing Portal: ${deadline.portal}`,
      `Frequency: ${deadline.recurrenceLabel}`,
      ``,
      `Compliance Summary: ${deadline.summary}`,
      `Penalty Risk if Missed: ${deadline.penaltyRisk}`,
      `Legal Reference: ${deadline.statuteRef}`,
      ``,
      `Prepared with MsmeBooks Regional Tax Calendar`,
    ].join('\n'),
    start: {
      dateTime: startDateTime,
      timeZone: deadline.timezone,
    },
    end: {
      dateTime: endDateTime,
      timeZone: deadline.timezone,
    },
    reminders: {
      useDefault: false,
      overrides: [
        { method: 'email', minutes: 2880 }, // 48 hours before
        { method: 'popup', minutes: 1440 }, // 24 hours before
      ],
    },
  };

  const response = await fetch(
    'https://www.googleapis.com/calendar/v3/calendars/primary/events',
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${cachedAccessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(eventPayload),
    }
  );

  if (response.status === 401) {
    cachedAccessToken = null;
    throw new Error('AUTH_REQUIRED');
  }

  if (!response.ok) {
    let message = 'Unable to save reminder to Google Calendar.';
    try {
      const errorData = await response.json();
      if (errorData?.error?.message) {
        message = errorData.error.message;
      }
    } catch {
      // keep fallback message
    }
    throw new Error(message);
  }

  const created = await response.json();
  return {
    eventId: created.id,
    htmlLink:
      created.htmlLink ||
      `https://calendar.google.com/calendar/r/day/${deadline.dueDateISO.replace(/-/g, '/')}`,
    summary: created.summary || eventPayload.summary,
    dueDateISO: deadline.dueDateISO,
  };
};
