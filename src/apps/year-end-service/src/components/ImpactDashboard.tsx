import React, { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ArrowRight,
  BarChart3,
  Clock,
  Coins,
  ShieldCheck,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import {
  IMPACT_SECTORS,
  ImpactSectorId,
  SectorImpactProfile,
} from '../data/impactMetrics';
import { useCurrency } from '../context/CurrencyContext';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';

interface ImpactDashboardProps {
  onOpenGetStarted: (planName?: string) => void;
}

interface ChartTooltipEntry {
  name?: string;
  value?: number;
  dataKey?: string;
  color?: string;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: ChartTooltipEntry[];
  label?: string;
}

const TimeChartTooltip: React.FC<CustomTooltipProps> = ({
  active,
  payload,
  label,
}) => {
  if (!active || !payload || payload.length === 0) return null;

  const manual = payload.find((p) => p.dataKey === 'manualHours')?.value ?? 0;
  const automated =
    payload.find((p) => p.dataKey === 'msmeBooksHours')?.value ?? 0;
  const saved = Math.max(0, Number((manual - automated).toFixed(1)));

  return (
    <div className="rounded-xl bg-white dark:bg-[#0b1528] border border-slate-200 dark:border-slate-700 p-3 shadow-xl text-xs min-w-[185px]">
      <div className="font-bold text-slate-900 dark:text-white mb-2">
        {label} Workflow
      </div>
      <div className="space-y-1">
        <div className="flex items-center justify-between gap-4">
          <span className="text-slate-500 dark:text-slate-400">
            Manual Spreadsheets
          </span>
          <span className="font-bold text-slate-700 dark:text-slate-300 tabular-nums">
            {manual} hrs/mo
          </span>
        </div>
        <div className="flex items-center justify-between gap-4">
          <span className="text-[#4d7c0f] dark:text-[#a3e635] font-medium">
            With MsmeBooks
          </span>
          <span className="font-extrabold text-[#0866FF] dark:text-[#84cc16] tabular-nums">
            {automated} hrs/mo
          </span>
        </div>
      </div>
      <div className="mt-2 pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px] font-bold text-[#4d7c0f] dark:text-[#84cc16]">
        <span>Time Reclaimed</span>
        <span className="tabular-nums">{saved} hrs/mo</span>
      </div>
    </div>
  );
};

interface SavingsTooltipProps extends CustomTooltipProps {
  formatLocalAmount: (amount: number) => string;
}

const SavingsChartTooltip: React.FC<SavingsTooltipProps> = ({
  active,
  payload,
  label,
  formatLocalAmount,
}) => {
  if (!active || !payload || payload.length === 0) return null;

  const cumulative =
    payload.find((p) => p.dataKey === 'cumulativeLocal')?.value ?? 0;
  const penalties =
    payload.find((p) => p.dataKey === 'penaltiesLocal')?.value ?? 0;
  const recovered =
    payload.find((p) => p.dataKey === 'recoveredLocal')?.value ?? 0;

  return (
    <div className="rounded-xl bg-white dark:bg-[#0b1528] border border-slate-200 dark:border-slate-700 p-3 shadow-xl text-xs min-w-[205px]">
      <div className="font-bold text-slate-900 dark:text-white mb-2">
        Cumulative Impact · {label}
      </div>
      <div className="space-y-1">
        <div className="flex items-center justify-between gap-4">
          <span className="text-slate-500 dark:text-slate-400">
            Total Saved
          </span>
          <span className="font-extrabold text-[#0866FF] dark:text-[#84cc16] tabular-nums">
            {formatLocalAmount(cumulative)}
          </span>
        </div>
        <div className="flex items-center justify-between gap-4 text-[11px]">
          <span className="text-slate-500 dark:text-slate-400">
            Penalties Avoided
          </span>
          <span className="font-semibold text-slate-700 dark:text-slate-300 tabular-nums">
            {formatLocalAmount(penalties)}
          </span>
        </div>
        <div className="flex items-center justify-between gap-4 text-[11px]">
          <span className="text-slate-500 dark:text-slate-400">
            Leakage & Audit Saved
          </span>
          <span className="font-semibold text-slate-700 dark:text-slate-300 tabular-nums">
            {formatLocalAmount(recovered)}
          </span>
        </div>
      </div>
    </div>
  );
};

export const ImpactDashboard: React.FC<ImpactDashboardProps> = ({
  onOpenGetStarted,
}) => {
  const { t } = useLanguage();
  const { theme } = useTheme();
  const { convertFromUSD, formatFromUSD, currencyConfig } = useCurrency();
  const [selectedSectorId, setSelectedSectorId] =
    useState<ImpactSectorId>('all');

  const isDark = theme === 'dark';

  const selectedSector: SectorImpactProfile = useMemo(
    () =>
      IMPACT_SECTORS.find((s) => s.id === selectedSectorId) ||
      IMPACT_SECTORS[0],
    [selectedSectorId]
  );

  const trajectoryData = useMemo(
    () =>
      selectedSector.monthlyTrajectory.map((item) => ({
        month: item.month,
        cumulativeLocal: Math.round(convertFromUSD(item.cumulativeSavingsUSD)),
        penaltiesLocal: Math.round(convertFromUSD(item.penaltiesAvoidedUSD)),
        recoveredLocal: Math.round(
          convertFromUSD(item.reconciliationRecoveredUSD)
        ),
      })),
    [selectedSector, convertFromUSD]
  );

  const formatLocalCurrency = (localValue: number) =>
    currencyConfig.format(localValue, { compact: true });

  const axisTickColor = isDark ? '#94a3b8' : '#64748b';
  const gridStrokeColor = isDark ? '#1e293b' : '#e2e8f0';
  const manualBarColor = isDark ? '#475569' : '#cbd5e1';
  const msmeBarColor = isDark ? '#84cc16' : '#0866FF';
  const areaStrokeColor = isDark ? '#84cc16' : '#65a30d';

  const closeSpeedup = (
    selectedSector.closeDaysBefore / Math.max(1, selectedSector.closeDaysAfter)
  ).toFixed(1);

  return (
    <section
      id="impact-dashboard"
      className="py-16 lg:py-24 bg-[#f8fafc] dark:bg-[#070e1b] border-b border-slate-200 dark:border-slate-800 relative overflow-hidden transition-colors duration-200"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#0866FF]/5 dark:bg-blue-950/60 border border-[#0866FF]/15 dark:border-blue-800 text-[#0866FF] dark:text-blue-300 text-xs font-bold mb-4 uppercase tracking-wider">
              <BarChart3 className="w-3.5 h-3.5 text-[#84cc16]" />
              <span>{t('impact.badge', 'Impact Dashboard')}</span>
            </div>

            <h2 className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold text-[#0b1528] dark:text-white tracking-tight leading-tight mb-4 font-display text-balance">
              {t(
                'impact.heading',
                'Measured Time & Cost Savings Across African MSME Sectors.'
              )}
            </h2>

            <p className="text-base sm:text-lg text-slate-600 dark:text-slate-400 leading-relaxed">
              {t(
                'impact.subtitle',
                'Toggle between industry sectors to explore average monthly bookkeeping hours reclaimed and annual financial leakage eliminated with MsmeBooks.'
              )}
            </p>
          </div>

          {/* Active Currency & Benchmark Pill */}
          <div className="self-start lg:self-end rounded-2xl bg-white dark:bg-[#0b1424] border border-slate-200 dark:border-slate-800 px-4 py-3 text-xs shadow-xs shrink-0">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              Benchmark Scope ({currencyConfig.code})
            </div>
            <div className="font-bold text-[#0b1528] dark:text-white mt-0.5">
              {selectedSector.sampleSizeLabel}
            </div>
          </div>
        </div>

        {/* Interactive Sector Toggle Tabs */}
        <div
          className="flex flex-wrap items-center gap-2 mb-8"
          role="tablist"
          aria-label="Select industry sector impact benchmark"
        >
          {IMPACT_SECTORS.map((sector) => {
            const isActive = sector.id === selectedSectorId;
            return (
              <button
                key={sector.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setSelectedSectorId(sector.id)}
                className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all duration-150 border cursor-pointer ${
                  isActive
                    ? 'bg-[#0866FF] dark:bg-[#84cc16] text-white dark:text-[#0b1528] border-[#0866FF] dark:border-[#84cc16] shadow-sm'
                    : 'bg-white dark:bg-[#0b1424] text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:text-[#0866FF] dark:hover:text-white hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <span className="hidden sm:inline">{sector.label}</span>
                <span className="sm:hidden">{sector.shortLabel}</span>
              </button>
            );
          })}
        </div>

        {/* Top 4 KPI Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <div className="rounded-2xl bg-white dark:bg-[#0b1424] border border-slate-200/90 dark:border-slate-800 p-5 shadow-xs">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                Avg. Time Saved
              </span>
              <Clock className="w-4 h-4 text-[#84cc16]" />
            </div>
            <div className="text-2xl sm:text-3xl font-extrabold text-[#0b1528] dark:text-white font-display tabular-nums">
              {selectedSector.avgMonthlyHoursSaved} hrs/mo
            </div>
            <div className="text-xs font-semibold text-[#4d7c0f] dark:text-[#a3e635] mt-1">
              {selectedSector.timeReductionPercent}% less manual data entry
            </div>
          </div>

          <div className="rounded-2xl bg-white dark:bg-[#0b1424] border border-slate-200/90 dark:border-slate-800 p-5 shadow-xs">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                Avg. Annual Savings
              </span>
              <Coins className="w-4 h-4 text-[#84cc16]" />
            </div>
            <div className="text-2xl sm:text-3xl font-extrabold text-[#0866FF] dark:text-[#84cc16] font-display tabular-nums">
              {formatFromUSD(selectedSector.annualCostSavingsUSD, {
                compact: true,
              })}
              <span className="text-sm font-bold text-slate-400 dark:text-slate-500">
                /yr
              </span>
            </div>
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mt-1">
              Penalties, leakage & audit fees saved
            </div>
          </div>

          <div className="rounded-2xl bg-white dark:bg-[#0b1424] border border-slate-200/90 dark:border-slate-800 p-5 shadow-xs">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                Year-End Close Speed
              </span>
              <TrendingUp className="w-4 h-4 text-[#84cc16]" />
            </div>
            <div className="text-2xl sm:text-3xl font-extrabold text-[#0b1528] dark:text-white font-display tabular-nums">
              {closeSpeedup}x faster
            </div>
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mt-1 tabular-nums">
              {selectedSector.closeDaysBefore} days →{' '}
              <span className="font-bold text-[#0866FF] dark:text-[#84cc16]">
                {selectedSector.closeDaysAfter} days
              </span>
            </div>
          </div>

          <div className="rounded-2xl bg-white dark:bg-[#0b1424] border border-slate-200/90 dark:border-slate-800 p-5 shadow-xs">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                Filing Readiness
              </span>
              <ShieldCheck className="w-4 h-4 text-[#84cc16]" />
            </div>
            <div className="text-2xl sm:text-3xl font-extrabold text-[#0b1528] dark:text-white font-display tabular-nums">
              {selectedSector.complianceAccuracy}
            </div>
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mt-1">
              On-time VAT, WHT & PAYE schedules
            </div>
          </div>
        </div>

        {/* Recharts 2-Chart Analytical Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-6">
          {/* Chart 1: Monthly Hours Comparison (BarChart) */}
          <div className="lg:col-span-6 rounded-3xl bg-white dark:bg-[#0b1424] border border-slate-200/90 dark:border-slate-800 p-5 sm:p-6 shadow-sm min-w-0">
            <div className="flex items-start justify-between gap-4 mb-5">
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#65a30d] dark:text-[#84cc16]">
                  Time Reclaimed Breakdown
                </div>
                <h3 className="text-lg font-extrabold text-[#0b1528] dark:text-white font-display mt-0.5">
                  Monthly Accounting Hours: Manual vs. MsmeBooks
                </h3>
              </div>
              <span className="text-xs font-bold px-2.5 py-1 rounded-lg bg-[#84cc16]/15 text-[#3f6212] dark:text-[#a3e635] shrink-0 tabular-nums">
                -{selectedSector.timeReductionPercent}% hrs
              </span>
            </div>

            <div className="w-full h-[270px] min-w-0">
              <ResponsiveContainer width="100%" height={270}>
                <BarChart
                  data={selectedSector.workflowHours}
                  margin={{ top: 8, right: 8, left: -16, bottom: 4 }}
                  barGap={6}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke={gridStrokeColor}
                  />
                  <XAxis
                    dataKey="workflow"
                    tick={{ fill: axisTickColor, fontSize: 11, fontWeight: 600 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fill: axisTickColor, fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                    unit="h"
                  />
                  <Tooltip
                    content={<TimeChartTooltip />}
                    cursor={{
                      fill: isDark
                        ? 'rgba(148, 163, 184, 0.08)'
                        : 'rgba(15, 43, 92, 0.04)',
                    }}
                  />
                  <Legend
                    wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }}
                    formatter={(value) => <span style={{ color: axisTickColor }}>{value}</span>}
                  />
                  <Bar
                    dataKey="manualHours"
                    name="Manual Spreadsheets"
                    fill={manualBarColor}
                    radius={[6, 6, 0, 0]}
                    maxBarSize={32}
                  />
                  <Bar
                    dataKey="msmeBooksHours"
                    name="With MsmeBooks"
                    fill={msmeBarColor}
                    radius={[6, 6, 0, 0]}
                    maxBarSize={32}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Chart 2: Cumulative Money Saved Trajectory (AreaChart) */}
          <div className="lg:col-span-6 rounded-3xl bg-white dark:bg-[#0b1424] border border-slate-200/90 dark:border-slate-800 p-5 sm:p-6 shadow-sm min-w-0">
            <div className="flex items-start justify-between gap-4 mb-5">
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#65a30d] dark:text-[#84cc16]">
                  12-Month Financial Impact ({currencyConfig.code})
                </div>
                <h3 className="text-lg font-extrabold text-[#0b1528] dark:text-white font-display mt-0.5">
                  Cumulative Money Saved Over First Year
                </h3>
              </div>
              <span className="text-xs font-bold px-2.5 py-1 rounded-lg bg-[#0866FF] dark:bg-blue-950 text-white dark:text-[#84cc16] shrink-0 tabular-nums">
                {formatFromUSD(selectedSector.annualCostSavingsUSD, {
                  compact: true,
                })}
              </span>
            </div>

            <div className="w-full h-[270px] min-w-0">
              <ResponsiveContainer width="100%" height={270}>
                <AreaChart
                  data={trajectoryData}
                  margin={{ top: 8, right: 8, left: 0, bottom: 4 }}
                >
                  <defs>
                    <linearGradient
                      id="impactSavingsGradient"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop
                        offset="5%"
                        stopColor="#84cc16"
                        stopOpacity={isDark ? 0.35 : 0.3}
                      />
                      <stop offset="95%" stopColor="#84cc16" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke={gridStrokeColor}
                  />
                  <XAxis
                    dataKey="month"
                    tick={{ fill: axisTickColor, fontSize: 11, fontWeight: 600 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fill: axisTickColor, fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                    width={62}
                    tickFormatter={(val: number) =>
                      currencyConfig.format(val, { compact: true })
                    }
                  />
                  <Tooltip
                    content={
                      <SavingsChartTooltip
                        formatLocalAmount={formatLocalCurrency}
                      />
                    }
                  />
                  <Legend
                    wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }}
                    formatter={(value) => <span style={{ color: axisTickColor }}>{value}</span>}
                  />
                  <Area
                    type="monotone"
                    dataKey="cumulativeLocal"
                    name={`Cumulative Saved (${currencyConfig.code})`}
                    stroke={areaStrokeColor}
                    strokeWidth={3}
                    fillOpacity={1}
                    fill="url(#impactSavingsGradient)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Bottom Sector Insight & Cost-Driver Strip */}
        <div className="rounded-3xl bg-white dark:bg-[#0b1424] border border-slate-200/90 dark:border-slate-800 p-5 sm:p-6 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0866FF] dark:text-[#84cc16]">
              <Sparkles className="w-3.5 h-3.5 text-[#84cc16]" />
              <span>{selectedSector.label} Benchmark Insight</span>
            </div>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {selectedSector.headlineInsight}
            </p>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-1 text-xs">
              <div>
                <span className="text-slate-500 dark:text-slate-400">
                  Tax Penalties Avoided:{' '}
                </span>
                <strong className="text-[#0b1528] dark:text-white tabular-nums">
                  {formatFromUSD(
                    selectedSector.savingsDrivers.penaltiesAvoidedUSD,
                    { compact: true }
                  )}
                </strong>
              </div>
              <div>
                <span className="text-slate-500 dark:text-slate-400">
                  Leakage Recovered:{' '}
                </span>
                <strong className="text-[#0b1528] dark:text-white tabular-nums">
                  {formatFromUSD(
                    selectedSector.savingsDrivers.leakageRecoveredUSD,
                    { compact: true }
                  )}
                </strong>
              </div>
              <div>
                <span className="text-slate-500 dark:text-slate-400">
                  Audit Prep Saved:{' '}
                </span>
                <strong className="text-[#0b1528] dark:text-white tabular-nums">
                  {formatFromUSD(
                    selectedSector.savingsDrivers.auditFeeReductionUSD,
                    { compact: true }
                  )}
                </strong>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() =>
              onOpenGetStarted(`${selectedSector.label} Impact Assessment`)
            }
            className="shrink-0 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#0866FF] dark:bg-[#84cc16] hover:bg-[#0652CC] dark:hover:bg-[#9ae620] text-white dark:text-[#0b1528] text-xs sm:text-sm font-bold shadow-md transition-colors cursor-pointer"
          >
            <span>Calculate Savings for My Business</span>
            <ArrowRight className="w-4 h-4 text-[#84cc16] dark:text-[#0b1528]" />
          </button>
        </div>
      </div>
    </section>
  );
};
