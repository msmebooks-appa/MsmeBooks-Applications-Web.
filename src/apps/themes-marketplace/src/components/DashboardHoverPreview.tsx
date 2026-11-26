import React, { useEffect, useState } from 'react';
import { Activity, BarChart3, CheckCircle2, Film, Layers, ShoppingBag, TrendingUp } from 'lucide-react';
import { TemplateItem, CurrencyCode } from '../types/marketplace';
import { formatCurrency } from '../utils/currency';

interface DashboardHoverPreviewProps {
  template: TemplateItem;
  selectedCurrency: CurrencyCode;
  isActive: boolean;
}

/**
 * Displays a crisp 3-second looping animated dashboard preview (GIF-style snapshot)
 * tailored to the hovered TemplateCard without opening the full LiveDemoModal.
 */
export const DashboardHoverPreview: React.FC<DashboardHoverPreviewProps> = ({
  template,
  selectedCurrency,
  isActive,
}) => {
  const [frame, setFrame] = useState<number>(0);

  useEffect(() => {
    if (!isActive) {
      setFrame(0);
      return;
    }

    // 3-second cycle split into 3 distinct 1-second animated dashboard frames
    const interval = setInterval(() => {
      setFrame((prev) => (prev + 1) % 3);
    }, 1000);

    return () => clearInterval(interval);
  }, [isActive]);

  if (!isActive) return null;

  const brandColor = template.customizableOptions?.defaultBrandColor || '#0F52BA';
  const accentColor = template.customizableOptions?.accentColor || '#84CC16';
  const moduleLabel = template.compatibleModules[0]?.replace('MsmeBooks ', '') || 'Workspace';

  const revenueSample = template.isFree ? 2450 : template.priceUSD * 48;
  const barHeights =
    frame === 0
      ? [38, 62, 48, 84, 70, 92]
      : frame === 1
      ? [54, 78, 66, 95, 82, 88]
      : [46, 85, 74, 68, 94, 98];

  return (
    <div className="absolute inset-0 z-10 bg-slate-950/92 backdrop-blur-xs flex flex-col justify-between p-2.5 text-white animate-fade-in pointer-events-none select-none">
      {/* Top 3-second GIF HUD Header */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-slate-900/90 border border-slate-700/80 text-[10px] font-bold text-slate-200">
          <span className="w-1.5 h-1.5 rounded-full bg-lime-400 animate-ping" />
          <Film className="w-3 h-3 text-lime-400" />
          <span>3s Dashboard GIF</span>
        </div>

        <span className="px-1.5 py-0.5 rounded bg-slate-800/90 border border-slate-700 text-[9px] font-mono text-slate-300">
          Frame {frame + 1}/3
        </span>
      </div>

      {/* Animated Mini MsmeBooks Dashboard Canvas */}
      <div className="my-1.5 flex-1 rounded-xl bg-white text-slate-900 border border-slate-700/60 shadow-2xl overflow-hidden flex flex-col">
        {/* Mini Chrome Bar */}
        <div
          className="px-2.5 py-1 flex items-center justify-between text-[9px] text-white font-bold"
          style={{ backgroundColor: brandColor }}
        >
          <div className="flex items-center gap-1 truncate">
            <Layers className="w-2.5 h-2.5 shrink-0" />
            <span className="truncate">{template.title.split(' ')[0]} · {moduleLabel} Dashboard</span>
          </div>
          <span
            className="px-1.5 py-0.2 rounded text-[8px] font-black text-slate-900 shrink-0"
            style={{ backgroundColor: accentColor }}
          >
            LIVE
          </span>
        </div>

        {/* Mini Dashboard Body Cycling Through 3 Frames */}
        <div className="flex-1 p-2 grid grid-cols-12 gap-2 items-stretch bg-slate-50">
          {/* Left KPI & Chart */}
          <div className="col-span-7 flex flex-col justify-between bg-white rounded-lg p-1.5 border border-slate-200/80">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[8px] uppercase font-bold text-slate-400 block leading-none">
                  {frame === 0 ? 'Daily Revenue' : frame === 1 ? 'POS & Orders' : 'Ledger Sync'}
                </span>
                <span className="text-[11px] font-black text-slate-900">
                  {formatCurrency(revenueSample + frame * 320, selectedCurrency)}
                </span>
              </div>
              <span className="inline-flex items-center gap-0.5 text-[8px] font-bold text-emerald-700 bg-emerald-50 px-1 py-0.5 rounded">
                <TrendingUp className="w-2.5 h-2.5" />
                +{14 + frame * 4}%
              </span>
            </div>

            {/* Animated Bar Chart */}
            <div className="flex items-end gap-1 h-11 pt-1">
              {barHeights.map((h, i) => (
                <div
                  key={i}
                  className="flex-1 rounded-t-xs transition-all duration-500 ease-out"
                  style={{
                    height: `${h}%`,
                    backgroundColor: i === barHeights.length - 1 ? accentColor : brandColor,
                    opacity: 0.75 + (i % 3) * 0.1,
                  }}
                />
              ))}
            </div>
          </div>

          {/* Right Live Preview / Activity Snapshot */}
          <div className="col-span-5 flex flex-col justify-between gap-1">
            <div className="relative h-12 rounded-lg overflow-hidden border border-slate-200 bg-slate-100">
              <img
                src={
                  template.previewImages?.[frame % template.previewImages.length] ||
                  template.thumbnail
                }
                alt=""
                className="w-full h-full object-cover transition-all duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-900/70 to-transparent flex items-end p-1">
                <span className="text-[8px] font-bold text-white truncate">
                  {frame === 0 ? 'Storefront UI' : frame === 1 ? 'POS Checkout' : 'Analytics View'}
                </span>
              </div>
            </div>

            <div className="bg-white rounded-lg p-1.5 border border-slate-200/80 space-y-1">
              <div className="flex items-center gap-1 text-[8px] font-bold text-slate-700">
                {frame === 0 ? (
                  <BarChart3 className="w-2.5 h-2.5 text-blue-600 shrink-0" />
                ) : frame === 1 ? (
                  <ShoppingBag className="w-2.5 h-2.5 text-emerald-600 shrink-0" />
                ) : (
                  <Activity className="w-2.5 h-2.5 text-indigo-600 shrink-0" />
                )}
                <span className="truncate">
                  {frame === 0
                    ? 'Stock Auto-Sync'
                    : frame === 1
                    ? 'Instant Checkout'
                    : 'Tax & VAT Ready'}
                </span>
              </div>
              <div className="flex items-center gap-1 text-[8px] text-emerald-700 font-semibold">
                <CheckCircle2 className="w-2.5 h-2.5 shrink-0" />
                <span className="truncate">{template.vendor.name.split(' ')[0]} Verified</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom 3-second Loop Progress Bar */}
      <div className="space-y-1">
        <div className="h-1 w-full bg-slate-800 rounded-full overflow-hidden">
          <div className="h-full bg-lime-400 animate-preview-progress rounded-full" />
        </div>
      </div>
    </div>
  );
};
