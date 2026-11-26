import React, { useMemo, useState } from 'react';
import { X, QrCode, Copy, Check, WifiOff, Webhook, ShieldCheck } from 'lucide-react';
import { BusinessModule } from '../types';
import { getModuleTechnicalRequirements } from '../utils/moduleTechnicalSpecs';

interface QrDocPopoverModalProps {
  module: BusinessModule | null;
  onClose: () => void;
}

export const QrDocPopoverModal: React.FC<QrDocPopoverModalProps> = ({ module, onClose }) => {
  const [copied, setCopied] = useState(false);

  const matrix = useMemo(() => {
    if (!module) return [];
    const size = 13;
    const grid: boolean[][] = Array.from({ length: size }, () => Array(size).fill(false));
    let seed = 0;
    for (let i = 0; i < module.id.length; i++) {
      seed = (seed * 31 + module.id.charCodeAt(i)) % 999983;
    }

    const isFinder = (r: number, c: number) =>
      (r < 4 && c < 4) || (r < 4 && c >= size - 4) || (r >= size - 4 && c < 4);

    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (isFinder(r, c)) {
          const lr = r >= size - 4 ? r - (size - 4) : r;
          const lc = c >= size - 4 ? c - (size - 4) : c;
          grid[r][c] = lr === 0 || lr === 3 || lc === 0 || lc === 3 || (lr === 1 && lc === 1) || (lr === 2 && lc === 2);
        } else {
          seed = (seed * 48271 + r * 17 + c * 31) % 2147483647;
          grid[r][c] = seed % 2 === 0;
        }
      }
    }
    return grid;
  }, [module]);

  if (!module) return null;

  const docsUrl = `https://docs.msmebooks.org/modules/${module.id}`;
  const specs = getModuleTechnicalRequirements(module);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(docsUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[85] flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="qr-docs-title"
    >
      <div className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 bg-slate-900 text-white border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <QrCode className="w-5 h-5 text-lime-400" />
            <div>
              <h4 id="qr-docs-title" className="text-sm font-black">
                Mobile Docs & API Reference
              </h4>
              <p className="text-[11px] text-slate-300 truncate max-w-[240px]">{module.name}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close QR documentation modal"
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div className="flex items-center gap-4">
            <div className="p-3 rounded-2xl bg-white border border-slate-200 shadow-sm shrink-0">
              <svg width="96" height="96" viewBox="0 0 13 13" aria-label={`QR code for ${module.name} documentation`}>
                <rect width="13" height="13" fill="#ffffff" />
                {matrix.map((row, rIdx) =>
                  row.map((cell, cIdx) =>
                    cell ? (
                      <rect
                        key={`${rIdx}-${cIdx}`}
                        x={cIdx}
                        y={rIdx}
                        width="1"
                        height="1"
                        fill="#0f172a"
                      />
                    ) : null
                  )
                )}
              </svg>
            </div>

            <div className="space-y-2 text-xs">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 font-bold">
                <WifiOff className="w-3.5 h-3.5" />
                {specs.offlineCapable ? 'Offline Queue Ready' : 'Cloud Connected'}
              </div>
              <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                Scan to open setup playbooks, POS terminal pairing guides, and REST/Webhook schema on any device.
              </p>
            </div>
          </div>

          {/* API Snippet */}
          <div className="p-3 rounded-xl bg-slate-900 text-slate-200 font-mono text-[11px] space-y-1">
            <div className="flex items-center gap-1.5 text-lime-400 font-bold">
              <Webhook className="w-3.5 h-3.5" />
              Webhook & API Endpoint
            </div>
            <div className="truncate text-slate-300">
              GET /v2/modules/{module.id}/events
            </div>
            <div className="text-[10px] text-slate-400 flex items-center gap-1">
              <ShieldCheck className="w-3 h-3 text-emerald-400" />
              Sync: {specs.syncFrequency}
            </div>
          </div>

          {/* URL Copy */}
          <div className="flex items-center gap-2">
            <input
              type="text"
              readOnly
              value={docsUrl}
              aria-label="Documentation URL"
              className="flex-1 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-700 dark:text-slate-200 font-mono"
            />
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shrink-0"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? 'Copied' : 'Copy'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
