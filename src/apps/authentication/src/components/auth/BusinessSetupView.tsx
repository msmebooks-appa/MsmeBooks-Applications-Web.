import React, { useState, useMemo, useRef, useEffect } from 'react';
import {
  MapPin,
  Hash,
  Calendar,
  Globe,
  Upload,
  ArrowRight,
  Check,
  CreditCard,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
} from 'lucide-react';
import { InputField } from '../common/FormInputs';
import { PrimaryButton, SecondaryButton } from '../common/Buttons';
import { ProgressIndicator } from '../common/ProgressIndicator';
import { MsmeBooksLogo } from '../common/MsmeBooksLogo';
import { AuthCard } from '../layout/AuthLayout';

export interface BusinessSetupSubmission {
  businessAddress: string;
  taxIdNumber: string;
  subdomain: string;
  financialYearStart: string;
  website?: string;
  selectedPlan: string;
}

interface BusinessSetupViewProps {
  initialData: {
    businessAddress: string;
    taxIdNumber: string;
    subdomain?: string;
    financialYearStart: string;
    website?: string;
    selectedPlan?: string;
  };
  businessName: string;
  onComplete: (data: BusinessSetupSubmission) => void;
  onSkip: () => void;
}

const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const SHORT_MONTHS = [
  'Jan', 'Feb', 'Mar', 'Apr',
  'May', 'Jun', 'Jul', 'Aug',
  'Sep', 'Oct', 'Nov', 'Dec',
];

const PLAN_OPTIONS = [
  { id: 'starter_free', label: 'Default (Starter — Free)' },
  { id: 'starter', label: 'Starter — ₦4,500/mo' },
  { id: 'growth', label: 'Growth — ₦9,000/mo' },
  { id: 'business', label: 'Business — ₦15,000/mo' },
  { id: 'premium', label: 'Premium (Most Popular) — ₦50,000/mo' },
  { id: 'enterprise', label: 'Enterprise — ₦150,000/mo' },
  { id: 'superior', label: 'Superior — ₦300,000/mo' },
  { id: 'ultimate', label: 'Ultimate — ₦500,000/mo' },
  { id: 'ultimate_prime', label: 'Ultimate-Prime — ₦800,000/mo' },
  { id: 'custom', label: 'Custom — Enterprise Pricing' },
];

const sanitizeSubdomain = (raw: string): string =>
  raw
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/-{2,}/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);

const parseInitialFiscalDate = (
  raw: string
): { month: number; year: number } => {
  const defaultYear = 2026;
  const trimmed = (raw || '').trim();

  // "January 2026" or "01 January 2026"
  const monthYearMatch = /^(?:\d{1,2}\s+)?([A-Za-z]+)\s+(\d{4})$/.exec(trimmed);
  if (monthYearMatch) {
    const mIdx = MONTHS.findIndex(
      (m) => m.toLowerCase() === monthYearMatch[1].toLowerCase()
    );
    if (mIdx >= 0) {
      return { month: mIdx, year: Number(monthYearMatch[2]) };
    }
  }

  // "YYYY-MM" or "YYYY-MM-DD"
  const isoMatch = /^(\d{4})-(\d{2})(?:-\d{2})?$/.exec(trimmed);
  if (isoMatch) {
    return {
      month: Math.max(0, Math.min(11, Number(isoMatch[2]) - 1)),
      year: Number(isoMatch[1]),
    };
  }

  // "January 1st" or "January 1"
  const monthOnlyMatch = /^([A-Za-z]+)/.exec(trimmed);
  if (monthOnlyMatch) {
    const mIdx = MONTHS.findIndex(
      (m) => m.toLowerCase() === monthOnlyMatch[1].toLowerCase()
    );
    if (mIdx >= 0) {
      return { month: mIdx, year: defaultYear };
    }
  }

  return { month: 0, year: defaultYear };
};

