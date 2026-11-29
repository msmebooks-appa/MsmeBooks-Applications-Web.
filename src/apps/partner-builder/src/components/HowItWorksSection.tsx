import React, { useState } from 'react';
import {
  UserPlus,
  CheckCircle2,
  GraduationCap,
  Rocket,
  TrendingUp,
  ArrowRight,
  Clock,
  Sparkles,
  Zap
} from 'lucide-react';

interface HowItWorksSectionProps {
  onOpenApply: () => void;
}

export const HowItWorksSection: React.FC<HowItWorksSectionProps> = ({ onOpenApply }) => {
  const [activeStepIndex, setActiveStepIndex] = useState<number>(0);

  const steps = [
    {
      step: '01',
      title: 'APPLY & JOIN',
      summary: 'Register for the MsmeBooks Partner Program in 2 minutes.',
      details:
        'Complete our streamlined online partner application detailing your business entity, professional category, region, and client specialisations to receive verified Partner Portal access.',
      duration: '2 Minutes',
      portalStatus: 'Tracked in Portal',
      icon: UserPlus
    },
    {
      step: '02',
      title: 'GET APPROVED',
      summary: 'Verify credentials and unlock your official tier & Partner ID.',
      details:
        'Our Partner Operations team reviews your credentials, assigns your starting commission tier (Bronze through Platinum), and issues your unique verifiable Partner ID and metallic badge.',
      duration: '24–48 Hours',
      portalStatus: 'Tracked in Portal',
      icon: CheckCircle2
    },
    {
      step: '03',
      title: 'GET TRAINED & LEARN',
      summary: 'Master MsmeBooks products, use cases & Academy certifications.',
      details:
        'Access your Partner Portal, download official metallic badges, explore high-yield video courses, sales toolkits, and interactive sandboxes to earn your Certified Advisor credentials.',
      duration: 'Self-Paced',
      portalStatus: 'Tracked in Portal',
      icon: GraduationCap
    },
    {
      step: '04',
      title: 'PROMOTE, REFER & DEPLOY',
      summary: 'Introduce MsmeBooks to clients, deploy POS & bill setup fees.',
      details:
        'Share your personalized partner link, onboard retail, wholesale, and service clients via your multi-tenant console, deploy POS hardware, and retain 100% of your direct setup fees.',
      duration: 'Immediate',
      portalStatus: 'Tracked in Portal',
      icon: Rocket
    },
    {
      step: '05',
      title: 'EARN & GROW',
      summary: 'Collect up to 40% recurring commission and scale tiers.',
      details:
        'Track conversions in real time, receive up to 40% recurring monthly commissions deposited directly into your bank or mobile money account, and automatically advance to higher tiers.',
      duration: 'Ongoing Monthly',
      portalStatus: 'Tracked in Portal',
      icon: TrendingUp
    }
  ];

  const activeStep = steps[activeStepIndex];

  return (
    <section
      id="how-it-works"
      className="py-20 lg:py-28 bg-[#0A192F] text-white relative overflow-hidden border-b border-slate-800"
    >
      {/* Background glowing accents */}
      <div className="absolute top-0 right-1/4 w-96 h-96 bg-[#0F4C81]/30 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-1/4 w-96 h-96 bg-[#84CC16]/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 text-[#84CC16] text-xs font-bold uppercase tracking-wider mb-4 border border-white/10">
            <Zap className="w-3.5 h-3.5 text-[#84CC16]" />
            <span>Fast-Track Onboarding Lifecycle</span>
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white tracking-tight font-display">
            How the Partner Programme Works
          </h2>
          <p className="mt-4 text-base sm:text-lg text-slate-300 leading-relaxed">
            A transparent, frictionless 5-step journey from initial registration to collecting your first recurring commission in as little as 14 days — engineered for African firms and tech consultants.
          </p>
        </div>

        {/* 5-Step Interactive Dark Timeline Flow */}
        <div className="relative">
          {/* Connecting progress line on desktop */}
          <div className="hidden lg:block absolute top-24 left-8 right-8 h-0.5 bg-slate-800 z-0">
            <div
              className="h-full bg-gradient-to-r from-[#0F4C81] via-[#84CC16] to-emerald-400 transition-all duration-500"
              style={{ width: `${((activeStepIndex + 1) / steps.length) * 100}%` }}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-5 relative z-10">
            {steps.map((step, idx) => {
              const Icon = step.icon;
              const isActive = activeStepIndex === idx;
              return (
                <button
                  key={step.step}
                  type="button"
                  onClick={() => setActiveStepIndex(idx)}
                  className={`text-left rounded-2xl p-5 transition-all duration-300 border flex flex-col justify-between cursor-pointer ${
                    isActive
                      ? 'bg-gradient-to-b from-slate-800/95 to-slate-900 border-[#84CC16] shadow-xl shadow-[#84CC16]/15 lg:-translate-y-1.5 ring-1 ring-[#84CC16]/40'
                      : 'bg-slate-900/65 hover:bg-slate-800/75 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div>
                    {/* Step Number & Icon */}
                    <div className="flex items-center justify-between mb-4">
                      <span
                        className={`text-2xl font-extrabold font-display ${
                          isActive ? 'text-[#84CC16]' : 'text-slate-400'
                        }`}
                      >
                        {step.step}
                      </span>
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors ${
                          isActive
                            ? 'bg-[#84CC16] text-[#0A192F] shadow-md shadow-[#84CC16]/30'
                            : 'bg-slate-800 text-slate-300 border border-slate-700'
                        }`}
                      >
                        <Icon className="w-5 h-5" />
                      </div>
                    </div>

                    <h3 className="text-base font-extrabold text-white tracking-wide uppercase mb-2 font-display">
                      {step.title}
                    </h3>

                    <p className="text-xs font-semibold text-[#84CC16] mb-2.5 leading-snug">
                      {step.summary}
                    </p>

                    <p className="text-xs text-slate-300 leading-relaxed mb-5">
                      {step.details}
                    </p>
                  </div>

                  {/* Duration & Portal Status Footer */}
                  <div className="pt-3 border-t border-slate-800/90 space-y-1.5 text-[11px]">
                    <div className="flex items-center justify-between text-slate-400">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3 text-[#84CC16]" />
                        Estimated:
                      </span>
                      <span className="font-bold text-white">{step.duration}</span>
                    </div>
                    <div className="text-[#84CC16] font-semibold">{step.portalStatus}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Active Step Focus Bar & Action CTA */}
        <div className="mt-12 rounded-2xl bg-gradient-to-r from-slate-900 via-[#0F4C81]/45 to-slate-900 border border-slate-700/80 p-6 sm:p-7 flex flex-col md:flex-row items-center justify-between gap-6 max-w-5xl mx-auto shadow-xl">
          <div className="flex items-center gap-4 text-left">
            <div className="w-12 h-12 rounded-xl bg-[#84CC16]/20 border border-[#84CC16]/40 flex items-center justify-center text-[#84CC16] shrink-0">
              <Sparkles className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-base sm:text-lg font-bold text-white">
                Step {activeStep.step}: {activeStep.title}
              </h4>
              <p className="text-xs sm:text-sm text-slate-300 mt-0.5 leading-relaxed">
                {activeStep.details}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenApply}
            className="w-full md:w-auto whitespace-nowrap px-7 py-3.5 rounded-xl bg-[#84CC16] hover:bg-[#9BE22D] text-[#0A192F] font-extrabold text-sm shadow-lg shadow-[#84CC16]/20 transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>Start Step {activeStep.step} Today</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </section>
  );
};
