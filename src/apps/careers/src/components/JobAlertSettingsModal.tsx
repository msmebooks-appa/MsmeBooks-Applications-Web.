import React, { useState, useEffect, useMemo } from 'react';
import {
  X,
  Bell,
  Mail,
  DollarSign,
  Building2,
  Briefcase,
  CheckCircle2,
  Sliders,
  Sparkles,
  Check,
  Send,
  Globe,
  Trash2,
  Zap,
  Clock,
  Calendar,
  Search,
} from 'lucide-react';
import { FilterPreset } from '../types/career';

export type DigestFrequency = 'immediate' | 'daily' | 'weekly';

export interface SavedSearchDigestSetting {
  enabled: boolean;
  frequency: DigestFrequency;
}

export interface AlertPreferenceSettings {
  email: string;
  industries: string[];
  roles: string[];
  minSalary: number;
  workArrangements: string[];
  frequency: DigestFrequency;
  notifyOnSalaryIncrease: boolean;
  savedSearchDigests?: Record<string, SavedSearchDigestSetting>;
  active: boolean;
  lastUpdated: string;
}

interface JobAlertSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialRole?: string;
  initialIndustry?: string;
  initialSearchQuery?: string;
  savedSearches?: FilterPreset[];
  onSaveSuccess?: (settings: AlertPreferenceSettings) => void;
}

const AVAILABLE_INDUSTRIES = [
  'FinTech',
  'SaaS & Cloud',
  'E-Commerce & Retail',
  'HealthTech & Biotech',
  'AgTech & Agriculture',
  'CleanTech & Solar',
  'EdTech & Learning',
  'Logistics & Supply Chain',
  'Banking & Insurance',
  'Media & Creative',
];

const AVAILABLE_ROLES = [
  'Software Engineering',
  'Frontend Developer',
  'Backend Engineer',
  'Full Stack Developer',
  'DevOps & SRE',
  'Product Manager',
  'Product Designer (UI/UX)',
  'Data & AI Engineer',
  'Finance & Accounting',
  'Sales & Growth',
];

const WORK_ARRANGEMENTS = ['Remote', 'Hybrid', 'On-site'];

const DIGEST_OPTIONS: Array<{
  value: DigestFrequency;
  label: string;
  shortLabel: string;
  schedule: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  {
    value: 'immediate',
    label: 'Instant Emails',
    shortLabel: 'Instant',
    schedule: 'Real-time dispatch',
    description: 'Receive an email immediately whenever a new role matches your saved searches.',
    icon: Zap,
  },
  {
    value: 'daily',
    label: 'Daily Digest',
    shortLabel: 'Daily',
    schedule: 'Every day · 9:00 AM UTC',
    description: 'Get one clean summary email each morning bundling all newly matched jobs.',
    icon: Clock,
  },
  {
    value: 'weekly',
    label: 'Weekly Digest',
    shortLabel: 'Weekly',
    schedule: 'Mondays · 9:00 AM UTC',
    description: 'Receive a curated weekly roundup of top matching roles and salary updates.',
    icon: Calendar,
  },
];

