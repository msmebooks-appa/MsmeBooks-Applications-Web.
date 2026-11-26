import React, { useState, useMemo } from 'react';
import { MapPin, Hash, Calendar, Globe, Upload, ArrowRight, Check } from 'lucide-react';
import { InputField } from '../common/FormInputs';
import { PrimaryButton, SecondaryButton } from '../common/Buttons';
import { ProgressIndicator } from '../common/ProgressIndicator';
import { MsmeBooksLogo } from '../common/MsmeBooksLogo';
import { AuthCard } from '../layout/AuthLayout';

interface BusinessSetupViewProps {
  initialData: {
    businessAddress: string;
    taxIdNumber: string;
    financialYearStart: string;
    website?: string;
  };
  businessName: string;
  onComplete: (data: {
    businessAddress: string;
    taxIdNumber: string;
    financialYearStart: string;
    website?: string;
  }) => void;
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

const getDaysInMonth = (monthIndex: number, year: number): number => {
  return new Date(year, monthIndex + 1, 0).getDate();
};

const parseInitialFiscalDate = (
  raw: string
): { day: number; month: number; year: number } => {
  const defaultYear = 2026;
  const trimmed = (raw || '').trim();

  // Handle "01 January 2026" or "1 January 2026"
  const dmyMatch = /^(\d{1,2})\s+([A-Za-z]+)\s+(\d{4})$/.exec(trimmed);
  if (dmyMatch) {
    const mIdx = MONTHS.findIndex(
      (m) => m.toLowerCase() === dmyMatch[2].toLowerCase()
    );
    if (mIdx >= 0) {
      const y = Number(dmyMatch[3]);
      const d = Math.min(Number(dmyMatch[1]), getDaysInMonth(mIdx, y));
      return { day: Math.max(1, d), month: mIdx, year: y };
    }
  }

  // Handle legacy "January 1" or "January 1, 2026"
  const mdyMatch = /^([A-Za-z]+)\s+(\d{1,2})(?:,\s*(\d{4}))?$/.exec(trimmed);
  if (mdyMatch) {
    const mIdx = MONTHS.findIndex(
      (m) => m.toLowerCase() === mdyMatch[1].toLowerCase()
    );
    if (mIdx >= 0) {
      const y = mdyMatch[3] ? Number(mdyMatch[3]) : defaultYear;
      const d = Math.min(Number(mdyMatch[2]), getDaysInMonth(mIdx, y));
      return { day: Math.max(1, d), month: mIdx, year: y };
    }
  }

  // Handle ISO "YYYY-MM-DD"
  const isoMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
  if (isoMatch) {
    const y = Number(isoMatch[1]);
    const mIdx = Math.max(0, Math.min(11, Number(isoMatch[2]) - 1));
    const d = Math.min(Number(isoMatch[3]), getDaysInMonth(mIdx, y));
    return { day: Math.max(1, d), month: mIdx, year: y };
  }

  return { day: 1, month: 0, year: defaultYear };
};

const formatFiscalDate = (day: number, month: number, year: number): string => {
  const dd = String(day).padStart(2, '0');
  return `${dd} ${MONTHS[month]} ${year}`;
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

  const [fiscalDay, setFiscalDay] = useState<number>(initialParsed.day);
  const [fiscalMonth, setFiscalMonth] = useState<number>(initialParsed.month);
  const [fiscalYear, setFiscalYear] = useState<number>(initialParsed.year);

  const [formData, setFormData] = useState({
    ...initialData,
    financialYearStart: formatFiscalDate(
      initialParsed.day,
      initialParsed.month,
      initialParsed.year
    ),
  });
  const [logoUploaded, setLogoUploaded] = useState(false);

  const years = useMemo(() => {
    const list: number[] = [];
    for (let y = 2018; y <= 2032; y += 1) {
      list.push(y);
    }
    return list;
  }, []);

  const maxDays = useMemo(
    () => getDaysInMonth(fiscalMonth, fiscalYear),
    [fiscalMonth, fiscalYear]
  );

  const updateFiscalDate = (nextDay: number, nextMonth: number, nextYear: number) => {
    const clampedDay = Math.min(
      Math.max(1, nextDay),
      getDaysInMonth(nextMonth, nextYear)
    );
    setFiscalDay(clampedDay);
    setFiscalMonth(nextMonth);
    setFiscalYear(nextYear);
    setFormData((prev) => ({
      ...prev,
      financialYearStart: formatFiscalDate(clampedDay, nextMonth, nextYear),
    }));
  };

  // Compute Fiscal Year End Date (1 year minus 1 day from start)
  const fiscalEndLabel = useMemo(() => {
    const endDate = new Date(fiscalYear + 1, fiscalMonth, fiscalDay - 1);
    const dd = String(endDate.getDate()).padStart(2, '0');
    const mm = MONTHS[endDate.getMonth()].slice(0, 3);
    return `${dd} ${mm} ${endDate.getFullYear()}`;
  }, [fiscalDay, fiscalMonth, fiscalYear]);

  const fiscalStartShort = `${String(fiscalDay).padStart(2, '0')} ${MONTHS[fiscalMonth].slice(
    0,
    3
  )} ${fiscalYear}`;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onComplete(formData);
  };

