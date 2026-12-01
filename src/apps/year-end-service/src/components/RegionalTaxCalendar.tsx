import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Bot,
  Calendar,
  CalendarCheck2,
  CalendarPlus,
  CheckCircle2,
  Clock,
  ExternalLink,
  LogOut,
  RefreshCw,
  Scale,
  ShieldCheck,
  X,
} from 'lucide-react';
import { REGIONAL_TAX_PROFILES, TaxRegionCode } from '../data/regionalTaxLaws';
import {
  ComputedTaxDeadline,
  getRegionProfile,
  getUpcomingDeadlinesForRegion,
} from '../data/regionalTaxCalendar';
import { useTaxRegion } from '../context/TaxRegionContext';
import { useLanguage } from '../context/LanguageContext';

interface RegionalTaxCalendarProps {
  variant?: 'section' | 'compact';
  onAskAssistantQuestion?: (region: TaxRegionCode, question: string) => void;
}

type CategoryFilter = 'All' | ComputedTaxDeadline['category'];

const CATEGORY_FILTERS: CategoryFilter[] = [
  'All',
  'VAT',
  'PAYE',
  'WHT',
  'CIT',
  'e-Invoicing',
];

const GoogleSignInButton: React.FC<{
  onClick: () => void;
  disabled?: boolean;
  label?: string;
  compact?: boolean;
}> = ({
  onClick,
  disabled = false,
  label = 'Sign in with Google',
  compact = false,
}) => (
  <button
    type="button"
    onClick={onClick}
    disabled={disabled}
    className={`inline-flex items-center justify-center gap-2.5 rounded-xl bg-white dark:bg-[#131314] text-[#1f1f1f] dark:text-[#e3e3e3] border border-[#747775] dark:border-[#8e918f] hover:bg-slate-50 dark:hover:bg-[#1f2023] font-medium shadow-xs transition-all disabled:opacity-50 cursor-pointer ${
      compact ? 'px-3 py-1.5 text-xs' : 'px-4 py-2.5 text-xs sm:text-sm'
    }`}
  >
    <svg
      width="18"
      height="18"
      viewBox="0 0 48 48"
      className="block shrink-0"
      aria-hidden="true"
    >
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
      <path fill="none" d="M0 0h48v48H0z" />
    </svg>
    <span>{label}</span>
  </button>
);

