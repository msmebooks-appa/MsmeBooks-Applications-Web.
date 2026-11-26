import React, { useEffect, useMemo, useState } from 'react';
import { useMsmeBooks } from '../context/MsmeBooksContext';
import { BusinessModule, CurrencyConfig } from '../types';
import { ModuleIcon, isCustomLogoIcon } from './ModuleIcon';
import { getModuleTechnicalRequirements } from '../utils/moduleTechnicalSpecs';
import { getDirectDependencies } from '../utils/moduleDependencies';
import { convertFromNGN, formatCurrency } from '../utils/pricingEngine';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Clock,
  Database,
  Eye,
  FileCode2,
  FileSpreadsheet,
  FlaskConical,
  Layers,
  Lock,
  Play,
  Pause,
  Plus,
  Search,
  ShieldCheck,
  Sparkles,
  Terminal,
  X,
} from 'lucide-react';

interface SandboxRecord {
  id: string;
  reference: string;
  title: string;
  counterparty: string;
  branch: string;
  amountNGN: number;
  status: 'Verified' | 'Completed' | 'Pending Review';
  timestamp: string;
  auditHash: string;
  breakdown: Array<{ label: string; value: string }>;
}

interface SandboxBlueprint {
  workspaceTitle: string;
  environmentTag: string;
  kpis: Array<{ label: string; value: string; note: string }>;
  records: SandboxRecord[];
  exportHeaders: string[];
}

