import React, { useMemo } from 'react';
import { ShieldCheck, Sparkles, AlertCircle } from 'lucide-react';
import { BusinessModule } from '../types';
import { computeOperationalCoverage } from '../utils/industryRecommendations';

interface OperationalCoverageRadarProps {
  selectedModuleIds: string[];
  allModules: BusinessModule[];
  onQuickBoostAxis?: (axisKey: string) => void;
}

export const OperationalCoverageRadar: React.FC<OperationalCoverageRadarProps> = ({
  selectedModuleIds,
  allModules,
  onQuickBoostAxis,
}) => {
  const coverage = useMemo(
    () => computeOperationalCoverage(selectedModuleIds, allModules),
    [selectedModuleIds, allModules]
  );

  const size = 250;
  const cx = size / 2;
  const cy = size / 2;
  const radius = 84;
  const rings = [25, 50, 75, 100];
  const totalAxes = coverage.axes.length;

  const getPoint = (index: number, pct: number) => {
    const angle = (Math.PI * 2 * index) / totalAxes - Math.PI / 2;
    const r = (radius * pct) / 100;
    return {
      x: cx + r * Math.cos(angle),
      y: cy + r * Math.sin(angle),
    };
  };

  const polygonPoints = coverage.axes
    .map((axis, idx) => {
      const pt = getPoint(idx, axis.score);
      return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
    })
    .join(' ');

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-900/90 p-5 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div>
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <h4 className="text-sm font-black text-slate-900 dark:text-white tracking-tight">
              Operational Coverage Radar
            </h4>
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
            Real-time ERP readiness across Finance, Operations, Marketing & Security
          </p>
        </div>
        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800/70">
          <Sparkles className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
          <span className="text-xs font-black text-emerald-700 dark:text-emerald-300 tabular-nums">
            {coverage.overallScore}% Covered
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
        {/* SVG Radar */}
        <div className="sm:col-span-6 flex items-center justify-center">
          <svg
            viewBox={`0 0 ${size} ${size}`}
            className="w-full max-w-[235px] h-auto overflow-visible"
            role="img"
            aria-label={`Operational coverage radar showing ${coverage.overallScore}% overall score`}
          >
            <defs>
              <linearGradient id="radarAreaFill" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#10b981" stopOpacity="0.42" />
                <stop offset="100%" stopColor="#2563eb" stopOpacity="0.28" />
              </linearGradient>
            </defs>

            {/* Concentric Hex Rings */}
            {rings.map((ringPct) => {
              const ringPts = coverage.axes
                .map((_, idx) => {
                  const pt = getPoint(idx, ringPct);
                  return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
                })
                .join(' ');
              return (
                <polygon
                  key={ringPct}
                  points={ringPts}
                  fill="none"
                  stroke="currentColor"
                  className="text-slate-200 dark:text-slate-700"
                  strokeWidth={ringPct === 100 ? 1.3 : 0.9}
                  strokeDasharray={ringPct === 100 ? undefined : '3 3'}
                />
              );
            })}

            {/* Axis Spokes & Labels */}
            {coverage.axes.map((axis, idx) => {
              const outerPt = getPoint(idx, 100);
              const labelPt = getPoint(idx, 122);
              return (
                <g key={axis.key}>
                  <line
                    x1={cx}
                    y1={cy}
                    x2={outerPt.x}
                    y2={outerPt.y}
                    stroke="currentColor"
                    className="text-slate-200 dark:text-slate-700"
                    strokeWidth={1}
                  />
                  <text
                    x={labelPt.x}
                    y={labelPt.y}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    className="fill-slate-600 dark:fill-slate-300 text-[9.5px] font-bold"
                  >
                    {axis.label}
                  </text>
                </g>
              );
            })}

            {/* Data Polygon */}
            <polygon
              points={polygonPoints}
              fill="url(#radarAreaFill)"
              stroke="#10b981"
              strokeWidth={2.2}
              strokeLinejoin="round"
              className="transition-all duration-500 ease-out"
            />

            {/* Vertex Dots */}
            {coverage.axes.map((axis, idx) => {
              const pt = getPoint(idx, axis.score);
              return (
                <g key={`dot-${axis.key}`}>
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r={4}
                    className="fill-emerald-500 stroke-white dark:stroke-slate-900 transition-all duration-500"
                    strokeWidth={1.8}
                  />
                </g>
              );
            })}
          </svg>
        </div>

        {/* Axis Breakdown List */}
        <div className="sm:col-span-6 space-y-2">
          {coverage.axes.map((axis) => (
            <div key={axis.key} className="space-y-1">
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-bold text-slate-700 dark:text-slate-200">{axis.label}</span>
                <span className="font-black text-slate-900 dark:text-white tabular-nums">
                  {axis.score}%{' '}
                  <span className="font-medium text-slate-400">({axis.selectedCount})</span>
                </span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    axis.score >= 70
                      ? 'bg-emerald-500'
                      : axis.score >= 40
                        ? 'bg-blue-500'
                        : 'bg-amber-500'
                  }`}
                  style={{ width: `${axis.score}%` }}
                />
              </div>
            </div>
          ))}

          {/* Coverage Gap Hint */}
          {coverage.weakestAxis.score < 50 && (
            <div className="mt-2.5 p-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 flex items-start justify-between gap-2">
              <div className="flex items-start gap-1.5">
                <AlertCircle className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                <p className="text-[11px] leading-snug text-amber-800 dark:text-amber-200 font-medium">
                  <strong>{coverage.weakestAxis.label}</strong> coverage is at{' '}
                  {coverage.weakestAxis.score}%. Add a module to strengthen stack balance.
                </p>
              </div>
              {onQuickBoostAxis && (
                <button
                  type="button"
                  onClick={() => onQuickBoostAxis(coverage.weakestAxis.key)}
                  className="shrink-0 px-2 py-1 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-[10px] font-bold transition-colors"
                >
                  Boost
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
