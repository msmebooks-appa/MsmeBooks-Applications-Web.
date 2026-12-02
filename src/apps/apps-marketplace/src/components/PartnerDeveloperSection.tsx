import React from 'react';
import { Code, Users, Rocket, ShieldCheck, ArrowRight, BookOpen, Terminal } from 'lucide-react';

interface PartnerDeveloperSectionProps {
  onOpenPartnerOnboardingModal: () => void;
  onOpenAppSubmitModal: () => void;
}

export const PartnerDeveloperSection: React.FC<PartnerDeveloperSectionProps> = ({
  onOpenPartnerOnboardingModal,
  onOpenAppSubmitModal,
}) => {
  return (
    <section className="py-20 bg-slate-900 dark:bg-[#060C1A] text-white relative overflow-hidden transition-colors duration-200">
      {/* Background Subtle Tech Grids */}
      <div
        className="absolute inset-0 pointer-events-none opacity-10"
        style={{
          backgroundImage: `radial-gradient(#84CC16 1px, transparent 1px)`,
          backgroundSize: '28px 28px',
        }}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/10 border border-white/15 rounded-md">
              <Code className="w-3.5 h-3.5 text-[#84CC16]" />
              <span className="text-[11px] font-bold uppercase tracking-wider text-white">
                Developer & Partner Programme
              </span>
            </div>

            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white leading-tight">
              Build With MsmeBooks. <br />
              <span className="text-[#84CC16]">Reach More Businesses</span> Across Africa.
            </h2>

            <p className="text-base text-slate-300 leading-relaxed max-w-xl">
              Bring your business application, integration or industry expertise to the MsmeBooks ecosystem and help
              businesses discover tools that solve real operational challenges.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div className="p-4 bg-white/5 border border-white/10 rounded-xl">
                <span className="text-xl font-extrabold text-[#84CC16] block font-mono">25,000+</span>
                <span className="text-xs text-slate-300 font-medium">Active Micro, Small & Medium Businesses</span>
              </div>
              <div className="p-4 bg-white/5 border border-white/10 rounded-xl">
                <span className="text-xl font-extrabold text-[#84CC16] block font-mono">75 / 25</span>
                <span className="text-xs text-slate-300 font-medium">Developer Revenue Share for Paid Add-ons</span>
              </div>
            </div>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-3">
              <button
                type="button"
                onClick={onOpenPartnerOnboardingModal}
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-semibold text-slate-950 bg-[#84CC16] hover:bg-[#74be0f] active:bg-[#68a80d] rounded-xl shadow-sm transition-all cursor-pointer"
              >
                <span>Become a Marketplace Partner</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={onOpenAppSubmitModal}
                className="inline-flex items-center justify-center gap-2 px-5 py-3.5 text-sm font-semibold text-white bg-white/10 hover:bg-white/20 border border-white/20 rounded-xl transition-all cursor-pointer"
              >
                <span>Submit an App or Integration</span>
              </button>
            </div>
          </div>

          {/* Interactive Code / API Snippet Preview */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl bg-slate-950 border border-slate-800 p-5 shadow-2xl font-mono text-xs">
              <div className="flex items-center justify-between pb-3 border-b border-slate-800 text-slate-400">
                <div className="flex items-center gap-2">
                  <Terminal className="w-4 h-4 text-[#84CC16]" />
                  <span className="text-[11px] font-bold text-slate-300">MsmeBooks Webhook Event</span>
                </div>
                <span className="text-[10px] text-emerald-400">200 OK</span>
              </div>

              <div className="pt-4 space-y-2 text-slate-300 overflow-x-auto">
                <p className="text-slate-500">// Real-time event emitted upon invoice completion</p>
                <p>
                  <span className="text-[#84CC16]">&#123;</span>
                </p>
                <p className="pl-4">
                  <span className="text-sky-300">&quot;event&quot;</span>: <span className="text-amber-300">&quot;invoice.paid&quot;</span>,
                </p>
                <p className="pl-4">
                  <span className="text-sky-300">&quot;timestamp&quot;</span>: <span className="text-slate-400">&quot;2026-10-09T14:32:00Z&quot;</span>,
                </p>
                <p className="pl-4">
                  <span className="text-sky-300">&quot;data&quot;</span>: &#123;
                </p>
                <p className="pl-8">
                  <span className="text-sky-300">&quot;invoice_id&quot;</span>: <span className="text-amber-300">&quot;INV-2026-0941&quot;</span>,
                </p>
                <p className="pl-8">
                  <span className="text-sky-300">&quot;amount&quot;</span>: <span className="text-purple-300">145000.00</span>,
                </p>
                <p className="pl-8">
                  <span className="text-sky-300">&quot;currency&quot;</span>: <span className="text-amber-300">&quot;NGN&quot;</span>,
                </p>
                <p className="pl-8">
                  <span className="text-sky-300">&quot;gateway&quot;</span>: <span className="text-amber-300">&quot;paystack&quot;</span>,
                </p>
                <p className="pl-8">
                  <span className="text-sky-300">&quot;reconciled_ledger&quot;</span>: <span className="text-emerald-400">true</span>
                </p>
                <p className="pl-4">&#125;</p>
                <p>
                  <span className="text-[#84CC16]">&#125;</span>
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between text-[11px] text-slate-400">
                <span>OAuth 2.0 &amp; Scoped Bearer Tokens</span>
                <a
                  href="https://docs.msmebooks.org/api"
                  target="_blank"
                  rel="noreferrer"
                  className="text-[#84CC16] hover:underline flex items-center gap-1"
                >
                  <BookOpen className="w-3 h-3" /> API Docs
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
