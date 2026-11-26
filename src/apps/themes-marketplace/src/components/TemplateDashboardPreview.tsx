import React from 'react';
import {
  Activity,
  BarChart3,
  CheckCircle2,
  CreditCard,
  Layers,
  Monitor,
  Moon,
  Package,
  ShieldCheck,
  Smartphone,
  Sun,
  Tablet,
  TrendingUp,
} from 'lucide-react';
import { CurrencyCode, TemplateItem } from '../types/marketplace';
import { formatCurrency } from '../utils/currency';

export type PreviewViewport = 'desktop' | 'tablet' | 'mobile';

interface TemplateDashboardPreviewProps {
  template: TemplateItem;
  selectedCurrency: CurrencyCode;
  isDark: boolean;
  viewport?: PreviewViewport;
}

const CHART_BAR_VALUES = [44, 62, 53, 78, 69, 92, 86];
const CHART_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export const TemplateDashboardPreview: React.FC<TemplateDashboardPreviewProps> = ({
  template,
  selectedCurrency,
  isDark,
  viewport = 'desktop',
}) => {
  const baseRevenue = template.isFree ? 3240 : Math.max(1850, template.priceUSD * 68);
  const avgTicket = template.isFree ? 115 : Math.max(42, Math.round(template.priceUSD * 1.6));
  const pendingSettlement = Math.round(baseRevenue * 0.24);

  const isMobile = viewport === 'mobile';
  const isTablet = viewport === 'tablet';
  const isDesktop = viewport === 'desktop';

  const shortBrandName = template.title.split(' ').slice(0, 2).join(' ');
  const primaryModule =
    template.compatibleModules[0]?.replace('MsmeBooks ', '') || 'Workspace';
  const secondaryModule =
    template.compatibleModules[1]?.replace('MsmeBooks ', '') || 'Accounting';

  const activityRows = [
    {
      id: 'TX-4091',
      label: `${template.industry.split('&')[0].trim()} Settlement`,
      amount: avgTicket,
      status: 'Synced',
    },
    {
      id: 'TX-4090',
      label: `${primaryModule} Webhook`,
      amount: Math.round(avgTicket * 1.45),
      status: 'Verified',
    },
    {
      id: 'TX-4089',
      label: `${secondaryModule} Auto-Post`,
      amount: Math.round(avgTicket * 0.85),
      status: 'VAT Ready',
    },
  ];

  return (
    <div
      data-testid="template-dashboard-preview"
      data-theme-mode={isDark ? 'dark' : 'light'}
      data-viewport-mode={viewport}
      className={`w-full h-full flex flex-col overflow-hidden transition-colors duration-300 select-none ${
        isDark
          ? 'bg-[#0B1120] text-slate-100'
          : 'bg-slate-50 text-slate-900'
      }`}
    >
      {/* Top Browser / Workspace Chrome */}
      <div
        className={`px-3 py-2 border-b flex items-center justify-between gap-2 text-[11px] shrink-0 transition-colors duration-300 ${
          isDark
            ? 'bg-[#070B14] border-slate-800 text-slate-300'
            : 'bg-white border-slate-200 text-slate-600'
        }`}
      >
        <div className="flex items-center gap-2 min-w-0">
          {!isMobile && (
            <div className="flex items-center gap-1 shrink-0" aria-hidden="true">
              <span className="w-2 h-2 rounded-full bg-rose-400" />
              <span className="w-2 h-2 rounded-full bg-amber-400" />
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
            </div>
          )}
          <span
            className={`px-2 py-0.5 rounded-md font-mono text-[10px] truncate border ${
              isDark
                ? 'bg-slate-900 border-slate-800 text-sky-300'
                : 'bg-slate-100 border-slate-200 text-[#0F52BA]'
            }`}
          >
            {isMobile ? `/${template.slug}` : `app.msmebooks.africa/${template.slug}`}
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <span
            className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[10px] font-bold border ${
              isDark
                ? 'bg-slate-900 border-slate-700 text-slate-300'
                : 'bg-slate-100 border-slate-200 text-slate-700'
            }`}
          >
            {isMobile ? (
              <Smartphone className="w-3 h-3 text-[#84CC16]" />
            ) : isTablet ? (
              <Tablet className="w-3 h-3 text-[#84CC16]" />
            ) : (
              <Monitor className="w-3 h-3 text-[#84CC16]" />
            )}
            <span>{isMobile ? '375px' : isTablet ? '768px' : '1280px'}</span>
          </span>

          <span
            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold border ${
              isDark
                ? 'bg-slate-900 border-slate-700 text-[#84CC16]'
                : 'bg-blue-50 border-blue-200 text-[#0F52BA]'
            }`}
          >
            {isDark ? <Moon className="w-3 h-3" /> : <Sun className="w-3 h-3" />}
            {!isMobile && (
              <span>{isDark ? 'Dark' : 'Light'}</span>
            )}
          </span>
        </div>
      </div>

      {/* Compact Top Module Bar for Tablet & Mobile Viewports */}
      {!isDesktop && (
        <div
          className={`px-3 py-1.5 border-b flex items-center justify-between gap-2 overflow-x-auto shrink-0 ${
            isDark
              ? 'bg-[#0F172A] border-slate-800'
              : 'bg-white border-slate-200'
          }`}
        >
          <div className="flex items-center gap-1.5 shrink-0">
            <div className="w-5 h-5 rounded-md bg-[#0F52BA] text-white flex items-center justify-center">
              <Layers className="w-3 h-3 text-[#84CC16]" />
            </div>
            <span
              className={`text-[10px] font-extrabold truncate max-w-[90px] ${
                isDark ? 'text-white' : 'text-slate-900'
              }`}
            >
              {shortBrandName}
            </span>
          </div>

          <div className="flex items-center gap-1 shrink-0 text-[10px]">
            <span
              className={`px-2 py-0.5 rounded-md font-bold ${
                isDark
                  ? 'bg-[#0F52BA]/35 text-[#84CC16]'
                  : 'bg-blue-50 text-[#0F52BA]'
              }`}
            >
              Overview
            </span>
            {template.compatibleModules.slice(0, isMobile ? 1 : 2).map((mod) => (
              <span
                key={mod}
                className={`px-2 py-0.5 rounded-md font-medium ${
                  isDark ? 'text-slate-300 bg-slate-900' : 'text-slate-600 bg-slate-100'
                }`}
              >
                {mod.replace('MsmeBooks ', '')}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Main Workspace Body */}
      <div className="flex-1 flex min-h-0">
        {/* Left Sidebar (Desktop Viewport Only) */}
        {isDesktop && (
          <aside
            className={`hidden sm:flex w-40 shrink-0 flex-col justify-between p-3 border-r transition-colors duration-300 ${
              isDark
                ? 'bg-[#0F172A] border-slate-800'
                : 'bg-white border-slate-200'
            }`}
          >
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-[#0F52BA] text-white flex items-center justify-center shrink-0">
                  <Layers className="w-3.5 h-3.5 text-[#84CC16]" />
                </div>
                <div className="min-w-0">
                  <p
                    className={`text-[11px] font-extrabold truncate ${
                      isDark ? 'text-white' : 'text-slate-900'
                    }`}
                  >
                    {shortBrandName}
                  </p>
                  <p
                    className={`text-[9px] truncate ${
                      isDark ? 'text-slate-400' : 'text-slate-500'
                    }`}
                  >
                    {primaryModule} Suite
                  </p>
                </div>
              </div>

              <nav className="space-y-1 text-[11px]" aria-label="Dashboard preview menu">
                <div
                  className={`px-2.5 py-1.5 rounded-lg font-bold flex items-center gap-2 ${
                    isDark
                      ? 'bg-[#0F52BA]/30 text-[#84CC16] border border-blue-500/30'
                      : 'bg-blue-50 text-[#0F52BA] border border-blue-200/70'
                  }`}
                >
                  <BarChart3 className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">Overview</span>
                </div>

                {template.compatibleModules.slice(0, 3).map((mod) => (
                  <div
                    key={mod}
                    className={`px-2.5 py-1.5 rounded-lg font-medium flex items-center gap-2 ${
                      isDark ? 'text-slate-300' : 'text-slate-600'
                    }`}
                  >
                    <Package className="w-3 h-3 shrink-0 opacity-75" />
                    <span className="truncate">{mod.replace('MsmeBooks ', '')}</span>
                  </div>
                ))}
              </nav>
            </div>

            <div
              className={`p-2 rounded-lg border text-[10px] ${
                isDark
                  ? 'bg-slate-900/90 border-slate-800 text-slate-300'
                  : 'bg-slate-50 border-slate-200 text-slate-600'
              }`}
            >
              <div className="flex items-center gap-1 font-bold text-emerald-500">
                <ShieldCheck className="w-3 h-3 shrink-0" />
                <span>Workspace Ready</span>
              </div>
              <p className="mt-0.5 opacity-80 truncate">v{template.version} • Live Sync</p>
            </div>
          </aside>
        )}

        {/* Right Main KPI & Activity Area */}
        <div
          className={`flex-1 flex flex-col gap-2.5 min-w-0 ${
            isDesktop
              ? 'p-3 sm:p-4 justify-between overflow-hidden'
              : 'p-2.5 overflow-y-auto'
          }`}
        >
          {/* KPI Strip */}
          <div
            className={`grid gap-2 ${
              isMobile ? 'grid-cols-1' : 'grid-cols-3'
            }`}
          >
            <div
              className={`p-2.5 rounded-xl border transition-colors ${
                isDark
                  ? 'bg-[#111C33] border-slate-800'
                  : 'bg-white border-slate-200'
              } ${isMobile ? 'flex items-center justify-between gap-2' : ''}`}
            >
              <div className="min-w-0">
                <span
                  className={`text-[10px] font-semibold block truncate ${
                    isDark ? 'text-slate-400' : 'text-slate-500'
                  }`}
                >
                  Weekly Revenue
                </span>
                <span
                  className={`text-xs sm:text-sm font-black tabular-nums block mt-0.5 ${
                    isDark ? 'text-white' : 'text-slate-900'
                  }`}
                >
                  {formatCurrency(baseRevenue, selectedCurrency)}
                </span>
              </div>
              <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-emerald-500 mt-0.5 shrink-0">
                <TrendingUp className="w-2.5 h-2.5" />
                +18.4%
              </span>
            </div>

            <div
              className={`p-2.5 rounded-xl border transition-colors ${
                isDark
                  ? 'bg-[#111C33] border-slate-800'
                  : 'bg-white border-slate-200'
              } ${isMobile ? 'flex items-center justify-between gap-2' : ''}`}
            >
              <div className="min-w-0">
                <span
                  className={`text-[10px] font-semibold block truncate ${
                    isDark ? 'text-slate-400' : 'text-slate-500'
                  }`}
                >
                  Avg. Order Ticket
                </span>
                <span
                  className={`text-xs sm:text-sm font-black tabular-nums block mt-0.5 ${
                    isDark ? 'text-white' : 'text-slate-900'
                  }`}
                >
                  {formatCurrency(avgTicket, selectedCurrency)}
                </span>
              </div>
              <span
                className={`text-[10px] font-semibold block mt-0.5 truncate shrink-0 ${
                  isDark ? 'text-sky-400' : 'text-[#0F52BA]'
                }`}
              >
                {template.compatibleModules.length} modules
              </span>
            </div>

            <div
              className={`p-2.5 rounded-xl border transition-colors ${
                isDark
                  ? 'bg-[#111C33] border-slate-800'
                  : 'bg-white border-slate-200'
              } ${isMobile ? 'flex items-center justify-between gap-2' : ''}`}
            >
              <div className="min-w-0">
                <span
                  className={`text-[10px] font-semibold block truncate ${
                    isDark ? 'text-slate-400' : 'text-slate-500'
                  }`}
                >
                  Pending Payout
                </span>
                <span
                  className={`text-xs sm:text-sm font-black tabular-nums block mt-0.5 ${
                    isDark ? 'text-[#84CC16]' : 'text-[#0F52BA]'
                  }`}
                >
                  {formatCurrency(pendingSettlement, selectedCurrency)}
                </span>
              </div>
              <span
                className={`text-[10px] font-medium block mt-0.5 truncate shrink-0 ${
                  isDark ? 'text-slate-400' : 'text-slate-500'
                }`}
              >
                Bank / MoMo
              </span>
            </div>
          </div>

          {/* Middle Chart + Live Ledger Row */}
          <div
            className={`grid gap-2.5 flex-1 min-h-0 ${
              isDesktop ? 'grid-cols-12' : 'grid-cols-1'
            }`}
          >
            {/* SVG Weekly Cashflow Chart */}
            <div
              className={`${
                isDesktop ? 'col-span-7' : 'col-span-1'
              } p-2.5 rounded-xl border flex flex-col justify-between transition-colors ${
                isDark
                  ? 'bg-[#111C33] border-slate-800'
                  : 'bg-white border-slate-200'
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-1">
                <div className="flex items-center gap-1.5">
                  <Activity
                    className={`w-3.5 h-3.5 ${
                      isDark ? 'text-[#84CC16]' : 'text-[#0F52BA]'
                    }`}
                  />
                  <span
                    className={`text-[11px] font-bold ${
                      isDark ? 'text-white' : 'text-slate-800'
                    }`}
                  >
                    7-Day Ledger Volume
                  </span>
                </div>
                <span
                  className={`text-[10px] font-semibold ${
                    isDark ? 'text-slate-400' : 'text-slate-500'
                  }`}
                >
                  Real-time sync
                </span>
              </div>

              <svg
                viewBox="0 0 280 84"
                className="w-full h-24 overflow-visible"
                aria-hidden="true"
              >
                {[20, 44, 68].map((lineY) => (
                  <line
                    key={lineY}
                    x1="0"
                    y1={lineY}
                    x2="280"
                    y2={lineY}
                    stroke={isDark ? '#1E293B' : '#E2E8F0'}
                    strokeWidth="1"
                    strokeDasharray="3 3"
                  />
                ))}
                {CHART_BAR_VALUES.map((val, idx) => {
                  const barHeight = Math.round((val / 100) * 60);
                  const xPos = 10 + idx * 39;
                  const yPos = 68 - barHeight;
                  const isPeak = idx === 5;
                  return (
                    <g key={CHART_DAYS[idx]}>
                      <rect
                        x={xPos}
                        y={yPos}
                        width="22"
                        height={barHeight}
                        rx="4"
                        fill={
                          isPeak
                            ? '#84CC16'
                            : isDark
                            ? '#38BDF8'
                            : '#0F52BA'
                        }
                      />
                      <text
                        x={xPos + 11}
                        y="81"
                        textAnchor="middle"
                        fontSize="8"
                        fontWeight="700"
                        fill={isDark ? '#94A3B8' : '#64748B'}
                      >
                        {CHART_DAYS[idx]}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>

            {/* Right Live Operations Feed */}
            <div
              className={`${
                isDesktop ? 'col-span-5' : 'col-span-1'
              } p-2.5 rounded-xl border flex flex-col justify-between transition-colors ${
                isDark
                  ? 'bg-[#111C33] border-slate-800'
                  : 'bg-white border-slate-200'
              }`}
            >
              <div className="flex items-center justify-between gap-1 mb-1.5">
                <span
                  className={`text-[11px] font-bold ${
                    isDark ? 'text-white' : 'text-slate-800'
                  }`}
                >
                  Recent Ledger Feed
                </span>
                <CreditCard
                  className={`w-3.5 h-3.5 ${
                    isDark ? 'text-sky-400' : 'text-[#0F52BA]'
                  }`}
                />
              </div>

              <div className="space-y-1.5">
                {activityRows.map((row) => (
                  <div
                    key={row.id}
                    className={`px-2 py-1.5 rounded-lg border flex items-center justify-between gap-2 text-[10px] ${
                      isDark
                        ? 'bg-[#0B1120] border-slate-800/90'
                        : 'bg-slate-50 border-slate-200/80'
                    }`}
                  >
                    <div className="min-w-0">
                      <p
                        className={`font-bold truncate ${
                          isDark ? 'text-slate-100' : 'text-slate-800'
                        }`}
                      >
                        {row.label}
                      </p>
                      <p className="font-mono text-[9px] text-emerald-500 flex items-center gap-0.5">
                        <CheckCircle2 className="w-2.5 h-2.5 shrink-0" />
                        <span>{row.status}</span>
                      </p>
                    </div>
                    <span
                      className={`font-black tabular-nums shrink-0 ${
                        isDark ? 'text-[#84CC16]' : 'text-slate-900'
                      }`}
                    >
                      {formatCurrency(row.amount, selectedCurrency)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
