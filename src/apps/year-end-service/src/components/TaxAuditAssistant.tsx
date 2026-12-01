import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  Bot,
  CheckCircle2,
  FileWarning,
  Loader2,
  Plus,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Wrench,
  X,
} from 'lucide-react';
import {
  AuditAccountingEntry,
  formatLedgerMoney,
  INITIAL_AUDIT_LEDGER_ENTRIES,
  TaxAuditFinding,
  TaxAuditScanResult,
} from '../data/taxAuditLedger';
import { TaxRegionCode, TaxRegionProfile } from '../data/regionalTaxLaws';
import { useTaxRegion } from '../context/TaxRegionContext';
import { useComplianceAlerts } from '../context/ComplianceAlertContext';
import {
  PREFERENCE_STORAGE_KEYS,
  readStorage,
  writeStorage,
} from '../utils/storage';

interface TaxAuditAssistantProps {
  regionProfile: TaxRegionProfile;
}

function loadStoredLedger(): AuditAccountingEntry[] {
  const raw = readStorage(PREFERENCE_STORAGE_KEYS.taxAuditLedger);
  if (!raw) return INITIAL_AUDIT_LEDGER_ENTRIES;
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed as AuditAccountingEntry[];
    }
  } catch {
    // Ignore parse errors
  }
  return INITIAL_AUDIT_LEDGER_ENTRIES;
}

