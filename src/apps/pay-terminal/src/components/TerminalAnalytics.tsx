import React, { useState, useMemo } from 'react';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ReferenceLine,
} from 'recharts';
import {
  BarChart3,
  TrendingUp,
  Users,
  Award,
  CheckCircle2,
  AlertCircle,
  Clock,
  ArrowUpRight,
  Download,
  Filter,
  Calendar,
  Layers,
  Store,
  Activity,
  Zap,
  Percent,
  SlidersHorizontal,
  Flame,
} from 'lucide-react';
import { Terminal, Transaction } from '../types';
import { useCurrency } from '../context/CurrencyContext';
import { useLanguage } from '../context/LanguageContext';
import { TerminalHeatmap } from './TerminalHeatmap';

interface TerminalAnalyticsProps {
  terminals: Terminal[];
  transactions: Transaction[];
  selectedBranch?: string;
  onSelectBranch?: (branch: string) => void;
}

export const TerminalAnalytics: React.FC<TerminalAnalyticsProps> = ({
  terminals,
  transactions,
  selectedBranch = 'All Branches',
  onSelectBranch,
}) => {
  const { formatAmount } = useCurrency();
  const { t } = useLanguage();

  // Controls & Filters
  const [timeRange, setTimeRange] = useState<'today' | 'week' | 'month'>('today');
  const [branchFilter, setBranchFilter] = useState<string>(selectedBranch);
  const [cashierMetric, setCashierMetric] = useState<'volume' | 'transactions' | 'avgTicket'>('volume');
  const [selectedTerminalId, setSelectedTerminalId] = useState<string>('all');
  const [analyticsTab, setAnalyticsTab] = useState<'charts' | 'heatmap'>('charts');

  // Filter terminals according to selected branch
  const filteredTerminals = useMemo(() => {
    if (branchFilter === 'All Branches') return terminals;
    return terminals.filter((t) => t.branch === branchFilter);
  }, [terminals, branchFilter]);

  // Aggregate terminal sales & volume data
  const terminalVolumeData = useMemo(() => {
    return filteredTerminals.map((t, idx) => {
      // Scale multiplier based on timeRange
      const multiplier = timeRange === 'today' ? 1 : timeRange === 'week' ? 6.2 : 24.5;
      const baseSales = (t.todaySales || 50000) * multiplier;
      const baseTxns = Math.round(((t.todayTxCount || t.todayTransactions) || 15) * multiplier);

      // Success rate variations based on model and connectivity
      const successRate =
        t.status === 'needs_attention'
          ? 94.2
          : t.status === 'offline'
          ? 88.5
          : 98.4 + (idx % 3) * 0.5;

      return {
        id: t.id,
        name: t.name || t.id,
        shortName: t.id.replace('TERM-', ''),
        model: t.model,
        branch: t.branch,
        cashier: t.cashier,
        volume: baseSales,
        transactions: baseTxns,
        successRate: Math.min(99.8, parseFloat(successRate.toFixed(1))),
        failedTxns: Math.max(1, Math.round(baseTxns * ((100 - successRate) / 100))),
        avgTicket: baseTxns > 0 ? Math.round(baseSales / baseTxns) : 0,
      };
    });
  }, [filteredTerminals, timeRange]);

  // Cashier Performance Aggregation
  const cashierPerformanceData = useMemo(() => {
    const cashiersMap: {
      [name: string]: {
        name: string;
        terminalId: string;
        branch: string;
        volume: number;
        transactions: number;
        successRate: number;
        avgCheckoutSeconds: number;
      };
    } = {};

    filteredTerminals.forEach((t, i) => {
      const multiplier = timeRange === 'today' ? 1 : timeRange === 'week' ? 6.2 : 24.5;
      const volume = (t.todaySales || 40000) * multiplier;
      const txns = Math.round(((t.todayTxCount || t.todayTransactions) || 12) * multiplier);
      const checkoutSecs = 24 + (i * 6) % 18;

      cashiersMap[t.cashier] = {
        name: t.cashier,
        terminalId: t.id,
        branch: t.branch,
        volume,
        transactions: txns,
        successRate: t.status === 'needs_attention' ? 95.1 : 99.2 - (i % 2) * 0.4,
        avgCheckoutSeconds: checkoutSecs,
      };
    });

    return Object.values(cashiersMap).sort((a, b) => b.volume - a.volume);
  }, [filteredTerminals, timeRange]);

  // Hourly / Shift Trend Data for Cashiers & Fleet
  const hourlyTrendData = useMemo(() => {
    const hours = [
      '08:00',
      '09:00',
      '10:00',
      '11:00',
      '12:00',
      '13:00',
      '14:00',
      '15:00',
      '16:00',
      '17:00',
      '18:00',
      '19:00',
      '20:00',
      '21:00',
    ];

    return hours.map((hour, idx) => {
      // bell-shaped sales distribution peaking around 13:00 and 18:00
      const peakFactor = Math.sin((idx / (hours.length - 1)) * Math.PI);
      const lunchFactor = idx === 4 || idx === 5 ? 1.3 : 1;
      const eveningFactor = idx === 10 || idx === 11 ? 1.4 : 1;
      const volumeFactor = Math.max(0.2, peakFactor * lunchFactor * eveningFactor);

      const hourVolume = Math.round(38000 * volumeFactor * filteredTerminals.length);
      const hourTxns = Math.round(12 * volumeFactor * filteredTerminals.length);
      const successRate = 98.5 - (idx === 10 ? 1.2 : 0) + (idx % 2 === 0 ? 0.4 : -0.3);

      // Per-cashier breakdown for active cashiers
      const cashierVolumes: { [key: string]: number } = {};
      cashierPerformanceData.forEach((c, cIdx) => {
        const share = (0.28 - cIdx * 0.04) * (idx > 9 && cIdx === 0 ? 1.2 : 1);
        cashierVolumes[c.name] = Math.round(hourVolume * Math.max(0.1, share));
      });

      return {
        time: hour,
        fleetVolume: hourVolume,
        fleetTxns: hourTxns,
        successRate: parseFloat(successRate.toFixed(1)),
        ...cashierVolumes,
      };
    });
  }, [filteredTerminals, cashierPerformanceData]);

  // Decline & Failure Reasons Breakdown
  const failureReasonData = useMemo(() => {
    return [
      { name: 'Insufficient Funds', value: 46, color: '#F59E0B' },
      { name: 'Issuer Network Timeout', value: 24, color: '#EF4444' },
      { name: 'Incorrect PIN Entered', value: 18, color: '#3B82F6' },
      { name: 'Terminal Offline/Abort', value: 7, color: '#8B5CF6' },
      { name: 'Card Velocity / Limit', value: 5, color: '#EC4899' },
    ];
  }, []);

  // Fleet-wide summary metrics
  const totalFleetSales = useMemo(() => {
    return terminalVolumeData.reduce((acc, curr) => acc + curr.volume, 0);
  }, [terminalVolumeData]);

  const totalFleetTxns = useMemo(() => {
    return terminalVolumeData.reduce((acc, curr) => acc + curr.transactions, 0);
  }, [terminalVolumeData]);

  const avgFleetSuccessRate = useMemo(() => {
    if (terminalVolumeData.length === 0) return 98.5;
    const sum = terminalVolumeData.reduce((acc, curr) => acc + curr.successRate, 0);
    return (sum / terminalVolumeData.length).toFixed(1);
  }, [terminalVolumeData]);

  const topTerminal = useMemo(() => {
    if (terminalVolumeData.length === 0) return null;
    return [...terminalVolumeData].sort((a, b) => b.volume - a.volume)[0];
  }, [terminalVolumeData]);

  const topCashier = useMemo(() => {
    return cashierPerformanceData[0] || null;
  }, [cashierPerformanceData]);

  // Export Analytics to CSV
  const handleExportCSV = () => {
    const headers = ['Terminal ID', 'Model', 'Branch', 'Cashier', 'Sales Volume', 'Transactions', 'Success Rate (%)', 'Avg Ticket'];
    const rows = terminalVolumeData.map((d) => [
      d.id,
      `"${d.model}"`,
      `"${d.branch}"`,
      `"${d.cashier}"`,
      d.volume,
      d.transactions,
      d.successRate,
      d.avgTicket,
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `terminal_analytics_${timeRange}_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Distinct palette for cashiers
  const cashierColors = ['#0F4C81', '#10B981', '#8B5CF6', '#F59E0B', '#EC4899', '#06B6D4'];

  return (
    <div className="space-y-6">
      {/* HEADER & FILTER BAR */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-6 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2.5">
            <div className="w-9 h-9 rounded-xl bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 flex items-center justify-center text-[#0F4C81] dark:text-blue-400">
              <BarChart3 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-base sm:text-lg text-slate-900 dark:text-white">
                {t('analytics.title', 'Terminal & Cashier Analytics')}
              </h3>
              <p className="text-xs text-slate-500">
                {t('analytics.subtitle', 'Recharts telemetry showing terminal transaction volumes, authorization success rates, and active cashier performance trends')}
              </p>
            </div>
          </div>
        </div>

        {/* Filter Controls: Mode Switcher, Timeframe, Branch, CSV Export */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Mode Switcher */}
          <div className="inline-flex bg-slate-100 dark:bg-slate-800 p-1 rounded-xl border border-slate-200 dark:border-slate-700 text-xs">
            <button
              onClick={() => setAnalyticsTab('charts')}
              className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
                analyticsTab === 'charts'
                  ? 'bg-white dark:bg-slate-700 text-[#0F4C81] dark:text-white shadow-2xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <BarChart3 className="w-3.5 h-3.5" />
              <span>Standard Analytics</span>
            </button>
            <button
              onClick={() => setAnalyticsTab('heatmap')}
              className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
                analyticsTab === 'heatmap'
                  ? 'bg-orange-600 text-white shadow-2xs'
                  : 'text-orange-600 dark:text-orange-400 hover:text-orange-700'
              }`}
            >
              <Flame className="w-3.5 h-3.5" />
              <span>D3 Peak Heatmap Matrix</span>
            </button>
          </div>

          {/* Timeframe Selector (Only relevant for charts view) */}
          {analyticsTab === 'charts' && (
            <div className="inline-flex bg-slate-100 dark:bg-slate-800 p-1 rounded-xl border border-slate-200 dark:border-slate-700 text-xs">
              {(
                [
                  { id: 'today', label: t('analytics.today', 'Today (Hourly)') },
                  { id: 'week', label: t('analytics.week', '7 Days') },
                  { id: 'month', label: t('analytics.month', '30 Days') },
                ] as const
              ).map((range) => (
                <button
                  key={range.id}
                  onClick={() => setTimeRange(range.id)}
                  className={`px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
                    timeRange === range.id
                      ? 'bg-white dark:bg-slate-700 text-[#0F4C81] dark:text-white shadow-2xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {range.label}
                </button>
              ))}
            </div>
          )}

          {/* Branch Filter Dropdown */}
          <div className="relative">
            <select
              value={branchFilter}
              onChange={(e) => {
                setBranchFilter(e.target.value);
                if (onSelectBranch) onSelectBranch(e.target.value);
              }}
              className="px-3 py-1.5 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-200 cursor-pointer focus:outline-hidden focus:border-[#0F4C81]"
            >
              <option value="All Branches">All Branches</option>
              {Array.from(new Set(terminals.map((t) => t.branch))).map((branch) => (
                <option key={branch} value={branch}>
                  {branch}
                </option>
              ))}
            </select>
          </div>

          {/* CSV Export Button */}
          {analyticsTab === 'charts' && (
            <button
              onClick={handleExportCSV}
              className="px-3.5 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold transition-all flex items-center space-x-1.5 cursor-pointer shadow-2xs"
              title="Download CSV Analytics Report"
            >
              <Download className="w-3.5 h-3.5 text-slate-500" />
              <span>{t('analytics.export_csv', 'Export CSV')}</span>
            </button>
          )}
        </div>
      </div>

      {analyticsTab === 'heatmap' ? (
        <TerminalHeatmap
          terminals={terminals}
          transactions={transactions}
          selectedBranch={branchFilter}
          onSelectBranch={setBranchFilter}
        />
      ) : (
        <>
          {/* TOP KPI CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Total Volume */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs relative overflow-hidden">
          <div className="flex items-center justify-between text-xs text-slate-500 font-semibold">
            <span>{t('analytics.gross_volume', 'Terminal Gross Volume')}</span>
            <div className="p-1.5 rounded-lg bg-blue-50 dark:bg-blue-950 text-[#0F4C81] dark:text-blue-400">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-slate-900 dark:text-white mt-2">
            {formatAmount(totalFleetSales)}
          </p>
          <div className="flex items-center space-x-1 text-[11px] text-emerald-600 font-bold mt-1">
            <ArrowUpRight className="w-3.5 h-3.5" />
            <span>+16.8% vs previous {timeRange === 'today' ? 'day' : timeRange === 'week' ? 'week' : 'month'}</span>
          </div>
        </div>

        {/* Card 2: Fleet Success Rate */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs relative overflow-hidden">
          <div className="flex items-center justify-between text-xs text-slate-500 font-semibold">
            <span>{t('analytics.success_rate', 'Authorization Success Rate')}</span>
            <div className="p-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline space-x-2 mt-2">
            <span className="text-2xl font-black text-emerald-600 dark:text-emerald-400">
              {avgFleetSuccessRate}%
            </span>
            <span className="text-xs text-slate-400 font-semibold">Target: 98.0%</span>
          </div>
          <p className="text-[11px] text-slate-500 font-medium mt-1">
            Across {totalFleetTxns} processed POS transactions
          </p>
        </div>

        {/* Card 3: Top Terminal */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs relative overflow-hidden">
          <div className="flex items-center justify-between text-xs text-slate-500 font-semibold">
            <span>{t('analytics.top_terminal', 'Top Performing Terminal')}</span>
            <div className="p-1.5 rounded-lg bg-purple-50 dark:bg-purple-950 text-purple-600 dark:text-purple-400">
              <Award className="w-4 h-4" />
            </div>
          </div>
          <p className="text-base font-black text-slate-900 dark:text-white mt-2 truncate">
            {topTerminal ? `${topTerminal.id}` : 'None'}
          </p>
          <p className="text-xs font-bold text-[#0F4C81] dark:text-blue-400 mt-0.5">
            {topTerminal ? formatAmount(topTerminal.volume) : '—'}
          </p>
          <p className="text-[11px] text-slate-400 truncate mt-1">
            {topTerminal ? `${topTerminal.name} (${topTerminal.branch.split(' ')[0]})` : ''}
          </p>
        </div>

        {/* Card 4: Top Cashier */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs relative overflow-hidden">
          <div className="flex items-center justify-between text-xs text-slate-500 font-semibold">
            <span>{t('analytics.top_cashier', 'Top Active Cashier')}</span>
            <div className="p-1.5 rounded-lg bg-amber-50 dark:bg-amber-950 text-amber-600 dark:text-amber-400">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <p className="text-base font-black text-slate-900 dark:text-white mt-2 truncate">
            {topCashier ? topCashier.name : 'None'}
          </p>
          <div className="flex items-center space-x-2 text-xs font-bold text-slate-700 dark:text-slate-300 mt-0.5">
            <span>{topCashier ? formatAmount(topCashier.volume) : '—'}</span>
            <span className="text-slate-400">•</span>
            <span>{topCashier ? `${topCashier.transactions} txns` : ''}</span>
          </div>
          <p className="text-[11px] text-emerald-600 font-semibold mt-1">
            {topCashier ? `${topCashier.successRate}% approval rate` : ''}
          </p>
        </div>
      </div>

      {/* SECTION 1: TERMINAL-SPECIFIC TRANSACTION VOLUME (RECHARTS BAR / COMPOSED) */}
      <div className="bg-white dark:bg-slate-900 p-5 sm:p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
          <div>
            <h4 className="font-extrabold text-base text-slate-900 dark:text-white flex items-center space-x-2">
              <span>Terminal-Specific Transaction Volume & Velocity</span>
            </h4>
            <p className="text-xs text-slate-500 mt-0.5">
              Comparative gross sales volume and completed transaction counts for each physical terminal device in the fleet
            </p>
          </div>

          <div className="flex items-center space-x-3 text-xs">
            <span className="flex items-center space-x-1.5">
              <span className="w-3 h-3 rounded-sm bg-[#0F4C81]"></span>
              <span className="font-semibold text-slate-600 dark:text-slate-300">Sales Volume</span>
            </span>
            <span className="flex items-center space-x-1.5">
              <span className="w-3 h-3 rounded-sm bg-[#84CC16]"></span>
              <span className="font-semibold text-slate-600 dark:text-slate-300">Txn Count</span>
            </span>
          </div>
        </div>

        {/* Recharts BarChart container */}
        <div className="h-72 sm:h-80 w-full pt-2">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={terminalVolumeData}
              margin={{ top: 10, right: 20, left: 10, bottom: 20 }}
            >
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
              <XAxis
                dataKey="shortName"
                tick={{ fontSize: 11, fill: '#64748B', fontWeight: 600 }}
                axisLine={{ stroke: '#CBD5E1' }}
                tickLine={false}
              />
              <YAxis
                yAxisId="left"
                tick={{ fontSize: 11, fill: '#64748B' }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(val) => {
                  if (val >= 1000000) return `${(val / 1000000).toFixed(1)}M`;
                  if (val >= 1000) return `${(val / 1000).toFixed(0)}k`;
                  return `${val}`;
                }}
              />
              <YAxis
                yAxisId="right"
                orientation="right"
                tick={{ fontSize: 11, fill: '#84CC16', fontWeight: 700 }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(val) => `${val} tx`}
              />
              <Tooltip
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const data = payload[0].payload;
                    return (
                      <div className="bg-slate-900 text-white p-3 rounded-xl shadow-xl text-xs border border-slate-700 space-y-1.5 min-w-[200px]">
                        <div className="flex items-center justify-between border-b border-slate-800 pb-1">
                          <span className="font-mono font-bold text-blue-400">{data.id}</span>
                          <span className="text-[10px] text-slate-400">{data.model}</span>
                        </div>
                        <p className="font-bold text-white">{data.name}</p>
                        <p className="text-slate-400 text-[11px]">Branch: {data.branch}</p>
                        <p className="text-slate-400 text-[11px]">Cashier: {data.cashier}</p>
                        <div className="pt-1.5 border-t border-slate-800 space-y-1">
                          <div className="flex justify-between font-bold text-emerald-400">
                            <span>Volume:</span>
                            <span>{formatAmount(data.volume)}</span>
                          </div>
                          <div className="flex justify-between text-slate-300">
                            <span>Transactions:</span>
                            <span className="font-bold text-[#84CC16]">{data.transactions} txns</span>
                          </div>
                          <div className="flex justify-between text-slate-300">
                            <span>Success Rate:</span>
                            <span className="font-bold text-emerald-400">{data.successRate}%</span>
                          </div>
                        </div>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Bar
                yAxisId="left"
                dataKey="volume"
                name="Sales Volume"
                fill="#0F4C81"
                radius={[6, 6, 0, 0]}
                barSize={28}
              />
              <Bar
                yAxisId="right"
                dataKey="transactions"
                name="Transactions"
                fill="#84CC16"
                radius={[6, 6, 0, 0]}
                barSize={16}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* SECTION 2: SUCCESS RATES & DECLINE ANALYSIS GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Terminal Authorization Success Rate Comparison */}
        <div className="lg:col-span-7 bg-white dark:bg-slate-900 p-5 sm:p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
            <div>
              <h4 className="font-extrabold text-sm sm:text-base text-slate-900 dark:text-white">
                Terminal Authorization Success Rates
              </h4>
              <p className="text-xs text-slate-500">
                Payment approval percentage per terminal against the 98.0% industry standard
              </p>
            </div>
            <span className="text-xs font-bold text-emerald-600 bg-emerald-50 dark:bg-emerald-950 px-2.5 py-1 rounded-full border border-emerald-200 dark:border-emerald-800">
              Benchmark: 98%
            </span>
          </div>

          <div className="h-64 sm:h-72 w-full pt-1">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={terminalVolumeData}
                layout="vertical"
                margin={{ top: 10, right: 30, left: 40, bottom: 10 }}
              >
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#E2E8F0" />
                <XAxis
                  type="number"
                  domain={[80, 100]}
                  tick={{ fontSize: 11, fill: '#64748B' }}
                  tickFormatter={(v) => `${v}%`}
                />
                <YAxis
                  type="category"
                  dataKey="shortName"
                  tick={{ fontSize: 11, fill: '#0F4C81', fontWeight: 700 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  formatter={(val: any) => [`${val}%`, 'Success Rate']}
                  labelFormatter={(id) => `Terminal ${id}`}
                  contentStyle={{
                    backgroundColor: '#0F172A',
                    borderColor: '#334155',
                    borderRadius: '12px',
                    color: '#fff',
                    fontSize: '12px',
                  }}
                />
                <ReferenceLine
                  x={98}
                  stroke="#10B981"
                  strokeDasharray="4 4"
                  strokeWidth={2}
                  label={{ value: 'Target 98%', fill: '#10B981', fontSize: 10, position: 'top' }}
                />
                <Bar
                  dataKey="successRate"
                  name="Success Rate"
                  radius={[0, 6, 6, 0]}
                  barSize={18}
                >
                  {terminalVolumeData.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={entry.successRate >= 98 ? '#10B981' : entry.successRate >= 95 ? '#F59E0B' : '#EF4444'}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Right: Payment Failure & Decline Reasons Breakdown (PieChart) */}
        <div className="lg:col-span-5 bg-white dark:bg-slate-900 p-5 sm:p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-4 flex flex-col justify-between">
          <div className="border-b border-slate-100 dark:border-slate-800 pb-3">
            <h4 className="font-extrabold text-sm sm:text-base text-slate-900 dark:text-white">
              Decline & Failure Reasons
            </h4>
            <p className="text-xs text-slate-500">
              Diagnostic breakdown of rejected terminal card taps and chip insertions
            </p>
          </div>

          <div className="h-48 sm:h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={failureReasonData}
                  cx="50%"
                  cy="50%"
                  innerRadius={45}
                  outerRadius={75}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {failureReasonData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(val: any) => [`${val}%`, 'Occurrence']}
                  contentStyle={{
                    backgroundColor: '#0F172A',
                    borderColor: '#334155',
                    borderRadius: '12px',
                    color: '#fff',
                    fontSize: '12px',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* Legend Table */}
          <div className="space-y-1.5 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
            {failureReasonData.map((item) => (
              <div key={item.name} className="flex items-center justify-between text-slate-600 dark:text-slate-300">
                <span className="flex items-center space-x-2">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                  <span className="truncate max-w-[180px]">{item.name}</span>
                </span>
                <span className="font-bold text-slate-900 dark:text-white">{item.value}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* SECTION 3: ACTIVE CASHIER PERFORMANCE TRENDS */}
      <div className="bg-white dark:bg-slate-900 p-5 sm:p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
          <div>
            <h4 className="font-extrabold text-base text-slate-900 dark:text-white flex items-center space-x-2">
              <Users className="w-4 h-4 text-[#0F4C81] dark:text-blue-400" />
              <span>Active Cashier Shift Performance Trends</span>
            </h4>
            <p className="text-xs text-slate-500 mt-0.5">
              Hourly shift velocity, volume generation, checkout speed, and approval reliability per front-desk operator
            </p>
          </div>

          {/* Metric Selector for Cashier Chart */}
          <div className="flex items-center space-x-1.5 self-start md:self-auto bg-slate-100 dark:bg-slate-800 p-1 rounded-xl border border-slate-200 dark:border-slate-700 text-xs">
            <button
              onClick={() => setCashierMetric('volume')}
              className={`px-3 py-1 rounded-lg font-bold transition-all cursor-pointer ${
                cashierMetric === 'volume'
                  ? 'bg-white dark:bg-slate-700 text-[#0F4C81] dark:text-white shadow-2xs'
                  : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Sales Volume Trend
            </button>
            <button
              onClick={() => setCashierMetric('transactions')}
              className={`px-3 py-1 rounded-lg font-bold transition-all cursor-pointer ${
                cashierMetric === 'transactions'
                  ? 'bg-white dark:bg-slate-700 text-[#0F4C81] dark:text-white shadow-2xs'
                  : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Hourly Velocity
            </button>
          </div>
        </div>

        {/* Recharts Area / Line Chart for Cashier Shift Trends */}
        <div className="h-72 sm:h-80 w-full pt-1">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={hourlyTrendData} margin={{ top: 10, right: 20, left: 10, bottom: 20 }}>
              <defs>
                {cashierPerformanceData.slice(0, 4).map((c, i) => (
                  <linearGradient key={`grad-${i}`} id={`colorCashier-${i}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={cashierColors[i]} stopOpacity={0.4} />
                    <stop offset="95%" stopColor={cashierColors[i]} stopOpacity={0.0} />
                  </linearGradient>
                ))}
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
              <XAxis dataKey="time" tick={{ fontSize: 11, fill: '#64748B' }} />
              <YAxis
                tick={{ fontSize: 11, fill: '#64748B' }}
                tickFormatter={(val) => {
                  if (val >= 1000) return `${(val / 1000).toFixed(0)}k`;
                  return `${val}`;
                }}
              />
              <Tooltip
                content={({ active, payload, label }) => {
                  if (active && payload && payload.length) {
                    return (
                      <div className="bg-slate-900 text-white p-3 rounded-xl shadow-xl text-xs border border-slate-700 space-y-1.5 min-w-[200px]">
                        <p className="font-bold text-blue-400 border-b border-slate-800 pb-1">
                          Time Slot: {label}
                        </p>
                        {payload.map((entry: any, i: number) => (
                          <div key={i} className="flex justify-between items-center space-x-3">
                            <span className="flex items-center space-x-1.5 text-slate-300">
                              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.color }} />
                              <span className="truncate max-w-[120px]">{entry.name}</span>
                            </span>
                            <span className="font-bold text-white">
                              {cashierMetric === 'volume' ? formatAmount(entry.value) : `${entry.value} txns`}
                            </span>
                          </div>
                        ))}
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Legend
                wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }}
                iconType="circle"
              />
              {cashierPerformanceData.slice(0, 4).map((c, i) => (
                <Area
                  key={c.name}
                  type="monotone"
                  dataKey={c.name}
                  name={`${c.name} (${c.terminalId})`}
                  stroke={cashierColors[i]}
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill={`url(#colorCashier-${i})`}
                />
              ))}
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Cashier Performance Leaderboard Table */}
        <div className="pt-2">
          <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800 text-slate-500 uppercase text-[10px] font-bold border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="py-3 px-4">Rank & Cashier</th>
                  <th className="py-3 px-4">Assigned Terminal</th>
                  <th className="py-3 px-4">Branch Location</th>
                  <th className="py-3 px-4">Total Sales Volume</th>
                  <th className="py-3 px-4">Completed Txns</th>
                  <th className="py-3 px-4">Avg Ticket Size</th>
                  <th className="py-3 px-4">Approval Rate</th>
                  <th className="py-3 px-4">Avg Speed</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 bg-white dark:bg-slate-900">
                {cashierPerformanceData.map((c, idx) => (
                  <tr key={c.name} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                    <td className="py-3 px-4 font-bold text-slate-900 dark:text-white flex items-center space-x-2">
                      <span
                        className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-black ${
                          idx === 0
                            ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-200'
                            : idx === 1
                            ? 'bg-slate-200 text-slate-800 dark:bg-slate-700 dark:text-slate-200'
                            : idx === 2
                            ? 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300'
                            : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                        }`}
                      >
                        {idx + 1}
                      </span>
                      <span>{c.name}</span>
                    </td>
                    <td className="py-3 px-4 font-mono font-bold text-[#0F4C81] dark:text-blue-400">
                      {c.terminalId}
                    </td>
                    <td className="py-3 px-4 text-slate-600 dark:text-slate-300">
                      {c.branch}
                    </td>
                    <td className="py-3 px-4 font-black text-slate-900 dark:text-white">
                      {formatAmount(c.volume)}
                    </td>
                    <td className="py-3 px-4 font-semibold text-slate-700 dark:text-slate-200">
                      {c.transactions} txns
                    </td>
                    <td className="py-3 px-4 font-mono text-slate-600 dark:text-slate-300">
                      {c.transactions > 0 ? formatAmount(Math.round(c.volume / c.transactions)) : '—'}
                    </td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                        {c.successRate}%
                      </span>
                    </td>
                    <td className="py-3 px-4 font-mono text-slate-500">
                      ~{c.avgCheckoutSeconds}s / txn
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* SECTION 4: D3 HEATMAP INLINE CALLOUT / PREVIEW */}
      <div className="bg-gradient-to-r from-orange-500/10 via-amber-500/10 to-blue-500/10 dark:from-orange-950/30 dark:via-amber-950/20 dark:to-blue-950/30 p-6 rounded-2xl border border-orange-200 dark:border-orange-900/50 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center space-x-2">
            <span className="p-1.5 rounded-lg bg-orange-100 dark:bg-orange-900 text-orange-600 dark:text-orange-300">
              <Flame className="w-4 h-4" />
            </span>
            <h4 className="font-extrabold text-slate-900 dark:text-white text-base">
              Explore D3.js Peak Hours & Branch Heatmap
            </h4>
            <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300">
              Interactive Matrix
            </span>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-300">
            Visualize multi-branch queue throughput, hourly rush spikes (lunch & evening dinner), and terminal stress loads across all 7 days of the week.
          </p>
        </div>
        <button
          onClick={() => setAnalyticsTab('heatmap')}
          className="px-4 py-2 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs shadow-xs transition-all flex items-center space-x-1.5 whitespace-nowrap cursor-pointer"
        >
          <span>Open D3 Heatmap</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </>
  )}
    </div>
  );
};