function buildModuleSandboxBlueprint(
  mod: BusinessModule,
  currency: CurrencyConfig
): SandboxBlueprint {
  const cat = mod.categoryId.toLowerCase();
  const fmt = (ngn: number) => formatCurrency(convertFromNGN(ngn, currency), currency);

  if (cat === 'payment_gateways') {
    return {
      workspaceTitle: `${mod.name} · Settlement & Webhook Console`,
      environmentTag: `${mod.region || 'Global'} Payment Rail Sandbox`,
      kpis: [
        { label: 'Simulated 24h Volume', value: fmt(4850000), note: '142 verified intents' },
        { label: 'Webhook SLA', value: '99.94%', note: 'Avg handshake 280ms' },
        { label: 'Auto-Reconciled', value: '100%', note: 'Zero unmatched invoices' },
      ],
      exportHeaders: ['Intent ID', 'Customer / Channel', 'Branch', 'Amount', 'Status'],
      records: [
        {
          id: 'rec-1',
          reference: 'PI-88412-NG',
          title: 'Invoice #INV-4092 · Instant Settlement',
          counterparty: 'Kano Wholesale Hub (Card 3DS2)',
          branch: 'Lagos HQ',
          amountNGN: 840000,
          status: 'Verified',
          timestamp: 'Today · 09:42 AM',
          auditHash: 'whsec_9a41f0c82e',
          breakdown: [
            { label: 'Gateway Channel', value: `${mod.name} Hosted Checkout` },
            { label: 'Idempotency Key', value: 'idem_sandbox_4092a' },
            { label: 'Ledger Posting', value: 'Auto-cleared AR-1200' },
          ],
        },
        {
          id: 'rec-2',
          reference: 'PI-88409-AF',
          title: 'POS Split Payout · Branch Counter #3',
          counterparty: 'Apex Retail Mart (Bank Transfer)',
          branch: 'Abuja Branch',
          amountNGN: 315000,
          status: 'Completed',
          timestamp: 'Today · 08:15 AM',
          auditHash: 'whsec_77c2b10e4d',
          breakdown: [
            { label: 'Gateway Channel', value: 'Virtual Account / Transfer' },
            { label: 'Settlement Cycle', value: 'T+0 Instant' },
            { label: 'Ledger Posting', value: 'Cashbook & Bank Synced' },
          ],
        },
        {
          id: 'rec-3',
          reference: 'PI-88394-GL',
          title: 'Recurring Subscription Renewal',
          counterparty: 'Savannah Logistics Ltd',
          branch: 'Port Harcourt',
          amountNGN: 1290000,
          status: 'Pending Review',
          timestamp: 'Yesterday · 05:18 PM',
          auditHash: 'whsec_11d8a93f2b',
          breakdown: [
            { label: 'Gateway Channel', value: 'Tokenized Card Mandate' },
            { label: '3DS Challenge', value: 'Awaiting issuer callback' },
            { label: 'Risk Score', value: 'Low (4 / 100)' },
          ],
        },
        {
          id: 'rec-4',
          reference: 'PI-88371-AF',
          title: 'E-Commerce Checkout Batch #19',
          counterparty: 'GreenLeaf Pharmacy Orders',
          branch: 'Lagos HQ',
          amountNGN: 625000,
          status: 'Verified',
          timestamp: 'Yesterday · 02:06 PM',
          auditHash: 'whsec_5f83e21c09',
          breakdown: [
            { label: 'Gateway Channel', value: 'Mobile Wallet / QR' },
            { label: 'Tax & Fee Split', value: 'Recorded to Expense 5104' },
            { label: 'Ledger Posting', value: 'Verified & Locked' },
          ],
        },
      ],
    };
  }

  if (cat === 'accounting' || cat === 'tax_compliance') {
    return {
      workspaceTitle: `${mod.name} · General Ledger & Statutory Workspace`,
      environmentTag: cat === 'tax_compliance' ? 'Statutory E-Invoicing Sandbox' : 'IFRS Double-Entry Sandbox',
      kpis: [
        { label: 'Posted Period Volume', value: fmt(14620000), note: 'Balanced Debit = Credit' },
        { label: 'Compliance Readiness', value: '100%', note: 'Audit trail immutable' },
        { label: 'Open Exceptions', value: '0 Items', note: 'Auto-reconciled' },
      ],
      exportHeaders: ['Voucher Ref', 'Description', 'Entity / Branch', 'Net Value', 'Status'],
      records: [
        {
          id: 'rec-1',
          reference: 'JRN-20418',
          title: 'Monthly Revenue & Output VAT Posting',
          counterparty: 'Retail & Wholesale Control Account',
          branch: 'Consolidated HQ',
          amountNGN: 4250000,
          status: 'Verified',
          timestamp: 'Today · 10:12 AM',
          auditHash: 'gl_hash_98f21a4b',
          breakdown: [
            { label: 'Debit Entry', value: '1010 Cash & Bank Clearing' },
            { label: 'Credit Entry', value: '4000 Sales + 2200 VAT Output' },
            { label: 'Approval Rule', value: 'Finance Controller Signed' },
          ],
        },
        {
          id: 'rec-2',
          reference: 'TAX-9034',
          title: 'Input Tax Credit & WHT Schedule',
          counterparty: 'Approved Vendor Batches (12 bills)',
          branch: 'Lagos HQ',
          amountNGN: 1180000,
          status: 'Completed',
          timestamp: 'Today · 09:05 AM',
          auditHash: 'gl_hash_44c7e901',
          breakdown: [
            { label: 'Statutory Authority', value: 'FIRS / Regional Tax Portal' },
            { label: 'E-Invoice Schema', value: 'Signed XML / JSON Ready' },
            { label: 'Filing Window', value: 'Current Open Period' },
          ],
        },
        {
          id: 'rec-3',
          reference: 'JRN-20402',
          title: 'Inter-Branch Cost Allocation Adjustment',
          counterparty: 'Abuja Warehouse -> Kano Depot',
          branch: 'Abuja Branch',
          amountNGN: 760000,
          status: 'Pending Review',
          timestamp: 'Yesterday · 04:40 PM',
          auditHash: 'gl_hash_2b80c17e',
          breakdown: [
            { label: 'Cost Center Split', value: '60% Abuja / 40% Kano' },
            { label: 'Maker-Checker', value: 'Prepared by Accountant' },
            { label: 'Audit Lock', value: 'Awaiting CFO Sign-off' },
          ],
        },
        {
          id: 'rec-4',
          reference: 'DEP-1109',
          title: 'Automated Fixed Asset Depreciation Run',
          counterparty: 'POS Terminals & Delivery Fleet',
          branch: 'Consolidated HQ',
          amountNGN: 540000,
          status: 'Verified',
          timestamp: 'Yesterday · 11:30 AM',
          auditHash: 'gl_hash_6d39f02a',
          breakdown: [
            { label: 'Method', value: 'Straight-Line (20% p.a.)' },
            { label: 'Asset Register', value: '34 Active Assets Tracked' },
            { label: 'IFRS Compliance', value: 'IAS 16 Verified' },
          ],
        },
      ],
    };
  }

  if (cat === 'pos' || cat === 'inventory' || cat === 'purchasing' || cat === 'ecommerce') {
    return {
      workspaceTitle: `${mod.name} · Live Operations & Stock Console`,
      environmentTag: 'Multi-Branch Commerce Sandbox',
      kpis: [
        { label: 'Simulated Order Value', value: fmt(3920000), note: '86 fulfilled tickets' },
        { label: 'Stock Sync Latency', value: '1.2s', note: 'Across 3 warehouses' },
        { label: 'Offline Resilience', value: 'Active', note: 'IndexedDB queue ready' },
      ],
      exportHeaders: ['Document #', 'Workflow Item', 'Location', 'Order Total', 'Status'],
      records: [
        {
          id: 'rec-1',
          reference: 'ORD-55912',
          title: 'Multi-Lane Checkout & Receipt Sync',
          counterparty: 'Walk-in Retail Batch #14',
          branch: 'Main Supermarket',
          amountNGN: 685000,
          status: 'Completed',
          timestamp: 'Today · 10:28 AM',
          auditHash: 'pos_log_71a93e4c',
          breakdown: [
            { label: 'Line Items', value: '24 SKUs · Barcode Verified' },
            { label: 'Inventory Impact', value: 'Real-time COGS deducted' },
            { label: 'Payment Split', value: '65% Card / 35% Transfer' },
          ],
        },
        {
          id: 'rec-2',
          reference: 'TRF-3108',
          title: 'Inter-Warehouse Stock Replenishment',
          counterparty: 'Central Depot -> Ikeja Store',
          branch: 'Ikeja Store',
          amountNGN: 1490000,
          status: 'Verified',
          timestamp: 'Today · 08:50 AM',
          auditHash: 'inv_log_39b55d12',
          breakdown: [
            { label: 'Units Transferred', value: '420 Cartons (Batch #B-91)' },
            { label: 'Expiry Guard', value: 'FEFO FIFO Applied' },
            { label: 'GRN Status', value: 'Signed at Destination' },
          ],
        },
        {
          id: 'rec-3',
          reference: 'PO-7741',
          title: 'Auto-Reorder Supplier Purchase Order',
          counterparty: 'West Coast Distributors Ltd',
          branch: 'Central Depot',
          amountNGN: 1745000,
          status: 'Pending Review',
          timestamp: 'Yesterday · 06:10 PM',
          auditHash: 'po_log_84f10c3e',
          breakdown: [
            { label: 'Trigger Rule', value: 'Safety Stock < 15% threshold' },
            { label: 'Expected Delivery', value: 'Within 48 hours' },
            { label: '3-Way Match', value: 'PO Issued · Awaiting GRN' },
          ],
        },
      ],
    };
  }

  return {
    workspaceTitle: `${mod.name} · Interactive Module Workspace`,
    environmentTag: `${mod.category} Read-Only Sandbox`,
    kpis: [
      { label: 'Simulated Activity', value: fmt(2640000), note: '38 sample records' },
      { label: 'Automation Coverage', value: '94%', note: 'Rule-driven approvals' },
      { label: 'Audit Verification', value: '100%', note: 'Role-enforced' },
    ],
    exportHeaders: ['Record ID', 'Activity', 'Department', 'Impact / Value', 'Status'],
    records: [
      {
        id: 'rec-1',
        reference: 'WRK-1042',
        title: mod.keyFeatures[0] || `${mod.name} Primary Workflow`,
        counterparty: 'Operations & Finance Team',
        branch: 'Headquarters',
        amountNGN: 980000,
        status: 'Verified',
        timestamp: 'Today · 09:55 AM',
        auditHash: 'sbx_hash_2198fe0a',
        breakdown: [
          { label: 'Active Feature', value: mod.keyFeatures[0] || mod.shortDescription },
          { label: 'GL Integration', value: 'Synced with Core Ledger' },
          { label: 'Access Mode', value: 'Read-Only Preview' },
        ],
      },
      {
        id: 'rec-2',
        reference: 'WRK-1039',
        title: mod.keyFeatures[1] || 'Automated Approval & Escalation',
        counterparty: 'Branch Operations Lead',
        branch: 'Regional Branch #2',
        amountNGN: 640000,
        status: 'Completed',
        timestamp: 'Today · 08:20 AM',
        auditHash: 'sbx_hash_640a91cd',
        breakdown: [
          { label: 'Active Feature', value: mod.keyFeatures[1] || 'Policy Check Passed' },
          { label: 'Audit Trail', value: 'Immutable Timestamped' },
          { label: 'Export Ready', value: 'PDF, CSV, Excel' },
        ],
      },
      {
        id: 'rec-3',
        reference: 'WRK-1031',
        title: mod.keyFeatures[2] || 'Scheduled Reconciliation & Alert',
        counterparty: 'Controller Review Queue',
        branch: 'Headquarters',
        amountNGN: 1020000,
        status: 'Pending Review',
        timestamp: 'Yesterday · 03:45 PM',
        auditHash: 'sbx_hash_88c3b471',
        breakdown: [
          { label: 'Active Feature', value: mod.keyFeatures[2] || 'Pending Controller Approval' },
          { label: 'Notification', value: 'Real-time alert queued' },
          { label: 'Access Mode', value: 'Read-Only Preview' },
        ],
      },
    ],
  };
}

