import React, { useState, useEffect } from 'react';
import {
  Globe,
  Cpu,
  TrendingUp,
  Users2,
  Rocket,
  HeartHandshake,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export const WhyWorkHere: React.FC = () => {
  const { tr } = useLanguage();
  const [slideIndex, setSlideIndex] = useState(0);
  const [cardsPerView, setCardsPerView] = useState(() => {
    if (typeof window === 'undefined') return 3;
    if (window.innerWidth < 768) return 1;
    if (window.innerWidth < 1024) return 2;
    return 3;
  });

  useEffect(() => {
    const updateCards = () => {
      if (window.innerWidth < 768) setCardsPerView(1);
      else if (window.innerWidth < 1024) setCardsPerView(2);
      else setCardsPerView(3);
    };
    window.addEventListener('resize', updateCards);
    return () => window.removeEventListener('resize', updateCards);
  }, []);

  useEffect(() => {
    setSlideIndex(0);
  }, [cardsPerView]);

  const benefits = [
    {
      icon: <Globe className="w-6 h-6 text-[#0066CC] dark:text-[#38BDF8]" />,
      title: tr.whyWorkHere.benefit1Title,
      description: tr.whyWorkHere.benefit1Desc,
    },
    {
      icon: <Cpu className="w-6 h-6 text-[#0066CC] dark:text-[#38BDF8]" />,
      title: tr.whyWorkHere.benefit2Title,
      description: tr.whyWorkHere.benefit2Desc,
    },
    {
      icon: <TrendingUp className="w-6 h-6 text-[#0066CC] dark:text-[#38BDF8]" />,
      title: tr.whyWorkHere.benefit3Title,
      description: tr.whyWorkHere.benefit3Desc,
    },
    {
      icon: <Users2 className="w-6 h-6 text-[#0066CC] dark:text-[#38BDF8]" />,
      title: tr.whyWorkHere.benefit4Title,
      description: tr.whyWorkHere.benefit4Desc,
    },
    {
      icon: <Rocket className="w-6 h-6 text-[#0066CC] dark:text-[#38BDF8]" />,
      title: tr.whyWorkHere.benefit5Title,
      description: tr.whyWorkHere.benefit5Desc,
    },
    {
      icon: <HeartHandshake className="w-6 h-6 text-[#0066CC] dark:text-[#38BDF8]" />,
      title: tr.whyWorkHere.benefit6Title,
      description: tr.whyWorkHere.benefit6Desc,
    },
  ];

  const totalPages = Math.max(1, Math.ceil(benefits.length / cardsPerView));
  const safePage = Math.min(slideIndex, totalPages - 1);

  return (
    <section id="why-msmebooks" className="py-20 bg-slate-50 dark:bg-[#0B132B] border-b border-slate-200 dark:border-slate-800 transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-14">
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#0066CC] dark:text-[#38BDF8] mb-3">
            <span className="w-2 h-2 rounded-full bg-[#B5E61D]" />
            <span>{tr.whyWorkHere.kicker}</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-[#14243A] dark:text-white tracking-tight">
            {tr.whyWorkHere.title}
          </h2>
          <p className="text-slate-600 dark:text-slate-300 text-base sm:text-lg mt-4 leading-relaxed font-normal">
            {tr.whyWorkHere.desc}
          </p>
        </div>

        {/* 6 Benefit Cards Horizontal Slider (slides 3 cards at a time on desktop) */}
        <div className="overflow-hidden -mx-3 py-1">
          <div
            className="flex transition-transform duration-500 ease-out"
            style={{
              transform: `translateX(-${safePage * 100}%)`,
            }}
          >
            {benefits.map((card, idx) => (
              <div
                key={idx}
                className="shrink-0 px-3 flex"
                style={{ width: `${100 / cardsPerView}%` }}
              >
                <div className="w-full bg-white dark:bg-[#131D35] p-7 rounded-2xl border border-slate-200/90 dark:border-slate-700/80 hover:border-[#0066CC]/50 dark:hover:border-[#38BDF8]/60 hover:shadow-md transition-all duration-200 flex flex-col">
                  <div className="w-12 h-12 rounded-xl bg-blue-50/80 dark:bg-blue-950/60 border border-blue-100 dark:border-blue-800/80 flex items-center justify-center mb-5 shrink-0">
                    {card.icon}
                  </div>
                  <h3 className="text-lg font-bold text-[#14243A] dark:text-white mb-2">{card.title}</h3>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed font-normal">{card.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom Slider Controls & Pagination Dots */}
        {totalPages > 1 && (
          <div className="mt-8 flex items-center justify-center gap-4">
            <button
              type="button"
              aria-label="Previous benefits"
              onClick={() => setSlideIndex((prev) => (prev <= 0 ? totalPages - 1 : prev - 1))}
              className="w-10 h-10 rounded-full bg-white dark:bg-[#131D35] border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-[#0066CC] hover:text-[#0066CC] dark:hover:border-[#38BDF8] dark:hover:text-[#38BDF8] shadow-sm flex items-center justify-center transition-all cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2">
              {Array.from({ length: totalPages }).map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  aria-label={`View benefits page ${idx + 1} of ${totalPages}`}
                  onClick={() => setSlideIndex(idx)}
                  className={`h-2.5 rounded-full transition-all cursor-pointer ${
                    safePage === idx
                      ? 'w-8 bg-[#0066CC] dark:bg-[#38BDF8]'
                      : 'w-2.5 bg-slate-300 dark:bg-slate-700 hover:bg-slate-400'
                  }`}
                />
              ))}
            </div>

            <button
              type="button"
              aria-label="Next benefits"
              onClick={() => setSlideIndex((prev) => (prev >= totalPages - 1 ? 0 : prev + 1))}
              className="w-10 h-10 rounded-full bg-white dark:bg-[#131D35] border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-[#0066CC] hover:text-[#0066CC] dark:hover:border-[#38BDF8] dark:hover:text-[#38BDF8] shadow-sm flex items-center justify-center transition-all cursor-pointer"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        )}
      </div>
    </section>
  );
};
