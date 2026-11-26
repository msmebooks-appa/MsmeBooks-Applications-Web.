import React, { useEffect, useMemo, useState } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  Captions,
  Sparkles,
  CheckCircle2,
  MousePointer2,
  FileSpreadsheet,
  ShieldCheck,
  ArrowRight,
  Zap,
  BarChart3,
  ShoppingCart,
  Receipt,
  Package,
  Users,
} from 'lucide-react';
import { BusinessModule } from '../types';

interface ModuleVideoTourPlayerProps {
  module: BusinessModule;
}

type DomainScenario = 'ai-reporting' | 'procurement' | 'tax-compliance' | 'inventory-pos' | 'hr-payroll' | 'general';

interface TourScene {
  id: number;
  startSec: number;
  endSec: number;
  chapterLabel: string;
  caption: string;
  screenTitle: string;
  cursorX: number; // percentage 0-100
  cursorY: number; // percentage 0-100
  clickPulse: boolean;
  statusBadge: string;
}

const DURATION_SEC = 15;

function detectScenario(mod: BusinessModule): DomainScenario {
  const id = mod.id.toLowerCase();
  const name = mod.name.toLowerCase();
  const cat = mod.categoryId.toLowerCase();

  if (
    id.includes('ai-report') ||
    id.includes('ai-copilot') ||
    id.includes('spreadsheet-bi') ||
    id.includes('report-studio') ||
    name.includes('ai report') ||
    name.includes('analytics') ||
    name.includes('bi')
  ) {
    return 'ai-reporting';
  }
  if (
    cat === 'purchasing' ||
    id.includes('procurement') ||
    id.includes('purchase') ||
    id.includes('supplier') ||
    name.includes('procurement')
  ) {
    return 'procurement';
  }
  if (cat === 'tax_compliance' || id.includes('tax')) {
    return 'tax-compliance';
  }
  if (cat === 'pos' || cat === 'inventory' || id.includes('warehouse') || id.includes('pos')) {
    return 'inventory-pos';
  }
  if (cat === 'operations' || cat === 'hrm_talent' || id.includes('payroll') || id.includes('employee')) {
    return 'hr-payroll';
  }
  return 'general';
}

