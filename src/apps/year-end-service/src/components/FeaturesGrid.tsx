import React, { useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  Landmark,
  Receipt,
  ShieldCheck,
  CalendarCheck,
  BarChart3,
  CreditCard,
  TrendingUp,
  FileText,
  Users,
  Layers,
  Building2,
  Cloud,
  LayoutDashboard,
  Clock,
  CheckCircle2,
  Search,
  Sparkles,
  ArrowRight,
  Lightbulb,
} from 'lucide-react';
import { ALL_16_FEATURES, FeatureItem } from '../data/features';
import { useLanguage } from '../context/LanguageContext';

interface FeaturesGridProps {
  onOpenGetStarted: (featureName?: string) => void;
}

interface CircularAdoptionRingProps {
  percentage: number;
  progressFactor: number;
  label: string;
}

const CircularAdoptionRing: React.FC<CircularAdoptionRingProps> = ({
  percentage,
  progressFactor,
  label,
}) => {
  const size = 48;
  const strokeWidth = 4.5;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  const clampedFactor = Math.max(0, Math.min(1, progressFactor));
  const currentPercent = Math.round(percentage * clampedFactor);
  const targetRatio = Math.max(0, Math.min(100, percentage * clampedFactor)) / 100;
  const dashOffset = circumference * (1 - targetRatio);

  return (
    <div
      className="relative w-12 h-12 shrink-0 flex items-center justify-center"
      role="progressbar"
      aria-valuenow={currentPercent}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={`${label}: ${percentage}% MSME adoption`}
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="-rotate-90"
        aria-hidden="true"
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={strokeWidth}
          className="stroke-slate-200 dark:stroke-slate-800"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          className="stroke-[#65a30d] dark:stroke-[#84cc16]"
        />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center text-[11px] font-extrabold text-[#0b1528] dark:text-white tabular-nums tracking-tight">
        {currentPercent}%
      </span>
    </div>
  );
};

interface FeatureCardProps {
  feature: FeatureItem;
  icon: React.ReactNode;
  onOpenGetStarted: (featureName?: string) => void;
}

const FeatureCard: React.FC<FeatureCardProps> = ({
  feature,
  icon,
  onOpenGetStarted,
}) => {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const targetFactorRef = useRef<number>(0);
  const currentFactorRef = useRef<number>(0);
  const rafRef = useRef<number | null>(null);
  const [displayFactor, setDisplayFactor] = useState<number>(0);
  const [isTooltipOpen, setIsTooltipOpen] = useState<boolean>(false);
  const [tooltipPlacement, setTooltipPlacement] = useState<'above' | 'belowHeader'>('above');

  const updateTooltipPlacement = () => {
    const rect = cardRef.current?.getBoundingClientRect();
    if (!rect) return;
    setTooltipPlacement(rect.top < 175 ? 'belowHeader' : 'above');
  };

  const handleOpenTooltip = () => {
    updateTooltipPlacement();
    setIsTooltipOpen(true);
  };

  const handleCloseTooltip = () => {
    setIsTooltipOpen(false);
  };

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const stepAnimation = () => {
      const diff = targetFactorRef.current - currentFactorRef.current;
      if (Math.abs(diff) < 0.004) {
        currentFactorRef.current = targetFactorRef.current;
        setDisplayFactor(currentFactorRef.current);
        rafRef.current = null;
        return;
      }

      currentFactorRef.current += diff * 0.14;
      setDisplayFactor(currentFactorRef.current);
      rafRef.current = window.requestAnimationFrame(stepAnimation);
    };

    const scheduleAnimation = () => {
      if (prefersReducedMotion) {
        currentFactorRef.current = targetFactorRef.current;
        setDisplayFactor(currentFactorRef.current);
        return;
      }
      if (rafRef.current === null) {
        rafRef.current = window.requestAnimationFrame(stepAnimation);
      }
    };

    const computeScrollTarget = () => {
      const el = cardRef.current;
      if (!el) return;

      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 800;

      // Start filling as card enters bottom 96% of viewport, reach 100% by 68%
      const startY = vh * 0.96;
      const endY = vh * 0.68;
      const raw = (startY - rect.top) / Math.max(1, startY - endY);
      const clamped = Math.max(0, Math.min(1, raw));

      // Keep progress smoothly latched once card enters well into view,
      // while allowing upward scroll-back below viewport to reset gracefully
      if (rect.top > vh * 1.05) {
        targetFactorRef.current = 0;
      } else {
        targetFactorRef.current = clamped;
      }

      scheduleAnimation();
    };

    computeScrollTarget();

    window.addEventListener('scroll', computeScrollTarget, { passive: true });
    window.addEventListener('resize', computeScrollTarget, { passive: true });

    return () => {
      window.removeEventListener('scroll', computeScrollTarget);
      window.removeEventListener('resize', computeScrollTarget);
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }
    };
  }, [feature.id]);

  const tooltipId = `tax-quick-fact-${feature.id}`;

  return (
    <div
      ref={cardRef}
      onMouseEnter={handleOpenTooltip}
      onMouseLeave={handleCloseTooltip}
      onKeyDown={(e) => {
        if (e.key === 'Escape') handleCloseTooltip();
      }}
      className={`group relative rounded-2xl bg-white dark:bg-[#0b1424] p-5 border border-slate-200/80 dark:border-slate-800 hover:border-blue-300 dark:hover:border-blue-700 hover:shadow-lg transition-all duration-200 flex flex-col justify-between ${
        isTooltipOpen ? 'z-30' : 'hover:z-20 focus-within:z-20'
      }`}
    >
      {/* Informative Tax Compliance Quick Fact Tooltip */}
      <div
        id={tooltipId}
        role="tooltip"
        aria-hidden={!isTooltipOpen}
        className={`pointer-events-none absolute z-40 transition-all duration-200 motion-reduce:transition-none ${
          tooltipPlacement === 'above'
            ? 'bottom-full mb-2.5 inset-x-0'
            : 'top-16 inset-x-3'
        } ${
          isTooltipOpen
            ? 'opacity-100 translate-y-0 scale-100'
            : 'opacity-0 translate-y-1.5 scale-[0.98]'
        }`}
      >
        <div className="relative rounded-2xl bg-[#0f2b5c] dark:bg-[#0f1f3d] text-white border border-blue-800/80 dark:border-[#84cc16]/45 p-3.5 shadow-2xl">
          <div className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider text-[#a3e635] mb-1">
            <Lightbulb className="w-3.5 h-3.5 text-[#84cc16] shrink-0" />
            <span>Quick Fact · Tax Compliance</span>
          </div>
          <p className="text-xs leading-relaxed text-slate-100">
            {feature.taxQuickFact}
          </p>
          {tooltipPlacement === 'above' && (
            <div
              aria-hidden="true"
              className="w-3 h-3 bg-[#0f2b5c] dark:bg-[#0f1f3d] border-r border-b border-blue-800/80 dark:border-[#84cc16]/45 rotate-45 absolute -bottom-1.5 left-8"
            />
          )}
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between gap-2 mb-4">
          <div className="w-10 h-10 rounded-xl bg-[#0f2b5c] dark:bg-blue-950/80 border border-transparent dark:border-blue-800 flex items-center justify-center shadow-xs group-hover:scale-105 transition-transform text-[#84cc16] shrink-0">
            {icon}
          </div>

          <div className="flex items-center gap-1.5 min-w-0">
            {feature.highlight && (
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-[#84cc16]/20 text-[#3f6212] dark:text-[#a3e635] border border-[#84cc16]/30 truncate">
                {feature.highlight}
              </span>
            )}
            <button
              type="button"
              onClick={() => {
                updateTooltipPlacement();
                setIsTooltipOpen((prev) => !prev);
              }}
              onFocus={handleOpenTooltip}
              onBlur={handleCloseTooltip}
              aria-describedby={isTooltipOpen ? tooltipId : undefined}
              aria-label={`Tax compliance quick fact for ${feature.title}`}
              title="Hover or tap for tax compliance quick fact"
              className="w-6 h-6 rounded-full bg-slate-100 dark:bg-slate-800/90 hover:bg-[#0f2b5c] dark:hover:bg-[#84cc16] text-slate-500 dark:text-slate-300 hover:text-white dark:hover:text-[#0b1528] border border-slate-200 dark:border-slate-700 flex items-center justify-center shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#84cc16] cursor-pointer"
            >
              <Lightbulb className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <h3 className="text-base font-bold text-slate-900 dark:text-white mb-2 font-display">
          {feature.title}
        </h3>

        <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
          {feature.description}
        </p>
      </div>

      <div className="mt-4">
        <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-[#0f1b33]/75 border border-slate-100 dark:border-slate-800/90 flex items-center gap-3">
          <CircularAdoptionRing
            percentage={feature.adoptionRate}
            progressFactor={displayFactor}
            label={feature.title}
          />
          <div className="min-w-0 flex-1">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              MSME Adoption
            </div>
            <div className="text-xs font-semibold text-slate-800 dark:text-slate-200 truncate">
              {feature.adoptionStatus}
            </div>
          </div>
        </div>

        <div className="pt-3.5 mt-3.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-400">
            {feature.category}
          </span>
          <button
            type="button"
            onClick={() => onOpenGetStarted(feature.title)}
            className="text-xs font-bold text-[#0f2b5c] dark:text-[#84cc16] hover:text-[#1e40af] dark:hover:text-[#a3e635] flex items-center gap-1 group-hover:translate-x-0.5 transition-transform"
          >
            <span>Learn more</span>
            <ArrowRight className="w-3 h-3 text-[#84cc16]" />
          </button>
        </div>
      </div>
    </div>
  );
};

export const FeaturesGrid: React.FC<FeaturesGridProps> = ({ onOpenGetStarted }) => {
  const { t } = useLanguage();
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const iconMap: Record<string, React.ReactNode> = {
    BookOpen: <BookOpen className="w-5 h-5 text-[#84cc16]" />,
    Landmark: <Landmark className="w-5 h-5 text-[#84cc16]" />,
    ReceiptPercent: <Receipt className="w-5 h-5 text-[#84cc16]" />,
    Receipt: <Receipt className="w-5 h-5 text-[#84cc16]" />,
    ShieldCheck: <ShieldCheck className="w-5 h-5 text-[#84cc16]" />,
    CalendarCheck: <CalendarCheck className="w-5 h-5 text-[#84cc16]" />,
    BarChart3: <BarChart3 className="w-5 h-5 text-[#84cc16]" />,
    CreditCard: <CreditCard className="w-5 h-5 text-[#84cc16]" />,
    TrendingUp: <TrendingUp className="w-5 h-5 text-[#84cc16]" />,
    FileText: <FileText className="w-5 h-5 text-[#84cc16]" />,
    Users: <Users className="w-5 h-5 text-[#84cc16]" />,
    Layers: <Layers className="w-5 h-5 text-[#84cc16]" />,
    Building2: <Building2 className="w-5 h-5 text-[#84cc16]" />,
    Cloud: <Cloud className="w-5 h-5 text-[#84cc16]" />,
    LayoutDashboard: <LayoutDashboard className="w-5 h-5 text-[#84cc16]" />,
    Clock: <Clock className="w-5 h-5 text-[#84cc16]" />,
    CheckCircle2: <CheckCircle2 className="w-5 h-5 text-[#84cc16]" />,
  };

  const categories = ['All', 'Core', 'Reconciliation', 'Compliance', 'Operations'];

  const filteredFeatures = ALL_16_FEATURES.filter((feat) => {
    const matchesCat = selectedCategory === 'All' || feat.category === selectedCategory;
    const matchesSearch =
      feat.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      feat.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesSearch;
  });

  return (
    <section
      id="features-section"
      className="py-16 lg:py-24 bg-[#f8fafc] dark:bg-[#070e1b] border-b border-slate-200 dark:border-slate-800 relative transition-colors duration-200"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#0f2b5c]/5 dark:bg-blue-950/60 border border-[#0f2b5c]/15 dark:border-blue-800 text-[#0f2b5c] dark:text-blue-300 text-xs font-bold mb-4 uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5 text-[#84cc16]" />
            <span>{t('features.badge')}</span>
          </div>

          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#0b1528] dark:text-white tracking-tight leading-tight mb-5 font-display">
            {t('features.heading')}
          </h2>

          <p className="text-base sm:text-lg text-slate-600 dark:text-slate-400 leading-relaxed">
            {t('features.subtitle')}
          </p>
        </div>

        {/* Filter & Search Bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-10">
          {/* Categories */}
          <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-200/80 dark:bg-slate-800 rounded-xl border border-slate-300/60 dark:border-slate-700">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  selectedCategory === cat
                    ? 'bg-[#0f2b5c] dark:bg-blue-600 text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {cat === 'All' ? 'All 16 Capabilities' : cat}
              </button>
            ))}
          </div>

          {/* Search Input */}
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search features..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 bg-white dark:bg-[#0c1628] rounded-xl border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-[#0f2b5c] dark:focus:border-[#84cc16] focus:ring-1 focus:ring-[#0f2b5c] dark:focus:ring-[#84cc16]"
            />
          </div>
        </div>

        {/* The 16 Features Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-12">
          {filteredFeatures.map((feat) => (
            <FeatureCard
              key={feat.id}
              feature={feat}
              icon={iconMap[feat.icon]}
              onOpenGetStarted={onOpenGetStarted}
            />
          ))}
        </div>

        {/* Bottom stats ribbon */}
        <div className="rounded-2xl bg-white dark:bg-[#0c1628] p-6 border border-slate-200/80 dark:border-slate-800 flex flex-wrap items-center justify-around gap-6 text-center text-xs">
          <div>
            <div className="text-lg font-bold text-[#0f2b5c] dark:text-[#84cc16]">16 Core Modules</div>
            <span className="text-slate-500 dark:text-slate-400">Fully integrated ledger</span>
          </div>
          <div className="w-px h-8 bg-slate-200 dark:bg-slate-800 hidden sm:block" />
          <div>
            <div className="text-lg font-bold text-[#0f2b5c] dark:text-[#84cc16]">45+ African Banks</div>
            <span className="text-slate-500 dark:text-slate-400">Direct feeds & statement OCR</span>
          </div>
          <div className="w-px h-8 bg-slate-200 dark:bg-slate-800 hidden sm:block" />
          <div>
            <div className="text-lg font-bold text-[#0f2b5c] dark:text-[#84cc16]">Zero Software Installs</div>
            <span className="text-slate-500 dark:text-slate-400">Accessible from any browser</span>
          </div>
          <div className="w-px h-8 bg-slate-200 dark:bg-slate-800 hidden sm:block" />
          <div>
            <div className="text-lg font-bold text-[#0f2b5c] dark:text-[#84cc16]">IFRS for SMEs Aligned</div>
            <span className="text-slate-500 dark:text-slate-400">Recognized by statutory auditors</span>
          </div>
        </div>

      </div>
    </section>
  );
};
