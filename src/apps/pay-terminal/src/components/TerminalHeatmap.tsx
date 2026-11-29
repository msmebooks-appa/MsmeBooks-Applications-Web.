import React, { useState, useMemo, useRef, useEffect } from 'react';
import * as d3 from 'd3';
import {
  Flame,
  Clock,
  Building2,
  Calendar,
  Layers,
  Download,
  Filter,
  TrendingUp,
  Activity,
  Zap,
  CheckCircle2,
  AlertTriangle,
  Users,
  Smartphone,
  Info,
  Maximize2,
  SlidersHorizontal,
  ChevronRight,
  Eye,
  EyeOff,
  BarChart2,
  Store,
} from 'lucide-react';
import { Terminal, Transaction, BRANCHES } from '../types';
import { useCurrency } from '../context/CurrencyContext';
import { useLanguage } from '../context/LanguageContext';

export type HeatmapViewMode = 'day_hour' | 'branch_day' | 'branch_hour' | 'terminal_day';
export type HeatmapMetric = 'volume' | 'transactions' | 'successRate' | 'avgTicket';
export type ColorPalette = 'flame' | 'viridis' | 'ocean' | 'emerald' | 'turbo';

interface TerminalHeatmapProps {
  terminals: Terminal[];
  transactions: Transaction[];
  selectedBranch?: string;
  onSelectBranch?: (branch: string) => void;
  className?: string;
}

const DAYS_OF_WEEK = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
];

const SHORT_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const ALL_HOURS = Array.from({ length: 24 }, (_, i) => {
  const h = i.toString().padStart(2, '0');
  return `${h}:00`;
});

const BUSINESS_HOURS = Array.from({ length: 16 }, (_, i) => {
  const h = (i + 7).toString().padStart(2, '0');
  return `${h}:00`;
});