const WALKTHROUGH_STEPS = [
  {
    id: 0,
    title: 'Workspace Overview',
    subtitle: 'KPIs & environment topology',
  },
  {
    id: 1,
    title: 'Sample Record Explorer',
    subtitle: 'Filter & inspect live mock rows',
  },
  {
    id: 2,
    title: 'Workflow Walkthrough',
    subtitle: 'Step through core capabilities',
  },
  {
    id: 3,
    title: 'Exports & Permissions',
    subtitle: 'Roles, compliance & payload preview',
  },
];

export const ModuleDemoSandbox: React.FC = () => {
  const {
    modules,
    sandboxModule,
    closeModuleSandbox,
    selectedModuleIds,
    toggleModule,
    selectedCurrency,
  } = useMsmeBooks();

  const [activeStep, setActiveStep] = useState<number>(0);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [selectedRecordId, setSelectedRecordId] = useState<string>('rec-1');
  const [activeFeatureIdx, setActiveFeatureIdx] = useState<number>(0);
  const [exportTab, setExportTab] = useState<'json' | 'csv'>('json');
  const [readOnlyNotice, setReadOnlyNotice] = useState<string | null>(null);
  const [isAutoPlaying, setIsAutoPlaying] = useState<boolean>(false);

  useEffect(() => {
    if (!sandboxModule) return;
    setActiveStep(0);
    setSearchQuery('');
    setStatusFilter('All');
    setSelectedRecordId('rec-1');
    setActiveFeatureIdx(0);
    setReadOnlyNotice(null);
    setIsAutoPlaying(false);
  }, [sandboxModule?.id]);

  useEffect(() => {
    if (!isAutoPlaying || !sandboxModule) return;
    const timer = window.setInterval(() => {
      setActiveStep((prev) => {
        if (prev >= WALKTHROUGH_STEPS.length - 1) {
          setIsAutoPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 3200);
    return () => window.clearInterval(timer);
  }, [isAutoPlaying, sandboxModule]);

  const blueprint = useMemo(() => {
    if (!sandboxModule) return null;
    return buildModuleSandboxBlueprint(sandboxModule, selectedCurrency);
  }, [sandboxModule, selectedCurrency]);

  const techReq = useMemo(() => {
    if (!sandboxModule) return null;
    return getModuleTechnicalRequirements(sandboxModule);
  }, [sandboxModule]);

  const directDependencies = useMemo(() => {
    if (!sandboxModule) return [];
    const depIds = getDirectDependencies(sandboxModule, modules);
    return modules.filter((m) => depIds.includes(m.id));
  }, [sandboxModule, modules]);

  if (!sandboxModule || !blueprint || !techReq) return null;

  const isSelectedInBundle = selectedModuleIds.includes(sandboxModule.id);
  const hasGatewayLogo = isCustomLogoIcon(sandboxModule.iconName);

  const filteredRecords = blueprint.records.filter((rec) => {
    const matchesStatus = statusFilter === 'All' || rec.status === statusFilter;
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      rec.reference.toLowerCase().includes(q) ||
      rec.title.toLowerCase().includes(q) ||
      rec.counterparty.toLowerCase().includes(q) ||
      rec.branch.toLowerCase().includes(q);
    return matchesStatus && matchesSearch;
  });

  const inspectedRecord =
    filteredRecords.find((r) => r.id === selectedRecordId) ||
    filteredRecords[0] ||
    blueprint.records[0];

  const triggerReadOnlyGuard = (actionLabel: string) => {
    setReadOnlyNotice(
      `Read-Only Walkthrough: "${actionLabel}" is disabled in Demo Sandbox mode. Add ${sandboxModule.name} to your bundle to unlock live editing.`
    );
  };

  const sampleJsonPreview = JSON.stringify(
    {
      sandboxMode: 'READ_ONLY',
      moduleId: sandboxModule.id,
      moduleName: sandboxModule.name,
      currency: selectedCurrency.code,
      sampleRecord: {
        reference: inspectedRecord.reference,
        title: inspectedRecord.title,
        branch: inspectedRecord.branch,
        status: inspectedRecord.status,
        auditHash: inspectedRecord.auditHash,
      },
    },
    null,
    2
  );

  const sampleCsvPreview = [
    blueprint.exportHeaders.join(','),
    ...blueprint.records.map(
      (r) =>
        `"${r.reference}","${r.title}","${r.branch}","${formatCurrency(
          convertFromNGN(r.amountNGN, selectedCurrency),
          selectedCurrency
        )}","${r.status}"`
    ),
  ].join('\n');

  return (
    <div
      className="fixed inset-0 z-[70] bg-slate-950/90 backdrop-blur-sm flex items-center justify-center p-2 sm:p-5 animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-label={`${sandboxModule.name} Interactive Demo Sandbox`}
    >
      <div className="w-full max-w-6xl h-[92vh] rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 shadow-2xl flex flex-col overflow-hidden">
        {/* Top Sandbox Browser-Style Chrome Bar */}
        <div className="px-4 sm:px-6 py-3 bg-slate-900 text-white border-b border-slate-800 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => closeModuleSandbox(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold transition-colors cursor-pointer shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Module</span>
            </button>

            <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-[11px] font-mono text-slate-300 truncate max-w-md">
              <Lock className="w-3 h-3 text-lime-400 shrink-0" />
              <span className="truncate">
                sandbox.msmebooks.org/walkthrough/{sandboxModule.id}
              </span>
            </div>

            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-amber-500/20 border border-amber-400/50 text-amber-200 text-[10.5px] font-black uppercase tracking-wider shrink-0">
              <Eye className="w-3 h-3" />
              <span>Read-Only Sandbox</span>
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setIsAutoPlaying((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                isAutoPlaying
                  ? 'bg-lime-400 text-slate-950 border-lime-300'
                  : 'bg-slate-800 text-slate-200 border-slate-700 hover:bg-slate-700'
              }`}
            >
              {isAutoPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              <span>{isAutoPlaying ? 'Pause Tour' : 'Auto-Play Tour'}</span>
            </button>

            <button
              type="button"
              onClick={(e) => toggleModule(sandboxModule.id, { x: e.clientX, y: e.clientY })}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-extrabold transition-colors cursor-pointer ${
                isSelectedInBundle
                  ? 'bg-lime-400 hover:bg-lime-300 text-slate-950'
                  : 'bg-blue-600 hover:bg-blue-500 text-white'
              }`}
            >
              {isSelectedInBundle ? (
                <>
                  <Check className="w-3.5 h-3.5 stroke-[3]" />
                  <span>In Bundle</span>
                </>
              ) : (
                <>
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add to Bundle</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => closeModuleSandbox(false)}
              aria-label="Exit Demo Sandbox"
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Read-Only Guard Banner (when user clicks simulated write action) */}
        {readOnlyNotice && (
          <div className="px-4 sm:px-6 py-2.5 bg-amber-50 dark:bg-amber-950/70 border-b border-amber-200 dark:border-amber-800 flex items-center justify-between gap-3 text-xs text-amber-900 dark:text-amber-200 shrink-0">
            <div className="flex items-center gap-2 font-semibold">
              <Lock className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
              <span>{readOnlyNotice}</span>
            </div>
            <button
              type="button"
              onClick={() => setReadOnlyNotice(null)}
              className="text-[11px] font-bold underline cursor-pointer shrink-0"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Main Split Sandbox Environment */}
        <div className="flex-1 overflow-hidden grid grid-cols-1 lg:grid-cols-12">
          {/* Left Guided Walkthrough Stepper Rail */}
          <aside className="lg:col-span-4 xl:col-span-3 bg-white dark:bg-slate-900 border-b lg:border-b-0 lg:border-r border-slate-200 dark:border-slate-800 p-4 sm:p-5 flex flex-col justify-between overflow-y-auto">
            <div className="space-y-4">
              {/* Module Identity */}
              <div className="flex items-start gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
                {hasGatewayLogo ? (
                  <div className="w-11 h-11 rounded-xl overflow-hidden shrink-0 border border-slate-200 dark:border-slate-700">
                    <ModuleIcon name={sandboxModule.iconName} className="w-11 h-11" />
                  </div>
                ) : (
                  <div className="w-11 h-11 rounded-xl bg-blue-50 dark:bg-slate-800 text-blue-700 dark:text-lime-400 flex items-center justify-center shrink-0 border border-blue-100 dark:border-slate-700">
                    <ModuleIcon name={sandboxModule.iconName} className="w-5 h-5" />
                  </div>
                )}
                <div className="min-w-0">
                  <div className="text-[10px] font-extrabold uppercase tracking-wider text-blue-700 dark:text-lime-400 flex items-center gap-1">
                    <FlaskConical className="w-3 h-3" />
                    <span>Interactive Walkthrough</span>
                  </div>
                  <h2 className="text-sm font-black text-slate-900 dark:text-white leading-snug mt-0.5">
                    {sandboxModule.name}
                  </h2>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                    {blueprint.environmentTag}
                  </p>
                </div>
              </div>

              {/* Walkthrough Step Buttons */}
              <div className="space-y-1.5">
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-1">
                  Guided Walkthrough Steps
                </div>
                {WALKTHROUGH_STEPS.map((step) => {
                  const isCurrent = activeStep === step.id;
                  const isCompleted = activeStep > step.id;
                  return (
                    <button
                      key={step.id}
                      type="button"
                      onClick={() => {
                        setIsAutoPlaying(false);
                        setActiveStep(step.id);
                      }}
                      className={`w-full text-left p-3 rounded-xl border transition-all cursor-pointer flex items-start gap-2.5 ${
                        isCurrent
                          ? 'bg-blue-50 dark:bg-blue-950/50 border-blue-500 dark:border-lime-400/70 shadow-2xs'
                          : 'bg-slate-50/70 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800 hover:border-blue-300 dark:hover:border-slate-700'
                      }`}
                    >
                      <span
                        className={`w-5 h-5 rounded-full text-[10px] font-black flex items-center justify-center shrink-0 mt-0.5 ${
                          isCurrent
                            ? 'bg-blue-700 text-white dark:bg-lime-400 dark:text-slate-950'
                            : isCompleted
                              ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                              : 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        {isCompleted ? <Check className="w-3 h-3" /> : step.id + 1}
                      </span>
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-slate-900 dark:text-white">
                          {step.title}
                        </div>
                        <div className="text-[10.5px] text-slate-500 dark:text-slate-400">
                          {step.subtitle}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step Prev / Next Footer */}
            <div className="pt-4 mt-4 border-t border-slate-200 dark:border-slate-800 space-y-2.5">
              <div className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800/80 text-[10.5px] text-slate-600 dark:text-slate-300 flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-lime-400 shrink-0 mt-0.5" />
                <span>
                  Sample data only. All mutations, deletes, and live postings are safely locked in this preview.
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={activeStep === 0}
                  onClick={() => setActiveStep((s) => Math.max(0, s - 1))}
                  className="flex-1 py-2 px-3 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 disabled:opacity-40 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer disabled:cursor-default"
                >
                  Previous
                </button>
                <button
                  type="button"
                  disabled={activeStep === WALKTHROUGH_STEPS.length - 1}
                  onClick={() => setActiveStep((s) => Math.min(WALKTHROUGH_STEPS.length - 1, s + 1))}
                  className="flex-1 py-2 px-3 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold disabled:opacity-40 flex items-center justify-center gap-1 cursor-pointer disabled:cursor-default"
                >
                  <span>Next Step</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </aside>

          {/* Right Simulated Read-Only Module Canvas */}
          <main className="lg:col-span-8 xl:col-span-9 p-4 sm:p-6 overflow-y-auto space-y-5 bg-slate-100/70 dark:bg-slate-950">
            {/* Simulated App Top Workspace Header */}
            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded bg-blue-100 dark:bg-blue-950 text-blue-800 dark:text-lime-400">
                    Step {activeStep + 1} of {WALKTHROUGH_STEPS.length}
                  </span>
                  <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    {sandboxModule.category}
                  </span>
                </div>
                <h3 className="text-base sm:text-lg font-black text-slate-900 dark:text-white mt-1">
                  {blueprint.workspaceTitle}
                </h3>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => triggerReadOnlyGuard('Create New Record')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-600 dark:text-slate-300 hover:border-amber-400 cursor-pointer"
                >
                  <Lock className="w-3 h-3 text-amber-500" />
                  <span>+ New Entry</span>
                </button>
                <button
                  type="button"
                  onClick={() => triggerReadOnlyGuard('Modify Settings')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-600 dark:text-slate-300 hover:border-amber-400 cursor-pointer"
                >
                  <Lock className="w-3 h-3 text-amber-500" />
                  <span>Edit Mode Locked</span>
                </button>
              </div>
            </div>

            {/* Step 0: Workspace Overview */}
            {activeStep === 0 && (
              <div className="space-y-5 animate-fade-in">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                  {blueprint.kpis.map((kpi) => (
                    <div
                      key={kpi.label}
                      className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xs"
                    >
                      <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                        {kpi.label}
                      </div>
                      <div className="text-xl font-black text-slate-900 dark:text-white font-mono tabular-nums mt-1">
                        {kpi.value}
                      </div>
                      <div className="text-[11px] font-semibold text-emerald-700 dark:text-lime-400 mt-1 flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" />
                        <span>{kpi.note}</span>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="text-xs font-black uppercase tracking-wider text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4 text-blue-700 dark:text-lime-400" />
                      <span>What This Module Runs in Production</span>
                    </h4>
                    <button
                      type="button"
                      onClick={() => setActiveStep(1)}
                      className="text-xs font-bold text-blue-700 dark:text-lime-400 hover:underline cursor-pointer"
                    >
                      Explore Sample Records →
                    </button>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {sandboxModule.fullDescription || sandboxModule.shortDescription}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {sandboxModule.keyFeatures.map((feat, i) => (
                      <div
                        key={i}
                        className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700/80 flex items-start gap-2.5 text-xs"
                      >
                        <CheckCircle2 className="w-4 h-4 text-blue-700 dark:text-lime-400 shrink-0 mt-0.5" />
                        <span className="font-semibold text-slate-800 dark:text-slate-100">{feat}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Step 1: Interactive Read-Only Record Explorer */}
            {activeStep === 1 && (
              <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 animate-fade-in">
                <div className="xl:col-span-7 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="relative flex-1 min-w-[180px]">
                      <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Filter sample records..."
                        className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white"
                      />
                    </div>
                    <div className="flex items-center gap-1">
                      {['All', 'Verified', 'Completed', 'Pending Review'].map((st) => (
                        <button
                          key={st}
                          type="button"
                          onClick={() => setStatusFilter(st)}
                          className={`px-2 py-1 rounded-md text-[10.5px] font-bold cursor-pointer transition-colors ${
                            statusFilter === st
                              ? 'bg-blue-700 text-white'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200'
                          }`}
                        >
                          {st}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2">
                    {filteredRecords.length === 0 ? (
                      <div className="p-6 text-center text-xs text-slate-500 dark:text-slate-400">
                        No sample records match your filter.
                      </div>
                    ) : (
                      filteredRecords.map((rec) => {
                        const isPicked = inspectedRecord.id === rec.id;
                        return (
                          <button
                            key={rec.id}
                            type="button"
                            onClick={() => setSelectedRecordId(rec.id)}
                            className={`w-full text-left p-3 rounded-xl border transition-all cursor-pointer ${
                              isPicked
                                ? 'bg-blue-50/80 dark:bg-blue-950/40 border-blue-500 dark:border-lime-400'
                                : 'bg-slate-50/60 dark:bg-slate-800/50 border-slate-200 dark:border-slate-800 hover:border-blue-300'
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div className="min-w-0">
                                <div className="flex items-center gap-2">
                                  <span className="font-mono text-[10.5px] font-bold text-blue-700 dark:text-lime-400">
                                    {rec.reference}
                                  </span>
                                  <span className="text-[10px] text-slate-500 dark:text-slate-400">
                                    {rec.branch}
                                  </span>
                                </div>
                                <div className="text-xs font-extrabold text-slate-900 dark:text-white truncate mt-0.5">
                                  {rec.title}
                                </div>
                                <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                                  {rec.counterparty}
                                </div>
                              </div>
                              <div className="text-right shrink-0">
                                <div className="text-xs font-black font-mono tabular-nums text-slate-900 dark:text-white">
                                  {formatCurrency(
                                    convertFromNGN(rec.amountNGN, selectedCurrency),
                                    selectedCurrency
                                  )}
                                </div>
                                <span
                                  className={`inline-block mt-1 px-2 py-0.5 rounded text-[9.5px] font-bold ${
                                    rec.status === 'Pending Review'
                                      ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                                      : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                                  }`}
                                >
                                  {rec.status}
                                </span>
                              </div>
                            </div>
                          </button>
                        );
                      })
                    )}
                  </div>
                </div>

                {/* Right Read-Only Record Inspector */}
                <div className="xl:col-span-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        Read-Only Inspector
                      </span>
                      <h4 className="text-sm font-black text-slate-900 dark:text-white font-mono">
                        {inspectedRecord.reference}
                      </h4>
                    </div>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-[10px] font-bold text-slate-600 dark:text-slate-300">
                      <Lock className="w-3 h-3" />
                      Immutable
                    </span>
                  </div>

                  <div className="space-y-2 text-xs">
                    <div className="flex justify-between">
                      <span className="text-slate-500 dark:text-slate-400">Timestamp</span>
                      <span className="font-semibold text-slate-800 dark:text-slate-200">
                        {inspectedRecord.timestamp}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500 dark:text-slate-400">Audit Checksum</span>
                      <span className="font-mono text-[11px] text-blue-700 dark:text-lime-400">
                        {inspectedRecord.auditHash}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-2 pt-2 border-t border-slate-200 dark:border-slate-800">
                    {inspectedRecord.breakdown.map((b) => (
                      <div
                        key={b.label}
                        className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700/80"
                      >
                        <div className="text-[10px] font-bold uppercase text-slate-400">
                          {b.label}
                        </div>
                        <div className="text-xs font-bold text-slate-900 dark:text-white mt-0.5">
                          {b.value}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="flex gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => triggerReadOnlyGuard(`Edit ${inspectedRecord.reference}`)}
                      className="flex-1 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-bold text-slate-600 dark:text-slate-300 hover:border-amber-400 cursor-pointer flex items-center justify-center gap-1"
                    >
                      <Lock className="w-3 h-3" />
                      <span>Edit Entry</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => triggerReadOnlyGuard(`Void ${inspectedRecord.reference}`)}
                      className="flex-1 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-bold text-slate-600 dark:text-slate-300 hover:border-amber-400 cursor-pointer flex items-center justify-center gap-1"
                    >
                      <Lock className="w-3 h-3" />
                      <span>Void</span>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Step 2: Interactive Feature-by-Feature Workflow Walkthrough */}
            {activeStep === 2 && (
              <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-4 animate-fade-in">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h4 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2">
                      <Layers className="w-4 h-4 text-blue-700 dark:text-lime-400" />
                      <span>Click a Capability to Simulate Execution Flow</span>
                    </h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      Inspect how {sandboxModule.name} orchestrates approvals, GL sync, and dependencies.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                  <div className="md:col-span-5 space-y-2">
                    {sandboxModule.keyFeatures.map((feat, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setActiveFeatureIdx(idx)}
                        className={`w-full text-left p-3 rounded-xl border text-xs font-bold transition-all cursor-pointer flex items-center justify-between gap-2 ${
                          activeFeatureIdx === idx
                            ? 'bg-blue-700 text-white border-blue-700 shadow-xs'
                            : 'bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-blue-400'
                        }`}
                      >
                        <span>
                          {idx + 1}. {feat}
                        </span>
                        <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                      </button>
                    ))}
                  </div>

                  <div className="md:col-span-7 p-4 rounded-xl bg-slate-950 text-slate-100 border border-slate-800 space-y-3">
                    <div className="flex items-center justify-between text-[11px] font-mono text-lime-400">
                      <span className="flex items-center gap-1.5">
                        <Terminal className="w-3.5 h-3.5" />
                        <span>EXECUTION TRACE · FEATURE #{activeFeatureIdx + 1}</span>
                      </span>
                      <span>READ-ONLY</span>
                    </div>
                    <div className="text-sm font-black text-white">
                      {sandboxModule.keyFeatures[activeFeatureIdx] || sandboxModule.name}
                    </div>
                    <div className="space-y-2 text-xs text-slate-300">
                      <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800 flex items-center gap-2">
                        <Clock className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                        <span>
                          <strong>1. Validation Gate:</strong> Enforces {techReq.rolePermissions}
                        </span>
                      </div>
                      <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800 flex items-center gap-2">
                        <Database className="w-3.5 h-3.5 text-lime-400 shrink-0" />
                        <span>
                          <strong>2. Ledger &amp; Storage:</strong>{' '}
                          {techReq.offlineCapable
                            ? 'Queues offline locally then syncs deterministically.'
                            : 'Streams verified events to General Ledger.'}
                        </span>
                      </div>
                      <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800 flex items-center gap-2">
                        <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                        <span>
                          <strong>3. Audit Trail:</strong> Retention {techReq.dataRetention}
                        </span>
                      </div>
                    </div>

                    {directDependencies.length > 0 && (
                      <div className="pt-2 border-t border-slate-800 text-[11px] text-slate-400">
                        Connected Prerequisite Modules:{' '}
                        <span className="text-slate-200 font-semibold">
                          {directDependencies.map((d) => d.name).join(', ')}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Step 3: Exports, Roles & Payload Preview */}
            {activeStep === 3 && (
              <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 animate-fade-in">
                <div className="xl:col-span-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 space-y-3">
                  <h4 className="text-xs font-black uppercase tracking-wider text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-blue-700 dark:text-lime-400" />
                    <span>Governance &amp; Role Specs</span>
                  </h4>
                  <div className="space-y-2 text-xs">
                    <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
                      <div className="text-[10px] font-bold uppercase text-slate-400">
                        Role Matrix
                      </div>
                      <div className="font-bold text-slate-900 dark:text-white mt-0.5">
                        {techReq.rolePermissions}
                      </div>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
                      <div className="text-[10px] font-bold uppercase text-slate-400">
                        Supported Export Formats
                      </div>
                      <div className="font-bold text-slate-900 dark:text-white mt-0.5">
                        {techReq.exportFormats.join(' · ')}
                      </div>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
                      <div className="text-[10px] font-bold uppercase text-slate-400">
                        Retention &amp; Sync Cadence
                      </div>
                      <div className="font-bold text-slate-900 dark:text-white mt-0.5">
                        {techReq.dataRetention} · {techReq.syncFrequency}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="xl:col-span-7 rounded-2xl bg-slate-900 text-white border border-slate-800 p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <FileSpreadsheet className="w-4 h-4 text-lime-400" />
                      <span className="text-xs font-black">Read-Only Export Payload Preview</span>
                    </div>
                    <div className="flex items-center gap-1 bg-slate-800 p-0.5 rounded-lg">
                      <button
                        type="button"
                        onClick={() => setExportTab('json')}
                        className={`px-2.5 py-1 rounded-md text-[10.5px] font-bold cursor-pointer inline-flex items-center gap-1 ${
                          exportTab === 'json'
                            ? 'bg-blue-600 text-white'
                            : 'text-slate-300 hover:text-white'
                        }`}
                      >
                        <FileCode2 className="w-3 h-3" />
                        JSON
                      </button>
                      <button
                        type="button"
                        onClick={() => setExportTab('csv')}
                        className={`px-2.5 py-1 rounded-md text-[10.5px] font-bold cursor-pointer inline-flex items-center gap-1 ${
                          exportTab === 'csv'
                            ? 'bg-blue-600 text-white'
                            : 'text-slate-300 hover:text-white'
                        }`}
                      >
                        <FileSpreadsheet className="w-3 h-3" />
                        CSV
                      </button>
                    </div>
                  </div>

                  <pre className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 text-[11px] font-mono text-lime-300 overflow-x-auto leading-relaxed">
                    {exportTab === 'json' ? sampleJsonPreview : sampleCsvPreview}
                  </pre>
                </div>
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
};
