import React, { useMemo, useState } from 'react';
import QRCode from 'qrcode';
import { QrCode, Smartphone, Copy, Check, Link2 } from 'lucide-react';
import { TemplateItem } from '../types/marketplace';

interface TemplateQrCardProps {
  template: TemplateItem;
}

export const TemplateQrCard: React.FC<TemplateQrCardProps> = ({ template }) => {
  const [qrMode, setQrMode] = useState<'install' | 'page'>('install');
  const [copiedUrl, setCopiedUrl] = useState<boolean>(false);

  const targetUrl = useMemo(() => {
    const base =
      typeof window !== 'undefined'
        ? `${window.location.origin}${window.location.pathname || '/'}`
        : 'https://marketplace.msmebooks.africa/';
    const cleanBase = base.endsWith('/') ? base.slice(0, -1) : base;
    return qrMode === 'install'
      ? `${cleanBase}/?install=${encodeURIComponent(template.slug)}`
      : `${cleanBase}/?template=${encodeURIComponent(template.slug)}`;
  }, [qrMode, template.slug]);

  const { qrPathData, viewBoxSize } = useMemo(() => {
    try {
      const qr = QRCode.create(targetUrl, { errorCorrectionLevel: 'M' });
      const size = qr.modules.size;
      const data = qr.modules.data;
      const parts: string[] = [];
      const pad = 2;

      for (let r = 0; r < size; r += 1) {
        for (let c = 0; c < size; c += 1) {
          if (data[r * size + c]) {
            parts.push(`M${c + pad} ${r + pad}h1v1h-1z`);
          }
        }
      }

      return {
        qrPathData: parts.join(''),
        viewBoxSize: size + pad * 2,
      };
    } catch {
      return {
        qrPathData: '',
        viewBoxSize: 29,
      };
    }
  }, [targetUrl]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(targetUrl);
      setCopiedUrl(true);
      window.setTimeout(() => setCopiedUrl(false), 1800);
    } catch {
      setCopiedUrl(false);
    }
  };

  return (
    <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-[#1E293B]/75 border border-slate-200 dark:border-slate-700 flex flex-col sm:flex-row items-center gap-3.5">
      {/* Crisp Vector QR SVG */}
      <div className="w-24 h-24 rounded-xl bg-white p-1.5 border border-slate-200 shadow-2xs shrink-0 flex items-center justify-center">
        {qrPathData ? (
          <svg
            viewBox={`0 0 ${viewBoxSize} ${viewBoxSize}`}
            className="w-full h-full"
            role="img"
            aria-label={`QR Code for ${template.title} ${qrMode === 'install' ? 'Quick Install' : 'Product URL'}`}
          >
            <rect width={viewBoxSize} height={viewBoxSize} fill="#ffffff" />
            <path d={qrPathData} fill="#0F172A" />
          </svg>
        ) : (
          <QrCode className="w-12 h-12 text-slate-700" />
        )}
      </div>

      <div className="min-w-0 flex-1 space-y-2 text-center sm:text-left">
        <div className="flex flex-wrap items-center justify-center sm:justify-between gap-2">
          <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-slate-900 dark:text-white">
            <Smartphone className="w-3.5 h-3.5 text-[#0F52BA] dark:text-[#84CC16]" />
            <span>Mobile Quick Install QR</span>
          </div>

          <div className="inline-flex items-center p-0.5 rounded-lg bg-slate-200/80 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-[10px] font-bold">
            <button
              type="button"
              onClick={() => setQrMode('install')}
              className={`px-2 py-0.5 rounded-md cursor-pointer transition-colors ${
                qrMode === 'install'
                  ? 'bg-white dark:bg-[#0F52BA] text-[#0F52BA] dark:text-white shadow-2xs'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              Quick Install
            </button>
            <button
              type="button"
              onClick={() => setQrMode('page')}
              className={`px-2 py-0.5 rounded-md cursor-pointer transition-colors ${
                qrMode === 'page'
                  ? 'bg-white dark:bg-[#0F52BA] text-[#0F52BA] dark:text-white shadow-2xs'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              Product URL
            </button>
          </div>
        </div>

        <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
          Scan with your phone camera to{' '}
          {qrMode === 'install'
            ? 'launch 1-Click Workspace Install on mobile or tablet.'
            : 'open this template product page directly.'}
        </p>

        <div className="flex items-center gap-1.5">
          <div className="flex-1 min-w-0 px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 flex items-center gap-1.5 text-[10px] font-mono text-slate-600 dark:text-slate-300 truncate">
            <Link2 className="w-3 h-3 text-[#0F52BA] dark:text-[#84CC16] shrink-0" />
            <span className="truncate">{targetUrl}</span>
          </div>
          <button
            type="button"
            onClick={handleCopy}
            className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 text-[10px] font-bold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1 shrink-0 cursor-pointer"
          >
            {copiedUrl ? (
              <>
                <Check className="w-3 h-3 text-emerald-600" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3 h-3" />
                <span>Copy</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
