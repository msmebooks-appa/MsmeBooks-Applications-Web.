import React from 'react';
import { ArrowRight, ArrowUpRight, CheckCircle2 } from 'lucide-react';

interface FinalConversionSectionProps {
  onExploreClick: () => void;
  onPartnerClick: () => void;
}

export const FinalConversionSection: React.FC<FinalConversionSectionProps> = ({
  onExploreClick,
  onPartnerClick,
}) => {
  return (
    <section className="py-20 bg-[#0A58CA] dark:bg-[#073C8A] text-white relative overflow-hidden transition-colors duration-200">
      {/* Background Decorative Rings */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-white/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-80 h-80 bg-[#84CC16]/10 rounded-full blur-2xl pointer-events-none" />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative space-y-6">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-white/10 rounded-full text-xs font-bold uppercase tracking-wider text-white">
          <span className="w-1.5 h-1.5 rounded-full bg-[#84CC16]" />
          <span>CONNECTED SAAS ECOSYSTEM</span>
        </div>

        <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white leading-tight">
          Your Business. Your Tools. <br />
          <span className="text-[#84CC16]">One Connected Ecosystem</span>.
        </h2>

        <p className="text-base sm:text-lg text-blue-100 max-w-2xl mx-auto leading-relaxed">
          Find the apps and integrations that help your business do more with MsmeBooks.
        </p>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-4">
          <button
            type="button"
            onClick={onExploreClick}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-4 text-sm font-bold text-[#0A58CA] bg-white hover:bg-blue-50 active:bg-blue-100 rounded-xl shadow-lg transition-all cursor-pointer"
          >
            <span>Explore the Marketplace</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <a
            href="/get-started?screen=signup-personal"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-4 text-sm font-bold text-slate-950 bg-[#84CC16] hover:bg-[#74be0f] rounded-xl shadow-md transition-all"
          >
            <span>Get Started Free</span>
            <ArrowUpRight className="w-4 h-4" />
          </a>

          <button
            type="button"
            onClick={onPartnerClick}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-4 text-sm font-semibold text-white bg-white/10 hover:bg-white/20 border border-white/25 rounded-xl transition-all cursor-pointer"
          >
            <span>Partner With MsmeBooks</span>
          </button>
        </div>

        {/* Trust Badges */}
        <div className="pt-6 flex flex-wrap items-center justify-center gap-6 text-xs text-blue-100">
          <span className="flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-[#84CC16]" />
            Free 14-day Platform Trial
          </span>
          <span className="flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-[#84CC16]" />
            No Long-Term Contracts
          </span>
          <span className="flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-[#84CC16]" />
            Encrypted Bank-Grade Security
          </span>
        </div>
      </div>
    </section>
  );
};