export const RegionalTaxCalendar: React.FC<RegionalTaxCalendarProps> = ({
  variant = 'section',
  onAskAssistantQuestion,
}) => {
  const { t } = useLanguage();
  const {
    selectedTaxRegion,
    setSelectedTaxRegion,
    openAssistantWithTaxTopic,
    calendarUser,
    needsCalendarAuth,
    isSigningInCalendar,
    calendarAuthError,
    savedReminders,
    handleCalendarSignIn,
    handleCalendarSignOut,
    saveDeadlineToGoogleCalendar,
  } = useTaxRegion();

  const [selectedCategory, setSelectedCategory] =
    useState<CategoryFilter>('All');
  const [pendingDeadline, setPendingDeadline] =
    useState<ComputedTaxDeadline | null>(null);
  const [isCreatingEvent, setIsCreatingEvent] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);
  const [justAddedSummary, setJustAddedSummary] = useState<string | null>(null);

  const activeProfile = useMemo(
    () => getRegionProfile(selectedTaxRegion),
    [selectedTaxRegion]
  );

  const upcomingDeadlines = useMemo(
    () => getUpcomingDeadlinesForRegion(selectedTaxRegion),
    [selectedTaxRegion]
  );

  const filteredDeadlines = useMemo(
    () =>
      selectedCategory === 'All'
        ? upcomingDeadlines
        : upcomingDeadlines.filter((d) => d.category === selectedCategory),
    [upcomingDeadlines, selectedCategory]
  );

  const availableCategories = useMemo(() => {
    const present = new Set(upcomingDeadlines.map((d) => d.category));
    return CATEGORY_FILTERS.filter(
      (cat) => cat === 'All' || present.has(cat)
    );
  }, [upcomingDeadlines]);

  const handleOpenConfirm = (deadline: ComputedTaxDeadline) => {
    setCreateError(null);
    setPendingDeadline(deadline);
  };

  const handleConfirmCreateReminder = async () => {
    if (!pendingDeadline) return;
    setCreateError(null);

    if (needsCalendarAuth) {
      const signedIn = await handleCalendarSignIn();
      if (!signedIn) return;
    }

    setIsCreatingEvent(true);
    try {
      const created = await saveDeadlineToGoogleCalendar(
        pendingDeadline,
        activeProfile.country
      );
      setJustAddedSummary(
        `Reminder added to Google Calendar for ${created.dueDateISO}`
      );
      setPendingDeadline(null);
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Could not add reminder to Google Calendar.';
      setCreateError(
        msg === 'AUTH_REQUIRED'
          ? 'Your Google Calendar session expired. Please sign in with Google below.'
          : msg
      );
    } finally {
      setIsCreatingEvent(false);
    }
  };

  const handleAskAssistant = (deadline: ComputedTaxDeadline) => {
    if (onAskAssistantQuestion) {
      onAskAssistantQuestion(deadline.region, deadline.assistantQuestion);
    } else {
      openAssistantWithTaxTopic(
        deadline.region,
        deadline.assistantQuestion,
        'ai'
      );
    }
  };

  const urgencyBadgeStyles: Record<ComputedTaxDeadline['urgency'], string> = {
    urgent:
      'bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800',
    soon: 'bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-800',
    scheduled:
      'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800',
  };

  // ==================== COMPACT MODE (EMBEDDED IN SUPPORT ASSISTANT) ====================
  if (variant === 'compact') {
    return (
      <div className="flex-1 flex flex-col min-h-0 bg-slate-50/50 dark:bg-[#0a1222] relative">
        {/* Region Switcher + Google Calendar Auth Strip */}
        <div className="p-3 bg-white dark:bg-[#0c1527] border-b border-slate-200 dark:border-slate-800 space-y-2.5 shrink-0">
          <div className="flex items-center justify-between gap-2">
            <div className="text-[11px] font-bold text-[#0866FF] dark:text-[#84cc16] flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-[#84cc16]" />
              <span>Regional Tax Calendar</span>
            </div>
            {needsCalendarAuth ? (
              <GoogleSignInButton
                onClick={handleCalendarSignIn}
                disabled={isSigningInCalendar}
                label={isSigningInCalendar ? 'Connecting...' : 'Sign in with Google'}
                compact
              />
            ) : (
              <div className="flex items-center gap-1.5 text-[10px] font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 px-2 py-1 rounded-lg">
                <CheckCircle2 className="w-3 h-3 shrink-0" />
                <span className="truncate max-w-[115px]">
                  {calendarUser?.email || 'Calendar Ready'}
                </span>
                <button
                  type="button"
                  onClick={handleCalendarSignOut}
                  title="Sign out of Google Calendar"
                  className="text-slate-400 hover:text-rose-500 ml-0.5 cursor-pointer"
                >
                  <LogOut className="w-3 h-3" />
                </button>
              </div>
            )}
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 scrollbar-thin">
            {REGIONAL_TAX_PROFILES.map((profile) => {
              const active = profile.code === selectedTaxRegion;
              return (
                <button
                  key={profile.code}
                  type="button"
                  onClick={() => {
                    setSelectedTaxRegion(profile.code);
                    setSelectedCategory('All');
                  }}
                  className={`shrink-0 px-2.5 py-1 rounded-xl text-[11px] font-bold border transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#0866FF] dark:bg-blue-600 text-white border-[#0866FF] dark:border-blue-500'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {profile.flag} {profile.country}
                </button>
              );
            })}
          </div>
        </div>

        {/* Scrollable Deadlines List */}
        <div className="flex-1 overflow-y-auto p-3.5 space-y-2.5 text-xs">
          {justAddedSummary && (
            <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200 text-[11px] font-semibold flex items-center justify-between gap-2">
              <span className="flex items-center gap-1.5">
                <CalendarCheck2 className="w-3.5 h-3.5 shrink-0 text-[#84cc16]" />
                <span>{justAddedSummary}</span>
              </span>
              <button
                type="button"
                onClick={() => setJustAddedSummary(null)}
                className="text-emerald-600 dark:text-emerald-300"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {calendarAuthError && (
            <div className="p-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-[11px]">
              {calendarAuthError}
            </div>
          )}

          <div className="p-2.5 rounded-xl bg-[#0866FF] text-white flex items-center justify-between gap-2">
            <div>
              <div className="text-[11px] font-bold">
                {activeProfile.flag} {activeProfile.authorityFull}
              </div>
              <div className="text-[10px] text-slate-300">
                Portal: {activeProfile.portalName}
              </div>
            </div>
            <span className="text-[10px] font-bold text-[#84cc16] tabular-nums shrink-0">
              {upcomingDeadlines.length} Deadlines
            </span>
          </div>

          {filteredDeadlines.map((deadline) => {
            const saved = savedReminders[deadline.id];
            return (
              <div
                key={deadline.id}
                className="p-3 rounded-2xl bg-white dark:bg-[#0e192e] border border-slate-200/90 dark:border-slate-800 space-y-2 shadow-2xs"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap mb-1">
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-[#0866FF] dark:text-blue-300">
                        {deadline.category}
                      </span>
                      <span
                        className={`text-[10px] font-bold px-1.5 py-0.5 rounded border tabular-nums ${
                          urgencyBadgeStyles[deadline.urgency]
                        }`}
                      >
                        {deadline.daysRemaining === 0
                          ? 'Due Today'
                          : `In ${deadline.daysRemaining}d`}
                      </span>
                    </div>
                    <h4 className="text-xs font-bold text-slate-900 dark:text-white leading-snug">
                      {deadline.title}
                    </h4>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                  <Clock className="w-3 h-3 text-[#84cc16] shrink-0" />
                  <span>{deadline.formattedDate}</span>
                  <span className="text-slate-400">·</span>
                  <span className="text-slate-500 dark:text-slate-400 font-normal">
                    {deadline.recurrenceLabel}
                  </span>
                </div>

                <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
                  {deadline.summary}
                </p>

                <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2 flex-wrap">
                  <button
                    type="button"
                    onClick={() => handleAskAssistant(deadline)}
                    className="text-[10px] font-bold text-[#0866FF] dark:text-blue-300 hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    <Bot className="w-3 h-3 text-[#84cc16]" />
                    <span>Ask AI Rules</span>
                  </button>

                  {saved ? (
                    <a
                      href={saved.htmlLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 text-[10px] font-bold"
                    >
                      <CalendarCheck2 className="w-3 h-3" />
                      <span>Added · View</span>
                      <ExternalLink className="w-2.5 h-2.5" />
                    </a>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleOpenConfirm(deadline)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#0866FF] dark:bg-[#84cc16] text-white dark:text-[#0b1528] text-[10px] font-bold hover:opacity-95 transition-opacity cursor-pointer"
                    >
                      <CalendarPlus className="w-3 h-3" />
                      <span>Add to Google Calendar</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Confirmation Dialog Inside SupportAssistant */}
        {pendingDeadline && (
          <div className="absolute inset-0 z-30 bg-slate-950/70 backdrop-blur-xs p-4 flex items-center justify-center">
            <div className="w-full max-w-sm rounded-2xl bg-white dark:bg-[#0c1628] border border-slate-200 dark:border-slate-700 p-4 shadow-2xl space-y-3 text-xs">
              <div className="flex items-start justify-between gap-2">
                <div className="font-bold text-sm text-[#0b1528] dark:text-white flex items-center gap-1.5">
                  <CalendarPlus className="w-4 h-4 text-[#84cc16]" />
                  <span>Confirm Google Calendar Reminder</span>
                </div>
                <button
                  type="button"
                  onClick={() => setPendingDeadline(null)}
                  className="text-slate-400 hover:text-slate-600 dark:hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#081020] border border-slate-200/80 dark:border-slate-800 space-y-1">
                <div className="font-bold text-slate-900 dark:text-white">
                  [MsmeBooks] {activeProfile.country}: {pendingDeadline.title}
                </div>
                <div className="text-slate-600 dark:text-slate-300">
                  Date: <strong>{pendingDeadline.formattedDate}</strong> (09:00{' '}
                  {pendingDeadline.timezone})
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  Reminders: 48h email alert + 24h popup alert
                </div>
              </div>

              {createError && (
                <div className="p-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-[11px]">
                  {createError}
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setPendingDeadline(null)}
                  className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 font-semibold cursor-pointer"
                >
                  Cancel
                </button>

                {needsCalendarAuth ? (
                  <GoogleSignInButton
                    onClick={handleConfirmCreateReminder}
                    disabled={isSigningInCalendar || isCreatingEvent}
                    label={
                      isSigningInCalendar || isCreatingEvent
                        ? 'Connecting & Saving...'
                        : 'Sign in with Google & Add'
                    }
                    compact
                  />
                ) : (
                  <button
                    type="button"
                    onClick={handleConfirmCreateReminder}
                    disabled={isCreatingEvent}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0866FF] dark:bg-[#84cc16] text-white dark:text-[#0b1528] font-bold cursor-pointer disabled:opacity-50"
                  >
                    {isCreatingEvent && (
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    )}
                    <span>Confirm & Create Event</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // ==================== FULL LANDING SECTION MODE ====================
  return (
    <section
      id="regional-tax-calendar"
      className="py-16 lg:py-24 bg-white dark:bg-[#060c18] border-b border-slate-200 dark:border-slate-800 relative overflow-hidden transition-colors duration-200"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header + Google Calendar Connection Status (Full-width expanded) */}
        <div className="flex flex-col gap-5 mb-10">
          <div className="w-full">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#0866FF]/10 dark:bg-blue-950/60 border border-[#0866FF]/20 dark:border-blue-800 text-[#0866FF] dark:text-blue-300 text-xs font-bold mb-3 uppercase tracking-wider">
              <Calendar className="w-3.5 h-3.5 text-[#84cc16]" />
              <span>
                {t('taxCalendar.badge', 'Regional Tax Calendar')}
              </span>
            </div>

            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
              <div className="flex-1">
                <h2 className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold text-[#0b1528] dark:text-white tracking-tight leading-tight mb-3 font-display">
                  {t(
                    'taxCalendar.heading',
                    'Upcoming Statutory Deadlines Synced With Your Google Calendar.'
                  )}
                </h2>

                <p className="text-base sm:text-lg text-slate-600 dark:text-slate-400 leading-relaxed max-w-5xl">
                  {t(
                    'taxCalendar.subtitle',
                    'Select your African jurisdiction to inspect upcoming VAT, PAYE, WHT, e-Invoicing, and Corporate Tax due dates—synced live with SupportAssistant and exportable straight to Google Calendar.'
                  )}
                </p>
              </div>

              {/* Google Calendar Sign-In / Connected Bar */}
              <div className="rounded-2xl bg-[#f8fafc] dark:bg-[#0b1424] border border-slate-200 dark:border-slate-800 p-4 shadow-xs self-start lg:self-end shrink-0 max-w-full">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-2">
              Google Calendar Integration
            </div>
            {needsCalendarAuth ? (
              <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
                <GoogleSignInButton
                  onClick={handleCalendarSignIn}
                  disabled={isSigningInCalendar}
                  label={
                    isSigningInCalendar
                      ? 'Connecting Google...'
                      : 'Sign in with Google'
                  }
                />
              </div>
            ) : (
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shrink-0" />
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-[#0b1528] dark:text-white truncate">
                      Connected to Google Calendar
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                      {calendarUser?.email || 'Ready to add filing reminders'}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleCalendarSignOut}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-[11px] font-semibold text-slate-600 dark:text-slate-300 hover:text-rose-600 dark:hover:text-rose-400 cursor-pointer shrink-0"
                >
                  <LogOut className="w-3 h-3" />
                  <span>Disconnect</span>
                </button>
              </div>
            )}
              </div>
            </div>
          </div>
        </div>

        {/* Status Feedback Alerts */}
        {justAddedSummary && (
          <div
            role="status"
            aria-live="polite"
            className="mb-6 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 px-5 py-3.5 text-emerald-900 dark:text-emerald-200 text-xs sm:text-sm font-semibold flex items-center justify-between gap-3"
          >
            <span className="flex items-center gap-2">
              <CalendarCheck2 className="w-4 h-4 text-[#65a30d] dark:text-[#84cc16] shrink-0" />
              <span>{justAddedSummary}</span>
            </span>
            <button
              type="button"
              onClick={() => setJustAddedSummary(null)}
              className="text-emerald-600 dark:text-emerald-300 hover:opacity-80 cursor-pointer"
              aria-label="Dismiss notification"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {calendarAuthError && (
          <div className="mb-6 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 px-5 py-3.5 text-rose-800 dark:text-rose-200 text-xs sm:text-sm">
            {calendarAuthError}
          </div>
        )}

        {/* Synced Region Tabs & Category Filter */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6">
          <div
            className="flex flex-wrap items-center gap-2"
            role="tablist"
            aria-label="Select African tax jurisdiction"
          >
            {REGIONAL_TAX_PROFILES.map((profile) => {
              const isSelected = profile.code === selectedTaxRegion;
              return (
                <button
                  key={profile.code}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => {
                    setSelectedTaxRegion(profile.code);
                    setSelectedCategory('All');
                  }}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-[#0866FF] dark:bg-[#84cc16] text-white dark:text-[#0b1528] border-[#0866FF] dark:border-[#84cc16] shadow-sm'
                      : 'bg-[#f8fafc] dark:bg-[#0b1424] text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  {profile.flag} {profile.country}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {availableCategories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-slate-900 dark:bg-blue-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Active Jurisdiction Context Banner (Linked with SupportAssistant) */}
        <div className="rounded-2xl bg-[#0866FF] dark:bg-[#0b1a36] text-white p-5 mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4 border border-blue-900/60">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-bold text-[#a3e635]">
              <Scale className="w-4 h-4" />
              <span>
                {activeProfile.flag} {activeProfile.authorityFull} ·{' '}
                {activeProfile.portalName}
              </span>
            </div>
            <div className="text-xs sm:text-sm text-slate-200">
              Standard VAT: <strong>{activeProfile.vatRate}</strong> · Corporate
              Tax: <strong>{activeProfile.citStandard}</strong>
            </div>
          </div>

          <button
            type="button"
            onClick={() =>
              openAssistantWithTaxTopic(
                selectedTaxRegion,
                activeProfile.sampleQuestions[0],
                'ai'
              )
            }
            className="shrink-0 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#84cc16] hover:bg-[#9ae620] text-[#0b1528] text-xs font-extrabold shadow-sm transition-colors cursor-pointer"
          >
            <Bot className="w-4 h-4" />
            <span>Ask SupportAssistant About {activeProfile.country} Tax</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Upcoming Deadlines Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredDeadlines.map((deadline) => {
            const saved = savedReminders[deadline.id];
            return (
              <div
                key={deadline.id}
                className="rounded-2xl bg-[#f8fafc] dark:bg-[#0b1424] border border-slate-200/90 dark:border-slate-800 p-5 flex flex-col justify-between hover:border-blue-300 dark:hover:border-blue-700 hover:shadow-md transition-all"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-md bg-white dark:bg-[#0f1c33] text-[#0866FF] dark:text-blue-300 border border-slate-200 dark:border-slate-700">
                      {deadline.category} · {deadline.frequency}
                    </span>

                    <span
                      className={`text-[11px] font-bold px-2.5 py-0.5 rounded-md border tabular-nums ${
                        urgencyBadgeStyles[deadline.urgency]
                      }`}
                    >
                      {deadline.daysRemaining === 0
                        ? 'Due Today'
                        : `In ${deadline.daysRemaining} days`}
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-[#0b1528] dark:text-white font-display leading-snug mb-2">
                    {deadline.title}
                  </h3>

                  <div className="flex items-center gap-2 text-xs font-bold text-[#0866FF] dark:text-[#84cc16] mb-3">
                    <Clock className="w-3.5 h-3.5 shrink-0" />
                    <span>{deadline.formattedDate}</span>
                  </div>

                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed mb-3">
                    {deadline.summary}
                  </p>

                  <div className="p-2.5 rounded-xl bg-rose-50/70 dark:bg-rose-950/30 border border-rose-200/70 dark:border-rose-900/50 text-[11px] text-rose-700 dark:text-rose-300 flex items-start gap-2">
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                    <span>
                      <strong>Late Risk:</strong> {deadline.penaltyRisk}
                    </span>
                  </div>
                </div>

                <div className="mt-4 pt-3.5 border-t border-slate-200/80 dark:border-slate-800 space-y-2.5">
                  <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                    <span className="truncate">{deadline.portal}</span>
                    <button
                      type="button"
                      onClick={() => handleAskAssistant(deadline)}
                      className="shrink-0 font-bold text-[#0866FF] dark:text-blue-300 hover:underline inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Bot className="w-3 h-3 text-[#84cc16]" />
                      <span>Ask AI</span>
                    </button>
                  </div>

                  {saved ? (
                    <div className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800">
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                        <CalendarCheck2 className="w-4 h-4" />
                        <span>Added to Calendar</span>
                      </span>
                      <a
                        href={saved.htmlLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[11px] font-bold text-[#0866FF] dark:text-[#84cc16] hover:underline"
                      >
                        <span>Open</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleOpenConfirm(deadline)}
                      className="w-full py-2.5 px-3.5 rounded-xl bg-[#0866FF] dark:bg-[#84cc16] hover:bg-[#0652CC] dark:hover:bg-[#9ae620] text-white dark:text-[#0b1528] text-xs font-bold flex items-center justify-center gap-2 shadow-xs transition-colors cursor-pointer"
                    >
                      <CalendarPlus className="w-4 h-4" />
                      <span>Add to Google Calendar</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Explicit Confirmation Dialog Before Creating Google Calendar Event */}
      {pendingDeadline && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-calendar-title"
          className="fixed inset-0 z-[70] bg-slate-950/70 backdrop-blur-xs p-4 flex items-center justify-center"
        >
          <div className="w-full max-w-md rounded-3xl bg-white dark:bg-[#0c1628] border border-slate-200 dark:border-slate-700 p-6 shadow-2xl space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-[#0866FF] text-[#84cc16] flex items-center justify-center shrink-0">
                  <CalendarPlus className="w-5 h-5" />
                </div>
                <div>
                  <h3
                    id="confirm-calendar-title"
                    className="text-base font-extrabold text-[#0b1528] dark:text-white font-display"
                  >
                    Add Tax Reminder to Google Calendar
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Review event details before saving to your primary calendar.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setPendingDeadline(null)}
                aria-label="Close confirmation dialog"
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="rounded-2xl bg-slate-50 dark:bg-[#081020] border border-slate-200/80 dark:border-slate-800 p-4 space-y-2 text-xs">
              <div className="font-bold text-slate-900 dark:text-white text-sm">
                [MsmeBooks] {activeProfile.country}: {pendingDeadline.title} (
                {pendingDeadline.authority})
              </div>
              <div className="text-slate-600 dark:text-slate-300">
                <strong>Filing Date:</strong> {pendingDeadline.formattedDate} ·
                09:00 AM ({pendingDeadline.timezone})
              </div>
              <div className="text-slate-600 dark:text-slate-300">
                <strong>Portal:</strong> {pendingDeadline.portal}
              </div>
              <div className="text-slate-500 dark:text-slate-400 flex items-center gap-1.5 pt-1">
                <ShieldCheck className="w-3.5 h-3.5 text-[#84cc16] shrink-0" />
                <span>
                  Includes 48-hour email & 24-hour popup alerts before due date.
                </span>
              </div>
            </div>

            {createError && (
              <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs">
                {createError}
              </div>
            )}

            <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setPendingDeadline(null)}
                className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 text-xs font-bold hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
              >
                Cancel
              </button>

              {needsCalendarAuth ? (
                <GoogleSignInButton
                  onClick={handleConfirmCreateReminder}
                  disabled={isSigningInCalendar || isCreatingEvent}
                  label={
                    isSigningInCalendar || isCreatingEvent
                      ? 'Connecting & Saving...'
                      : 'Sign in with Google & Add'
                  }
                />
              ) : (
                <button
                  type="button"
                  onClick={handleConfirmCreateReminder}
                  disabled={isCreatingEvent}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#0866FF] dark:bg-[#84cc16] hover:bg-[#0652CC] dark:hover:bg-[#9ae620] text-white dark:text-[#0b1528] text-xs font-bold shadow-md cursor-pointer disabled:opacity-50"
                >
                  {isCreatingEvent && (
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  )}
                  <span>Confirm & Add Reminder</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
