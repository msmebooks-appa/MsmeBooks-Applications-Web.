import React from 'react';
import {
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  Lock,
  Sparkles,
} from 'lucide-react';

export interface SecurityHardeningItem {
  id: string;
  label: string;
  description: string;
  weight: number;
  enabled: boolean;
  actionLabel: string;
  targetSectionId: string;
  onQuickAction?: () => void;
}

interface SecurityHardeningScoreCardProps {
  items: SecurityHardeningItem[];
  onNavigate?: (targetSectionId: string) => void;
}

export const SecurityHardeningScoreCard: React.FC<SecurityHardeningScoreCardProps> = ({
  items,
  onNavigate,
}) => {
  const totalWeight = items.reduce((sum, item) => sum + item.weight, 0);
  const earnedWeight = items.reduce(
    (sum, item) => (item.enabled ? sum + item.weight : sum),
    0
  );
  const score = totalWeight > 0 ? Math.round((earnedWeight / totalWeight) * 100) : 0;
  const completedCount = items.filter((i) => i.enabled).length;
  const incompleteItems = items.filter((i) => !i.enabled);

  // Circular SVG Progress Geometry
  const size = 148;
  const strokeWidth = 12;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  const getStatusMeta = (val: number) => {
    if (val >= 90) {
      return {
        label: 'Enterprise Hardened',
        colorClass: 'text-[#65A30D] dark:text-[#84CC16]',
        strokeColor: '#84CC16',
        trackBg: 'bg-[#84CC16]/15 border-[#84CC16]/40',
        summary:
          'Your account meets enterprise compliance with multi-layered hardware, network, and recovery controls.',
      };
    }
    if (val >= 70) {
      return {
        label: 'Strong Protection',
        colorClass: 'text-[#0F4C81] dark:text-sky-400',
        strokeColor: '#0F4C81',
        trackBg: 'bg-blue-50 dark:bg-blue-950/40 border-blue-200 dark:border-blue-800/60',
        summary:
          'Core protections are active. Enable the remaining hardening controls below to reach 100%.',
      };
    }
    if (val >= 45) {
      return {
        label: 'Moderate Exposure',
        colorClass: 'text-amber-600 dark:text-amber-400',
        strokeColor: '#D97706',
        trackBg: 'bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800/60',
        summary:
          'Important safeguards are missing. Follow the checklist to reduce credential and session risk.',
      };
    }
    return {
      label: 'Needs Hardening',
      colorClass: 'text-rose-600 dark:text-rose-400',
      strokeColor: '#E11D48',
      trackBg: 'bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800/60',
      summary:
        'Account protection is below recommended baseline. Activate 2FA and recovery options immediately.',
    };
  };

  const statusMeta = getStatusMeta(score);

  const handleJumpToSection = (item: SecurityHardeningItem) => {
    if (item.onQuickAction) {
      item.onQuickAction();
    }
    if (onNavigate) {
      onNavigate(item.targetSectionId);
    }
    setTimeout(() => {
      const el = document.getElementById(item.targetSectionId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 60);
  };

  return (
    <div
      id="security-hardening-score-section"
      className="p-3.5 sm:p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-gradient-to-br from-slate-50 via-white to-[#0F4C81]/[0.03] dark:from-[#071626] dark:via-[#0A1F36] dark:to-[#0F4C81]/15 space-y-3.5 sm:space-y-5"
    >
      <div className="flex flex-col md:flex-row items-center gap-3.5 sm:gap-6">
        {/* Circular Hardening Progress Indicator */}
        <div className="relative flex items-center justify-center shrink-0">
          <svg
            width={size}
            height={size}
            viewBox={`0 0 ${size} ${size}`}
            className="-rotate-90 drop-shadow-xs"
            role="img"
            aria-label={`Security Health Score ${score}%`}
          >
            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              stroke="currentColor"
              strokeWidth={strokeWidth}
              className="text-slate-200 dark:text-slate-800"
            />
            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              stroke={statusMeta.strokeColor}
              strokeWidth={strokeWidth}
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              className="transition-all duration-700 ease-out"
            />
          </svg>

          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="text-3xl font-black text-[#072644] dark:text-white tabular-nums leading-none">
              {score}%
            </span>
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mt-1">
              Hardening
            </span>
          </div>
        </div>

        {/* Score Overview & Summary */}
        <div className="flex-1 space-y-3 text-center md:text-left">
          <div className="flex flex-wrap items-center justify-center md:justify-start gap-2">
            <div className="inline-flex items-center gap-1.5 text-sm font-extrabold text-[#072644] dark:text-white">
              <ShieldCheck className="w-5 h-5 text-[#0F4C81] dark:text-[#84CC16]" />
              <h3>Security Health Score</h3>
            </div>
            <span
              className={`px-2.5 py-0.5 rounded-md text-[11px] font-extrabold border ${statusMeta.trackBg} ${statusMeta.colorClass}`}
            >
              {statusMeta.label}
            </span>
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 tabular-nums">
              · {completedCount}/{items.length} controls active
            </span>
          </div>

          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
            {statusMeta.summary}
          </p>

          {/* Linear Breakdown Bar */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
              <span className="font-semibold">Account Hardening Progress</span>
              <span className="font-mono font-bold text-[#072644] dark:text-white tabular-nums">
                {earnedWeight} / {totalWeight} pts
              </span>
            </div>
            <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#0F4C81] to-[#84CC16] transition-all duration-700 ease-out"
                style={{ width: `${score}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Actionable Hardening Checklist */}
      <div className="pt-3 sm:pt-4 border-t border-slate-200 dark:border-slate-800 space-y-2.5 sm:space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-[#072644] dark:text-white flex items-center gap-1.5">
            {incompleteItems.length === 0 ? (
              <>
                <Sparkles className="w-4 h-4 text-[#84CC16]" />
                <span>All Hardening Recommendations Completed</span>
              </>
            ) : (
              <>
                <Lock className="w-4 h-4 text-[#0F4C81] dark:text-[#9AE61C]" />
                <span>
                  Actionable Hardening Checklist ({incompleteItems.length} remaining to reach 100%)
                </span>
              </>
            )}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 sm:gap-2.5">
          {items.map((item) => (
            <div
              key={item.id}
              id={`hardening-item-${item.id}`}
              className={`p-2.5 sm:p-3 rounded-xl border flex items-start justify-between gap-2 sm:gap-2.5 text-xs transition-all ${
                item.enabled
                  ? 'border-[#84CC16]/35 bg-[#84CC16]/[0.07] dark:bg-[#84CC16]/10'
                  : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1E33]'
              }`}
            >
              <div className="flex items-start gap-2.5 min-w-0">
                {item.enabled ? (
                  <CheckCircle2 className="w-4 h-4 text-[#65A30D] dark:text-[#84CC16] shrink-0 mt-0.5" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                )}
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="font-bold text-[#072644] dark:text-white">
                      {item.label}
                    </span>
                    <span className="text-[10px] font-mono text-slate-400 tabular-nums">
                      +{item.weight}%
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug mt-0.5">
                    {item.description}
                  </p>
                </div>
              </div>

              {!item.enabled ? (
                <button
                  type="button"
                  onClick={() => handleJumpToSection(item)}
                  className="shrink-0 px-2.5 py-1 rounded-lg bg-[#0F4C81] hover:bg-[#072644] text-white text-[11px] font-bold flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>{item.actionLabel}</span>
                  <ArrowRight className="w-3 h-3 text-[#84CC16]" />
                </button>
              ) : (
                <span className="shrink-0 text-[10px] font-bold text-[#65A30D] dark:text-[#84CC16] whitespace-nowrap pt-0.5">
                  Protected
                </span>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
