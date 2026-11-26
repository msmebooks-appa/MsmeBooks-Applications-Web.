import React from 'react';
import { Palette, Monitor, Sunset, Sunrise, Clock, RotateCcw } from 'lucide-react';
import {
  useTheme,
  DEFAULT_AUTO_DARK_SCHEDULE,
  AutoDarkSchedule,
} from '../../context/ThemeContext';
import { ThemeToggle } from './ThemeToggle';
import { useToast } from '../../context/ToastContext';

interface SchedulePreset {
  id: string;
  label: string;
  schedule: AutoDarkSchedule;
}

const SCHEDULE_PRESETS: SchedulePreset[] = [
  {
    id: 'standard',
    label: 'Standard (18:30 – 06:30)',
    schedule: { sunsetTime: '18:30', sunriseTime: '06:30' },
  },
  {
    id: 'early',
    label: 'Early Dusk (17:30 – 06:00)',
    schedule: { sunsetTime: '17:30', sunriseTime: '06:00' },
  },
  {
    id: 'late',
    label: 'Late Dusk (19:30 – 07:00)',
    schedule: { sunsetTime: '19:30', sunriseTime: '07:00' },
  },
];

export const AutoDarkModeCard: React.FC = () => {
  const {
    theme,
    resolvedTheme,
    isDark,
    systemIsDark,
    schedule,
    scheduleIsDark,
    nextScheduleTransition,
    setTheme,
    setSchedule,
  } = useTheme();
  const toast = useToast();

  const applyPreset = (preset: SchedulePreset) => {
    setSchedule(preset.schedule);
    if (theme !== 'schedule') {
      setTheme('schedule');
    }
    toast.success(
      'Auto-Dark Schedule Updated',
      `Dark mode active from ${preset.schedule.sunsetTime} to ${preset.schedule.sunriseTime}.`
    );
  };

  const handleTimeChange = (field: keyof AutoDarkSchedule, value: string) => {
    if (!value) return;
    const updated = { ...schedule, [field]: value };
    setSchedule(updated);
    toast.info(
      'Schedule Saved',
      `Sunset–Sunrise window updated to ${updated.sunsetTime} – ${updated.sunriseTime}.`
    );
  };

  const modeSummary =
    theme === 'schedule'
      ? `Sunset–Sunrise (${schedule.sunsetTime} – ${schedule.sunriseTime})`
      : theme === 'system'
      ? `System Preference (${systemIsDark ? 'OS Dark' : 'OS Light'})`
      : `Manual (${resolvedTheme === 'dark' ? 'Dark' : 'Light'})`;

  return (
    <section
      id="auto-dark-mode-section"
      className="p-3.5 sm:p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#071626]/70 space-y-3 sm:space-y-4 text-left"
    >
      {/* Header & Theme Mode Selector */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 sm:gap-4">
        <div className="flex items-start sm:items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#0F4C81]/15 text-[#0F4C81] dark:text-[#9AE61C] flex items-center justify-center shrink-0">
            <Palette className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h3 className="text-sm font-bold text-[#072644] dark:text-white">
              Display &amp; Auto-Dark Mode
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Active: <strong className="text-[#072644] dark:text-white capitalize">{resolvedTheme}</strong>{' '}
              <span aria-hidden="true">·</span> Source: {modeSummary}
            </p>
          </div>
        </div>

        <ThemeToggle variant="segmented" showLabels />
      </div>

      {/* Mode-Specific Details */}
      {theme === 'system' && (
        <div className="pt-3 border-t border-slate-200/80 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div className="flex items-start gap-2.5">
            <Monitor className="w-4 h-4 text-[#0F4C81] dark:text-[#9AE61C] mt-0.5 shrink-0" />
            <div className="space-y-0.5">
              <p className="font-bold text-[#072644] dark:text-white">
                Syncing with Device System Preferences
              </p>
              <p className="text-slate-500 dark:text-slate-400">
                Your operating system currently prefers{' '}
                <strong className="text-[#072644] dark:text-white">
                  {systemIsDark ? 'Dark Mode' : 'Light Mode'}
                </strong>
                . MsmeBooks switches instantaneously whenever your OS theme changes.
              </p>
            </div>
          </div>

          <button
            type="button"
            id="btn-switch-to-schedule-mode"
            onClick={() => {
              setTheme('schedule');
              toast.info(
                'Sunset–Sunrise Auto-Dark Enabled',
                `Following ${schedule.sunsetTime} – ${schedule.sunriseTime} local time window.`
              );
            }}
            className="min-h-[38px] px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0A1F36] hover:border-[#0F4C81] text-[#0F4C81] dark:text-[#9AE61C] font-bold whitespace-nowrap shrink-0 cursor-pointer transition-colors"
          >
            Use Sunset–Sunrise Instead
          </button>
        </div>
      )}

      {theme === 'schedule' && (
        <div className="pt-3 sm:pt-3.5 border-t border-slate-200/80 dark:border-slate-800 space-y-3 sm:space-y-4">
          {/* Status & Next Transition */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2 text-[#072644] dark:text-white font-bold">
              {scheduleIsDark ? (
                <Sunset className="w-4 h-4 text-[#84CC16] shrink-0" />
              ) : (
                <Sunrise className="w-4 h-4 text-amber-500 shrink-0" />
              )}
              <span>
                {scheduleIsDark
                  ? 'Nighttime Window Active — Dark Theme Applied'
                  : 'Daytime Window Active — Light Theme Applied'}
              </span>
            </div>

            <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400 font-medium tabular-nums">
              <Clock className="w-3.5 h-3.5 text-[#0F4C81] dark:text-[#9AE61C]" />
              <span>{nextScheduleTransition}</span>
            </div>
          </div>

          {/* Preset Schedule Buttons */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 mr-1">
              Presets:
            </span>
            {SCHEDULE_PRESETS.map((preset) => {
              const isPresetActive =
                preset.schedule.sunsetTime === schedule.sunsetTime &&
                preset.schedule.sunriseTime === schedule.sunriseTime;
              return (
                <button
                  key={preset.id}
                  type="button"
                  id={`btn-schedule-preset-${preset.id}`}
                  onClick={() => applyPreset(preset)}
                  className={`min-h-[36px] px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                    isPresetActive
                      ? 'bg-[#0F4C81] text-white shadow-xs'
                      : 'bg-white dark:bg-[#0A1F36] border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-[#0F4C81]/50'
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>

          {/* Sunset & Sunrise Time Pickers */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="block space-y-1">
              <span className="text-xs font-bold text-[#072644] dark:text-slate-200 flex items-center gap-1.5">
                <Sunset className="w-3.5 h-3.5 text-[#0F4C81] dark:text-[#9AE61C]" />
                Sunset (Dark Mode Starts)
              </span>
              <input
                type="time"
                id="input-sunset-time"
                value={schedule.sunsetTime}
                onChange={(e) => handleTimeChange('sunsetTime', e.target.value)}
                className="w-full min-h-[44px] sm:min-h-[40px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0A1F36] text-base sm:text-sm font-mono tabular-nums text-[#072644] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0F4C81] dark:focus:ring-[#84CC16]"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-bold text-[#072644] dark:text-slate-200 flex items-center gap-1.5">
                <Sunrise className="w-3.5 h-3.5 text-amber-500" />
                Sunrise (Light Mode Resumes)
              </span>
              <input
                type="time"
                id="input-sunrise-time"
                value={schedule.sunriseTime}
                onChange={(e) => handleTimeChange('sunriseTime', e.target.value)}
                className="w-full min-h-[44px] sm:min-h-[40px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0A1F36] text-base sm:text-sm font-mono tabular-nums text-[#072644] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0F4C81] dark:focus:ring-[#84CC16]"
              />
            </label>
          </div>

          <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
            <span>
              Evaluated continuously against your device&apos;s local clock.
            </span>
            {(schedule.sunsetTime !== DEFAULT_AUTO_DARK_SCHEDULE.sunsetTime ||
              schedule.sunriseTime !== DEFAULT_AUTO_DARK_SCHEDULE.sunriseTime) && (
              <button
                type="button"
                onClick={() => {
                  setSchedule(DEFAULT_AUTO_DARK_SCHEDULE);
                  toast.info(
                    'Default Schedule Restored',
                    'Reset Sunset–Sunrise window to 18:30 – 06:30.'
                  );
                }}
                className="inline-flex items-center gap-1 font-bold text-[#0F4C81] dark:text-[#9AE61C] hover:underline cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reset Default</span>
              </button>
            )}
          </div>
        </div>
      )}

      {(theme === 'light' || theme === 'dark') && (
        <div className="pt-3 border-t border-slate-200/80 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs">
          <p className="text-slate-500 dark:text-slate-400">
            Manual mode is locked to <strong className="text-[#072644] dark:text-white">{isDark ? 'Dark' : 'Light'}</strong>. Switch to{' '}
            <button
              type="button"
              onClick={() => {
                setTheme('system');
                toast.info('Auto-Dark: System Enabled', 'Theme will follow your device preference.');
              }}
              className="font-bold text-[#0F4C81] dark:text-[#9AE61C] hover:underline cursor-pointer"
            >
              System
            </button>{' '}
            or{' '}
            <button
              type="button"
              onClick={() => {
                setTheme('schedule');
                toast.info(
                  'Auto-Dark: Sunset–Sunrise Enabled',
                  `Scheduled dark mode from ${schedule.sunsetTime} to ${schedule.sunriseTime}.`
                );
              }}
              className="font-bold text-[#0F4C81] dark:text-[#9AE61C] hover:underline cursor-pointer"
            >
              Sunset–Sunrise
            </button>{' '}
            for automatic transitions.
          </p>
        </div>
      )}
    </section>
  );
};