  return (
    <AuthCard>
      <ProgressIndicator currentStep={4} className="mb-4" />

      {/* Header */}
      <div className="text-center space-y-1.5 mb-5">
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

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Step Indicator */}
        <div className="text-left pb-1 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <span className="text-xs font-bold text-[#0F4C81] dark:text-[#9AE61C] uppercase tracking-wider">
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
              border-2 border-dashed rounded-xl p-3.5 flex items-center justify-between gap-3 cursor-pointer transition-all
              ${
                logoUploaded
                  ? 'border-[#84CC16] bg-[#84CC16]/10 text-[#072644] dark:text-white'
                  : 'border-slate-200 dark:border-slate-700 hover:border-[#0F4C81]/40 bg-slate-50 dark:bg-[#071626] hover:bg-white dark:hover:bg-[#071626]/80 text-slate-500 dark:text-slate-400'
              }
            `}
          >
            <div className="flex items-center gap-3 min-w-0">
              <div
                className={`
                  w-10 h-10 rounded-lg flex items-center justify-center font-bold text-xs shrink-0
                  ${
                    logoUploaded
                      ? 'bg-[#84CC16] text-white shadow-xs'
                      : 'bg-white dark:bg-[#0A1F36] border border-slate-200 dark:border-slate-700 text-[#0F4C81] dark:text-[#9AE61C]'
                  }
                `}
              >
                {logoUploaded ? <Check className="w-5 h-5 stroke-[3]" /> : <Upload className="w-5 h-5" />}
              </div>
              <div className="text-xs min-w-0">
                <span className="font-bold text-[#072644] dark:text-white block truncate">
                  {logoUploaded ? 'Logo attached: company_logo.png' : 'Click to upload business logo'}
                </span>
                <span className="text-slate-400 text-[11px]">PNG, JPG or SVG up to 5MB</span>
              </div>
            </div>
            <span className="text-xs font-semibold text-[#0F4C81] dark:text-[#9AE61C] underline shrink-0">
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

        {/* Financial Year Start (Day, Month & Year for Capturing Transactions) */}
        <div className="w-full space-y-2 text-left pt-1">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <label className="text-xs font-bold text-[#072644] dark:text-slate-200 tracking-tight uppercase flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-[#0F4C81] dark:text-[#9AE61C]" />
              <span>Financial Year Start (Capture Start)</span>
            </label>
          </div>

          {/* Day / Month / Year 3-column Period Selector */}
          <div className="grid grid-cols-3 gap-2">
            {/* Day */}
            <div className="space-y-1">
              <label
                htmlFor="fiscal-day-select"
                className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400"
              >
                Day
              </label>
              <div className="relative">
                <select
                  id="fiscal-day-select"
                  value={fiscalDay}
                  onChange={(e) => updateFiscalDate(Number(e.target.value), fiscalMonth, fiscalYear)}
                  className="w-full min-h-[44px] sm:min-h-[42px] rounded-xl border border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 bg-white dark:bg-[#071626] px-3 py-2 text-base sm:text-sm font-semibold tabular-nums text-[#0F172A] dark:text-white focus:border-[#0F4C81] dark:focus:border-[#84CC16] focus:ring-2 focus:ring-[#0F4C81]/15 focus:outline-none cursor-pointer appearance-none"
                >
                  {Array.from({ length: maxDays }, (_, idx) => idx + 1).map((d) => (
                    <option key={d} value={d}>
                      {String(d).padStart(2, '0')}
                    </option>
                  ))}
                </select>
                <div className="absolute inset-y-0 right-0 flex items-center pr-2.5 pointer-events-none text-slate-400 text-[10px]">
                  ▼
                </div>
              </div>
            </div>

            {/* Month */}
            <div className="space-y-1">
              <label
                htmlFor="fiscal-month-select"
                className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400"
              >
                Month
              </label>
              <div className="relative">
                <select
                  id="fiscal-month-select"
                  value={fiscalMonth}
                  onChange={(e) => updateFiscalDate(fiscalDay, Number(e.target.value), fiscalYear)}
                  className="w-full min-h-[44px] sm:min-h-[42px] rounded-xl border border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 bg-white dark:bg-[#071626] px-3 py-2 text-base sm:text-sm font-semibold text-[#0F172A] dark:text-white focus:border-[#0F4C81] dark:focus:border-[#84CC16] focus:ring-2 focus:ring-[#0F4C81]/15 focus:outline-none cursor-pointer appearance-none"
                >
                  {MONTHS.map((m, idx) => (
                    <option key={m} value={idx}>
                      {m}
                    </option>
                  ))}
                </select>
                <div className="absolute inset-y-0 right-0 flex items-center pr-2.5 pointer-events-none text-slate-400 text-[10px]">
                  ▼
                </div>
              </div>
            </div>

            {/* Year */}
            <div className="space-y-1">
              <label
                htmlFor="fiscal-year-select"
                className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400"
              >
                Year
              </label>
              <div className="relative">
                <select
                  id="fiscal-year-select"
                  value={fiscalYear}
                  onChange={(e) => updateFiscalDate(fiscalDay, fiscalMonth, Number(e.target.value))}
                  className="w-full min-h-[44px] sm:min-h-[42px] rounded-xl border border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 bg-white dark:bg-[#071626] px-3 py-2 text-base sm:text-sm font-semibold tabular-nums text-[#0F172A] dark:text-white focus:border-[#0F4C81] dark:focus:border-[#84CC16] focus:ring-2 focus:ring-[#0F4C81]/15 focus:outline-none cursor-pointer appearance-none"
                >
                  {years.map((y) => (
                    <option key={y} value={y}>
                      {y}
                    </option>
                  ))}
                </select>
                <div className="absolute inset-y-0 right-0 flex items-center pr-2.5 pointer-events-none text-slate-400 text-[10px]">
                  ▼
                </div>
              </div>
            </div>
          </div>

          {/* Quick Standard Fiscal Presets */}
          <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
            <span className="text-[11px] text-slate-500 dark:text-slate-400 mr-0.5">
              Quick presets:
            </span>
            {[
              { label: 'Jan 1', day: 1, month: 0 },
              { label: 'Apr 1', day: 1, month: 3 },
              { label: 'Jul 1', day: 1, month: 6 },
              { label: 'Oct 1', day: 1, month: 9 },
            ].map((preset) => {
              const active = fiscalDay === preset.day && fiscalMonth === preset.month;
              return (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => updateFiscalDate(preset.day, preset.month, fiscalYear)}
                  className={`min-h-[30px] px-2.5 py-0.5 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#0F4C81] text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>

          <p className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums leading-relaxed">
            Transactions captured from{' '}
            <strong className="text-[#072644] dark:text-white">{formData.financialYearStart}</strong>{' '}
            · Fiscal cycle: {fiscalStartShort} – {fiscalEndLabel}
          </p>
        </div>

        {/* Website */}
        <InputField
          label="Website (Optional)"
          placeholder="www.yourcompany.com"
          value={formData.website || ''}
          onChange={(e) => setFormData({ ...formData, website: e.target.value })}
          leftIcon={<Globe className="w-4 h-4" />}
        />

        {/* Actions */}
        <div className="pt-3 space-y-2">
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

