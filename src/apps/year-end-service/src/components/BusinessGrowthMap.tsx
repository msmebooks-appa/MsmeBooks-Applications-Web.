import React, { useState, useEffect, useRef } from 'react';
import { 
  GROWTH_STORIES, 
  GrowthStory, 
  REGIONAL_STATS 
} from '../data/growthStories';
import { useLanguage } from '../context/LanguageContext';
import { 
  MapPin, 
  TrendingUp, 
  CheckCircle2, 
  Clock, 
  ArrowRight, 
  Play, 
  Pause, 
  RotateCcw, 
  Building2, 
  Globe2, 
  Sparkles, 
  Award, 
  DollarSign, 
  Quote,
  ChevronRight,
  ShieldCheck,
  Zap,
  BarChart3
} from 'lucide-react';

interface BusinessGrowthMapProps {
  onOpenGetStarted: (planName?: string) => void;
  onOpenConsultation: () => void;
}

export const BusinessGrowthMap: React.FC<BusinessGrowthMapProps> = ({
  onOpenGetStarted,
  onOpenConsultation,
}) => {
  const { t } = useLanguage();
  const [selectedRegion, setSelectedRegion] = useState<string>('All');
  const [activeStoryId, setActiveStoryId] = useState<string>(GROWTH_STORIES[0].id);
  const [activeMilestoneIndex, setActiveMilestoneIndex] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [hoveredHubId, setHoveredHubId] = useState<string | null>(null);

  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const progressTimerRef = useRef<NodeJS.Timeout | null>(null);
  const [progressPercent, setProgressPercent] = useState<number>(0);

  // Filter stories based on region
  const filteredStories = selectedRegion === 'All' 
    ? GROWTH_STORIES 
    : GROWTH_STORIES.filter(s => s.region === selectedRegion);

  // Get active story
  const activeStory = GROWTH_STORIES.find(s => s.id === activeStoryId) || GROWTH_STORIES[0];

  // Auto-play regional story tour
  useEffect(() => {
    if (!isPlaying) {
      if (timerRef.current) clearInterval(timerRef.current);
      if (progressTimerRef.current) clearInterval(progressTimerRef.current);
      return;
    }

    const duration = 7500; // 7.5 seconds per story
    const stepInterval = 100;
    let currentElapsed = 0;

    progressTimerRef.current = setInterval(() => {
      currentElapsed += stepInterval;
      setProgressPercent((currentElapsed / duration) * 100);
      
      // Also advance milestone timeline progressively
      if (currentElapsed > duration * 0.75) {
        setActiveMilestoneIndex(3);
      } else if (currentElapsed > duration * 0.5) {
        setActiveMilestoneIndex(2);
      } else if (currentElapsed > duration * 0.25) {
        setActiveMilestoneIndex(1);
      } else {
        setActiveMilestoneIndex(0);
      }
    }, stepInterval);

    timerRef.current = setInterval(() => {
      setProgressPercent(0);
      setActiveStoryId(prevId => {
        const currentIndex = filteredStories.findIndex(s => s.id === prevId);
        const nextIndex = (currentIndex + 1) % filteredStories.length;
        return filteredStories[nextIndex].id;
      });
      setActiveMilestoneIndex(0);
    }, duration);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (progressTimerRef.current) clearInterval(progressTimerRef.current);
    };
  }, [isPlaying, filteredStories]);

  // Handle manual story selection
  const handleSelectStory = (storyId: string) => {
    setActiveStoryId(storyId);
    setActiveMilestoneIndex(0);
    setProgressPercent(0);
  };

  const handleTogglePlay = () => {
    setIsPlaying(!isPlaying);
  };

  return (
    <section 
      id="growth-map" 
      className="py-20 lg:py-28 relative overflow-hidden bg-gradient-to-b from-[#f8fafc] via-white to-slate-50 dark:from-[#060c18] dark:via-[#081020] dark:to-[#060c18] border-t border-slate-200/70 dark:border-slate-800 transition-colors duration-200"
    >
      {/* Decorative ambient gradients */}
      <div className="absolute top-0 right-1/4 w-96 h-96 bg-[#84cc16]/10 dark:bg-[#84cc16]/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 left-10 w-96 h-96 bg-blue-500/10 dark:bg-blue-600/5 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Header */}
        <div className="max-w-3xl mx-auto text-center mb-14">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200/80 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 text-xs font-semibold mb-4 shadow-2xs">
            <Globe2 className="w-3.5 h-3.5 text-[#84cc16] animate-pulse" />
            <span>{t('growthMap.badge')}</span>
            <span className="text-emerald-300 dark:text-emerald-700">•</span>
            <span className="font-normal text-emerald-700 dark:text-emerald-400">{t('growthMap.coverageTag')}</span>
          </div>

          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#0866FF] dark:text-white font-display tracking-tight leading-tight">
            {t('growthMap.heading')}
          </h2>

          <p className="mt-4 text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed font-normal">
            {t('growthMap.subtitle')}
          </p>

          {/* Region Tabs & Tour Control Bar */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-2 sm:gap-3">
            {['All', 'West Africa', 'East Africa', 'Southern Africa', 'North Africa'].map((region) => {
              const isSelected = selectedRegion === region;
              return (
                <button
                  key={region}
                  type="button"
                  onClick={() => {
                    setSelectedRegion(region);
                    // If current active story is not in selected region, pick first available
                    const available = region === 'All' 
                      ? GROWTH_STORIES 
                      : GROWTH_STORIES.filter(s => s.region === region);
                    if (available.length > 0 && !available.some(s => s.id === activeStoryId)) {
                      setActiveStoryId(available[0].id);
                      setActiveMilestoneIndex(0);
                    }
                  }}
                  className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all duration-200 ${
                    isSelected
                      ? 'bg-[#0866FF] dark:bg-blue-600 text-white shadow-md shadow-[#0866FF]/20'
                      : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700'
                  }`}
                >
                  {region}
                </button>
              );
            })}

            {/* Tour Auto-Play Toggle */}
            <button
              type="button"
              onClick={handleTogglePlay}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold border transition-all duration-200 ${
                isPlaying 
                  ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-300 dark:border-emerald-700 text-emerald-800 dark:text-emerald-300' 
                  : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
              }`}
              title={isPlaying ? "Pause auto-tour" : "Resume auto-tour"}
            >
              {isPlaying ? (
                <>
                  <Pause className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  <span>Auto-Tour Active</span>
                  <div className="w-2 h-2 rounded-full bg-[#84cc16] animate-ping" />
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5 text-[#0866FF] dark:text-blue-400 fill-current" />
                  <span>Play Tour</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Main Grid: Interactive Map (Left) & Growth Story Showcase (Right) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* LEFT: Interactive Stylized Africa Map */}
          <div className="lg:col-span-5 bg-white dark:bg-[#0c1527] rounded-3xl p-5 sm:p-7 border border-slate-200/80 dark:border-slate-800 shadow-xl shadow-slate-200/50 dark:shadow-black/40 relative flex flex-col justify-between overflow-hidden">
            
            {/* Map Header & Legend */}
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 rounded-full bg-[#84cc16] animate-pulse" />
                <span className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                  Active Commercial Hubs
                </span>
              </div>
              <span className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">
                Tap node to inspect story
              </span>
            </div>

            {/* Stylized Africa SVG Map */}
            <div className="relative w-full aspect-[4/5] max-h-[500px] flex items-center justify-center py-2">
              
              {/* Background Map Grid Pattern */}
              <svg 
                viewBox="0 0 400 480" 
                className="w-full h-full select-none"
                style={{ filter: 'drop-shadow(0px 10px 20px rgba(15, 43, 92, 0.08))' }}
              >
                <defs>
                  {/* Subtle Grid */}
                  <pattern id="mapGrid" width="20" height="20" patternUnits="userSpaceOnUse">
                    <path d="M 20 0 L 0 0 0 20" fill="none" stroke="currentColor" strokeWidth="0.5" className="text-slate-200 dark:text-slate-800/80" />
                  </pattern>

                  {/* Node Glow Gradient */}
                  <radialGradient id="nodeGlow" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#84cc16" stopOpacity="0.8" />
                    <stop offset="100%" stopColor="#84cc16" stopOpacity="0" />
                  </radialGradient>

                  <linearGradient id="africaGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#0866FF" stopOpacity="0.08" className="dark:stop-opacity-20" />
                    <stop offset="100%" stopColor="#0652CC" stopOpacity="0.15" className="dark:stop-opacity-30" />
                  </linearGradient>

                  <linearGradient id="corridorLine" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#84cc16" stopOpacity="0.7" />
                    <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.7" />
                  </linearGradient>
                </defs>

                {/* Grid Background */}
                <rect width="400" height="480" fill="url(#mapGrid)" rx="16" />

                {/* Stylized African Continent Silhouette Path */}
                <path
                  d="M 125,50 
                     C 150,45 230,40 260,55 
                     C 285,68 310,95 295,130 
                     C 280,165 315,190 325,230 
                     C 335,270 300,295 280,330 
                     C 260,365 240,410 215,445 
                     C 200,455 185,455 175,435 
                     C 155,395 145,340 145,290 
                     C 145,260 110,245 90,230 
                     C 60,210 65,170 85,140 
                     C 95,125 90,95 105,70 Z"
                  fill="url(#africaGradient)"
                  stroke="#cbd5e1"
                  strokeWidth="1.5"
                  className="dark:stroke-slate-700/80 transition-all duration-300"
                />

                {/* Madagascar Island */}
                <path
                  d="M 320,330 C 330,320 338,340 335,370 C 330,395 320,405 315,390 Z"
                  fill="url(#africaGradient)"
                  stroke="#cbd5e1"
                  strokeWidth="1"
                  className="dark:stroke-slate-700/80"
                />

                {/* Pan-African Trade & Banking Corridors (Animated dashed lines) */}
                <path
                  d="M 152,250 Q 210,210 268,264"
                  fill="none"
                  stroke="url(#corridorLine)"
                  strokeWidth="1.5"
                  strokeDasharray="4 4"
                  className="animate-pulse"
                />
                <path
                  d="M 268,264 Q 240,340 216,422"
                  fill="none"
                  stroke="url(#corridorLine)"
                  strokeWidth="1.5"
                  strokeDasharray="4 4"
                  className="animate-pulse"
                />
                <path
                  d="M 124,254 Q 180,160 248,91"
                  fill="none"
                  stroke="url(#corridorLine)"
                  strokeWidth="1.5"
                  strokeDasharray="4 4"
                  className="animate-pulse"
                />

                {/* Regional Story Nodes */}
                {GROWTH_STORIES.map((story) => {
                  const isActive = story.id === activeStoryId;
                  const isHovered = story.id === hoveredHubId;
                  
                  // Map coordinates scale to SVG (400 x 480)
                  const cx = (story.coordinates.x / 100) * 400;
                  const cy = (story.coordinates.y / 100) * 480;

                  return (
                    <g 
                      key={story.id} 
                      className="cursor-pointer transition-transform duration-200"
                      onClick={() => handleSelectStory(story.id)}
                      onMouseEnter={() => setHoveredHubId(story.id)}
                      onMouseLeave={() => setHoveredHubId(null)}
                    >
                      {/* Radar ring pulse if active */}
                      {isActive && (
                        <>
                          <circle
                            cx={cx}
                            cy={cy}
                            r="22"
                            fill="none"
                            stroke="#84cc16"
                            strokeWidth="1.5"
                            className="animate-ping opacity-60"
                          />
                          <circle
                            cx={cx}
                            cy={cy}
                            r="32"
                            fill="url(#nodeGlow)"
                            className="opacity-40"
                          />
                        </>
                      )}

                      {/* Outer target ring */}
                      <circle
                        cx={cx}
                        cy={cy}
                        r={isActive ? "13" : isHovered ? "11" : "8"}
                        fill={isActive ? "#0866FF" : isHovered ? "#0652CC" : "#ffffff"}
                        stroke={isActive ? "#84cc16" : "#0866FF"}
                        strokeWidth={isActive ? "3" : "2"}
                        className="transition-all duration-300 dark:fill-slate-900"
                      />

                      {/* Inner core dot */}
                      <circle
                        cx={cx}
                        cy={cy}
                        r={isActive ? "5" : "3.5"}
                        fill={isActive ? "#84cc16" : "#0652CC"}
                        className="transition-all duration-300 dark:fill-[#84cc16]"
                      />

                      {/* City label on map */}
                      <text
                        x={cx + (cx > 260 ? -10 : 14)}
                        y={cy + 4}
                        textAnchor={cx > 260 ? 'end' : 'start'}
                        className={`text-[11px] font-bold select-none transition-all duration-200 ${
                          isActive 
                            ? 'fill-[#0866FF] dark:fill-white font-black' 
                            : 'fill-slate-600 dark:fill-slate-400 font-medium'
                        }`}
                      >
                        {story.city} {story.flag}
                      </text>
                    </g>
                  );
                })}
              </svg>

              {/* Map Floating Quick Card for Active Hub */}
              <div className="absolute bottom-3 left-3 right-3 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md p-3 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-md flex items-center justify-between">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-8 h-8 rounded-lg bg-blue-50 dark:bg-blue-950/70 border border-blue-200 dark:border-blue-800 flex items-center justify-center text-sm shrink-0">
                    {activeStory.flag}
                  </div>
                  <div className="truncate">
                    <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                      {activeStory.businessName}
                    </div>
                    <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                      {activeStory.city}, {activeStory.country} • {activeStory.industry}
                    </div>
                  </div>
                </div>

                <div className="text-right shrink-0 ml-2">
                  <div className="text-xs font-black text-[#84cc16] font-display">
                    {activeStory.highlightStat}
                  </div>
                  <div className="text-[9px] uppercase tracking-wider text-slate-400 font-medium">
                    Verified
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Hub Navigation Dots */}
            <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                {filteredStories.map((story, idx) => (
                  <button
                    key={story.id}
                    onClick={() => handleSelectStory(story.id)}
                    className={`h-2 rounded-full transition-all duration-300 ${
                      story.id === activeStoryId 
                        ? 'w-7 bg-[#84cc16]' 
                        : 'w-2 bg-slate-200 dark:bg-slate-700 hover:bg-slate-300'
                    }`}
                    aria-label={`Go to ${story.businessName}`}
                  />
                ))}
              </div>

              <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                Hub {filteredStories.findIndex(s => s.id === activeStoryId) + 1} of {filteredStories.length}
              </div>
            </div>
          </div>

          {/* RIGHT: Detailed Real-World Success Story & Animated Timeline */}
          <div className="lg:col-span-7 bg-white dark:bg-[#0c1527] rounded-3xl p-6 sm:p-8 border border-slate-200/80 dark:border-slate-800 shadow-xl shadow-slate-200/50 dark:shadow-black/40 flex flex-col justify-between">
            
            {/* Story Card Header */}
            <div>
              {/* Progress timer bar */}
              {isPlaying && (
                <div className="w-full bg-slate-100 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden mb-6">
                  <div 
                    className="bg-[#84cc16] h-full transition-all duration-100 ease-linear rounded-full"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
                <div className="flex items-center gap-3">
                  <img
                    src={activeStory.avatar}
                    alt={activeStory.founder}
                    className="w-12 h-12 rounded-2xl object-cover object-top border-2 border-[#84cc16] shadow-sm"
                    referrerPolicy="no-referrer"
                  />
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-xl font-bold text-slate-900 dark:text-white font-display">
                        {activeStory.businessName}
                      </h3>
                      <span className="text-sm">{activeStory.flag}</span>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {activeStory.founder} • {activeStory.founderRole}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="px-3 py-1 rounded-full text-xs font-semibold bg-blue-50 dark:bg-blue-950/60 text-[#0652CC] dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                    {activeStory.industry}
                  </span>
                  <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                    {activeStory.businessSize}
                  </span>
                </div>
              </div>

              {/* Verified Big Impact Stat Box */}
              <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-blue-900 to-[#0866FF] text-white shadow-lg shadow-blue-950/20 mb-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-wider text-blue-200 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-[#84cc16]" />
                    <span>Headline Milestone Achieved</span>
                  </div>
                  <div className="text-3xl sm:text-4xl font-extrabold font-display text-white mt-1">
                    {activeStory.highlightStat}
                  </div>
                  <div className="text-xs text-blue-100 font-medium mt-0.5">
                    {activeStory.highlightLabel}
                  </div>
                </div>

                <div className="sm:border-l sm:border-blue-700/60 sm:pl-5 w-full sm:w-auto">
                  <div className="text-[11px] text-blue-200 font-medium mb-1">
                    Key Performance Metrics:
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {activeStory.metrics.slice(0, 2).map((m, idx) => (
                      <div key={idx} className="bg-white/10 rounded-xl px-2.5 py-1.5">
                        <div className="text-[10px] text-blue-200">{m.label}</div>
                        <div className="text-xs font-bold text-white">{m.value}</div>
                        <div className="text-[10px] text-[#84cc16] font-semibold">{m.change}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Before vs After Challenge Breakdown */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                <div className="p-4 rounded-2xl bg-rose-50/60 dark:bg-rose-950/20 border border-rose-200/70 dark:border-rose-900/50">
                  <div className="text-xs font-bold text-rose-800 dark:text-rose-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-rose-600" />
                    <span>The Pre-MsmeBooks Struggle</span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                    {activeStory.beforeSituation}
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-emerald-50/60 dark:bg-emerald-950/20 border border-emerald-200/70 dark:border-emerald-900/50">
                  <div className="text-xs font-bold text-emerald-800 dark:text-emerald-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    <span>The MsmeBooks Breakthrough</span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                    {activeStory.solutionProvided}
                  </p>
                </div>
              </div>

              {/* Interactive Growth Journey Timeline */}
              <div className="mb-6">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-[#84cc16]" />
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                      12-Month Growth Roadmap
                    </h4>
                  </div>
                  <span className="text-[11px] text-slate-500 dark:text-slate-400">
                    Click milestone to review
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {activeStory.timeline.map((step, idx) => {
                    const isStepActive = idx === activeMilestoneIndex;
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setActiveMilestoneIndex(idx)}
                        className={`text-left p-3 rounded-xl border transition-all duration-200 ${
                          isStepActive
                            ? 'bg-blue-50/90 dark:bg-blue-950/50 border-[#0652CC] dark:border-blue-500 shadow-sm ring-1 ring-[#0652CC]/30'
                            : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1">
                          <span className={`text-[10px] font-bold uppercase ${
                            isStepActive ? 'text-[#0652CC] dark:text-[#38bdf8]' : 'text-slate-500'
                          }`}>
                            {step.month}
                          </span>
                          {isStepActive && (
                            <div className="w-1.5 h-1.5 rounded-full bg-[#84cc16]" />
                          )}
                        </div>
                        <div className="text-xs font-bold text-slate-900 dark:text-white line-clamp-1">
                          {step.title}
                        </div>
                        <div className="text-[10px] font-semibold text-[#84cc16] mt-1">
                          {step.metric}
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Milestone Detail Card */}
                <div className="mt-3 p-3.5 bg-slate-50 dark:bg-slate-800/80 rounded-xl border border-slate-200 dark:border-slate-700/80 flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-[#0866FF] text-white flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">
                    {activeMilestoneIndex + 1}
                  </div>
                  <div>
                    <div className="text-xs font-bold text-slate-900 dark:text-white">
                      {activeStory.timeline[activeMilestoneIndex].title} — <span className="text-[#84cc16]">{activeStory.timeline[activeMilestoneIndex].metric}</span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                      {activeStory.timeline[activeMilestoneIndex].description}
                    </p>
                  </div>
                </div>
              </div>

              {/* Founder Direct Quote */}
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border-l-4 border-[#84cc16] dark:border-[#84cc16] text-xs italic text-slate-700 dark:text-slate-300 mb-6 flex items-start gap-2.5">
                <Quote className="w-4 h-4 text-[#84cc16] shrink-0 mt-0.5 not-italic" />
                <span>"{activeStory.quote}"</span>
              </div>
            </div>

            {/* Bottom Actions & Call to Action */}
            <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
                  Audit-proven African case study
                </span>
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={onOpenConsultation}
                  className="px-4 py-2.5 text-xs font-semibold text-[#0866FF] dark:text-slate-200 hover:text-[#0652CC] dark:hover:text-white bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl transition-colors"
                >
                  Schedule Specialist Call
                </button>

                <button
                  type="button"
                  onClick={() => onOpenGetStarted(activeStory.industry)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-bold text-white bg-[#0866FF] dark:bg-blue-600 hover:bg-[#0652CC] dark:hover:bg-blue-500 rounded-xl shadow-md shadow-[#0866FF]/20 hover:shadow-lg transition-all"
                >
                  <span>Replicate This Growth</span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#84cc16]" />
                </button>
              </div>
            </div>

          </div>

        </div>

        {/* Pan-African Regional Metrics Aggregates */}
        <div className="mt-12 grid grid-cols-2 lg:grid-cols-4 gap-4">
          {Object.entries(REGIONAL_STATS).map(([key, stat]) => (
            <div 
              key={key} 
              className="p-5 rounded-2xl bg-white dark:bg-[#0c1527] border border-slate-200/80 dark:border-slate-800 shadow-sm hover:shadow-md transition-shadow"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-slate-900 dark:text-white">
                  {stat.label}
                </span>
                <span className="text-[10px] font-semibold text-[#84cc16] bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded-full border border-emerald-200/60 dark:border-emerald-800">
                  {stat.taxComplianceRate} Compliant
                </span>
              </div>

              <div className="text-2xl font-black font-display text-[#0866FF] dark:text-[#38bdf8]">
                {stat.activeBusinesses}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                Active enterprises on MsmeBooks
              </div>

              <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-[11px]">
                <span className="text-slate-500 dark:text-slate-400">Avg Year-End Close:</span>
                <span className="font-bold text-slate-800 dark:text-slate-200">{stat.avgCloseTime}</span>
              </div>
              <div className="flex items-center justify-between text-[11px] mt-1">
                <span className="text-slate-500 dark:text-slate-400">Trade Credit Unlocked:</span>
                <span className="font-bold text-[#84cc16]">{stat.capitalUnlocked}</span>
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
};
