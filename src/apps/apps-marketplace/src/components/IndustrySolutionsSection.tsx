import React from 'react';
import { INDUSTRY_SOLUTIONS } from '../data/marketplaceData';
import { DynamicIcon } from './DynamicIcon';
import { IndustryItem } from '../types/marketplace';
import { ArrowRight, Layers, AlertCircle, CheckCircle2 } from 'lucide-react';

interface IndustrySolutionsSectionProps {
  onSelectIndustry: (industryTitle: string) => void;
}

export const IndustrySolutionsSection: React.FC<IndustrySolutionsSectionProps> = ({
  onSelectIndustry,
}) => {
  return (
    <section id="industry-solutions" className="py-16 bg-slate-50/70 dark:bg-[#080E20] border-b border-slate-200/80 dark:border-slate-800 transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#0A58CA] dark:text-[#84CC16] mb-1">
              <span>SPECIALIZED SECTOR PACKAGES</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              Solutions Built Around Your Industry.
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-1 max-w-2xl">
              Find tools that help your business manage its unique operations without losing visibility of your
              finances and performance.
            </p>
          </div>
        </div>

        {/* Industry Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {INDUSTRY_SOLUTIONS.map((ind) => (
            <div
              key={ind.id}
              className="bg-white dark:bg-[#0F1B33] rounded-2xl border border-slate-200/90 dark:border-slate-800 p-5 hover:border-[#0A58CA]/60 dark:hover:border-[#0A58CA] hover:shadow-lg hover:shadow-blue-500/5 transition-all flex flex-col justify-between group"
            >
              <div>
                <div className="w-12 h-12 rounded-xl bg-blue-50 dark:bg-[#132345] text-[#0A58CA] dark:text-blue-400 flex items-center justify-center mb-4 group-hover:scale-105 transition-transform">
                  <DynamicIcon name={ind.iconName} className="w-6 h-6" />
                </div>

                <h3 className="text-base font-bold text-slate-900 dark:text-white group-hover:text-[#0A58CA] dark:group-hover:text-[#84CC16] transition-colors mb-2">
                  {ind.title}
                </h3>

                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
                  {ind.description}
                </p>

                {/* Business Challenge Solved */}
                <div className="p-3 bg-slate-50 dark:bg-[#121F3D] rounded-xl border border-slate-100 dark:border-slate-800 mb-4 space-y-1">
                  <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    <AlertCircle className="w-3 h-3 text-[#0A58CA] dark:text-[#84CC16]" />
                    <span>Challenges Solved</span>
                  </div>
                  <p className="text-[11px] text-slate-600 dark:text-slate-300 line-clamp-2">
                    {ind.businessProblem}
                  </p>
                </div>

                {/* Relevant Modules */}
                <div className="mb-4">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 block mb-1.5">
                    Pre-Configured Modules
                  </span>
                  <div className="flex flex-wrap gap-1 text-[11px] text-slate-600 dark:text-slate-300">
                    {ind.relevantModules.map((mod, i) => (
                      <span key={i} className="bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded text-[10px]">
                        {mod}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Action */}
              <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  onClick={() => onSelectIndustry(ind.title)}
                  className="w-full inline-flex items-center justify-between text-xs font-bold text-[#0A58CA] dark:text-[#84CC16] hover:text-[#07419A] dark:hover:text-[#9AE61C] group-hover:translate-x-0.5 transition-all py-1"
                >
                  <span>Explore {ind.title.split(' ')[0]} Tools</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
