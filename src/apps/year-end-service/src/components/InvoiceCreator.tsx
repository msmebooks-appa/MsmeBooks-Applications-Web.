import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Building2,
  Check,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  FileText,
  Palette,
  Plus,
  RefreshCw,
  ShieldCheck,
  SlidersHorizontal,
  Trash2,
} from 'lucide-react';
import {
  INVOICE_ACCENT_THEMES,
  INVOICE_SECTOR_TEMPLATES,
  InvoiceAccentThemeId,
  InvoiceDraft,
  InvoiceSectorTemplateId,
  REGIONAL_TAX_INVOICE_SPECS,
  GeneratedInvoiceRecord,
  buildInvoiceDraftFromEntries,
  computeInvoiceTaxTotals,
} from '../data/invoiceTemplates';
import { REGIONAL_TAX_PROFILES, TaxRegionCode } from '../data/regionalTaxLaws';
import {
  AuditAccountingEntry,
  INITIAL_AUDIT_LEDGER_ENTRIES,
  formatLedgerMoney,
} from '../data/taxAuditLedger';
import { useTaxRegion } from '../context/TaxRegionContext';
import {
  PREFERENCE_STORAGE_KEYS,
  readStorage,
  writeStorage,
} from '../utils/storage';
import { generateTaxCompliantInvoicePdf } from '../utils/invoicePdfGenerator';
import invoiceHeaderImg from '../assets/images/solution_msmebooks_closed_audit_1795469242403.jpg';

function loadLedgerEntries(): AuditAccountingEntry[] {
  const raw = readStorage(PREFERENCE_STORAGE_KEYS.taxAuditLedger);
  if (!raw) return INITIAL_AUDIT_LEDGER_ENTRIES;
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) {
      return INITIAL_AUDIT_LEDGER_ENTRIES;
    }
    return parsed as AuditAccountingEntry[];
  } catch {
    return INITIAL_AUDIT_LEDGER_ENTRIES;
  }
}

function loadGeneratedInvoices(): GeneratedInvoiceRecord[] {
  const raw = readStorage(PREFERENCE_STORAGE_KEYS.generatedInvoices);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as GeneratedInvoiceRecord[]) : [];
  } catch {
    return [];
  }
}

