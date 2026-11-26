import React, { useState } from 'react';
import {
  X,
  Check,
  CheckCircle2,
  Building2,
  Link2,
  Palette,
  Loader2,
  Layers,
} from 'lucide-react';
import { TemplateItem } from '../types/marketplace';
import { CONNECTED_WORKSPACES } from '../data/mockData';

interface InstallModalProps {
  template: TemplateItem;
  onClose: () => void;
  onOpenCustomizerWithTemplate?: (templateId: string) => void;
}

const BACK_OFFICE_TOOLS = [
  {
    id: 'ledger',
    label: 'Chart of Accounts & General Ledger',
    badge: 'Active',
  },
  {
    id: 'inventory-pos',
    label: 'Stock Inventory & POS Till Bridge',
    badge: 'Auto-Sync',
  },
  {
    id: 'tax-compliance',
    label: 'Tax & Regulatory Compliance (FIRS / KRA eTIMS / SARS)',
    badge: 'Enabled',
  },
  {
    id: 'crm-payables',
    label: 'CRM, Payroll & Supplier Payables Ledger',
    badge: 'Back Office',
  },
];

export const InstallModal: React.FC<InstallModalProps> = ({
  template,
  onClose,
  onOpenCustomizerWithTemplate,
}) => {
  const [selectedWorkspaceId, setSelectedWorkspaceId] = useState<string>(CONNECTED_WORKSPACES[0].id);
  const [connectedTools, setConnectedTools] = useState<string[]>([
    'ledger',
    'inventory-pos',
    'tax-compliance',
    'crm-payables',
  ]);
  const [preserveData, setPreserveData] = useState<boolean>(true);
  const [createBackup, setCreateBackup] = useState<boolean>(true);

  const [installStep, setInstallStep] = useState<'configure' | 'installing' | 'success'>('configure');
  const [progressStage, setProgressStage] = useState<number>(0);
  const [statusMessage, setStatusMessage] = useState<string>(
    'Initializing MsmeBooks back-office connector...'
  );

  const selectedWorkspace =
    CONNECTED_WORKSPACES.find((w) => w.id === selectedWorkspaceId) || CONNECTED_WORKSPACES[0];

  const toggleBackOfficeTool = (toolId: string) => {
    setConnectedTools((prev) =>
      prev.includes(toolId) ? prev.filter((id) => id !== toolId) : [...prev, toolId]
    );
  };

  const handleStartInstallation = () => {
    setInstallStep('installing');
    setProgressStage(1);
    setStatusMessage('Verifying MsmeBooks workspace & back-office API tokens...');

    window.setTimeout(() => {
      setProgressStage(2);
      setStatusMessage('Binding POS inventory schemas, Chart of Accounts & tax routes...');
    }, 850);

    window.setTimeout(() => {
      setProgressStage(3);
      setStatusMessage('Syncing theme layout with MsmeBooks back-office tools...');
    }, 1700);

    window.setTimeout(() => {
      setProgressStage(4);
      setStatusMessage('Verifying webhooks & SSL endpoints...');
    }, 2500);

    window.setTimeout(() => {
      setProgressStage(5);
      setStatusMessage('Connected! Free theme & back-office bridge active.');
      setInstallStep('success');
    }, 3100);
  };

  const progressWidthClass =
    progressStage >= 5
      ? 'w-full'
      : progressStage === 4
      ? 'w-[90%]'
      : progressStage === 3
      ? 'w-[65%]'
      : progressStage === 2
      ? 'w-[35%]'
      : 'w-[15%]';

  const progressPercentLabel =
    progressStage >= 5
      ? '100%'
      : progressStage === 4
      ? '90%'
      : progressStage === 3
      ? '65%'
      : progressStage === 2
      ? '35%'
      : '15%';

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 animate-fade-in">
      <div className="bg-white dark:bg-[#0F172A] rounded-3xl shadow-2xl max-w-xl w-full overflow-hidden border border-slate-200 dark:border-slate-800 max-h-[92vh] flex flex-col">
        {/* Modal Top Header */}
        <div className="px-6 py-4 bg-slate-50 dark:bg-[#0B1120] border-b border-slate-200 dark:border-slate-800 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#0F52BA] text-white flex items-center justify-center">
              <Link2 className="w-4 h-4 text-[#84CC16]" />
            </div>
            <div>
              <h3 className="font-extrabold text-sm text-slate-900 dark:text-white">
                {template.isFree
                  ? 'Connect Free with MsmeBooks Back Office Tools'
                  : 'Connect Template to MsmeBooks Back Office'}
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Direct MsmeBooks Accounting, Inventory, Tax &amp; CRM Sync
              </p>
            </div>
          </div>

          {installStep !== 'installing' && (
            <button
              onClick={onClose}
              className="p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-800 cursor-pointer"
              aria-label="Close modal"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto flex-1">
          {/* STEP 1: CONFIGURE BACK OFFICE CONNECTION */}
          {installStep === 'configure' && (
            <div className="space-y-5">
              {/* Selected Template Banner */}
              <div className="p-3.5 bg-blue-50/70 dark:bg-blue-950/40 rounded-2xl border border-blue-200 dark:border-blue-800 flex items-center gap-3">
                <img
                  src={template.thumbnail}
                  alt={template.title}
                  className="w-14 h-14 rounded-xl object-cover border border-blue-200 dark:border-blue-700 shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#0F52BA] dark:text-[#84CC16]">
                    {template.isFree ? '100% Free Theme Connection' : 'Ready to Connect'}
                  </span>
                  <h4 className="text-xs font-bold text-slate-900 dark:text-white truncate">
                    {template.title}
                  </h4>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    v{template.version} • {template.industry}
                  </p>
                </div>
                <span className="text-xs font-black text-emerald-700 dark:text-[#84CC16] bg-emerald-100 dark:bg-emerald-950 px-2.5 py-0.5 rounded border border-emerald-200 dark:border-emerald-800 shrink-0">
                  {template.isFree ? 'Free Sync' : 'Eligible'}
                </span>
              </div>

              {/* Workspace Selection */}
              <div>
                <label className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider block mb-2">
                  1. Select MsmeBooks Tenant Workspace:
                </label>
                <div className="space-y-2">
                  {CONNECTED_WORKSPACES.map((ws) => (
                    <button
                      key={ws.id}
                      type="button"
                      onClick={() => setSelectedWorkspaceId(ws.id)}
                      className={`w-full p-3 rounded-xl border text-left flex items-center justify-between transition-all cursor-pointer ${
                        selectedWorkspaceId === ws.id
                          ? 'border-[#0F52BA] dark:border-blue-500 bg-blue-50/80 dark:bg-blue-950/50 ring-2 ring-blue-500/20 shadow-xs'
                          : 'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <Building2
                          className={`w-4 h-4 ${
                            selectedWorkspaceId === ws.id
                              ? 'text-[#0F52BA] dark:text-[#84CC16]'
                              : 'text-slate-400'
                          }`}
                        />
                        <div>
                          <p className="text-xs font-bold text-slate-900 dark:text-white">
                            {ws.name}
                          </p>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400">
                            {ws.country} • Current: {ws.currentTheme || 'Default'}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-200/70 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                          {ws.subscriptionPlan}
                        </span>
                        {selectedWorkspaceId === ws.id && (
                          <CheckCircle2 className="w-4 h-4 text-[#0F52BA] dark:text-[#84CC16]" />
                        )}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* MsmeBooks Back Office Tools Selection */}
              <div>
                <label className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider flex items-center gap-1.5 mb-2">
                  <Layers className="w-3.5 h-3.5 text-[#0F52BA] dark:text-[#84CC16]" />
                  <span>2. MsmeBooks Back Office Tools to Connect:</span>
                </label>
                <div className="p-3 bg-slate-50 dark:bg-slate-900/90 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2 text-xs">
                  {BACK_OFFICE_TOOLS.map((tool) => {
                    const checked = connectedTools.includes(tool.id);
                    return (
                      <label
                        key={tool.id}
                        className="flex items-center justify-between gap-2 text-slate-700 dark:text-slate-200 cursor-pointer py-0.5"
                      >
                        <span className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleBackOfficeTool(tool.id)}
                            className="rounded border-slate-300 text-[#0F52BA] focus:ring-[#0F52BA] cursor-pointer"
                          />
                          <span className="font-medium">{tool.label}</span>
                        </span>
                        <span
                          className={`font-semibold text-[11px] shrink-0 ${
                            checked
                              ? 'text-emerald-700 dark:text-[#84CC16]'
                              : 'text-slate-400'
                          }`}
                        >
                          {checked ? tool.badge : 'Skipped'}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* Safety Toggles */}
              <div className="space-y-2 pt-2 border-t border-slate-200/70 dark:border-slate-800">
                <label className="flex items-start gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={preserveData}
                    onChange={(e) => setPreserveData(e.target.checked)}
                    className="mt-0.5 rounded text-[#0F52BA] focus:ring-[#0F52BA]"
                  />
                  <div>
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                      Preserve existing products, customer accounts &amp; transaction records
                    </span>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      Safe back-office connection: links UI workflows without overwriting ledger history.
                    </p>
                  </div>
                </label>

                <label className="flex items-start gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={createBackup}
                    onChange={(e) => setCreateBackup(e.target.checked)}
                    className="mt-0.5 rounded text-[#0F52BA] focus:ring-[#0F52BA]"
                  />
                  <div>
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                      Create automatic snapshot backup of current theme
                    </span>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      Allows instant rollback in your MsmeBooks back-office settings.
                    </p>
                  </div>
                </label>
              </div>

              {/* Connect Trigger */}
              <div className="pt-2">
                <button
                  type="button"
                  onClick={handleStartInstallation}
                  className="w-full py-3.5 bg-[#0F52BA] hover:bg-[#0A3D91] text-white text-xs sm:text-sm font-black rounded-xl shadow-lg flex items-center justify-center gap-2 transition-all cursor-pointer"
                >
                  <Link2 className="w-4 h-4 text-[#84CC16]" />
                  <span>
                    {template.isFree
                      ? `Connect Free with ${selectedWorkspace.name} Back Office`
                      : `Confirm & Connect to ${selectedWorkspace.name}`}
                  </span>
                </button>
              </div>
            </div>
          )}

          {/* STEP 2: CONNECTING ANIMATION */}
          {installStep === 'installing' && (
            <div className="py-12 text-center space-y-6">
              <div className="w-16 h-16 rounded-2xl bg-blue-50 dark:bg-blue-950 text-[#0F52BA] dark:text-[#84CC16] flex items-center justify-center mx-auto shadow-inner">
                <Loader2 className="w-8 h-8 animate-spin" />
              </div>

              <div>
                <h4 className="text-base font-extrabold text-slate-900 dark:text-white">
                  Connecting to {selectedWorkspace.name} Back Office...
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-mono">
                  {statusMessage}
                </p>
              </div>

              {/* Progress Bar */}
              <div className="max-w-md mx-auto space-y-2">
                <div className="w-full bg-slate-100 dark:bg-slate-800 h-3 rounded-full overflow-hidden border border-slate-200 dark:border-slate-700">
                  <div
                    className={`h-full bg-gradient-to-r from-[#0F52BA] to-[#84CC16] transition-all duration-500 rounded-full ${progressWidthClass}`}
                  />
                </div>
                <div className="flex justify-between text-[11px] text-slate-400 font-mono">
                  <span>MsmeBooks Back-Office Bridge</span>
                  <span>{progressPercentLabel}</span>
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: SUCCESS CONFIRMATION */}
          {installStep === 'success' && (
            <div className="py-6 text-center space-y-6 animate-fade-in">
              <div className="w-16 h-16 rounded-2xl bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-[#84CC16] flex items-center justify-center mx-auto shadow-md">
                <CheckCircle2 className="w-10 h-10" />
              </div>

              <div>
                <span className="text-xs font-bold text-emerald-700 dark:text-[#84CC16] bg-emerald-50 dark:bg-emerald-950 px-3 py-1 rounded-full uppercase tracking-wider border border-emerald-200 dark:border-emerald-800">
                  Connected to Back Office
                </span>
                <h4 className="text-lg font-black text-slate-900 dark:text-white mt-2">
                  {template.title} is now linked!
                </h4>
                <p className="text-xs text-slate-600 dark:text-slate-300 max-w-sm mx-auto mt-1 leading-relaxed">
                  Connected free to{' '}
                  <strong className="text-slate-900 dark:text-white">
                    {selectedWorkspace.name}
                  </strong>{' '}
                  with {connectedTools.length} MsmeBooks back-office tools enabled.
                </p>
              </div>

              <div className="p-4 bg-slate-50 dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 text-left space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-500 dark:text-slate-400">Live URL:</span>
                  <span className="font-mono font-bold text-[#0F52BA] dark:text-[#84CC16]">
                    https://{selectedWorkspace.id.replace('ws-', '')}.msmebooks.store/
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-500 dark:text-slate-400">Synced Back Office:</span>
                  <span className="font-semibold text-slate-800 dark:text-slate-200">
                    Accounting, POS, Inventory &amp; Compliance
                  </span>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    if (onOpenCustomizerWithTemplate) {
                      onOpenCustomizerWithTemplate(template.id);
                    }
                  }}
                  className="flex-1 py-3 bg-[#0F52BA] hover:bg-[#0A3D91] text-white text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Palette className="w-4 h-4 text-[#84CC16]" />
                  <span>Customize in Theme Studio</span>
                </button>

                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 py-3 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 text-xs font-bold rounded-xl border border-slate-300 dark:border-slate-700 transition-colors cursor-pointer"
                >
                  Done / Return to Marketplace
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
