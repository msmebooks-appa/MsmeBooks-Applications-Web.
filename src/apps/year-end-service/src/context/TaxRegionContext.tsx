import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import { User } from 'firebase/auth';
import { TaxRegionCode } from '../data/regionalTaxLaws';
import {
  CreatedCalendarReminder,
  createGoogleCalendarTaxReminder,
  getCachedCalendarToken,
  initCalendarAuth,
  signInWithGoogleCalendar,
  signOutGoogleCalendar,
} from '../services/googleCalendarService';
import { ComputedTaxDeadline } from '../data/regionalTaxCalendar';

export interface LiveConsultationInquiryPrefill {
  topic?: string;
  inquirySummary?: string;
  readinessPercent?: number;
  pendingCount?: number;
  inReviewCount?: number;
  obligationsDue?: string[];
}

export interface AssistantDeepLinkRequest {
  id: number;
  region: TaxRegionCode;
  question?: string;
  targetTab: 'ai' | 'tax' | 'calendar' | 'live';
  inquiryPrefill?: LiveConsultationInquiryPrefill;
}

interface TaxRegionContextValue {
  selectedTaxRegion: TaxRegionCode;
  setSelectedTaxRegion: (region: TaxRegionCode) => void;
  assistantRequest: AssistantDeepLinkRequest | null;
  openAssistantWithTaxTopic: (
    region: TaxRegionCode,
    question?: string,
    targetTab?: 'ai' | 'tax' | 'calendar' | 'live',
    inquiryPrefill?: LiveConsultationInquiryPrefill
  ) => void;
  openTaxExpertConsultation: (
    region: TaxRegionCode,
    inquiryPrefill?: LiveConsultationInquiryPrefill
  ) => void;
  clearAssistantRequest: () => void;

  // Shared Google Calendar Auth & Reminder Creation State
  calendarUser: User | null;
  needsCalendarAuth: boolean;
  isSigningInCalendar: boolean;
  calendarAuthError: string | null;
  savedReminders: Record<string, CreatedCalendarReminder>;
  handleCalendarSignIn: () => Promise<boolean>;
  handleCalendarSignOut: () => Promise<void>;
  saveDeadlineToGoogleCalendar: (
    deadline: ComputedTaxDeadline,
    countryName: string
  ) => Promise<CreatedCalendarReminder>;
}

const TaxRegionContext = createContext<TaxRegionContextValue | undefined>(
  undefined
);

const REGION_STORAGE_KEY = 'msmebooks_selected_tax_region';
const VALID_REGIONS: TaxRegionCode[] = ['NG', 'KE', 'GH', 'ZA', 'RW', 'CI', 'EG'];

export const TaxRegionProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [selectedTaxRegion, setSelectedTaxRegionState] =
    useState<TaxRegionCode>(() => {
      try {
        const stored = window.localStorage.getItem(REGION_STORAGE_KEY);
        if (stored && VALID_REGIONS.includes(stored as TaxRegionCode)) {
          return stored as TaxRegionCode;
        }
      } catch {
        // Ignore storage read errors
      }
      return 'NG';
    });

  const [assistantRequest, setAssistantRequest] =
    useState<AssistantDeepLinkRequest | null>(null);

  const [calendarUser, setCalendarUser] = useState<User | null>(null);
  const [needsCalendarAuth, setNeedsCalendarAuth] = useState<boolean>(
    () => !getCachedCalendarToken()
  );
  const [isSigningInCalendar, setIsSigningInCalendar] = useState(false);
  const [calendarAuthError, setCalendarAuthError] = useState<string | null>(
    null
  );
  const [savedReminders, setSavedReminders] = useState<
    Record<string, CreatedCalendarReminder>
  >({});

  useEffect(() => {
    const unsubscribe = initCalendarAuth(
      (user) => {
        setCalendarUser(user);
        setNeedsCalendarAuth(false);
        setCalendarAuthError(null);
      },
      (user) => {
        setCalendarUser(user);
        setNeedsCalendarAuth(true);
      }
    );
    return () => unsubscribe();
  }, []);

  const setSelectedTaxRegion = useCallback((region: TaxRegionCode) => {
    setSelectedTaxRegionState(region);
    try {
      window.localStorage.setItem(REGION_STORAGE_KEY, region);
    } catch {
      // Ignore storage write errors
    }
  }, []);

  const openAssistantWithTaxTopic = useCallback(
    (
      region: TaxRegionCode,
      question?: string,
      targetTab: 'ai' | 'tax' | 'calendar' | 'live' = 'ai',
      inquiryPrefill?: LiveConsultationInquiryPrefill
    ) => {
      setSelectedTaxRegion(region);
      setAssistantRequest({
        id: Date.now(),
        region,
        question,
        targetTab,
        inquiryPrefill,
      });
    },
    [setSelectedTaxRegion]
  );

  const openTaxExpertConsultation = useCallback(
    (
      region: TaxRegionCode,
      inquiryPrefill?: LiveConsultationInquiryPrefill
    ) => {
      openAssistantWithTaxTopic(region, undefined, 'live', inquiryPrefill);
    },
    [openAssistantWithTaxTopic]
  );

  const clearAssistantRequest = useCallback(() => {
    setAssistantRequest(null);
  }, []);

  const handleCalendarSignIn = useCallback(async (): Promise<boolean> => {
    setIsSigningInCalendar(true);
    setCalendarAuthError(null);
    try {
      const { user } = await signInWithGoogleCalendar();
      setCalendarUser(user);
      setNeedsCalendarAuth(false);
      return true;
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Google sign-in was cancelled or could not complete.';
      setCalendarAuthError(message);
      setNeedsCalendarAuth(true);
      return false;
    } finally {
      setIsSigningInCalendar(false);
    }
  }, []);

  const handleCalendarSignOut = useCallback(async () => {
    await signOutGoogleCalendar();
    setCalendarUser(null);
    setNeedsCalendarAuth(true);
    setCalendarAuthError(null);
  }, []);

  const saveDeadlineToGoogleCalendar = useCallback(
    async (
      deadline: ComputedTaxDeadline,
      countryName: string
    ): Promise<CreatedCalendarReminder> => {
      try {
        const created = await createGoogleCalendarTaxReminder(
          deadline,
          countryName
        );
        setSavedReminders((prev) => ({
          ...prev,
          [deadline.id]: created,
        }));
        return created;
      } catch (err) {
        if (err instanceof Error && err.message === 'AUTH_REQUIRED') {
          setNeedsCalendarAuth(true);
        }
        throw err;
      }
    },
    []
  );

  return (
    <TaxRegionContext.Provider
      value={{
        selectedTaxRegion,
        setSelectedTaxRegion,
        assistantRequest,
        openAssistantWithTaxTopic,
        openTaxExpertConsultation,
        clearAssistantRequest,
        calendarUser,
        needsCalendarAuth,
        isSigningInCalendar,
        calendarAuthError,
        savedReminders,
        handleCalendarSignIn,
        handleCalendarSignOut,
        saveDeadlineToGoogleCalendar,
      }}
    >
      {children}
    </TaxRegionContext.Provider>
  );
};

export const useTaxRegion = (): TaxRegionContextValue => {
  const ctx = useContext(TaxRegionContext);
  if (!ctx) {
    throw new Error('useTaxRegion must be used within a TaxRegionProvider');
  }
  return ctx;
};