export const InvoiceCreator: React.FC = () => {
  const { selectedTaxRegion, setSelectedTaxRegion } = useTaxRegion();

  const [ledgerEntries, setLedgerEntries] = useState<AuditAccountingEntry[]>(
    loadLedgerEntries
  );
  const [entryFilterMode, setEntryFilterMode] = useState<'income' | 'all'>(
    'all'
  );
  const [selectedEntryIds, setSelectedEntryIds] = useState<string[]>(() => {
    const initialRegionEntries = loadLedgerEntries().filter(
      (e) => e.region === selectedTaxRegion
    );
    const preferred =
      initialRegionEntries.find((e) => e.entryType === 'income') ??
      initialRegionEntries[0];
    return preferred ? [preferred.id] : [];
  });

  const [sectorTemplateId, setSectorTemplateId] =
    useState<InvoiceSectorTemplateId>('professional-services');
  const [accentThemeId, setAccentThemeId] =
    useState<InvoiceAccentThemeId>('navy');

  const [draft, setDraft] = useState<InvoiceDraft>(() => {
    const entries = loadLedgerEntries().filter(
      (e) => e.region === selectedTaxRegion
    );
    const preferred =
      entries.find((e) => e.entryType === 'income') ?? entries[0];
    return buildInvoiceDraftFromEntries(
      preferred ? [preferred] : [],
      selectedTaxRegion,
      'professional-services',
      'navy'
    );
  });

  const [generatedHistory, setGeneratedHistory] = useState<
    GeneratedInvoiceRecord[]
  >(loadGeneratedInvoices);
  const [exportFeedback, setExportFeedback] = useState<string | null>(null);
  const [activeConfigTab, setActiveConfigTab] = useState<
    'parties' | 'items' | 'template'
  >('parties');
  const skipNextRegionResetRef = useRef(false);

  // Sync ledger updates made in Tax Audit Assistant across browser/components
  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key === PREFERENCE_STORAGE_KEYS.taxAuditLedger) {
        setLedgerEntries(loadLedgerEntries());
      } else if (event.key === PREFERENCE_STORAGE_KEYS.generatedInvoices) {
        setGeneratedHistory(loadGeneratedInvoices());
      }
    };
    const handleSameTabLedgerUpdate = () => {
      setLedgerEntries(loadLedgerEntries());
    };
    window.addEventListener('storage', handleStorage);
    window.addEventListener(
      'msmebooks-ledger-updated',
      handleSameTabLedgerUpdate
    );
    return () => {
      window.removeEventListener('storage', handleStorage);
      window.removeEventListener(
        'msmebooks-ledger-updated',
        handleSameTabLedgerUpdate
      );
    };
  }, []);

  // Refresh defaults cleanly whenever tax jurisdiction changes
  useEffect(() => {
    if (skipNextRegionResetRef.current) {
      skipNextRegionResetRef.current = false;
      return;
    }
    const latestLedger = loadLedgerEntries();
    setLedgerEntries(latestLedger);
    const regionEntries = latestLedger.filter(
      (e) => e.region === selectedTaxRegion
    );
    const preferred =
      regionEntries.find((e) => e.entryType === 'income') ?? regionEntries[0];
    const nextIds = preferred ? [preferred.id] : [];
    setSelectedEntryIds(nextIds);
    setDraft(
      buildInvoiceDraftFromEntries(
        preferred ? [preferred] : [],
        selectedTaxRegion,
        sectorTemplateId,
        accentThemeId
      )
    );
  }, [selectedTaxRegion]);

  useEffect(() => {
    writeStorage(
      PREFERENCE_STORAGE_KEYS.generatedInvoices,
      JSON.stringify(generatedHistory)
    );
  }, [generatedHistory]);

  useEffect(() => {
    if (!exportFeedback) return;
    const timer = window.setTimeout(() => setExportFeedback(null), 4000);
    return () => window.clearTimeout(timer);
  }, [exportFeedback]);

  const regionProfile = useMemo(
    () =>
      REGIONAL_TAX_PROFILES.find((p) => p.code === selectedTaxRegion) ??
      REGIONAL_TAX_PROFILES[0],
    [selectedTaxRegion]
  );

  const regionSpec = useMemo(
    () => REGIONAL_TAX_INVOICE_SPECS[selectedTaxRegion],
    [selectedTaxRegion]
  );

  const sectorTemplate = useMemo(
    () =>
      INVOICE_SECTOR_TEMPLATES.find((s) => s.id === sectorTemplateId) ??
      INVOICE_SECTOR_TEMPLATES[0],
    [sectorTemplateId]
  );

  const accentTheme = useMemo(
    () =>
      INVOICE_ACCENT_THEMES.find((t) => t.id === accentThemeId) ??
      INVOICE_ACCENT_THEMES[0],
    [accentThemeId]
  );

  const regionLedgerEntries = useMemo(() => {
    const byRegion = ledgerEntries.filter(
      (entry) => entry.region === selectedTaxRegion
    );
    if (entryFilterMode === 'income') {
      return byRegion.filter((entry) => entry.entryType === 'income');
    }
    return byRegion;
  }, [ledgerEntries, selectedTaxRegion, entryFilterMode]);

  const totals = useMemo(() => computeInvoiceTaxTotals(draft), [draft]);

  const handleRefreshLedger = () => {
    const latest = loadLedgerEntries();
    setLedgerEntries(latest);
    setExportFeedback('Synced latest accounting entries from ledger.');
  };

  const handleToggleEntrySelection = (entry: AuditAccountingEntry) => {
    setSelectedEntryIds((prev) => {
      const exists = prev.includes(entry.id);
      const nextIds = exists
        ? prev.filter((id) => id !== entry.id)
        : [...prev, entry.id];

      const selectedEntries = ledgerEntries.filter((e) =>
        nextIds.includes(e.id)
      );
      setDraft(
        buildInvoiceDraftFromEntries(
          selectedEntries,
          selectedTaxRegion,
          sectorTemplateId,
          accentThemeId
        )
      );
      return nextIds;
    });
  };

  const handleSectorChange = (nextSectorId: InvoiceSectorTemplateId) => {
    setSectorTemplateId(nextSectorId);
    const sector =
      INVOICE_SECTOR_TEMPLATES.find((s) => s.id === nextSectorId) ??
      INVOICE_SECTOR_TEMPLATES[0];

    setDraft((prev) => ({
      ...prev,
      sectorTemplateId: nextSectorId,
      referenceValue: sector.defaultReferenceValue,
      secondaryValue: sector.defaultSecondaryValue,
      whtRatePercent:
        prev.whtRatePercent > 0 && sector.defaultShowWht
          ? prev.whtRatePercent
          : sector.defaultWhtPercent,
      notes: sector.recommendedNotes,
      options: {
        ...prev.options,
        includeWhtDeduction: sector.defaultShowWht,
        retentionPercent: sector.defaultRetentionPercent,
        sectorLevyPercent: sector.defaultLevyPercent,
      },
    }));
  };

  const handleThemeChange = (nextThemeId: InvoiceAccentThemeId) => {
    setAccentThemeId(nextThemeId);
    setDraft((prev) => ({
      ...prev,
      accentThemeId: nextThemeId,
    }));
  };

  const handleUpdateLineItem = (
    lineId: string,
    patch: Partial<InvoiceDraft['items'][number]>
  ) => {
    setDraft((prev) => ({
      ...prev,
      items: prev.items.map((item) =>
        item.id === lineId ? { ...item, ...patch } : item
      ),
    }));
  };

  const handleAddCustomLine = () => {
    setDraft((prev) => ({
      ...prev,
      items: [
        ...prev.items,
        {
          id: `line-custom-${Date.now()}`,
          description: 'Additional consulting / supply deliverable',
          category: sectorTemplate.shortName,
          quantity: 1,
          unitPrice: 50000,
          vatRatePercent: regionSpec.standardVatPercent,
        },
      ],
    }));
  };

  const handleRemoveLine = (lineId: string) => {
    setDraft((prev) => ({
      ...prev,
      items:
        prev.items.length > 1
          ? prev.items.filter((item) => item.id !== lineId)
          : prev.items,
    }));
  };

  const handleDownloadPdf = () => {
    generateTaxCompliantInvoicePdf(draft);

    const record: GeneratedInvoiceRecord = {
      id: `inv-rec-${Date.now()}`,
      createdAtISO: new Date().toISOString(),
      invoiceNumber: draft.invoiceNumber,
      region: draft.region,
      sectorTemplateId: draft.sectorTemplateId,
      buyerName: draft.buyerName,
      netPayableAmount: totals.netPayableAmount,
      grossInvoiceTotal: totals.grossInvoiceTotal,
      currency: draft.currency,
      itemCount: draft.items.length,
      draft: JSON.parse(JSON.stringify(draft)) as InvoiceDraft,
    };

    setGeneratedHistory((prev) => [record, ...prev].slice(0, 8));
    setExportFeedback(
      `Downloaded ${draft.invoiceNumber}.pdf (${regionProfile.authorityShort} tax-compliant)`
    );
  };

  return (
    <section
      id="invoice-creator"
      className="py-16 lg:py-24 bg-white dark:bg-[#060c18] border-b border-slate-200 dark:border-slate-800 transition-colors duration-200"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header (Full-width expanded) */}
        <div className="flex flex-col gap-5 mb-8">
          <div className="w-full">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#0866FF] dark:text-[#84cc16] mb-3">
              <FileSpreadsheet className="w-4 h-4" />
              <span>Tax-Compliant Invoice Studio</span>
              <span aria-hidden="true" className="text-slate-400">
                ·
              </span>
              <span className="text-slate-500 dark:text-slate-400 font-medium">
                {regionProfile.country} ({regionProfile.authorityShort}) · 6
                Sector Templates
              </span>
            </div>

            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
              <div className="flex-1">
                <h2 className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold text-[#0b1528] dark:text-white tracking-tight leading-tight mb-3 font-display">
                  Pull Accounting Entries Into Tax-Compliant PDF Invoices.
                </h2>

                <p className="text-base sm:text-lg text-slate-600 dark:text-slate-400 leading-relaxed max-w-5xl">
                  Select verified ledger entries, pick an industry template tailored to your African business sector, apply statutory VAT, WHT, and straight levies automatically, and export audit-ready PDFs.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={handleRefreshLedger}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-[#0b1424] border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-[#0866FF] dark:hover:border-[#84cc16] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Sync Ledger</span>
                </button>

                <button
                  type="button"
                  onClick={handleDownloadPdf}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0866FF] dark:bg-[#84cc16] hover:bg-[#0652CC] dark:hover:bg-[#9ae620] text-white dark:text-[#0b1528] text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-xs"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download Tax-Compliant PDF</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Jurisdiction Switcher */}
        <div
          className="flex flex-wrap items-center gap-2 mb-6"
          role="tablist"
          aria-label="Select invoice tax jurisdiction"
        >
          {REGIONAL_TAX_PROFILES.map((profile) => {
            const isActive = profile.code === selectedTaxRegion;
            return (
              <button
                key={profile.code}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setSelectedTaxRegion(profile.code as TaxRegionCode)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border transition-colors whitespace-nowrap cursor-pointer ${
                  isActive
                    ? 'bg-[#0866FF] dark:bg-[#84cc16] text-white dark:text-[#0b1528] border-[#0866FF] dark:border-[#84cc16] shadow-xs'
                    : 'bg-slate-50 dark:bg-[#0b1424] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <span aria-hidden="true">{profile.flag}</span>
                <span>{profile.country}</span>
                <span
                  className={`text-[11px] font-medium ${
                    isActive
                      ? 'text-blue-100 dark:text-[#0b1528]/80'
                      : 'text-slate-400 dark:text-slate-500'
                  }`}
                >
                  · {profile.authorityShort}
                </span>
              </button>
            );
          })}
        </div>

        {exportFeedback && (
          <div className="mb-6 px-4 py-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/70 flex items-center gap-2 text-xs font-semibold text-emerald-800 dark:text-[#84cc16]">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{exportFeedback}</span>
          </div>
        )}

        {/* Main Studio Grid (Balanced full-height columns with zero empty space) */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-stretch">
          {/* LEFT COLUMN: Accounting Pull + Configurable Sector Template Controls */}
          <div className="xl:col-span-6 space-y-6">
            {/* Step 1: Pull from Accounting Entries */}
            <div className="rounded-2xl bg-[#f8fafc] dark:bg-[#091222] border border-slate-200 dark:border-slate-800 overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-sm font-extrabold text-[#0b1528] dark:text-white font-display">
                    1. Pull From Accounting Entries ({regionProfile.country})
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Select ledger entries to auto-fill line items, TINs, VAT rates & references.
                  </p>
                </div>

                <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-slate-200/70 dark:bg-slate-800">
                  <button
                    type="button"
                    onClick={() => setEntryFilterMode('all')}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      entryFilterMode === 'all'
                        ? 'bg-white dark:bg-[#0b1424] text-[#0866FF] dark:text-[#84cc16] shadow-xs'
                        : 'text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    All Entries
                  </button>
                  <button
                    type="button"
                    onClick={() => setEntryFilterMode('income')}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      entryFilterMode === 'income'
                        ? 'bg-white dark:bg-[#0b1424] text-[#0866FF] dark:text-[#84cc16] shadow-xs'
                        : 'text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    Revenue Only
                  </button>
                </div>
              </div>

              <div className="divide-y divide-slate-200 dark:divide-slate-800 max-h-[280px] overflow-y-auto">
                {regionLedgerEntries.length === 0 ? (
                  <div className="p-6 text-center text-xs text-slate-500 dark:text-slate-400">
                    No accounting entries match this filter in {regionProfile.country}.
                  </div>
                ) : (
                  regionLedgerEntries.map((entry) => {
                    const isChecked = selectedEntryIds.includes(entry.id);
                    return (
                      <button
                        key={entry.id}
                        type="button"
                        onClick={() => handleToggleEntrySelection(entry)}
                        aria-pressed={isChecked}
                        className={`w-full text-left px-5 py-3.5 flex items-start justify-between gap-4 transition-colors cursor-pointer ${
                          isChecked
                            ? 'bg-blue-50/70 dark:bg-blue-950/30'
                            : 'bg-white dark:bg-[#0b1424] hover:bg-slate-50 dark:hover:bg-slate-800/40'
                        }`}
                      >
                        <div className="flex items-start gap-3 min-w-0">
                          <span
                            className={`mt-0.5 w-4 h-4 rounded border flex items-center justify-center shrink-0 transition-colors ${
                              isChecked
                                ? 'bg-[#0866FF] dark:bg-[#84cc16] border-[#0866FF] dark:border-[#84cc16] text-white dark:text-[#0b1528]'
                                : 'border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900'
                            }`}
                          >
                            {isChecked && <Check className="w-3 h-3 stroke-[3]" />}
                          </span>

                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400 mb-0.5">
                              <span
                                className={`font-bold ${
                                  entry.entryType === 'income'
                                    ? 'text-emerald-700 dark:text-[#84cc16]'
                                    : 'text-[#0866FF] dark:text-[#38bdf8]'
                                }`}
                              >
                                {entry.entryType === 'income'
                                  ? 'Revenue Entry'
                                  : 'Billable Expense'}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span className="tabular-nums">{entry.date}</span>
                              <span aria-hidden="true">·</span>
                              <span className="truncate">{entry.vendor}</span>
                            </div>

                            <div className="text-xs font-bold text-slate-900 dark:text-white leading-snug">
                              {entry.description}
                            </div>
                          </div>
                        </div>

                        <div className="text-right shrink-0 tabular-nums">
                          <div className="text-xs font-extrabold text-slate-900 dark:text-white">
                            {formatLedgerMoney(entry.netAmount, entry.currency)}
                          </div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400">
                            VAT {entry.vatRatePercent}%
                            {entry.whtRatePercent > 0
                              ? ` · WHT ${entry.whtRatePercent}%`
                              : ''}
                          </div>
                        </div>
                      </button>
                    );
                  })
                )}
              </div>
            </div>

            {/* Step 2: Configurable Sector Template & Invoice Details */}
            <div className="rounded-2xl bg-white dark:bg-[#0b1424] border border-slate-200 dark:border-slate-800 overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-extrabold text-[#0b1528] dark:text-white font-display">
                      2. Sector Template & Details
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      {sectorTemplate.tagline}
                    </p>
                  </div>
                </div>

                {/* 6 African Business Sector Templates */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {INVOICE_SECTOR_TEMPLATES.map((template) => {
                    const isSelected = template.id === sectorTemplateId;
                    return (
                      <button
                        key={template.id}
                        type="button"
                        onClick={() => handleSectorChange(template.id)}
                        className={`px-3 py-2 rounded-xl text-left border transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-[#0866FF] dark:bg-[#84cc16] text-white dark:text-[#0b1528] border-[#0866FF] dark:border-[#84cc16]'
                            : 'bg-slate-50 dark:bg-[#091222] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-slate-300'
                        }`}
                      >
                        <div className="text-xs font-bold truncate">
                          {template.shortName}
                        </div>
                        <div
                          className={`text-[10px] truncate mt-0.5 ${
                            isSelected
                              ? 'text-blue-100 dark:text-[#0b1528]/80'
                              : 'text-slate-400 dark:text-slate-500'
                          }`}
                        >
                          {template.documentTitle}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Editor Tabs */}
              <div className="px-4 sm:px-5 pt-3 border-b border-slate-200 dark:border-slate-800 flex items-center gap-4 overflow-x-auto bg-slate-50/50 dark:bg-[#08101f]">
                {[
                  { id: 'parties', label: 'Seller, Buyer & Sector Refs', icon: Building2 },
                  { id: 'items', label: `Line Items (${draft.items.length})`, icon: FileText },
                  { id: 'template', label: 'Tax & Template Config', icon: SlidersHorizontal },
                ].map((tab) => {
                  const Icon = tab.icon;
                  const active = activeConfigTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() =>
                        setActiveConfigTab(tab.id as typeof activeConfigTab)
                      }
                      className={`inline-flex items-center gap-1.5 pb-2.5 text-xs font-bold border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
                        active
                          ? 'border-[#0866FF] dark:border-[#84cc16] text-[#0866FF] dark:text-[#84cc16]'
                          : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="p-5 space-y-4 text-xs">
                {activeConfigTab === 'parties' && (
                  <>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                          Invoice Number
                        </label>
                        <input
                          type="text"
                          value={draft.invoiceNumber}
                          onChange={(e) =>
                            setDraft({ ...draft, invoiceNumber: e.target.value })
                          }
                          className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-[#091222] border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white tabular-nums"
                        />
                      </div>
                      <div>
                        <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                          Issue Date
                        </label>
                        <input
                          type="date"
                          value={draft.issueDate}
                          onChange={(e) =>
                            setDraft({ ...draft, issueDate: e.target.value })
                          }
                          className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-[#091222] border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white tabular-nums"
                        />
                      </div>
                      <div>
                        <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                          Due Date
                        </label>
                        <input
                          type="date"
                          value={draft.dueDate}
                          onChange={(e) =>
                            setDraft({ ...draft, dueDate: e.target.value })
                          }
                          className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-[#091222] border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white tabular-nums"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
                      <div>
                        <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                          Seller Business Name
                        </label>
                        <input
                          type="text"
                          value={draft.sellerName}
                          onChange={(e) =>
                            setDraft({ ...draft, sellerName: e.target.value })
                          }
                          className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-[#091222] border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                        />
                      </div>
                      <div>
                        <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                          Seller {regionSpec.tinLabel}
                        </label>
                        <input
                          type="text"
                          value={draft.sellerTin}
                          onChange={(e) =>
                            setDraft({ ...draft, sellerTin: e.target.value })
                          }
                          className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-[#091222] border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white tabular-nums"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
                      <div>
                        <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                          Customer / Bill-To Name
                        </label>
                        <input
                          type="text"
                          value={draft.buyerName}
                          onChange={(e) =>
                            setDraft({ ...draft, buyerName: e.target.value })
                          }
                          className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-[#091222] border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                        />
                      </div>
                      <div>
                        <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                          Customer {regionSpec.tinLabel}
                        </label>
                        <input
                          type="text"
                          value={draft.buyerTin}
                          onChange={(e) =>
                            setDraft({ ...draft, buyerTin: e.target.value })
                          }
                          className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-[#091222] border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white tabular-nums"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
                      <div>
                        <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                          {sectorTemplate.referenceFieldLabel}
                        </label>
                        <input
                          type="text"
                          value={draft.referenceValue}
                          onChange={(e) =>
                            setDraft({ ...draft, referenceValue: e.target.value })
                          }
                          className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-[#091222] border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                        />
                      </div>
                      <div>
                        <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                          {sectorTemplate.secondaryFieldLabel}
                        </label>
                        <input
                          type="text"
                          value={draft.secondaryValue}
                          onChange={(e) =>
                            setDraft({ ...draft, secondaryValue: e.target.value })
                          }
                          className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-[#091222] border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                        Bank & Mobile Money Settlement Details
                      </label>
                      <input
                        type="text"
                        value={draft.sellerBankDetails}
                        onChange={(e) =>
                          setDraft({ ...draft, sellerBankDetails: e.target.value })
                        }
                        className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-[#091222] border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                      />
                    </div>
                  </>
                )}

                {activeConfigTab === 'items' && (
                  <div className="space-y-3">
                    {draft.items.map((item) => (
                      <div
                        key={item.id}
                        className="p-3 rounded-xl bg-slate-50 dark:bg-[#091222] border border-slate-200 dark:border-slate-800 space-y-2.5"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <input
                            type="text"
                            value={item.description}
                            onChange={(e) =>
                              handleUpdateLineItem(item.id, {
                                description: e.target.value,
                              })
                            }
                            aria-label="Line item description"
                            className="flex-1 px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#0b1424] border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-900 dark:text-white"
                          />
                          {draft.items.length > 1 && (
                            <button
                              type="button"
                              onClick={() => handleRemoveLine(item.id)}
                              aria-label="Remove line item"
                              className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 dark:hover:text-red-400 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>

                        <div className="grid grid-cols-3 gap-2">
                          <div>
                            <label className="block text-[10px] font-semibold text-slate-500 dark:text-slate-400 mb-0.5">
                              Qty
                            </label>
                            <input
                              type="number"
                              min={1}
                              value={item.quantity}
                              onChange={(e) =>
                                handleUpdateLineItem(item.id, {
                                  quantity: Math.max(1, Number(e.target.value) || 1),
                                })
                              }
                              className="w-full px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#0b1424] border border-slate-200 dark:border-slate-700 text-xs tabular-nums text-slate-900 dark:text-white"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] font-semibold text-slate-500 dark:text-slate-400 mb-0.5">
                              Unit Price ({draft.currency})
                            </label>
                            <input
                              type="number"
                              min={0}
                              value={item.unitPrice}
                              onChange={(e) =>
                                handleUpdateLineItem(item.id, {
                                  unitPrice: Math.max(0, Number(e.target.value) || 0),
                                })
                              }
                              className="w-full px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#0b1424] border border-slate-200 dark:border-slate-700 text-xs tabular-nums text-slate-900 dark:text-white"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] font-semibold text-slate-500 dark:text-slate-400 mb-0.5">
                              VAT / TVA %
                            </label>
                            <input
                              type="number"
                              min={0}
                              max={50}
                              step={0.5}
                              value={item.vatRatePercent}
                              onChange={(e) =>
                                handleUpdateLineItem(item.id, {
                                  vatRatePercent: Math.max(
                                    0,
                                    Number(e.target.value) || 0
                                  ),
                                })
                              }
                              className="w-full px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#0b1424] border border-slate-200 dark:border-slate-700 text-xs tabular-nums text-slate-900 dark:text-white"
                            />
                          </div>
                        </div>
                      </div>
                    ))}

                    <button
                      type="button"
                      onClick={handleAddCustomLine}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-bold text-slate-800 dark:text-slate-100 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add Custom Line Item</span>
                    </button>
                  </div>
                )}

                {activeConfigTab === 'template' && (
                  <div className="space-y-4">
                    <div>
                      <div className="flex items-center gap-1.5 font-semibold text-slate-700 dark:text-slate-300 mb-2">
                        <Palette className="w-3.5 h-3.5 text-[#0866FF] dark:text-[#84cc16]" />
                        <span>Template Accent Theme</span>
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                        {INVOICE_ACCENT_THEMES.map((themeItem) => {
                          const isSelected = themeItem.id === accentThemeId;
                          return (
                            <button
                              key={themeItem.id}
                              type="button"
                              onClick={() => handleThemeChange(themeItem.id)}
                              className={`flex items-center gap-2 px-2.5 py-2 rounded-lg border text-xs font-semibold cursor-pointer ${
                                isSelected
                                  ? 'border-[#0866FF] dark:border-[#84cc16] bg-slate-50 dark:bg-[#091222] text-slate-900 dark:text-white'
                                  : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                              }`}
                            >
                              <span
                                className="w-3.5 h-3.5 rounded-full shrink-0"
                                style={{ backgroundColor: themeItem.hexPrimary }}
                              />
                              <span className="truncate">{themeItem.label}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2 border-t border-slate-100 dark:border-slate-800">
                      {[
                        {
                          key: 'showTinBlocks' as const,
                          label: `Show Seller & Buyer ${regionSpec.tinLabel}`,
                        },
                        {
                          key: 'includeWhtDeduction' as const,
                          label: 'Apply WHT Deduction Schedule',
                        },
                        {
                          key: 'showPaymentRails' as const,
                          label: 'Show Bank / Mobile Money Rails',
                        },
                        {
                          key: 'showStatutorySeal' as const,
                          label: `Show ${regionProfile.authorityShort} Verification Seal`,
                        },
                      ].map((toggle) => (
                        <label
                          key={toggle.key}
                          className="flex items-center gap-2.5 p-2.5 rounded-lg bg-slate-50 dark:bg-[#091222] border border-slate-200 dark:border-slate-800 cursor-pointer"
                        >
                          <input
                            type="checkbox"
                            checked={draft.options[toggle.key]}
                            onChange={(e) =>
                              setDraft((prev) => ({
                                ...prev,
                                options: {
                                  ...prev.options,
                                  [toggle.key]: e.target.checked,
                                },
                              }))
                            }
                            className="rounded border-slate-300 text-[#0866FF] focus:ring-[#84cc16]"
                          />
                          <span className="font-medium text-slate-700 dark:text-slate-200">
                            {toggle.label}
                          </span>
                        </label>
                      ))}
                    </div>

                    {selectedTaxRegion === 'GH' && (
                      <label className="flex items-center gap-2.5 p-2.5 rounded-lg bg-blue-50/60 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={draft.options.ghanaCascadingLevies}
                          onChange={(e) =>
                            setDraft((prev) => ({
                              ...prev,
                              options: {
                                ...prev.options,
                                ghanaCascadingLevies: e.target.checked,
                              },
                            }))
                          }
                          className="rounded border-slate-300 text-[#0866FF]"
                        />
                        <span className="font-semibold text-slate-800 dark:text-slate-100">
                          Apply Ghana 6% Straight Levies (2.5% NHIL + 2.5% GETFund + 1% COVID) before 15% VAT
                        </span>
                      </label>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                          WHT Rate %
                        </label>
                        <input
                          type="number"
                          min={0}
                          max={30}
                          step={0.5}
                          value={draft.whtRatePercent}
                          onChange={(e) =>
                            setDraft({
                              ...draft,
                              whtRatePercent: Math.max(
                                0,
                                Number(e.target.value) || 0
                              ),
                            })
                          }
                          className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-[#091222] border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white tabular-nums"
                        />
                      </div>

                      <div>
                        <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                          Retention Holdback %
                        </label>
                        <input
                          type="number"
                          min={0}
                          max={25}
                          step={0.5}
                          value={draft.options.retentionPercent}
                          onChange={(e) =>
                            setDraft((prev) => ({
                              ...prev,
                              options: {
                                ...prev.options,
                                retentionPercent: Math.max(
                                  0,
                                  Number(e.target.value) || 0
                                ),
                              },
                            }))
                          }
                          className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-[#091222] border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white tabular-nums"
                        />
                      </div>

                      <div>
                        <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                          e-Invoice Verification ID
                        </label>
                        <input
                          type="text"
                          value={draft.eInvoiceVerificationCode}
                          onChange={(e) =>
                            setDraft({
                              ...draft,
                              eInvoiceVerificationCode: e.target.value,
                            })
                          }
                          className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-[#091222] border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white tabular-nums"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                        Compliance & Terms Note
                      </label>
                      <textarea
                        rows={2}
                        value={draft.notes}
                        onChange={(e) =>
                          setDraft({ ...draft, notes: e.target.value })
                        }
                        className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-[#091222] border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white resize-none"
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: Blended Editorial Header Banner + Live Tax-Compliant A4 Invoice Preview */}
          <div className="xl:col-span-6 flex flex-col gap-5 h-full">
            {/* Blended Visual Header Banner matching the Invoice Preview Card */}
            <div className="relative rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 shadow-sm h-48 shrink-0 group">
              <img
                src={invoiceHeaderImg}
                alt="MsmeBooks Tax-Compliant Invoice & Audit Verification Studio"
                className="w-full h-full object-cover object-center group-hover:scale-103 transition-transform duration-500"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-[#0652CC]/92 via-[#0866FF]/78 to-[#0652CC]/45" />
              <div className="absolute inset-0 p-5 flex flex-col justify-between text-white">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/15 backdrop-blur-xs border border-white/25 text-[11px] font-bold">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#B7F000]" />
                    <span>{regionProfile.authorityShort} Statutory E-Invoice Preview</span>
                  </span>
                  <span className="text-[11px] font-bold text-[#B7F000] tabular-nums">
                    {sectorTemplate.shortName}
                  </span>
                </div>
                <div>
                  <h3 className="text-lg font-extrabold font-display leading-snug">
                    Audit-Ready {regionProfile.country} Tax Document
                  </h3>
                  <p className="text-xs text-blue-100 mt-1 max-w-md">
                    Live VAT, WHT, and TIN validation synchronized directly from your verified MsmeBooks general ledger.
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white text-slate-900 shadow-sm overflow-hidden flex-1 flex flex-col justify-between">
              {/* Simulated A4 Top Header */}
              <div
                className="p-6 flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b-4"
                style={{
                  backgroundColor: accentTheme.hexPrimary,
                  borderBottomColor: accentTheme.hexAccent,
                  color: '#ffffff',
                }}
              >
                <div className="space-y-1">
                  <div className="text-lg font-extrabold tracking-tight font-display">
                    {draft.sellerName}
                  </div>
                  <div className="text-xs text-slate-200 max-w-xs">
                    {draft.sellerAddress}
                  </div>
                  {draft.options.showTinBlocks && (
                    <div className="text-xs font-semibold text-slate-100 tabular-nums pt-0.5">
                      {regionSpec.tinLabel}: {draft.sellerTin}
                    </div>
                  )}
                </div>

                <div className="sm:text-right space-y-1 shrink-0">
                  <div className="text-sm font-extrabold tracking-wide">
                    {sectorTemplate.documentTitle}
                  </div>
                  <div
                    className="text-sm font-extrabold tabular-nums"
                    style={{ color: accentTheme.hexAccent }}
                  >
                    {draft.invoiceNumber}
                  </div>
                  <div className="text-[11px] text-slate-200 tabular-nums">
                    Issued: {draft.issueDate} · Due: {draft.dueDate}
                  </div>
                </div>
              </div>

              {/* Bill To & Sector Metadata */}
              <div className="p-6 space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-xl bg-slate-50 border border-slate-200/80 text-xs">
                  <div>
                    <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                      Bill To
                    </div>
                    <div className="text-sm font-bold text-slate-900">
                      {draft.buyerName}
                    </div>
                    <div className="text-slate-600 mt-0.5">
                      {draft.buyerAddress}
                    </div>
                    {draft.options.showTinBlocks && (
                      <div className="font-semibold text-slate-800 mt-1 tabular-nums">
                        {regionSpec.tinLabel}: {draft.buyerTin}
                      </div>
                    )}
                  </div>

                  <div className="space-y-1">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                      {sectorTemplate.name}
                    </div>
                    <div className="text-slate-700">
                      <span className="font-semibold">Authority:</span>{' '}
                      {regionProfile.country} ({regionProfile.authorityShort})
                    </div>
                    <div className="text-slate-700">
                      <span className="font-semibold">
                        {sectorTemplate.referenceFieldLabel}:
                      </span>{' '}
                      {draft.referenceValue}
                    </div>
                    <div className="text-slate-700">
                      <span className="font-semibold">
                        {sectorTemplate.secondaryFieldLabel}:
                      </span>{' '}
                      {draft.secondaryValue}
                    </div>
                    {draft.options.showStatutorySeal && (
                      <div
                        className="font-bold tabular-nums pt-0.5"
                        style={{ color: accentTheme.hexPrimary }}
                      >
                        e-Invoice Ref: {draft.eInvoiceVerificationCode}
                      </div>
                    )}
                  </div>
                </div>

                {/* Line Items Preview Table */}
                <div className="overflow-x-auto">
                  <table className="w-full text-xs border-collapse">
                    <thead>
                      <tr
                        className="text-white text-left"
                        style={{ backgroundColor: accentTheme.hexPrimary }}
                      >
                        <th className="py-2.5 px-3 font-bold rounded-tl-lg">
                          {sectorTemplate.itemColumnLabel}
                        </th>
                        <th className="py-2.5 px-2 font-bold text-right">Qty</th>
                        <th className="py-2.5 px-2 font-bold text-right">
                          Unit Price
                        </th>
                        <th className="py-2.5 px-2 font-bold text-right">
                          VAT %
                        </th>
                        <th className="py-2.5 px-3 font-bold text-right rounded-tr-lg">
                          Total
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {draft.items.map((item) => (
                        <tr key={item.id}>
                          <td className="py-2.5 px-3 align-top">
                            <div className="font-bold text-slate-900">
                              {item.description}
                            </div>
                            <div className="text-[11px] text-slate-500">
                              {item.category}
                              {item.referenceCode ? ` · Ref: ${item.referenceCode}` : ''}
                            </div>
                          </td>
                          <td className="py-2.5 px-2 text-right tabular-nums text-slate-700 align-top">
                            {item.quantity}
                          </td>
                          <td className="py-2.5 px-2 text-right tabular-nums text-slate-700 align-top">
                            {formatLedgerMoney(item.unitPrice, draft.currency)}
                          </td>
                          <td className="py-2.5 px-2 text-right tabular-nums text-slate-700 align-top">
                            {item.vatRatePercent}%
                          </td>
                          <td className="py-2.5 px-3 text-right font-bold tabular-nums text-slate-900 align-top">
                            {formatLedgerMoney(
                              item.quantity * item.unitPrice,
                              draft.currency
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Summary & Tax Breakdown */}
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 pt-2">
                  <div className="sm:col-span-6 space-y-3 text-xs">
                    {draft.options.showPaymentRails && (
                      <div>
                        <div
                          className="text-[10px] font-bold uppercase tracking-wider mb-1"
                          style={{ color: accentTheme.hexPrimary }}
                        >
                          Payment Instructions
                        </div>
                        <div className="text-slate-700 leading-relaxed">
                          {draft.sellerBankDetails}
                        </div>
                      </div>
                    )}

                    {draft.notes && (
                      <div>
                        <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                          Compliance & Terms
                        </div>
                        <div className="text-[11px] text-slate-600 leading-relaxed">
                          {draft.notes}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="sm:col-span-6 space-y-1.5 text-xs tabular-nums">
                    <div className="flex justify-between text-slate-600">
                      <span>Taxable Subtotal</span>
                      <span className="font-semibold text-slate-900">
                        {formatLedgerMoney(totals.subtotal, draft.currency)}
                      </span>
                    </div>

                    {totals.ghanaStraightLeviesTotal > 0 && (
                      <>
                        <div className="flex justify-between text-slate-600">
                          <span>NHIL (2.5%) + GETFund (2.5%)</span>
                          <span>
                            {formatLedgerMoney(
                              totals.nhilAmount + totals.getFundAmount,
                              draft.currency
                            )}
                          </span>
                        </div>
                        <div className="flex justify-between text-slate-600">
                          <span>COVID-19 Health Levy (1%)</span>
                          <span>
                            {formatLedgerMoney(
                              totals.covidLevyAmount,
                              draft.currency
                            )}
                          </span>
                        </div>
                      </>
                    )}

                    {totals.sectorLevyAmount > 0 && (
                      <div className="flex justify-between text-slate-600">
                        <span>
                          {sectorTemplate.defaultLevyLabel} (
                          {draft.options.sectorLevyPercent}%)
                        </span>
                        <span>
                          {formatLedgerMoney(
                            totals.sectorLevyAmount,
                            draft.currency
                          )}
                        </span>
                      </div>
                    )}

                    <div className="flex justify-between text-slate-600">
                      <span>{regionSpec.vatLabel}</span>
                      <span className="font-semibold text-slate-900">
                        {formatLedgerMoney(totals.vatTotal, draft.currency)}
                      </span>
                    </div>

                    <div className="flex justify-between pt-1.5 border-t border-slate-200 font-bold text-slate-900">
                      <span>Gross Total</span>
                      <span>
                        {formatLedgerMoney(
                          totals.grossInvoiceTotal,
                          draft.currency
                        )}
                      </span>
                    </div>

                    {totals.whtDeductionAmount > 0 && (
                      <div className="flex justify-between text-amber-700 font-semibold">
                        <span>Less WHT ({draft.whtRatePercent}%)</span>
                        <span>
                          -
                          {formatLedgerMoney(
                            totals.whtDeductionAmount,
                            draft.currency
                          )}
                        </span>
                      </div>
                    )}

                    {totals.retentionHoldbackAmount > 0 && (
                      <div className="flex justify-between text-amber-700 font-semibold">
                        <span>
                          Less Retention ({draft.options.retentionPercent}%)
                        </span>
                        <span>
                          -
                          {formatLedgerMoney(
                            totals.retentionHoldbackAmount,
                            draft.currency
                          )}
                        </span>
                      </div>
                    )}

                    <div
                      className="mt-2 px-3 py-2.5 rounded-lg flex items-center justify-between text-white font-extrabold"
                      style={{ backgroundColor: accentTheme.hexPrimary }}
                    >
                      <span>NET PAYABLE</span>
                      <span style={{ color: accentTheme.hexAccent }}>
                        {formatLedgerMoney(
                          totals.netPayableAmount,
                          draft.currency
                        )}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Statutory Footer */}
                <div className="pt-4 border-t border-slate-200 flex items-start gap-2.5 text-[11px] text-slate-500">
                  <ShieldCheck
                    className="w-4 h-4 shrink-0 mt-0.5"
                    style={{ color: accentTheme.hexPrimary }}
                  />
                  <div>
                    <div className="font-bold text-slate-800">
                      {regionSpec.eInvoiceAuthorityLabel}
                    </div>
                    <div className="leading-snug mt-0.5">
                      {regionSpec.statutoryFooterNote}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Recent Generated PDF Invoices */}
            {generatedHistory.length > 0 && (
              <div className="rounded-2xl bg-[#f8fafc] dark:bg-[#0b1424] border border-slate-200 dark:border-slate-800 overflow-hidden">
                <div className="px-5 py-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-900 dark:text-white">
                    Recent Generated Invoices
                  </span>
                  <span className="text-slate-500 dark:text-slate-400 tabular-nums">
                    {generatedHistory.length} saved
                  </span>
                </div>
                <div className="divide-y divide-slate-200 dark:divide-slate-800">
                  {generatedHistory.slice(0, 4).map((rec) => (
                    <div
                      key={rec.id}
                      className="px-5 py-3 flex items-center justify-between gap-3 text-xs"
                    >
                      <div className="min-w-0">
                        <div className="font-bold text-slate-900 dark:text-white truncate tabular-nums">
                          {rec.invoiceNumber} · {rec.buyerName}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                          {formatLedgerMoney(rec.netPayableAmount, rec.currency)}{' '}
                          · {rec.itemCount}{' '}
                          {rec.itemCount === 1 ? 'item' : 'items'}
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            if (rec.region !== selectedTaxRegion) {
                              skipNextRegionResetRef.current = true;
                              setSelectedTaxRegion(rec.region);
                            }
                            setSectorTemplateId(rec.sectorTemplateId);
                            setAccentThemeId(rec.draft.accentThemeId);
                            setSelectedEntryIds(
                              rec.draft.items
                                .map((item) => item.sourceEntryId)
                                .filter((id): id is string => Boolean(id))
                            );
                            setDraft(rec.draft);
                            setExportFeedback(
                              `Loaded ${rec.invoiceNumber} into editor.`
                            );
                          }}
                          className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-semibold text-slate-700 dark:text-slate-200 hover:border-[#0866FF] cursor-pointer"
                        >
                          Load
                        </button>
                        <button
                          type="button"
                          onClick={() => generateTaxCompliantInvoicePdf(rec.draft)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#0866FF] dark:bg-[#84cc16] text-white dark:text-[#0b1528] font-bold cursor-pointer"
                        >
                          <Download className="w-3 h-3" />
                          <span>PDF</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