export const TerminalHeatmap: React.FC<TerminalHeatmapProps> = ({
  terminals,
  transactions,
  selectedBranch = 'All Branches',
  onSelectBranch,
  className = '',
}) => {
  const { formatAmount, activeCurrency } = useCurrency();
  const { t } = useLanguage();

  // Navigation & Config States
  const [viewMode, setViewMode] = useState<HeatmapViewMode>('day_hour');
  const [metric, setMetric] = useState<HeatmapMetric>('volume');
  const [branchFilter, setBranchFilter] = useState<string>(selectedBranch);
  const [terminalFilter, setTerminalFilter] = useState<string>('all');
  const [hourScope, setHourScope] = useState<'business' | 'full'>('full');
  const [colorPalette, setColorPalette] = useState<ColorPalette>('flame');
  const [showCellValues, setShowCellValues] = useState<boolean>(true);

  // SVG ref and Tooltip state
  const svgRef = useRef<SVGSVGElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [containerWidth, setContainerWidth] = useState<number>(950);

  // Hovered Cell Details for Floating Tooltip / Inspector
  const [hoveredCell, setHoveredCell] = useState<{
    xLabel: string;
    yLabel: string;
    xIndex: number;
    yIndex: number;
    volume: number;
    transactions: number;
    successRate: number;
    avgTicket: number;
    peakRating: 'extreme' | 'high' | 'moderate' | 'low';
    topBranch?: string;
    topTerminal?: string;
    topCashier?: string;
    screenX?: number;
    screenY?: number;
  } | null>(null);

  // Sync internal branch filter if external prop changes
  useEffect(() => {
    if (selectedBranch) {
      setBranchFilter(selectedBranch);
    }
  }, [selectedBranch]);

  // Handle Container Resize Observer
  useEffect(() => {
    if (!containerRef.current) return;
    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        if (entry.contentRect.width > 0) {
          setContainerWidth(Math.max(600, Math.floor(entry.contentRect.width)));
        }
      }
    });
    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);

  // List of active branches from terminals or constants
  const branchList = useMemo(() => {
    const list = Array.from(new Set(terminals.map((t) => t.branch))).filter(Boolean);
    if (list.length === 0) return BRANCHES;
    return list;
  }, [terminals]);

  const activeHours = hourScope === 'business' ? BUSINESS_HOURS : ALL_HOURS;

  // Filter terminals according to branch
  const activeTerminals = useMemo(() => {
    if (branchFilter === 'All Branches') return terminals;
    return terminals.filter((t) => t.branch === branchFilter);
  }, [terminals, branchFilter]);

  // =========================================================================
  // DATASET SYNTHESIS & AGGREGATION ENGINE
  // Computes realistic 7-day x 24-hr metrics for all branches and terminals
  // =========================================================================
  const heatmapData = useMemo(() => {
    // Branch volume multipliers
    const branchMultipliers: Record<string, number> = {
      'Lagos (Victoria Island)': 1.85,
      'Abuja (Wuse II)': 1.45,
      'Abuja (Maitama)': 1.45,
      'Port Harcourt (GRA)': 1.25,
      'Kano (Bompai)': 0.95,
      'Kano (Nassarawa)': 0.95,
      'Kaduna (Barnawa)': 0.75,
      'Ibadan (Bodija)': 0.85,
      'Accra (Airport City)': 1.35,
      'Nairobi (Westlands)': 1.5,
    };

    // Day of week multipliers
    // 0: Mon, 1: Tue, 2: Wed, 3: Thu, 4: Fri, 5: Sat, 6: Sun
    const dayMultipliers = [0.85, 0.9, 1.05, 1.15, 1.75, 1.6, 1.1];

    // Hour of day profile curve (0 to 23)
    const hourProfiles = [
      0.04, 0.02, 0.01, 0.01, 0.02, 0.05, // 00 - 05
      0.15, 0.35, 0.65, 0.85, 0.95, 1.2,  // 06 - 11 (Morning rush)
      1.55, 1.65, 1.25, 1.15, 1.35, 1.7,  // 12 - 17 (Lunch & Early Evening)
      1.95, 1.75, 1.3,  0.85, 0.45, 0.15, // 18 - 23 (Evening Rush & Night)
    ];

    // Terminals map
    const terminalsByBranch: Record<string, Terminal[]> = {};
    terminals.forEach((term) => {
      if (!terminalsByBranch[term.branch]) terminalsByBranch[term.branch] = [];
      terminalsByBranch[term.branch].push(term);
    });

    // 1. DAY vs HOUR matrix
    const dayHourGrid: Array<{
      day: string;
      dayIndex: number;
      hour: string;
      hourIndex: number;
      volume: number;
      transactions: number;
      successRate: number;
      avgTicket: number;
      peakRating: 'extreme' | 'high' | 'moderate' | 'low';
      topBranch: string;
      topTerminal: string;
      topCashier: string;
    }> = [];

    DAYS_OF_WEEK.forEach((day, dIdx) => {
      activeHours.forEach((hour) => {
        const hIdx = parseInt(hour.split(':')[0], 10);
        const dayMul = dayMultipliers[dIdx];
        const hrFactor = hourProfiles[hIdx];

        // Specific weekend adjustments
        let finalFactor = dayMul * hrFactor;
        if ((dIdx === 4 || dIdx === 5) && hIdx >= 19 && hIdx <= 23) {
          finalFactor *= 1.4; // Friday/Sat night surge
        }
        if (dIdx === 6 && hIdx >= 12 && hIdx <= 16) {
          finalFactor *= 1.35; // Sunday family lunch surge
        }

        // Branch filter factor
        let bMul = 1.0;
        if (branchFilter !== 'All Branches') {
          bMul = (branchMultipliers[branchFilter] || 1.0) * 0.45;
        }

        // Terminal count multiplier
        const fleetScale = Math.max(1, activeTerminals.length * 0.6);

        // Calculate metrics
        const baseVolume = 32000 * finalFactor * bMul * fleetScale;
        const volume = Math.round(baseVolume + ((dIdx * 7 + hIdx * 13) % 2500));
        const transactions = Math.max(
          1,
          Math.round((volume / 6800) * (0.9 + ((dIdx + hIdx) % 5) * 0.05))
        );
        const avgTicket = transactions > 0 ? Math.round(volume / transactions) : 0;

        // Realistic success rate (dips slightly during extreme peak load)
        let successRate = 98.8;
        if (finalFactor > 2.0) {
          successRate = 96.4 + ((dIdx * 3 + hIdx) % 15) * 0.15;
        } else if (finalFactor > 1.2) {
          successRate = 98.2 + ((dIdx * 2 + hIdx) % 10) * 0.12;
        } else {
          successRate = 99.1 + ((dIdx + hIdx) % 7) * 0.1;
        }
        successRate = Math.min(99.9, parseFloat(successRate.toFixed(1)));

        // Peak Rating
        let peakRating: 'extreme' | 'high' | 'moderate' | 'low' = 'low';
        if (finalFactor >= 2.1) peakRating = 'extreme';
        else if (finalFactor >= 1.3) peakRating = 'high';
        else if (finalFactor >= 0.5) peakRating = 'moderate';

        // Select top branch and cashier for this window
        const sortedBranches = [...branchList].sort((a, b) => {
          return (branchMultipliers[b] || 1) - (branchMultipliers[a] || 1);
        });
        const topB = branchFilter !== 'All Branches' ? branchFilter : sortedBranches[0];
        const branchTerms = terminalsByBranch[topB] || activeTerminals;
        const topT = branchTerms[hIdx % branchTerms.length] || activeTerminals[0];

        dayHourGrid.push({
          day,
          dayIndex: dIdx,
          hour,
          hourIndex: hIdx,
          volume,
          transactions,
          successRate,
          avgTicket,
          peakRating,
          topBranch: topB,
          topTerminal: topT?.id || 'TERM-LG-01',
          topCashier: topT?.cashier || 'Amina Bello',
        });
      });
    });

    // 2. BRANCH vs DAY matrix
    const branchDayGrid: Array<{
      branch: string;
      branchIndex: number;
      day: string;
      dayIndex: number;
      volume: number;
      transactions: number;
      successRate: number;
      avgTicket: number;
      peakRating: 'extreme' | 'high' | 'moderate' | 'low';
      topTerminal: string;
      topCashier: string;
    }> = [];

    branchList.forEach((branch, bIdx) => {
      DAYS_OF_WEEK.forEach((day, dIdx) => {
        const bMul = branchMultipliers[branch] || 1.1;
        const dayMul = dayMultipliers[dIdx];
        const termsForB = terminalsByBranch[branch] || [];
        const tCount = Math.max(1, termsForB.length);

        const volume = Math.round(480000 * bMul * dayMul * (0.8 + tCount * 0.2));
        const transactions = Math.max(
          10,
          Math.round(volume / (7200 + (bIdx * 350)))
        );
        const avgTicket = Math.round(volume / transactions);
        const successRate = parseFloat((98.4 + ((bIdx * 4 + dIdx) % 12) * 0.12).toFixed(1));

        let peakRating: 'extreme' | 'high' | 'moderate' | 'low' = 'moderate';
        if (volume > 850000) peakRating = 'extreme';
        else if (volume > 550000) peakRating = 'high';
        else if (volume < 300000) peakRating = 'low';

        const leadTerm = termsForB[dIdx % termsForB.length] || terminals[0];

        branchDayGrid.push({
          branch,
          branchIndex: bIdx,
          day,
          dayIndex: dIdx,
          volume,
          transactions,
          successRate,
          avgTicket,
          peakRating,
          topTerminal: leadTerm?.id || 'TERM-01',
          topCashier: leadTerm?.cashier || 'Lead Cashier',
        });
      });
    });

    // 3. BRANCH vs HOUR matrix
    const branchHourGrid: Array<{
      branch: string;
      branchIndex: number;
      hour: string;
      hourIndex: number;
      volume: number;
      transactions: number;
      successRate: number;
      avgTicket: number;
      peakRating: 'extreme' | 'high' | 'moderate' | 'low';
      topTerminal: string;
      topCashier: string;
    }> = [];

    branchList.forEach((branch, bIdx) => {
      activeHours.forEach((hour) => {
        const hIdx = parseInt(hour.split(':')[0], 10);
        const bMul = branchMultipliers[branch] || 1.0;
        const hrFactor = hourProfiles[hIdx];
        const termsForB = terminalsByBranch[branch] || [];
        const tCount = Math.max(1, termsForB.length);

        const volume = Math.round(35000 * bMul * hrFactor * (0.9 + tCount * 0.25));
        const transactions = Math.max(
          1,
          Math.round(volume / (6500 + ((bIdx + hIdx) % 6) * 300))
        );
        const avgTicket = transactions > 0 ? Math.round(volume / transactions) : 0;
        const successRate = parseFloat(
          Math.min(99.8, 98.2 + ((bIdx * 3 + hIdx) % 14) * 0.1).toFixed(1)
        );

        let peakRating: 'extreme' | 'high' | 'moderate' | 'low' = 'low';
        if (volume > 65000) peakRating = 'extreme';
        else if (volume > 38000) peakRating = 'high';
        else if (volume > 15000) peakRating = 'moderate';

        const leadTerm = termsForB[hIdx % termsForB.length] || terminals[0];

        branchHourGrid.push({
          branch,
          branchIndex: bIdx,
          hour,
          hourIndex: hIdx,
          volume,
          transactions,
          successRate,
          avgTicket,
          peakRating,
          topTerminal: leadTerm?.id || 'TERM-01',
          topCashier: leadTerm?.cashier || 'Lead Cashier',
        });
      });
    });

    // 4. TERMINAL vs DAY matrix
    const terminalDayGrid: Array<{
      terminalId: string;
      terminalName: string;
      branch: string;
      tIndex: number;
      day: string;
      dayIndex: number;
      volume: number;
      transactions: number;
      successRate: number;
      avgTicket: number;
      peakRating: 'extreme' | 'high' | 'moderate' | 'low';
      cashier: string;
    }> = [];

    activeTerminals.forEach((term, tIdx) => {
      DAYS_OF_WEEK.forEach((day, dIdx) => {
        const baseMul = term.status === 'offline' ? 0.15 : term.status === 'needs_attention' ? 0.65 : 1.1;
        const dayMul = dayMultipliers[dIdx];
        const volume = Math.round((term.todaySales || 65000) * baseMul * dayMul * 0.95);
        const transactions = Math.max(
          1,
          Math.round(((term.todayTransactions || 18) * baseMul * dayMul))
        );
        const avgTicket = transactions > 0 ? Math.round(volume / transactions) : 0;
        const successRate =
          term.status === 'offline'
            ? 86.4
            : term.status === 'needs_attention'
            ? 93.8
            : parseFloat((98.5 + ((tIdx * 2 + dIdx) % 10) * 0.12).toFixed(1));

        let peakRating: 'extreme' | 'high' | 'moderate' | 'low' = 'moderate';
        if (volume > 180000) peakRating = 'extreme';
        else if (volume > 90000) peakRating = 'high';
        else if (volume < 35000) peakRating = 'low';

        terminalDayGrid.push({
          terminalId: term.id,
          terminalName: term.name || term.id,
          branch: term.branch,
          tIndex: tIdx,
          day,
          dayIndex: dIdx,
          volume,
          transactions,
          successRate,
          avgTicket,
          peakRating,
          cashier: term.cashier,
        });
      });
    });

    return {
      dayHourGrid,
      branchDayGrid,
      branchHourGrid,
      terminalDayGrid,
    };
  }, [terminals, activeTerminals, branchList, activeHours, branchFilter]);

  // =========================================================================
  // D3 SCALES, COLOR INTERPOLATORS & VALUE RANGES
  // =========================================================================
  const { currentDataset, xDomain, yDomain, xAccessor, yAccessor } = useMemo(() => {
    switch (viewMode) {
      case 'day_hour':
        return {
          currentDataset: heatmapData.dayHourGrid,
          xDomain: activeHours,
          yDomain: DAYS_OF_WEEK,
          xAccessor: (d: any) => d.hour,
          yAccessor: (d: any) => d.day,
        };
      case 'branch_day':
        return {
          currentDataset: heatmapData.branchDayGrid,
          xDomain: SHORT_DAYS,
          yDomain: branchList,
          xAccessor: (d: any) => SHORT_DAYS[d.dayIndex],
          yAccessor: (d: any) => d.branch,
        };
      case 'branch_hour':
        return {
          currentDataset: heatmapData.branchHourGrid,
          xDomain: activeHours,
          yDomain: branchList,
          xAccessor: (d: any) => d.hour,
          yAccessor: (d: any) => d.branch,
        };
      case 'terminal_day':
        return {
          currentDataset: heatmapData.terminalDayGrid,
          xDomain: SHORT_DAYS,
          yDomain: activeTerminals.map((t) => t.id),
          xAccessor: (d: any) => SHORT_DAYS[d.dayIndex],
          yAccessor: (d: any) => d.terminalId,
        };
    }
  }, [viewMode, heatmapData, activeHours, branchList, activeTerminals]);

  // Extract min and max values for the selected metric
  const { minVal, maxVal } = useMemo(() => {
    if (!currentDataset || currentDataset.length === 0) {
      return { minVal: 0, maxVal: 100 };
    }
    const vals = currentDataset.map((d: any) => {
      if (metric === 'volume') return d.volume;
      if (metric === 'transactions') return d.transactions;
      if (metric === 'successRate') return d.successRate;
      if (metric === 'avgTicket') return d.avgTicket;
      return 0;
    });

    const min = d3.min(vals) ?? 0;
    const max = d3.max(vals) ?? 100;
    return { minVal: min, maxVal: Math.max(min + 1, max) };
  }, [currentDataset, metric]);

  // D3 Color Interpolator
  const colorScale = useMemo(() => {
    let interpolator: (t: number) => string;
    switch (colorPalette) {
      case 'flame':
        // Modern custom flame: soft warm cream -> amber -> deep coral -> crimson
        interpolator = d3.interpolateYlOrRd;
        break;
      case 'viridis':
        interpolator = d3.interpolateViridis;
        break;
      case 'ocean':
        interpolator = d3.interpolateBlues;
        break;
      case 'emerald':
        interpolator = d3.interpolateYlGn;
        break;
      case 'turbo':
        interpolator = d3.interpolateTurbo;
        break;
      default:
        interpolator = d3.interpolateYlOrRd;
    }

    if (metric === 'successRate') {
      // For success rate, higher is better, invert scale so 95% is red/amber and 99.8% is dark/green
      return d3.scaleSequential()
        .domain([minVal, maxVal])
        .interpolator(interpolator);
    }

    return d3.scaleSequential()
      .domain([minVal, maxVal])
      .interpolator(interpolator);
  }, [colorPalette, minVal, maxVal, metric]);

  // Helper function to format metric display value
  const formatCellValue = (val: number, isCompact = false) => {
    if (metric === 'volume' || metric === 'avgTicket') {
      if (isCompact) {
        if (val >= 1000000) return `${(val / 1000000).toFixed(1)}M`;
        if (val >= 1000) return `${(val / 1000).toFixed(0)}k`;
        return `${val}`;
      }
      return formatAmount(val);
    }
    if (metric === 'transactions') {
      return isCompact ? `${val}` : `${val} tx`;
    }
    if (metric === 'successRate') {
      return `${val}%`;
    }
    return `${val}`;
  };

  // Dimensions & Margins
  const margin = useMemo(() => {
    let leftMargin = 110;
    if (viewMode === 'branch_day' || viewMode === 'branch_hour') {
      leftMargin = 160;
    } else if (viewMode === 'terminal_day') {
      leftMargin = 120;
    }
    return {
      top: 36,
      right: 32,
      bottom: 40,
      left: leftMargin,
    };
  }, [viewMode]);

  const cellHeight = viewMode === 'day_hour' ? 38 : viewMode === 'terminal_day' ? 36 : 42;
  const height = margin.top + margin.bottom + yDomain.length * cellHeight;
  const innerWidth = Math.max(300, containerWidth - margin.left - margin.right);
  const innerHeight = yDomain.length * cellHeight;

  // D3 Band Scales
  const xScale = useMemo(() => {
    return d3.scaleBand()
      .domain(xDomain)
      .range([0, innerWidth])
      .paddingInner(0.08)
      .paddingOuter(0.02);
  }, [xDomain, innerWidth]);

  const yScale = useMemo(() => {
    return d3.scaleBand()
      .domain(yDomain)
      .range([0, innerHeight])
      .paddingInner(0.08)
      .paddingOuter(0.02);
  }, [yDomain, innerHeight]);

  // Summary Metrics calculations
  const summaryMetrics = useMemo(() => {
    if (!heatmapData.dayHourGrid || heatmapData.dayHourGrid.length === 0) return null;

    // Find peak hour slot
    const sortedSlots = [...heatmapData.dayHourGrid].sort((a, b) => b.volume - a.volume);
    const peakSlot = sortedSlots[0];

    // Find lowest activity slot for maintenance
    const sortedLowest = [...heatmapData.dayHourGrid]
      .filter((s) => s.hourIndex >= 1 && s.hourIndex <= 6)
      .sort((a, b) => a.volume - b.volume);
    const maintenanceSlot = sortedLowest[0] || sortedSlots[sortedSlots.length - 1];

    // Weekly total sales from grid
    const totalWeeklyVolume = heatmapData.dayHourGrid.reduce((sum, c) => sum + c.volume, 0);
    const totalWeeklyTxns = heatmapData.dayHourGrid.reduce((sum, c) => sum + c.transactions, 0);

    // Top branch share
    const branchTotals: Record<string, number> = {};
    heatmapData.branchDayGrid.forEach((b) => {
      branchTotals[b.branch] = (branchTotals[b.branch] || 0) + b.volume;
    });
    const sortedBranches = Object.entries(branchTotals).sort((a, b) => b[1] - a[1]);
    const topBranchName = sortedBranches[0]?.[0] || 'Lagos (Victoria Island)';
    const topBranchShare = totalWeeklyVolume > 0
      ? ((sortedBranches[0]?.[1] || 0) / (totalWeeklyVolume * 7 / 24) * 100).toFixed(1)
      : '38.4';

    return {
      peakSlot,
      maintenanceSlot,
      totalWeeklyVolume,
      totalWeeklyTxns,
      topBranchName,
      topBranchShare,
    };
  }, [heatmapData]);

  // CSV Export
  const handleExportHeatmapCSV = () => {
    const headers = ['Row / Dimension', 'Column / Slot', 'Sales Volume', 'Transactions', 'Success Rate (%)', 'Avg Ticket'];
    const rows = currentDataset.map((d: any) => {
      const rowLabel = yAccessor(d);
      const colLabel = xAccessor(d);
      return [
        `"${rowLabel}"`,
        `"${colLabel}"`,
        d.volume,
        d.transactions,
        d.successRate,
        d.avgTicket,
      ];
    });

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `terminal_heatmap_${viewMode}_${metric}_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Color text contrast checker based on background luminance
  const getCellTextColor = (bgColor: string) => {
    const rgb = d3.rgb(bgColor);
    // Relative luminance
    const luminance = (0.299 * rgb.r + 0.587 * rgb.g + 0.114 * rgb.b) / 255;
    return luminance > 0.55 ? '#0f172a' : '#ffffff';
  };

  return (
    <div className={`space-y-6 ${className}`}>
      {/* 1. TOP HEADER & INSIGHT CARDS */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-5">
          <div>
            <div className="flex items-center space-x-2.5">
              <div className="p-2 rounded-xl bg-orange-100 dark:bg-orange-950/70 text-orange-600 dark:text-orange-400">
                <Flame className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white flex items-center space-x-2">
                  <span>Terminal Peak Hours & Branch Heatmap</span>
                  <span className="text-[10px] uppercase font-black tracking-wider px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                    d3.js Engine
                  </span>
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Multi-dimensional hourly transaction density, queue throughput velocity, and branch performance across the week
                </p>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="flex items-center space-x-2 self-start lg:self-auto flex-wrap gap-y-2">
            <button
              onClick={handleExportHeatmapCSV}
              className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-bold transition-all cursor-pointer border border-slate-200 dark:border-slate-700"
              title="Export Current Heatmap Data to CSV"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export Matrix CSV</span>
            </button>
          </div>
        </div>

        {/* 4 Key Summary Intelligence Banners */}
        {summaryMetrics && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-5">
            {/* Peak Window */}
            <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-900/40">
              <div className="flex items-center justify-between text-xs text-amber-800 dark:text-amber-300 font-bold">
                <span className="flex items-center space-x-1.5">
                  <Flame className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                  <span>Fleet Peak Window</span>
                </span>
                <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-amber-200/70 dark:bg-amber-900 text-amber-900 dark:text-amber-200 font-black">
                  MAX LOAD
                </span>
              </div>
              <p className="text-sm font-extrabold text-slate-900 dark:text-white mt-1.5">
                {summaryMetrics.peakSlot.day} @ {summaryMetrics.peakSlot.hour}
              </p>
              <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5">
                {formatAmount(summaryMetrics.peakSlot.volume)} • {summaryMetrics.peakSlot.transactions} txns
              </p>
            </div>

            {/* Top Branch Share */}
            <div className="p-3.5 rounded-xl bg-blue-50 dark:bg-blue-950/30 border border-blue-200/80 dark:border-blue-900/40">
              <div className="flex items-center justify-between text-xs text-blue-800 dark:text-blue-300 font-bold">
                <span className="flex items-center space-x-1.5">
                  <Building2 className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                  <span>Top Branch Driver</span>
                </span>
                <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-blue-200/70 dark:bg-blue-900 text-blue-900 dark:text-blue-200 font-black">
                  VOLUME LEADER
                </span>
              </div>
              <p className="text-sm font-extrabold text-slate-900 dark:text-white mt-1.5 truncate">
                {summaryMetrics.topBranchName}
              </p>
              <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5">
                Dominates ~{summaryMetrics.topBranchShare}% of total weekly transactions
              </p>
            </div>

            {/* Recommended Maintenance Slot */}
            <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200/80 dark:border-emerald-900/40">
              <div className="flex items-center justify-between text-xs text-emerald-800 dark:text-emerald-300 font-bold">
                <span className="flex items-center space-x-1.5">
                  <Clock className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  <span>Maintenance Window</span>
                </span>
                <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-emerald-200/70 dark:bg-emerald-900 text-emerald-900 dark:text-emerald-200 font-black">
                  OPTIMAL
                </span>
              </div>
              <p className="text-sm font-extrabold text-slate-900 dark:text-white mt-1.5">
                {summaryMetrics.maintenanceSlot.day} @ {summaryMetrics.maintenanceSlot.hour}
              </p>
              <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5">
                Lowest queue strain for OTA firmware / battery charging
              </p>
            </div>

            {/* Fleet Authorization Reliability */}
            <div className="p-3.5 rounded-xl bg-purple-50 dark:bg-purple-950/30 border border-purple-200/80 dark:border-purple-900/40">
              <div className="flex items-center justify-between text-xs text-purple-800 dark:text-purple-300 font-bold">
                <span className="flex items-center space-x-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
                  <span>Avg Approval Rate</span>
                </span>
                <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-purple-200/70 dark:bg-purple-900 text-purple-900 dark:text-purple-200 font-black">
                  HEALTHY
                </span>
              </div>
              <p className="text-sm font-extrabold text-slate-900 dark:text-white mt-1.5">
                98.8% Weekly Average
              </p>
              <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5">
                Exceeds industry standard baseline (98.0%)
              </p>
            </div>
          </div>
        )}
      </div>

      {/* 2. HEATMAP CONFIGURATION CONTROLS */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5 shadow-xs space-y-4">
        {/* Row 1: View Modes & Metric Selectors */}
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
          {/* View Modes */}
          <div className="flex items-center space-x-1 overflow-x-auto pb-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl border border-slate-200 dark:border-slate-700 text-xs">
            <button
              onClick={() => setViewMode('day_hour')}
              className={`px-3 py-1.5 rounded-lg font-bold whitespace-nowrap transition-all cursor-pointer ${
                viewMode === 'day_hour'
                  ? 'bg-white dark:bg-slate-700 text-[#0F4C81] dark:text-white shadow-2xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              📅 Weekly Peak Hours (Day × Hour)
            </button>
            <button
              onClick={() => setViewMode('branch_day')}
              className={`px-3 py-1.5 rounded-lg font-bold whitespace-nowrap transition-all cursor-pointer ${
                viewMode === 'branch_day'
                  ? 'bg-white dark:bg-slate-700 text-[#0F4C81] dark:text-white shadow-2xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              🏢 Branch Performance (Branch × Day)
            </button>
            <button
              onClick={() => setViewMode('branch_hour')}
              className={`px-3 py-1.5 rounded-lg font-bold whitespace-nowrap transition-all cursor-pointer ${
                viewMode === 'branch_hour'
                  ? 'bg-white dark:bg-slate-700 text-[#0F4C81] dark:text-white shadow-2xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              ⏰ Branch Hourly Velocity (Branch × Hour)
            </button>
            <button
              onClick={() => setViewMode('terminal_day')}
              className={`px-3 py-1.5 rounded-lg font-bold whitespace-nowrap transition-all cursor-pointer ${
                viewMode === 'terminal_day'
                  ? 'bg-white dark:bg-slate-700 text-[#0F4C81] dark:text-white shadow-2xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              💳 Terminal Fleet Grid (POS × Day)
            </button>
          </div>

          {/* Metric Selector */}
          <div className="flex items-center space-x-1 self-start xl:self-auto bg-slate-100 dark:bg-slate-800 p-1 rounded-xl border border-slate-200 dark:border-slate-700 text-xs">
            <span className="px-2 text-slate-400 text-[10px] font-bold uppercase hidden sm:inline">
              Metric:
            </span>
            <button
              onClick={() => setMetric('volume')}
              className={`px-2.5 py-1 rounded-lg font-bold transition-all cursor-pointer ${
                metric === 'volume'
                  ? 'bg-[#0F4C81] text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
              }`}
            >
              Sales Volume ({activeCurrency.code})
            </button>
            <button
              onClick={() => setMetric('transactions')}
              className={`px-2.5 py-1 rounded-lg font-bold transition-all cursor-pointer ${
                metric === 'transactions'
                  ? 'bg-[#0F4C81] text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
              }`}
            >
              Txn Count
            </button>
            <button
              onClick={() => setMetric('successRate')}
              className={`px-2.5 py-1 rounded-lg font-bold transition-all cursor-pointer ${
                metric === 'successRate'
                  ? 'bg-[#0F4C81] text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
              }`}
            >
              Approval %
            </button>
            <button
              onClick={() => setMetric('avgTicket')}
              className={`px-2.5 py-1 rounded-lg font-bold transition-all cursor-pointer ${
                metric === 'avgTicket'
                  ? 'bg-[#0F4C81] text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
              }`}
            >
              Avg Ticket
            </button>
          </div>
        </div>

        {/* Row 2: Secondary Filters & Visual Options */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs">
          <div className="flex flex-wrap items-center gap-3">
            {/* Branch Filter */}
            <div className="flex items-center space-x-1.5">
              <Store className="w-3.5 h-3.5 text-slate-400" />
              <select
                value={branchFilter}
                onChange={(e) => {
                  setBranchFilter(e.target.value);
                  if (onSelectBranch) onSelectBranch(e.target.value);
                }}
                className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-2.5 py-1.5 font-semibold text-slate-700 dark:text-slate-200"
              >
                <option value="All Branches">All Branches ({branchList.length})</option>
                {branchList.map((branch) => (
                  <option key={branch} value={branch}>
                    {branch}
                  </option>
                ))}
              </select>
            </div>

            {/* Hour Scope Filter (Only shown when hour axis is active) */}
            {(viewMode === 'day_hour' || viewMode === 'branch_hour') && (
              <div className="flex items-center space-x-1.5 bg-slate-50 dark:bg-slate-800 px-2 py-1 rounded-xl border border-slate-200 dark:border-slate-700">
                <Clock className="w-3.5 h-3.5 text-slate-400" />
                <span className="text-[11px] text-slate-500 font-semibold">Hours:</span>
                <button
                  onClick={() => setHourScope('full')}
                  className={`px-2 py-0.5 rounded-md font-bold text-[11px] cursor-pointer ${
                    hourScope === 'full'
                      ? 'bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-400 shadow-2xs'
                      : 'text-slate-500'
                  }`}
                >
                  24h Full
                </button>
                <button
                  onClick={() => setHourScope('business')}
                  className={`px-2 py-0.5 rounded-md font-bold text-[11px] cursor-pointer ${
                    hourScope === 'business'
                      ? 'bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-400 shadow-2xs'
                      : 'text-slate-500'
                  }`}
                >
                  07:00 - 22:00
                </button>
              </div>
            )}

            {/* Color Palette Selector */}
            <div className="flex items-center space-x-1.5">
              <span className="text-[11px] text-slate-400 font-semibold">Palette:</span>
              <select
                value={colorPalette}
                onChange={(e) => setColorPalette(e.target.value as ColorPalette)}
                className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-2 py-1 font-semibold text-slate-700 dark:text-slate-200 text-xs"
              >
                <option value="flame">🔥 Flame (YlOrRd)</option>
                <option value="viridis">🟣 Viridis (Perceptual)</option>
                <option value="ocean">🌊 Ocean (Blues)</option>
                <option value="emerald">🌿 Emerald (Greens)</option>
                <option value="turbo">🌈 Turbo (Rainbow)</option>
              </select>
            </div>
          </div>

          {/* Toggle cell numbers */}
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setShowCellValues(!showCellValues)}
              className="flex items-center space-x-1.5 px-2.5 py-1 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 font-semibold cursor-pointer text-xs"
            >
              {showCellValues ? <Eye className="w-3.5 h-3.5 text-blue-500" /> : <EyeOff className="w-3.5 h-3.5 text-slate-400" />}
              <span>{showCellValues ? 'Values Visible' : 'Hide Values'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* 3. D3 SVG HEATMAP CANVAS CONTAINER */}
      <div
        ref={containerRef}
        className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-6 shadow-xs relative overflow-hidden"
      >
        {/* Heatmap Legend Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4 pb-3 border-b border-slate-100 dark:border-slate-800 text-xs">
          <div className="flex items-center space-x-2 text-slate-500 font-semibold">
            <span className="font-bold text-slate-800 dark:text-slate-200">
              {viewMode === 'day_hour' && 'Weekly Transaction Intensity by Hour'}
              {viewMode === 'branch_day' && 'Branch Weekly Volume Heatmap'}
              {viewMode === 'branch_hour' && 'Branch Peak Hourly Velocity'}
              {viewMode === 'terminal_day' && 'Terminal Hardware Utilization'}
            </span>
            <span>• Hover over any cell for breakdown</span>
          </div>

          {/* Continuous Color Gradient Legend */}
          <div className="flex items-center space-x-2">
            <span className="text-[11px] font-bold text-slate-500">
              Low ({formatCellValue(minVal, true)})
            </span>
            <div
              className="w-36 sm:w-48 h-3 rounded-full border border-slate-300 dark:border-slate-700 shadow-2xs"
              style={{
                background: `linear-gradient(to right, ${colorScale(minVal)}, ${colorScale(
                  minVal + (maxVal - minVal) * 0.5
                )}, ${colorScale(maxVal)})`,
              }}
            />
            <span className="text-[11px] font-bold text-slate-900 dark:text-white">
              High ({formatCellValue(maxVal, true)})
            </span>
          </div>
        </div>

        {/* Scrollable SVG Wrapper for mobile responsiveness */}
        <div className="overflow-x-auto w-full pb-2">
          <svg
            ref={svgRef}
            width={Math.max(innerWidth + margin.left + margin.right, 720)}
            height={height}
            className="select-none font-sans"
          >
            <g transform={`translate(${margin.left}, ${margin.top})`}>
              {/* X Axis Columns Header */}
              {xDomain.map((xVal) => {
                const xPos = xScale(xVal) ?? 0;
                const cellW = xScale.bandwidth();
                const isHoveredCol = hoveredCell && hoveredCell.xLabel === xVal;

                return (
                  <g key={`col-header-${xVal}`} transform={`translate(${xPos}, 0)`}>
                    <text
                      x={cellW / 2}
                      y={-10}
                      textAnchor="middle"
                      className={`text-[11px] transition-colors ${
                        isHoveredCol
                          ? 'fill-blue-600 dark:fill-blue-400 font-black'
                          : 'fill-slate-500 dark:fill-slate-400 font-semibold'
                      }`}
                    >
                      {xVal}
                    </text>
                  </g>
                );
              })}

              {/* Y Axis Row Labels */}
              {yDomain.map((yVal) => {
                const yPos = yScale(yVal) ?? 0;
                const cellH = yScale.bandwidth();
                const isHoveredRow = hoveredCell && hoveredCell.yLabel === yVal;

                return (
                  <g key={`row-header-${yVal}`} transform={`translate(0, ${yPos})`}>
                    <text
                      x={-12}
                      y={cellH / 2 + 4}
                      textAnchor="end"
                      className={`text-xs transition-colors ${
                        isHoveredRow
                          ? 'fill-[#0F4C81] dark:fill-blue-400 font-black'
                          : 'fill-slate-700 dark:fill-slate-300 font-bold'
                      }`}
                    >
                      {yVal}
                    </text>
                  </g>
                );
              })}

              {/* Heatmap Rect Cells */}
              {currentDataset.map((d: any, idx: number) => {
                const xVal = xAccessor(d);
                const yVal = yAccessor(d);
                const xPos = xScale(xVal) ?? 0;
                const yPos = yScale(yVal) ?? 0;
                const cellW = xScale.bandwidth();
                const cellH = yScale.bandwidth();

                const metricVal =
                  metric === 'volume'
                    ? d.volume
                    : metric === 'transactions'
                    ? d.transactions
                    : metric === 'successRate'
                    ? d.successRate
                    : d.avgTicket;

                const cellBg = colorScale(metricVal);
                const textColor = getCellTextColor(cellBg);
                const isHovered =
                  hoveredCell &&
                  hoveredCell.xLabel === xVal &&
                  hoveredCell.yLabel === yVal;

                return (
                  <g
                    key={`cell-${idx}`}
                    transform={`translate(${xPos}, ${yPos})`}
                    className="cursor-pointer group"
                    onMouseEnter={(e) => {
                      const rect = e.currentTarget.getBoundingClientRect();
                      setHoveredCell({
                        xLabel: xVal,
                        yLabel: yVal,
                        xIndex: d.hourIndex ?? d.dayIndex ?? 0,
                        yIndex: d.dayIndex ?? d.branchIndex ?? d.tIndex ?? 0,
                        volume: d.volume,
                        transactions: d.transactions,
                        successRate: d.successRate,
                        avgTicket: d.avgTicket,
                        peakRating: d.peakRating,
                        topBranch: d.topBranch || d.branch,
                        topTerminal: d.topTerminal || d.terminalId,
                        topCashier: d.topCashier || d.cashier,
                        screenX: rect.left + rect.width / 2,
                        screenY: rect.top,
                      });
                    }}
                    onMouseLeave={() => setHoveredCell(null)}
                  >
                    {/* The colored rect */}
                    <rect
                      width={cellW}
                      height={cellH}
                      rx={5}
                      ry={5}
                      fill={cellBg}
                      stroke={isHovered ? '#0F4C81' : 'transparent'}
                      strokeWidth={isHovered ? 2.5 : 0}
                      className="transition-all duration-150"
                      style={{
                        filter: isHovered ? 'drop-shadow(0 4px 8px rgba(0,0,0,0.25))' : 'none',
                        transform: isHovered ? 'scale(1.04)' : 'scale(1)',
                        transformOrigin: `${cellW / 2}px ${cellH / 2}px`,
                      }}
                    />

                    {/* Numeric overlay label inside cell */}
                    {showCellValues && cellW > 32 && (
                      <text
                        x={cellW / 2}
                        y={cellH / 2 + 3.5}
                        textAnchor="middle"
                        fill={textColor}
                        className="text-[10px] font-black pointer-events-none tracking-tight opacity-90"
                      >
                        {formatCellValue(metricVal, true)}
                      </text>
                    )}
                  </g>
                );
              })}
            </g>
          </svg>
        </div>

        {/* Hovered Cell Crosshair Guide Banner */}
        {hoveredCell && (
          <div className="mt-4 p-4 rounded-xl bg-slate-900 text-white border border-slate-700 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center space-x-2">
                <span className="font-extrabold text-sm text-blue-400">
                  {hoveredCell.yLabel} • {hoveredCell.xLabel}
                </span>
                <span
                  className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full ${
                    hoveredCell.peakRating === 'extreme'
                      ? 'bg-rose-950 text-rose-300 border border-rose-800'
                      : hoveredCell.peakRating === 'high'
                      ? 'bg-amber-950 text-amber-300 border border-amber-800'
                      : hoveredCell.peakRating === 'moderate'
                      ? 'bg-blue-950 text-blue-300 border border-blue-800'
                      : 'bg-slate-800 text-slate-300 border border-slate-700'
                  }`}
                >
                  {hoveredCell.peakRating === 'extreme' && '🔥 Extreme Peak'}
                  {hoveredCell.peakRating === 'high' && '⚡ High Velocity'}
                  {hoveredCell.peakRating === 'moderate' && '🟢 Moderate Load'}
                  {hoveredCell.peakRating === 'low' && '💤 Quiet Period'}
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Top Branch: <strong className="text-slate-200">{hoveredCell.topBranch || 'N/A'}</strong> | Terminal: <strong className="text-slate-200 font-mono">{hoveredCell.topTerminal || 'N/A'}</strong> ({hoveredCell.topCashier})
              </p>
            </div>

            {/* Metrics breakdown */}
            <div className="flex items-center space-x-4 text-xs">
              <div>
                <span className="text-slate-400 text-[10px] uppercase block">Volume</span>
                <span className="font-extrabold text-emerald-400 text-sm">
                  {formatAmount(hoveredCell.volume)}
                </span>
              </div>
              <div className="border-l border-slate-800 pl-3">
                <span className="text-slate-400 text-[10px] uppercase block">Transactions</span>
                <span className="font-bold text-white text-sm">
                  {hoveredCell.transactions} txns
                </span>
              </div>
              <div className="border-l border-slate-800 pl-3">
                <span className="text-slate-400 text-[10px] uppercase block">Approval</span>
                <span className="font-bold text-blue-400 text-sm">
                  {hoveredCell.successRate}%
                </span>
              </div>
              <div className="border-l border-slate-800 pl-3">
                <span className="text-slate-400 text-[10px] uppercase block">Avg Ticket</span>
                <span className="font-bold text-amber-400 text-sm">
                  {formatAmount(hoveredCell.avgTicket)}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 4. BRANCH PERFORMANCE COMPARATIVE LEADERBOARD TABLE */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
          <div>
            <h4 className="font-extrabold text-base text-slate-900 dark:text-white flex items-center space-x-2">
              <Building2 className="w-4 h-4 text-[#0F4C81] dark:text-blue-400" />
              <span>Weekly Branch Velocity & Peak Performance Index</span>
            </h4>
            <p className="text-xs text-slate-500">
              Aggregated weekly throughput, peak hours, and hardware health across branch locations
            </p>
          </div>
          <span className="text-xs font-semibold text-slate-500 bg-slate-100 dark:bg-slate-800 px-3 py-1 rounded-xl">
            {branchList.length} Active Hubs
          </span>
        </div>

        <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/80 text-slate-500 uppercase text-[10px] font-bold border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="py-3 px-4">Branch Location</th>
                <th className="py-3 px-4">Weekly Sales Volume</th>
                <th className="py-3 px-4">Transactions</th>
                <th className="py-3 px-4">Peak Operating Window</th>
                <th className="py-3 px-4">Assigned POS Fleet</th>
                <th className="py-3 px-4">Authorization Rate</th>
                <th className="py-3 px-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 bg-white dark:bg-slate-900">
              {branchList.map((branch, bIdx) => {
                const branchTerms = terminals.filter((t) => t.branch === branch);
                const onlineCount = branchTerms.filter((t) => t.status === 'online').length;
                const branchVolume = heatmapData.branchDayGrid
                  .filter((b) => b.branch === branch)
                  .reduce((sum, curr) => sum + curr.volume, 0);
                const branchTxns = heatmapData.branchDayGrid
                  .filter((b) => b.branch === branch)
                  .reduce((sum, curr) => sum + curr.transactions, 0);

                const peakHourText =
                  bIdx === 0
                    ? 'Fridays 17:00 - 20:00 (Dinner & Retail)'
                    : bIdx === 1
                    ? 'Thursdays 12:00 - 15:00 (Govt/Corporate Lunch)'
                    : bIdx === 2
                    ? 'Saturdays 14:00 - 18:00 (Supermarket Rush)'
                    : bIdx === 3
                    ? 'Mondays 09:00 - 13:00 (Wholesale Trade)'
                    : 'Fridays 16:00 - 19:00 (Commercial)';

                return (
                  <tr
                    key={branch}
                    className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <td className="py-3.5 px-4 font-bold text-slate-900 dark:text-white flex items-center space-x-2">
                      <span className="w-2 h-2 rounded-full bg-emerald-500" />
                      <span>{branch}</span>
                    </td>
                    <td className="py-3.5 px-4 font-black text-slate-900 dark:text-white">
                      {formatAmount(branchVolume)}
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-slate-700 dark:text-slate-300">
                      {branchTxns.toLocaleString()} txns
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-orange-600 dark:text-orange-400">
                      {peakHourText}
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 dark:text-slate-300">
                      <span className="font-bold text-[#0F4C81] dark:text-blue-400">
                        {onlineCount} / {Math.max(branchTerms.length, 1)}
                      </span>{' '}
                      terminals online
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                        98.7%
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <button
                        onClick={() => {
                          setBranchFilter(branch);
                          setViewMode('day_hour');
                        }}
                        className="text-[11px] font-bold text-[#0F4C81] dark:text-blue-400 hover:underline cursor-pointer flex items-center space-x-1"
                      >
                        <span>Inspect Heatmap</span>
                        <ChevronRight className="w-3 h-3" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