export const BusinessSetupView: React.FC<BusinessSetupViewProps> = ({
  initialData,
  businessName,
  onComplete,
  onSkip,
}) => {
  const initialParsed = useMemo(
    () => parseInitialFiscalDate(initialData.financialYearStart),
    [initialData.financialYearStart]
  );

  const [fiscalMonth, setFiscalMonth] = useState<number>(initialParsed.month);
  const [fiscalYear, setFiscalYear] = useState<number>(initialParsed.year);
  const [calendarOpen, setCalendarOpen] = useState<boolean>(false);
  const [calendarBrowseYear, setCalendarBrowseYear] = useState<number>(initialParsed.year);
  const calendarRef = useRef<HTMLDivElement>(null);

  const defaultSubdomain = useMemo(
    () => sanitizeSubdomain(initialData.subdomain || businessName || ''),
    [initialData.subdomain, businessName]
  );

  const [formData, setFormData] = useState<BusinessSetupSubmission>({
    businessAddress: initialData.businessAddress || '',
    taxIdNumber: initialData.taxIdNumber || '',
    subdomain: defaultSubdomain,
    financialYearStart: `${MONTHS[initialParsed.month]} ${initialParsed.year}`,
    website: initialData.website || '',
    selectedPlan: initialData.selectedPlan || 'starter_free',
  });
  const [logoUploaded, setLogoUploaded] = useState(false);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (calendarRef.current && !calendarRef.current.contains(e.target as Node)) {
        setCalendarOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const updateFiscalMonthYear = (nextMonth: number, nextYear: number) => {
    setFiscalMonth(nextMonth);
    setFiscalYear(nextYear);
    setCalendarBrowseYear(nextYear);
    setFormData((prev) => ({
      ...prev,
      financialYearStart: `${MONTHS[nextMonth]} ${nextYear}`,
    }));
  };

  const fiscalEndLabel = useMemo(() => {
    const endDate = new Date(fiscalYear + 1, fiscalMonth, 0);
    return `${SHORT_MONTHS[endDate.getMonth()]} ${endDate.getFullYear()}`;
  }, [fiscalMonth, fiscalYear]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onComplete({
      ...formData,
      subdomain: sanitizeSubdomain(formData.subdomain || businessName || 'my-business') || 'my-business',
    });
  };

  return (
    <AuthCard>
      <ProgressIndicator currentStep={4} className="mb-3" />

      {/* Header */}
      <div className="text-center space-y-1 mb-4">
        <div className="flex justify-center mb-1">
          <MsmeBooksLogo size="sm" showTagline={false} />
        </div>
        <h2 className="text-2xl font-extrabold text-[#072644] dark:text-white tracking-tight">
          Set Up Your Business
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto leading-relaxed">
          Configure financial details and tax identifiers for{' '}
          <strong className="text-[#072644] dark:text-white font-semibold">
            {businessName || 'your business'}
          </strong>
          .
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3.5">
        {/* Step Indicator */}
        <div className="text-left pb-1 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <span className="text-xs font-bold text-[#0866FF] dark:text-[#60A5FA] uppercase tracking-wider">
            Step 4 — Business Details &amp; Tax
          </span>
          <span className="text-[11px] text-slate-400">4 of 5</span>
        </div>

        {/* Business Logo Upload Area */}
        <div className="text-left space-y-1">
          <label className="block text-xs font-bold text-[#072644] dark:text-slate-200 tracking-tight uppercase">
            Business Logo
          </label>
          <div
            onClick={() => setLogoUploaded(!logoUploaded)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                setLogoUploaded(!logoUploaded);
              }
            }}
            className={`
              border-2 border-dashed rounded-xl p-3 flex items-center justify-between gap-3 cursor-pointer transition-all
              ${
                logoUploaded
                  ? 'border-[#84CC16] bg-[#84CC16]/10 text-[#072644] dark:text-white'
                  : 'border-slate-200 dark:border-slate-700 hover:border-[#0866FF]/45 bg-slate-50 dark:bg-[#071626] hover:bg-white dark:hover:bg-[#071626]/80 text-slate-500 dark:text-slate-400'
              }
            `}
          >
            <div className="flex items-center gap-3 min-w-0">
              <div
                className={`
                  w-9 h-9 rounded-lg flex items-center justify-center font-bold text-xs shrink-0
                  ${
                    logoUploaded
                      ? 'bg-[#84CC16] text-white shadow-xs'
                      : 'bg-white dark:bg-[#0A1F36] border border-slate-200 dark:border-slate-700 text-[#0866FF] dark:text-[#60A5FA]'
                  }
                `}
              >
                {logoUploaded ? <Check className="w-5 h-5 stroke-[3]" /> : <Upload className="w-4 h-4" />}
              </div>
              <div className="text-xs min-w-0">
                <span className="font-bold text-[#072644] dark:text-white block truncate">
                  {logoUploaded ? 'Logo attached: company_logo.png' : 'Click to upload business logo'}
                </span>
                <span className="text-slate-400 text-[11px]">PNG, JPG or SVG up to 5MB</span>
              </div>
            </div>
            <span className="text-xs font-semibold text-[#0866FF] dark:text-[#60A5FA] underline shrink-0">
              {logoUploaded ? 'Change' : 'Browse'}
            </span>
          </div>
        </div>

        {/* Business Address */}
        <InputField
          label="Business Address"
          placeholder="e.g. 14A Victoria Island Commercial Way, Lagos"
          value={formData.businessAddress}
          onChange={(e) => setFormData({ ...formData, businessAddress: e.target.value })}
          isRequired
          leftIcon={<MapPin className="w-4 h-4" />}
        />

        {/* Tax Identification Number (TIN) */}
        <InputField
          label="Tax Identification Number (TIN)"
          placeholder="e.g. TIN-99482103-001"
          value={formData.taxIdNumber}
          onChange={(e) => setFormData({ ...formData, taxIdNumber: e.target.value })}
          isRequired
          leftIcon={<Hash className="w-4 h-4" />}
          helperText="Required for compliant VAT invoicing and tax reporting."
        />

        {/* Subdomain (.msmebooks.org locked suffix) */}
        <div className="w-full space-y-1 text-left">
          <label
            htmlFor="workspace-subdomain-input"
            className="block text-xs font-bold text-[#072644] dark:text-slate-200 tracking-tight uppercase"
          >
            Subdomain <span className="text-[#84CC16] font-extrabold">*</span>
          </label>
          <div className="flex items-stretch rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#071626] focus-within:border-[#0866FF] focus-within:ring-2 focus-within:ring-[#0866FF]/15 overflow-hidden min-h-[42px] transition-all">
            <div className="flex items-center pl-3 text-slate-400 shrink-0">
              <Globe className="w-4 h-4" />
            </div>
            <input
              id="workspace-subdomain-input"
              type="text"
              aria-label="Workspace subdomain"
              value={formData.subdomain}
              onChange={(e) => {
                const cleaned = e.target.value
                  .toLowerCase()
                  .replace(/[^a-z0-9-]/g, '');
                setFormData((prev) => ({ ...prev, subdomain: cleaned }));
              }}
              placeholder="your-company"
              className="flex-1 min-w-0 px-2.5 py-2 text-sm bg-transparent text-[#0F172A] dark:text-white placeholder:text-slate-400 focus:outline-none"
            />
            <span
              aria-readonly="true"
              data-no-translate="true"
              className="inline-flex items-center px-3 text-xs font-bold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800/90 border-l border-slate-200 dark:border-slate-700 select-none pointer-events-none shrink-0"
            >
              .msmebooks.org
            </span>
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            Lowercase letters, numbers, and hyphens only.
          </p>
        </div>

        {/* Financial Year Start (Calendar Month & Year Picker) + Website */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-left">
          <div className="space-y-1 relative" ref={calendarRef}>
            <label className="block text-xs font-bold text-[#072644] dark:text-slate-200 tracking-tight uppercase">
              Financial Year Start
            </label>
            <button
              type="button"
              id="btn-fiscal-calendar-trigger"
              aria-expanded={calendarOpen}
              aria-label="Select Financial Year Start Month and Year"
              onClick={() => {
                setCalendarBrowseYear(fiscalYear);
                setCalendarOpen((open) => !open);
              }}
              className="w-full min-h-[42px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-[#0866FF]/60 bg-white dark:bg-[#071626] text-sm font-semibold text-[#0F172A] dark:text-white flex items-center justify-between gap-2 focus:outline-none focus:border-[#0866FF] focus:ring-2 focus:ring-[#0866FF]/15 transition-all cursor-pointer"
            >
              <span className="inline-flex items-center gap-2 truncate">
                <Calendar className="w-4 h-4 text-[#0866FF] dark:text-[#60A5FA] shrink-0" />
                <span>{MONTHS[fiscalMonth]} {fiscalYear}</span>
              </span>
              <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform shrink-0 ${calendarOpen ? 'rotate-180' : ''}`} />
            </button>

            {/* Interactive Month & Year Calendar Popover */}
            {calendarOpen && (
              <div
                role="dialog"
                aria-label="Month and year calendar picker"
                className="absolute left-0 bottom-full sm:bottom-auto sm:top-[calc(100%+6px)] mb-1.5 sm:mb-0 z-40 w-[264px] rounded-2xl bg-white dark:bg-[#0B223B] border border-slate-200 dark:border-slate-700 shadow-2xl p-3 space-y-2.5"
              >
                {/* Year Navigation Bar */}
                <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-100 dark:border-slate-800">
                  <button
                    type="button"
                    aria-label="Previous year"
                    onClick={() => setCalendarBrowseYear((y) => Math.max(2015, y - 1))}
                    className="w-7 h-7 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center text-slate-600 dark:text-slate-300 cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <select
                    aria-label="Select fiscal year"
                    value={calendarBrowseYear}
                    onChange={(e) => setCalendarBrowseYear(Number(e.target.value))}
                    className="bg-transparent text-sm font-extrabold text-[#072644] dark:text-white focus:outline-none cursor-pointer"
                  >
                    {Array.from({ length: 18 }, (_, i) => 2015 + i).map((yr) => (
                      <option key={yr} value={yr} className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">
                        {yr}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    aria-label="Next year"
                    onClick={() => setCalendarBrowseYear((y) => Math.min(2032, y + 1))}
                    className="w-7 h-7 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center text-slate-600 dark:text-slate-300 cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>

                {/* 12-Month Calendar Grid */}
                <div className="grid grid-cols-3 gap-1.5">
                  {SHORT_MONTHS.map((mLabel, idx) => {
                    const isSelected = idx === fiscalMonth && calendarBrowseYear === fiscalYear;
                    return (
                      <button
                        key={mLabel}
                        type="button"
                        onClick={() => {
                          updateFiscalMonthYear(idx, calendarBrowseYear);
                          setCalendarOpen(false);
                        }}
                        className={`py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-[#0866FF] text-white shadow-xs'
                            : 'text-slate-700 dark:text-slate-200 hover:bg-[#0866FF]/10 hover:text-[#0866FF] dark:hover:text-[#60A5FA]'
                        }`}
                      >
                        {mLabel}
                      </button>
                    );
                  })}
                </div>

                <div className="pt-1.5 border-t border-slate-100 dark:border-slate-800 text-[10.5px] text-slate-500 dark:text-slate-400 text-center">
                  Cycle: {SHORT_MONTHS[fiscalMonth]} {fiscalYear} – {fiscalEndLabel}
                </div>
              </div>
            )}
          </div>

          {/* Website */}
          <InputField
            label="Website (Optional)"
            placeholder="www.yourcompany.com"
            value={formData.website || ''}
            onChange={(e) => setFormData({ ...formData, website: e.target.value })}
            leftIcon={<Globe className="w-4 h-4" />}
          />
        </div>

        {/* Plan Selector Dropdown */}
        <div className="w-full space-y-1 text-left">
          <label
            htmlFor="workspace-plan-select"
            className="block text-xs font-bold text-[#072644] dark:text-slate-200 tracking-tight uppercase"
          >
            Plan
          </label>
          <div className="relative">
            <CreditCard className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              id="workspace-plan-select"
              aria-label="Workspace Plan"
              value={formData.selectedPlan}
              onChange={(e) => setFormData({ ...formData, selectedPlan: e.target.value })}
              className="w-full min-h-[42px] pl-10 pr-9 py-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-[#0866FF]/50 bg-white dark:bg-[#071626] text-sm font-medium text-[#0F172A] dark:text-white focus:border-[#0866FF] focus:ring-2 focus:ring-[#0866FF]/15 focus:outline-none appearance-none cursor-pointer transition-all"
            >
              {PLAN_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id} className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">
                  {opt.label}
                </option>
              ))}
            </select>
            <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
        </div>

        {/* Actions */}
        <div className="pt-2 space-y-2">
          <PrimaryButton type="submit" rightIcon={<ArrowRight className="w-4 h-4" />}>
            Complete Setup
          </PrimaryButton>
          <SecondaryButton type="button" onClick={onSkip} fullWidth size="sm">
            Skip for now
          </SecondaryButton>
        </div>
      </form>
    </AuthCard>
  );
};
