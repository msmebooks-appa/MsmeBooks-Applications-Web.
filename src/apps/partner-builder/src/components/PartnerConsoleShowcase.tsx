import React from 'react';
import { TrendingUp, Layers, BarChart3, Users, Smartphone } from 'lucide-react';
import imgAfricanTeam from '../../../partner-page/src/assets/images/african_business_team_1789327088093.jpg';

interface PartnerConsoleShowcaseProps {
  onOpenApply: () => void;
  onOpenPortal: () => void;
}

export const PartnerConsoleShowcase: React.FC<PartnerConsoleShowcaseProps> = ({
  onOpenApply,
  onOpenPortal
}) => {
  return (
    <section
      id="console-overview"
      className="py-12 lg:py-16 bg-gradient-to-b from-slate-50 via-white to-slate-50 dark:from-[#04183A] dark:via-[#061F4A] dark:to-[#04183A] border-b border-slate-200 dark:border-blue-900/60 transition-colors"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative max-w-6xl mx-auto">
          {/* 4 Top Feature Badges */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 mb-6 relative z-20">
            <div className="bg-white/95 dark:bg-[#0A2552] backdrop-blur-md rounded-2xl p-3.5 border border-slate-200/90 dark:border-blue-800 shadow-md shadow-slate-200/50 dark:shadow-none flex items-center gap-3 hover:-translate-y-1 transition-transform">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 flex items-center justify-center text-[#65A30D] dark:text-[#8CE600] shrink-0">
                <TrendingUp className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] uppercase tracking-wider text-slate-400 dark:text-slate-400 font-bold truncate">
                  Recurring Commissions
                </p>
                <p className="text-sm font-extrabold text-slate-900 dark:text-white truncate">
                  Up to 40% Share
                </p>
              </div>
            </div>

            <div className="bg-white/95 dark:bg-[#0A2552] backdrop-blur-md rounded-2xl p-3.5 border border-slate-200/90 dark:border-blue-800 shadow-md shadow-slate-200/50 dark:shadow-none flex items-center gap-3 hover:-translate-y-1 transition-transform">
              <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 flex items-center justify-center text-[#0F4C81] dark:text-sky-400 shrink-0">
                <Layers className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] uppercase tracking-wider text-slate-400 dark:text-slate-400 font-bold truncate">
                  Partner Dashboard
                </p>
                <p className="text-sm font-extrabold text-slate-900 dark:text-white truncate">
                  Multi-Tenant Console
                </p>
              </div>
            </div>

            <div className="bg-white/95 dark:bg-[#0A2552] backdrop-blur-md rounded-2xl p-3.5 border border-slate-200/90 dark:border-blue-800 shadow-md shadow-slate-200/50 dark:shadow-none flex items-center gap-3 hover:-translate-y-1 transition-transform">
              <div className="w-10 h-10 rounded-xl bg-lime-50 dark:bg-lime-950/50 border border-lime-200 dark:border-lime-800 flex items-center justify-center text-[#4D7C0F] dark:text-[#8CE600] shrink-0">
                <BarChart3 className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] uppercase tracking-wider text-slate-400 dark:text-slate-400 font-bold truncate">
                  Business Growth
                </p>
                <p className="text-sm font-extrabold text-slate-900 dark:text-white truncate">
                  +3.4x Client Longevity
                </p>
              </div>
            </div>

            <div className="bg-white/95 dark:bg-[#0A2552] backdrop-blur-md rounded-2xl p-3.5 border border-slate-200/90 dark:border-blue-800 shadow-md shadow-slate-200/50 dark:shadow-none flex items-center gap-3 hover:-translate-y-1 transition-transform">
              <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800 flex items-center justify-center text-indigo-700 dark:text-indigo-300 shrink-0">
                <Users className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] uppercase tracking-wider text-slate-400 dark:text-slate-400 font-bold truncate">
                  Built for MSMEs
                </p>
                <p className="text-sm font-extrabold text-slate-900 dark:text-white truncate">
                  Retail, Trade &amp; Services
                </p>
              </div>
            </div>
          </div>

          {/* Main Interactive Partner Console Showcase Card */}
          <div className="relative rounded-2xl md:rounded-3xl bg-[#0A192F] p-4 sm:p-5 md:p-6 shadow-2xl border border-slate-800 ring-1 ring-white/10 overflow-hidden">
            {/* Window chrome header */}
            <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-800 text-xs text-slate-400">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-rose-500/80" />
                <span className="w-3 h-3 rounded-full bg-amber-500/80" />
                <span className="w-3 h-3 rounded-full bg-emerald-500/80" />
                <span className="ml-2 font-mono text-[11px] text-slate-400 hidden sm:inline-block">
                  partner.msmebooks.com/console/overview
                </span>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1.5 bg-slate-800/80 px-2.5 py-1 rounded-lg text-slate-300 text-[11px]">
                  <span className="w-2 h-2 rounded-full bg-[#84CC16] animate-pulse" />
                  <span>Pan-Africa Live Node (Lagos/Nairobi Hub)</span>
                </div>
                <span className="text-[#84CC16] font-semibold text-xs hidden md:inline">
                  Tier: Platinum (40%)
                </span>
              </div>
            </div>

            {/* Inner Interactive SaaS Dashboard Display */}
            <div className="mt-4 grid grid-cols-1 lg:grid-cols-12 gap-5">
              {/* Left Column: Live Analytics & Client Overview (8 cols) */}
              <div className="lg:col-span-8 flex flex-col gap-4">
                {/* Metric Strip */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="bg-slate-900/90 rounded-xl p-3 border border-slate-800">
                    <span className="text-[11px] text-slate-400 font-medium">Active Businesses</span>
                    <div className="text-xl font-bold text-white mt-1">248</div>
                    <span className="text-[10px] text-[#84CC16] font-semibold flex items-center gap-0.5 mt-0.5">
                      ↑ +28 this month
                    </span>
                  </div>

                  <div className="bg-slate-900/90 rounded-xl p-3 border border-slate-800">
                    <span className="text-[11px] text-slate-400 font-medium">Monthly Commission</span>
                    <div className="text-xl font-bold text-[#84CC16] mt-1">₦874,500</div>
                    <span className="text-[10px] text-slate-400 font-semibold flex items-center gap-0.5 mt-0.5">
                      Recurring monthly
                    </span>
                  </div>

                  <div className="bg-slate-900/90 rounded-xl p-3 border border-slate-800">
                    <span className="text-[11px] text-slate-400 font-medium">Total Paid Out</span>
                    <div className="text-xl font-bold text-sky-400 mt-1">₦12.45M</div>
                    <span className="text-[10px] text-emerald-400 font-semibold mt-0.5 inline-block">
                      ✓ Direct Bank Deposit
                    </span>
                  </div>

                  <div className="bg-slate-900/90 rounded-xl p-3 border border-slate-800">
                    <span className="text-[11px] text-slate-400 font-medium">Client Retention</span>
                    <div className="text-xl font-bold text-white mt-1">96.8%</div>
                    <span className="text-[10px] text-[#84CC16] font-semibold mt-0.5 inline-block">
                      High stickiness
                    </span>
                  </div>
                </div>

                {/* Financial & Revenue Velocity Chart */}
                <div className="bg-slate-900/80 rounded-2xl p-4 border border-slate-800">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 mb-3">
                    <div>
                      <h4 className="text-sm font-semibold text-white">
                        Cumulative Monthly Recurring Revenue (ARR/MRR)
                      </h4>
                      <p className="text-xs text-slate-400">
                        Portfolio subscription volume &amp; partner earnings growth
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 text-xs bg-slate-800 px-2.5 py-1 rounded-md text-slate-300">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#0F4C81]" /> Client Volume
                      <span className="w-2.5 h-2.5 rounded-full bg-[#84CC16] ml-2" /> Partner Cut
                    </div>
                  </div>

                  <div className="h-44 w-full relative">
                    <svg className="w-full h-full" viewBox="0 0 500 160" preserveAspectRatio="none">
                      <defs>
                        <linearGradient id="consoleChartBlue" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#0F4C81" stopOpacity="0.5" />
                          <stop offset="100%" stopColor="#0F4C81" stopOpacity="0.0" />
                        </linearGradient>
                        <linearGradient id="consoleChartGreen" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#84CC16" stopOpacity="0.6" />
                          <stop offset="100%" stopColor="#84CC16" stopOpacity="0.0" />
                        </linearGradient>
                      </defs>

                      <line x1="0" y1="30" x2="500" y2="30" stroke="#1E293B" strokeDasharray="3 3" />
                      <line x1="0" y1="70" x2="500" y2="70" stroke="#1E293B" strokeDasharray="3 3" />
                      <line x1="0" y1="110" x2="500" y2="110" stroke="#1E293B" strokeDasharray="3 3" />

                      <path
                        d="M 0 140 Q 80 120, 150 90 T 300 50 T 500 20 L 500 160 L 0 160 Z"
                        fill="url(#consoleChartBlue)"
                      />
                      <path
                        d="M 0 140 Q 80 120, 150 90 T 300 50 T 500 20"
                        fill="none"
                        stroke="#0284C7"
                        strokeWidth="3"
                      />

                      <path
                        d="M 0 150 Q 80 140, 150 120 T 300 85 T 500 45 L 500 160 L 0 160 Z"
                        fill="url(#consoleChartGreen)"
                      />
                      <path
                        d="M 0 150 Q 80 140, 150 120 T 300 85 T 500 45"
                        fill="none"
                        stroke="#84CC16"
                        strokeWidth="3"
                      />

                      <circle cx="150" cy="120" r="4" fill="#84CC16" stroke="#0A192F" strokeWidth="2" />
                      <circle cx="300" cy="85" r="4" fill="#84CC16" stroke="#0A192F" strokeWidth="2" />
                      <circle cx="500" cy="45" r="6" fill="#84CC16" stroke="#FFFFFF" strokeWidth="2" />
                    </svg>
                    <div className="absolute top-2 right-4 bg-slate-800/90 border border-[#84CC16]/50 rounded-lg px-2 py-1 text-[11px] text-white">
                      <span className="text-[#84CC16] font-bold">+148%</span> YoY Compound Commission
                    </div>
                  </div>

                  <div className="flex justify-between text-[10px] text-slate-500 mt-2 px-1 font-mono">
                    <span>Jan</span>
                    <span>Feb</span>
                    <span>Mar</span>
                    <span>Apr</span>
                    <span>May</span>
                    <span>Jun</span>
                    <span>Jul</span>
                    <span>Aug</span>
                    <span>Sep</span>
                  </div>
                </div>

                {/* Live Client Roster */}
                <div className="bg-slate-900/60 rounded-xl p-3 border border-slate-800 text-xs">
                  <div className="flex items-center justify-between text-slate-400 pb-2 border-b border-slate-800">
                    <span className="font-semibold text-slate-300">
                      Live Client Roster (Recent Deployments)
                    </span>
                    <button
                      type="button"
                      onClick={onOpenPortal}
                      className="text-[#84CC16] hover:underline cursor-pointer font-semibold"
                    >
                      View all 248 clients →
                    </button>
                  </div>
                  <div className="space-y-2 mt-2">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" />
                        <span className="text-white font-medium truncate">
                          Kafanchan Agro Mills Ltd (Nigeria)
                        </span>
                      </div>
                      <span className="text-slate-400 hidden sm:inline shrink-0">Enterprise Growth</span>
                      <span className="text-[#84CC16] font-semibold shrink-0">+₦18,000/mo</span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" />
                        <span className="text-white font-medium truncate">
                          Mombasa Logistics &amp; Freight (Kenya)
                        </span>
                      </div>
                      <span className="text-slate-400 hidden sm:inline shrink-0">Multi-Branch Pro</span>
                      <span className="text-[#84CC16] font-semibold shrink-0">+KSh 3,000/mo</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Column: African Business Team + Mobile Preview (4 cols) */}
              <div className="lg:col-span-4 flex flex-col justify-between gap-4">
                <div className="relative rounded-2xl overflow-hidden border border-slate-700/80 group">
                  <img
                    src={imgAfricanTeam}
                    alt="African business accountants and consultants collaborating on MsmeBooks platform"
                    className="w-full h-48 sm:h-52 object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0A192F] via-[#0A192F]/40 to-transparent" />
                  <div className="absolute bottom-3 left-3 right-3">
                    <span className="inline-block px-2 py-0.5 rounded text-[10px] font-bold bg-[#84CC16] text-[#0A192F] mb-1">
                      Real African Professionals
                    </span>
                    <p className="text-xs text-white font-medium leading-snug">
                      Accountants, advisors and tech resellers collaborating with SME clients across African cities.
                    </p>
                  </div>
                </div>

                <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-[#0F4C81]/40 rounded-2xl p-4 border border-slate-700/80 text-white relative">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <Smartphone className="w-4 h-4 text-[#84CC16]" />
                      <span className="text-xs font-bold">MsmeBooks Mobile &amp; Tablet</span>
                    </div>
                    <span className="text-[10px] bg-[#84CC16]/20 text-[#84CC16] px-2 py-0.5 rounded-full font-medium">
                      Offline Ready
                    </span>
                  </div>
                  <p className="text-xs text-slate-300 mb-3">
                    Shopkeepers and SME clients issue invoices, scan barcodes, and accept payments even when internet fluctuates.
                  </p>
                  <div className="flex items-center justify-between text-xs bg-black/40 rounded-xl p-2.5 border border-white/5">
                    <span className="text-slate-400">Daily Sales Settled:</span>
                    <span className="font-mono text-[#84CC16] font-bold">₦342,800.00</span>
                  </div>
                </div>

                <div className="flex items-center justify-between bg-blue-950/60 rounded-xl p-3 border border-blue-900/60 text-xs text-slate-300">
                  <div className="flex items-center gap-2">
                    <div className="w-2.5 h-2.5 rounded-full bg-[#84CC16]" />
                    <span>Partner Hub: 1,400+ Active African Nodes</span>
                  </div>
                  <button
                    type="button"
                    onClick={onOpenApply}
                    className="text-[11px] text-sky-400 hover:text-[#84CC16] font-semibold cursor-pointer"
                  >
                    Join Network →
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