function buildStoryboard(mod: BusinessModule, scenario: DomainScenario): {
  tagLabel: string;
  scenes: TourScene[];
  promptOrCommand: string;
  kpis: Array<{ label: string; value: string; delta: string }>;
  workflowSteps: Array<{ title: string; detail: string; badge: string }>;
} {
  const feat0 = mod.keyFeatures[0] || mod.shortDescription;
  const feat1 = mod.keyFeatures[1] || 'Automated approval & role validation';
  const feat2 = mod.keyFeatures[2] || 'Real-time General Ledger posting & audit log';

  switch (scenario) {
    case 'ai-reporting':
      return {
        tagLabel: 'AI Reporting & BI Engine',
        promptOrCommand: 'Ask AI: "Compare Q3 branch gross margin vs operating expenses and flag anomalies"',
        kpis: [
          { label: 'Gross Margin', value: '38.4%', delta: '+4.2% QoQ' },
          { label: 'Anomalies Flagged', value: '2 Branches', delta: 'Auto-traced' },
          { label: 'Forecast Confidence', value: '96.8%', delta: 'Live GL Feed' },
        ],
        workflowSteps: [
          { title: 'Natural-Language Query Parsed', detail: 'Mapped 4 branches & 18 cost centers automatically', badge: '0.4s' },
          { title: 'Variance & Cashflow Forecast', detail: feat0, badge: 'AI Model' },
          { title: 'Board Pack PDF & Excel Export', detail: feat1, badge: 'Verified' },
        ],
        scenes: [
          {
            id: 0,
            startSec: 0,
            endSec: 4,
            chapterLabel: '1. Query Data',
            caption: `Open ${mod.name} and enter a plain-English financial question across all branches.`,
            screenTitle: 'Workspace · Live GL Data Connected',
            cursorX: 38,
            cursorY: 28,
            clickPulse: true,
            statusBadge: 'Connecting 4 Branches…',
          },
          {
            id: 1,
            startSec: 4,
            endSec: 8.5,
            chapterLabel: '2. AI Synthesis',
            caption: 'AI correlates revenue, COGS, and expense spikes into interactive visual charts.',
            screenTitle: 'AI Engine · Building Comparative Charts',
            cursorX: 62,
            cursorY: 56,
            clickPulse: false,
            statusBadge: 'Synthesizing KPIs…',
          },
          {
            id: 2,
            startSec: 8.5,
            endSec: 12,
            chapterLabel: '3. Drill Down',
            caption: 'Click any outlier bar to inspect underlying vouchers and branch ledger entries.',
            screenTitle: 'Anomaly Drill-Down · Margin Variance',
            cursorX: 74,
            cursorY: 66,
            clickPulse: true,
            statusBadge: 'Audit Trail Verified ✓',
          },
          {
            id: 3,
            startSec: 12,
            endSec: 15,
            chapterLabel: '4. Schedule & Export',
            caption: 'Export an executive PDF deck or schedule automated Monday morning digests.',
            screenTitle: 'Export Complete · Scheduled Weekly',
            cursorX: 84,
            cursorY: 22,
            clickPulse: true,
            statusBadge: 'Report Ready ✓',
          },
        ],
      };

    case 'procurement':
      return {
        tagLabel: 'Procurement & 3-Way Match',
        promptOrCommand: 'Requisition #PR-4092 · 140 Units Restock · Budget Cap Guardrail Active',
        kpis: [
          { label: 'Budget Utilization', value: '64.0%', delta: 'Within Limit' },
          { label: 'Vendor Lead Time', value: '2.4 Days', delta: 'Top Rated' },
          { label: '3-Way Match', value: '100% Exact', delta: 'PO = GRN = Inv' },
        ],
        workflowSteps: [
          { title: 'Requisition & Budget Gate', detail: feat0, badge: 'Auto-Checked' },
          { title: 'RFQ Comparison & PO Dispatch', detail: feat1, badge: 'Approved' },
          { title: 'Goods Receipt & AP Posting', detail: feat2, badge: 'Matched' },
        ],
        scenes: [
          {
            id: 0,
            startSec: 0,
            endSec: 4,
            chapterLabel: '1. Requisition',
            caption: `Create a purchase request in ${mod.name} with live department budget validation.`,
            screenTitle: 'Intake · Requisition #PR-4092',
            cursorX: 28,
            cursorY: 32,
            clickPulse: true,
            statusBadge: 'Budget Cap Checked ✓',
          },
          {
            id: 1,
            startSec: 4,
            endSec: 8.5,
            chapterLabel: '2. Vendor Quotes',
            caption: 'Compare supplier unit pricing side-by-side and convert the winning bid to a PO.',
            screenTitle: 'RFQ Matrix · Best Vendor Selected',
            cursorX: 55,
            cursorY: 54,
            clickPulse: true,
            statusBadge: 'PO #PO-8814 Issued',
          },
          {
            id: 2,
            startSec: 8.5,
            endSec: 12,
            chapterLabel: '3. 3-Way Match',
            caption: 'Verify Goods Received Note quantities automatically against supplier invoice lines.',
            screenTitle: 'Verification · PO / GRN / Invoice Match',
            cursorX: 68,
            cursorY: 68,
            clickPulse: false,
            statusBadge: 'Zero Discrepancy ✓',
          },
          {
            id: 3,
            startSec: 12,
            endSec: 15,
            chapterLabel: '4. Payables Sync',
            caption: 'Release approved bill directly into Accounts Payable and update warehouse stock.',
            screenTitle: 'Synced · Stock & AP Updated',
            cursorX: 84,
            cursorY: 24,
            clickPulse: true,
            statusBadge: 'Posted to Ledger ✓',
          },
        ],
      };

    case 'tax-compliance':
      return {
        tagLabel: 'E-Invoicing & Tax Clearance',
        promptOrCommand: 'Batch Clearance Queue · Cryptographic QR Stamp + Authority Portal API',
        kpis: [
          { label: 'Clearance Latency', value: '0.6 sec', delta: 'Direct API' },
          { label: 'Schema Validation', value: '100% Pass', delta: 'UBL / JSON' },
          { label: 'Audit Archive', value: '7 Years', delta: 'Encrypted' },
        ],
        workflowSteps: [
          { title: 'Invoice Payload Validation', detail: feat0, badge: 'Schema OK' },
          { title: 'Authority API Signing', detail: feat1, badge: 'QR Sealed' },
          { title: 'VAT / WHT Return Filing', detail: feat2, badge: 'Filed' },
        ],
        scenes: [
          {
            id: 0,
            startSec: 0,
            endSec: 4,
            chapterLabel: '1. Pre-Check',
            caption: `Run instant tax ID and line-item rate validation inside ${mod.name}.`,
            screenTitle: 'Pre-Clearance · Invoice Schema Check',
            cursorX: 30,
            cursorY: 32,
            clickPulse: true,
            statusBadge: 'TIN & VAT Validated',
          },
          {
            id: 1,
            startSec: 4,
            endSec: 8.5,
            chapterLabel: '2. Sign & Seal',
            caption: 'Transmit signed XML/JSON payload and receive cryptographic QR clearance code.',
            screenTitle: 'Clearance API · 200 OK Signature Received',
            cursorX: 56,
            cursorY: 56,
            clickPulse: true,
            statusBadge: 'QR Stamp Applied',
          },
          {
            id: 2,
            startSec: 8.5,
            endSec: 12,
            chapterLabel: '3. Tax Ledger',
            caption: 'Auto-classify output VAT and withholding credits into your monthly schedule.',
            screenTitle: 'Ledger Sync · Return Schedule Updated',
            cursorX: 70,
            cursorY: 66,
            clickPulse: false,
            statusBadge: 'Return Reconciled ✓',
          },
          {
            id: 3,
            startSec: 12,
            endSec: 15,
            chapterLabel: '4. Archive',
            caption: 'Deliver customer-ready stamped PDF invoice and lock immutable audit trail.',
            screenTitle: 'Completed · Immutable Archive Ready',
            cursorX: 85,
            cursorY: 22,
            clickPulse: true,
            statusBadge: 'Compliance Ready ✓',
          },
        ],
      };

    case 'inventory-pos':
      return {
        tagLabel: 'Omnichannel Stock & POS Flow',
        promptOrCommand: 'Register #POS-03 · Offline-Resilient Checkout + Multi-Warehouse Sync',
        kpis: [
          { label: 'Scan-to-Pay', value: '1.8 sec', delta: 'Offline Ready' },
          { label: 'Stock Accuracy', value: '99.7%', delta: '4 Depots' },
          { label: 'Reorder Alerts', value: 'Auto-PO', delta: 'Threshold Met' },
        ],
        workflowSteps: [
          { title: 'Barcode / Batch Lookup', detail: feat0, badge: 'Instant' },
          { title: 'Multi-Tender Split & Receipt', detail: feat1, badge: 'Captured' },
          { title: 'Depot Stock & COGS Posting', detail: feat2, badge: 'Synced' },
        ],
        scenes: [
          {
            id: 0,
            startSec: 0,
            endSec: 4,
            chapterLabel: '1. Item Scan',
            caption: `Scan SKUs or lookup batches inside ${mod.name} with live shelf pricing.`,
            screenTitle: 'Terminal · Fast Barcode & Batch Lookup',
            cursorX: 30,
            cursorY: 34,
            clickPulse: true,
            statusBadge: 'Stock Available ✓',
          },
          {
            id: 1,
            startSec: 4,
            endSec: 8.5,
            chapterLabel: '2. Settlement',
            caption: 'Process split Card, Transfer, or Mobile Money payments even offline.',
            screenTitle: 'Checkout · Split Payment Authorized',
            cursorX: 54,
            cursorY: 56,
            clickPulse: true,
            statusBadge: 'Payment Confirmed',
          },
          {
            id: 2,
            startSec: 8.5,
            endSec: 12,
            chapterLabel: '3. Depot Sync',
            caption: 'Deduct branch inventory, compute FIFO COGS, and check reorder thresholds.',
            screenTitle: 'Warehouse Engine · FIFO Costing Updated',
            cursorX: 72,
            cursorY: 66,
            clickPulse: false,
            statusBadge: '4 Warehouses Synced',
          },
          {
            id: 3,
            startSec: 12,
            endSec: 15,
            chapterLabel: '4. EOD Close',
            caption: 'Generate cashier shift reconciliation and branch Z-report in one click.',
            screenTitle: 'Shift Closed · GL Posted',
            cursorX: 84,
            cursorY: 22,
            clickPulse: true,
            statusBadge: 'Reconciled ✓',
          },
        ],
      };

    case 'hr-payroll':
      return {
        tagLabel: 'Workforce & Payroll Automation',
        promptOrCommand: 'Pay Run #NOV-PAY · 48 Staff · Attendance + Statutory Deductions',
        kpis: [
          { label: 'Run Duration', value: '42 sec', delta: '48 Staff' },
          { label: 'Tax & Pension', value: 'Auto-Calc', delta: 'Statutory OK' },
          { label: 'Disbursement', value: '1-Click', delta: 'Bank Schedule' },
        ],
        workflowSteps: [
          { title: 'Attendance & Leave Import', detail: feat0, badge: 'Synced' },
          { title: 'PAYE / Pension / Bonus Calc', detail: feat1, badge: 'Verified' },
          { title: 'Payslips & Journal Entry', detail: feat2, badge: 'Posted' },
        ],
        scenes: [
          {
            id: 0,
            startSec: 0,
            endSec: 4,
            chapterLabel: '1. Sync Shifts',
            caption: `Import biometric attendance, overtime, and approved leave into ${mod.name}.`,
            screenTitle: 'Cycle Prep · Attendance & Overtime Loaded',
            cursorX: 30,
            cursorY: 32,
            clickPulse: true,
            statusBadge: '48 Timesheets Ready',
          },
          {
            id: 1,
            startSec: 4,
            endSec: 8.5,
            chapterLabel: '2. Statutory Calc',
            caption: 'Compute PAYE, pension, health deductions, and salary advances accurately.',
            screenTitle: 'Payroll Engine · Deductions Verified',
            cursorX: 56,
            cursorY: 56,
            clickPulse: false,
            statusBadge: '100% Compliant',
          },
          {
            id: 2,
            startSec: 8.5,
            endSec: 12,
            chapterLabel: '3. Maker-Checker',
            caption: 'Route draft pay register to Finance Lead for single-tap approval sign-off.',
            screenTitle: 'Approval Gate · Finance Director Signed',
            cursorX: 72,
            cursorY: 66,
            clickPulse: true,
            statusBadge: 'Approved ✓',
          },
          {
            id: 3,
            startSec: 12,
            endSec: 15,
            chapterLabel: '4. Payslips & GL',
            caption: 'Email encrypted PDF payslips and post net salaries to your General Ledger.',
            screenTitle: 'Completed · Payslips Dispatched',
            cursorX: 84,
            cursorY: 24,
            clickPulse: true,
            statusBadge: 'Pay Run Complete ✓',
          },
        ],
      };

    default:
      return {
        tagLabel: `${mod.category} Walkthrough`,
        promptOrCommand: `${mod.name} · Live Multi-Branch Cloud Workspace`,
        kpis: [
          { label: 'Activation', value: '~20 mins', delta: 'Zero Downtime' },
          { label: 'Data Sync', value: 'Real-Time', delta: 'Offline Safe' },
          { label: 'Audit Trail', value: 'Enabled', delta: 'Role Gated' },
        ],
        workflowSteps: [
          { title: 'Primary Workflow Setup', detail: feat0, badge: 'Configured' },
          { title: 'Automated Business Rules', detail: feat1, badge: 'Active' },
          { title: 'Unified Ledger & Reporting', detail: feat2, badge: 'Synced' },
        ],
        scenes: [
          {
            id: 0,
            startSec: 0,
            endSec: 4,
            chapterLabel: '1. Configure',
            caption: `Activate ${mod.name} and inherit branch permissions and chart of accounts.`,
            screenTitle: `Setup · ${mod.name}`,
            cursorX: 30,
            cursorY: 32,
            clickPulse: true,
            statusBadge: 'Module Active',
          },
          {
            id: 1,
            startSec: 4,
            endSec: 8.5,
            chapterLabel: '2. Execute',
            caption: feat0,
            screenTitle: 'Live Execution · Smart Automation',
            cursorX: 56,
            cursorY: 56,
            clickPulse: false,
            statusBadge: 'Processing Rules…',
          },
          {
            id: 2,
            startSec: 8.5,
            endSec: 12,
            chapterLabel: '3. Verify',
            caption: feat1,
            screenTitle: 'Validation · Role & Audit Check',
            cursorX: 72,
            cursorY: 66,
            clickPulse: true,
            statusBadge: 'Verified ✓',
          },
          {
            id: 3,
            startSec: 12,
            endSec: 15,
            chapterLabel: '4. Sync & Export',
            caption: 'Sync entries across branches and export formatted PDF or Excel summaries.',
            screenTitle: 'Synced · Ready for Management',
            cursorX: 84,
            cursorY: 22,
            clickPulse: true,
            statusBadge: 'All Synced ✓',
          },
        ],
      };
  }
}

