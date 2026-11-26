import React, { useMemo } from 'react';
import { arc as d3Arc } from 'd3';
import { Clock, ShieldCheck } from 'lucide-react';
import { TemplateItem } from '../types/marketplace';
import {
  getResponseSpeedScore,
  getVendorSuccessRateNumber,
  isFastTrackSupport,
  isVendorLiveOnline,
} from '../utils/vendorMetrics';

interface ReliabilityGaugesProps {
  vendor: TemplateItem['vendor'];
  vendorLiveStatus?: 'online' | 'away';
}

interface RadialGaugeProps {
  percentage: number;
  valueLabel: string;
  caption: string;
  title: string;
  accentClass: string;
  badgeText?: string;
}

const RadialGauge: React.FC<RadialGaugeProps> = ({
  percentage,
  valueLabel,
  caption,
  title,
  accentClass,
  badgeText,
}) => {
  const { bgPath, fgPath } = useMemo(() => {
    const startAngle = -Math.PI * 0.75;
    const endAngle = Math.PI * 0.75;
    const clamped = Math.max(0, Math.min(100, percentage));
    const currentAngle = startAngle + (endAngle - startAngle) * (clamped / 100);

    const generator = d3Arc<unknown>()
      .innerRadius(30)
      .outerRadius(38)
      .startAngle(startAngle)
      .cornerRadius(6);

    const bg = generator({ endAngle } as never) || '';
    const fg = generator({ endAngle: currentAngle } as never) || '';
    return { bgPath: bg, fgPath: fg };
  }, [percentage]);

  return (
    <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-[#1E293B]/75 border border-slate-200 dark:border-slate-700/80 flex items-center gap-3.5">
      <div className="relative w-20 h-20 shrink-0 flex items-center justify-center">
        <svg viewBox="0 0 92 92" className="w-full h-full overflow-visible" aria-hidden="true">
          <g transform="translate(46,48)">
            <path d={bgPath} className="fill-slate-200 dark:fill-slate-700" />
            <path d={fgPath} className={accentClass} />
          </g>
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center pt-1">
          <span className="text-xs font-black text-slate-900 dark:text-white tabular-nums leading-none">
            {valueLabel}
          </span>
          <span className="text-[9px] font-bold text-slate-400 dark:text-slate-400 uppercase mt-0.5">
            {Math.round(percentage)}%
          </span>
        </div>
      </div>

      <div className="min-w-0 flex-1 space-y-1">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs font-extrabold text-slate-900 dark:text-white">
            {title}
          </span>
          {badgeText && (
            <span className="px-1.5 py-0.5 rounded-full text-[9px] font-black bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
              {badgeText}
            </span>
          )}
        </div>
        <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
          {caption}
        </p>
      </div>
    </div>
  );
};

export const ReliabilityGauges: React.FC<ReliabilityGaugesProps> = ({
  vendor,
  vendorLiveStatus = 'online',
}) => {
  const responseTime = vendor.averageResponseTime || '1.8 hrs';
  const responseScore = getResponseSpeedScore(responseTime);
  const successRate = getVendorSuccessRateNumber(vendor);
  const fastTrack = isFastTrackSupport(vendor);
  const onlineNow = isVendorLiveOnline(vendor, vendorLiveStatus === 'online');

  return (
    <section
      aria-label="Vendor Reliability Metrics"
      className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 space-y-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-[#0F52BA] dark:text-[#84CC16]" />
          <h4 className="text-xs font-black uppercase tracking-wider text-slate-900 dark:text-white">
            Reliability Metrics
          </h4>
        </div>
        <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-slate-600 dark:text-slate-300">
          <span
            className={`w-2 h-2 rounded-full ${
              onlineNow ? 'bg-emerald-500 animate-pulse' : 'bg-amber-400'
            }`}
          />
          <Clock className="w-3 h-3 text-[#0F52BA] dark:text-[#84CC16]" />
          <span>{onlineNow ? 'Live Desk Active' : 'Standard Ticket Queue'}</span>
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <RadialGauge
          percentage={responseScore}
          valueLabel={responseTime}
          title="Average Response Time"
          caption={
            fastTrack
              ? 'Fast-Track Support SLA under 10 minutes across WhatsApp & workspace tickets.'
              : `Verified ${vendor.name} first-reply latency benchmark.`
          }
          accentClass="fill-[#0F52BA] dark:fill-[#84CC16]"
          badgeText={fastTrack ? 'Fast-Track' : undefined}
        />

        <RadialGauge
          percentage={successRate}
          valueLabel={`${successRate.toFixed(1)}%`}
          title="Deployment Success Rate"
          caption="Verified customer satisfaction & 1-Click MsmeBooks sync completion score."
          accentClass="fill-emerald-500 dark:fill-emerald-400"
          badgeText={successRate >= 99 ? '99%+ SLA' : undefined}
        />
      </div>
    </section>
  );
};
