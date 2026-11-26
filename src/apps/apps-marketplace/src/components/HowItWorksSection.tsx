import React from 'react';
import { Search, CheckSquare, Zap, ArrowRight } from 'lucide-react';

interface HowItWorksSectionProps {
  onExploreClick: () => void;
}

export const HowItWorksSection: React.FC<HowItWorksSectionProps> = ({ onExploreClick }) => {
  const steps = [
    {
      step: '01',
      title: 'Discover',
      description: 'Search and browse business apps, official add-ons, and payment integrations relevant to your industry and operational needs.',
      icon: Search,
      highlight: 'Filtered by industry & regional currency',
    },
    {
      step: '02',
      title: 'Evaluate',
      description: 'Review features, system compatibility, plan requirements, pricing transparency, and developer security credentials.',
      icon: CheckSquare,
      highlight: 'Clear pricing with zero surprise charges',
    },
    {
      step: '03',
      title: 'Connect and Grow',
      description: 'Activate native add-ons with one click or link third-party services securely via OAuth and scoped API tokens.',
      icon: Zap,
      highlight: 'Automatic ledger & stock synchronization',
    },
  ];

  return (
    <section className="py-16 bg-white dark:bg-[#070D1D] border-b border-slate-200/80 dark:border-slate-800 transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#0A58CA] dark:text-[#84CC16] mb-2">
            <span>TRANSPARENT 3-STEP INTEGRATION</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            How the MsmeBooks Marketplace Works
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-2">
            Designed for business owners who want powerful tools without technical friction or risky custom development.
          </p>
        </div>

        {/* Steps Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
          {steps.map((s, idx) => {
            const Icon = s.icon;
            return (
              <div
                key={s.step}
                className="relative bg-slate-50/80 dark:bg-[#0F1B33] rounded-2xl border border-slate-200/90 dark:border-slate-800 p-7 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-5">
                    <span className="text-2xl font-black text-[#0A58CA] dark:text-[#84CC16] font-mono tabular-nums">{s.step}</span>
                    <div className="w-10 h-10 rounded-xl bg-white dark:bg-[#152342] border border-slate-200 dark:border-slate-700 flex items-center justify-center text-[#0A58CA] dark:text-blue-400 shadow-2xs">
                      <Icon className="w-5 h-5" />
                    </div>
                  </div>

                  <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">{s.title}</h3>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-4">{s.description}</p>
                </div>

                <div className="pt-3 border-t border-slate-200/60 dark:border-slate-800 text-[11px] font-semibold text-[#0A58CA] dark:text-[#84CC16] flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#84CC16]" />
                  <span>{s.highlight}</span>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-10 text-center">
          <button
            onClick={onExploreClick}
            className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#0A58CA] hover:bg-[#07419A] rounded-xl shadow-xs transition-all"
          >
            <span>Explore Available Apps</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </section>
  );
};