export const ModuleVideoTourPlayer: React.FC<ModuleVideoTourPlayerProps> = ({ module }) => {
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [playbackSpeed, setPlaybackSpeed] = useState<1 | 1.5>(1);
  const [showCaptions, setShowCaptions] = useState<boolean>(true);

  const scenario = useMemo(() => detectScenario(module), [module]);
  const storyboard = useMemo(() => buildStoryboard(module, scenario), [module, scenario]);

  // Reset and auto-start walkthrough whenever the inspected module changes
  useEffect(() => {
    setCurrentTime(0);
    setIsPlaying(true);
  }, [module.id]);

  // Smooth 50ms playback ticker looping cleanly across 0 -> 15s
  useEffect(() => {
    if (!isPlaying) return;
    const interval = window.setInterval(() => {
      setCurrentTime((prev) => {
        const next = prev + 0.05 * playbackSpeed;
        if (next >= DURATION_SEC) {
          return 0;
        }
        return next;
      });
    }, 50);
    return () => window.clearInterval(interval);
  }, [isPlaying, playbackSpeed]);

  const activeScene = useMemo(() => {
    return (
      storyboard.scenes.find((s) => currentTime >= s.startSec && currentTime < s.endSec) ||
      storyboard.scenes[storyboard.scenes.length - 1]
    );
  }, [storyboard.scenes, currentTime]);

  const progressPct = Math.min(100, Math.max(0, (currentTime / DURATION_SEC) * 100));
  const formattedSec = String(Math.floor(currentTime)).padStart(2, '0');

  const ScenarioIcon =
    scenario === 'ai-reporting'
      ? BarChart3
      : scenario === 'procurement'
        ? ShoppingCart
        : scenario === 'tax-compliance'
          ? Receipt
          : scenario === 'inventory-pos'
            ? Package
            : scenario === 'hr-payroll'
              ? Users
              : Sparkles;

  return (
    <div className="space-y-4">
      {/* Top Info Header */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-blue-100 dark:bg-blue-950/70 text-blue-800 dark:text-lime-300 text-[11px] font-extrabold border border-blue-200 dark:border-blue-800">
            <ScenarioIcon className="w-3.5 h-3.5" />
            <span>{storyboard.tagLabel}</span>
          </span>
          <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
            15-second interactive screen walkthrough
          </span>
        </div>

        <div className="flex items-center gap-1.5 text-[11px] font-mono text-slate-600 dark:text-slate-300">
          <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
          <span>REC · 00:{formattedSec} / 00:15</span>
        </div>
      </div>

      {/* Simulated Screen Recording Stage */}
      <div className="relative rounded-2xl overflow-hidden bg-slate-950 border border-slate-800 shadow-2xl select-none">
        {/* Browser Chrome Bar */}
        <div className="flex items-center justify-between px-4 py-2.5 bg-slate-900 border-b border-slate-800 text-[11px]">
          <div className="flex items-center gap-2 min-w-0">
            <div className="flex items-center gap-1.5 shrink-0">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500/80" />
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400/80" />
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/80" />
            </div>
            <span className="px-2.5 py-0.5 rounded-md bg-slate-950 border border-slate-800 text-slate-400 font-mono text-[10px] truncate">
              app.msmebooks.org/workspace/{module.id}
            </span>
          </div>

          <span className="px-2 py-0.5 rounded-md bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 font-bold text-[10px] shrink-0">
            {activeScene.statusBadge}
          </span>
        </div>

        {/* Dynamic Simulated App Viewport */}
        <div className="relative p-4 sm:p-5 min-h-[290px] bg-gradient-to-br from-slate-950 via-slate-900 to-blue-950/60 text-white overflow-hidden">
          {/* Subtle grid backdrop */}
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b25_1px,transparent_1px),linear-gradient(to_bottom,#1e293b25_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none" />

          {/* Simulated Pointer Cursor */}
          <div
            className="pointer-events-none absolute z-30 transition-all duration-700 ease-out"
            style={{ left: `${activeScene.cursorX}%`, top: `${activeScene.cursorY}%` }}
          >
            {activeScene.clickPulse && (
              <span className="absolute -inset-2 rounded-full border-2 border-lime-400/80 animate-ping" />
            )}
            <MousePointer2 className="w-5 h-5 text-lime-400 fill-slate-950 drop-shadow-lg" />
          </div>

          <div className="relative z-10 space-y-3.5">
            {/* Viewport Top Action Header */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="text-[10px] font-bold uppercase tracking-wider text-lime-400">
                  {activeScene.screenTitle}
                </div>
                <div className="text-sm font-black text-white">{module.name}</div>
              </div>

              <div className="flex items-center gap-1.5">
                <span
                  className={`px-2.5 py-1 rounded-lg text-[10px] font-bold border transition-all ${
                    activeScene.id >= 2
                      ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300'
                      : 'bg-slate-800 border-slate-700 text-slate-300'
                  }`}
                >
                  {activeScene.id >= 2 ? 'Validated ✓' : 'Live Preview'}
                </span>
                <span
                  className={`px-2.5 py-1 rounded-lg text-[10px] font-black transition-all flex items-center gap-1 ${
                    activeScene.id === 3
                      ? 'bg-lime-400 text-slate-950 scale-105 shadow-lg shadow-lime-400/30'
                      : 'bg-blue-700 text-white'
                  }`}
                >
                  <FileSpreadsheet className="w-3 h-3" />
                  <span>{activeScene.id === 3 ? 'Exported ✓' : 'Export PDF'}</span>
                </span>
              </div>
            </div>

            {/* Simulated Command / Prompt / Transaction Bar */}
            <div
              className={`p-2.5 rounded-xl border text-[11px] font-mono flex items-center justify-between gap-2 transition-all ${
                activeScene.id === 0
                  ? 'bg-blue-950/80 border-lime-400/70 ring-2 ring-lime-400/20'
                  : 'bg-slate-900/90 border-slate-700/80'
              }`}
            >
              <div className="flex items-center gap-2 min-w-0">
                <Zap className="w-3.5 h-3.5 text-lime-400 shrink-0" />
                <span className="truncate text-slate-100">{storyboard.promptOrCommand}</span>
              </div>
              <span className="px-2 py-0.5 rounded bg-lime-400/15 text-lime-300 text-[10px] font-bold shrink-0">
                {activeScene.id === 0 ? 'Running…' : 'Done'}
              </span>
            </div>

            {/* Animated 3 KPI Cards */}
            <div className="grid grid-cols-3 gap-2.5">
              {storyboard.kpis.map((kpi, idx) => {
                const isHighlighted = activeScene.id === 1 && idx <= 2;
                return (
                  <div
                    key={kpi.label}
                    className={`p-2.5 rounded-xl border transition-all duration-300 ${
                      isHighlighted
                        ? 'bg-slate-800/95 border-blue-400/70 shadow-md -translate-y-0.5'
                        : 'bg-slate-900/85 border-slate-800'
                    }`}
                  >
                    <div className="text-[10px] text-slate-400 truncate">{kpi.label}</div>
                    <div className="text-sm sm:text-base font-black text-white font-mono mt-0.5 tabular-nums">
                      {kpi.value}
                    </div>
                    <div className="text-[9.5px] font-bold text-lime-400 mt-0.5">{kpi.delta}</div>
                  </div>
                );
              })}
            </div>

            {/* Visual Data & Automated Workflow Progression */}
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
              {/* Left Mini Chart / Visual Bars */}
              <div className="sm:col-span-5 p-3 rounded-xl bg-slate-900/90 border border-slate-800 flex flex-col justify-between">
                <div className="flex items-center justify-between text-[10px] text-slate-300 font-bold mb-2">
                  <span>Live Telemetry</span>
                  <span className="text-lime-400 font-mono">
                    {activeScene.id === 0 ? 'Loading' : activeScene.id === 1 ? 'Analyzing' : '100% Synced'}
                  </span>
                </div>
                <div className="flex items-end gap-1.5 h-16 pt-1">
                  {[42, 68, 54, 86, 74, 94].map((baseH, idx) => {
                    const scale = activeScene.id === 0 ? 0.35 : activeScene.id === 1 ? 0.85 : 1;
                    const h = Math.round(baseH * scale);
                    const isPeak = idx === 5 || (activeScene.id === 2 && idx === 3);
                    return (
                      <div key={idx} className="flex-1 flex flex-col items-center gap-1 h-full justify-end">
                        <div
                          className={`w-full rounded-t-md transition-all duration-500 ${
                            isPeak ? 'bg-lime-400' : 'bg-blue-500/80'
                          }`}
                          style={{ height: `${h}%` }}
                        />
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Right Step-by-Step Pipeline */}
              <div className="sm:col-span-7 space-y-1.5">
                {storyboard.workflowSteps.map((step, idx) => {
                  const isCompleted = activeScene.id > idx || activeScene.id === 3;
                  const isActiveStep = activeScene.id === idx;
                  return (
                    <div
                      key={step.title}
                      className={`px-3 py-2 rounded-xl border flex items-center justify-between gap-2 transition-all duration-300 ${
                        isActiveStep
                          ? 'bg-blue-900/50 border-lime-400/70'
                          : isCompleted
                            ? 'bg-emerald-950/35 border-emerald-700/50'
                            : 'bg-slate-900/60 border-slate-800 opacity-65'
                      }`}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        {isCompleted ? (
                          <CheckCircle2 className="w-3.5 h-3.5 text-lime-400 shrink-0" />
                        ) : (
                          <ArrowRight className={`w-3.5 h-3.5 shrink-0 ${isActiveStep ? 'text-lime-300 animate-pulse' : 'text-slate-500'}`} />
                        )}
                        <div className="min-w-0">
                          <div className="text-[11px] font-bold text-white truncate">{step.title}</div>
                          <div className="text-[10px] text-slate-300 truncate">{step.detail}</div>
                        </div>
                      </div>
                      <span className="px-1.5 py-0.5 rounded bg-slate-950/80 border border-slate-700 text-[9.5px] font-mono text-lime-300 shrink-0">
                        {step.badge}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Narration / Captions Overlay */}
          {showCaptions && (
            <div className="relative z-20 mt-3.5 px-3.5 py-2 rounded-xl bg-slate-950/90 border border-slate-700/80 text-xs text-slate-100 flex items-center gap-2">
              <ShieldCheck className="w-3.5 h-3.5 text-lime-400 shrink-0" />
              <span className="leading-snug">{activeScene.caption}</span>
            </div>
          )}
        </div>

        {/* Scrubber & Video Controls Bar */}
        <div className="bg-slate-900 px-4 py-3 border-t border-slate-800 space-y-2.5">
          {/* Interactive Progress & Chapter Scrubber */}
          <div className="space-y-1.5">
            <div className="relative h-2 rounded-full bg-slate-800 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-blue-500 to-lime-400 transition-all duration-75"
                style={{ width: `${progressPct}%` }}
              />
            </div>

            <div className="grid grid-cols-4 gap-1.5">
              {storyboard.scenes.map((scene) => {
                const isSceneActive = activeScene.id === scene.id;
                return (
                  <button
                    key={scene.id}
                    type="button"
                    onClick={() => setCurrentTime(scene.startSec + 0.05)}
                    className={`px-2 py-1 rounded-lg text-[10px] font-bold text-left truncate transition-colors cursor-pointer border ${
                      isSceneActive
                        ? 'bg-blue-700/80 text-white border-blue-500'
                        : 'bg-slate-950/60 text-slate-400 border-slate-800 hover:text-white hover:border-slate-700'
                    }`}
                  >
                    {scene.chapterLabel}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Transport Buttons */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIsPlaying((p) => !p)}
                aria-label={isPlaying ? 'Pause video walkthrough' : 'Play video walkthrough'}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-lime-400 hover:bg-lime-300 text-slate-950 text-xs font-black transition-colors cursor-pointer"
              >
                {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>{isPlaying ? 'Pause' : 'Play'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setCurrentTime(0);
                  setIsPlaying(true);
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Replay</span>
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setPlaybackSpeed((s) => (s === 1 ? 1.5 : 1))}
                className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-mono font-bold transition-colors cursor-pointer"
              >
                {playbackSpeed}x Speed
              </button>

              <button
                type="button"
                onClick={() => setShowCaptions((c) => !c)}
                className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                  showCaptions
                    ? 'bg-blue-700 text-white'
                    : 'bg-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                <Captions className="w-3.5 h-3.5" />
                <span>Captions</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