export const TaxAuditAssistant: React.FC<TaxAuditAssistantProps> = ({
  regionProfile,
}) => {
  const { openAssistantWithTaxTopic } = useTaxRegion();
  const { canEditCompliance } = useComplianceAlerts();

  const [ledgerEntries, setLedgerEntries] =
    useState<AuditAccountingEntry[]>(loadStoredLedger);
  const [scanResultsByRegion, setScanResultsByRegion] = useState<
    Partial<Record<TaxRegionCode, TaxAuditScanResult>>
  >({});
  const [isScanning, setIsScanning] = useState(false);
  const [scanError, setScanError] = useState<string | null>(null);
  const [isAddEntryOpen, setIsAddEntryOpen] = useState(false);

  // Add Entry form state
  const [newVendor, setNewVendor] = useState('');
  const [newVendorTin, setNewVendorTin] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [newCategory, setNewCategory] = useState('Professional Services');
  const [newNetAmount, setNewNetAmount] = useState('120000');
  const [newVatRate, setNewVatRate] = useState('0');
  const [newWhtRate, setNewWhtRate] = useState('0');
  const [newHasReceipt, setNewHasReceipt] = useState(false);
  const [newEInvoiceRef, setNewEInvoiceRef] = useState('');

  useEffect(() => {
    writeStorage(
      PREFERENCE_STORAGE_KEYS.taxAuditLedger,
      JSON.stringify(ledgerEntries)
    );
    window.dispatchEvent(new Event('msmebooks-ledger-updated'));
  }, [ledgerEntries]);

  useEffect(() => {
    setScanError(null);
  }, [regionProfile.code]);

  const regionEntries = useMemo(
    () =>
      ledgerEntries.filter((entry) => entry.region === regionProfile.code),
    [ledgerEntries, regionProfile.code]
  );

  const activeScanResult = scanResultsByRegion[regionProfile.code] ?? null;

  const findingsMap = useMemo(() => {
    const map: Record<string, TaxAuditFinding> = {};
    if (activeScanResult) {
      for (const finding of activeScanResult.findings) {
        map[finding.entryId] = finding;
      }
    }
    return map;
  }, [activeScanResult]);

  const fixableEntries = useMemo(() => {
    return regionEntries.filter((entry) => {
      const finding = findingsMap[entry.id];
      return (
        finding &&
        finding.severity !== 'ok' &&
        !entry.remediated
      );
    });
  }, [regionEntries, findingsMap]);

  const scanStats = useMemo(() => {
    let critical = 0;
    let warning = 0;
    let clean = 0;
    let corrected = 0;

    for (const entry of regionEntries) {
      if (entry.remediated) {
        corrected += 1;
        continue;
      }
      const f = findingsMap[entry.id];
      if (!f) continue;
      if (f.severity === 'critical') critical += 1;
      else if (f.severity === 'warning') warning += 1;
      else clean += 1;
    }

    return { critical, warning, clean, corrected };
  }, [regionEntries, findingsMap]);

  const handleRunAuditScan = async () => {
    if (regionEntries.length === 0) return;
    setIsScanning(true);
    setScanError(null);

    try {
      const response = await fetch('/api/tax-audit/scan', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          regionCode: regionProfile.code,
          regionCountry: regionProfile.country,
          authority: regionProfile.authorityFull,
          portalName: regionProfile.portalName,
          vatRule: regionProfile.vatRate,
          citRule: regionProfile.citStandard,
          entries: regionEntries,
        }),
      });

      const payload = await response.json().catch(() => null);
      if (!response.ok || !payload) {
        throw new Error(
          payload?.error ||
            `Audit scan failed with status ${response.status}.`
        );
      }

      setScanResultsByRegion((prev) => ({
        ...prev,
        [regionProfile.code]: payload as TaxAuditScanResult,
      }));
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : 'Unable to reach the AI Tax Audit service.';
      setScanError(message);
    } finally {
      setIsScanning(false);
    }
  };

  const applyCorrectionToEntry = (
    entry: AuditAccountingEntry,
    finding: TaxAuditFinding
  ): AuditAccountingEntry => {
    const patch = finding.suggestedPatch || {};
    const nextVatRate =
      typeof patch.vatRatePercent === 'number'
        ? patch.vatRatePercent
        : entry.vatRatePercent;
    const nextVatAmount =
      typeof patch.vatAmount === 'number'
        ? Math.round(patch.vatAmount * 100) / 100
        : typeof patch.vatRatePercent === 'number'
        ? Math.round(entry.netAmount * (patch.vatRatePercent / 100) * 100) / 100
        : entry.vatAmount;

    const nextWhtRate =
      typeof patch.whtRatePercent === 'number'
        ? patch.whtRatePercent
        : entry.whtRatePercent;
    const nextWhtAmount =
      typeof patch.whtAmount === 'number'
        ? Math.round(patch.whtAmount * 100) / 100
        : typeof patch.whtRatePercent === 'number'
        ? Math.round(entry.netAmount * (patch.whtRatePercent / 100) * 100) / 100
        : entry.whtAmount;

    return {
      ...entry,
      vatRatePercent: nextVatRate,
      vatAmount: nextVatAmount,
      whtRatePercent: nextWhtRate,
      whtAmount: nextWhtAmount,
      category: patch.category || entry.category,
      eInvoiceRef: patch.eInvoiceRef || entry.eInvoiceRef,
      receiptRef: patch.receiptRef || entry.receiptRef,
      documentationRequested:
        patch.markReceiptRequested === true
          ? true
          : entry.documentationRequested,
      auditNote:
        patch.auditNote ||
        `Remediated: ${finding.title} (${finding.statuteHint})`,
      remediated: true,
    };
  };

  const handleApplySingleCorrection = (entryId: string) => {
    if (!canEditCompliance) return;
    const finding = findingsMap[entryId];
    if (!finding) return;
    setLedgerEntries((prev) =>
      prev.map((entry) =>
        entry.id === entryId ? applyCorrectionToEntry(entry, finding) : entry
      )
    );
  };

  const handleApplyAllCorrections = () => {
    if (!canEditCompliance) return;
    setLedgerEntries((prev) =>
      prev.map((entry) => {
        if (entry.region !== regionProfile.code || entry.remediated) {
          return entry;
        }
        const finding = findingsMap[entry.id];
        if (!finding || finding.severity === 'ok') {
          return entry;
        }
        return applyCorrectionToEntry(entry, finding);
      })
    );
  };

  const handleResetRegionLedger = () => {
    if (!canEditCompliance) return;
    const defaultForRegion = INITIAL_AUDIT_LEDGER_ENTRIES.filter(
      (item) => item.region === regionProfile.code
    );
    setLedgerEntries((prev) => [
      ...prev.filter((item) => item.region !== regionProfile.code),
      ...defaultForRegion,
    ]);
    setScanResultsByRegion((prev) => {
      const next = { ...prev };
      delete next[regionProfile.code];
      return next;
    });
    setScanError(null);
  };

  const handleAddCustomEntry = (event: React.FormEvent) => {
    event.preventDefault();
    if (!canEditCompliance) return;
    const net = Math.max(0, Number(newNetAmount) || 0);
    const vatRate = Math.max(0, Number(newVatRate) || 0);
    const whtRate = Math.max(0, Number(newWhtRate) || 0);
    if (!newVendor.trim() || !newDescription.trim() || net <= 0) {
      return;
    }

    const todayISO = new Date().toISOString().slice(0, 10);
    const customEntry: AuditAccountingEntry = {
      id: `${regionProfile.code.toLowerCase()}-custom-${Date.now()}`,
      region: regionProfile.code,
      date: todayISO,
      vendor: newVendor.trim(),
      vendorTin: newVendorTin.trim(),
      description: newDescription.trim(),
      category: newCategory.trim() || 'Operating Expense',
      entryType: 'expense',
      netAmount: net,
      vatRatePercent: vatRate,
      vatAmount: Math.round(net * (vatRate / 100) * 100) / 100,
      whtRatePercent: whtRate,
      whtAmount: Math.round(net * (whtRate / 100) * 100) / 100,
      currency: regionProfile.currency,
      hasReceipt: newHasReceipt,
      receiptRef: newHasReceipt ? `MAN-${String(Date.now()).slice(-4)}` : undefined,
      eInvoiceRef: newEInvoiceRef.trim() || undefined,
    };

    setLedgerEntries((prev) => [customEntry, ...prev]);
    setNewVendor('');
    setNewVendorTin('');
    setNewDescription('');
    setNewEInvoiceRef('');
    setIsAddEntryOpen(false);
    // Clear stale scan result so user sees entry is ready for fresh AI scan
    setScanResultsByRegion((prev) => {
      const next = { ...prev };
      delete next[regionProfile.code];
      return next;
    });
  };

  const renderSeverityLabel = (
    entry: AuditAccountingEntry,
    finding?: TaxAuditFinding
  ) => {
    if (entry.remediated) {
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 dark:text-[#84cc16]">
          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
          <span>Correction Applied</span>
        </span>
      );
    }
    if (!finding) {
      return (
        <span className="text-xs font-medium text-slate-400 dark:text-slate-500">
          Pending AI scan
        </span>
      );
    }
    if (finding.severity === 'critical') {
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-red-700 dark:text-red-400">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
          <span>Critical Discrepancy</span>
        </span>
      );
    }
    if (finding.severity === 'warning') {
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-700 dark:text-amber-400">
          <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
          <span>Missing Docs / Warning</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 dark:text-[#84cc16]">
        <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
        <span>Audit Verified</span>
      </span>
    );
  };

  return (
    <div
      id="ai-tax-audit-assistant"
      className="mt-8 rounded-2xl bg-white dark:bg-[#0b1424] border border-slate-200 dark:border-slate-800 overflow-hidden"
    >
      {/* Header */}
      <div className="p-6 sm:p-8 border-b border-slate-200 dark:border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="max-w-2xl">
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#0866FF] dark:text-[#84cc16] mb-2">
            <Sparkles className="w-4 h-4 shrink-0" />
            <span>AI-Powered Tax Audit Assistant</span>
            <span aria-hidden="true" className="text-slate-400">
              ·
            </span>
            <span className="text-slate-500 dark:text-slate-400 font-medium">
              {regionProfile.flag} {regionProfile.country} (
              {regionProfile.authorityShort})
            </span>
          </div>

          <h3 className="text-xl sm:text-2xl font-extrabold text-[#0b1528] dark:text-white font-display text-balance">
            Scan Recent Accounting Entries for Discrepancies &amp; Missing Documentation
          </h3>

          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed mt-1.5">
            Audits recent {regionProfile.country} invoices and expenses against{' '}
            {regionProfile.authorityFull} rules ({regionProfile.vatRate}) to
            catch tax rate errors, omitted WHT, and missing e-invoices or
            receipts with 1-click corrections.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            disabled={!canEditCompliance}
            onClick={() => setIsAddEntryOpen((prev) => !prev)}
            title={
              canEditCompliance
                ? 'Log a new accounting entry'
                : 'View Only permission: ledger edits disabled'
            }
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#0d1728] border border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 text-xs font-semibold text-slate-700 dark:text-slate-200 transition-colors whitespace-nowrap cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Entry</span>
          </button>

          <button
            type="button"
            onClick={handleResetRegionLedger}
            disabled={isScanning || !canEditCompliance}
            title={
              canEditCompliance
                ? 'Reset ledger to demo baseline'
                : 'View Only permission: ledger edits disabled'
            }
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#0d1728] border border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 text-xs font-semibold text-slate-600 dark:text-slate-300 transition-colors whitespace-nowrap cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Ledger</span>
          </button>

          <button
            id="run-ai-tax-audit-btn"
            type="button"
            onClick={handleRunAuditScan}
            disabled={isScanning || regionEntries.length === 0}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0866FF] dark:bg-[#84cc16] hover:bg-[#0652CC] dark:hover:bg-[#9ae620] text-white dark:text-[#0b1528] text-xs font-bold transition-colors whitespace-nowrap cursor-pointer disabled:opacity-60"
          >
            {isScanning ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Scanning {regionEntries.length} Entries...</span>
              </>
            ) : (
              <>
                <Bot className="w-4 h-4" />
                <span>
                  {activeScanResult ? 'Re-Run AI Tax Audit' : 'Run AI Tax Audit'}
                </span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Add Custom Accounting Entry Drawer */}
      {isAddEntryOpen && (
        <form
          onSubmit={handleAddCustomEntry}
          className="px-6 py-5 bg-slate-50/70 dark:bg-[#08101f] border-b border-slate-200 dark:border-slate-800 space-y-4"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="text-xs font-bold text-slate-900 dark:text-white">
              Log Accounting Entry ({regionProfile.currency}) for AI Audit
            </div>
            <button
              type="button"
              onClick={() => setIsAddEntryOpen(false)}
              aria-label="Close new accounting entry form"
              className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                Vendor / Counterparty
              </label>
              <input
                type="text"
                required
                value={newVendor}
                onChange={(e) => setNewVendor(e.target.value)}
                placeholder="e.g. Apex Logistics Ltd"
                className="w-full px-3 py-2 text-xs rounded-lg bg-white dark:bg-[#0b1424] border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#84cc16]/50"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                Description
              </label>
              <input
                type="text"
                required
                value={newDescription}
                onChange={(e) => setNewDescription(e.target.value)}
                placeholder="e.g. Q4 consulting retainer"
                className="w-full px-3 py-2 text-xs rounded-lg bg-white dark:bg-[#0b1424] border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#84cc16]/50"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                Category
              </label>
              <input
                type="text"
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-lg bg-white dark:bg-[#0b1424] border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#84cc16]/50"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                Vendor TIN / Tax PIN (optional)
              </label>
              <input
                type="text"
                value={newVendorTin}
                onChange={(e) => setNewVendorTin(e.target.value)}
                placeholder="Leave blank to test missing TIN"
                className="w-full px-3 py-2 text-xs rounded-lg bg-white dark:bg-[#0b1424] border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#84cc16]/50"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                Net Amount ({regionProfile.currency})
              </label>
              <input
                type="number"
                min="1"
                step="any"
                required
                value={newNetAmount}
                onChange={(e) => setNewNetAmount(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-lg bg-white dark:bg-[#0b1424] border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 tabular-nums focus:outline-none focus:ring-2 focus:ring-[#84cc16]/50"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                VAT Applied (%)
              </label>
              <input
                type="number"
                min="0"
                step="0.1"
                value={newVatRate}
                onChange={(e) => setNewVatRate(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-lg bg-white dark:bg-[#0b1424] border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 tabular-nums focus:outline-none focus:ring-2 focus:ring-[#84cc16]/50"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                WHT Applied (%)
              </label>
              <input
                type="number"
                min="0"
                step="0.1"
                value={newWhtRate}
                onChange={(e) => setNewWhtRate(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-lg bg-white dark:bg-[#0b1424] border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 tabular-nums focus:outline-none focus:ring-2 focus:ring-[#84cc16]/50"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                e-Invoice Ref (optional)
              </label>
              <input
                type="text"
                value={newEInvoiceRef}
                onChange={(e) => setNewEInvoiceRef(e.target.value)}
                placeholder="e.g. CU / EBM2 / ETA UUID"
                className="w-full px-3 py-2 text-xs rounded-lg bg-white dark:bg-[#0b1424] border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#84cc16]/50"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={newHasReceipt}
                onChange={(e) => setNewHasReceipt(e.target.checked)}
                className="rounded border-slate-300 text-[#0866FF] focus:ring-[#84cc16]"
              />
              <span>Tax receipt / supplier invoice attached</span>
            </label>

            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-[#0866FF] dark:bg-[#84cc16] text-white dark:text-[#0b1528] text-xs font-bold hover:bg-[#0652CC] dark:hover:bg-[#9ae620] transition-colors cursor-pointer"
            >
              Add Entry to Ledger
            </button>
          </div>
        </form>
      )}

      {/* Error State (explicit upstream propagation, never masked) */}
      {scanError && (
        <div
          role="alert"
          className="px-6 py-4 bg-red-50/70 dark:bg-red-950/30 border-b border-red-200 dark:border-red-900/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <div className="flex items-start gap-2.5 text-xs text-red-800 dark:text-red-300">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <div>
              <div className="font-bold">AI Tax Audit Scan Interrupted</div>
              <p className="mt-0.5 leading-relaxed">{scanError}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleRunAuditScan}
            className="px-3.5 py-2 rounded-xl bg-red-700 hover:bg-red-800 text-white text-xs font-bold transition-colors whitespace-nowrap self-start sm:self-center cursor-pointer"
          >
            Retry Scan
          </button>
        </div>
      )}

      {/* Executive Audit Summary Strip (Post-Scan) */}
      {activeScanResult && !isScanning && (
        <div className="px-6 py-4 bg-slate-50/70 dark:bg-[#08101f] border-b border-slate-200 dark:border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1 flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs">
              <span
                className={`font-bold ${
                  fixableEntries.length === 0
                    ? 'text-emerald-700 dark:text-[#84cc16]'
                    : activeScanResult.auditRiskLevel === 'high'
                    ? 'text-red-700 dark:text-red-400'
                    : 'text-amber-700 dark:text-amber-400'
                }`}
              >
                {fixableEntries.length === 0
                  ? 'Audit Clean · All Flagged Items Resolved'
                  : `Audit Risk: ${activeScanResult.auditRiskLevel.toUpperCase()}`}
              </span>
              <span aria-hidden="true" className="text-slate-400">
                ·
              </span>
              <span className="text-slate-600 dark:text-slate-300 tabular-nums">
                {scanStats.critical} Critical · {scanStats.warning} Warnings ·{' '}
                {scanStats.corrected} Corrected · {scanStats.clean} Clean
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
              {activeScanResult.overallSummary}
            </p>
          </div>

          {fixableEntries.length > 0 && (
            <button
              type="button"
              disabled={!canEditCompliance}
              onClick={handleApplyAllCorrections}
              title={
                canEditCompliance
                  ? 'Apply all suggested corrections'
                  : 'View Only role: Edit permission required to apply corrections'
              }
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-700 dark:bg-[#84cc16] hover:bg-emerald-800 dark:hover:bg-[#9ae620] text-white dark:text-[#0b1528] text-xs font-bold transition-colors whitespace-nowrap self-start lg:self-center cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
            >
              <Wrench className="w-3.5 h-3.5" />
              <span>Apply All Corrections ({fixableEntries.length})</span>
            </button>
          )}
        </div>
      )}

      {/* Loading Skeleton State */}
      {isScanning ? (
        <div className="divide-y divide-slate-200 dark:divide-slate-800">
          {regionEntries.map((entry) => (
            <div
              key={entry.id}
              className="px-6 py-4 grid grid-cols-1 lg:grid-cols-12 gap-4 items-center"
            >
              <div className="lg:col-span-5 space-y-2">
                <div className="h-3 w-40 rounded bg-slate-200 dark:bg-slate-800 animate-pulse" />
                <div className="h-4 w-64 rounded bg-slate-200 dark:bg-slate-800 animate-pulse" />
              </div>
              <div className="lg:col-span-3 space-y-2">
                <div className="h-3 w-32 rounded bg-slate-200 dark:bg-slate-800 animate-pulse" />
                <div className="h-3 w-24 rounded bg-slate-200 dark:bg-slate-800 animate-pulse" />
              </div>
              <div className="lg:col-span-4 space-y-2">
                <div className="h-3 w-48 rounded bg-slate-200 dark:bg-slate-800 animate-pulse" />
                <div className="h-3 w-36 rounded bg-slate-200 dark:bg-slate-800 animate-pulse" />
              </div>
            </div>
          ))}
        </div>
      ) : regionEntries.length === 0 ? (
        <div className="p-10 text-center space-y-3">
          <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
            No recent accounting entries logged for {regionProfile.country}.
          </p>
          <button
            type="button"
            onClick={handleResetRegionLedger}
            className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-bold text-slate-800 dark:text-slate-100 cursor-pointer"
          >
            Load Sample {regionProfile.country} Entries
          </button>
        </div>
      ) : (
        <div className="divide-y divide-slate-200 dark:divide-slate-800">
          {/* Desktop Column Headings */}
          <div className="hidden lg:grid lg:grid-cols-12 gap-4 px-6 py-3 text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 bg-slate-50/40 dark:bg-[#091222]">
            <div className="col-span-4">Recent Ledger Entry &amp; Docs</div>
            <div className="col-span-3">Tax Breakdown (Net / VAT / WHT)</div>
            <div className="col-span-5">AI Audit Finding &amp; Instant Correction</div>
          </div>

          {regionEntries.map((entry) => {
            const finding = findingsMap[entry.id];
            const showFixButton =
              finding && finding.severity !== 'ok' && !entry.remediated;

            return (
              <div
                key={entry.id}
                className="px-6 py-4 grid grid-cols-1 lg:grid-cols-12 gap-4 items-start hover:bg-slate-50/60 dark:hover:bg-slate-800/25 transition-colors"
              >
                {/* Col 1: Ledger Entry & Documentation Metadata */}
                <div className="lg:col-span-4 min-w-0">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500 dark:text-slate-400 tabular-nums mb-1">
                    <span>{entry.date}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-semibold text-[#0866FF] dark:text-[#38bdf8]">
                      {entry.category}
                    </span>
                  </div>

                  <div className="text-sm font-bold text-slate-900 dark:text-white">
                    {entry.vendor}
                  </div>
                  <div className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                    {entry.description}
                  </div>

                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] mt-1.5">
                    <span
                      className={
                        entry.hasReceipt
                          ? 'text-slate-500 dark:text-slate-400'
                          : entry.documentationRequested
                          ? 'text-amber-700 dark:text-amber-400 font-semibold'
                          : 'text-red-700 dark:text-red-400 font-semibold'
                      }
                    >
                      {entry.hasReceipt
                        ? `Receipt: ${entry.receiptRef || 'Attached'}`
                        : entry.documentationRequested
                        ? 'Receipt: Vendor Request Logged'
                        : 'Missing Receipt'}
                    </span>
                    <span aria-hidden="true" className="text-slate-400">
                      ·
                    </span>
                    <span
                      className={
                        entry.vendorTin
                          ? 'text-slate-500 dark:text-slate-400 tabular-nums'
                          : 'text-amber-700 dark:text-amber-400 font-semibold'
                      }
                    >
                      {entry.vendorTin
                        ? `TIN: ${entry.vendorTin}`
                        : 'Missing Vendor TIN'}
                    </span>
                    {entry.eInvoiceRef !== undefined && (
                      <>
                        <span aria-hidden="true" className="text-slate-400">
                          ·
                        </span>
                        <span
                          className={
                            entry.eInvoiceRef
                              ? 'text-slate-500 dark:text-slate-400 tabular-nums'
                              : 'text-amber-700 dark:text-amber-400 font-semibold'
                          }
                        >
                          {entry.eInvoiceRef
                            ? `e-Inv: ${entry.eInvoiceRef}`
                            : 'Missing e-Invoice Ref'}
                        </span>
                      </>
                    )}
                  </div>
                </div>

                {/* Col 2: Tax Breakdown */}
                <div className="lg:col-span-3 text-xs space-y-1 tabular-nums">
                  <div className="flex items-center justify-between lg:justify-start lg:gap-2">
                    <span className="text-slate-500 dark:text-slate-400">
                      Net:
                    </span>
                    <span className="font-bold text-slate-900 dark:text-white">
                      {formatLedgerMoney(entry.netAmount, entry.currency)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between lg:justify-start lg:gap-2">
                    <span className="text-slate-500 dark:text-slate-400">
                      VAT ({entry.vatRatePercent}%):
                    </span>
                    <span className="font-semibold text-slate-800 dark:text-slate-200">
                      {formatLedgerMoney(entry.vatAmount, entry.currency)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between lg:justify-start lg:gap-2">
                    <span className="text-slate-500 dark:text-slate-400">
                      WHT ({entry.whtRatePercent}%):
                    </span>
                    <span className="font-semibold text-slate-800 dark:text-slate-200">
                      {formatLedgerMoney(entry.whtAmount, entry.currency)}
                    </span>
                  </div>
                </div>

                {/* Col 3: AI Audit Finding & Instant Correction */}
                <div className="lg:col-span-5 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    {renderSeverityLabel(entry, finding)}
                    {finding && (
                      <span className="text-[11px] text-slate-400 dark:text-slate-500">
                        {finding.statuteHint}
                      </span>
                    )}
                  </div>

                  {entry.remediated && entry.auditNote ? (
                    <div className="text-xs text-emerald-800 dark:text-emerald-300 leading-relaxed">
                      {entry.auditNote}
                    </div>
                  ) : finding ? (
                    <div className="space-y-1">
                      <div className="text-xs font-bold text-slate-900 dark:text-white">
                        {finding.title}
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                        {finding.explanation}
                      </p>
                    </div>
                  ) : (
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Click &ldquo;Run AI Tax Audit&rdquo; above to scan this
                      entry against {regionProfile.authorityShort} rules.
                    </p>
                  )}

                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    {showFixButton && (
                      <button
                        type="button"
                        disabled={!canEditCompliance}
                        onClick={() => handleApplySingleCorrection(entry.id)}
                        title={
                          canEditCompliance
                            ? 'Apply suggested tax correction'
                            : 'View Only role: Edit permission required to apply corrections'
                        }
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0866FF] dark:bg-[#84cc16] hover:bg-[#0652CC] dark:hover:bg-[#9ae620] text-white dark:text-[#0b1528] text-xs font-bold transition-colors whitespace-nowrap cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
                      >
                        <Wrench className="w-3.5 h-3.5" />
                        <span>
                          {finding.correctionLabel || 'Apply Instant Correction'}
                        </span>
                      </button>
                    )}

                    {finding && (
                      <button
                        type="button"
                        onClick={() =>
                          openAssistantWithTaxTopic(
                            regionProfile.code,
                            `Explain ${regionProfile.authorityShort} tax treatment for: ${entry.description} (${finding.title})`,
                            'ai'
                          )
                        }
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#0866FF] dark:text-[#38bdf8] hover:underline whitespace-nowrap cursor-pointer"
                      >
                        <FileWarning className="w-3 h-3" />
                        <span>Review rule in Assistant</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