export const JobAlertSettingsModal: React.FC<JobAlertSettingsModalProps> = ({
  isOpen,
  onClose,
  initialRole,
  initialIndustry,
  initialSearchQuery,
  savedSearches,
  onSaveSuccess,
}) => {
  const [activeTab, setActiveTab] = useState<'criteria' | 'email-preferences'>('criteria');

  // Load existing saved settings
  const [settings, setSettings] = useState<AlertPreferenceSettings>(() => {
    try {
      const stored = localStorage.getItem('msmebooks_job_alert_settings');
      if (stored) return JSON.parse(stored);
    } catch {}
    return {
      email: '',
      industries: ['FinTech', 'SaaS & Cloud'],
      roles: ['Software Engineering'],
      minSalary: 2500,
      workArrangements: ['Remote', 'Hybrid'],
      frequency: 'daily',
      notifyOnSalaryIncrease: true,
      savedSearchDigests: {},
      active: true,
      lastUpdated: new Date().toISOString(),
    };
  });

  const [emailInput, setEmailInput] = useState(settings.email);
  const [selectedIndustries, setSelectedIndustries] = useState<string[]>(settings.industries);
  const [selectedRoles, setSelectedRoles] = useState<string[]>(settings.roles);
  const [minSalaryInput, setMinSalaryInput] = useState<number>(settings.minSalary);
  const [selectedArrangements, setSelectedArrangements] = useState<string[]>(settings.workArrangements);
  const [frequency, setFrequency] = useState<DigestFrequency>(settings.frequency);
  const [notifyOnSalary, setNotifyOnSalary] = useState(settings.notifyOnSalaryIncrease);
  const [savedSearchDigests, setSavedSearchDigests] = useState<Record<string, SavedSearchDigestSetting>>(
    () => settings.savedSearchDigests || {}
  );

  const [savedSuccessToast, setSavedSuccessToast] = useState(false);
  const [testEmailSentToast, setTestEmailSentToast] = useState(false);
  const [unsubscribedToast, setUnsubscribedToast] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // Resolve saved searches from prop or localStorage
  const effectiveSavedSearches = useMemo<FilterPreset[]>(() => {
    if (savedSearches && savedSearches.length > 0) {
      return savedSearches;
    }
    try {
      const stored = localStorage.getItem('msmebooks_saved_filter_presets');
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {}
    return [];
  }, [savedSearches, isOpen]);

  // Prepopulate if initial query provided
  useEffect(() => {
    if (initialRole && !selectedRoles.includes(initialRole)) {
      setSelectedRoles((prev) => [...prev, initialRole]);
    }
    if (initialIndustry && !selectedIndustries.includes(initialIndustry)) {
      setSelectedIndustries((prev) => [...prev, initialIndustry]);
    }
    if (initialSearchQuery && !selectedRoles.some((r) => r.toLowerCase().includes(initialSearchQuery.toLowerCase()))) {
      setSelectedRoles((prev) => [...prev, initialSearchQuery]);
    }
  }, [initialRole, initialIndustry, initialSearchQuery]);

  if (!isOpen) return null;

  const toggleIndustry = (ind: string) => {
    setSelectedIndustries((prev) =>
      prev.includes(ind) ? prev.filter((i) => i !== ind) : [...prev, ind]
    );
  };

  const toggleRole = (r: string) => {
    setSelectedRoles((prev) =>
      prev.includes(r) ? prev.filter((item) => item !== r) : [...prev, r]
    );
  };

  const toggleArrangement = (arr: string) => {
    setSelectedArrangements((prev) =>
      prev.includes(arr) ? prev.filter((a) => a !== arr) : [...prev, arr]
    );
  };

  const getSearchDigestConfig = (searchId: string): SavedSearchDigestSetting => {
    return savedSearchDigests[searchId] || { enabled: true, frequency };
  };

  const updateSavedSearchDigest = (
    searchId: string,
    patch: Partial<SavedSearchDigestSetting>
  ) => {
    setSavedSearchDigests((prev) => {
      const current = prev[searchId] || { enabled: true, frequency };
      return {
        ...prev,
        [searchId]: { ...current, ...patch },
      };
    });
  };

  const applyCadenceToAllSearches = (cadence: DigestFrequency) => {
    setFrequency(cadence);
    setSavedSearchDigests((prev) => {
      const next = { ...prev };
      effectiveSavedSearches.forEach((preset) => {
        const current = next[preset.id] || { enabled: true, frequency: cadence };
        next[preset.id] = { ...current, frequency: cadence };
      });
      return next;
    });
  };

  const describePreset = (preset: FilterPreset): string => {
    const parts: string[] = [];
    if (preset.filters.searchQuery) parts.push(`"${preset.filters.searchQuery}"`);
    if (preset.filters.departments?.length) parts.push(preset.filters.departments.join(', '));
    if (preset.filters.workArrangements?.length) parts.push(preset.filters.workArrangements.join('/'));
    if (preset.filters.locations?.length) parts.push(preset.filters.locations.join(', '));
    if (preset.filters.minSalary > 0) {
      parts.push(`${preset.filters.currency !== 'ALL' ? preset.filters.currency + ' ' : ''}${preset.filters.minSalary.toLocaleString()}+`);
    }
    return parts.join(' · ') || 'Custom job board search filter';
  };

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailInput.trim() || !/^\S+@\S+\.\S+$/.test(emailInput)) {
      setErrorMessage('Please provide a valid destination email address.');
      return;
    }
    if (selectedIndustries.length === 0) {
      setActiveTab('criteria');
      setErrorMessage('Please select at least one industry.');
      return;
    }
    if (selectedRoles.length === 0) {
      setActiveTab('criteria');
      setErrorMessage('Please select at least one role/skill focus.');
      return;
    }

    setErrorMessage('');
    const newSettings: AlertPreferenceSettings = {
      email: emailInput.trim(),
      industries: selectedIndustries,
      roles: selectedRoles,
      minSalary: minSalaryInput,
      workArrangements: selectedArrangements,
      frequency,
      notifyOnSalaryIncrease: notifyOnSalary,
      savedSearchDigests,
      active: true,
      lastUpdated: new Date().toISOString(),
    };

    setSettings(newSettings);
    localStorage.setItem('msmebooks_job_alert_settings', JSON.stringify(newSettings));

    // Also add to global alert subscriptions array if not present
    try {
      const storedAlerts = localStorage.getItem('msmebooks_job_alerts');
      const list = storedAlerts ? JSON.parse(storedAlerts) : [];
      const updatedList = [
        ...list.filter((s: { email: string }) => s.email !== newSettings.email),
        {
          id: `alert-pref-${Date.now()}`,
          email: newSettings.email,
          category: newSettings.roles.join(', '),
          department: newSettings.roles[0] || 'Engineering',
          location: newSettings.workArrangements.join(', '),
          employmentType: 'Full-time',
          workArrangement: newSettings.workArrangements[0] || 'Remote',
          frequency: newSettings.frequency,
          verified: true,
          token: `pref_${Date.now()}`,
          dateSubscribed: new Date().toISOString(),
        },
      ];
      localStorage.setItem('msmebooks_job_alerts', JSON.stringify(updatedList));
    } catch {}

    setSavedSuccessToast(true);
    if (onSaveSuccess) onSaveSuccess(newSettings);
    setTimeout(() => {
      setSavedSuccessToast(false);
      onClose();
    }, 1800);
  };

  const handleSendTestDispatch = () => {
    if (!emailInput.trim() || !/^\S+@\S+\.\S+$/.test(emailInput)) {
      setErrorMessage('Please enter a valid email address first.');
      return;
    }
    setErrorMessage('');
    setTestEmailSentToast(true);
    setTimeout(() => setTestEmailSentToast(false), 3000);
  };

  const handleUnsubscribeFromSettings = () => {
    try {
      const email = emailInput.trim();
      const storedAlerts = localStorage.getItem('msmebooks_job_alerts');
      if (storedAlerts && email) {
        const list = JSON.parse(storedAlerts);
        const filtered = list.filter((a: any) => a.email.toLowerCase() !== email.toLowerCase());
        localStorage.setItem('msmebooks_job_alerts', JSON.stringify(filtered));
      }
      localStorage.removeItem('msmebooks_job_alert_settings');
    } catch {}

    setUnsubscribedToast(true);
    setTimeout(() => {
      setUnsubscribedToast(false);
      onClose();
    }, 1800);
  };

  const activeDigestOption =
    DIGEST_OPTIONS.find((opt) => opt.value === frequency) || DIGEST_OPTIONS[1];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="job-alert-modal-title"
        className="bg-white dark:bg-[#131D35] rounded-2xl border border-slate-200 dark:border-slate-700/80 w-full max-w-2xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-5 bg-gradient-to-r from-[#14243A] via-[#1A2E4D] to-[#0066CC] text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/10 backdrop-blur-md flex items-center justify-center text-[#B5E61D] border border-white/20">
              <Bell className="w-5 h-5" />
            </div>
            <div>
              <h3 id="job-alert-modal-title" className="text-base sm:text-lg font-bold flex items-center gap-2">
                <span>Job Alert Settings & Automation</span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#B5E61D]/20 text-[#B5E61D] border border-[#B5E61D]/40 font-bold uppercase">
                  Real-Time Engine
                </span>
              </h3>
              <p className="text-xs text-slate-300">
                Configure your target roles, salary thresholds, and email digest cadence for saved searches.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-white/70 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Tab Switcher */}
        <div className="px-6 pt-3 bg-slate-50 dark:bg-[#0D1527] border-b border-slate-200 dark:border-slate-800 flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab('criteria')}
            className={`px-3.5 py-2 text-xs font-bold border-b-2 transition-colors flex items-center gap-1.5 cursor-pointer -mb-px ${
              activeTab === 'criteria'
                ? 'border-[#0066CC] dark:border-[#38BDF8] text-[#0066CC] dark:text-[#38BDF8]'
                : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>Alert Criteria</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('email-preferences')}
            className={`px-3.5 py-2 text-xs font-bold border-b-2 transition-colors flex items-center gap-1.5 cursor-pointer -mb-px ${
              activeTab === 'email-preferences'
                ? 'border-[#0066CC] dark:border-[#38BDF8] text-[#0066CC] dark:text-[#38BDF8]'
                : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <Mail className="w-3.5 h-3.5" />
            <span>Email Notification Preferences</span>
            <span className="px-1.5 py-0.5 rounded-full text-[10px] font-extrabold bg-[#B5E61D]/30 text-[#14243A] dark:bg-[#B5E61D]/20 dark:text-[#D4F75E]">
              {activeDigestOption.shortLabel}
            </span>
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSaveSettings} className="p-6 overflow-y-auto space-y-5 text-xs flex-1">
          {errorMessage && (
            <div className="p-3 bg-rose-50 dark:bg-rose-950/60 border border-rose-300 dark:border-rose-800 rounded-xl text-rose-800 dark:text-rose-300 font-medium">
              {errorMessage}
            </div>
          )}

          {savedSuccessToast && (
            <div className="p-3 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-800 rounded-xl text-emerald-800 dark:text-emerald-300 font-bold flex items-center gap-2 animate-in fade-in">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>Job alert preferences saved! You will receive tailored updates automatically.</span>
            </div>
          )}

          {testEmailSentToast && (
            <div className="p-3 bg-blue-50 dark:bg-blue-950/60 border border-blue-300 dark:border-blue-800 rounded-xl text-blue-800 dark:text-blue-300 font-bold flex items-center gap-2 animate-in fade-in">
              <Send className="w-4 h-4 text-[#0066CC]" />
              <span>
                Simulated {activeDigestOption.label.toLowerCase()} preview sent to {emailInput}!
              </span>
            </div>
          )}

          {unsubscribedToast && (
            <div className="p-3 bg-rose-50 dark:bg-rose-950/60 border border-rose-300 dark:border-rose-800 rounded-xl text-rose-800 dark:text-rose-300 font-bold flex items-center gap-2 animate-in fade-in">
              <CheckCircle2 className="w-4 h-4 text-rose-600" />
              <span>You have unsubscribed from automated job alerts. Preferences cleared.</span>
            </div>
          )}

          {activeTab === 'criteria' ? (
            <>
              {/* Destination Email */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-800 dark:text-slate-200">
                  Your Notification Email Address *
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
                  <input
                    type="email"
                    required
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                    placeholder="e.g. candidate@domain.com"
                    className="w-full pl-9 pr-3 py-2.5 bg-slate-50 dark:bg-[#0D1527] border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-[#0066CC] outline-none"
                  />
                </div>
              </div>

              {/* Industries Selection */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                    <Building2 className="w-3.5 h-3.5 text-[#0066CC] dark:text-[#38BDF8]" />
                    <span>Target Industries ({selectedIndustries.length} selected)</span>
                  </label>
                  <span className="text-[11px] text-slate-400">Click to toggle</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {AVAILABLE_INDUSTRIES.map((ind) => {
                    const isSelected = selectedIndustries.includes(ind);
                    return (
                      <button
                        key={ind}
                        type="button"
                        onClick={() => toggleIndustry(ind)}
                        className={`px-3 py-1.5 rounded-lg border text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-[#0066CC] text-white border-[#0066CC] shadow-2xs'
                            : 'bg-slate-50 dark:bg-[#0D1527] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-slate-400'
                        }`}
                      >
                        {isSelected && <Check className="w-3 h-3 text-white" />}
                        <span>{ind}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Roles Selection */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                    <Briefcase className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                    <span>Target Roles & Skill Families ({selectedRoles.length} selected)</span>
                  </label>
                  <span className="text-[11px] text-slate-400">Click to toggle</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {AVAILABLE_ROLES.map((r) => {
                    const isSelected = selectedRoles.includes(r);
                    return (
                      <button
                        key={r}
                        type="button"
                        onClick={() => toggleRole(r)}
                        className={`px-3 py-1.5 rounded-lg border text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-indigo-600 text-white border-indigo-600 shadow-2xs'
                            : 'bg-slate-50 dark:bg-[#0D1527] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-slate-400'
                        }`}
                      >
                        {isSelected && <Check className="w-3 h-3 text-white" />}
                        <span>{r}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Salary Preferences */}
              <div className="p-4 bg-slate-50 dark:bg-[#0D1527] rounded-xl border border-slate-200 dark:border-slate-700 space-y-3">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                    <DollarSign className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    <span>Minimum Monthly Base Salary Preference</span>
                  </label>
                  <span className="font-mono font-bold text-emerald-700 dark:text-emerald-400 text-sm">
                    ${minSalaryInput.toLocaleString()} USD / month
                  </span>
                </div>
                <input
                  type="range"
                  min={500}
                  max={12000}
                  step={250}
                  value={minSalaryInput}
                  onChange={(e) => setMinSalaryInput(Number(e.target.value))}
                  className="w-full accent-[#0066CC] cursor-pointer"
                />
                <div className="flex justify-between text-[11px] text-slate-400 font-mono">
                  <span>$500/mo</span>
                  <span>$3,500/mo</span>
                  <span>$7,000/mo</span>
                  <span>$12,000+/mo</span>
                </div>

                <label className="flex items-center gap-2 pt-1 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={notifyOnSalary}
                    onChange={(e) => setNotifyOnSalary(e.target.checked)}
                    className="rounded text-[#0066CC] focus:ring-0"
                  />
                  <span className="text-slate-700 dark:text-slate-300 text-xs">
                    Alert me immediately if an employer raises the budget on an existing role that matches my skills
                  </span>
                </label>
              </div>

              {/* Work Arrangement */}
              <div className="space-y-2">
                <label className="block text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1">
                  <Globe className="w-3.5 h-3.5 text-sky-600" />
                  <span>Work Arrangement</span>
                </label>
                <div className="flex gap-2">
                  {WORK_ARRANGEMENTS.map((arr) => {
                    const isSelected = selectedArrangements.includes(arr);
                    return (
                      <button
                        key={arr}
                        type="button"
                        onClick={() => toggleArrangement(arr)}
                        className={`flex-1 py-2 rounded-lg border text-xs font-semibold transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-[#0066CC] text-white border-[#0066CC]'
                            : 'bg-white dark:bg-[#0D1527] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                        }`}
                      >
                        {arr}
                      </button>
                    );
                  })}
                </div>
              </div>
            </>
          ) : (
            <div className="space-y-5 animate-in fade-in duration-150">
              {/* Email Recipient Quick Input */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-800 dark:text-slate-200">
                  Digest Delivery Email Address *
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
                  <input
                    type="email"
                    required
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                    placeholder="e.g. candidate@domain.com"
                    className="w-full pl-9 pr-3 py-2.5 bg-slate-50 dark:bg-[#0D1527] border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-[#0066CC] outline-none"
                  />
                </div>
              </div>

              {/* Global Default Email Digest Cadence */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div>
                    <h4 className="text-xs font-bold text-slate-900 dark:text-white">
                      Default Email Digest Frequency
                    </h4>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      Choose how often you want to receive email alerts for matching roles.
                    </p>
                  </div>
                  {effectiveSavedSearches.length > 0 && (
                    <button
                      type="button"
                      onClick={() => applyCadenceToAllSearches(frequency)}
                      className="text-[11px] font-bold text-[#0066CC] dark:text-[#38BDF8] hover:underline cursor-pointer"
                    >
                      Apply {activeDigestOption.shortLabel} to all saved searches
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {DIGEST_OPTIONS.map((opt) => {
                    const Icon = opt.icon;
                    const isSelected = frequency === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setFrequency(opt.value)}
                        aria-pressed={isSelected}
                        className={`text-left p-3.5 rounded-xl border transition-all cursor-pointer flex flex-col justify-between gap-2 ${
                          isSelected
                            ? 'bg-blue-50/90 dark:bg-blue-950/60 border-[#0066CC] dark:border-[#38BDF8] ring-2 ring-[#0066CC]/15'
                            : 'bg-slate-50 dark:bg-[#0D1527] border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`w-7 h-7 rounded-lg flex items-center justify-center ${
                              isSelected
                                ? 'bg-[#0066CC] text-white'
                                : 'bg-white dark:bg-[#131D35] text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-slate-700'
                            }`}
                          >
                            <Icon className="w-3.5 h-3.5" />
                          </span>
                          {isSelected && (
                            <span className="px-2 py-0.5 rounded-full bg-[#B5E61D] text-[#14243A] text-[10px] font-extrabold">
                              Active
                            </span>
                          )}
                        </div>
                        <div>
                          <div className="font-bold text-slate-900 dark:text-white text-xs">
                            {opt.label}
                          </div>
                          <div className="text-[10px] font-semibold text-[#0066CC] dark:text-[#38BDF8] mt-0.5">
                            {opt.schedule}
                          </div>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-snug">
                            {opt.description}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Per-Saved-Search Digest Controls */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                    <Search className="w-3.5 h-3.5 text-[#0066CC] dark:text-[#38BDF8]" />
                    <span>Saved Searches Digest Schedule ({effectiveSavedSearches.length})</span>
                  </h4>
                  <span className="text-[11px] text-slate-400">
                    Toggle per saved search
                  </span>
                </div>

                {effectiveSavedSearches.length === 0 ? (
                  <div className="p-4 rounded-xl bg-slate-50 dark:bg-[#0D1527] border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 text-xs">
                    No saved searches yet. Save a filter preset on the job board to customize individual email digest cadences here.
                  </div>
                ) : (
                  <div className="space-y-2">
                    {effectiveSavedSearches.map((preset) => {
                      const cfg = getSearchDigestConfig(preset.id);
                      return (
                        <div
                          key={preset.id}
                          className={`p-3 rounded-xl border transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                            cfg.enabled
                              ? 'bg-slate-50/80 dark:bg-[#0D1527] border-slate-200 dark:border-slate-700'
                              : 'bg-slate-100/60 dark:bg-[#0B1120] border-slate-200/70 dark:border-slate-800 opacity-75'
                          }`}
                        >
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2">
                              <input
                                type="checkbox"
                                checked={cfg.enabled}
                                onChange={(e) =>
                                  updateSavedSearchDigest(preset.id, { enabled: e.target.checked })
                                }
                                aria-label={`Enable email notifications for ${preset.name}`}
                                className="rounded text-[#0066CC] focus:ring-0 cursor-pointer"
                              />
                              <span className="font-bold text-slate-900 dark:text-white truncate">
                                {preset.name}
                              </span>
                            </div>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 pl-6 truncate">
                              {describePreset(preset)}
                            </p>
                          </div>

                          {/* Instant / Daily / Weekly Segmented Toggle */}
                          <div
                            className="inline-flex p-0.5 rounded-lg bg-white dark:bg-[#131D35] border border-slate-200 dark:border-slate-700 shrink-0 self-start sm:self-center"
                            role="group"
                            aria-label={`Email frequency for ${preset.name}`}
                          >
                            {DIGEST_OPTIONS.map((opt) => {
                              const isCurrent = cfg.frequency === opt.value;
                              return (
                                <button
                                  key={opt.value}
                                  type="button"
                                  disabled={!cfg.enabled}
                                  onClick={() =>
                                    updateSavedSearchDigest(preset.id, {
                                      enabled: true,
                                      frequency: opt.value,
                                    })
                                  }
                                  className={`px-2.5 py-1 rounded-md text-[11px] font-bold transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
                                    isCurrent && cfg.enabled
                                      ? 'bg-[#0066CC] text-white shadow-2xs'
                                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#1A284A]'
                                  }`}
                                >
                                  {opt.shortLabel}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Extra Notification Triggers */}
              <div className="p-3.5 bg-slate-50 dark:bg-[#0D1527] rounded-xl border border-slate-200 dark:border-slate-700">
                <label className="flex items-center gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={notifyOnSalary}
                    onChange={(e) => setNotifyOnSalary(e.target.checked)}
                    className="rounded text-[#0066CC] focus:ring-0"
                  />
                  <span className="text-slate-700 dark:text-slate-300 text-xs font-medium">
                    Send an instant alert whenever an employer increases the salary range on a saved or matching role
                  </span>
                </label>
              </div>
            </div>
          )}
        </form>

        {/* Footer Actions */}
        <div className="p-4 bg-slate-50 dark:bg-[#0D1527] border-t border-slate-200 dark:border-slate-700/80 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleSendTestDispatch}
              className="text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-[#0066CC] dark:hover:text-[#38BDF8] flex items-center gap-1.5 cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Send Test Digest</span>
            </button>
            <button
              type="button"
              onClick={handleUnsubscribeFromSettings}
              className="text-xs font-semibold text-rose-600 dark:text-rose-400 hover:underline flex items-center gap-1 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Unsubscribe from Alerts</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSaveSettings}
              className="px-5 py-2 text-xs font-bold text-white bg-[#0066CC] hover:bg-[#0052A3] rounded-xl shadow-md flex items-center gap-1.5 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#B5E61D]" />
              <span>Save Alert Settings</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

