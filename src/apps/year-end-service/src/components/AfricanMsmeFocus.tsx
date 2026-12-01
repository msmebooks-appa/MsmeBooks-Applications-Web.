import React, { useState } from 'react';
import { 
  ShoppingBag, 
  Utensils, 
  Building, 
  Home, 
  Briefcase, 
  HardHat, 
  Sparkles, 
  Globe, 
  Truck, 
  Store, 
  Smartphone, 
  Tablet, 
  Laptop, 
  CreditCard,
  CheckCircle2,
  ArrowRight,
  ShieldCheck
} from 'lucide-react';
import { AFRICAN_INDUSTRIES } from '../data/industries';
import { IndustryProfile } from '../types';
import { useLanguage } from '../context/LanguageContext';

interface AfricanMsmeFocusProps {
  onOpenGetStarted: (industryName?: string) => void;
}

export const AfricanMsmeFocus: React.FC<AfricanMsmeFocusProps> = ({ onOpenGetStarted }) => {
  const { t } = useLanguage();
  const [selectedIndustryId, setSelectedIndustryId] = useState<string>('retail');

  const selectedProfile: IndustryProfile = 
    AFRICAN_INDUSTRIES.find((ind) => ind.id === selectedIndustryId) || AFRICAN_INDUSTRIES[0];

  const iconMap: Record<string, React.ReactNode> = {
    ShoppingBag: <ShoppingBag className="w-4 h-4" />,
    Utensils: <Utensils className="w-4 h-4" />,
    Building: <Building className="w-4 h-4" />,
    Home: <Home className="w-4 h-4" />,
    Briefcase: <Briefcase className="w-4 h-4" />,
    HardHat: <HardHat className="w-4 h-4" />,
    Sparkles: <Sparkles className="w-4 h-4" />,
    Globe: <Globe className="w-4 h-4" />,
    Truck: <Truck className="w-4 h-4" />,
    Store: <Store className="w-4 h-4" />,
  };

  return (
    <section 
      id="african-focus"
      className="py-16 lg:py-24 bg-white dark:bg-[#060c18] border-b border-slate-200 dark:border-slate-800 relative overflow-hidden transition-colors duration-200"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-14">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 text-[#0866FF] dark:text-blue-300 text-xs font-bold mb-4 uppercase tracking-wider">
            <Globe className="w-3.5 h-3.5 text-[#84cc16]" />
            <span>{t('africanFocus.badge')}</span>
          </div>

          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#0b1528] dark:text-white tracking-tight leading-tight mb-5 font-display">
            {t('africanFocus.heading')}
          </h2>

          <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed">
            {t('africanFocus.subtitle')}
          </p>
        </div>

        {/* Industry Pill Selector Tabs */}
        <div className="flex overflow-x-auto pb-3 mb-8 gap-2 no-scrollbar sm:justify-center">
          {AFRICAN_INDUSTRIES.map((ind) => {
            const isSelected = ind.id === selectedIndustryId;
            return (
              <button
                key={ind.id}
                type="button"
                onClick={() => setSelectedIndustryId(ind.id)}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all duration-200 border ${
                  isSelected
                    ? 'bg-[#0866FF] dark:bg-blue-600 text-white border-[#0866FF] dark:border-blue-500 shadow-md shadow-[#0866FF]/20 scale-102'
                    : 'bg-slate-50 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 border-slate-200 dark:border-slate-700'
                }`}
              >
                <span className={isSelected ? 'text-[#84cc16]' : 'text-slate-400 dark:text-slate-500'}>
                  {iconMap[ind.iconName]}
                </span>
                <span>{ind.name}</span>
              </button>
            );
          })}
        </div>

        {/* Active Industry Deep-Dive Display Card */}
        <div className="rounded-3xl bg-slate-50/80 dark:bg-[#0c1527] border border-slate-200/90 dark:border-slate-800 shadow-sm overflow-hidden mb-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center p-6 sm:p-10">
            
            {/* Left Column: Authentic African Business Photography (Linked to Sign Up / Sign In) */}
            <div className="lg:col-span-6 relative">
              <a
                href="/get-started"
                className="block relative rounded-2xl overflow-hidden shadow-xl border border-slate-200 dark:border-slate-700 aspect-[4/3] group"
                aria-label={`Get started with MsmeBooks for ${selectedProfile.name}`}
              >
                <img
                  src={selectedProfile.image}
                  alt={`${selectedProfile.name} in modern African enterprise`}
                  className="w-full h-full object-cover object-center group-hover:scale-103 transition-transform duration-500"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0652CC] via-[#0866FF]/25 to-transparent" />
                
                {/* Floating Metric Badge */}
                <div className="absolute bottom-4 left-4 right-4 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md rounded-xl p-3 shadow-lg border border-white/60 dark:border-slate-700 flex items-center justify-between text-xs">
                  <div>
                    <span className="text-[10px] font-bold uppercase text-slate-400 dark:text-slate-400 block">Demonstrated Impact:</span>
                    <span className="font-extrabold text-[#0866FF] dark:text-[#38bdf8] text-sm">{selectedProfile.metrics}</span>
                  </div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-[#84cc16]/20 text-[#3f6212] dark:text-[#84cc16] border border-[#84cc16]/40">
                    Industry Proven
                  </span>
                </div>
              </a>
            </div>

            {/* Right Column: Tailored Solution & Workflow Details */}
            <div className="lg:col-span-6 space-y-5">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-[#0866FF] dark:text-blue-300">
                <span>{selectedProfile.tagline}</span>
              </div>

              <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white font-display">
                {selectedProfile.name}
              </h3>

              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {selectedProfile.description}
              </p>

              {/* Challenge vs MsmeBooks Solution */}
              <div className="space-y-3 pt-1">
                <div className="p-3 rounded-xl bg-rose-50/70 dark:bg-rose-950/25 border border-rose-200/80 dark:border-rose-900/50 text-xs">
                  <div className="font-bold text-rose-900 dark:text-rose-400 mb-0.5">Typical Pain Point:</div>
                  <p className="text-rose-800 dark:text-rose-300 leading-normal">{selectedProfile.keyChallenge}</p>
                </div>

                <div className="p-3 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/25 border border-emerald-200/80 dark:border-emerald-900/50 text-xs">
                  <div className="font-bold text-emerald-950 dark:text-emerald-300 flex items-center gap-1.5 mb-0.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#84cc16]" />
                    <span>MsmeBooks Solution:</span>
                  </div>
                  <p className="text-emerald-900 dark:text-emerald-300 leading-normal">{selectedProfile.msmeSolution}</p>
                </div>
              </div>

              {/* Recommended feature tools */}
              <div className="pt-2">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                  Specialized Modules Included:
                </div>
                <div className="flex flex-wrap gap-2">
                  {selectedProfile.recommendedTools.map((tool, i) => (
                    <span
                      key={i}
                      className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300 shadow-2xs"
                    >
                      {tool}
                    </span>
                  ))}
                </div>
              </div>

              <div className="pt-3">
                <a
                  href="/get-started"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#0866FF] hover:bg-[#0652CC] text-white text-xs sm:text-sm font-bold shadow-sm transition-all"
                >
                  <span>Explore for {selectedProfile.name}</span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#84cc16]" />
                </a>
              </div>

            </div>

          </div>
        </div>

        {/* Multi-Device Accessibility Ribbon (Smartphones, Tablets, Laptops, POS) */}
        <div className="rounded-2xl bg-gradient-to-r from-[#0652CC] via-[#0866FF] to-[#0046B8] text-white p-6 sm:p-8 shadow-xl">
          <div className="flex flex-col lg:flex-row items-center justify-between gap-6">
            <div className="space-y-1 text-center lg:text-left">
              <h4 className="text-base sm:text-lg font-bold font-display">
                Runs on Every Device in Your Business
              </h4>
              <p className="text-xs sm:text-sm text-blue-100 max-w-xl">
                Whether on the shop counter, out on client visits, or at the executive desk.
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 w-full lg:w-auto">
              <div className="flex items-center gap-2.5 p-3 rounded-xl bg-white/15 border border-white/20 text-xs font-semibold">
                <Smartphone className="w-4 h-4 text-[#B7F000] shrink-0" />
                <span>Smartphones</span>
              </div>
              <div className="flex items-center gap-2.5 p-3 rounded-xl bg-white/15 border border-white/20 text-xs font-semibold">
                <Tablet className="w-4 h-4 text-[#B7F000] shrink-0" />
                <span>Tablets & iPads</span>
              </div>
              <div className="flex items-center gap-2.5 p-3 rounded-xl bg-white/15 border border-white/20 text-xs font-semibold">
                <Laptop className="w-4 h-4 text-[#B7F000] shrink-0" />
                <span>Laptops & Desktops</span>
              </div>
              <div className="flex items-center gap-2.5 p-3 rounded-xl bg-white/15 border border-white/20 text-xs font-semibold">
                <CreditCard className="w-4 h-4 text-[#B7F000] shrink-0" />
                <span>Smart POS Terminals</span>
              </div>
            </div>
          </div>
        </div>

      </div>
    </section>
  );
};
